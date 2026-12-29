import os
import sys
import unittest
from datetime import datetime, timedelta
from decimal import Decimal

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from sqlalchemy import create_engine
from sqlalchemy.dialects.mssql import UNIQUEIDENTIFIER
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.orm import sessionmaker

from db.models import AIModelPricingVersion, Base
from services.ai_pricing.pricing_calculator import PricingCalculator


@compiles(UNIQUEIDENTIFIER, "sqlite")
def _compile_uuid_sqlite(type_, compiler, **kw):
    return "VARCHAR(36)"


class TestPhase5PricingCalculator(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine("sqlite:///:memory:")
        Base.metadata.create_all(self.engine)
        self.Session = sessionmaker(bind=self.engine)

        now = datetime(2026, 12, 28, 12, 0, 0)
        self.t_dec = datetime(2026, 12, 10, 12, 0, 0)
        self.t_jan = datetime(2026, 12, 20, 12, 0, 0)

        with self.Session() as s:
            # Historical gpt-4o (active Dec 1 - Dec 15)
            s.add(
                AIModelPricingVersion(
                    provider="openai",
                    model_id="gpt-4o",
                    processing_tier="standard",
                    context_tier="default",
                    input_price_per_m=Decimal("2.00000000"),
                    output_price_per_m=Decimal("8.00000000"),
                    cached_input_price_per_m=Decimal("1.00000000"),
                    effective_start=datetime(2026, 12, 1, 0, 0, 0),
                    effective_end=datetime(2026, 12, 15, 0, 0, 0),
                    is_active=False,
                    verification_status="VERIFIED",
                    source_url="https://developers.openai.com/api/docs/pricing",
                )
            )
            # Current active gpt-4o (standard)
            s.add(
                AIModelPricingVersion(
                    provider="openai",
                    model_id="gpt-4o",
                    processing_tier="standard",
                    context_tier="default",
                    input_price_per_m=Decimal("2.50000000"),
                    output_price_per_m=Decimal("10.00000000"),
                    cached_input_price_per_m=Decimal("1.25000000"),
                    effective_start=datetime(2026, 12, 15, 0, 0, 0),
                    effective_end=None,
                    is_active=True,
                    verification_status="VERIFIED",
                    source_url="https://developers.openai.com/api/docs/pricing",
                )
            )
            # Batch tier for gpt-4o
            s.add(
                AIModelPricingVersion(
                    provider="openai",
                    model_id="gpt-4o",
                    processing_tier="batch",
                    context_tier="default",
                    input_price_per_m=Decimal("1.25000000"),
                    output_price_per_m=Decimal("5.00000000"),
                    cached_input_price_per_m=Decimal("0.62500000"),
                    effective_start=now - timedelta(days=1),
                    effective_end=None,
                    is_active=True,
                    verification_status="VERIFIED",
                    source_url="https://developers.openai.com/api/docs/pricing",
                )
            )
            # Pending approval model (must NEVER be used)
            s.add(
                AIModelPricingVersion(
                    provider="openai",
                    model_id="gpt-unapproved",
                    processing_tier="standard",
                    context_tier="default",
                    input_price_per_m=Decimal("99.00000000"),
                    output_price_per_m=Decimal("99.00000000"),
                    effective_start=now,
                    effective_end=None,
                    is_active=False,
                    verification_status="PENDING_APPROVAL",
                    source_url="https://developers.openai.com/api/docs/pricing",
                )
            )
            s.commit()

    def tearDown(self):
        self.engine.dispose()

    def test_normal_and_cached_input_no_double_counting(self):
        resp = {
            "model": "gpt-4o",
            "usage": {
                "prompt_tokens": 1000,
                "completion_tokens": 200,
                "total_tokens": 1200,
                "prompt_tokens_details": {"cached_tokens": 400},
            },
        }
        with self.Session() as s:
            res = PricingCalculator.calculate_for_response(s, resp)
            self.assertEqual(res.cost_status, "CALCULATED")
            self.assertEqual(res.prompt_tokens, 1000)
            self.assertEqual(res.normal_input_tokens, 600)
            self.assertEqual(res.cached_input_tokens, 400)
            self.assertEqual(res.completion_tokens, 200)
            # 600 * 2.50 / 1M = 0.001500000000
            self.assertEqual(res.input_cost_usd, Decimal("0.001500000000"))
            # 400 * 1.25 / 1M = 0.000500000000
            self.assertEqual(res.cached_input_cost_usd, Decimal("0.000500000000"))
            # 200 * 10.00 / 1M = 0.002000000000
            self.assertEqual(res.output_cost_usd, Decimal("0.002000000000"))
            self.assertEqual(res.total_cost_usd, Decimal("0.004000000000"))

    def test_batch_processing_tier(self):
        resp = {
            "model": "gpt-4o",
            "service_tier": "batch",
            "usage": {"prompt_tokens": 1000, "completion_tokens": 1000, "total_tokens": 2000},
        }
        with self.Session() as s:
            res = PricingCalculator.calculate_for_response(s, resp)
            self.assertEqual(res.cost_status, "CALCULATED")
            self.assertEqual(res.processing_tier, "batch")
            self.assertEqual(res.input_cost_usd, Decimal("0.001250000000"))
            self.assertEqual(res.output_cost_usd, Decimal("0.005000000000"))
            self.assertEqual(res.total_cost_usd, Decimal("0.006250000000"))

    def test_historical_pricing_lookup_by_timestamp(self):
        resp = {
            "model": "gpt-4o",
            "usage": {"prompt_tokens": 1_000_000, "completion_tokens": 1_000_000, "total_tokens": 2_000_000},
        }
        with self.Session() as s:
            res_dec = PricingCalculator.calculate_for_response(s, resp, request_timestamp=self.t_dec)
            self.assertEqual(res_dec.input_cost_usd, Decimal("2.000000000000"))
            self.assertEqual(res_dec.output_cost_usd, Decimal("8.000000000000"))

            res_jan = PricingCalculator.calculate_for_response(s, resp, request_timestamp=self.t_jan)
            self.assertEqual(res_jan.input_cost_usd, Decimal("2.500000000000"))
            self.assertEqual(res_jan.output_cost_usd, Decimal("10.000000000000"))

    def test_unverified_and_missing_model_return_pending_pricing(self):
        with self.Session() as s:
            res_unapproved = PricingCalculator.calculate_for_response(
                s,
                {"model": "gpt-unapproved", "usage": {"prompt_tokens": 100, "completion_tokens": 50}},
            )
            self.assertEqual(res_unapproved.cost_status, "PENDING_PRICING")
            self.assertEqual(res_unapproved.prompt_tokens, 100)
            self.assertIsNone(res_unapproved.total_cost_usd)

            res_unknown = PricingCalculator.calculate_for_response(
                s,
                {"model": "gpt-does-not-exist", "usage": {"prompt_tokens": 100, "completion_tokens": 50}},
            )
            self.assertEqual(res_unknown.cost_status, "PENDING_PRICING")
            self.assertIsNone(res_unknown.total_cost_usd)

    def test_missing_usage_vs_genuine_zero_tokens(self):
        with self.Session() as s:
            res_missing = PricingCalculator.calculate_for_response(s, {"model": "gpt-4o", "usage": {}})
            self.assertEqual(res_missing.cost_status, "USAGE_MISSING")
            self.assertEqual(res_missing.prompt_tokens, 0)
            self.assertIsNone(res_missing.total_cost_usd)

            res_neg = PricingCalculator.calculate_for_response(
                s, {"model": "gpt-4o", "usage": {"prompt_tokens": -5, "completion_tokens": 10}}
            )
            self.assertEqual(res_neg.cost_status, "USAGE_MISSING")

            res_zero = PricingCalculator.calculate_for_response(
                s, {"model": "gpt-4o", "usage": {"prompt_tokens": 0, "completion_tokens": 0, "total_tokens": 0}}
            )
            self.assertEqual(res_zero.cost_status, "CALCULATED")
            self.assertEqual(res_zero.total_cost_usd, Decimal("0.000000000000"))

    def test_legacy_unpriced_is_never_recalculated(self):
        with self.Session() as s:
            res = PricingCalculator.calculate_for_response(
                s,
                {"model": "gpt-4o", "usage": {"prompt_tokens": 1000, "completion_tokens": 500}},
                existing_cost_status="LEGACY_UNPRICED",
            )
            self.assertEqual(res.cost_status, "LEGACY_UNPRICED")
            self.assertIsNone(res.total_cost_usd)

    def test_page_cost_allocation_reconciles_to_exact_parent_cost(self):
        resp = {
            "model": "gpt-4o",
            "usage": {
                "prompt_tokens": 100,
                "completion_tokens": 77,
                "total_tokens": 177,
                "prompt_tokens_details": {"cached_tokens": 10},
            },
        }
        with self.Session() as s:
            parent = PricingCalculator.calculate_for_response(s, resp)
            pages = PricingCalculator.allocate_page_costs(parent, [1, 2, 3])
            self.assertEqual(len(pages), 3)
            self.assertEqual(sum(p.input_tokens for p in pages), parent.prompt_tokens)
            self.assertEqual(sum(p.cached_input_tokens for p in pages), parent.cached_input_tokens)
            self.assertEqual(sum(p.output_tokens for p in pages), parent.completion_tokens)
            self.assertEqual(sum(p.input_cost_usd for p in pages), parent.input_cost_usd)
            self.assertEqual(sum(p.cached_input_cost_usd for p in pages), parent.cached_input_cost_usd)
            self.assertEqual(sum(p.output_cost_usd for p in pages), parent.output_cost_usd)
            self.assertEqual(sum(p.total_cost_usd for p in pages), parent.total_cost_usd)


if __name__ == "__main__":
    unittest.main(verbosity=2)
