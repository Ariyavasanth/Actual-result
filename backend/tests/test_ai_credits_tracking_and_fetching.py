import os
import sys
import threading
import unittest
from datetime import datetime, timedelta
from decimal import Decimal
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from sqlalchemy import create_engine
from sqlalchemy.dialects.mssql import UNIQUEIDENTIFIER
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app import app
from db.models import (
    AIModelPricingVersion,
    Base,
    Exam,
    Exam_Attempt,
    ExamSchedule,
    Institute,
    User,
    openai_requests,
)
from others.ai_credits import (
    AICreditManager,
    ensure_openai_requests_columns,
    record_ai_usage,
    resolve_institute_id,
)
from others.llm import openai_client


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


class TestAICreditsTrackingAndFetching(unittest.TestCase):
    INST_SUNSHINE = "11111111-1111-1111-1111-aaaaaaaaaaaa"
    INST_OTHER = "22222222-2222-2222-2222-bbbbbbbbbbbb"
    USER_1 = "33333333-3333-3333-3333-cccccccccccc"
    EXAM_1 = "44444444-4444-4444-4444-dddddddddddd"
    SCHED_1 = "55555555-5555-5555-5555-eeeeeeeeeeee"
    ATTEMPT_1 = "66666666-6666-6666-6666-ffffffffffff"

    def setUp(self):
        self.engine = create_engine(
            "sqlite:///:memory:",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        Base.metadata.create_all(self.engine)
        self.Session = sessionmaker(bind=self.engine)
        self.client = app.test_client()

        now = datetime.utcnow()
        with self.Session() as s:
            s.add(
                Institute(
                    institute_id=self.INST_SUNSHINE,
                    name="Sunshine International School",
                    allocated_credits=250000,
                    active_status=1,
                    is_deleted=False,
                )
            )
            s.add(
                Institute(
                    institute_id=self.INST_OTHER,
                    name="Other Institute",
                    allocated_credits=100000,
                    active_status=1,
                    is_deleted=False,
                )
            )
            s.add(
                User(
                    user_id=self.USER_1,
                    institute_id=self.INST_SUNSHINE,
                    full_name="Sunshine Admin",
                    user_name="sunshine_admin",
                    email="admin@sunshine.edu",
                    user_role="admin",
                    active_status=1,
                    is_deleted=False,
                )
            )
            s.add(
                Exam(
                    exam_id=self.EXAM_1,
                    title="Math Paper Test",
                    institute_id=self.INST_SUNSHINE,
                )
            )
            s.add(
                ExamSchedule(
                    schedule_id=self.SCHED_1,
                    exam_id=self.EXAM_1,
                    title="Math Schedule",
                    institute_id=self.INST_SUNSHINE,
                    start_time=now,
                    end_time=now + timedelta(hours=2),
                )
            )
            s.add(
                Exam_Attempt(
                    attempt_id=self.ATTEMPT_1,
                    schedule_id=self.SCHED_1,
                    user_id=self.USER_1,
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
            s.commit()

    def tearDown(self):
        self.engine.dispose()

    def _auth_patches(self, role="admin", institute_id=None):
        user = SimpleNamespace(
            user_id=self.USER_1,
            email="admin@sunshine.edu",
            user_role=role,
            role=role,
            institute_id=institute_id or self.INST_SUNSHINE,
        )
        return (
            patch("app.initialize_jwt_validator", return_value="Access granted"),
            patch("app.normalize_global_scope_request", return_value=None),
            patch("app.get_current_user_from_request", return_value=user),
            patch("others.ai_credits.SQLiteDB", return_value=_TestDB(self.Session)),
        )

    def test_background_thread_resolve_and_record_without_request_context(self):
        """Background threads (bulk eval / async upload) have no Flask request context."""
        errors = []
        results = {}

        def worker():
            try:
                with patch("others.ai_credits.SQLiteDB", return_value=_TestDB(self.Session)):
                    # Resolve from attempt_id, schedule_id, exam_id, username, and ignore 'unknown'
                    results["by_attempt"] = resolve_institute_id(attempt_id=self.ATTEMPT_1, allow_all=False)
                    results["by_schedule"] = resolve_institute_id(schedule_id=self.SCHED_1, allow_all=False)
                    results["by_exam"] = resolve_institute_id(exam_id=self.EXAM_1, allow_all=False)
                    results["by_username"] = resolve_institute_id(user_id="sunshine_admin", allow_all=False)
                    results["by_email"] = resolve_institute_id(user_id="admin@sunshine.edu", allow_all=False)
                    results["unknown_with_exam"] = resolve_institute_id(
                        user_id="unknown", exam_id=self.EXAM_1, allow_all=False
                    )
                    results["reject_all_on_write"] = resolve_institute_id(
                        explicit_inst_id="all", allow_all=False
                    )
                    results["allow_all_on_read"] = resolve_institute_id(
                        explicit_inst_id="all", allow_all=True
                    )

                    # Response with empty choices but valid usage (Responses API / edge case)
                    mock_resp = {
                        "id": "resp-bg-1",
                        "model": "gpt-4o",
                        "choices": [],
                        "usage": {"prompt_tokens": 300, "completion_tokens": 120, "total_tokens": 420},
                    }
                    record_ai_usage(
                        mock_resp,
                        feature_name="Paper Evaluation",
                        user_id="unknown",
                        exam_id=self.EXAM_1,
                        schedule_id=self.SCHED_1,
                    )
            except Exception as exc:
                errors.append(exc)

        t = threading.Thread(target=worker)
        t.start()
        t.join(timeout=15)

        self.assertEqual(errors, [])
        self.assertEqual(results["by_attempt"], self.INST_SUNSHINE)
        self.assertEqual(results["by_schedule"], self.INST_SUNSHINE)
        self.assertEqual(results["by_exam"], self.INST_SUNSHINE)
        self.assertEqual(results["by_username"], self.INST_SUNSHINE)
        self.assertEqual(results["by_email"], self.INST_SUNSHINE)
        self.assertEqual(results["unknown_with_exam"], self.INST_SUNSHINE)
        self.assertIsNone(results["reject_all_on_write"])
        self.assertEqual(results["allow_all_on_read"], "all")

        with self.Session() as s:
            row = s.query(openai_requests).filter(openai_requests.id == "resp-bg-1").first()
            self.assertIsNotNone(row)
            self.assertEqual(row.institute_id, self.INST_SUNSHINE)
            self.assertEqual(row.total_tokens, 420)
            self.assertEqual(row.credits_consumed, 420)
            self.assertEqual(row.cost_status, "CALCULATED")

    def test_case_insensitive_uuid_and_effective_tokens_fallback(self):
        """Uppercase/lowercase UUID mismatch and rows with total_tokens=0 must still sum in balance & dashboard APIs."""
        now = datetime.utcnow()
        upper_inst = self.INST_SUNSHINE.upper()
        with self.Session() as s:
            # Row 1: total_tokens is 0 but credits_consumed is 600, uppercase institute UUID
            s.add(
                openai_requests(
                    request_id="77777777-7777-7777-7777-000000000001",
                    id="cmpl-fallback-1",
                    model="gpt-4o",
                    feature_name="Online Question Generation",
                    prompt_tokens=400,
                    cached_input_tokens=0,
                    completion_tokens=200,
                    total_tokens=0,
                    credits_consumed=600,
                    cost_status="LEGACY_UNPRICED",
                    institute_id=upper_inst,
                    created_date=now,
                )
            )
            # Row 2: total_tokens is 0 and credits_consumed is 0, but prompt+completion = 350
            s.add(
                openai_requests(
                    request_id="77777777-7777-7777-7777-000000000002",
                    id="cmpl-fallback-2",
                    model="gpt-4o",
                    feature_name="Paper Evaluation",
                    prompt_tokens=250,
                    cached_input_tokens=0,
                    completion_tokens=100,
                    total_tokens=0,
                    credits_consumed=0,
                    cost_status="CALCULATED",
                    input_cost_usd=Decimal("0.000625000000"),
                    cached_input_cost_usd=Decimal("0"),
                    output_cost_usd=Decimal("0.001000000000"),
                    total_cost_usd=Decimal("0.001625000000"),
                    institute_id=self.INST_SUNSHINE,
                    created_date=now,
                )
            )
            s.commit()

            with patch("others.ai_credits.SQLiteDB", return_value=_TestDB(self.Session)):
                allocated, used_tokens, remaining, has_alloc = AICreditManager.get_institute_balance(
                    s, self.INST_SUNSHINE
                )
                self.assertTrue(has_alloc)
                self.assertEqual(allocated, 250000)
                self.assertEqual(used_tokens, 950)
                self.assertEqual(remaining, 250000 - 950)

        p1, p2, p3, p4 = self._auth_patches(role="admin", institute_id=self.INST_SUNSHINE)
        with p1, p2, p3, p4:
            # Also verify non-superadmin cannot spoof another institute_id or 'all'
            r_sum = self.client.get(
                f"/edu/api/ai-credits/summary?institute_id={self.INST_OTHER}",
                headers={"X-Institute-Id": "all"},
            )
            self.assertEqual(r_sum.status_code, 200)
            sum_data = r_sum.get_json()["data"]
            self.assertEqual(sum_data["institute_id"], self.INST_SUNSHINE)
            self.assertEqual(sum_data["used_credits"], 950)
            self.assertEqual(sum_data["total_tokens"], 950)
            self.assertEqual(sum_data["total_operations"], 2)

            r_bd = self.client.get("/edu/api/ai-credits/feature-breakdown?institute_id=all")
            self.assertEqual(r_bd.status_code, 200)
            bd_totals = r_bd.get_json()["data"]["totals"]
            self.assertEqual(bd_totals["total_tokens"], 950)
            self.assertEqual(bd_totals["count"], 2)

            r_an = self.client.get("/edu/api/ai-credits/analytics?period=weekly&institute_id=all")
            self.assertEqual(r_an.status_code, 200)
            self.assertEqual(r_an.get_json()["data"]["period_total"], 950)

            r_dw = self.client.get("/edu/api/ai-credits/date-wise-report?institute_id=all")
            self.assertEqual(r_dw.status_code, 200)
            dw_items = r_dw.get_json()["data"]
            self.assertEqual(sum(item["total_tokens"] for item in dw_items), 950)

    def test_ensure_openai_requests_columns_idempotent_without_session_poison(self):
        with self.Session() as s:
            ensure_openai_requests_columns(s)
            ensure_openai_requests_columns(s)
            # Session must still be healthy and usable without PendingRollbackError
            count = s.query(Institute).count()
            self.assertEqual(count, 2)

    def test_chat_completion_resolves_institute_id_before_recording(self):
        mock_http_resp = MagicMock()
        mock_http_resp.status_code = 200
        mock_http_resp.json.return_value = {
            "id": "resp-chat-1",
            "model": "gpt-4o",
            "usage": {
                "prompt_tokens": 100,
                "completion_tokens": 50,
                "total_tokens": 150,
            },
            "choices": [{"message": {"content": "ok"}}],
        }

        with patch("others.ai_credits.SQLiteDB", return_value=_TestDB(self.Session)), patch(
            "others.llm.httpx.post", return_value=mock_http_resp
        ):
            client = openai_client(api_key="test-key", model="gpt-4o")
            resp = client.chat_completion(
                system_message="sys",
                InputData="hi",
                feature_name="Paper Evaluation",
                attempt_id=self.ATTEMPT_1,
                user_name="unknown",
                stream=False,
            )
            self.assertEqual(resp.status_code, 200)
            self.assertTrue(getattr(resp, "_usage_recorded", False))

        with self.Session() as s:
            row = s.query(openai_requests).filter(openai_requests.id == "resp-chat-1").first()
            self.assertIsNotNone(row)
            self.assertEqual(row.institute_id, self.INST_SUNSHINE)
            self.assertEqual(row.total_tokens, 150)
            self.assertEqual(row.credits_consumed, 150)

    def test_record_ai_usage_preserves_qa_session_meta_and_clamps_long_fields(self):
        long_session = '{"title": "Formative Assessment - IV, Science, Class VI", "subject": "Science", "source": "manual"}'
        resp_json = {
            "id": "chatcmpl-qa-long-1",
            "model": "gpt-4o",
            "service_tier": "standard",
            "system_fingerprint": "fp_very_long_fingerprint_1234567890",
            "choices": [{"message": {"role": "assistant", "content": "ok"}, "finish_reason": "content_filter"}],
            "usage": {"prompt_tokens": 500, "completion_tokens": 100, "total_tokens": 600},
        }
        with patch("others.ai_credits.SQLiteDB", return_value=_TestDB(self.Session)):
            record_ai_usage(
                resp_json,
                institute_id=self.INST_SUNSHINE,
                user_id=self.USER_1,
                feature_name="AI Question Extraction",
                endpoint="/extract-questions-from-paper",
                session_id=long_session,
            )

        with self.Session() as s:
            row = s.query(openai_requests).filter(openai_requests.id == "chatcmpl-qa-long-1").first()
            self.assertIsNotNone(row)
            self.assertEqual(row.session_id, long_session)
            self.assertEqual(row.finish_reason, "content_filter")
            self.assertEqual(row.credits_consumed, 600)


if __name__ == "__main__":
    unittest.main()
