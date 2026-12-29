import os
import sys
import unittest
from datetime import datetime, timedelta
from decimal import Decimal
from types import SimpleNamespace
from unittest.mock import patch

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from sqlalchemy import create_engine
from sqlalchemy.dialects.mssql import UNIQUEIDENTIFIER
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app import app
from db.models import (
    AIModelPricingVersion,
    AIPageTokenUsage,
    AIPricingSyncLog,
    Base,
    Institute,
    openai_requests,
)


@compiles(UNIQUEIDENTIFIER, "sqlite")
def _compile_uuid_sqlite(type_, compiler, **kw):
    return "VARCHAR(36)"


_orig_bind = UNIQUEIDENTIFIER.bind_processor


def _sqlite_bind(self, dialect):
    if dialect.name == "sqlite":
        return lambda v: str(v) if v is not None else None
    return _orig_bind(self, dialect)


UNIQUEIDENTIFIER.bind_processor = _sqlite_bind


class _TestDB:
    def __init__(self, sf):
        self._sf = sf

    def connect(self):
        return self._sf()


class TestPhase7DashboardAPIs(unittest.TestCase):
    INST_1 = "11111111-1111-1111-1111-111111111111"
    INST_2 = "22222222-2222-2222-2222-222222222222"

    def setUp(self):
        self.engine = create_engine(
            "sqlite:///:memory:",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        Base.metadata.create_all(self.engine)
        self.Session = sessionmaker(bind=self.engine)
        self.client = app.test_client()

        now = datetime(2026, 12, 28, 12, 0, 0)
        dec_dt = datetime(2026, 12, 10, 12, 0, 0)

        with self.Session() as s:
            s.add(Institute(institute_id=self.INST_1, name="Alpha Inst", allocated_credits=50000, active_status=1, is_deleted=False))
            s.add(Institute(institute_id=self.INST_2, name="Beta Inst", allocated_credits=50000, active_status=1, is_deleted=False))

            v_ok = AIModelPricingVersion(
                pricing_version_id="33333333-3333-3333-3333-333333333331",
                provider="openai",
                model_id="gpt-4o",
                processing_tier="standard",
                context_tier="default",
                input_price_per_m=Decimal("2.50000000"),
                output_price_per_m=Decimal("10.00000000"),
                cached_input_price_per_m=Decimal("1.25000000"),
                effective_start=dec_dt - timedelta(days=5),
                effective_end=None,
                is_active=True,
                verification_status="VERIFIED",
                source_url="https://developers.openai.com/api/docs/pricing",
            )
            v_pending = AIModelPricingVersion(
                pricing_version_id="33333333-3333-3333-3333-333333333332",
                provider="openai",
                model_id="gpt-4o",
                processing_tier="standard",
                context_tier="default",
                input_price_per_m=Decimal("9.99000000"),
                output_price_per_m=Decimal("29.99000000"),
                effective_start=now,
                effective_end=None,
                is_active=False,
                verification_status="PENDING_APPROVAL",
                source_url="https://developers.openai.com/api/docs/pricing",
                notes="Unusual price change",
            )
            s.add_all([v_ok, v_pending])
            s.add(AIPricingSyncLog(provider="openai", status="SUCCESS", is_verified_update=True, models_discovered=10, new_models_count=1))

            # Inst 1: 1 CALCULATED (with 3 child pages), 1 LEGACY_UNPRICED, 1 USAGE_MISSING
            req1 = openai_requests(
                request_id="44444444-4444-4444-4444-444444444441",
                id="cmpl-1",
                model="gpt-4o",
                feature_name="Paper Evaluation",
                prompt_tokens=1000,
                cached_input_tokens=400,
                completion_tokens=200,
                total_tokens=1200,
                credits_consumed=1200,
                pricing_version_id="33333333-3333-3333-3333-333333333331",
                input_cost_usd=Decimal("0.001500000000"),
                cached_input_cost_usd=Decimal("0.000500000000"),
                output_cost_usd=Decimal("0.002000000000"),
                total_cost_usd=Decimal("0.004000000000"),
                cost_status="CALCULATED",
                institute_id=self.INST_1,
                created_date=now,
            )
            s.add(req1)
            for pno, tot_c in [(1, Decimal("0.001500000000")), (2, Decimal("0.001500000000")), (3, Decimal("0.001000000000"))]:
                s.add(AIPageTokenUsage(
                    request_id="44444444-4444-4444-4444-444444444441",
                    institute_id=self.INST_1,
                    page_number=pno,
                    input_tokens=333,
                    output_tokens=66,
                    total_tokens=399,
                    total_cost_usd=tot_c,
                    cost_status="CALCULATED",
                    created_date=now,
                ))

            s.add(openai_requests(
                request_id="44444444-4444-4444-4444-444444444442",
                id="cmpl-leg",
                model="gpt-4o",
                feature_name="Paper Evaluation",
                prompt_tokens=500,
                cached_input_tokens=0,
                completion_tokens=100,
                total_tokens=600,
                credits_consumed=600,
                cost_status="LEGACY_UNPRICED",
                institute_id=self.INST_1,
                created_date=dec_dt,
            ))
            s.add(openai_requests(
                request_id="44444444-4444-4444-4444-444444444443",
                id="cmpl-miss",
                model="gpt-4o",
                feature_name="Paper Evaluation",
                prompt_tokens=0,
                cached_input_tokens=0,
                completion_tokens=0,
                total_tokens=0,
                credits_consumed=0,
                cost_status="USAGE_MISSING",
                institute_id=self.INST_1,
                created_date=now,
            ))

            # Inst 2: 1 CALCULATED ($0.01)
            s.add(openai_requests(
                request_id="44444444-4444-4444-4444-444444444444",
                id="cmpl-inst2",
                model="gpt-4o-mini",
                feature_name="AI Question & Answer Generation",
                prompt_tokens=2000,
                cached_input_tokens=0,
                completion_tokens=500,
                total_tokens=2500,
                credits_consumed=2500,
                input_cost_usd=Decimal("0.004000000000"),
                cached_input_cost_usd=Decimal("0"),
                output_cost_usd=Decimal("0.006000000000"),
                total_cost_usd=Decimal("0.010000000000"),
                cost_status="CALCULATED",
                institute_id=self.INST_2,
                created_date=now,
            ))
            s.commit()

    def tearDown(self):
        self.engine.dispose()

    def _auth_patches(self, role="admin", institute_id=None):
        user = SimpleNamespace(
            user_id="user-1",
            email="u@test.com",
            user_role=role,
            role=role,
            institute_id=institute_id or self.INST_1,
        )
        return (
            patch("app.initialize_jwt_validator", return_value="Access granted"),
            patch("app.normalize_global_scope_request", return_value=None),
            patch("app.get_current_user_from_request", return_value=user),
            patch("others.ai_credits.SQLiteDB", return_value=_TestDB(self.Session)),
        )

    def test_institute_admin_blocked_from_super_admin_pricing_and_overview_routes(self):
        p1, p2, p3, p4 = self._auth_patches(role="admin", institute_id=self.INST_1)
        with p1, p2, p3, p4:
            for path in (
                "/edu/api/ai-credits/institutes-overview",
                "/edu/api/ai-credits/pricing/status",
                "/edu/api/ai-credits/pricing/versions",
            ):
                r = self.client.get(path)
                self.assertEqual(r.status_code, 403, f"Expected 403 for {path}")

            for path in (
                "/edu/api/ai-credits/pricing/sync",
                "/edu/api/ai-credits/pricing/approve",
                "/edu/api/ai-credits/pricing/reject",
            ):
                r = self.client.post(path, json={})
                self.assertEqual(r.status_code, 403, f"Expected 403 for {path}")

    def test_institute_summary_feature_and_date_wise_prevent_double_counting_and_legacy_recalc(self):
        p1, p2, p3, p4 = self._auth_patches(role="admin", institute_id=self.INST_1)
        with p1, p2, p3, p4:
            # Summary for Inst 1 (must be $0.004, NOT $0.008 from child pages and NOT recalculated legacy)
            r_sum = self.client.get(f"/edu/api/ai-credits/summary?institute_id={self.INST_1}")
            self.assertEqual(r_sum.status_code, 200)
            d = r_sum.get_json()["data"]
            self.assertAlmostEqual(d["total_cost_usd"], 0.004, places=9)
            self.assertEqual(d["cached_input_tokens"], 400)
            self.assertEqual(d["cost_status_counts"]["CALCULATED"], 1)
            self.assertEqual(d["cost_status_counts"]["LEGACY_UNPRICED"], 1)
            self.assertEqual(d["cost_status_counts"]["USAGE_MISSING"], 1)

            # Feature & model breakdown
            r_fb = self.client.get(f"/edu/api/ai-credits/feature-breakdown?institute_id={self.INST_1}")
            self.assertEqual(r_fb.status_code, 200)
            fb = r_fb.get_json()["data"]
            self.assertAlmostEqual(fb["totals"]["total_cost_usd"], 0.004, places=9)
            self.assertEqual(len(fb["model_breakdown"]), 1)
            self.assertEqual(fb["model_breakdown"][0]["model"], "gpt-4o")
            self.assertEqual(fb["model_breakdown"][0]["cached_input_tokens"], 400)

            # Date-wise filter for Dec 10 (only LEGACY_UNPRICED -> $0.0, 600 tokens)
            r_dw = self.client.get(
                f"/edu/api/ai-credits/date-wise-report?institute_id={self.INST_1}&start_date=2026-12-10&end_date=2026-12-10"
            )
            self.assertEqual(r_dw.status_code, 200)
            dw = r_dw.get_json()["data"]
            self.assertEqual(len(dw), 1)
            self.assertEqual(dw[0]["total_tokens"], 600)
            self.assertEqual(dw[0]["total_cost_usd"], 0.0)
            self.assertEqual(dw[0]["cost_status_counts"]["LEGACY_UNPRICED"], 1)

    def test_super_admin_visibility_and_pricing_monitoring_and_approval(self):
        p1, p2, p3, p4 = self._auth_patches(role="super_admin", institute_id=self.INST_1)
        with p1, p2, p3, p4:
            # Global summary ($0.004 + $0.010 = $0.014)
            r_all = self.client.get("/edu/api/ai-credits/summary?institute_id=all")
            self.assertEqual(r_all.status_code, 200)
            self.assertAlmostEqual(r_all.get_json()["data"]["total_cost_usd"], 0.014, places=9)

            # Institutes overview
            r_ov = self.client.get("/edu/api/ai-credits/institutes-overview")
            self.assertEqual(r_ov.status_code, 200)
            ov = {x["name"]: x for x in r_ov.get_json()["data"]}
            self.assertAlmostEqual(ov["Alpha Inst"]["total_cost_usd"], 0.004, places=9)
            self.assertAlmostEqual(ov["Beta Inst"]["total_cost_usd"], 0.010, places=9)

            # Pricing monitoring status
            r_ps = self.client.get("/edu/api/ai-credits/pricing/status")
            self.assertEqual(r_ps.status_code, 200)
            ps = r_ps.get_json()["data"]
            self.assertEqual(ps["pending_approvals_count"], 1)
            self.assertEqual(ps["active_verified_models_count"], 1)

            # Versions list
            r_pv = self.client.get("/edu/api/ai-credits/pricing/versions")
            self.assertEqual(r_pv.status_code, 200)
            self.assertEqual(len(r_pv.get_json()["data"]), 2)

            # Approve pending version
            r_app = self.client.post(
                "/edu/api/ai-credits/pricing/approve",
                json={"pricing_version_id": "33333333-3333-3333-3333-333333333332", "reconcile_pending": False},
            )
            self.assertEqual(r_app.status_code, 200)
            self.assertEqual(r_app.get_json()["data"]["verification_status"], "VERIFIED")


if __name__ == "__main__":
    unittest.main(verbosity=2)
