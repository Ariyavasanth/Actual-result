import os
import sys
import uuid
import unittest
from contextlib import ExitStack
from unittest.mock import patch

from sqlalchemy import create_engine
from sqlalchemy.dialects.mssql import UNIQUEIDENTIFIER
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from db.models import (
    Answer,
    Base,
    Exam,
    ExamQuestionMapping,
    Exam_Attempt,
    Option,
    Question,
)
from others import exams as exams_mod
from others.bulk_eval_manager import BulkEvaluationManager


@compiles(UNIQUEIDENTIFIER, "sqlite")
def _compile_uuid_sqlite(type_, compiler, **kw):
    return "VARCHAR(36)"


_orig_bind = UNIQUEIDENTIFIER.bind_processor


def _sqlite_bind(self, dialect):
    if dialect.name == "sqlite":
        return lambda v: str(v) if v is not None else None
    return _orig_bind(self, dialect)


UNIQUEIDENTIFIER.bind_processor = _sqlite_bind


class _FakeDB:
    """SQLiteDB drop-in backed by a shared per-test temporary SQLite engine."""

    def __init__(self, session_factory):
        self._factory = session_factory
        self._session = None

    def connect(self):
        self._session = self._factory()
        return self._session

    def close(self):
        if self._session is not None:
            self._session.close()
            self._session = None


def _make_eval_item(qid, qnum, marks=2.0, feedback="Good"):
    return {
        "question_id": qid,
        "question_number": qnum,
        "student_answer_snippet": f"Answer for Q{qnum}",
        "detected_on_pages": [1],
        "answer_regions": [{"page": 1, "box_2d": [10, 10, 100, 500]}],
        "relevance_classification": "Directly answers question",
        "suggested_marks": marks,
        "max_marks": 2.0,
        "is_correct": 1 if marks >= 2.0 else 0,
        "confidence_breakdown": {
            "handwriting_readability": 95,
            "crossed_out_answers": 95,
            "mcq_option_text_consistency": None,
            "mcq_option_matching": None,
            "answer_page_continuity": 95,
            "question_number_identification": 95,
        },
        "manual_review_required": 0,
        "attention_reasons": [],
        "missing": [],
        "incomplete": [],
        "incorrect": [],
        "feedback": feedback,
    }


