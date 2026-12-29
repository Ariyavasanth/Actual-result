import os
import sys
import threading
import time
import unittest
from datetime import datetime, timezone
from decimal import Decimal

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from sqlalchemy import create_engine
from sqlalchemy.pool import StaticPool
from sqlalchemy.dialects.mssql import UNIQUEIDENTIFIER
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.orm import sessionmaker

from db.models import AIModelPricingVersion, AIPricingSyncLog, Base
from jobs.pricing_sync_job import (
    start_pricing_sync_scheduler,
    stop_pricing_sync_scheduler,
)
from services.ai_pricing.pricing_fetcher import FetchResult
from services.ai_pricing.pricing_manager import PricingManager
from services.ai_pricing.pricing_sync import PricingSyncService


@compiles(UNIQUEIDENTIFIER, "sqlite")
def _compile_uuid_sqlite(type_, compiler, **kw):
    return "VARCHAR(36)"


def _html_doc(rows_html: str) -> str:
    return (
        '<astro-island opts=\'{"name":"TextTokenPricingTables","value":true}\' '
        'props=\'{"tier":[0,"standard"]}\'>'
        "<table><tr><th>Model</th><th>Input</th><th>Output</th><th>Cached input</th></tr>"
        f"{rows_html}"
        "</table></astro-island>"
    )


class _StubFetcher:
    def __init__(self, result_or_fn):
        self.result_or_fn = result_or_fn

    def fetch(self):
        if callable(self.result_or_fn):
            return self.result_or_fn()
        return self.result_or_fn


def _ok_fetch(html_text: str) -> FetchResult:
    return FetchResult(
        success=True,
        source_url="https://developers.openai.com/api/docs/pricing",
        final_url="https://developers.openai.com/api/docs/pricing",
        retrieved_at_utc=datetime.now(timezone.utc),
        status_code=200,
        content=html_text,
        method="httpx",
    )


