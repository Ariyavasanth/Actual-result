"""
Centralized interface for querying verified AI model pricing versions,
managing admin approvals of unusual price changes, and reporting sync status.
"""

from __future__ import annotations

import re
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from sqlalchemy import desc
from sqlalchemy.orm import Session

from db.models import AIModelPricingVersion, AIPageTokenUsage, AIPricingSyncLog, openai_requests


def _utcnow_naive() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def normalize_model_identifier(model_name: Optional[str]) -> str:
    key = (model_name or "").strip().lower()
    if "/" in key:
        key = key.split("/")[-1]
    if ":" in key:
        key = key.split(":")[0]
    return key


def _strip_date_suffix(model_key: str) -> str:
    return re.sub(r"-\d{4}-\d{2}-\d{2}$", "", model_key)


class PricingManager:
    """Centralized read/approval interface for versioned AI model pricing."""

    @staticmethod
    def get_active_pricing(
        session: Session,
        model_id: str,
        provider: str = "openai",
        processing_tier: str = "standard",
        context_tier: Optional[str] = None,
    ) -> Optional[AIModelPricingVersion]:
        """
        Returns the active VERIFIED pricing version for the requested model and tier.
        """
        target = normalize_model_identifier(model_id)
        if not target:
            return None

        prov = (provider or "openai").strip().lower()
        tier = (processing_tier or "standard").strip().lower()

        candidates = (
            session.query(AIModelPricingVersion)
            .filter(
                AIModelPricingVersion.provider == prov,
                AIModelPricingVersion.processing_tier == tier,
                AIModelPricingVersion.effective_end.is_(None),
                AIModelPricingVersion.verification_status == "VERIFIED",
                AIModelPricingVersion.is_active == True,  # noqa: E712
            )
            .all()
        )
        if not candidates and tier != "standard":
            candidates = (
                session.query(AIModelPricingVersion)
                .filter(
                    AIModelPricingVersion.provider == prov,
                    AIModelPricingVersion.processing_tier == "standard",
                    AIModelPricingVersion.effective_end.is_(None),
                    AIModelPricingVersion.verification_status == "VERIFIED",
                    AIModelPricingVersion.is_active == True,  # noqa: E712
                )
                .all()
            )
        if not candidates:
            return None

        def _pick_context(matches: List[AIModelPricingVersion]) -> Optional[AIModelPricingVersion]:
            if not matches:
                return None
            if context_tier:
                ct = context_tier.strip().lower()
                for m in matches:
                    if m.context_tier.lower() == ct:
                        return m
            for preferred in ("default", "short", "long"):
                for m in matches:
                    if m.context_tier.lower() == preferred:
                        return m
            return matches[0]

        exact = [c for c in candidates if c.model_id.lower() == target]
        if exact:
            return _pick_context(exact)

        stripped = _strip_date_suffix(target)
        stripped_matches = [c for c in candidates if c.model_id.lower() == stripped]
        if stripped_matches:
            return _pick_context(stripped_matches)

        # Longest prefix match (e.g. gpt-4o-2024-08-06 -> gpt-4o)
        prefix_groups: Dict[str, List[AIModelPricingVersion]] = {}
        for c in candidates:
            mid = c.model_id.lower()
            if target.startswith(mid) or stripped.startswith(mid):
                prefix_groups.setdefault(mid, []).append(c)
        if prefix_groups:
            best_mid = max(prefix_groups.keys(), key=len)
            return _pick_context(prefix_groups[best_mid])

        return None

    @staticmethod
    def get_pricing_at_timestamp(
        session: Session,
        model_id: str,
        at_utc: datetime,
        provider: str = "openai",
        processing_tier: str = "standard",
        context_tier: Optional[str] = None,
    ) -> Optional[AIModelPricingVersion]:
        """Returns the verified pricing version effective at a given UTC timestamp."""
        target = normalize_model_identifier(model_id)
        if not target or at_utc is None:
            return None

        prov = (provider or "openai").strip().lower()
        tier = (processing_tier or "standard").strip().lower()

        def _query_candidates(t_name: str) -> List[AIModelPricingVersion]:
            return (
                session.query(AIModelPricingVersion)
                .filter(
                    AIModelPricingVersion.provider == prov,
                    AIModelPricingVersion.processing_tier == t_name,
                    AIModelPricingVersion.verification_status == "VERIFIED",
                    AIModelPricingVersion.effective_start <= at_utc,
                    (
                        AIModelPricingVersion.effective_end.is_(None)
                        | (AIModelPricingVersion.effective_end > at_utc)
                    ),
                )
                .order_by(desc(AIModelPricingVersion.effective_start))
                .all()
            )

        candidates = _query_candidates(tier)
        if not candidates and tier != "standard":
            candidates = _query_candidates("standard")
        if not candidates:
            return None

        def _pick_context(matches: List[AIModelPricingVersion]) -> Optional[AIModelPricingVersion]:
            if not matches:
                return None
            if context_tier:
                ct = context_tier.strip().lower()
                for m in matches:
                    if m.context_tier.lower() == ct:
                        return m
            for preferred in ("default", "short", "long"):
                for m in matches:
                    if m.context_tier.lower() == preferred:
                        return m
            return matches[0]

        exact = [c for c in candidates if c.model_id.lower() == target]
        if exact:
            return _pick_context(exact)

        stripped = _strip_date_suffix(target)
        stripped_matches = [c for c in candidates if c.model_id.lower() == stripped]
        if stripped_matches:
            return _pick_context(stripped_matches)

        prefix_groups: Dict[str, List[AIModelPricingVersion]] = {}
        for c in candidates:
            mid = c.model_id.lower()
            if target.startswith(mid) or stripped.startswith(mid):
                prefix_groups.setdefault(mid, []).append(c)
        if prefix_groups:
            best_mid = max(prefix_groups.keys(), key=len)
            return _pick_context(prefix_groups[best_mid])

        return None

    @staticmethod
    def reconcile_pending_pricing(session: Session, limit: int = 500) -> Dict[str, int]:
        """
        Idempotently reconciles openai_requests rows in PENDING_PRICING status
        that have actual API-reported token usage, using ONLY the verified pricing
        version effective at each row's original created_date.
        Never touches LEGACY_UNPRICED, USAGE_MISSING, CALCULATED, or RECONCILED rows.
        """
        from services.ai_pricing.pricing_calculator import ExtractedTokenUsage, PricingCalculator

        rows = (
            session.query(openai_requests)
            .filter(
                openai_requests.cost_status == "PENDING_PRICING",
                (
                    (openai_requests.prompt_tokens > 0)
                    | (openai_requests.completion_tokens > 0)
                    | (openai_requests.total_tokens > 0)
                ),
            )
            .order_by(openai_requests.created_date.asc())
            .limit(limit)
            .all()
        )

        checked = 0
        reconciled = 0
        skipped_no_historical_price = 0

        for row in rows:
            checked += 1
            if not row.model or not row.created_date:
                skipped_no_historical_price += 1
                continue

            tier = (row.service_tier or "standard").strip().lower()
            if tier in ("auto", "default"):
                tier = "standard"

            ver = PricingManager.get_pricing_at_timestamp(
                session,
                model_id=row.model,
                at_utc=row.created_date,
                provider="openai",
                processing_tier=tier,
            )
            if ver is None:
                skipped_no_historical_price += 1
                continue

            p_tok = int(row.prompt_tokens or 0)
            c_tok = int(row.completion_tokens or 0)
            t_tok = int(row.total_tokens or (p_tok + c_tok))
            cached_tok = max(0, min(p_tok, int(getattr(row, "cached_input_tokens", 0) or 0)))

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
                model_id=row.model,
                provider="openai",
                processing_tier=tier,
            )
            if calc.cost_status != "CALCULATED":
                skipped_no_historical_price += 1
                continue

            row.pricing_version_id = calc.pricing_version_id
            row.applied_input_rate = calc.applied_input_rate
            row.applied_output_rate = calc.applied_output_rate
            row.applied_cached_input_rate = calc.applied_cached_input_rate
            row.input_cost_usd = calc.input_cost_usd
            row.cached_input_cost_usd = calc.cached_input_cost_usd
            row.output_cost_usd = calc.output_cost_usd
            row.total_cost_usd = calc.total_cost_usd
            row.cost_status = "RECONCILED"
            row.cost_unavailable_reason = None

            # Reconcile child page rows if present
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
                    pr.cost_status = "RECONCILED"

            reconciled += 1

        if reconciled > 0:
            session.commit()

        return {
            "checked": checked,
            "reconciled": reconciled,
            "skipped_no_historical_price": skipped_no_historical_price,
        }

    @staticmethod
    def approve_pending_version(
        session: Session,
        pricing_version_id: Any,
        approved_by: str,
    ) -> AIModelPricingVersion:
        """
        Atomically promotes a PENDING_APPROVAL pricing version to VERIFIED & active,
        closing any prior active version for the same (provider, model_id, processing_tier, context_tier).
        """
        pending = (
            session.query(AIModelPricingVersion)
            .filter(AIModelPricingVersion.pricing_version_id == pricing_version_id)
            .first()
        )
        if not pending:
            raise ValueError("Pricing version not found")
        if pending.verification_status != "PENDING_APPROVAL":
            raise ValueError(f"Pricing version status is {pending.verification_status}, expected PENDING_APPROVAL")

        now = _utcnow_naive()
        prev_active = (
            session.query(AIModelPricingVersion)
            .filter(
                AIModelPricingVersion.provider == pending.provider,
                AIModelPricingVersion.model_id == pending.model_id,
                AIModelPricingVersion.processing_tier == pending.processing_tier,
                AIModelPricingVersion.context_tier == pending.context_tier,
                AIModelPricingVersion.effective_end.is_(None),
                AIModelPricingVersion.verification_status == "VERIFIED",
                AIModelPricingVersion.is_active == True,  # noqa: E712
            )
            .first()
        )
        if prev_active:
            prev_active.effective_end = now
            prev_active.is_active = False
            session.flush()

        pending.verification_status = "VERIFIED"
        pending.is_active = True
        pending.effective_start = now
        pending.effective_end = None
        pending.approved_by = approved_by
        pending.approved_at = now
        session.commit()
        session.refresh(pending)
        return pending

    @staticmethod
    def reject_pending_version(
        session: Session,
        pricing_version_id: Any,
        rejected_by: str,
        reason: Optional[str] = None,
    ) -> AIModelPricingVersion:
        pending = (
            session.query(AIModelPricingVersion)
            .filter(AIModelPricingVersion.pricing_version_id == pricing_version_id)
            .first()
        )
        if not pending:
            raise ValueError("Pricing version not found")
        if pending.verification_status != "PENDING_APPROVAL":
            raise ValueError(f"Pricing version status is {pending.verification_status}, expected PENDING_APPROVAL")

        pending.verification_status = "REJECTED"
        pending.is_active = False
        pending.approved_by = rejected_by
        pending.approved_at = _utcnow_naive()
        if reason:
            pending.notes = reason[:500]
        session.commit()
        session.refresh(pending)
        return pending

    @staticmethod
    def get_monitoring_summary(session: Session) -> Dict[str, Any]:
        """Returns synchronization monitoring data for administrators."""
        last_attempt = (
            session.query(AIPricingSyncLog)
            .order_by(desc(AIPricingSyncLog.started_at))
            .first()
        )
        last_success = (
            session.query(AIPricingSyncLog)
            .filter(AIPricingSyncLog.status.in_(["SUCCESS", "NO_CHANGES", "PARTIAL"]))
            .order_by(desc(AIPricingSyncLog.completed_at))
            .first()
        )
        last_verified_update = (
            session.query(AIPricingSyncLog)
            .filter(AIPricingSyncLog.is_verified_update == True)  # noqa: E712
            .order_by(desc(AIPricingSyncLog.completed_at))
            .first()
        )
        active_count = (
            session.query(AIModelPricingVersion)
            .filter(
                AIModelPricingVersion.effective_end.is_(None),
                AIModelPricingVersion.verification_status == "VERIFIED",
                AIModelPricingVersion.is_active == True,  # noqa: E712
            )
            .count()
        )
        pending_rows = (
            session.query(AIModelPricingVersion)
            .filter(AIModelPricingVersion.verification_status == "PENDING_APPROVAL")
            .order_by(desc(AIModelPricingVersion.created_at))
            .all()
        )

        return {
            "last_sync_attempt": {
                "sync_id": str(last_attempt.sync_id),
                "started_at": last_attempt.started_at.isoformat() if last_attempt.started_at else None,
                "completed_at": last_attempt.completed_at.isoformat() if last_attempt.completed_at else None,
                "status": last_attempt.status,
                "error_message": last_attempt.error_message,
                "triggered_by": last_attempt.triggered_by,
            } if last_attempt else None,
            "last_successful_sync": {
                "sync_id": str(last_success.sync_id),
                "completed_at": last_success.completed_at.isoformat() if last_success.completed_at else None,
                "status": last_success.status,
                "models_discovered": last_success.models_discovered,
            } if last_success else None,
            "last_verified_pricing_update": {
                "sync_id": str(last_verified_update.sync_id),
                "completed_at": last_verified_update.completed_at.isoformat() if last_verified_update.completed_at else None,
                "new_models_count": last_verified_update.new_models_count,
                "price_changes_count": last_verified_update.price_changes_count,
                "discontinued_count": last_verified_update.discontinued_count,
            } if last_verified_update else None,
            "active_verified_models_count": active_count,
            "pending_approvals_count": len(pending_rows),
            "pending_approvals": [
                {
                    "pricing_version_id": str(p.pricing_version_id),
                    "provider": p.provider,
                    "model_id": p.model_id,
                    "processing_tier": p.processing_tier,
                    "context_tier": p.context_tier,
                    "input_price_per_m": str(p.input_price_per_m),
                    "output_price_per_m": str(p.output_price_per_m),
                    "cached_input_price_per_m": str(p.cached_input_price_per_m) if p.cached_input_price_per_m is not None else None,
                    "notes": p.notes,
                    "created_at": p.created_at.isoformat() if p.created_at else None,
                }
                for p in pending_rows
            ],
        }
