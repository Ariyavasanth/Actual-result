import json
import os
import sys
import unittest
from datetime import datetime, timedelta
from decimal import Decimal
from unittest.mock import MagicMock, patch

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from sqlalchemy import create_engine
from sqlalchemy.dialects.mssql import UNIQUEIDENTIFIER
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from db.models import (
    AIModelPricingVersion,
    AIPageTokenUsage,
    Base,
    Institute,
    openai_requests,
)
from others.ai_credits import AICreditManager, record_ai_usage
from others.llm import openai_client
from others.openai_pricing import get_model_token_rates
from services.ai_pricing.pricing_manager import PricingManager


@compiles(UNIQUEIDENTIFIER, "sqlite")
def _compile_uuid_sqlite(type_, compiler, **kw):
    return "VARCHAR(36)"


_orig_bind_processor = UNIQUEIDENTIFIER.bind_processor


def _sqlite_friendly_bind_processor(self, dialect):
    if dialect.name == "sqlite":
        return lambda value: str(value) if value is not None else None
    return _orig_bind_processor(self, dialect)


UNIQUEIDENTIFIER.bind_processor = _sqlite_friendly_bind_processor


class _TestDBWrapper:
    def __init__(self, session_factory):
        self._sf = session_factory

    def connect(self):
        return self._sf()