class TestPhase4PricingSync(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine(
            "sqlite:///:memory:",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        Base.metadata.create_all(self.engine)
        self.Session = sessionmaker(bind=self.engine)

    def tearDown(self):
        stop_pricing_sync_scheduler()
        self.engine.dispose()

    def test_unchanged_prices_do_not_create_duplicate_versions(self):
        html = _html_doc("<tr><td>gpt-4o</td><td>$2.50</td><td>$10.00</td><td>$1.25</td></tr>")
        svc = PricingSyncService(fetcher=_StubFetcher(_ok_fetch(html)))

        with self.Session() as s:
            r1 = svc.sync(s, triggered_by="test")
            self.assertEqual(r1.status, "SUCCESS")
            self.assertEqual(r1.new_models_count, 1)

            r2 = svc.sync(s, triggered_by="test")
            self.assertEqual(r2.status, "NO_CHANGES")
            self.assertFalse(r2.is_verified_update)
            self.assertEqual(r2.new_models_count, 0)
            self.assertEqual(r2.price_changes_count, 0)

            versions = s.query(AIModelPricingVersion).all()
            self.assertEqual(len(versions), 1)

    def test_changed_prices_preserve_old_version_and_set_effective_end(self):
        html_v1 = _html_doc("<tr><td>gpt-4o</td><td>$2.50</td><td>$10.00</td><td>$1.25</td></tr>")
        html_v2 = _html_doc("<tr><td>gpt-4o</td><td>$3.00</td><td>$12.00</td><td>$1.50</td></tr>")

        with self.Session() as s:
            PricingSyncService(fetcher=_StubFetcher(_ok_fetch(html_v1))).sync(s, triggered_by="test")
            r2 = PricingSyncService(fetcher=_StubFetcher(_ok_fetch(html_v2))).sync(s, triggered_by="test")
            self.assertEqual(r2.status, "SUCCESS")
            self.assertEqual(r2.price_changes_count, 1)

            versions = (
                s.query(AIModelPricingVersion)
                .order_by(AIModelPricingVersion.effective_start.asc())
                .all()
            )
            self.assertEqual(len(versions), 2)
            old_v, new_v = versions[0], versions[1]
            self.assertFalse(old_v.is_active)
            self.assertIsNotNone(old_v.effective_end)
            self.assertEqual(old_v.input_price_per_m, Decimal("2.50000000"))

            self.assertTrue(new_v.is_active)
            self.assertIsNone(new_v.effective_end)
            self.assertEqual(new_v.input_price_per_m, Decimal("3.00000000"))
            self.assertEqual(old_v.effective_end, new_v.effective_start)

    def test_failed_sync_preserves_verified_pricing_and_logs_failure(self):
        html_v1 = _html_doc("<tr><td>gpt-4o</td><td>$2.50</td><td>$10.00</td><td>$1.25</td></tr>")
        fail_res = FetchResult(
            success=False,
            source_url="https://developers.openai.com/api/docs/pricing",
            final_url=None,
            retrieved_at_utc=datetime.now(timezone.utc),
            status_code=503,
            content="",
            method="httpx",
            error_message="HTTP 503 Service Unavailable",
        )
        with self.Session() as s:
            PricingSyncService(fetcher=_StubFetcher(_ok_fetch(html_v1))).sync(s, triggered_by="test")
            r_fail = PricingSyncService(fetcher=_StubFetcher(fail_res)).sync(s, triggered_by="test")
            self.assertEqual(r_fail.status, "FAILED")
            self.assertFalse(r_fail.is_verified_update)

            active = PricingManager.get_active_pricing(s, "gpt-4o")
            self.assertIsNotNone(active)
            self.assertEqual(active.input_price_per_m, Decimal("2.50000000"))

            logs = s.query(AIPricingSyncLog).all()
            self.assertEqual(len(logs), 2)
            self.assertEqual(logs[1].status, "FAILED")

    def test_pending_approval_does_not_replace_verified_pricing(self):
        html_v1 = _html_doc("<tr><td>gpt-4o</td><td>$2.50</td><td>$10.00</td><td>$1.25</td></tr>")
        html_spike = _html_doc("<tr><td>gpt-4o</td><td>$10.00</td><td>$10.00</td><td>$1.25</td></tr>")

        with self.Session() as s:
            PricingSyncService(fetcher=_StubFetcher(_ok_fetch(html_v1))).sync(s, triggered_by="test")
            r_spike = PricingSyncService(fetcher=_StubFetcher(_ok_fetch(html_spike))).sync(s, triggered_by="test")
            self.assertEqual(r_spike.pending_approvals_count, 1)
            self.assertFalse(r_spike.is_verified_update)

            # Active verified price must remain $2.50
            active = PricingManager.get_active_pricing(s, "gpt-4o")
            self.assertEqual(active.input_price_per_m, Decimal("2.50000000"))

            # Admin approval promotes pending version atomically
            summary = PricingManager.get_monitoring_summary(s)
            self.assertEqual(summary["pending_approvals_count"], 1)
            pv_id = summary["pending_approvals"][0]["pricing_version_id"]
            # Look up by string/UUID matching
            pending_row = (
                s.query(AIModelPricingVersion)
                .filter(AIModelPricingVersion.verification_status == "PENDING_APPROVAL")
                .first()
            )
            PricingManager.approve_pending_version(s, pending_row.pricing_version_id, approved_by="admin-1")
            active_after = PricingManager.get_active_pricing(s, "gpt-4o")
            self.assertEqual(active_after.input_price_per_m, Decimal("10.00000000"))

    def test_discontinued_model_retains_historical_record(self):
        html_v1 = _html_doc(
            "<tr><td>gpt-4o</td><td>$2.50</td><td>$10.00</td><td>$1.25</td></tr>"
            "<tr><td>gpt-old</td><td>$1.00</td><td>$2.00</td><td>$0.50</td></tr>"
        )
        html_v2 = _html_doc("<tr><td>gpt-4o</td><td>$2.50</td><td>$10.00</td><td>$1.25</td></tr>")

        with self.Session() as s:
            PricingSyncService(fetcher=_StubFetcher(_ok_fetch(html_v1))).sync(s, triggered_by="test")
            r2 = PricingSyncService(fetcher=_StubFetcher(_ok_fetch(html_v2))).sync(s, triggered_by="test")
            self.assertEqual(r2.discontinued_count, 1)

            self.assertIsNone(PricingManager.get_active_pricing(s, "gpt-old"))
            old_row = s.query(AIModelPricingVersion).filter(AIModelPricingVersion.model_id == "gpt-old").first()
            self.assertIsNotNone(old_row)
            self.assertFalse(old_row.is_active)
            self.assertIsNotNone(old_row.effective_end)

    def test_concurrent_sync_prevents_duplicate_active_versions(self):
        html = _html_doc("<tr><td>gpt-4o</td><td>$2.50</td><td>$10.00</td><td>$1.25</td></tr>")

        def slow_fetch():
            time.sleep(0.15)
            return _ok_fetch(html)

        results = []

        def worker():
            with self.Session() as s:
                res = PricingSyncService(fetcher=_StubFetcher(slow_fetch)).sync(s, triggered_by="concurrent")
                results.append(res.status)

        t1 = threading.Thread(target=worker)
        t2 = threading.Thread(target=worker)
        t1.start()
        time.sleep(0.02)
        t2.start()
        t1.join()
        t2.join()

        self.assertIn("SUCCESS", results)
        self.assertIn("SKIPPED_LOCKED", results)
        with self.Session() as s:
            active_rows = s.query(AIModelPricingVersion).filter(AIModelPricingVersion.is_active == True).all()  # noqa: E712
            self.assertEqual(len(active_rows), 1)

    def test_scheduler_cannot_start_duplicate_threads(self):
        started_first = start_pricing_sync_scheduler(run_immediately=False)
        started_second = start_pricing_sync_scheduler(run_immediately=False)
        self.assertTrue(started_first)
        self.assertFalse(started_second)


if __name__ == "__main__":
    unittest.main(verbosity=2)