class TestDuplicateQuestionCounting(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine(
            "sqlite:///:memory:",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        Base.metadata.create_all(self.engine)
        self.SessionLocal = sessionmaker(bind=self.engine)

        self.exam_id = str(uuid.uuid4())
        self.user_id = str(uuid.uuid4())
        self.qids = []

        sess = self.SessionLocal()
        try:
            exam = Exam(
                exam_id=self.exam_id,
                title="17Q Regression Exam",
                subject_name="Science",
                institute_id="inst-1",
                duration_mins=60,
                total_questions=17,
                total_marks=34.0,
                pass_mark=40,
                published=1,
                test_mode="paper",
            )
            sess.add(exam)
            for idx in range(1, 18):
                qid = str(uuid.uuid4())
                self.qids.append(qid)
                sess.add(
                    Question(
                        question_id=qid,
                        question_text=f"Question {idx}",
                        question_type="descriptive",
                        marks=2.0,
                    )
                )
                sess.add(
                    Option(
                        options_id=str(uuid.uuid4()),
                        question_id=qid,
                        option_text=f"Model answer {idx}",
                        is_correct=1,
                    )
                )
                sess.add(
                    ExamQuestionMapping(
                        map_id=str(uuid.uuid4()),
                        exam_id=self.exam_id,
                        question_id=qid,
                        order_number=idx,
                    )
                )
            sess.commit()
        finally:
            sess.close()

    def tearDown(self):
        self.engine.dispose()

    def _run_sheet_eval(self, streamed_items, file_items=None, replace=True, fail_on_qids=None):
        events = []
        fail_on_qids = set(fail_on_qids or [])

        def _on_progress(ev_name, payload):
            events.append((ev_name, payload))

        def _fake_detect(*args, **kwargs):
            return {
                "status": True,
                "pages": [{"page_number": 1, "questions": [{"question_number": i, "status": "detected"} for i in range(1, 18)]}],
                "all_detected_question_numbers": list(range(1, 18)),
                "uncertain_question_numbers": [],
                "usage": {"prompt_tokens": 10, "completion_tokens": 10, "total_tokens": 20},
            }

        def _fake_transcribe(*args, **kwargs):
            return {"status": True, "transcriptions_by_qnum": {}}

        def _fake_evaluate(*args, **kwargs):
            cb = kwargs.get("on_question_evaluated")
            for item in streamed_items:
                if cb:
                    cb(item)
            return {"status": True, "evaluations": list(streamed_items), "usage": {"prompt_tokens": 10, "completion_tokens": 10, "total_tokens": 20}}

        if fail_on_qids:
            # Raise on DB commit/add only when persisting Answer for target qid, keeping session.query(Answer) intact
            orig_answer_init = exams_mod.Answer.__init__

            def _failing_answer_init(self_ans, *a, **kw):
                if str(kw.get("question_id")) in fail_on_qids:
                    raise RuntimeError("Simulated DB save error")
                return orig_answer_init(self_ans, *a, **kw)

        with ExitStack() as stack:
            stack.enter_context(patch.object(exams_mod, "SQLiteDB", side_effect=lambda: _FakeDB(self.SessionLocal)))
            stack.enter_context(patch("others.gcs_service.gcs_storage.is_gcs_active", return_value=True))
            stack.enter_context(patch("others.gcs_service.gcs_storage.upload_media", return_value=None))
            stack.enter_context(patch("others.gcs_service.gcs_storage.delete_media", return_value=None))
            stack.enter_context(
                patch(
                    "others.gcs_service.gcs_storage.generate_signed_url",
                    side_effect=lambda path, expiration_minutes=60: f"https://example.test/{path}",
                )
            )
            stack.enter_context(patch("others.ai_credits.AICreditManager.resolve_institute_id", return_value="inst-1"))
            stack.enter_context(patch("others.ai_credits.AICreditManager.check_and_reserve", return_value=(True, None, 200, 100000)))
            stack.enter_context(patch("others.llm.openai_client", return_value=object()))
            stack.enter_context(patch("others.llm.vision_detect_question_anchors", side_effect=_fake_detect))
            stack.enter_context(patch("others.llm.vision_transcribe_answersheet", side_effect=_fake_transcribe))
            stack.enter_context(patch("others.llm.vision_evaluate_answersheet", side_effect=_fake_evaluate))
            if fail_on_qids:
                stack.enter_context(patch.object(exams_mod.Answer, "__init__", _failing_answer_init))

            res, status = exams_mod.process_single_student_answer_sheet(
                exam_id=self.exam_id,
                user_id=self.user_id,
                file_items=file_items or [("page1.jpg", b"fake-jpeg-bytes")],
                replace=replace,
                on_progress=_on_progress,
                schedule_id=self.exam_id,
                institute_id="inst-1",
            )
        return res, status, events

    def test_17_unique_questions_gives_17_of_17_and_evaluated(self):
        items = [_make_eval_item(qid, i + 1, marks=2.0) for i, qid in enumerate(self.qids)]
        res, status, events = self._run_sheet_eval(items)
        self.assertEqual(status, 200)
        self.assertTrue(res["status"])

        saved_events = [p for name, p in events if name == "question_saved"]
        self.assertEqual(len(saved_events), 17)
        self.assertEqual([e["completed_questions"] for e in saved_events], list(range(1, 18)))
        self.assertTrue(all(e["total_questions"] == 17 for e in saved_events))

        sess = self.SessionLocal()
        try:
            att = sess.query(Exam_Attempt).filter(Exam_Attempt.user_id == self.user_id).first()
            self.assertEqual(att.status, "evaluated")
            self.assertEqual(att.score, 34.0)
            self.assertEqual(sess.query(Answer).filter(Answer.attempt_id == att.attempt_id).count(), 17)
        finally:
            sess.close()

    def test_duplicate_question_preserves_updated_marks_without_double_counting(self):
        items = [_make_eval_item(qid, i + 1, marks=1.0, feedback="Initial") for i, qid in enumerate(self.qids)]
        # Repeat Q1 with updated marks (2.0 instead of 1.0) and repeat Q2, Q3, Q4 (21 callbacks total)
        items.append(_make_eval_item(self.qids[0], 1, marks=2.0, feedback="Updated Q1"))
        items.append(_make_eval_item(self.qids[1], 2, marks=1.0, feedback="Duplicate Q2"))
        items.append(_make_eval_item(self.qids[2], 3, marks=1.0, feedback="Duplicate Q3"))
        items.append(_make_eval_item(self.qids[3], 4, marks=1.0, feedback="Duplicate Q4"))

        res, status, events = self._run_sheet_eval(items)
        self.assertEqual(status, 200)
        self.assertTrue(res["status"])

        saved_events = [p for name, p in events if name == "question_saved"]
        self.assertTrue(all(e["completed_questions"] <= 17 for e in saved_events))
        self.assertEqual(max(e["completed_questions"] for e in saved_events), 17)

        sess = self.SessionLocal()
        try:
            att = sess.query(Exam_Attempt).filter(Exam_Attempt.user_id == self.user_id).first()
            self.assertEqual(att.status, "evaluated")
            # Q1 updated from 1.0 to 2.0, Q2..Q17 are 1.0 -> 2.0 + 16*1.0 = 18.0
            self.assertEqual(att.score, 18.0)
            q1_ans = sess.query(Answer).filter(Answer.attempt_id == att.attempt_id, Answer.question_id == self.qids[0]).first()
            self.assertEqual(q1_ans.marks_awarded, 2.0)
            self.assertEqual(q1_ans.feedback, "Updated Q1")
        finally:
            sess.close()

    def test_unexpected_question_id_not_counted(self):
        items = [_make_eval_item(qid, i + 1, marks=2.0) for i, qid in enumerate(self.qids)]
        # Inject bogus/unexpected question_id not in exam rubric
        items.insert(5, _make_eval_item("unexpected-bogus-qid-999", 99, marks=2.0))

        res, status, events = self._run_sheet_eval(items)
        self.assertEqual(status, 200)
        saved_events = [p for name, p in events if name == "question_saved"]
        self.assertEqual(len(saved_events), 17)
        self.assertTrue(all(e["completed_questions"] <= 17 for e in saved_events))
        self.assertEqual(saved_events[-1]["completed_questions"], 17)

    def test_multipage_answer_sheet_with_duplicates_gives_17_of_17(self):
        items = [_make_eval_item(qid, i + 1, marks=2.0) for i, qid in enumerate(self.qids)]
        # Simulate Q5 and Q6 re-emitted across page boundary
        items.append(_make_eval_item(self.qids[4], 5, marks=2.0))
        items.append(_make_eval_item(self.qids[5], 6, marks=2.0))
        pages = [
            ("page1.jpg", b"p1"),
            ("page2.jpg", b"p2"),
            ("page3.jpg", b"p3"),
        ]
        res, status, events = self._run_sheet_eval(items, file_items=pages)
        self.assertEqual(status, 200)
        self.assertEqual(res["data"]["total_pages"], 3)
        saved_events = [p for name, p in events if name == "question_saved"]
        self.assertTrue(all(e["completed_questions"] <= 17 for e in saved_events))
        self.assertEqual(saved_events[-1]["completed_questions"], 17)

    def test_partial_failure_preserves_failed_count_and_in_progress_status(self):
        items = [_make_eval_item(qid, i + 1, marks=2.0) for i, qid in enumerate(self.qids)]
        res, status, events = self._run_sheet_eval(items, fail_on_qids={self.qids[16]})
        self.assertEqual(status, 200)
        saved_events = [p for name, p in events if name == "question_saved"]
        self.assertTrue(all(e["completed_questions"] <= 16 for e in saved_events))
        self.assertEqual(saved_events[-1]["failed_questions"], 1)

        sess = self.SessionLocal()
        try:
            att = sess.query(Exam_Attempt).filter(Exam_Attempt.user_id == self.user_id).first()
            self.assertEqual(att.status, "in_progress")
        finally:
            sess.close()

    def test_resume_mode_does_not_double_count_already_evaluated(self):
        # Seed an interrupted in_progress attempt with only the first 5 questions saved
        sess = self.SessionLocal()
        try:
            att_id = str(uuid.uuid4())
            sess.add(
                Exam_Attempt(
                    attempt_id=att_id,
                    user_id=self.user_id,
                    schedule_id=self.exam_id,
                    status="in_progress",
                )
            )
            for qid in self.qids[:5]:
                sess.add(
                    Answer(
                        answer_id=str(uuid.uuid4()),
                        attempt_id=att_id,
                        schedule_id=self.exam_id,
                        user_id=self.user_id,
                        question_id=qid,
                        marks_awarded=2.0,
                        ai_marks=2.0,
                        is_validated=1,
                        is_correct=1,
                    )
                )
            sess.commit()
        finally:
            sess.close()

        # Resume run (replace=False): AI streams remaining 12 questions (plus an unexpected duplicate of Q1)
        remaining_plus_dup = [_make_eval_item(self.qids[0], 1, marks=2.0)] + [
            _make_eval_item(qid, i + 6, marks=2.0) for i, qid in enumerate(self.qids[5:])
        ]
        res, status, events = self._run_sheet_eval(remaining_plus_dup, replace=False)
        self.assertEqual(status, 200)

        saved_events = [p for name, p in events if name == "question_saved"]
        self.assertTrue(all(e["completed_questions"] <= 17 for e in saved_events))

        sess = self.SessionLocal()
        try:
            att = sess.query(Exam_Attempt).filter(Exam_Attempt.user_id == self.user_id).first()
            self.assertEqual(att.status, "evaluated")
            self.assertEqual(att.score, 34.0)
        finally:
            sess.close()

    def test_bulk_manager_does_not_exceed_17_with_deduplicated_events(self):
        # Verify BulkEvaluationManager tracks completed_questions accurately without exceeding 17
        mgr = BulkEvaluationManager.__new__(BulkEvaluationManager)
        mgr.jobs = {
            "job-1": {
                "job_id": "job-1",
                "exam_id": self.exam_id,
                "status": "in_progress",
                "created_at": "2026-12-30T00:00:00",
                "total_students": 1,
                "completed_students": 0,
                "failed_students": 0,
                "students": {
                    self.user_id: {
                        "user_id": self.user_id,
                        "student_name": "Student 1",
                        "roll_no": "1",
                        "status": "evaluating",
                        "status_phase": "Detecting Questions...",
                        "total_questions": 17,
                        "completed_questions": 0,
                        "failed_questions": 0,
                        "questions": [{"question_id": qid, "number": i + 1, "status": "Evaluating", "marks": None} for i, qid in enumerate(self.qids)],
                    }
                },
            }
        }
        import threading
        from collections import defaultdict
        mgr.lock = threading.RLock()
        mgr.listeners = defaultdict(list)

        items = [_make_eval_item(qid, i + 1, marks=2.0) for i, qid in enumerate(self.qids)]
        items.extend([_make_eval_item(self.qids[0], 1, marks=2.0)] * 4)

        def _forward_progress(ev_name, payload):
            if ev_name == "question_saved":
                with mgr.lock:
                    st = mgr.jobs["job-1"]["students"][self.user_id]
                    st["completed_questions"] = payload.get("completed_questions", st["completed_questions"])
                    if payload.get("total_questions"):
                        st["total_questions"] = payload["total_questions"]

        def _fake_detect(*args, **kwargs):
            return {"status": True, "pages": [], "all_detected_question_numbers": list(range(1, 18)), "uncertain_question_numbers": []}

        def _fake_transcribe(*args, **kwargs):
            return {"status": True, "transcriptions_by_qnum": {}}

        def _fake_evaluate(*args, **kwargs):
            cb = kwargs.get("on_question_evaluated")
            for item in items:
                cb(item)
            return {"status": True, "evaluations": items, "usage": {}}

        with ExitStack() as stack:
            stack.enter_context(patch.object(exams_mod, "SQLiteDB", side_effect=lambda: _FakeDB(self.SessionLocal)))
            stack.enter_context(patch("others.gcs_service.gcs_storage.is_gcs_active", return_value=True))
            stack.enter_context(patch("others.gcs_service.gcs_storage.upload_media", return_value=None))
            stack.enter_context(patch("others.gcs_service.gcs_storage.delete_media", return_value=None))
            stack.enter_context(patch("others.gcs_service.gcs_storage.generate_signed_url", side_effect=lambda path, expiration_minutes=60: f"https://example.test/{path}"))
            stack.enter_context(patch("others.ai_credits.AICreditManager.resolve_institute_id", return_value="inst-1"))
            stack.enter_context(patch("others.ai_credits.AICreditManager.check_and_reserve", return_value=(True, None, 200, 100000)))
            stack.enter_context(patch("others.llm.openai_client", return_value=object()))
            stack.enter_context(patch("others.llm.vision_detect_question_anchors", side_effect=_fake_detect))
            stack.enter_context(patch("others.llm.vision_transcribe_answersheet", side_effect=_fake_transcribe))
            stack.enter_context(patch("others.llm.vision_evaluate_answersheet", side_effect=_fake_evaluate))

            res, status = exams_mod.process_single_student_answer_sheet(
                exam_id=self.exam_id,
                user_id=self.user_id,
                file_items=[("page1.jpg", b"fake")],
                replace=True,
                on_progress=_forward_progress,
                schedule_id=self.exam_id,
                institute_id="inst-1",
            )

        self.assertEqual(status, 200)
        st = mgr.jobs["job-1"]["students"][self.user_id]
        self.assertEqual(st["completed_questions"], 17)
        self.assertEqual(st["total_questions"], 17)


if __name__ == "__main__":
    unittest.main(verbosity=2)