class TestPhase6AIOperationsIntegration(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine(
            "sqlite:///:memory:",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        Base.metadata.create_all(self.engine)
        self.Session = sessionmaker(bind=self.engine)

        now = datetime.utcnow()
        with self.Session() as s:
            s.add(
                Institute(
                    institute_id="11111111-1111-1111-1111-111111111111",
                    name="Test Institute",
                    allocated_credits=100000,
                    active_status=1,
                    is_deleted=False,
                )
            )
            s.add(
                AIModelPricingVersion(
                    provider="openai",
                    model_id="gpt-4o",
                    processing_tier="standard",
                    context_tier="default",
                    input_price_per_m=Decimal("2.50000000"),
                    output_price_per_m=Decimal("10.00000000"),
                    cached_input_price_per_m=Decimal("1.25000000"),
                    effective_start=now - timedelta(days=5),
                    effective_end=None,
                    is_active=True,
                    verification_status="VERIFIED",
                    source_url="https://developers.openai.com/api/docs/pricing",
                )
            )
            s.add(
                AIModelPricingVersion(
                    provider="openai",
                    model_id="gpt-4o",
                    processing_tier="batch",
                    context_tier="default",
                    input_price_per_m=Decimal("1.25000000"),
                    output_price_per_m=Decimal("5.00000000"),
                    cached_input_price_per_m=Decimal("0.62500000"),
                    effective_start=now - timedelta(days=5),
                    effective_end=None,
                    is_active=True,
                    verification_status="VERIFIED",
                    source_url="https://developers.openai.com/api/docs/pricing",
                )
            )
            s.commit()

    def tearDown(self):
        self.engine.dispose()

    def test_record_ai_usage_calculates_cached_and_page_costs_and_deducts_credits(self):
        resp_json = {
            "id": "chatcmpl-test-1",
            "model": "gpt-4o",
            "service_tier": "standard",
            "choices": [{"message": {"role": "assistant", "content": "ok"}, "finish_reason": "stop"}],
            "usage": {
                "prompt_tokens": 1000,
                "completion_tokens": 200,
                "total_tokens": 1200,
                "prompt_tokens_details": {"cached_tokens": 400},
            },
        }
        with patch("others.ai_credits.SQLiteDB", return_value=_TestDBWrapper(self.Session)):
            record_ai_usage(
                resp_json,
                institute_id="11111111-1111-1111-1111-111111111111",
                feature_name="Paper Evaluation",
                page_numbers=[1, 2, 3],
            )
            # Duplicate retry with same completion id must be idempotent
            record_ai_usage(
                resp_json,
                institute_id="11111111-1111-1111-1111-111111111111",
                feature_name="Paper Evaluation",
                page_numbers=[1, 2, 3],
            )

        with self.Session() as s:
            rows = s.query(openai_requests).all()
            self.assertEqual(len(rows), 1)
            r = rows[0]
            self.assertEqual(r.prompt_tokens, 1000)
            self.assertEqual(r.cached_input_tokens, 400)
            self.assertEqual(r.completion_tokens, 200)
            self.assertEqual(r.total_tokens, 1200)
            self.assertEqual(r.credits_consumed, 1200)
            self.assertEqual(r.cost_status, "CALCULATED")
            self.assertIsNotNone(r.pricing_version_id)
            self.assertEqual(r.total_cost_usd, Decimal("0.004000000000"))

            pages = s.query(AIPageTokenUsage).all()
            self.assertEqual(len(pages), 3)
            self.assertEqual(sum(p.total_cost_usd for p in pages), r.total_cost_usd)

            # Credit balance still uses total_tokens unchanged
            alloc, used, rem, has_alloc = AICreditManager.get_institute_balance(s, "11111111-1111-1111-1111-111111111111")
            self.assertTrue(has_alloc)
            self.assertEqual(alloc, 100000)
            self.assertEqual(used, 1200)
            self.assertEqual(rem, 98800)

    def test_streaming_preserves_id_tier_and_usage_and_interrupted_is_usage_missing(self):
        chunks = [
            'data: {"id":"chatcmpl-stream-1","model":"gpt-4o","service_tier":"batch","choices":[{"delta":{"content":"Hello"}}]}',
            'data: {"id":"chatcmpl-stream-1","model":"gpt-4o","service_tier":"batch","choices":[],"usage":{"prompt_tokens":1000,"completion_tokens":1000,"total_tokens":2000}}',
            "data: [DONE]",
        ]

        class _FakeStreamResp:
            status_code = 200

            def __enter__(self):
                return self

            def __exit__(self, *args):
                return False

            def iter_lines(self):
                return iter(chunks)

            def close(self):
                pass

        with patch("others.ai_credits.SQLiteDB", return_value=_TestDBWrapper(self.Session)), \
             patch("others.llm.httpx.stream", return_value=_FakeStreamResp()):
            client = openai_client(api_key="sk-test", model="gpt-4o")
            res = client.chat_completion(
                "sys", "user", institute_id="11111111-1111-1111-1111-111111111111", feature_name="AI Online Test Evaluation", stream=True
            )
            self.assertEqual(res.status_code, 200)

        with self.Session() as s:
            r = s.query(openai_requests).filter(openai_requests.id == "chatcmpl-stream-1").first()
            self.assertIsNotNone(r)
            self.assertEqual(r.service_tier, "batch")
            self.assertEqual(r.cost_status, "CALCULATED")
            self.assertEqual(r.total_cost_usd, Decimal("0.006250000000"))

        # Interrupted stream without usage -> USAGE_MISSING
        interrupted_resp = {
            "id": "chatcmpl-interrupted",
            "model": "gpt-4o",
            "usage": {},
            "credit_exhausted": True,
            "choices": [{"message": {"content": "partial"}}],
        }
        with patch("others.ai_credits.SQLiteDB", return_value=_TestDBWrapper(self.Session)):
            record_ai_usage(interrupted_resp, institute_id="11111111-1111-1111-1111-111111111111", feature_name="Paper Evaluation")

        with self.Session() as s:
            r_int = s.query(openai_requests).filter(openai_requests.id == "chatcmpl-interrupted").first()
            self.assertEqual(r_int.cost_status, "USAGE_MISSING")
            self.assertEqual(r_int.total_tokens, 0)
            self.assertIsNone(r_int.total_cost_usd)
            self.assertIn("Interrupted stream", r_int.cost_unavailable_reason)

    def test_pending_pricing_reconciliation_idempotent_and_respects_timestamp(self):
        t_req = datetime.utcnow() - timedelta(days=2)
        t_legacy = datetime.utcnow() - timedelta(days=10)
        with self.Session() as s:
            # 1. Pending pricing for model not yet synced
            s.add(
                openai_requests(
                    id="req-pending-1",
                    model="gpt-new-model",
                    prompt_tokens=1000,
                    completion_tokens=500,
                    total_tokens=1500,
                    cached_input_tokens=0,
                    credits_consumed=1500,
                    cost_status="PENDING_PRICING",
                    created_date=t_req,
                )
            )
            # 2. Legacy unpriced row (must NEVER be touched)
            s.add(
                openai_requests(
                    id="req-legacy-1",
                    model="gpt-4o",
                    prompt_tokens=1000,
                    completion_tokens=500,
                    total_tokens=1500,
                    credits_consumed=1500,
                    cost_status="LEGACY_UNPRICED",
                    created_date=t_legacy,
                )
            )
            s.commit()

            # Reconcile before pricing exists -> skipped
            res0 = PricingManager.reconcile_pending_pricing(s)
            self.assertEqual(res0["reconciled"], 0)
            self.assertEqual(res0["skipped_no_historical_price"], 1)

            # Add pricing effective AFTER t_req -> must STILL NOT reconcile (don't apply future price!)
            s.add(
                AIModelPricingVersion(
                    provider="openai",
                    model_id="gpt-new-model",
                    processing_tier="standard",
                    context_tier="default",
                    input_price_per_m=Decimal("5.00000000"),
                    output_price_per_m=Decimal("15.00000000"),
                    effective_start=t_req + timedelta(hours=1),
                    effective_end=None,
                    is_active=True,
                    verification_status="VERIFIED",
                    source_url="https://developers.openai.com/api/docs/pricing",
                )
            )
            s.commit()
            res1 = PricingManager.reconcile_pending_pricing(s)
            self.assertEqual(res1["reconciled"], 0)

            # Add historical pricing effective BEFORE t_req -> reconciles!
            s.add(
                AIModelPricingVersion(
                    provider="openai",
                    model_id="gpt-new-model",
                    processing_tier="standard",
                    context_tier="default",
                    input_price_per_m=Decimal("1.00000000"),
                    output_price_per_m=Decimal("4.00000000"),
                    effective_start=t_req - timedelta(days=1),
                    effective_end=t_req + timedelta(hours=1),
                    is_active=False,
                    verification_status="VERIFIED",
                    source_url="https://developers.openai.com/api/docs/pricing",
                )
            )
            s.commit()
            res2 = PricingManager.reconcile_pending_pricing(s)
            self.assertEqual(res2["reconciled"], 1)

            # Second run is idempotent
            res3 = PricingManager.reconcile_pending_pricing(s)
            self.assertEqual(res3["checked"], 0)
            self.assertEqual(res3["reconciled"], 0)

            rec_row = s.query(openai_requests).filter(openai_requests.id == "req-pending-1").first()
            self.assertEqual(rec_row.cost_status, "RECONCILED")
            # 1000*1/1M + 500*4/1M = 0.001 + 0.002 = 0.003
            self.assertEqual(rec_row.total_cost_usd, Decimal("0.003000000000"))

            leg_row = s.query(openai_requests).filter(openai_requests.id == "req-legacy-1").first()
            self.assertEqual(leg_row.cost_status, "LEGACY_UNPRICED")
            self.assertIsNone(leg_row.total_cost_usd)

    def test_db_failure_does_not_break_ai_operation_and_facade_works(self):
        broken_db = MagicMock()
        broken_db.connect.side_effect = RuntimeError("DB down")
        with patch("others.ai_credits.SQLiteDB", return_value=broken_db):
            # Must not raise
            record_ai_usage(
                {
                    "id": "chatcmpl-dbfail",
                    "model": "gpt-4o",
                    "choices": [{"message": {"content": "ok"}}],
                    "usage": {"prompt_tokens": 10, "completion_tokens": 5, "total_tokens": 15},
                },
                institute_id="11111111-1111-1111-1111-111111111111",
            )

        with patch("others.openai_pricing.SQLiteDB", return_value=_TestDBWrapper(self.Session)):
            in_r, out_r = get_model_token_rates("gpt-4o")
            self.assertEqual(in_r, 2.5)
            self.assertEqual(out_r, 10.0)


if __name__ == "__main__":
    unittest.main(verbosity=2)
