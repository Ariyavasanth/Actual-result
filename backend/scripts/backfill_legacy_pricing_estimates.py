"""
Idempotent backfill script to price existing LEGACY_UNPRICED transactions
using the current VERIFIED OpenAI pricing versions (Option B).

Marks backfilled rows with cost_status = 'ESTIMATED_CURRENT_PRICE' for
auditability while preserving all original token and credit values unchanged.
"""

import os
import sys
from decimal import Decimal

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from db.db import SQLiteDB
from db.models import AIPageTokenUsage, openai_requests
from services.ai_pricing.pricing_calculator import ExtractedTokenUsage, PricingCalculator
from services.ai_pricing.pricing_manager import PricingManager


def run_backfill() -> None:
    db = SQLiteDB()
    session = db.connect()
    if not session:
        print("Failed to connect to database.")
        return

    try:
        rows = (
            session.query(openai_requests)
            .filter(openai_requests.cost_status == "LEGACY_UNPRICED")
            .all()
        )
        print(f"Found {len(rows)} LEGACY_UNPRICED rows.")

        updated = 0
        skipped_no_price = 0
        skipped_no_tokens = 0
        total_usd = Decimal("0")

        # Cache active pricing lookups by (model, tier)
        ver_cache = {}

        for idx, row in enumerate(rows, 1):
            p_tok = int(row.prompt_tokens or 0)
            c_tok = int(row.completion_tokens or 0)
            t_tok = int(row.total_tokens or (p_tok + c_tok))
            cached_tok = max(0, min(p_tok, int(getattr(row, "cached_input_tokens", 0) or 0)))

            if p_tok == 0 and c_tok == 0 and t_tok == 0:
                skipped_no_tokens += 1
                continue

            model_name = (row.model or "").strip()
            tier = (row.service_tier or "standard").strip().lower()
            if tier in ("auto", "default"):
                tier = "standard"

            cache_key = (model_name.lower(), tier)
            if cache_key not in ver_cache:
                ver_cache[cache_key] = PricingManager.get_active_pricing(
                    session,
                    model_id=model_name,
                    provider="openai",
                    processing_tier=tier,
                )
            ver = ver_cache[cache_key]
            if ver is None:
                skipped_no_price += 1
                continue

            usage = ExtractedTokenUsage(
                usage_present=True,
                prompt_tokens=p_tok,
                normal_input_tokens=p_tok - cached_tok,
                cached_input_tokens=cached_tok,
                completion_tokens=c_tok,
                total_tokens=t_tok,
            )
            calc = PricingCalculator.calculate_from_version(
                usage=usage,
                version=ver,
                model_id=model_name,
                provider="openai",
                processing_tier=tier,
            )
            if calc.cost_status != "CALCULATED":
                skipped_no_price += 1
                continue

            row.pricing_version_id = calc.pricing_version_id
            row.applied_input_rate = calc.applied_input_rate
            row.applied_output_rate = calc.applied_output_rate
            row.applied_cached_input_rate = calc.applied_cached_input_rate
            row.input_cost_usd = calc.input_cost_usd
            row.cached_input_cost_usd = calc.cached_input_cost_usd
            row.output_cost_usd = calc.output_cost_usd
            row.total_cost_usd = calc.total_cost_usd
            row.cost_status = "ESTIMATED_CURRENT_PRICE"
            row.cost_unavailable_reason = "Retroactively priced using current verified OpenAI pricing"

            page_rows = (
                session.query(AIPageTokenUsage)
                .filter(AIPageTokenUsage.request_id == str(row.request_id))
                .order_by(AIPageTokenUsage.page_number.asc())
                .all()
            )
            if page_rows:
                allocs = PricingCalculator.allocate_page_costs(
                    calc, [int(pr.page_number) for pr in page_rows]
                )
                for pr, alloc in zip(page_rows, allocs):
                    pr.pricing_version_id = calc.pricing_version_id
                    pr.input_cost_usd = alloc.input_cost_usd
                    pr.cached_input_cost_usd = alloc.cached_input_cost_usd
                    pr.output_cost_usd = alloc.output_cost_usd
                    pr.total_cost_usd = alloc.total_cost_usd
                    pr.cost_status = "ESTIMATED_CURRENT_PRICE"

            total_usd += calc.total_cost_usd or Decimal("0")
            updated += 1

            if updated % 500 == 0:
                session.commit()
                print(f"Committed {updated} rows...")

        session.commit()
        print(
            f"Backfill complete: updated={updated}, skipped_no_price={skipped_no_price}, "
            f"skipped_no_tokens={skipped_no_tokens}, total_usd=${total_usd}"
        )
    finally:
        session.close()


if __name__ == "__main__":
    run_backfill()
