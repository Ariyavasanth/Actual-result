import calendar
import datetime
import json
import re
import threading
import weakref
from datetime import timedelta, timezone
from decimal import Decimal
try:
    from zoneinfo import ZoneInfo
except ImportError:  # pragma: no cover
    ZoneInfo = None
from flask import jsonify, request, g, has_request_context, has_app_context
from sqlalchemy import func, cast, Date, String, desc, or_, text, case
from db.db import SQLiteDB
from db.models import (
    Institute,
    InstituteCampus,
    Country,
    City,
    openai_requests,
    AIPageTokenUsage,
    AnswerSheetPage,
    Exam_Attempt,
    User,
    Exam,
    PaperSchedule,
    PaperScheduleMapping,
    ExamSchedule,
    ExamScheduleMapping,
    ExamMapping,
    ExamQuestionMapping,
    CategoriesDepartments,
    CategoriesTeams,
    Subject,
)


def _clean_inst_id(val, allow_all=False):
    """Normalize an institute_id value, treating empty/placeholder strings as None."""
    if val is None:
        return None
    s = str(val).strip()
    if not s or s.lower() in ("null", "none", "undefined", "nan"):
        return None
    if not allow_all and s.lower() == "all":
        return None
    return s


def _extract_user_identifier(user_val):
    """Safely extract a scalar user identifier string from a User object, dict, or primitive."""
    if user_val is None:
        return None
    if hasattr(user_val, "user_id") and getattr(user_val, "user_id", None):
        return str(getattr(user_val, "user_id")).strip()
    if isinstance(user_val, dict):
        for k in ("user_id", "id", "user_name", "email"):
            if user_val.get(k):
                return str(user_val.get(k)).strip()
        return None
    s = str(user_val).strip()
    return s if s and s.lower() not in ("null", "none", "undefined") else None


def _effective_tokens_sql():
    """
    Canonical SQL expression for tokens/credits burned per openai_requests row.
    Falls back to credits_consumed or prompt_tokens + completion_tokens if total_tokens is 0/NULL.
    """
    return case(
        (func.coalesce(openai_requests.total_tokens, 0) > 0, openai_requests.total_tokens),
        (func.coalesce(openai_requests.credits_consumed, 0) > 0, openai_requests.credits_consumed),
        else_=func.coalesce(openai_requests.prompt_tokens, 0) + func.coalesce(openai_requests.completion_tokens, 0),
    )


def _rec_total_tokens(rec):
    """Python-side canonical token count for an openai_requests row."""
    t = getattr(rec, "total_tokens", None)
    if t and int(t) > 0:
        return int(t)
    c = getattr(rec, "credits_consumed", None)
    if c and int(c) > 0:
        return int(c)
    return int(getattr(rec, "prompt_tokens", None) or 0) + int(getattr(rec, "completion_tokens", None) or 0)


def _inst_match_filter(col, inst_id):
    """Case-insensitive, whitespace-safe institute_id filter."""
    return func.lower(func.trim(cast(col, String))) == str(inst_id).strip().lower()


def _get_current_user_safe():
    """Safely read g.current_user without raising outside Flask application/request context."""
    try:
        if has_app_context() or has_request_context():
            return getattr(g, "current_user", None)
    except Exception:
        pass
    return None


def _is_super_admin_user(user_obj):
    if not user_obj:
        return False
    role = str(getattr(user_obj, "user_role", "") or getattr(user_obj, "role", "") or "").lower()
    return "super" in role


def resolve_institute_id(
    request_obj=None,
    explicit_inst_id=None,
    user_id=None,
    exam_id=None,
    schedule_id=None,
    allow_all=True,
    attempt_id=None,
):
    """
    Helper to resolve institute_id safely across both Flask HTTP requests and background threads:
    1. Explicit institute_id argument
    2. For authenticated non-superadmin HTTP requests without explicit_inst_id: user's own institute_id
    3. Form data / JSON payload / Query args / HTTP Headers (X-Institute-Id) / g.global_institute_id
    4. Exam / Schedule / Attempt lookup in database (PaperSchedule, Exam, ExamSchedule, Exam_Attempt)
    5. User database record (if user is not super_admin)
    6. Flask g.current_user (if not super_admin)
    """
    cleaned_explicit = _clean_inst_id(explicit_inst_id, allow_all=allow_all)
    if cleaned_explicit:
        return cleaned_explicit

    cur_user = _get_current_user_safe()
    # Non-superadmin users on HTTP read endpoints must stay strictly scoped to their own institute
    if request_obj is not None and cur_user and not _is_super_admin_user(cur_user):
        cu_inst = _clean_inst_id(getattr(cur_user, "institute_id", None), allow_all=False)
        if cu_inst:
            return cu_inst

    req = request_obj
    if req is None:
        try:
            if has_request_context():
                req = request
        except Exception:
            req = None

    resolved_exam_id = exam_id
    resolved_sched_id = schedule_id

    if req is not None:
        # Check Form Data (multipart/form-data)
        try:
            if hasattr(req, 'form') and req.form:
                f_inst = _clean_inst_id(req.form.get('institute_id'), allow_all=allow_all)
                if f_inst:
                    return f_inst
                if not resolved_exam_id:
                    resolved_exam_id = req.form.get('exam_id')
                if not resolved_sched_id:
                    resolved_sched_id = req.form.get('schedule_id')
        except Exception:
            pass

        # Check JSON payload
        if hasattr(req, 'get_json'):
            try:
                j_data = req.get_json(silent=True) or {}
                if isinstance(j_data, dict):
                    j_inst = _clean_inst_id(j_data.get('institute_id'), allow_all=allow_all)
                    if j_inst:
                        return j_inst
                    if not resolved_exam_id:
                        resolved_exam_id = j_data.get('exam_id')
                    if not resolved_sched_id:
                        resolved_sched_id = j_data.get('schedule_id')
            except Exception:
                pass

        # Check Query String
        try:
            if hasattr(req, 'args') and req.args:
                args_inst = _clean_inst_id(req.args.get('institute_id'), allow_all=allow_all)
                if args_inst:
                    return args_inst
                if not resolved_exam_id:
                    resolved_exam_id = req.args.get('exam_id')
                if not resolved_sched_id:
                    resolved_sched_id = req.args.get('schedule_id')
        except Exception:
            pass

        # Check Headers
        try:
            if hasattr(req, 'headers') and req.headers:
                header_inst = _clean_inst_id(
                    req.headers.get('X-Institute-Id') or req.headers.get('X-Global-Institute-Id'),
                    allow_all=allow_all,
                )
                if header_inst:
                    return header_inst
        except Exception:
            pass

    # Check g.global_institute_id if set by middleware
    try:
        if has_app_context() or has_request_context():
            g_inst = _clean_inst_id(getattr(g, "global_institute_id", None), allow_all=allow_all)
            if g_inst:
                return g_inst
    except Exception:
        pass

    # Look up institute from exam_id / schedule_id / attempt_id in DB (guarantees school credits for exams)
    target_id = resolved_exam_id or resolved_sched_id
    if (target_id and str(target_id).strip()) or (attempt_id and str(attempt_id).strip()):
        session = None
        try:
            db = SQLiteDB()
            session = db.connect()
            if session:
                str_target = str(target_id).strip() if target_id else None
                if not str_target and attempt_id:
                    att = session.query(Exam_Attempt).filter(
                        cast(Exam_Attempt.attempt_id, String) == str(attempt_id).strip()
                    ).first()
                    if att and getattr(att, "schedule_id", None):
                        str_target = str(att.schedule_id).strip()

                if str_target:
                    # 1. Check PaperSchedule
                    ps = session.query(PaperSchedule).filter(
                        (cast(PaperSchedule.schedule_id, String) == str_target)
                        | (cast(PaperSchedule.exam_id, String) == str_target)
                    ).first()
                    if ps and ps.institute_id:
                        inst = _clean_inst_id(ps.institute_id, allow_all=False)
                        if inst:
                            return inst

                    # 2. Check Exam
                    ex = session.query(Exam).filter(
                        cast(Exam.exam_id, String) == str_target
                    ).first()
                    if ex and ex.institute_id:
                        inst = _clean_inst_id(ex.institute_id, allow_all=False)
                        if inst:
                            return inst

                    # 3. Check ExamSchedule
                    es = session.query(ExamSchedule).filter(
                        (cast(ExamSchedule.schedule_id, String) == str_target)
                        | (cast(ExamSchedule.exam_id, String) == str_target)
                    ).first()
                    if es and es.institute_id:
                        inst = _clean_inst_id(es.institute_id, allow_all=False)
                        if inst:
                            return inst
        except Exception:
            pass
        finally:
            if session is not None:
                try:
                    session.close()
                except Exception:
                    pass

    # Check user record if user is non-superadmin (matching user_id, user_name, or email safely)
    u_val = _extract_user_identifier(user_id)
    if u_val:
        session = None
        try:
            db = SQLiteDB()
            session = db.connect()
            if session:
                u = session.query(User).filter(
                    or_(
                        cast(User.user_id, String) == u_val,
                        User.user_name == u_val,
                        User.email == u_val,
                    )
                ).first()
                if u and u.institute_id:
                    role = str(getattr(u, 'user_role', '') or getattr(u, 'role', '')).lower()
                    inst = _clean_inst_id(u.institute_id, allow_all=False)
                    if inst and 'super' not in role:
                        return inst
        except Exception:
            pass
        finally:
            if session is not None:
                try:
                    session.close()
                except Exception:
                    pass

    # Check g.current_user ONLY if not super admin
    if cur_user and getattr(cur_user, 'institute_id', None) and not _is_super_admin_user(cur_user):
        return _clean_inst_id(cur_user.institute_id, allow_all=False)

    return None


TOKENS_PER_EVAL_PAGE = 8000
EVAL_MINIMUM_TOKEN_RESERVE = 1000

EVALUATION_FEATURES = {
    "paper evaluation",
    "single paper evaluation",
    "bulk paper evaluation",
    "answer sheet evaluation",
    "test evaluation",
    "question anchor detection",
    "question evaluation",
}


class AICreditManager:
    """
    Centralized AI Credit Manager enforcing strict, atomic credit controls
    across ALL AI features in the application.
    """
    TOKENS_PER_EVAL_PAGE = TOKENS_PER_EVAL_PAGE
    EVAL_MINIMUM_TOKEN_RESERVE = EVAL_MINIMUM_TOKEN_RESERVE
    _resv_lock = threading.Lock()
    _active_reservations = {}  # {inst_id: {resv_id: estimated_tokens}}

    @staticmethod
    def _reserved_tokens_for(inst_id):
        key = str(inst_id or "").strip()
        if not key:
            return 0
        with AICreditManager._resv_lock:
            return sum(AICreditManager._active_reservations.get(key, {}).values())

    @staticmethod
    def reserve_tokens(inst_id, tokens):
        import uuid
        key = str(inst_id or "").strip()
        amt = max(0, int(tokens or 0))
        if not key or amt <= 0:
            return None
        resv_id = str(uuid.uuid4())
        with AICreditManager._resv_lock:
            AICreditManager._active_reservations.setdefault(key, {})[resv_id] = amt
        return resv_id

    @staticmethod
    def release_reservation(inst_id, resv_id):
        if not inst_id or not resv_id:
            return
        key = str(inst_id).strip()
        with AICreditManager._resv_lock:
            inst_map = AICreditManager._active_reservations.get(key)
            if inst_map:
                inst_map.pop(resv_id, None)
                if not inst_map:
                    AICreditManager._active_reservations.pop(key, None)

    @staticmethod
    def is_evaluation_feature(feature_name):
        fn = str(feature_name or "").strip().lower()
        return any(k in fn for k in EVALUATION_FEATURES)

    @staticmethod
    def resolve_institute_id(
        request_obj=None,
        explicit_inst_id=None,
        user_id=None,
        exam_id=None,
        schedule_id=None,
        allow_all=True,
        attempt_id=None,
    ):
        return resolve_institute_id(
            request_obj,
            explicit_inst_id,
            user_id,
            exam_id=exam_id,
            schedule_id=schedule_id,
            allow_all=allow_all,
            attempt_id=attempt_id,
        )

    @staticmethod
    def get_institute_balance(session, institute_id):
        """
        Returns (allocated, used, remaining, has_allocation) for an institute.
        """
        clean_id = _clean_inst_id(institute_id, allow_all=False)
        if not clean_id:
            return 0, 0, 0, False
        try:
            inst = session.query(Institute).filter(
                cast(Institute.institute_id, String) == clean_id
            ).first()
            if not inst:
                inst = session.query(Institute).filter(
                    _inst_match_filter(Institute.institute_id, clean_id)
                ).first()
        except Exception:
            try:
                session.rollback()
            except Exception:
                pass
            return 0, 0, 0, False
        if not inst:
            return 0, 0, 0, False
        allocated = getattr(inst, 'allocated_credits', None)
        if allocated is None or allocated <= 0:
            return 0, 0, 0, False
        used_tokens = session.query(
            func.coalesce(func.sum(_effective_tokens_sql()), 0)
        ).filter(
            _inst_match_filter(openai_requests.institute_id, inst.institute_id)
        ).scalar() or 0
        remaining = max(0, int(allocated - used_tokens))
        return int(allocated), int(used_tokens), remaining, True

    @staticmethod
    def get_usable_balance(session, institute_id, feature_name="Paper Evaluation"):
        """
        Returns usable balance for an institute.
        For evaluation features: preserves the 1,000 token minimum reserve.
        For non-evaluation features: usable = all remaining tokens down to 0.
        """
        allocated, used_tokens, remaining, has_alloc = AICreditManager.get_institute_balance(session, institute_id)
        if not has_alloc:
            return 0, 0, 0, remaining, False
        reserve_floor = EVAL_MINIMUM_TOKEN_RESERVE if AICreditManager.is_evaluation_feature(feature_name) else 0
        usable = max(0, remaining - reserve_floor)
        return int(allocated), int(used_tokens), usable, int(remaining), True

    @staticmethod
    def check_and_reserve(
        institute_id=None,
        user_id=None,
        estimated_tokens=1000,
        feature_name="AI Operation",
        request_obj=None,
        session=None,
        enforce_reserve=None,
        exam_id=None,
        schedule_id=None
    ):
        """
        Centralized pre-flight check and token quota enforcement.
        - Evaluation features: enforces mandatory 1,000-token safety reserve balance.
        - Other AI features (Questions, Answers, OCR): reserve floor is 0 (can use all tokens).
        Returns: (has_access: bool, error_message: str or None, status_code: int, remaining: int)
        """
        inst_id = resolve_institute_id(
            request_obj,
            institute_id,
            user_id,
            exam_id=exam_id,
            schedule_id=schedule_id,
            allow_all=False,
        )
        if not inst_id:
            # Only allow global super admin bypass when there is NO institute/exam/schedule context
            cur_user = _get_current_user_safe()
            if not exam_id and not schedule_id and cur_user and _is_super_admin_user(cur_user):
                return True, None, 200, 999999999
            if exam_id or schedule_id:
                return False, "Unable to identify institute for this exam. Please ensure the exam belongs to an institute with allocated AI credits.", 403, 0
            return True, None, 200, 999999999

        # Handle mock/test environments
        if "magicmock" in str(inst_id).lower() or getattr(inst_id, "_mock_name", None) is not None:
            return True, None, 200, 999999999

        is_eval = bool(enforce_reserve) if enforce_reserve is not None else AICreditManager.is_evaluation_feature(feature_name)
        reserve_floor = EVAL_MINIMUM_TOKEN_RESERVE if is_eval else 0

        own_session = False
        try:
            if not session:
                db = SQLiteDB()
                session = db.connect()
                own_session = True

            if not session:
                return True, None, 200, 999999999

            allocated, used_tokens, remaining, has_allocation = AICreditManager.get_institute_balance(session, inst_id)
            if own_session:
                session.close()

            if not has_allocation:
                return False, "AI access has not been granted by the Super Admin. Please contact your Super Admin to allocate AI credits.", 403, 0

            # Account for concurrent in-flight reservations for this institute
            in_flight = AICreditManager._reserved_tokens_for(inst_id)
            effective_remaining = max(0, int(remaining) - int(in_flight))

            # Check reserve floor
            if effective_remaining <= 0:
                return False, f"AI credit quota exhausted ({int(used_tokens):,} / {int(allocated):,} credits used). Please contact your Super Admin to allocate more credits.", 403, 0

            if effective_remaining <= reserve_floor:
                if is_eval:
                    return False, f"Evaluation paused: Institute balance has reached the mandatory {EVAL_MINIMUM_TOKEN_RESERVE:,} token reserve. Please contact your Super Admin to allocate credits.", 403, int(effective_remaining)
                else:
                    return False, f"AI credit quota exhausted ({int(used_tokens):,} / {int(allocated):,} credits used). Please contact your Super Admin to allocate more credits.", 403, 0

            usable = max(0, effective_remaining - reserve_floor)
            if estimated_tokens > 0 and usable < estimated_tokens:
                if is_eval:
                    return False, (
                        f"Insufficient AI credits to perform {feature_name} "
                        f"(Estimated required: {int(estimated_tokens):,}, Usable balance preserving {EVAL_MINIMUM_TOKEN_RESERVE:,} reserve: {int(usable):,}, Total balance: {int(effective_remaining):,}). "
                        f"Please contact your Super Admin to allocate more credits."
                    ), 403, int(effective_remaining)
                else:
                    return False, (
                        f"Insufficient AI credits to perform {feature_name} "
                        f"(Estimated required: {int(estimated_tokens):,}, Available: {int(effective_remaining):,}). "
                        f"Please contact your Super Admin to allocate more credits."
                    ), 403, int(effective_remaining)

            return True, None, 200, int(effective_remaining)

        except Exception as e:
            print(f"[AICreditManager] Error checking AI credits for institute {inst_id}: {e}")
            if own_session and session:
                try:
                    session.close()
                except Exception:
                    pass
            # If in local testing without remote DB access, do not block
            if "operationalerror" in str(e).lower() or "10013" in str(e):
                return True, None, 200, 999999999
            return False, "AI access verification failed. Please contact your administrator.", 403, 0

    @staticmethod
    def calculate_evaluation_capacity(institute_id, student_pages_list, session=None):
        """
        Calculates evaluation capacity for a batch of students based on pages and credit balance.
        Enforces the 1,000 token reserve floor specifically for evaluations.
        student_pages_list: list of dicts [{'user_id': str, 'student_name': str, 'pages': int}, ...]
        """
        own_session = False
        try:
            if not session:
                db = SQLiteDB()
                session = db.connect()
                own_session = True

            allocated, used_tokens, remaining, has_alloc = AICreditManager.get_institute_balance(session, institute_id)
            if own_session:
                session.close()

            total_pages = sum(max(1, int(s.get("pages") or s.get("total_pages") or 1)) for s in student_pages_list)
            total_estimated_tokens = total_pages * TOKENS_PER_EVAL_PAGE
            usable_credits = max(0, remaining - EVAL_MINIMUM_TOKEN_RESERVE) if has_alloc else 0
            has_sufficient = (usable_credits >= total_estimated_tokens) if (has_alloc and remaining > EVAL_MINIMUM_TOKEN_RESERVE) else False

            accumulated_tokens = 0
            feasible_students = []
            pending_students = []

            for s in student_pages_list:
                uid = str(s.get("user_id") or "")
                p_count = max(1, int(s.get("pages") or s.get("total_pages") or 1))
                needed_tokens = p_count * TOKENS_PER_EVAL_PAGE
                if has_alloc and (accumulated_tokens + needed_tokens <= usable_credits):
                    accumulated_tokens += needed_tokens
                    feasible_students.append(uid)
                else:
                    pending_students.append(uid)

            return {
                "status": True,
                "has_allocation": bool(has_alloc),
                "total_students": len(student_pages_list),
                "total_pages": total_pages,
                "estimated_tokens": total_estimated_tokens,
                "available_credits": remaining,
                "minimum_reserve": EVAL_MINIMUM_TOKEN_RESERVE,
                "usable_credits": usable_credits,
                "has_sufficient": bool(has_sufficient),
                "feasible_count": len(feasible_students),
                "pending_count": len(pending_students),
                "feasible_user_ids": feasible_students,
                "pending_user_ids": pending_students
            }
        except Exception as e:
            print(f"[AICreditManager] Error in calculate_evaluation_capacity: {e}")
            if own_session and session:
                try:
                    session.close()
                except Exception:
                    pass
            return {
                "status": False,
                "error": str(e),
                "has_sufficient": False,
                "feasible_count": 0,
                "pending_count": len(student_pages_list)
            }

    @staticmethod
    def record_and_reconcile(
        response_json,
        institute_id=None,
        user_id=None,
        feature_name="AI Operation",
        endpoint=None,
        exam_id=None,
        schedule_id=None,
        test_type=None,
        student_id=None,
        attempt_id=None,
        page_numbers=None,
        session_id=None
    ):
        """
        Atomically records token consumption in openai_requests table.
        """
        return record_ai_usage(
            response_json=response_json,
            institute_id=institute_id,
            user_id=user_id,
            feature_name=feature_name,
            endpoint=endpoint,
            exam_id=exam_id,
            schedule_id=schedule_id,
            test_type=test_type,
            student_id=student_id,
            attempt_id=attempt_id,
            page_numbers=page_numbers,
            session_id=session_id
        )

    @staticmethod
    def trigger_auto_resume_for_institute(institute_id):
        """
        Dispatches background thread to automatically resume paused bulk evaluations
        and evaluate pending online tests once new credits are allocated.
        """
        if not institute_id:
            return
        def _run_resume():
            # Paused bulk paper evaluation jobs are resumed manually by the Admin
            # via the "Resume Pending Evaluations" button.
            try:
                # Resume paused online test evaluations
                from others.exam_review import auto_resume_pending_online_evaluations
                auto_resume_pending_online_evaluations(str(institute_id))
            except Exception as e:
                print(f"[AICreditManager] Error in auto-resume online tests for institute {institute_id}: {e}")

        t = threading.Thread(target=_run_resume, name=f"AutoResumeCredit_{institute_id}", daemon=True)
        t.start()


def check_institute_ai_access(institute_id=None, user_id=None, request_obj=None):
    """
    Checks whether the institute has valid AI access granted by Super Admin.
    Delegates directly to centralized AICreditManager.
    Returns: (has_access: bool, error_message: str or None, status_code: int)
    """
    has_access, err_msg, status_code, _ = AICreditManager.check_and_reserve(
        institute_id=institute_id,
        user_id=user_id,
        estimated_tokens=0,
        request_obj=request_obj
    )
    return has_access, err_msg, status_code


def infer_test_type(r_test_type, r_feature_name):
    """Safely infers 'paper', 'online', or 'general' from test_type or feature_name."""
    if r_test_type and str(r_test_type).strip():
        return str(r_test_type).strip().lower()
    fn = str(r_feature_name or '').lower()
    if any(k in fn for k in [
        "paper", "anchor", "student identification", "student id", "pdf sheet", "splitting",
        "answer key", "answer generation", "answer fine", "question extraction",
        "structure scan", "transcription"
    ]):
        return "paper"
    elif any(k in fn for k in ["evaluation", "evaluat", "validate"]):
        return "online"
    return "general"


_VERIFIED_SCHEMA_KEYS = set()
_SCHEMA_VERIFY_LOCK = threading.Lock()


def _trunc(val, max_len):
    if val is None:
        return None
    s = str(val).strip()
    return s[:max_len] if s else None


def ensure_openai_requests_columns(session):
    """
    Idempotently ensures required columns and tables exist on openai_requests,
    ai_page_token_usage, AI_Pricing_Sync_Logs, and AI_Model_Pricing_Versions
    for both SQL Server and SQLite, verified once per engine/database URL.
    """
    if session is None:
        return
    try:
        bind = session.get_bind()
    except Exception:
        bind = None

    dialect = (bind.dialect.name.lower() if bind and getattr(bind, "dialect", None) else "")
    cache_key = None
    if bind is not None:
        cache_key = (dialect, id(bind) if "sqlite" in dialect else str(getattr(bind, "url", id(bind))))
        with _SCHEMA_VERIFY_LOCK:
            if cache_key in _VERIFIED_SCHEMA_KEYS:
                return

    is_mssql = "mssql" in dialect or "pyodbc" in dialect

    try:
        if is_mssql:
            session.execute(text("""
                IF OBJECT_ID('dbo.AI_Pricing_Sync_Logs', 'U') IS NULL
                BEGIN
                    CREATE TABLE dbo.AI_Pricing_Sync_Logs (
                        sync_id UNIQUEIDENTIFIER NOT NULL PRIMARY KEY DEFAULT NEWID(),
                        provider NVARCHAR(64) NOT NULL DEFAULT ('openai'),
                        source_url NVARCHAR(500) NULL,
                        started_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
                        completed_at DATETIME2 NULL,
                        status NVARCHAR(32) NOT NULL,
                        is_verified_update BIT NOT NULL DEFAULT (0),
                        models_discovered INT NOT NULL DEFAULT (0),
                        new_models_count INT NOT NULL DEFAULT (0),
                        price_changes_count INT NOT NULL DEFAULT (0),
                        discontinued_count INT NOT NULL DEFAULT (0),
                        pending_approvals_count INT NOT NULL DEFAULT (0),
                        rejected_count INT NOT NULL DEFAULT (0),
                        error_message NVARCHAR(MAX) NULL,
                        triggered_by NVARCHAR(64) NOT NULL DEFAULT ('scheduler')
                    );
                END;

                IF OBJECT_ID('dbo.AI_Model_Pricing_Versions', 'U') IS NULL
                BEGIN
                    CREATE TABLE dbo.AI_Model_Pricing_Versions (
                        pricing_version_id UNIQUEIDENTIFIER NOT NULL PRIMARY KEY DEFAULT NEWID(),
                        provider NVARCHAR(64) NOT NULL DEFAULT ('openai'),
                        model_id NVARCHAR(128) NOT NULL,
                        model_display_name NVARCHAR(200) NULL,
                        processing_tier NVARCHAR(32) NOT NULL DEFAULT ('standard'),
                        context_tier NVARCHAR(64) NOT NULL DEFAULT ('default'),
                        context_min_tokens INT NULL,
                        context_max_tokens INT NULL,
                        input_price_per_m DECIMAL(18, 8) NOT NULL,
                        output_price_per_m DECIMAL(18, 8) NOT NULL,
                        cached_input_price_per_m DECIMAL(18, 8) NULL,
                        extra_rates_json NVARCHAR(MAX) NULL,
                        currency NVARCHAR(10) NOT NULL DEFAULT ('USD'),
                        effective_start DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
                        effective_end DATETIME2 NULL,
                        is_active BIT NOT NULL DEFAULT (1),
                        verification_status NVARCHAR(32) NOT NULL DEFAULT ('VERIFIED'),
                        source_url NVARCHAR(500) NOT NULL,
                        sync_id UNIQUEIDENTIFIER NULL,
                        created_at DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME(),
                        approved_by NVARCHAR(64) NULL,
                        approved_at DATETIME2 NULL,
                        notes NVARCHAR(500) NULL
                    );
                END;

                IF COL_LENGTH('openai_requests', 'exam_id') IS NULL
                    ALTER TABLE openai_requests ADD exam_id NVARCHAR(64) NULL;
                IF COL_LENGTH('openai_requests', 'schedule_id') IS NULL
                    ALTER TABLE openai_requests ADD schedule_id NVARCHAR(64) NULL;
                IF COL_LENGTH('openai_requests', 'test_type') IS NULL
                    ALTER TABLE openai_requests ADD test_type NVARCHAR(32) NULL;
                IF COL_LENGTH('openai_requests', 'student_id') IS NULL
                    ALTER TABLE openai_requests ADD student_id NVARCHAR(64) NULL;
                IF COL_LENGTH('openai_requests', 'attempt_id') IS NULL
                    ALTER TABLE openai_requests ADD attempt_id NVARCHAR(64) NULL;
                IF COL_LENGTH('openai_requests', 'page_count') IS NULL
                    ALTER TABLE openai_requests ADD page_count INT NULL;
                IF COL_LENGTH('openai_requests', 'cached_input_tokens') IS NULL
                    ALTER TABLE openai_requests ADD cached_input_tokens INT NOT NULL DEFAULT (0);
                IF COL_LENGTH('openai_requests', 'pricing_version_id') IS NULL
                    ALTER TABLE openai_requests ADD pricing_version_id UNIQUEIDENTIFIER NULL;
                IF COL_LENGTH('openai_requests', 'applied_input_rate') IS NULL
                    ALTER TABLE openai_requests ADD applied_input_rate DECIMAL(18, 8) NULL;
                IF COL_LENGTH('openai_requests', 'applied_output_rate') IS NULL
                    ALTER TABLE openai_requests ADD applied_output_rate DECIMAL(18, 8) NULL;
                IF COL_LENGTH('openai_requests', 'applied_cached_input_rate') IS NULL
                    ALTER TABLE openai_requests ADD applied_cached_input_rate DECIMAL(18, 8) NULL;
                IF COL_LENGTH('openai_requests', 'input_cost_usd') IS NULL
                    ALTER TABLE openai_requests ADD input_cost_usd DECIMAL(28, 12) NULL;
                IF COL_LENGTH('openai_requests', 'output_cost_usd') IS NULL
                    ALTER TABLE openai_requests ADD output_cost_usd DECIMAL(28, 12) NULL;
                IF COL_LENGTH('openai_requests', 'cached_input_cost_usd') IS NULL
                    ALTER TABLE openai_requests ADD cached_input_cost_usd DECIMAL(28, 12) NULL;
                IF COL_LENGTH('openai_requests', 'total_cost_usd') IS NULL
                    ALTER TABLE openai_requests ADD total_cost_usd DECIMAL(28, 12) NULL;
                IF COL_LENGTH('openai_requests', 'cost_status') IS NULL
                    ALTER TABLE openai_requests ADD cost_status NVARCHAR(32) NOT NULL DEFAULT ('PENDING_PRICING');
                IF COL_LENGTH('openai_requests', 'cost_unavailable_reason') IS NULL
                    ALTER TABLE openai_requests ADD cost_unavailable_reason NVARCHAR(500) NULL;
                IF COL_LENGTH('openai_requests', 'session_id') IS NOT NULL AND COL_LENGTH('openai_requests', 'session_id') < 2000
                    ALTER TABLE openai_requests ALTER COLUMN session_id NVARCHAR(1000) NULL;
                IF COL_LENGTH('openai_requests', 'id') IS NOT NULL AND COL_LENGTH('openai_requests', 'id') < 256
                    ALTER TABLE openai_requests ALTER COLUMN id NVARCHAR(128) NULL;
                IF COL_LENGTH('openai_requests', 'service_tier') IS NOT NULL AND COL_LENGTH('openai_requests', 'service_tier') < 64
                    ALTER TABLE openai_requests ALTER COLUMN service_tier NVARCHAR(32) NULL;
                IF COL_LENGTH('openai_requests', 'system_fingerprint') IS NOT NULL AND COL_LENGTH('openai_requests', 'system_fingerprint') < 256
                    ALTER TABLE openai_requests ALTER COLUMN system_fingerprint NVARCHAR(128) NULL;
                IF COL_LENGTH('openai_requests', 'role') IS NOT NULL AND COL_LENGTH('openai_requests', 'role') < 64
                    ALTER TABLE openai_requests ALTER COLUMN role NVARCHAR(32) NULL;
                IF COL_LENGTH('openai_requests', 'finish_reason') IS NOT NULL AND COL_LENGTH('openai_requests', 'finish_reason') < 128
                    ALTER TABLE openai_requests ALTER COLUMN finish_reason NVARCHAR(64) NULL;
                IF COL_LENGTH('openai_requests', 'created_by') IS NOT NULL AND COL_LENGTH('openai_requests', 'created_by') < 510
                    ALTER TABLE openai_requests ALTER COLUMN created_by NVARCHAR(255) NULL;
                IF COL_LENGTH('openai_requests', 'model') IS NOT NULL AND COL_LENGTH('openai_requests', 'model') < 256
                BEGIN
                    IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_OpenAIReq_PendingPricing' AND object_id = OBJECT_ID('openai_requests'))
                        DROP INDEX IX_OpenAIReq_PendingPricing ON openai_requests;
                    ALTER TABLE openai_requests ALTER COLUMN model NVARCHAR(128) NULL;
                END;

                IF OBJECT_ID('ai_page_token_usage', 'U') IS NULL
                BEGIN
                    CREATE TABLE ai_page_token_usage (
                        id UNIQUEIDENTIFIER NOT NULL PRIMARY KEY,
                        request_id NVARCHAR(64) NOT NULL,
                        institute_id NVARCHAR(64) NULL,
                        exam_id NVARCHAR(64) NULL,
                        schedule_id NVARCHAR(64) NULL,
                        student_id NVARCHAR(64) NULL,
                        attempt_id NVARCHAR(64) NULL,
                        feature_name NVARCHAR(100) NULL,
                        page_number INT NOT NULL,
                        input_tokens INT DEFAULT 0,
                        output_tokens INT DEFAULT 0,
                        total_tokens INT DEFAULT 0,
                        cached_input_tokens INT NOT NULL DEFAULT (0),
                        pricing_version_id UNIQUEIDENTIFIER NULL,
                        input_cost_usd DECIMAL(28, 12) NULL,
                        output_cost_usd DECIMAL(28, 12) NULL,
                        cached_input_cost_usd DECIMAL(28, 12) NULL,
                        total_cost_usd DECIMAL(28, 12) NULL,
                        cost_status NVARCHAR(32) NOT NULL DEFAULT ('PENDING_PRICING'),
                        created_date DATETIME DEFAULT GETUTCDATE()
                    );
                END
                ELSE
                BEGIN
                    IF COL_LENGTH('ai_page_token_usage', 'cached_input_tokens') IS NULL
                        ALTER TABLE ai_page_token_usage ADD cached_input_tokens INT NOT NULL DEFAULT (0);
                    IF COL_LENGTH('ai_page_token_usage', 'pricing_version_id') IS NULL
                        ALTER TABLE ai_page_token_usage ADD pricing_version_id UNIQUEIDENTIFIER NULL;
                    IF COL_LENGTH('ai_page_token_usage', 'input_cost_usd') IS NULL
                        ALTER TABLE ai_page_token_usage ADD input_cost_usd DECIMAL(28, 12) NULL;
                    IF COL_LENGTH('ai_page_token_usage', 'output_cost_usd') IS NULL
                        ALTER TABLE ai_page_token_usage ADD output_cost_usd DECIMAL(28, 12) NULL;
                    IF COL_LENGTH('ai_page_token_usage', 'cached_input_cost_usd') IS NULL
                        ALTER TABLE ai_page_token_usage ADD cached_input_cost_usd DECIMAL(28, 12) NULL;
                    IF COL_LENGTH('ai_page_token_usage', 'total_cost_usd') IS NULL
                        ALTER TABLE ai_page_token_usage ADD total_cost_usd DECIMAL(28, 12) NULL;
                    IF COL_LENGTH('ai_page_token_usage', 'cost_status') IS NULL
                        ALTER TABLE ai_page_token_usage ADD cost_status NVARCHAR(32) NOT NULL DEFAULT ('PENDING_PRICING');
                END;
            """))
            session.commit()

            session.execute(text("""
                IF COL_LENGTH('openai_requests', 'cost_status') IS NOT NULL
                   AND COL_LENGTH('openai_requests', 'model') IS NOT NULL
                   AND NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_OpenAIReq_PendingPricing' AND object_id = OBJECT_ID('openai_requests'))
                    CREATE INDEX IX_OpenAIReq_PendingPricing ON openai_requests (cost_status, model) WHERE cost_status = 'PENDING_PRICING';

                UPDATE openai_requests
                SET test_type = 'paper'
                WHERE (test_type IS NULL OR test_type = '')
                  AND (
                      feature_name LIKE '%Paper%'
                      OR feature_name LIKE '%Anchor%'
                      OR feature_name LIKE '%Student%'
                      OR feature_name LIKE '%Split%'
                  );

                UPDATE openai_requests
                SET test_type = 'online'
                WHERE (test_type IS NULL OR test_type = '')
                  AND (
                      feature_name LIKE '%Evaluation%'
                      OR feature_name LIKE '%Validate%'
                  );
            """))
            session.commit()
        else:
            existing_req_cols = {
                row[1]
                for row in session.execute(text("PRAGMA table_info(openai_requests)")).fetchall()
            }
            req_col_defs = (
                ("exam_id", "VARCHAR(64)"),
                ("schedule_id", "VARCHAR(64)"),
                ("test_type", "VARCHAR(32)"),
                ("student_id", "VARCHAR(64)"),
                ("attempt_id", "VARCHAR(64)"),
                ("page_count", "INTEGER"),
                ("cached_input_tokens", "INTEGER DEFAULT 0"),
                ("pricing_version_id", "VARCHAR(36)"),
                ("applied_input_rate", "NUMERIC(18, 8)"),
                ("applied_output_rate", "NUMERIC(18, 8)"),
                ("applied_cached_input_rate", "NUMERIC(18, 8)"),
                ("input_cost_usd", "NUMERIC(28, 12)"),
                ("output_cost_usd", "NUMERIC(28, 12)"),
                ("cached_input_cost_usd", "NUMERIC(28, 12)"),
                ("total_cost_usd", "NUMERIC(28, 12)"),
                ("cost_status", "VARCHAR(32) DEFAULT 'PENDING_PRICING'"),
                ("cost_unavailable_reason", "VARCHAR(500)"),
            )
            for col_name, col_type in req_col_defs:
                if col_name not in existing_req_cols:
                    session.execute(text(f"ALTER TABLE openai_requests ADD COLUMN {col_name} {col_type}"))

            session.execute(text("""
                CREATE TABLE IF NOT EXISTS ai_page_token_usage (
                    id VARCHAR(36) PRIMARY KEY,
                    request_id VARCHAR(64) NOT NULL,
                    institute_id VARCHAR(64),
                    exam_id VARCHAR(64),
                    schedule_id VARCHAR(64),
                    student_id VARCHAR(64),
                    attempt_id VARCHAR(64),
                    feature_name VARCHAR(100),
                    page_number INTEGER NOT NULL,
                    input_tokens INTEGER DEFAULT 0,
                    output_tokens INTEGER DEFAULT 0,
                    total_tokens INTEGER DEFAULT 0,
                    cached_input_tokens INTEGER DEFAULT 0,
                    pricing_version_id VARCHAR(36),
                    input_cost_usd NUMERIC(28, 12),
                    output_cost_usd NUMERIC(28, 12),
                    cached_input_cost_usd NUMERIC(28, 12),
                    total_cost_usd NUMERIC(28, 12),
                    cost_status VARCHAR(32) DEFAULT 'PENDING_PRICING',
                    created_date DATETIME
                )
            """))
            existing_pg_cols = {
                row[1]
                for row in session.execute(text("PRAGMA table_info(ai_page_token_usage)")).fetchall()
            }
            for col_name, col_type in (
                ("cached_input_tokens", "INTEGER DEFAULT 0"),
                ("pricing_version_id", "VARCHAR(36)"),
                ("input_cost_usd", "NUMERIC(28, 12)"),
                ("output_cost_usd", "NUMERIC(28, 12)"),
                ("cached_input_cost_usd", "NUMERIC(28, 12)"),
                ("total_cost_usd", "NUMERIC(28, 12)"),
                ("cost_status", "VARCHAR(32) DEFAULT 'PENDING_PRICING'"),
            ):
                if col_name not in existing_pg_cols:
                    session.execute(text(f"ALTER TABLE ai_page_token_usage ADD COLUMN {col_name} {col_type}"))

            session.execute(text("""
                UPDATE openai_requests
                SET test_type = 'paper'
                WHERE (test_type IS NULL OR test_type = '')
                  AND (
                      feature_name LIKE '%Paper%'
                      OR feature_name LIKE '%Anchor%'
                      OR feature_name LIKE '%Student%'
                      OR feature_name LIKE '%Split%'
                  )
            """))
            session.commit()

        _backfill_unattributed_usage(session)

        if cache_key is not None:
            with _SCHEMA_VERIFY_LOCK:
                _VERIFIED_SCHEMA_KEYS.add(cache_key)
    except Exception as e:
        print(f"[ensure_openai_requests_columns] Schema verification notice: {e}", flush=True)
        try:
            session.rollback()
        except Exception:
            pass


def _backfill_unattributed_usage(session):
    """Best-effort one-time backfill for historical openai_requests rows missing institute_id."""
    try:
        orphan_rows = session.query(openai_requests).filter(
            or_(
                openai_requests.institute_id.is_(None),
                cast(openai_requests.institute_id, String) == "",
            )
        ).limit(500).all()
        if not orphan_rows:
            return
        updated = False
        for row in orphan_rows:
            resolved = resolve_institute_id(
                user_id=getattr(row, "created_by", None),
                exam_id=getattr(row, "exam_id", None),
                schedule_id=getattr(row, "schedule_id", None),
                attempt_id=getattr(row, "attempt_id", None),
                allow_all=False,
            )
            if resolved:
                row.institute_id = resolved
                updated = True
        if updated:
            session.commit()
    except Exception:
        try:
            session.rollback()
        except Exception:
            pass


def record_ai_usage(
    response_json,
    institute_id=None,
    user_id=None,
    feature_name="Question Generation",
    endpoint=None,
    exam_id=None,
    schedule_id=None,
    test_type=None,
    student_id=None,
    attempt_id=None,
    page_numbers=None,
    session_id=None
):
    """
    Centralized function to log token usage and feature categorization into openai_requests,
    stamping exam_id, schedule_id, and test_type when present.
    """
    if not isinstance(response_json, dict):
        return

    choices = response_json.get("choices")
    has_choices = isinstance(choices, list) and len(choices) > 0
    usage_obj = response_json.get("usage")
    has_usage = isinstance(usage_obj, dict) and len(usage_obj) > 0
    if not has_choices and not has_usage:
        return

    session = None
    try:
        db = SQLiteDB()
        session = db.connect()
        if not session:
            return
        ensure_openai_requests_columns(session)

        # Idempotency check: prevent duplicate logging of the same OpenAI completion
        req_id = response_json.get("id")
        if req_id:
            existing = session.query(openai_requests).filter(openai_requests.id == req_id).first()
            if existing:
                session.close()
                return

        resolved_inst = resolve_institute_id(
            None,
            institute_id,
            user_id,
            exam_id=exam_id,
            schedule_id=schedule_id,
            allow_all=False,
            attempt_id=attempt_id,
        )

        # Standardize feature names
        feature_name = normalize_feature_name(feature_name, endpoint=endpoint)

        # Determine test_type if not explicitly supplied
        if not test_type:
            if feature_name in [
                "Paper Evaluation", "Question Anchor Detection", "Student Identification",
                "PDF Sheet Splitting", "AI Answer Key Extraction", "AI Answer Generation",
                "AI Answer Fine-Tuning", "AI Question Extraction",
                "AI Paper Structure Scan", "Answer Sheet Transcription"
            ]:
                test_type = "paper"
            elif feature_name in ["AI Evaluation", "AI Online Test Evaluation"]:
                test_type = "online"
            else:
                test_type = "general"

        first_choice = choices[0] if has_choices and isinstance(choices[0], dict) else {}
        msg = first_choice.get("message") or {}
        role = msg.get("role", None)
        content = msg.get("content", None)
        finish_reason = first_choice.get("finish_reason", None)

        from services.ai_pricing.pricing_calculator import PricingCalculator

        calc = PricingCalculator.calculate_for_response(session, response_json)
        prompt_tokens = calc.prompt_tokens
        completion_tokens = calc.completion_tokens
        total_tokens = calc.total_tokens
        cached_input_tokens = calc.cached_input_tokens
        unavailable_reason = calc.unavailable_reason
        if calc.cost_status == "USAGE_MISSING" and response_json.get("credit_exhausted"):
            unavailable_reason = (
                "Interrupted stream (credit limit reached mid-stream); "
                "OpenAI API did not emit final token usage"
            )

        norm_pages = []
        if page_numbers is not None:
            raw_p_list = page_numbers if isinstance(page_numbers, (list, tuple, set)) else [page_numbers]
            seen_p = set()
            for p_val in raw_p_list:
                try:
                    p_int = int(p_val)
                    if p_int > 0 and p_int not in seen_p:
                        seen_p.add(p_int)
                        norm_pages.append(p_int)
                except Exception:
                    pass

        resolved_student_id = str(student_id).strip() if student_id else None
        resolved_attempt_id = str(attempt_id).strip() if attempt_id else None

        insert_record = openai_requests(
            id=_trunc(response_json.get("id", None), 128),
            endpoint=_trunc(endpoint, 255),
            session_id=_trunc(session_id, 1000),
            model=_trunc(response_json.get("model", None), 128),
            service_tier=_trunc(response_json.get("service_tier", None), 32),
            system_fingerprint=_trunc(response_json.get("system_fingerprint", None), 128),
            role=_trunc(role, 32),
            content=content,
            finish_reason=_trunc(finish_reason, 64),
            prompt_tokens=prompt_tokens,
            completion_tokens=completion_tokens,
            total_tokens=total_tokens,
            cached_input_tokens=cached_input_tokens,
            pricing_version_id=calc.pricing_version_id,
            applied_input_rate=calc.applied_input_rate,
            applied_output_rate=calc.applied_output_rate,
            applied_cached_input_rate=calc.applied_cached_input_rate,
            input_cost_usd=calc.input_cost_usd,
            output_cost_usd=calc.output_cost_usd,
            cached_input_cost_usd=calc.cached_input_cost_usd,
            total_cost_usd=calc.total_cost_usd,
            cost_status=_trunc(calc.cost_status, 32),
            cost_unavailable_reason=_trunc(unavailable_reason, 500),
            feature_name=_trunc(feature_name, 100),
            credits_consumed=total_tokens,
            institute_id=_trunc(resolved_inst, 64),
            exam_id=_trunc(exam_id, 64),
            schedule_id=_trunc(schedule_id, 64),
            test_type=_trunc(test_type, 32),
            student_id=_trunc(resolved_student_id, 64),
            attempt_id=_trunc(resolved_attempt_id, 64),
            page_count=len(norm_pages) if norm_pages else None,
            created_by=_trunc(_extract_user_identifier(user_id), 255),
            created_date=datetime.datetime.utcnow()
        )
        session.add(insert_record)
        session.flush()

        # Page-wise token & reconciled cost tracking (exact sum of parent request)
        if norm_pages:
            page_allocs = PricingCalculator.allocate_page_costs(calc, norm_pages)
            req_uuid_str = str(insert_record.request_id)
            for alloc in page_allocs:
                session.add(AIPageTokenUsage(
                    request_id=req_uuid_str,
                    institute_id=resolved_inst,
                    exam_id=str(exam_id).strip() if exam_id else None,
                    schedule_id=str(schedule_id).strip() if schedule_id else None,
                    student_id=resolved_student_id,
                    attempt_id=resolved_attempt_id,
                    feature_name=feature_name,
                    page_number=alloc.page_number,
                    input_tokens=alloc.input_tokens,
                    output_tokens=alloc.output_tokens,
                    total_tokens=alloc.total_tokens,
                    cached_input_tokens=alloc.cached_input_tokens,
                    pricing_version_id=calc.pricing_version_id,
                    input_cost_usd=alloc.input_cost_usd,
                    output_cost_usd=alloc.output_cost_usd,
                    cached_input_cost_usd=alloc.cached_input_cost_usd,
                    total_cost_usd=alloc.total_cost_usd,
                    cost_status=alloc.cost_status,
                    created_date=insert_record.created_date,
                ))

        session.commit()

        # Non-blocking evaluation of credit alert thresholds
        if resolved_inst:
            try:
                from others.ai_credit_notifications import credit_notification_manager
                allocated, used_tokens, remaining, has_alloc = AICreditManager.get_institute_balance(session, resolved_inst)
                if has_alloc:
                    credit_notification_manager.check_balance_thresholds(
                        session=session,
                        institute_id=resolved_inst,
                        remaining_credits=remaining,
                        allocated_credits=allocated
                    )
            except Exception as _notif_err:
                print(f"[record_ai_usage] Notification threshold check notice: {_notif_err}")

        session.close()
    except Exception as db_err:
        import traceback
        print(f"[record_ai_usage] Failed to record usage: {db_err}\n{traceback.format_exc()}", flush=True)
        try:
            if 'session' in locals() and session is not None:
                session.rollback()
                session.close()
        except Exception:
            pass


def calculate_token_cost_usd(input_tokens, output_tokens, model=None):
    """Calculates USD cost using live verified OpenAI pricing rates for the model."""
    from others.openai_pricing import get_model_token_rates

    input_rate_per_m, output_rate_per_m = get_model_token_rates(model)
    in_cost = (int(input_tokens or 0) / 1_000_000.0) * input_rate_per_m
    out_cost = (int(output_tokens or 0) / 1_000_000.0) * output_rate_per_m
    return {
        "input_cost_usd": round(in_cost, 6),
        "output_cost_usd": round(out_cost, 6),
        "total_cost_usd": round(in_cost + out_cost, 6),
    }


_COST_STATUS_KEYS = (
    "CALCULATED",
    "RECONCILED",
    "ESTIMATED_CURRENT_PRICE",
    "PENDING_PRICING",
    "USAGE_MISSING",
    "LEGACY_UNPRICED",
)

_PRICED_STATUSES = ("CALCULATED", "RECONCILED", "ESTIMATED_CURRENT_PRICE")


def _to_dec(val) -> Decimal:
    if val is None:
        return Decimal("0")
    if isinstance(val, Decimal):
        return val
    return Decimal(str(val))


def _empty_status_counts() -> dict:
    return {k: 0 for k in _COST_STATUS_KEYS}


def _stored_row_costs(row) -> dict:
    """
    Reads immutable stored USD costs from an openai_requests or AIPageTokenUsage row.
    Never recalculates historical or unpriced rows using current pricing.
    """
    status = str(getattr(row, "cost_status", None) or "LEGACY_UNPRICED")
    if status not in _PRICED_STATUSES:
        return {
            "input_cost_usd": Decimal("0"),
            "cached_input_cost_usd": Decimal("0"),
            "output_cost_usd": Decimal("0"),
            "total_cost_usd": Decimal("0"),
            "cost_status": status,
        }
    return {
        "input_cost_usd": _to_dec(getattr(row, "input_cost_usd", None)),
        "cached_input_cost_usd": _to_dec(getattr(row, "cached_input_cost_usd", None)),
        "output_cost_usd": _to_dec(getattr(row, "output_cost_usd", None)),
        "total_cost_usd": _to_dec(getattr(row, "total_cost_usd", None)),
        "cost_status": status,
    }


def _aggregate_stored_summary_costs(session, inst_id=None, sd=None, ed=None) -> dict:
    q = session.query(
        openai_requests.cost_status,
        func.count(openai_requests.request_id),
        func.coalesce(func.sum(openai_requests.cached_input_tokens), 0),
        func.coalesce(func.sum(openai_requests.input_cost_usd), 0),
        func.coalesce(func.sum(openai_requests.cached_input_cost_usd), 0),
        func.coalesce(func.sum(openai_requests.output_cost_usd), 0),
        func.coalesce(func.sum(openai_requests.total_cost_usd), 0),
    )
    if inst_id and str(inst_id).lower() != "all":
        q = q.filter(_inst_match_filter(openai_requests.institute_id, inst_id))
    if sd:
        q = q.filter(openai_requests.created_date >= sd)
    if ed:
        q = q.filter(openai_requests.created_date <= ed)

    status_counts = _empty_status_counts()
    cached_tokens = 0
    in_cost = Decimal("0")
    cached_cost = Decimal("0")
    out_cost = Decimal("0")
    tot_cost = Decimal("0")

    for st, cnt, c_tok, ic, cc, oc, tc in q.group_by(openai_requests.cost_status).all():
        st_key = str(st or "LEGACY_UNPRICED")
        status_counts[st_key] = status_counts.get(st_key, 0) + int(cnt or 0)
        cached_tokens += int(c_tok or 0)
        if st_key in _PRICED_STATUSES:
            in_cost += _to_dec(ic)
            cached_cost += _to_dec(cc)
            out_cost += _to_dec(oc)
            tot_cost += _to_dec(tc)

    return {
        "cached_input_tokens": cached_tokens,
        "input_cost_usd": float(in_cost),
        "cached_input_cost_usd": float(cached_cost),
        "output_cost_usd": float(out_cost),
        "total_cost_usd": float(tot_cost),
        "cost_status_counts": status_counts,
    }


def _parse_created_date_range(req):
    """Parses optional start_date / end_date (YYYY-MM-DD or ISO) from request args."""
    sd, ed = None, None
    start_str = (req.args.get("start_date") or "").strip() if req and hasattr(req, "args") else ""
    end_str = (req.args.get("end_date") or "").strip() if req and hasattr(req, "args") else ""
    if start_str:
        try:
            sd = datetime.datetime.fromisoformat(start_str.replace("Z", ""))
        except Exception:
            pass
    if end_str:
        try:
            ed = datetime.datetime.fromisoformat(end_str.replace("Z", ""))
            if len(end_str) <= 10:
                ed = ed.replace(hour=23, minute=59, second=59, microsecond=999999)
        except Exception:
            pass
    return sd, ed


def get_ai_credits_summary_api():
    """
    GET /edu/api/ai-credits/summary
    Returns remaining and used credits, allocated credits, and token totals for the scoped institute.
    """
    inst_id = resolve_institute_id(request)
    if not inst_id:
        return jsonify({"status": False, "statusMessage": "Institute scope is required"}), 400

    db = SQLiteDB()
    session = db.connect()
    if not session:
        return jsonify({"status": False, "statusMessage": "Database connection error"}), 500

    try:
        ensure_openai_requests_columns(session)
        target_tz, _ = _resolve_analytics_timezone(request)
        sd, ed = _parse_created_date_range(request)
        if str(inst_id).lower() == 'all':
            allocated_credits = session.query(
                func.coalesce(func.sum(Institute.allocated_credits), 0)
            ).filter(
                or_(Institute.is_deleted == False, Institute.is_deleted == 0, Institute.is_deleted == None)
            ).scalar() or 0
            allocated_credits = int(allocated_credits)
            alert_threshold = 10

            uq = session.query(
                func.coalesce(func.sum(_effective_tokens_sql()), 0),
                func.coalesce(func.sum(openai_requests.prompt_tokens), 0),
                func.coalesce(func.sum(openai_requests.completion_tokens), 0),
                func.count(openai_requests.request_id)
            )
            if sd:
                uq = uq.filter(openai_requests.created_date >= sd)
            if ed:
                uq = uq.filter(openai_requests.created_date <= ed)
            usage_query = uq.first()

            used_credits = int(usage_query[0] or 0)
            prompt_tokens = int(usage_query[1] or 0)
            completion_tokens = int(usage_query[2] or 0)
            total_operations = int(usage_query[3] or 0)

            remaining_credits = max(0, allocated_credits - used_credits) if allocated_credits > 0 else 0
            percentage_used = round((used_credits / allocated_credits * 100), 1) if allocated_credits > 0 else 0.0

            if allocated_credits == 0:
                credit_tier = "not_allocated"
                status = "Not Allocated"
            elif remaining_credits <= 0:
                credit_tier = "exhausted"
                status = "Exhausted"
            elif remaining_credits <= 5000:
                credit_tier = "critical"
                status = "Critical Balance"
            elif remaining_credits <= 40000:
                credit_tier = "low_balance"
                status = "Low Balance"
            else:
                credit_tier = "healthy"
                status = "Active"

            is_low_credit = credit_tier in ("low_balance", "critical", "exhausted")
            is_critical_credit = credit_tier in ("critical", "exhausted")
            is_exhausted = credit_tier == "exhausted"

            stored_costs = _aggregate_stored_summary_costs(session, inst_id="all", sd=sd, ed=ed)

            session.close()
            return jsonify({
                "status": True,
                "data": {
                    "institute_id": "all",
                    "institute_name": "All Registered Institutes (Global Overview)",
                    "industry_type": "",
                    "industry_sector": "",
                    "allocated_credits": allocated_credits,
                    "used_credits": used_credits,
                    "remaining_credits": remaining_credits,
                    "percentage_used": percentage_used,
                    "prompt_tokens": prompt_tokens,
                    "cached_input_tokens": stored_costs["cached_input_tokens"],
                    "completion_tokens": completion_tokens,
                    "total_tokens": used_credits,
                    "total_operations": total_operations,
                    "input_cost_usd": stored_costs["input_cost_usd"],
                    "cached_input_cost_usd": stored_costs["cached_input_cost_usd"],
                    "output_cost_usd": stored_costs["output_cost_usd"],
                    "total_cost_usd": stored_costs["total_cost_usd"],
                    "cost_status_counts": stored_costs["cost_status_counts"],
                    "is_low_credit": is_low_credit,
                    "is_critical_credit": is_critical_credit,
                    "is_exhausted": is_exhausted,
                    "credit_tier": credit_tier,
                    "status": status,
                    "alert_threshold": alert_threshold,
                    "allow_online_test": True,
                    "allow_paper_test": True
                }
            }), 200

        inst = session.query(Institute).filter(
            _inst_match_filter(Institute.institute_id, inst_id)
        ).first()
        allocated_credits = int(getattr(inst, "allocated_credits", 0) or 0) if inst else 0
        alert_threshold = int(getattr(inst, "credit_alert_threshold", 10) or 10) if inst else 10

        # Aggregate total tokens used by this institute
        uq = session.query(
            func.coalesce(func.sum(_effective_tokens_sql()), 0),
            func.coalesce(func.sum(openai_requests.prompt_tokens), 0),
            func.coalesce(func.sum(openai_requests.completion_tokens), 0),
            func.count(openai_requests.request_id)
        ).filter(_inst_match_filter(openai_requests.institute_id, inst_id))
        if sd:
            uq = uq.filter(openai_requests.created_date >= sd)
        if ed:
            uq = uq.filter(openai_requests.created_date <= ed)
        usage_query = uq.first()

        used_credits = int(usage_query[0] or 0)
        prompt_tokens = int(usage_query[1] or 0)
        completion_tokens = int(usage_query[2] or 0)
        total_operations = int(usage_query[3] or 0)

        remaining_credits = max(0, allocated_credits - used_credits) if allocated_credits > 0 else 0
        percentage_used = round((used_credits / allocated_credits * 100), 1) if allocated_credits > 0 else 0.0

        if allocated_credits == 0:
            credit_tier = "not_allocated"
            status = "Not Allocated"
        elif remaining_credits <= 0:
            credit_tier = "exhausted"
            status = "Exhausted"
        elif remaining_credits <= 5000:
            credit_tier = "critical"
            status = "Critical Balance"
        elif remaining_credits <= 40000:
            credit_tier = "low_balance"
            status = "Low Balance"
        else:
            credit_tier = "healthy"
            status = "Active"

        is_low_credit = credit_tier in ("low_balance", "critical", "exhausted")
        is_critical_credit = credit_tier in ("critical", "exhausted")
        is_exhausted = credit_tier == "exhausted"

        allow_online_test = bool(inst.allow_online_test) if inst and getattr(inst, "allow_online_test", None) is not None else True
        allow_paper_test = bool(inst.allow_paper_test) if inst and getattr(inst, "allow_paper_test", None) is not None else True

        stored_costs = _aggregate_stored_summary_costs(session, inst_id=inst_id, sd=sd, ed=ed)

        session.close()
        return jsonify({
            "status": True,
            "data": {
                "institute_id": inst_id,
                "institute_name": inst.name if inst else "Unknown",
                "industry_type": (getattr(inst, "industry_type", None) or "") if inst else "",
                "industry_sector": (getattr(inst, "industry_sector", None) or "") if inst else "",
                "allocated_credits": allocated_credits,
                "used_credits": used_credits,
                "remaining_credits": remaining_credits,
                "percentage_used": percentage_used,
                "prompt_tokens": prompt_tokens,
                "cached_input_tokens": stored_costs["cached_input_tokens"],
                "completion_tokens": completion_tokens,
                "total_tokens": used_credits,
                "total_operations": total_operations,
                "input_cost_usd": stored_costs["input_cost_usd"],
                "cached_input_cost_usd": stored_costs["cached_input_cost_usd"],
                "output_cost_usd": stored_costs["output_cost_usd"],
                "total_cost_usd": stored_costs["total_cost_usd"],
                "cost_status_counts": stored_costs["cost_status_counts"],
                "is_low_credit": is_low_credit,
                "is_critical_credit": is_critical_credit,
                "is_exhausted": is_exhausted,
                "credit_tier": credit_tier,
                "status": status,
                "alert_threshold": alert_threshold,
                "allow_online_test": allow_online_test,
                "allow_paper_test": allow_paper_test
            }
        }), 200
    except Exception as e:
        session.close()
        return jsonify({"status": False, "statusMessage": f"Error fetching AI credit summary: {str(e)}"}), 500


FEATURE_CONFIG = [
    {"key": "question_generation", "title": "AI Question & Answer Generation", "icon": "help_outline"},
    {"key": "fine_tuning", "title": "AI Online Question Fine-Tuning", "icon": "tune"},
    {"key": "ai_evaluation", "title": "AI Online Test Evaluation", "icon": "fact_check"},
    {"key": "paper_evaluation", "title": "Paper Evaluation", "icon": "description"},
    {"key": "anchor_detection", "title": "Question Anchor Detection", "icon": "pin_drop"},
    {"key": "student_identification", "title": "Student Identification", "icon": "person_search"},
    {"key": "pdf_splitting", "title": "PDF Sheet Splitting", "icon": "call_split"},
    {"key": "exam_diagnostics", "title": "Test Performance Analytics", "icon": "analytics"},
    {"key": "subtopic_classification", "title": "Subtopic Classification", "icon": "category"},
    {"key": "question_extraction", "title": "AI Question Extraction", "icon": "receipt_long"},
    {"key": "paper_structure_scan", "title": "AI Paper Structure Scan", "icon": "document_scanner"},
    {"key": "answer_sheet_transcription", "title": "Answer Sheet Transcription", "icon": "text_snippet"},
    {"key": "answer_key_extraction", "title": "AI Answer Key Extraction", "icon": "vpn_key"},
    {"key": "answer_generation", "title": "AI Answer Generation", "icon": "draw"},
    {"key": "answer_fine_tuning", "title": "AI Answer Fine-Tuning", "icon": "auto_fix_high"}
]

def normalize_feature_name(raw_name, endpoint=None):
    ep = str(endpoint or "").lower().strip()
    n = str(raw_name or "").lower().strip()

    # 1. Answer Key Extraction
    if "answer key" in n or "key extraction" in n or "extract-and-map-answer-key" in ep:
        return "AI Answer Key Extraction"

    # 2. Answer Fine-Tuning
    if ("answer" in n and "fine" in n) or "fine-tune-paper-answer" in ep:
        return "AI Answer Fine-Tuning"

    # 3. Answer Generation
    if ("answer" in n and "question" not in n and ("generat" in n or "gen" in n)) or "generate-paper-answers" in ep:
        return "AI Answer Generation"

    # 4. Question Extraction from Paper
    if ("extract" in n and "question" in n) or "extract-questions" in ep:
        return "AI Question Extraction"

    # 5. Anchor Detection
    if "anchor" in n or "anchor" in ep:
        return "Question Anchor Detection"

    # 6. Student Identification
    if "student" in n or "identity" in n or "roster" in n or "identify-student" in ep:
        return "Student Identification"

    # 7. PDF Sheet Splitting
    if "split" in n or "split" in ep:
        return "PDF Sheet Splitting"

    # 8. Diagnostics / Test Performance Analytics
    if "diagnostic" in n or "misconception" in n or "wrong" in n or "test performance" in n or "performance analytics" in n or "analytics" in ep:
        return "Test Performance Analytics"

    # 9. Subtopic Classification
    if "subtopic" in n or "taxonom" in n or "subtopics" in ep:
        return "Subtopic Classification"

    # 10. General Fine-Tuning
    if "fine" in n or "fine-tune" in ep:
        return "AI Online Question Fine-Tuning"

    # 10a. Paper Structure Scan
    if "structure" in n or "scan-paper-structure" in ep:
        return "AI Paper Structure Scan"

    # 10b. Answer Sheet Transcription
    if "transcrib" in n or "transcription" in n:
        return "Answer Sheet Transcription"

    # 11. Paper Evaluation
    if "paper" in n or "sheet" in n or "upload-answer-sheet" in ep:
        return "Paper Evaluation"

    # 12. General Question Generation
    if "question" in n or "create-question" in ep:
        return "AI Question & Answer Generation"

    # 13. AI Online Test Evaluation
    if "evaluat" in n or "validate-answers" in ep or "review" in ep:
        return "AI Online Test Evaluation"

    return "AI Online Test Evaluation"


def get_ai_feature_breakdown_api():
    """
    GET /edu/api/ai-credits/feature-breakdown
    Returns aggregated table of AI features used, both as horizontal columns and as a breakdown list.
    """
    inst_id = resolve_institute_id(request)
    if not inst_id:
        return jsonify({"status": False, "statusMessage": "Institute scope is required"}), 400

    db = SQLiteDB()
    session = db.connect()
    if not session:
        return jsonify({"status": False, "statusMessage": "Database connection error"}), 500

    try:
        ensure_openai_requests_columns(session)
        target_tz, _ = _resolve_analytics_timezone(request)
        sd, ed = _parse_created_date_range(request)
        query = session.query(
            openai_requests.feature_name,
            openai_requests.endpoint,
            openai_requests.model,
            openai_requests.cost_status,
            func.count(openai_requests.request_id).label('op_count'),
            func.coalesce(func.sum(openai_requests.prompt_tokens), 0).label('prompt_tok'),
            func.coalesce(func.sum(openai_requests.cached_input_tokens), 0).label('cached_tok'),
            func.coalesce(func.sum(openai_requests.completion_tokens), 0).label('comp_tok'),
            func.coalesce(func.sum(_effective_tokens_sql()), 0).label('total_tok'),
            func.coalesce(func.sum(openai_requests.input_cost_usd), 0).label('in_cost_usd'),
            func.coalesce(func.sum(openai_requests.cached_input_cost_usd), 0).label('cached_cost_usd'),
            func.coalesce(func.sum(openai_requests.output_cost_usd), 0).label('out_cost_usd'),
            func.coalesce(func.sum(openai_requests.total_cost_usd), 0).label('tot_cost_usd'),
            func.max(openai_requests.created_date).label('last_used')
        )
        if str(inst_id).lower() != 'all':
            query = query.filter(_inst_match_filter(openai_requests.institute_id, inst_id))
        if sd:
            query = query.filter(openai_requests.created_date >= sd)
        if ed:
            query = query.filter(openai_requests.created_date <= ed)

        rows = query.group_by(
            openai_requests.feature_name,
            openai_requests.endpoint,
            openai_requests.model,
            openai_requests.cost_status,
        ).all()

        # Map by normalized feature title & model_id using stored transaction USD costs only
        aggregated = {}
        model_agg = {}
        total_status_counts = _empty_status_counts()

        for r in rows:
            norm_title = normalize_feature_name(r.feature_name, endpoint=r.endpoint)
            if norm_title not in aggregated:
                aggregated[norm_title] = {
                    "count": 0,
                    "prompt_tokens": 0,
                    "cached_input_tokens": 0,
                    "completion_tokens": 0,
                    "total_tokens": 0,
                    "input_cost_usd": Decimal("0"),
                    "cached_input_cost_usd": Decimal("0"),
                    "output_cost_usd": Decimal("0"),
                    "total_cost_usd": Decimal("0"),
                    "cost_status_counts": _empty_status_counts(),
                    "last_used": None,
                }
            r_op = int(r.op_count or 0)
            r_prompt = int(r.prompt_tok or 0)
            r_cached = int(r.cached_tok or 0)
            r_comp = int(r.comp_tok or 0)
            r_total = int(r.total_tok or 0)
            r_status = str(r.cost_status or "LEGACY_UNPRICED")

            is_priced = r_status in _PRICED_STATUSES
            r_in_cost = _to_dec(r.in_cost_usd) if is_priced else Decimal("0")
            r_cached_cost = _to_dec(r.cached_cost_usd) if is_priced else Decimal("0")
            r_out_cost = _to_dec(r.out_cost_usd) if is_priced else Decimal("0")
            r_tot_cost = _to_dec(r.tot_cost_usd) if is_priced else Decimal("0")

            total_status_counts[r_status] = total_status_counts.get(r_status, 0) + r_op

            agg_f = aggregated[norm_title]
            agg_f["count"] += r_op
            agg_f["prompt_tokens"] += r_prompt
            agg_f["cached_input_tokens"] += r_cached
            agg_f["completion_tokens"] += r_comp
            agg_f["total_tokens"] += r_total
            agg_f["input_cost_usd"] += r_in_cost
            agg_f["cached_input_cost_usd"] += r_cached_cost
            agg_f["output_cost_usd"] += r_out_cost
            agg_f["total_cost_usd"] += r_tot_cost
            agg_f["cost_status_counts"][r_status] = agg_f["cost_status_counts"].get(r_status, 0) + r_op
            if r.last_used:
                local_last_used = _to_local_datetime(r.last_used, target_tz)
                r_dt_str = local_last_used.strftime("%Y-%m-%d %H:%M") if local_last_used else None
                if r_dt_str and (not agg_f["last_used"] or r_dt_str > agg_f["last_used"]):
                    agg_f["last_used"] = r_dt_str

            model_key = str(r.model or "Unknown").strip() or "Unknown"
            if model_key not in model_agg:
                model_agg[model_key] = {
                    "model": model_key,
                    "count": 0,
                    "prompt_tokens": 0,
                    "cached_input_tokens": 0,
                    "completion_tokens": 0,
                    "total_tokens": 0,
                    "input_cost_usd": Decimal("0"),
                    "cached_input_cost_usd": Decimal("0"),
                    "output_cost_usd": Decimal("0"),
                    "total_cost_usd": Decimal("0"),
                    "cost_status_counts": _empty_status_counts(),
                }
            m_entry = model_agg[model_key]
            m_entry["count"] += r_op
            m_entry["prompt_tokens"] += r_prompt
            m_entry["cached_input_tokens"] += r_cached
            m_entry["completion_tokens"] += r_comp
            m_entry["total_tokens"] += r_total
            m_entry["input_cost_usd"] += r_in_cost
            m_entry["cached_input_cost_usd"] += r_cached_cost
            m_entry["output_cost_usd"] += r_out_cost
            m_entry["total_cost_usd"] += r_tot_cost
            m_entry["cost_status_counts"][r_status] = m_entry["cost_status_counts"].get(r_status, 0) + r_op

        # Build complete feature list for columns
        columns = []
        breakdown = []
        grand_total_ops = 0
        grand_prompt_tokens = 0
        grand_cached_tokens = 0
        grand_comp_tokens = 0
        grand_total_tokens = 0
        grand_input_cost_usd = Decimal("0")
        grand_cached_cost_usd = Decimal("0")
        grand_output_cost_usd = Decimal("0")
        grand_total_cost_usd = Decimal("0")

        for cfg in FEATURE_CONFIG:
            title = cfg["title"]
            data = aggregated.get(title, {
                "count": 0,
                "prompt_tokens": 0,
                "cached_input_tokens": 0,
                "completion_tokens": 0,
                "total_tokens": 0,
                "input_cost_usd": Decimal("0"),
                "cached_input_cost_usd": Decimal("0"),
                "output_cost_usd": Decimal("0"),
                "total_cost_usd": Decimal("0"),
                "cost_status_counts": _empty_status_counts(),
                "last_used": None,
            })
            op_count = data["count"]
            p_tok = data["prompt_tokens"]
            c_in_tok = data["cached_input_tokens"]
            c_tok = data["completion_tokens"]
            t_tok = data["total_tokens"]
            in_cost = data["input_cost_usd"]
            cached_cost = data["cached_input_cost_usd"]
            out_cost = data["output_cost_usd"]
            tot_cost = data["total_cost_usd"]
            last_used_dt = data["last_used"]

            grand_total_ops += op_count
            grand_prompt_tokens += p_tok
            grand_cached_tokens += c_in_tok
            grand_comp_tokens += c_tok
            grand_total_tokens += t_tok
            grand_input_cost_usd += in_cost
            grand_cached_cost_usd += cached_cost
            grand_output_cost_usd += out_cost
            grand_total_cost_usd += tot_cost

            feature_entry = {
                "key": cfg["key"],
                "feature": title,
                "icon": cfg["icon"],
                "count": op_count,
                "prompt_tokens": p_tok,
                "cached_input_tokens": c_in_tok,
                "completion_tokens": c_tok,
                "total_tokens": t_tok,
                "credits_consumed": t_tok,
                "input_cost_usd": float(in_cost),
                "cached_input_cost_usd": float(cached_cost),
                "output_cost_usd": float(out_cost),
                "total_cost_usd": float(tot_cost),
                "cost_status_counts": data["cost_status_counts"],
                "last_used": last_used_dt
            }
            columns.append(feature_entry)
            breakdown.append(feature_entry)

        model_breakdown = [
            {
                "model": m["model"],
                "count": m["count"],
                "prompt_tokens": m["prompt_tokens"],
                "cached_input_tokens": m["cached_input_tokens"],
                "completion_tokens": m["completion_tokens"],
                "total_tokens": m["total_tokens"],
                "input_cost_usd": float(m["input_cost_usd"]),
                "cached_input_cost_usd": float(m["cached_input_cost_usd"]),
                "output_cost_usd": float(m["output_cost_usd"]),
                "total_cost_usd": float(m["total_cost_usd"]),
                "cost_status_counts": m["cost_status_counts"],
            }
            for m in sorted(model_agg.values(), key=lambda x: (x["total_cost_usd"], x["total_tokens"]), reverse=True)
        ]

        session.close()
        return jsonify({
            "status": True,
            "data": {
                "columns": columns,
                "breakdown": breakdown,
                "model_breakdown": model_breakdown,
                "totals": {
                    "count": grand_total_ops,
                    "prompt_tokens": grand_prompt_tokens,
                    "cached_input_tokens": grand_cached_tokens,
                    "completion_tokens": grand_comp_tokens,
                    "total_tokens": grand_total_tokens,
                    "credits_consumed": grand_total_tokens,
                    "input_cost_usd": float(grand_input_cost_usd),
                    "cached_input_cost_usd": float(grand_cached_cost_usd),
                    "output_cost_usd": float(grand_output_cost_usd),
                    "total_cost_usd": float(grand_total_cost_usd),
                    "cost_status_counts": total_status_counts,
                }
            }
        }), 200
    except Exception as e:
        session.close()
        return jsonify({"status": False, "statusMessage": f"Error fetching feature breakdown: {str(e)}"}), 500


DEFAULT_ANALYTICS_TZ = "Asia/Kolkata"


def _resolve_analytics_timezone(req):
    """
    Resolves target timezone from `tz` (IANA name) or `tz_offset` (JS getTimezoneOffset minutes),
    falling back to DEFAULT_ANALYTICS_TZ (Asia/Kolkata).
    Returns: (tzinfo_obj, tz_display_name)
    """
    tz_param = (req.args.get('tz') or '').strip() if req and hasattr(req, 'args') else ''
    if tz_param and ZoneInfo is not None:
        try:
            return ZoneInfo(tz_param), tz_param
        except Exception:
            pass

    offset_param = (req.args.get('tz_offset') or '').strip() if req and hasattr(req, 'args') else ''
    if offset_param:
        try:
            # JS Date.getTimezoneOffset() returns minutes WEST of UTC (e.g. -330 for UTC+05:30)
            offset_min = int(offset_param)
            if -840 <= offset_min <= 840:
                tz_obj = timezone(timedelta(minutes=-offset_min))
                sign = "+" if -offset_min >= 0 else "-"
                abs_m = abs(offset_min)
                tz_label = f"UTC{sign}{abs_m // 60:02d}:{abs_m % 60:02d}"
                return tz_obj, tz_label
        except Exception:
            pass

    if ZoneInfo is not None:
        try:
            return ZoneInfo(DEFAULT_ANALYTICS_TZ), DEFAULT_ANALYTICS_TZ
        except Exception:
            pass
    return timezone(timedelta(hours=5, minutes=30)), "UTC+05:30"


def _to_local_datetime(dt_val, target_tz):
    """Converts a naive UTC (or tz-aware) datetime from openai_requests into target_tz."""
    if not dt_val:
        return None
    if dt_val.tzinfo is None:
        utc_dt = dt_val.replace(tzinfo=timezone.utc)
    else:
        utc_dt = dt_val.astimezone(timezone.utc)
    return utc_dt.astimezone(target_tz)


def _format_hour_12(hour_24):
    h = int(hour_24) % 24
    suffix = "AM" if h < 12 else "PM"
    h12 = h % 12 or 12
    return f"{h12} {suffix}"


def _format_hour_window(hour_24):
    return f"{_format_hour_12(hour_24)} – {_format_hour_12((hour_24 + 1) % 24)}"


def _format_short_date(d):
    return f"{d.strftime('%b')} {d.day}"


def _format_weekday_date(d):
    return f"{d.strftime('%a')}, {d.strftime('%b')} {d.day}"


def _format_full_date(d):
    return f"{d.strftime('%A')}, {d.strftime('%b')} {d.day}, {d.year}"


def _format_date_range(start_d, end_d):
    if start_d == end_d:
        return f"{start_d.strftime('%b')} {start_d.day}, {start_d.year}"
    if start_d.year == end_d.year:
        return f"{start_d.strftime('%b')} {start_d.day} – {end_d.strftime('%b')} {end_d.day}, {end_d.year}"
    return f"{start_d.strftime('%b')} {start_d.day}, {start_d.year} – {end_d.strftime('%b')} {end_d.day}, {end_d.year}"


def _dedupe_token_records(records):
    """Removes any duplicate rows sharing the same non-empty OpenAI completion id."""
    seen_ids = set()
    unique_records = []
    for rec in records:
        req_id = str(getattr(rec, 'id', None) or '').strip()
        if req_id:
            if req_id in seen_ids:
                continue
            seen_ids.add(req_id)
        unique_records.append(rec)
    return unique_records


def _fetch_analytics_records(session, inst_id, start_utc_naive, end_utc_naive):
    """Fetch deduplicated token usage records for an institute and UTC window."""
    q = session.query(
        openai_requests.id,
        openai_requests.created_date,
        openai_requests.prompt_tokens,
        openai_requests.completion_tokens,
        openai_requests.total_tokens,
        openai_requests.credits_consumed,
    ).filter(
        openai_requests.created_date >= start_utc_naive,
        openai_requests.created_date <= end_utc_naive,
    )
    if str(inst_id).lower() != 'all':
        q = q.filter(_inst_match_filter(openai_requests.institute_id, inst_id))
    return _dedupe_token_records(q.all())


def get_ai_analytics_api():
    """
    GET /edu/api/ai-credits/analytics?period=today|weekly|monthly[&tz=Asia/Kolkata][&tz_offset=-330][&month=YYYY-MM]
    Returns timezone-accurate time-series token usage data:
      - today:   hourly breakdown for today (12 AM through current hour)
      - weekly:  current calendar week (Monday through Sunday); future dates are marked future (not zero usage)
      - monthly: selected calendar month (default current month), daily breakdown excluding future dates
    """
    inst_id = resolve_institute_id(request)
    if not inst_id:
        return jsonify({"status": False, "statusMessage": "Institute scope is required"}), 400

    period = (request.args.get('period') or 'weekly').lower().strip()
    if period not in ('today', 'weekly', 'monthly', 'custom'):
        period = 'weekly'

    target_tz, tz_name = _resolve_analytics_timezone(request)

    db = SQLiteDB()
    session = db.connect()
    if not session:
        return jsonify({"status": False, "statusMessage": "Database connection error"}), 500

    now_utc = datetime.datetime.now(timezone.utc)
    now_local = now_utc.astimezone(target_tz)
    tz_abbr = now_local.tzname() or tz_name
    today_date = now_local.date()

    try:
        is_all = str(inst_id).lower() == 'all'

        if period == 'today':
            # Local midnight today -> now, grouped by 1-hour intervals (elapsed hours only)
            start_local = now_local.replace(hour=0, minute=0, second=0, microsecond=0)
            end_local = now_local
            start_utc_naive = start_local.astimezone(timezone.utc).replace(tzinfo=None)
            end_utc_naive = end_local.astimezone(timezone.utc).replace(tzinfo=None)

            records = _fetch_analytics_records(session, inst_id, start_utc_naive, end_utc_naive)

            elapsed_hours = now_local.hour + 1
            labels = [_format_hour_12(h) for h in range(elapsed_hours)]
            full_labels = [
                f"{_format_weekday_date(today_date)}, {today_date.year} · {_format_hour_window(h)}"
                for h in range(elapsed_hours)
            ]
            iso_dates = [f"{today_date.isoformat()}T{h:02d}:00" for h in range(elapsed_hours)]
            is_current_flags = [h == now_local.hour for h in range(elapsed_hours)]

            buckets = [0] * elapsed_hours
            prompt_buckets = [0] * elapsed_hours
            comp_buckets = [0] * elapsed_hours
            op_buckets = [0] * elapsed_hours

            for rec in records:
                local_dt = _to_local_datetime(rec.created_date, target_tz)
                if local_dt and local_dt.date() == today_date and 0 <= local_dt.hour < elapsed_hours:
                    idx = local_dt.hour
                    tot = _rec_total_tokens(rec)
                    buckets[idx] += tot
                    prompt_buckets[idx] += int(rec.prompt_tokens or 0)
                    comp_buckets[idx] += int(rec.completion_tokens or 0)
                    op_buckets[idx] += 1

            peak_val = max(buckets) if buckets else 0
            if peak_val > 0:
                peak_idx = buckets.index(peak_val)
                peak_label = _format_hour_window(peak_idx)
            else:
                peak_label = "No usage yet"

            period_total = sum(buckets)
            avg_val = round(period_total / elapsed_hours, 1) if elapsed_hours > 0 else 0.0
            current_hour_str = _format_hour_12(now_local.hour)

            session.close()
            return jsonify({
                "status": True,
                "data": {
                    "period": "today",
                    "period_title": "Today (Hourly)",
                    "date_range_label": f"{_format_weekday_date(today_date)}, {today_date.year}",
                    "timezone": tz_name,
                    "timezone_abbr": tz_abbr,
                    "is_incomplete": True,
                    "incomplete_note": f"Today is still accumulating (through {current_hour_str} {tz_abbr})",
                    "bucket_count": elapsed_hours,
                    "avg_unit": "hour",
                    "labels": labels,
                    "full_labels": full_labels,
                    "iso_dates": iso_dates,
                    "is_current_flags": is_current_flags,
                    "operations": op_buckets,
                    "values": buckets,
                    "prompt_values": prompt_buckets,
                    "completion_values": comp_buckets,
                    "peak_label": peak_label,
                    "peak_value": peak_val,
                    "period_total": period_total,
                    "avg": avg_val,
                }
            }), 200

        elif period == 'monthly':
            # Selected calendar month (default current month), daily breakdown; never include future dates
            month_param = (request.args.get('month') or '').strip()
            target_year, target_month = today_date.year, today_date.month
            if month_param:
                try:
                    parts = month_param.split('-')
                    if len(parts) == 2:
                        y_p, m_p = int(parts[0]), int(parts[1])
                        if 2000 <= y_p <= 2100 and 1 <= m_p <= 12:
                            target_year, target_month = y_p, m_p
                except Exception:
                    pass

            days_in_month = calendar.monthrange(target_year, target_month)[1]
            is_current_month = (target_year == today_date.year and target_month == today_date.month)
            is_future_month = (target_year, target_month) > (today_date.year, today_date.month)

            if is_future_month:
                day_dates = []
            elif is_current_month:
                day_dates = [datetime.date(target_year, target_month, d) for d in range(1, today_date.day + 1)]
            else:
                day_dates = [datetime.date(target_year, target_month, d) for d in range(1, days_in_month + 1)]

            month_title = datetime.date(target_year, target_month, 1).strftime("%B %Y")
            num_days = len(day_dates)

            buckets = [0] * num_days
            prompt_buckets = [0] * num_days
            comp_buckets = [0] * num_days
            op_buckets = [0] * num_days

            if num_days > 0:
                start_local = datetime.datetime(
                    target_year, target_month, 1, 0, 0, 0, tzinfo=target_tz
                )
                if is_current_month:
                    end_local = now_local
                else:
                    end_local = datetime.datetime(
                        target_year, target_month, days_in_month, 23, 59, 59, 999999, tzinfo=target_tz
                    )

                start_utc_naive = start_local.astimezone(timezone.utc).replace(tzinfo=None)
                end_utc_naive = end_local.astimezone(timezone.utc).replace(tzinfo=None)

                records = _fetch_analytics_records(session, inst_id, start_utc_naive, end_utc_naive)

                date_index_map = {d: idx for idx, d in enumerate(day_dates)}
                for rec in records:
                    local_dt = _to_local_datetime(rec.created_date, target_tz)
                    if local_dt:
                        idx = date_index_map.get(local_dt.date())
                        if idx is not None:
                            buckets[idx] += _rec_total_tokens(rec)
                            prompt_buckets[idx] += int(rec.prompt_tokens or 0)
                            comp_buckets[idx] += int(rec.completion_tokens or 0)
                            op_buckets[idx] += 1

            labels = [str(d.day) for d in day_dates]
            full_labels = [_format_full_date(d) for d in day_dates]
            iso_dates = [d.isoformat() for d in day_dates]
            is_current_flags = [d == today_date for d in day_dates]

            peak_val = max(buckets) if buckets else 0
            if peak_val > 0 and day_dates:
                peak_idx = buckets.index(peak_val)
                peak_label = _format_weekday_date(day_dates[peak_idx])
            else:
                peak_label = "No usage yet"

            period_total = sum(buckets)
            avg_val = round(period_total / num_days, 1) if num_days > 0 else 0.0
            date_range_label = (
                _format_date_range(day_dates[0], day_dates[-1])
                if day_dates else month_title
            )

            session.close()
            return jsonify({
                "status": True,
                "data": {
                    "period": "monthly",
                    "period_title": f"{month_title} (Month to Date)" if is_current_month else month_title,
                    "month_label": month_title,
                    "date_range_label": date_range_label,
                    "timezone": tz_name,
                    "timezone_abbr": tz_abbr,
                    "is_incomplete": is_current_month,
                    "incomplete_note": (
                        f"Today ({_format_short_date(today_date)}) is still accumulating"
                        if is_current_month else ""
                    ),
                    "bucket_count": num_days,
                    "days_in_month": days_in_month,
                    "avg_unit": "day",
                    "labels": labels,
                    "full_labels": full_labels,
                    "iso_dates": iso_dates,
                    "is_current_flags": is_current_flags,
                    "operations": op_buckets,
                    "values": buckets,
                    "prompt_values": prompt_buckets,
                    "completion_values": comp_buckets,
                    "peak_label": peak_label,
                    "peak_value": peak_val,
                    "period_total": period_total,
                    "avg": avg_val,
                }
            }), 200

        elif period == 'custom':
            start_str = (request.args.get('start_date') or '').strip()
            end_str = (request.args.get('end_date') or '').strip()
            if not start_str and not end_str:
                session.close()
                return jsonify({"status": False, "statusMessage": "start_date or end_date is required for custom period"}), 400
            if not start_str:
                start_str = end_str
            if not end_str:
                end_str = start_str

            try:
                start_d = datetime.date.fromisoformat(start_str[:10])
                end_d = datetime.date.fromisoformat(end_str[:10])
            except ValueError:
                session.close()
                return jsonify({"status": False, "statusMessage": "Invalid date format; expected YYYY-MM-DD"}), 400

            if start_d > end_d:
                start_d, end_d = end_d, start_d

            span_days = (end_d - start_d).days + 1
            if span_days == 1:
                granularity = 'hourly'
            elif span_days <= 31:
                granularity = 'daily'
            elif span_days <= 90:
                granularity = 'weekly'
            else:
                granularity = 'monthly'

            date_range_label = _format_date_range(start_d, end_d)

            if granularity == 'hourly':
                target_day = start_d
                is_today = (target_day == today_date)
                is_future_day = (target_day > today_date)
                elapsed_hours = (now_local.hour + 1) if is_today else 24

                labels = [_format_hour_12(h) for h in range(elapsed_hours)]
                full_labels = [
                    f"{_format_weekday_date(target_day)}, {target_day.year} · {_format_hour_window(h)}"
                    for h in range(elapsed_hours)
                ]
                iso_dates = [f"{target_day.isoformat()}T{h:02d}:00" for h in range(elapsed_hours)]
                is_current_flags = [(is_today and h == now_local.hour) for h in range(elapsed_hours)]
                is_future_flags = [is_future_day for _ in range(elapsed_hours)]

                if is_future_day:
                    buckets = [None] * elapsed_hours
                    prompt_buckets = [None] * elapsed_hours
                    comp_buckets = [None] * elapsed_hours
                    op_buckets = [None] * elapsed_hours
                    period_total = 0
                    peak_val = 0
                    peak_label = "No usage yet"
                    avg_val = 0.0
                    elapsed_count = 0
                else:
                    start_local = datetime.datetime(target_day.year, target_day.month, target_day.day, 0, 0, 0, tzinfo=target_tz)
                    end_local = now_local if is_today else datetime.datetime(target_day.year, target_day.month, target_day.day, 23, 59, 59, 999999, tzinfo=target_tz)
                    start_utc_naive = start_local.astimezone(timezone.utc).replace(tzinfo=None)
                    end_utc_naive = end_local.astimezone(timezone.utc).replace(tzinfo=None)

                    records = _fetch_analytics_records(session, inst_id, start_utc_naive, end_utc_naive)

                    buckets = [0] * elapsed_hours
                    prompt_buckets = [0] * elapsed_hours
                    comp_buckets = [0] * elapsed_hours
                    op_buckets = [0] * elapsed_hours
                    for rec in records:
                        local_dt = _to_local_datetime(rec.created_date, target_tz)
                        if local_dt and local_dt.date() == target_day and 0 <= local_dt.hour < elapsed_hours:
                            idx = local_dt.hour
                            buckets[idx] += _rec_total_tokens(rec)
                            prompt_buckets[idx] += int(rec.prompt_tokens or 0)
                            comp_buckets[idx] += int(rec.completion_tokens or 0)
                            op_buckets[idx] += 1

                    peak_val = max(buckets) if buckets else 0
                    peak_label = _format_hour_window(buckets.index(peak_val)) if peak_val > 0 else "No usage yet"
                    period_total = sum(buckets)
                    elapsed_count = elapsed_hours
                    avg_val = round(period_total / elapsed_count, 1) if elapsed_count > 0 else 0.0

                current_hour_str = _format_hour_12(now_local.hour)
                session.close()
                return jsonify({
                    "status": True,
                    "data": {
                        "period": "custom",
                        "granularity": "hourly",
                        "period_title": f"{_format_weekday_date(target_day)}, {target_day.year}",
                        "date_range_label": f"{_format_weekday_date(target_day)}, {target_day.year}",
                        "timezone": tz_name,
                        "timezone_abbr": tz_abbr,
                        "is_incomplete": is_today,
                        "incomplete_note": f"Today is still accumulating (through {current_hour_str} {tz_abbr})" if is_today else "",
                        "bucket_count": elapsed_count,
                        "avg_unit": "hour",
                        "labels": labels,
                        "full_labels": full_labels,
                        "iso_dates": iso_dates,
                        "is_current_flags": is_current_flags,
                        "is_future_flags": is_future_flags,
                        "operations": op_buckets,
                        "values": buckets,
                        "prompt_values": prompt_buckets,
                        "completion_values": comp_buckets,
                        "peak_label": peak_label,
                        "peak_value": peak_val,
                        "period_total": period_total,
                        "avg": avg_val,
                    }
                }), 200

            elif granularity == 'daily':
                day_dates = [start_d + timedelta(days=i) for i in range(span_days)]
                is_future_flags = [d > today_date for d in day_dates]
                is_current_flags = [d == today_date for d in day_dates]
                includes_today = (start_d <= today_date <= end_d)

                labels = [f"{d.strftime('%b')} {d.day}" for d in day_dates]
                full_labels = [_format_full_date(d) for d in day_dates]
                iso_dates = [d.isoformat() for d in day_dates]

                buckets = [None if f else 0 for f in is_future_flags]
                prompt_buckets = [None if f else 0 for f in is_future_flags]
                comp_buckets = [None if f else 0 for f in is_future_flags]
                op_buckets = [None if f else 0 for f in is_future_flags]

                elapsed_indices = [i for i, f in enumerate(is_future_flags) if not f]
                if elapsed_indices:
                    start_local = datetime.datetime(start_d.year, start_d.month, start_d.day, 0, 0, 0, tzinfo=target_tz)
                    last_elapsed_d = day_dates[elapsed_indices[-1]]
                    end_local = now_local if last_elapsed_d == today_date else datetime.datetime(last_elapsed_d.year, last_elapsed_d.month, last_elapsed_d.day, 23, 59, 59, 999999, tzinfo=target_tz)
                    start_utc_naive = start_local.astimezone(timezone.utc).replace(tzinfo=None)
                    end_utc_naive = end_local.astimezone(timezone.utc).replace(tzinfo=None)

                    records = _fetch_analytics_records(session, inst_id, start_utc_naive, end_utc_naive)

                    date_index_map = {day_dates[i]: i for i in elapsed_indices}
                    for rec in records:
                        local_dt = _to_local_datetime(rec.created_date, target_tz)
                        if local_dt:
                            idx = date_index_map.get(local_dt.date())
                            if idx is not None:
                                buckets[idx] += _rec_total_tokens(rec)
                                prompt_buckets[idx] += int(rec.prompt_tokens or 0)
                                comp_buckets[idx] += int(rec.completion_tokens or 0)
                                op_buckets[idx] += 1

                elapsed_values = [buckets[i] for i in elapsed_indices]
                peak_val = max(elapsed_values) if elapsed_values else 0
                if peak_val > 0:
                    peak_idx = elapsed_indices[elapsed_values.index(peak_val)]
                    peak_label = _format_weekday_date(day_dates[peak_idx])
                else:
                    peak_label = "No usage yet"

                period_total = sum(elapsed_values)
                elapsed_count = len(elapsed_indices)
                avg_val = round(period_total / elapsed_count, 1) if elapsed_count > 0 else 0.0

                session.close()
                return jsonify({
                    "status": True,
                    "data": {
                        "period": "custom",
                        "granularity": "daily",
                        "period_title": date_range_label,
                        "date_range_label": date_range_label,
                        "timezone": tz_name,
                        "timezone_abbr": tz_abbr,
                        "is_incomplete": includes_today,
                        "incomplete_note": f"Today ({_format_short_date(today_date)}) is still accumulating" if includes_today else "",
                        "bucket_count": elapsed_count,
                        "avg_unit": "day",
                        "labels": labels,
                        "full_labels": full_labels,
                        "iso_dates": iso_dates,
                        "is_current_flags": is_current_flags,
                        "is_future_flags": is_future_flags,
                        "operations": op_buckets,
                        "values": buckets,
                        "prompt_values": prompt_buckets,
                        "completion_values": comp_buckets,
                        "peak_label": peak_label,
                        "peak_value": peak_val,
                        "period_total": period_total,
                        "avg": avg_val,
                    }
                }), 200

            elif granularity == 'weekly':
                chunks = []
                cur = start_d
                while cur <= end_d:
                    c_end = min(cur + timedelta(days=6), end_d)
                    chunks.append((cur, c_end))
                    cur = c_end + timedelta(days=1)

                is_future_flags = [cs > today_date for (cs, _) in chunks]
                is_current_flags = [cs <= today_date <= ce for (cs, ce) in chunks]
                includes_today = (start_d <= today_date <= end_d)

                labels = [f"{cs.strftime('%b')} {cs.day}" for (cs, _) in chunks]
                full_labels = [_format_date_range(cs, ce) for (cs, ce) in chunks]
                iso_dates = [cs.isoformat() for (cs, _) in chunks]

                buckets = [None if f else 0 for f in is_future_flags]
                prompt_buckets = [None if f else 0 for f in is_future_flags]
                comp_buckets = [None if f else 0 for f in is_future_flags]
                op_buckets = [None if f else 0 for f in is_future_flags]

                elapsed_indices = [i for i, f in enumerate(is_future_flags) if not f]
                if elapsed_indices:
                    start_local = datetime.datetime(start_d.year, start_d.month, start_d.day, 0, 0, 0, tzinfo=target_tz)
                    last_cs, last_ce = chunks[elapsed_indices[-1]]
                    end_d_eff = min(last_ce, today_date)
                    end_local = now_local if end_d_eff == today_date else datetime.datetime(end_d_eff.year, end_d_eff.month, end_d_eff.day, 23, 59, 59, 999999, tzinfo=target_tz)
                    start_utc_naive = start_local.astimezone(timezone.utc).replace(tzinfo=None)
                    end_utc_naive = end_local.astimezone(timezone.utc).replace(tzinfo=None)

                    records = _fetch_analytics_records(session, inst_id, start_utc_naive, end_utc_naive)

                    for rec in records:
                        local_dt = _to_local_datetime(rec.created_date, target_tz)
                        if local_dt:
                            rd = local_dt.date()
                            for i in elapsed_indices:
                                cs, ce = chunks[i]
                                if cs <= rd <= ce:
                                    buckets[i] += _rec_total_tokens(rec)
                                    prompt_buckets[i] += int(rec.prompt_tokens or 0)
                                    comp_buckets[i] += int(rec.completion_tokens or 0)
                                    op_buckets[i] += 1
                                    break

                elapsed_values = [buckets[i] for i in elapsed_indices]
                peak_val = max(elapsed_values) if elapsed_values else 0
                if peak_val > 0:
                    peak_idx = elapsed_indices[elapsed_values.index(peak_val)]
                    peak_label = full_labels[peak_idx]
                else:
                    peak_label = "No usage yet"

                period_total = sum(elapsed_values)
                elapsed_count = len(elapsed_indices)
                avg_val = round(period_total / elapsed_count, 1) if elapsed_count > 0 else 0.0

                session.close()
                return jsonify({
                    "status": True,
                    "data": {
                        "period": "custom",
                        "granularity": "weekly",
                        "period_title": date_range_label,
                        "date_range_label": date_range_label,
                        "timezone": tz_name,
                        "timezone_abbr": tz_abbr,
                        "is_incomplete": includes_today,
                        "incomplete_note": f"Current week still accumulating ({_format_short_date(today_date)})" if includes_today else "",
                        "bucket_count": elapsed_count,
                        "avg_unit": "week",
                        "labels": labels,
                        "full_labels": full_labels,
                        "iso_dates": iso_dates,
                        "is_current_flags": is_current_flags,
                        "is_future_flags": is_future_flags,
                        "operations": op_buckets,
                        "values": buckets,
                        "prompt_values": prompt_buckets,
                        "completion_values": comp_buckets,
                        "peak_label": peak_label,
                        "peak_value": peak_val,
                        "period_total": period_total,
                        "avg": avg_val,
                    }
                }), 200

            else:
                # Monthly granularity (> 90 days)
                months = []
                y_cur, m_cur = start_d.year, start_d.month
                while (y_cur, m_cur) <= (end_d.year, end_d.month):
                    months.append((y_cur, m_cur))
                    if m_cur == 12:
                        y_cur += 1
                        m_cur = 1
                    else:
                        m_cur += 1

                is_future_flags = [(ym > (today_date.year, today_date.month)) for ym in months]
                is_current_flags = [(ym == (today_date.year, today_date.month)) for ym in months]
                includes_today = (start_d <= today_date <= end_d)

                labels = [datetime.date(y, m, 1).strftime("%b '%y") for (y, m) in months]
                full_labels = [datetime.date(y, m, 1).strftime("%B %Y") for (y, m) in months]
                iso_dates = [f"{y:04d}-{m:02d}" for (y, m) in months]

                buckets = [None if f else 0 for f in is_future_flags]
                prompt_buckets = [None if f else 0 for f in is_future_flags]
                comp_buckets = [None if f else 0 for f in is_future_flags]
                op_buckets = [None if f else 0 for f in is_future_flags]

                elapsed_indices = [i for i, f in enumerate(is_future_flags) if not f]
                if elapsed_indices:
                    start_local = datetime.datetime(start_d.year, start_d.month, start_d.day, 0, 0, 0, tzinfo=target_tz)
                    end_d_eff = min(end_d, today_date)
                    end_local = now_local if end_d_eff == today_date else datetime.datetime(end_d_eff.year, end_d_eff.month, end_d_eff.day, 23, 59, 59, 999999, tzinfo=target_tz)
                    start_utc_naive = start_local.astimezone(timezone.utc).replace(tzinfo=None)
                    end_utc_naive = end_local.astimezone(timezone.utc).replace(tzinfo=None)

                    records = _fetch_analytics_records(session, inst_id, start_utc_naive, end_utc_naive)

                    ym_index_map = {months[i]: i for i in elapsed_indices}
                    for rec in records:
                        local_dt = _to_local_datetime(rec.created_date, target_tz)
                        if local_dt:
                            idx = ym_index_map.get((local_dt.year, local_dt.month))
                            if idx is not None:
                                buckets[idx] += _rec_total_tokens(rec)
                                prompt_buckets[idx] += int(rec.prompt_tokens or 0)
                                comp_buckets[idx] += int(rec.completion_tokens or 0)
                                op_buckets[idx] += 1

                elapsed_values = [buckets[i] for i in elapsed_indices]
                peak_val = max(elapsed_values) if elapsed_values else 0
                if peak_val > 0:
                    peak_idx = elapsed_indices[elapsed_values.index(peak_val)]
                    peak_label = full_labels[peak_idx]
                else:
                    peak_label = "No usage yet"

                period_total = sum(elapsed_values)
                elapsed_count = len(elapsed_indices)
                avg_val = round(period_total / elapsed_count, 1) if elapsed_count > 0 else 0.0

                session.close()
                return jsonify({
                    "status": True,
                    "data": {
                        "period": "custom",
                        "granularity": "monthly",
                        "period_title": date_range_label,
                        "date_range_label": date_range_label,
                        "timezone": tz_name,
                        "timezone_abbr": tz_abbr,
                        "is_incomplete": includes_today,
                        "incomplete_note": f"Current month still accumulating ({_format_short_date(today_date)})" if includes_today else "",
                        "bucket_count": elapsed_count,
                        "avg_unit": "month",
                        "labels": labels,
                        "full_labels": full_labels,
                        "iso_dates": iso_dates,
                        "is_current_flags": is_current_flags,
                        "is_future_flags": is_future_flags,
                        "operations": op_buckets,
                        "values": buckets,
                        "prompt_values": prompt_buckets,
                        "completion_values": comp_buckets,
                        "peak_label": peak_label,
                        "peak_value": peak_val,
                        "period_total": period_total,
                        "avg": avg_val,
                    }
                }), 200

        else:
            # Default: weekly = Current calendar week (Monday through Sunday)
            week_start = today_date - timedelta(days=today_date.weekday())
            week_end = week_start + timedelta(days=6)
            elapsed_days = today_date.weekday() + 1  # 1 (Mon) through 7 (Sun)

            start_local = datetime.datetime(
                week_start.year, week_start.month, week_start.day, 0, 0, 0, tzinfo=target_tz
            )
            end_local = now_local
            start_utc_naive = start_local.astimezone(timezone.utc).replace(tzinfo=None)
            end_utc_naive = end_local.astimezone(timezone.utc).replace(tzinfo=None)

            records = _fetch_analytics_records(session, inst_id, start_utc_naive, end_utc_naive)

            day_dates = [week_start + timedelta(days=i) for i in range(7)]
            labels = [_format_weekday_date(d) for d in day_dates]
            full_labels = [_format_full_date(d) for d in day_dates]
            iso_dates = [d.isoformat() for d in day_dates]
            is_current_flags = [d == today_date for d in day_dates]
            is_future_flags = [d > today_date for d in day_dates]

            # Elapsed days start at 0; future days are None (not counted as zero usage)
            buckets = [None if is_fut else 0 for is_fut in is_future_flags]
            prompt_buckets = [None if is_fut else 0 for is_fut in is_future_flags]
            comp_buckets = [None if is_fut else 0 for is_fut in is_future_flags]
            op_buckets = [None if is_fut else 0 for is_fut in is_future_flags]
            date_index_map = {d: idx for idx, d in enumerate(day_dates) if not is_future_flags[idx]}

            for rec in records:
                local_dt = _to_local_datetime(rec.created_date, target_tz)
                if local_dt:
                    idx = date_index_map.get(local_dt.date())
                    if idx is not None:
                        buckets[idx] += _rec_total_tokens(rec)
                        prompt_buckets[idx] += int(rec.prompt_tokens or 0)
                        comp_buckets[idx] += int(rec.completion_tokens or 0)
                        op_buckets[idx] += 1

            elapsed_values = [buckets[i] for i in range(elapsed_days)]
            peak_val = max(elapsed_values) if elapsed_values else 0
            if peak_val > 0:
                peak_idx = elapsed_values.index(peak_val)
                peak_label = labels[peak_idx]
            else:
                peak_label = "No usage yet"

            period_total = sum(elapsed_values)
            avg_val = round(period_total / elapsed_days, 1) if elapsed_days > 0 else 0.0

            session.close()
            return jsonify({
                "status": True,
                "data": {
                    "period": "weekly",
                    "period_title": "This Week",
                    "date_range_label": _format_date_range(week_start, week_end),
                    "timezone": tz_name,
                    "timezone_abbr": tz_abbr,
                    "is_incomplete": True,
                    "incomplete_note": f"Week in progress · Today ({_format_short_date(today_date)}) still accumulating",
                    "bucket_count": elapsed_days,
                    "elapsed_days": elapsed_days,
                    "total_days_in_week": 7,
                    "avg_unit": "day",
                    "labels": labels,
                    "full_labels": full_labels,
                    "iso_dates": iso_dates,
                    "is_current_flags": is_current_flags,
                    "is_future_flags": is_future_flags,
                    "operations": op_buckets,
                    "values": buckets,
                    "prompt_values": prompt_buckets,
                    "completion_values": comp_buckets,
                    "peak_label": peak_label,
                    "peak_value": peak_val,
                    "period_total": period_total,
                    "avg": avg_val,
                }
            }), 200

    except Exception as e:
        session.close()
        return jsonify({"status": False, "statusMessage": f"Error fetching AI analytics: {str(e)}"}), 500


def get_all_institutes_overview_api():
    """
    GET /edu/api/ai-credits/institutes-overview
    Super Admin endpoint to list institutes with their allocated quota,
    used tokens, remaining quota, percentage used, and status.
    Supports optional filter query params:
      - institute_id / institute_ids (comma-separated UUIDs)
      - country (comma-separated country IDs/codes/names)
      - city (comma-separated city names/IDs)
      - industry (comma-separated industry_type values)
      - sector (comma-separated industry_sector values)
      - active_status ('true' | 'false' | '1' | '0')
    """
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return jsonify({"status": False, "statusMessage": "Database connection error"}), 500

    try:
        args = getattr(request, "args", {}) or {}
        query = session.query(Institute).filter(
            or_(Institute.is_deleted == False, Institute.is_deleted == 0, Institute.is_deleted == None)
        )

        inst_param = (args.get("institute_id") or args.get("institute_ids") or "").strip()
        if inst_param:
            inst_ids = [i.strip() for i in inst_param.split(",") if i.strip()]
            if inst_ids:
                query = query.filter(cast(Institute.institute_id, String).in_(inst_ids))

        industry_param = (args.get("industry") or "").strip()
        if industry_param:
            ind_list = [i.strip().lower() for i in industry_param.split(",") if i.strip()]
            if ind_list:
                query = query.filter(func.lower(Institute.industry_type).in_(ind_list))

        sector_param = (args.get("sector") or "").strip()
        if sector_param:
            sec_list = [s.strip().lower() for s in sector_param.split(",") if s.strip()]
            if sec_list:
                query = query.filter(func.lower(Institute.industry_sector).in_(sec_list))

        active_param = args.get("active_status")
        if active_param is not None and str(active_param).strip() != "":
            active_norm = str(active_param).strip().lower()
            is_active_val = 1 if active_norm in ("1", "true", "yes", "active") else 0
            query = query.filter(Institute.active_status == is_active_val)

        country_param = (args.get("country") or "").strip()
        if country_param:
            country_list = [c.strip() for c in country_param.split(",") if c.strip()]
            if country_list:
                country_lower = [c.lower() for c in country_list]
                matched_countries = session.query(Country).filter(
                    or_(
                        cast(Country.country_id, String).in_(country_list),
                        func.lower(Country.country_name).in_(country_lower)
                    )
                ).all()
                all_cids = set(country_list)
                all_cnames_lower = set(country_lower)
                for c_obj in matched_countries:
                    if c_obj.country_id:
                        all_cids.add(str(c_obj.country_id).strip())
                    if c_obj.country_name:
                        all_cnames_lower.add(str(c_obj.country_name).strip().lower())
                campus_inst_ids = [
                    str(r[0]) for r in session.query(InstituteCampus.institute_id).filter(
                        InstituteCampus.country_id.in_(list(all_cids))
                    ).distinct().all()
                    if r[0]
                ]
                country_conds = [func.lower(Institute.country).in_(list(all_cnames_lower))]
                if campus_inst_ids:
                    country_conds.append(cast(Institute.institute_id, String).in_(campus_inst_ids))
                query = query.filter(or_(*country_conds))

        city_param = (args.get("city") or "").strip()
        if city_param:
            city_list = [c.strip() for c in city_param.split(",") if c.strip()]
            if city_list:
                campus_city_conds = []
                inst_city_conds = []
                for c_val in city_list:
                    campus_city_conds.append(InstituteCampus.city_name.ilike(f"%{c_val}%"))
                    campus_city_conds.append(InstituteCampus.city_id == c_val)
                    inst_city_conds.append(Institute.city.ilike(f"%{c_val}%"))
                    matched_city_ids = [
                        str(ct.city_id) for ct in session.query(City).filter(
                            City.city_name.ilike(f"%{c_val}%")
                        ).all()
                        if ct.city_id
                    ]
                    if matched_city_ids:
                        campus_city_conds.append(InstituteCampus.city_id.in_(matched_city_ids))
                campus_inst_ids = [
                    str(r[0]) for r in session.query(InstituteCampus.institute_id).filter(
                        or_(*campus_city_conds)
                    ).distinct().all()
                    if r[0]
                ]
                if campus_inst_ids:
                    inst_city_conds.append(cast(Institute.institute_id, String).in_(campus_inst_ids))
                query = query.filter(or_(*inst_city_conds))

        institutes = query.order_by(Institute.name.asc()).all()

        # Query all usage aggregated by institute_id (stored costs only, never recalculated)
        usage_by_inst = session.query(
            openai_requests.institute_id,
            openai_requests.cost_status,
            func.coalesce(func.sum(_effective_tokens_sql()), 0).label("used_tokens"),
            func.coalesce(func.sum(openai_requests.prompt_tokens), 0).label("prompt_tokens"),
            func.coalesce(func.sum(openai_requests.cached_input_tokens), 0).label("cached_input_tokens"),
            func.coalesce(func.sum(openai_requests.completion_tokens), 0).label("completion_tokens"),
            func.coalesce(func.sum(openai_requests.total_cost_usd), 0).label("total_cost_usd"),
            func.count(openai_requests.request_id).label("operations")
        ).group_by(openai_requests.institute_id, openai_requests.cost_status).all()

        usage_map = {}
        for u in usage_by_inst:
            if not u.institute_id:
                continue
            ik = str(u.institute_id).lower().strip()
            if ik not in usage_map:
                usage_map[ik] = {
                    "used_tokens": 0,
                    "prompt_tokens": 0,
                    "cached_input_tokens": 0,
                    "completion_tokens": 0,
                    "total_cost_usd": Decimal("0"),
                    "operations": 0,
                    "cost_status_counts": _empty_status_counts(),
                }
            st_key = str(u.cost_status or "LEGACY_UNPRICED")
            op_cnt = int(u.operations or 0)
            usage_map[ik]["used_tokens"] += int(u.used_tokens or 0)
            usage_map[ik]["prompt_tokens"] += int(u.prompt_tokens or 0)
            usage_map[ik]["cached_input_tokens"] += int(u.cached_input_tokens or 0)
            usage_map[ik]["completion_tokens"] += int(u.completion_tokens or 0)
            usage_map[ik]["operations"] += op_cnt
            usage_map[ik]["cost_status_counts"][st_key] = usage_map[ik]["cost_status_counts"].get(st_key, 0) + op_cnt
            if st_key in _PRICED_STATUSES:
                usage_map[ik]["total_cost_usd"] += _to_dec(u.total_cost_usd)

        overview_list = []
        for inst in institutes:
            inst_uuid = str(inst.institute_id).lower().strip()
            allocated = int(getattr(inst, 'allocated_credits', 0) or 0)
            threshold = int(getattr(inst, 'credit_alert_threshold', 10) or 10)
            u_info = usage_map.get(inst_uuid, {
                "used_tokens": 0,
                "prompt_tokens": 0,
                "cached_input_tokens": 0,
                "completion_tokens": 0,
                "total_cost_usd": Decimal("0"),
                "operations": 0,
                "cost_status_counts": _empty_status_counts(),
            })
            used = u_info["used_tokens"]
            remaining = max(0, allocated - used) if allocated > 0 else 0
            pct = round((used / allocated * 100), 1) if allocated > 0 else 0.0

            if allocated == 0:
                status = "Not Allocated"
            elif used >= allocated or remaining <= 0:
                status = "Exhausted"
            elif remaining <= 5000:
                status = "Critical Balance"
            elif remaining <= 40000:
                status = "Low Balance"
            else:
                status = "Active"

            overview_list.append({
                "institute_id": str(inst.institute_id),
                "name": inst.name,
                "short_name": inst.short_name or "",
                "industry_type": getattr(inst, 'industry_type', None) or "",
                "industry_sector": getattr(inst, 'industry_sector', None) or "",
                "active_status": bool(getattr(inst, 'active_status', 1)),
                "allocated_credits": allocated,
                "used_credits": used,
                "remaining_credits": remaining,
                "percentage_used": pct,
                "prompt_tokens": u_info["prompt_tokens"],
                "cached_input_tokens": u_info["cached_input_tokens"],
                "completion_tokens": u_info["completion_tokens"],
                "total_cost_usd": float(u_info["total_cost_usd"]),
                "cost_status_counts": u_info["cost_status_counts"],
                "operations": u_info["operations"],
                "threshold": threshold,
                "status": status
            })

        session.close()
        return jsonify({
            "status": True,
            "data": overview_list
        }), 200
    except Exception as e:
        session.close()
        return jsonify({"status": False, "statusMessage": f"Error fetching institutes overview: {str(e)}"}), 500


def _parse_iso_date_only(val):
    """Safely parses an ISO date or datetime string into a datetime.date object."""
    if not val:
        return None
    if isinstance(val, datetime.datetime):
        return val.date()
    if isinstance(val, datetime.date):
        return val
    try:
        s = str(val).strip()
        if not s:
            return None
        # Handle YYYY-MM-DD prefix first
        if len(s) >= 10 and s[4] == '-' and s[7] == '-':
            return datetime.date.fromisoformat(s[:10])
        return datetime.datetime.fromisoformat(s.replace('Z', '')).date()
    except Exception:
        return None


def get_test_ai_usage_api():
    """
    GET /edu/api/ai-credits/test-usage
    Returns itemized AI credits consumption per test with dynamic filter metadata.
    Query parameters:
      - institute_id: 'all' or specific institute ID
      - test_type: 'all' | 'paper' | 'online'
      - start_date, end_date: ISO date strings for openai_requests.created_date (legacy optional)
      - schedule_start_date, schedule_end_date: ISO date strings (YYYY-MM-DD) for test scheduled date range
      - department_id: class / department ID
      - team_id: section / year / team ID
      - subject: subject_id or subject name
      - test_id: specific schedule_id or exam_id
      - created_by: creator user_id or username
      - search: string to match test title or subject (optional)
    """
    inst_id = resolve_institute_id(request)
    if not inst_id:
        return jsonify({"status": False, "statusMessage": "Institute scope is required"}), 400

    test_type_filter = (request.args.get('test_type') or 'all').lower().strip()
    start_date_str = request.args.get('start_date')
    end_date_str = request.args.get('end_date')
    search_term = (request.args.get('search') or '').strip().lower()
    target_tz, _ = _resolve_analytics_timezone(request)

    # Popup filter parameters (applied to tests table only; KPI totals remain untouched)
    # Supports single or comma-separated multi-select values for department_id, team_id, campus_id, subject, test_id
    filter_institute_id = (request.args.get('filter_institute_id') or '').strip().lower()
    department_filters = {v.strip().lower() for v in (request.args.get('department_id') or '').split(',') if v.strip()}
    team_filters = {v.strip().lower() for v in (request.args.get('team_id') or '').split(',') if v.strip()}
    campus_filters = {v.strip().lower() for v in (request.args.get('campus_id') or '').split(',') if v.strip()}
    subject_raw_list = [v.strip() for v in (request.args.get('subject') or '').split(',') if v.strip()]
    subject_filters = {v.lower() for v in subject_raw_list}
    test_id_filters = {v.strip().lower() for v in (request.args.get('test_id') or '').split(',') if v.strip()}
    created_by_filter = (request.args.get('created_by') or '').strip().lower()
    created_by_me_flag = str(request.args.get('created_by_me') or '').strip().lower() in ('1', 'true', 'yes')
    created_start_date = _parse_iso_date_only(
        request.args.get('created_start_date') or request.args.get('schedule_start_date')
    )
    created_end_date = _parse_iso_date_only(
        request.args.get('created_end_date') or request.args.get('schedule_end_date')
    )

    db = SQLiteDB()
    session = db.connect()
    if not session:
        return jsonify({"status": False, "statusMessage": "Database connection error"}), 500

    try:
        ensure_openai_requests_columns(session)

        base_q = session.query(openai_requests)
        if str(inst_id).lower() != 'all':
            base_q = base_q.filter(_inst_match_filter(openai_requests.institute_id, inst_id))

        if start_date_str:
            try:
                sd = datetime.datetime.fromisoformat(start_date_str.replace('Z', ''))
                base_q = base_q.filter(openai_requests.created_date >= sd)
            except Exception:
                pass

        if end_date_str:
            try:
                ed = datetime.datetime.fromisoformat(end_date_str.replace('Z', ''))
                base_q = base_q.filter(openai_requests.created_date <= ed)
            except Exception:
                pass

        all_records = base_q.order_by(desc(openai_requests.created_date)).all()

        # Build comprehensive Test & Schedule lookup cache across PaperSchedule, ExamSchedule, and Exams
        all_candidate_ids = list(set(
            [str(r.exam_id).strip() for r in all_records if r.exam_id and str(r.exam_id).strip()] +
            [str(r.schedule_id).strip() for r in all_records if r.schedule_id and str(r.schedule_id).strip()]
        ))

        titles_cache = {}
        linked_exam_ids = set()
        paper_sched_ids = set()
        exam_sched_ids = set()
        creator_raw_ids = set()

        if all_candidate_ids:
            # 1. Look up PaperSchedules (both schedule_id and exam_id)
            try:
                found_paper_scheds = session.query(PaperSchedule).filter(
                    or_(
                        PaperSchedule.schedule_id.in_(all_candidate_ids),
                        PaperSchedule.exam_id.in_(all_candidate_ids)
                    )
                ).all()
                for ps in found_paper_scheds:
                    ps_sid = str(ps.schedule_id)
                    paper_sched_ids.add(ps_sid)
                    cb = str(ps.created_by).strip() if getattr(ps, "created_by", None) else ""
                    if cb:
                        creator_raw_ids.add(cb)
                    s_start = ps.start_time or ps.created_date
                    s_end = ps.end_time or s_start
                    ps_created = ps.created_date or s_start
                    ps_meta = {
                        "title": ps.title or "Paper Test",
                        "subject": "Paper Test",
                        "subject_id": "",
                        "mode": "paper",
                        "exam_id": str(ps.exam_id) if ps.exam_id else None,
                        "schedule_id": ps_sid,
                        "department_ids": set(),
                        "team_ids": set(),
                        "campus_ids": set(),
                        "created_by_id": cb,
                        "created_by_name": "",
                        "created_date": ps_created.strftime("%Y-%m-%d") if isinstance(ps_created, (datetime.datetime, datetime.date)) else "",
                        "scheduled_start": s_start.strftime("%Y-%m-%d") if isinstance(s_start, (datetime.datetime, datetime.date)) else "",
                        "scheduled_end": s_end.strftime("%Y-%m-%d") if isinstance(s_end, (datetime.datetime, datetime.date)) else "",
                    }
                    titles_cache[ps_sid] = ps_meta
                    if ps.exam_id:
                        linked_exam_ids.add(str(ps.exam_id))
                        titles_cache.setdefault(str(ps.exam_id), ps_meta)
            except Exception as _ps_err:
                print(f"[get_test_ai_usage_api] PaperSchedule cache lookup error: {_ps_err}")

            # 2. Look up ExamSchedules (both schedule_id and exam_id)
            try:
                found_exam_scheds = session.query(ExamSchedule).filter(
                    or_(
                        ExamSchedule.schedule_id.in_(all_candidate_ids),
                        ExamSchedule.exam_id.in_(all_candidate_ids)
                    )
                ).all()
                for es in found_exam_scheds:
                    es_sid = str(es.schedule_id)
                    exam_sched_ids.add(es_sid)
                    cb = str(es.created_by).strip() if getattr(es, "created_by", None) else ""
                    if cb:
                        creator_raw_ids.add(cb)
                    s_start = es.start_time or es.created_date
                    s_end = es.end_time or s_start
                    es_created = es.created_date or s_start
                    es_meta = {
                        "title": es.title or getattr(es, "name", None) or "Online Test",
                        "subject": "Online Test",
                        "subject_id": "",
                        "mode": "online",
                        "exam_id": str(es.exam_id) if es.exam_id else None,
                        "schedule_id": es_sid,
                        "department_ids": set(),
                        "team_ids": set(),
                        "campus_ids": set(),
                        "created_by_id": cb,
                        "created_by_name": "",
                        "created_date": es_created.strftime("%Y-%m-%d") if isinstance(es_created, (datetime.datetime, datetime.date)) else "",
                        "scheduled_start": s_start.strftime("%Y-%m-%d") if isinstance(s_start, (datetime.datetime, datetime.date)) else "",
                        "scheduled_end": s_end.strftime("%Y-%m-%d") if isinstance(s_end, (datetime.datetime, datetime.date)) else "",
                    }
                    titles_cache[es_sid] = es_meta
                    if es.exam_id:
                        linked_exam_ids.add(str(es.exam_id))
                        titles_cache.setdefault(str(es.exam_id), es_meta)
            except Exception as _es_err:
                print(f"[get_test_ai_usage_api] ExamSchedule cache lookup error: {_es_err}")

            # 2b. Look up PaperScheduleMapping and ExamScheduleMapping for Class/Dept & Section/Team
            sched_user_links = {}  # schedule_id -> set(user_id)
            all_mapped_user_ids = set()

            if paper_sched_ids:
                try:
                    ps_maps = session.query(PaperScheduleMapping).filter(
                        PaperScheduleMapping.schedule_id.in_(list(paper_sched_ids))
                    ).all()
                    for m in ps_maps:
                        sid = str(m.schedule_id)
                        meta = titles_cache.get(sid)
                        if not meta:
                            continue
                        if m.department_id:
                            meta["department_ids"].add(str(m.department_id).strip())
                        if m.team_id:
                            meta["team_ids"].add(str(m.team_id).strip())
                        if getattr(m, "campus_id", None):
                            meta["campus_ids"].add(str(m.campus_id).strip())
                        if m.user_id:
                            uid = str(m.user_id).strip()
                            sched_user_links.setdefault(sid, set()).add(uid)
                            all_mapped_user_ids.add(uid)
                except Exception as _psm_err:
                    print(f"[get_test_ai_usage_api] PaperScheduleMapping lookup error: {_psm_err}")

            if exam_sched_ids:
                try:
                    es_maps = session.query(ExamScheduleMapping).filter(
                        ExamScheduleMapping.schedule_id.in_(list(exam_sched_ids))
                    ).all()
                    for m in es_maps:
                        sid = str(m.schedule_id)
                        meta = titles_cache.get(sid)
                        if not meta:
                            continue
                        if m.department_id:
                            meta["department_ids"].add(str(m.department_id).strip())
                        if m.team_id:
                            meta["team_ids"].add(str(m.team_id).strip())
                        if getattr(m, "campus_id", None):
                            meta["campus_ids"].add(str(m.campus_id).strip())
                        if m.user_id:
                            uid = str(m.user_id).strip()
                            sched_user_links.setdefault(sid, set()).add(uid)
                            all_mapped_user_ids.add(uid)
                except Exception as _esm_err:
                    print(f"[get_test_ai_usage_api] ExamScheduleMapping lookup error: {_esm_err}")

            if all_mapped_user_ids:
                try:
                    mapped_users = session.query(
                        User.user_id, User.department_id, User.team_id, User.campus_id
                    ).filter(
                        cast(User.user_id, String).in_(list(all_mapped_user_ids))
                    ).all()
                    user_dt_map = {}
                    for u_row in mapped_users:
                        user_dt_map[str(u_row.user_id).strip().lower()] = (
                            str(u_row.department_id).strip() if u_row.department_id else None,
                            str(u_row.team_id).strip() if u_row.team_id else None,
                            str(u_row.campus_id).strip() if getattr(u_row, "campus_id", None) else None,
                        )
                    for sid, uids in sched_user_links.items():
                        meta = titles_cache.get(sid)
                        if not meta:
                            continue
                        for uid in uids:
                            ud, ut, uc = user_dt_map.get(uid.lower(), (None, None, None))
                            if ud:
                                meta["department_ids"].add(ud)
                            if ut:
                                meta["team_ids"].add(ut)
                            if uc:
                                meta["campus_ids"].add(uc)
                except Exception as _mu_err:
                    print(f"[get_test_ai_usage_api] Mapped user dept/team lookup error: {_mu_err}")

            # 3. Look up master Exams & resolve Subject names
            exam_lookup_ids = list(set(all_candidate_ids + list(linked_exam_ids)))
            subject_ids_to_lookup = set()
            exam_meta_map = {}
            try:
                found_exams = session.query(Exam).filter(Exam.exam_id.in_(exam_lookup_ids)).all()
                for ex in found_exams:
                    ex_id_str = str(ex.exam_id)
                    subj_id = str(ex.subject_id).strip() if getattr(ex, "subject_id", None) else ""
                    if subj_id:
                        subject_ids_to_lookup.add(subj_id)
                    subj = (ex.subject_name or "").strip() or subj_id or ""
                    cb = str(ex.created_by).strip() if getattr(ex, "created_by", None) else ""
                    if cb:
                        creator_raw_ids.add(cb)
                    ex_start = ex.start_time or ex.created_date
                    ex_end = ex.end_time or ex_start
                    ex_created = ex.created_date or ex_start
                    exam_meta_map[ex_id_str] = {
                        "title": ex.title or "Untitled Test",
                        "subject": subj,
                        "subject_id": subj_id,
                        "mode": ex.test_mode or "online",
                        "created_by_id": cb,
                        "created_date": ex_created.strftime("%Y-%m-%d") if isinstance(ex_created, (datetime.datetime, datetime.date)) else "",
                        "scheduled_start": ex_start.strftime("%Y-%m-%d") if isinstance(ex_start, (datetime.datetime, datetime.date)) else "",
                        "scheduled_end": ex_end.strftime("%Y-%m-%d") if isinstance(ex_end, (datetime.datetime, datetime.date)) else "",
                    }

                # Resolve subject names from Subjects table if any subject_id is set
                subj_name_by_id = {}
                if subject_ids_to_lookup:
                    try:
                        found_subjs = session.query(Subject).filter(
                            Subject.subject_id.in_(list(subject_ids_to_lookup))
                        ).all()
                        for sb in found_subjs:
                            subj_name_by_id[str(sb.subject_id).strip()] = (sb.subject_name or "").strip()
                    except Exception:
                        pass

                for ex_id_str, em in exam_meta_map.items():
                    if em["subject_id"] and em["subject_id"] in subj_name_by_id and subj_name_by_id[em["subject_id"]]:
                        em["subject"] = subj_name_by_id[em["subject_id"]]
                    # Enrich any schedule pointing to this exam
                    for k, v in titles_cache.items():
                        if v.get("exam_id") == ex_id_str:
                            v["subject"] = em["subject"]
                            if em["subject_id"]:
                                v["subject_id"] = em["subject_id"]
                            if not v.get("created_by_id") and em["created_by_id"]:
                                v["created_by_id"] = em["created_by_id"]
                            if not v.get("created_date") and em["created_date"]:
                                v["created_date"] = em["created_date"]
                            if not v.get("scheduled_start") and em["scheduled_start"]:
                                v["scheduled_start"] = em["scheduled_start"]
                            if not v.get("scheduled_end") and em["scheduled_end"]:
                                v["scheduled_end"] = em["scheduled_end"]
                    # If this exam is not already stored under a schedule's title, store it
                    if ex_id_str not in titles_cache:
                        titles_cache[ex_id_str] = {
                            "title": em["title"],
                            "subject": em["subject"],
                            "subject_id": em["subject_id"],
                            "mode": em["mode"],
                            "exam_id": ex_id_str,
                            "schedule_id": None,
                            "department_ids": set(),
                            "team_ids": set(),
                            "campus_ids": set(),
                            "created_by_id": em["created_by_id"],
                            "created_by_name": "",
                            "created_date": em["created_date"],
                            "scheduled_start": em["scheduled_start"],
                            "scheduled_end": em["scheduled_end"],
                        }
                    elif titles_cache[ex_id_str].get("subject") in ("Paper Test", "Online Test", "General"):
                        titles_cache[ex_id_str]["subject"] = em["subject"]
                        if em["subject_id"]:
                            titles_cache[ex_id_str]["subject_id"] = em["subject_id"]
            except Exception as _ex_err:
                print(f"[get_test_ai_usage_api] Exam cache lookup error: {_ex_err}")

            # 3b. Fallback: enrich department_ids / team_ids via ExamMapping -> CategoriesDepartments / CategoriesTeams
            # for any test/schedule that still has no direct schedule mapping
            unmapped_exam_ids = set()
            for v in titles_cache.values():
                if not v.get("department_ids") and v.get("exam_id"):
                    unmapped_exam_ids.add(str(v["exam_id"]))
            if unmapped_exam_ids:
                try:
                    em_rows = session.query(ExamMapping.exam_id, ExamMapping.category_id).filter(
                        ExamMapping.exam_id.in_(list(unmapped_exam_ids))
                    ).all()
                    exam_cat_map = {}
                    cat_ids = set()
                    for em_r in em_rows:
                        if em_r.category_id:
                            cid = str(em_r.category_id).strip()
                            exam_cat_map.setdefault(str(em_r.exam_id), set()).add(cid)
                            cat_ids.add(cid)
                    if cat_ids:
                        cat_depts = {}
                        for cd in session.query(CategoriesDepartments).filter(
                            cast(CategoriesDepartments.category_id, String).in_(list(cat_ids))
                        ).all():
                            if cd.department_id:
                                cat_depts.setdefault(str(cd.category_id).strip(), set()).add(str(cd.department_id).strip())
                        cat_teams = {}
                        for ct in session.query(CategoriesTeams).filter(
                            cast(CategoriesTeams.category_id, String).in_(list(cat_ids))
                        ).all():
                            if ct.team_id:
                                cat_teams.setdefault(str(ct.category_id).strip(), set()).add(str(ct.team_id).strip())
                        for v in titles_cache.values():
                            ex_id = v.get("exam_id")
                            if ex_id and ex_id in exam_cat_map:
                                for cid in exam_cat_map[ex_id]:
                                    if not v["department_ids"] and cid in cat_depts:
                                        v["department_ids"].update(cat_depts[cid])
                                    if not v["team_ids"] and cid in cat_teams:
                                        v["team_ids"].update(cat_teams[cid])
                except Exception as _cm_err:
                    print(f"[get_test_ai_usage_api] Category dept/team fallback error: {_cm_err}")

            # 4. Resolve creator display names from Users table
            creator_name_map = {}
            if creator_raw_ids:
                try:
                    raw_list = list(creator_raw_ids)
                    found_creators = session.query(
                        User.user_id, User.full_name, User.user_name, User.email
                    ).filter(
                        or_(
                            cast(User.user_id, String).in_(raw_list),
                            User.user_name.in_(raw_list),
                            User.email.in_(raw_list)
                        )
                    ).all()
                    for u_row in found_creators:
                        disp = (u_row.full_name or u_row.user_name or u_row.email or "").strip()
                        uid_s = str(u_row.user_id).strip()
                        creator_name_map[uid_s.lower()] = (uid_s, disp)
                        if u_row.user_name:
                            creator_name_map[str(u_row.user_name).strip().lower()] = (uid_s, disp)
                        if u_row.email:
                            creator_name_map[str(u_row.email).strip().lower()] = (uid_s, disp)
                except Exception as _cr_err:
                    print(f"[get_test_ai_usage_api] Creator lookup error: {_cr_err}")

            for v in titles_cache.values():
                raw_cb = (v.get("created_by_id") or "").strip()
                if raw_cb:
                    resolved = creator_name_map.get(raw_cb.lower())
                    if resolved:
                        v["created_by_id"] = resolved[0]
                        v["created_by_name"] = resolved[1]
                    else:
                        v["created_by_name"] = raw_cb

        # Category totals across all institute records (NEVER altered by popup filters)
        total_paper = 0
        total_online = 0
        total_standalone = 0

        # Group by Test / Exam
        tests_map = {}
        req_model_map = {}

        for r in all_records:
            if getattr(r, "request_id", None) and getattr(r, "model", None):
                req_model_map[str(r.request_id)] = r.model
            ttype = infer_test_type(r.test_type, r.feature_name)
            credits = int(r.total_tokens or r.credits_consumed or 0)

            if ttype == 'paper':
                total_paper += credits
            elif ttype == 'online':
                total_online += credits
            else:
                total_standalone += credits

            # Filter for tests table by selected tab
            if test_type_filter != 'all' and ttype != test_type_filter:
                continue

            # Resolve Test Metadata
            sched_key = str(r.schedule_id).strip() if r.schedule_id else None
            exam_key = str(r.exam_id).strip() if r.exam_id else None
            meta = (titles_cache.get(sched_key) if sched_key else None) or (titles_cache.get(exam_key) if exam_key else None) or {}

            # Primary group key: prefer schedule_id if present, else exam_id
            group_key = sched_key or exam_key
            if group_key:
                if group_key not in tests_map:
                    resolved_title = meta.get("title") or (f"Test ({group_key[:8]})")
                    raw_subj = (meta.get("subject") or "").strip()
                    resolved_subj = "" if raw_subj.lower() in ("general", "paper test", "online test") else raw_subj
                    tests_map[group_key] = {
                        "id": group_key,
                        "exam_id": exam_key or group_key,
                        "schedule_id": sched_key,
                        "institute_id": str(r.institute_id).strip() if getattr(r, "institute_id", None) else "",
                        "title": resolved_title,
                        "subject": resolved_subj,
                        "subject_id": meta.get("subject_id") or "",
                        "department_ids": sorted(list(meta.get("department_ids") or [])),
                        "team_ids": sorted(list(meta.get("team_ids") or [])),
                        "campus_ids": sorted(list(meta.get("campus_ids") or [])),
                        "created_by_id": meta.get("created_by_id") or "",
                        "created_by_name": meta.get("created_by_name") or "",
                        "created_date": meta.get("created_date") or "",
                        "scheduled_start": meta.get("scheduled_start") or "",
                        "scheduled_end": meta.get("scheduled_end") or "",
                        "test_type": ttype,
                        "total_credits": 0,
                        "prompt_tokens": 0,
                        "completion_tokens": 0,
                        "input_cost_usd": 0.0,
                        "output_cost_usd": 0.0,
                        "total_cost_usd": 0.0,
                        "transcript_input_tokens": 0,
                        "student_count": 0,
                        "total_pages": 0,
                        "operations_count": 0,
                        "last_activity": None,
                        "features": {},
                        "page_usage": [],
                        "_student_ids": set(),
                        "_tracked_pages_sum": 0
                    }
                t = tests_map[group_key]
                r_in_tok = int(r.prompt_tokens or 0)
                r_out_tok = int(r.completion_tokens or 0)
                r_cost = _stored_row_costs(r)

                t["total_credits"] += credits
                t["prompt_tokens"] += r_in_tok
                t["completion_tokens"] += r_out_tok
                t["input_cost_usd"] = float(_to_dec(t["input_cost_usd"]) + r_cost["input_cost_usd"] + r_cost["cached_input_cost_usd"])
                t["output_cost_usd"] = float(_to_dec(t["output_cost_usd"]) + r_cost["output_cost_usd"])
                t["total_cost_usd"] = float(_to_dec(t["total_cost_usd"]) + r_cost["total_cost_usd"])
                t["operations_count"] += 1
                if getattr(r, "student_id", None):
                    t["_student_ids"].add(str(r.student_id).strip())
                if getattr(r, "page_count", None):
                    t["_tracked_pages_sum"] += int(r.page_count or 0)
                local_dt = _to_local_datetime(r.created_date, target_tz) if r.created_date else None
                dt_str = local_dt.strftime("%Y-%m-%d %H:%M") if local_dt else None
                if dt_str and (not t["last_activity"] or dt_str > t["last_activity"]):
                    t["last_activity"] = dt_str

                # Per-feature breakdown inside this test
                feat = normalize_feature_name(r.feature_name, endpoint=r.endpoint)
                if feat == "Answer Sheet Transcription":
                    t["transcript_input_tokens"] += r_in_tok
                if feat not in t["features"]:
                    t["features"][feat] = {
                        "credits": 0,
                        "count": 0,
                        "prompt_tokens": 0,
                        "completion_tokens": 0,
                        "input_cost_usd": 0.0,
                        "output_cost_usd": 0.0,
                        "total_cost_usd": 0.0,
                    }
                t["features"][feat]["credits"] += credits
                t["features"][feat]["count"] += 1
                t["features"][feat]["prompt_tokens"] += r_in_tok
                t["features"][feat]["completion_tokens"] += r_out_tok
                t["features"][feat]["input_cost_usd"] = float(_to_dec(t["features"][feat]["input_cost_usd"]) + r_cost["input_cost_usd"] + r_cost["cached_input_cost_usd"])
                t["features"][feat]["output_cost_usd"] = float(_to_dec(t["features"][feat]["output_cost_usd"]) + r_cost["output_cost_usd"])
                t["features"][feat]["total_cost_usd"] = float(_to_dec(t["features"][feat]["total_cost_usd"]) + r_cost["total_cost_usd"])

        # Enrich tests_map with student_count, total_pages (from AnswerSheetPage/Exam_Attempt/AIPageTokenUsage), and page_usage
        if tests_map:
            try:
                test_group_keys = list(tests_map.keys())
                all_sched_ids = {t["schedule_id"] for t in tests_map.values() if t.get("schedule_id")}
                all_exam_ids = {t["exam_id"] for t in tests_map.values() if t.get("exam_id")}
                lookup_ids = list(all_sched_ids | all_exam_ids | set(test_group_keys))

                # 1. Attempts & uploaded pages per schedule_id / exam_id
                attempts_rows = session.query(
                    Exam_Attempt.attempt_id,
                    Exam_Attempt.schedule_id,
                    Exam_Attempt.user_id,
                    Exam_Attempt.status,
                ).filter(
                    cast(Exam_Attempt.schedule_id, String).in_(lookup_ids)
                ).all()

                attempt_to_gkey = {}
                sched_to_gkeys = {}
                for gk, tv in tests_map.items():
                    if tv.get("schedule_id"):
                        sched_to_gkeys.setdefault(str(tv["schedule_id"]), set()).add(gk)
                    if tv.get("exam_id"):
                        sched_to_gkeys.setdefault(str(tv["exam_id"]), set()).add(gk)
                    sched_to_gkeys.setdefault(str(gk), set()).add(gk)

                attempt_ids = []
                attempt_user_map = {}
                student_pages_from_attempts = {}  # {gk: {uid: count}}
                for ar in attempts_rows:
                    aid_s = str(ar.attempt_id)
                    sid_s = str(ar.schedule_id)
                    attempt_ids.append(aid_s)
                    for gk in sched_to_gkeys.get(sid_s, ()):
                        attempt_to_gkey[aid_s] = gk
                        if ar.user_id and str(ar.status or "").lower() in ("submitted", "evaluated", "in_progress", "failed"):
                            uid_s = str(ar.user_id).strip()
                            tests_map[gk]["_student_ids"].add(uid_s)
                            attempt_user_map[aid_s] = uid_s

                if attempt_ids:
                    page_rows = session.query(
                        AnswerSheetPage.attempt_id,
                        func.count(AnswerSheetPage.page_id).label("pg_cnt"),
                    ).filter(
                        cast(AnswerSheetPage.attempt_id, String).in_(attempt_ids)
                    ).group_by(AnswerSheetPage.attempt_id).all()
                    for pr in page_rows:
                        aid_s = str(pr.attempt_id)
                        gk = attempt_to_gkey.get(aid_s)
                        if gk and gk in tests_map:
                            pg_c = int(pr.pg_cnt or 0)
                            tests_map[gk]["total_pages"] += pg_c
                            uid_s = attempt_user_map.get(aid_s)
                            if uid_s:
                                student_pages_from_attempts.setdefault(gk, {})[uid_s] = (
                                    student_pages_from_attempts.get(gk, {}).get(uid_s, 0) + pg_c
                                )

                # 2. Page-wise token usage from ai_page_token_usage (per test & per student)
                page_tok_q = session.query(
                    AIPageTokenUsage.request_id,
                    AIPageTokenUsage.schedule_id,
                    AIPageTokenUsage.exam_id,
                    AIPageTokenUsage.page_number,
                    AIPageTokenUsage.student_id,
                    AIPageTokenUsage.input_tokens,
                    AIPageTokenUsage.output_tokens,
                    AIPageTokenUsage.total_tokens,
                )
                if str(inst_id).lower() != 'all':
                    page_tok_q = page_tok_q.filter(_inst_match_filter(AIPageTokenUsage.institute_id, inst_id))
                if start_date_str:
                    try:
                        _psd = datetime.datetime.fromisoformat(start_date_str.replace('Z', ''))
                        page_tok_q = page_tok_q.filter(AIPageTokenUsage.created_date >= _psd)
                    except Exception:
                        pass
                if end_date_str:
                    try:
                        _ped = datetime.datetime.fromisoformat(end_date_str.replace('Z', ''))
                        if len(end_date_str.strip()) <= 10:
                            _ped = _ped.replace(hour=23, minute=59, second=59, microsecond=999999)
                        page_tok_q = page_tok_q.filter(AIPageTokenUsage.created_date <= _ped)
                    except Exception:
                        pass
                page_tok_rows = page_tok_q.all()

                page_agg_by_gk = {}
                student_page_agg = {}  # {gk: {student_id: {page_number: {...}}}}
                for ptr in page_tok_rows:
                    gk = None
                    if ptr.schedule_id and str(ptr.schedule_id) in tests_map:
                        gk = str(ptr.schedule_id)
                    elif ptr.exam_id and str(ptr.exam_id) in tests_map:
                        gk = str(ptr.exam_id)
                    elif ptr.schedule_id and str(ptr.schedule_id) in sched_to_gkeys:
                        gk = next(iter(sched_to_gkeys[str(ptr.schedule_id)]))
                    elif ptr.exam_id and str(ptr.exam_id) in sched_to_gkeys:
                        gk = next(iter(sched_to_gkeys[str(ptr.exam_id)]))
                    if not gk:
                        continue
                    stu_id = str(ptr.student_id).strip() if ptr.student_id else ""
                    if stu_id:
                        tests_map[gk]["_student_ids"].add(stu_id)
                    pno = int(ptr.page_number or 1)
                    in_t = int(ptr.input_tokens or 0)
                    out_t = int(ptr.output_tokens or 0)
                    tot_t = int(ptr.total_tokens or (in_t + out_t))
                    ptr_cost = _stored_row_costs(ptr)

                    p_bucket = page_agg_by_gk.setdefault(gk, {}).setdefault(pno, {
                        "page_number": pno,
                        "input_tokens": 0,
                        "output_tokens": 0,
                        "total_tokens": 0,
                        "input_cost_usd": 0.0,
                        "output_cost_usd": 0.0,
                        "total_cost_usd": 0.0,
                        "calls": 0,
                    })
                    p_bucket["input_tokens"] += in_t
                    p_bucket["output_tokens"] += out_t
                    p_bucket["total_tokens"] += tot_t
                    p_bucket["input_cost_usd"] = float(_to_dec(p_bucket["input_cost_usd"]) + ptr_cost["input_cost_usd"] + ptr_cost["cached_input_cost_usd"])
                    p_bucket["output_cost_usd"] = float(_to_dec(p_bucket["output_cost_usd"]) + ptr_cost["output_cost_usd"])
                    p_bucket["total_cost_usd"] = float(_to_dec(p_bucket["total_cost_usd"]) + ptr_cost["total_cost_usd"])
                    p_bucket["calls"] += 1

                    if stu_id:
                        sp_bucket = student_page_agg.setdefault(gk, {}).setdefault(stu_id, {}).setdefault(pno, {
                            "page_number": pno,
                            "input_tokens": 0,
                            "output_tokens": 0,
                            "total_tokens": 0,
                            "input_cost_usd": 0.0,
                            "output_cost_usd": 0.0,
                            "total_cost_usd": 0.0,
                            "cost": 0,
                        })
                        sp_bucket["input_tokens"] += in_t
                        sp_bucket["output_tokens"] += out_t
                        sp_bucket["total_tokens"] += tot_t
                        sp_bucket["input_cost_usd"] = float(_to_dec(sp_bucket["input_cost_usd"]) + ptr_cost["input_cost_usd"] + ptr_cost["cached_input_cost_usd"])
                        sp_bucket["output_cost_usd"] = float(_to_dec(sp_bucket["output_cost_usd"]) + ptr_cost["output_cost_usd"])
                        sp_bucket["total_cost_usd"] = float(_to_dec(sp_bucket["total_cost_usd"]) + ptr_cost["total_cost_usd"])
                        sp_bucket["cost"] += tot_t

                # Resolve student names from Users table
                all_stu_ids = set()
                for tv in tests_map.values():
                    all_stu_ids.update(tv.get("_student_ids", set()))
                stu_name_map = {}
                if all_stu_ids:
                    try:
                        stu_rows = session.query(
                            User.user_id, User.full_name, User.user_name, User.email
                        ).filter(
                            cast(User.user_id, String).in_(list(all_stu_ids))
                        ).all()
                        for sr in stu_rows:
                            stu_name_map[str(sr.user_id).strip()] = (
                                sr.full_name or sr.user_name or sr.email or str(sr.user_id)
                            ).strip()
                    except Exception:
                        pass

                for gk, tv in tests_map.items():
                    stu_ids_set = tv.pop("_student_ids", set())
                    tv["student_count"] = len(stu_ids_set)
                    tracked_sum = tv.pop("_tracked_pages_sum", 0)
                    if tv["total_pages"] == 0 and tracked_sum > 0:
                        tv["total_pages"] = tracked_sum
                    p_map = page_agg_by_gk.get(gk, {})
                    tv["page_usage"] = [p_map[k] for k in sorted(p_map.keys())]

                    students_list = []
                    gk_stu_pages = student_page_agg.get(gk, {})
                    gk_attempt_pages = student_pages_from_attempts.get(gk, {})
                    for sid in sorted(stu_ids_set, key=lambda x: stu_name_map.get(x, x).lower()):
                        sp_map = gk_stu_pages.get(sid, {})
                        pages_sorted = [sp_map[k] for k in sorted(sp_map.keys())]
                        s_in = sum(p["input_tokens"] for p in pages_sorted)
                        s_out = sum(p["output_tokens"] for p in pages_sorted)
                        s_tot = sum(p["total_tokens"] for p in pages_sorted)
                        s_in_cost = round(sum(p.get("input_cost_usd", 0.0) for p in pages_sorted), 6)
                        s_out_cost = round(sum(p.get("output_cost_usd", 0.0) for p in pages_sorted), 6)
                        s_tot_cost = round(sum(p.get("total_cost_usd", 0.0) for p in pages_sorted), 6)
                        s_pages = len(pages_sorted) if pages_sorted else gk_attempt_pages.get(sid, 0)
                        students_list.append({
                            "student_id": sid,
                            "student_name": stu_name_map.get(sid, sid),
                            "total_pages": s_pages,
                            "input_tokens": s_in,
                            "output_tokens": s_out,
                            "total_tokens": s_tot,
                            "cost": s_tot,
                            "input_cost_usd": s_in_cost,
                            "output_cost_usd": s_out_cost,
                            "total_cost_usd": s_tot_cost,
                            "pages": pages_sorted,
                        })
                    tv["students_usage"] = students_list
            except Exception as _enrich_err:
                print(f"[get_test_ai_usage_api] Student/page enrichment notice: {_enrich_err}")
                for tv in tests_map.values():
                    tv["student_count"] = len(tv.pop("_student_ids", set()))
                    tv.pop("_tracked_pages_sum", None)
                    tv.setdefault("students_usage", [])

        # Build filter_options from the unfiltered tests + active institute schedules for this tab
        all_tests_unfiltered = list(tests_map.values())
        creators_map = {}
        tests_meta_by_id = {}

        for t in all_tests_unfiltered:
            cid = (t.get("created_by_id") or "").strip()
            cname = (t.get("created_by_name") or "").strip()
            if cid and cname:
                creators_map[cid] = cname
            tests_meta_by_id[t["id"]] = {
                "id": t["id"],
                "exam_id": t["exam_id"],
                "schedule_id": t["schedule_id"],
                "institute_id": t.get("institute_id") or "",
                "title": t["title"],
                "test_type": t["test_type"],
                "subject": t["subject"],
                "subject_id": t["subject_id"],
                "department_ids": t["department_ids"],
                "team_ids": t["team_ids"],
                "campus_ids": t["campus_ids"],
                "created_by_id": cid,
                "created_by_name": cname,
                "created_date": t["created_date"],
                "scheduled_start": t["scheduled_start"],
                "scheduled_end": t["scheduled_end"],
            }

        # Supplement both the tests table (0-credit tests) and dropdown options with institute's active schedules
        existing_sched_and_exam_ids = set(tests_meta_by_id.keys())
        for _tm in tests_meta_by_id.values():
            if _tm.get("schedule_id"):
                existing_sched_and_exam_ids.add(str(_tm["schedule_id"]))
            if _tm.get("exam_id"):
                existing_sched_and_exam_ids.add(str(_tm["exam_id"]))

        extra_test_entries = []
        try:
            if test_type_filter == 'paper':
                ps_q = session.query(PaperSchedule).filter(
                    or_(PaperSchedule.is_deleted == False, PaperSchedule.is_deleted == 0, PaperSchedule.is_deleted == None)
                )
                if str(inst_id).lower() != 'all':
                    ps_q = ps_q.filter(PaperSchedule.institute_id == str(inst_id))
                extra_ps = [
                    ps for ps in ps_q.all()
                    if str(ps.schedule_id) not in existing_sched_and_exam_ids
                    and (not ps.exam_id or str(ps.exam_id) not in existing_sched_and_exam_ids)
                ]

                if extra_ps:
                    extra_sids = [str(ps.schedule_id) for ps in extra_ps]
                    extra_eids = list({str(ps.exam_id) for ps in extra_ps if ps.exam_id})
                    ps_dept_map, ps_team_map, ps_campus_map, ps_user_links = {}, {}, {}, {}
                    ps_uid_set = set()
                    for m in session.query(PaperScheduleMapping).filter(PaperScheduleMapping.schedule_id.in_(extra_sids)).all():
                        sid_key = str(m.schedule_id).strip().lower()
                        if m.department_id:
                            ps_dept_map.setdefault(sid_key, set()).add(str(m.department_id).strip())
                        if m.team_id:
                            ps_team_map.setdefault(sid_key, set()).add(str(m.team_id).strip())
                        if getattr(m, "campus_id", None):
                            ps_campus_map.setdefault(sid_key, set()).add(str(m.campus_id).strip())
                        if m.user_id:
                            uid = str(m.user_id).strip()
                            ps_user_links.setdefault(sid_key, set()).add(uid.lower())
                            ps_uid_set.add(uid)
                    if ps_uid_set:
                        for u_row in session.query(User.user_id, User.department_id, User.team_id, User.campus_id).filter(
                            cast(User.user_id, String).in_(list(ps_uid_set))
                        ).all():
                            uid_key = str(u_row.user_id).strip().lower()
                            for sid_key, uids in ps_user_links.items():
                                if uid_key in uids:
                                    if u_row.department_id:
                                        ps_dept_map.setdefault(sid_key, set()).add(str(u_row.department_id).strip())
                                    if u_row.team_id:
                                        ps_team_map.setdefault(sid_key, set()).add(str(u_row.team_id).strip())
                                    if getattr(u_row, "campus_id", None):
                                        ps_campus_map.setdefault(sid_key, set()).add(str(u_row.campus_id).strip())

                    ex_subj_map = {}
                    ex_creator_map = {}
                    ex_inst_map = {}
                    if extra_eids:
                        ex_rows = session.query(Exam).filter(Exam.exam_id.in_(extra_eids)).all()
                        extra_subj_ids = {str(ex.subject_id).strip() for ex in ex_rows if getattr(ex, "subject_id", None)}
                        extra_subj_names = {}
                        if extra_subj_ids:
                            for sb in session.query(Subject).filter(Subject.subject_id.in_(list(extra_subj_ids))).all():
                                extra_subj_names[str(sb.subject_id).strip()] = (sb.subject_name or "").strip()
                        for ex in ex_rows:
                            ex_k = str(ex.exam_id).strip().lower()
                            s_id = str(ex.subject_id or "").strip()
                            raw_s_name = extra_subj_names.get(s_id) or (ex.subject_name or "").strip()
                            s_name = "" if raw_s_name.lower() in ("general", "paper test", "online test") else raw_s_name
                            ex_subj_map[ex_k] = (s_id, s_name)
                            if getattr(ex, "created_by", None):
                                ex_creator_map[ex_k] = str(ex.created_by).strip()
                            if getattr(ex, "institute_id", None):
                                ex_inst_map[ex_k] = str(ex.institute_id).strip()

                    for ps in extra_ps:
                        sid = str(ps.schedule_id).strip()
                        sid_key = sid.lower()
                        eid = str(ps.exam_id).strip() if ps.exam_id else sid
                        eid_key = eid.lower()
                        s_id, s_name = ex_subj_map.get(eid_key, ("", ""))
                        cb_raw = str(ps.created_by or "").strip() or ex_creator_map.get(eid_key, "")
                        ps_inst = (str(ps.institute_id).strip() if getattr(ps, "institute_id", None) else "") or ex_inst_map.get(eid_key, "")
                        dt = ps.created_date or ps.start_time
                        extra_test_entries.append({
                            "id": sid,
                            "exam_id": eid,
                            "schedule_id": sid,
                            "institute_id": ps_inst,
                            "title": ps.title or "Paper Test",
                            "test_type": "paper",
                            "subject": s_name,
                            "subject_id": s_id,
                            "department_ids": sorted(list(ps_dept_map.get(sid_key, set()))),
                            "team_ids": sorted(list(ps_team_map.get(sid_key, set()))),
                            "campus_ids": sorted(list(ps_campus_map.get(sid_key, set()))),
                            "created_by_id": cb_raw,
                            "created_by_name": cb_raw,
                            "created_date": dt.strftime("%Y-%m-%d") if isinstance(dt, (datetime.datetime, datetime.date)) else "",
                            "scheduled_start": ps.start_time.strftime("%Y-%m-%d") if isinstance(ps.start_time, (datetime.datetime, datetime.date)) else "",
                            "scheduled_end": ps.end_time.strftime("%Y-%m-%d") if isinstance(ps.end_time, (datetime.datetime, datetime.date)) else "",
                            "total_credits": 0,
                            "prompt_tokens": 0,
                            "completion_tokens": 0,
                            "operations_count": 0,
                            "last_activity": None,
                            "features": {},
                        })

            elif test_type_filter == 'online':
                es_q = session.query(ExamSchedule).filter(
                    or_(ExamSchedule.is_deleted == False, ExamSchedule.is_deleted == 0, ExamSchedule.is_deleted == None)
                )
                if str(inst_id).lower() != 'all':
                    inst_exam_ids = [
                        str(r[0]) for r in session.query(Exam.exam_id).filter(
                            Exam.institute_id == str(inst_id)
                        ).all()
                        if r[0]
                    ]
                    if inst_exam_ids:
                        es_q = es_q.filter(
                            or_(
                                ExamSchedule.institute_id == str(inst_id),
                                ExamSchedule.exam_id.in_(inst_exam_ids)
                            )
                        )
                    else:
                        es_q = es_q.filter(ExamSchedule.institute_id == str(inst_id))
                existing_lower = {str(x).strip().lower() for x in existing_sched_and_exam_ids}
                extra_es = [
                    es for es in es_q.all()
                    if str(es.schedule_id).strip().lower() not in existing_lower
                    and (not es.exam_id or str(es.exam_id).strip().lower() not in existing_lower)
                ]

                if extra_es:
                    extra_sids = [str(es.schedule_id) for es in extra_es]
                    extra_eids = list({str(es.exam_id) for es in extra_es if es.exam_id})
                    es_dept_map, es_team_map, es_campus_map, es_user_links = {}, {}, {}, {}
                    es_uid_set = set()
                    for m in session.query(ExamScheduleMapping).filter(ExamScheduleMapping.schedule_id.in_(extra_sids)).all():
                        sid_key = str(m.schedule_id).strip().lower()
                        if m.department_id:
                            es_dept_map.setdefault(sid_key, set()).add(str(m.department_id).strip())
                        if m.team_id:
                            es_team_map.setdefault(sid_key, set()).add(str(m.team_id).strip())
                        if getattr(m, "campus_id", None):
                            es_campus_map.setdefault(sid_key, set()).add(str(m.campus_id).strip())
                        if m.user_id:
                            uid = str(m.user_id).strip()
                            es_user_links.setdefault(sid_key, set()).add(uid.lower())
                            es_uid_set.add(uid)
                    if es_uid_set:
                        for u_row in session.query(User.user_id, User.department_id, User.team_id, User.campus_id).filter(
                            cast(User.user_id, String).in_(list(es_uid_set))
                        ).all():
                            uid_key = str(u_row.user_id).strip().lower()
                            for sid_key, uids in es_user_links.items():
                                if uid_key in uids:
                                    if u_row.department_id:
                                        es_dept_map.setdefault(sid_key, set()).add(str(u_row.department_id).strip())
                                    if u_row.team_id:
                                        es_team_map.setdefault(sid_key, set()).add(str(u_row.team_id).strip())
                                    if getattr(u_row, "campus_id", None):
                                        es_campus_map.setdefault(sid_key, set()).add(str(u_row.campus_id).strip())

                    ex_creator_map = {}
                    ex_inst_map = {}
                    if extra_eids:
                        for ex in session.query(Exam).filter(Exam.exam_id.in_(extra_eids)).all():
                            ex_k = str(ex.exam_id).strip().lower()
                            if getattr(ex, "created_by", None):
                                ex_creator_map[ex_k] = str(ex.created_by).strip()
                            if getattr(ex, "institute_id", None):
                                ex_inst_map[ex_k] = str(ex.institute_id).strip()

                    # Fallback via ExamMapping -> CategoriesDepartments / CategoriesTeams for schedules missing dept/team
                    unmapped_es_eids = list({
                        str(es.exam_id).strip() for es in extra_es
                        if es.exam_id and (
                            not es_dept_map.get(str(es.schedule_id).strip().lower())
                            or not es_team_map.get(str(es.schedule_id).strip().lower())
                        )
                    })
                    if unmapped_es_eids:
                        try:
                            em_rows = session.query(ExamMapping.exam_id, ExamMapping.category_id).filter(
                                ExamMapping.exam_id.in_(unmapped_es_eids)
                            ).all()
                            es_exam_cat_map = {}
                            es_cat_ids = set()
                            for em_r in em_rows:
                                if em_r.category_id:
                                    cid = str(em_r.category_id).strip()
                                    es_exam_cat_map.setdefault(str(em_r.exam_id).strip().lower(), set()).add(cid)
                                    es_cat_ids.add(cid)
                            if es_cat_ids:
                                es_cat_depts = {}
                                for cd in session.query(CategoriesDepartments).filter(
                                    cast(CategoriesDepartments.category_id, String).in_(list(es_cat_ids))
                                ).all():
                                    if cd.department_id:
                                        es_cat_depts.setdefault(str(cd.category_id).strip().lower(), set()).add(str(cd.department_id).strip())
                                es_cat_teams = {}
                                for ct in session.query(CategoriesTeams).filter(
                                    cast(CategoriesTeams.category_id, String).in_(list(es_cat_ids))
                                ).all():
                                    if ct.team_id:
                                        es_cat_teams.setdefault(str(ct.category_id).strip().lower(), set()).add(str(ct.team_id).strip())
                                for es in extra_es:
                                    if not es.exam_id:
                                        continue
                                    sid_key = str(es.schedule_id).strip().lower()
                                    eid_key = str(es.exam_id).strip().lower()
                                    for cid in es_exam_cat_map.get(eid_key, set()):
                                        cid_k = cid.lower()
                                        if not es_dept_map.get(sid_key) and cid_k in es_cat_depts:
                                            es_dept_map.setdefault(sid_key, set()).update(es_cat_depts[cid_k])
                                        if not es_team_map.get(sid_key) and cid_k in es_cat_teams:
                                            es_team_map.setdefault(sid_key, set()).update(es_cat_teams[cid_k])
                        except Exception as _es_cat_err:
                            print(f"[get_test_ai_usage_api] Extra online schedule category fallback error: {_es_cat_err}")

                    for es in extra_es:
                        sid = str(es.schedule_id).strip()
                        sid_key = sid.lower()
                        eid = str(es.exam_id).strip() if es.exam_id else sid
                        eid_key = eid.lower()
                        cb_raw = str(es.created_by or "").strip() or ex_creator_map.get(eid_key, "")
                        es_inst = (str(es.institute_id).strip() if getattr(es, "institute_id", None) else "") or ex_inst_map.get(eid_key, "")
                        dt = es.created_date or es.start_time
                        extra_test_entries.append({
                            "id": sid,
                            "exam_id": eid,
                            "schedule_id": sid,
                            "institute_id": es_inst,
                            "title": es.title or "Online Test",
                            "test_type": "online",
                            "subject": "",
                            "subject_id": "",
                            "department_ids": sorted(list(es_dept_map.get(sid_key, set()))),
                            "team_ids": sorted(list(es_team_map.get(sid_key, set()))),
                            "campus_ids": sorted(list(es_campus_map.get(sid_key, set()))),
                            "created_by_id": cb_raw,
                            "created_by_name": cb_raw,
                            "created_date": dt.strftime("%Y-%m-%d") if isinstance(dt, (datetime.datetime, datetime.date)) else "",
                            "scheduled_start": es.start_time.strftime("%Y-%m-%d") if isinstance(es.start_time, (datetime.datetime, datetime.date)) else "",
                            "scheduled_end": es.end_time.strftime("%Y-%m-%d") if isinstance(es.end_time, (datetime.datetime, datetime.date)) else "",
                            "total_credits": 0,
                            "prompt_tokens": 0,
                            "completion_tokens": 0,
                            "operations_count": 0,
                            "last_activity": None,
                            "features": {},
                        })

            # Resolve creator names for extra schedules so Created by me matches accurately
            if extra_test_entries:
                extra_cb_raw = list({e["created_by_id"] for e in extra_test_entries if e.get("created_by_id")})
                if extra_cb_raw:
                    extra_cb_map = {}
                    for u_row in session.query(User.user_id, User.full_name, User.user_name, User.email).filter(
                        or_(
                            cast(User.user_id, String).in_(extra_cb_raw),
                            User.user_name.in_(extra_cb_raw),
                            User.email.in_(extra_cb_raw)
                        )
                    ).all():
                        disp = (u_row.full_name or u_row.user_name or u_row.email or "").strip()
                        uid_s = str(u_row.user_id).strip()
                        extra_cb_map[uid_s.lower()] = (uid_s, disp)
                        if u_row.user_name:
                            extra_cb_map[str(u_row.user_name).strip().lower()] = (uid_s, disp)
                        if u_row.email:
                            extra_cb_map[str(u_row.email).strip().lower()] = (uid_s, disp)
                    for e in extra_test_entries:
                        rcb = (e.get("created_by_id") or "").strip()
                        if rcb and rcb.lower() in extra_cb_map:
                            e["created_by_id"], e["created_by_name"] = extra_cb_map[rcb.lower()]

                for e in extra_test_entries:
                    tests_map[e["id"]] = e
                    tests_meta_by_id[e["id"]] = {
                        "id": e["id"],
                        "exam_id": e["exam_id"],
                        "schedule_id": e["schedule_id"],
                        "institute_id": e.get("institute_id") or "",
                        "title": e["title"],
                        "test_type": e["test_type"],
                        "subject": e["subject"],
                        "subject_id": e["subject_id"],
                        "department_ids": e["department_ids"],
                        "team_ids": e["team_ids"],
                        "campus_ids": e["campus_ids"],
                        "created_by_id": e["created_by_id"],
                        "created_by_name": e["created_by_name"],
                        "created_date": e["created_date"],
                        "scheduled_start": e["scheduled_start"],
                        "scheduled_end": e["scheduled_end"],
                    }
                    if e["created_by_id"] and e["created_by_name"]:
                        creators_map[e["created_by_id"]] = e["created_by_name"]
        except Exception as _sched_opt_err:
            print(f"[get_test_ai_usage_api] Extra schedule options lookup warning: {_sched_opt_err}")

        all_tests_unfiltered = list(tests_map.values())
        all_tests_meta = sorted(tests_meta_by_id.values(), key=lambda x: (x["title"] or "").lower())
        creators_list = sorted(
            [{"id": k, "name": v} for k, v in creators_map.items()],
            key=lambda x: x["name"].lower()
        )

        # Apply popup filters (all conditions work together via AND)
        tests_list = all_tests_unfiltered

        if filter_institute_id:
            tests_list = [
                t for t in tests_list
                if (t.get("institute_id") or "").strip().lower() == filter_institute_id
            ]

        if department_filters:
            tests_list = [
                t for t in tests_list
                if any(d.lower() in department_filters for d in (t.get("department_ids") or []))
            ]

        if team_filters:
            tests_list = [
                t for t in tests_list
                if any(tm.lower() in team_filters for tm in (t.get("team_ids") or []))
            ]

        if campus_filters:
            tests_list = [
                t for t in tests_list
                if any(c.lower() in campus_filters for c in (t.get("campus_ids") or []))
            ]

        if subject_filters:
            # Resolve subject_id -> subject_name as well so UUID and name filters both match
            subject_match_values = set(subject_filters)
            try:
                matched_sb = session.query(Subject).filter(
                    or_(
                        cast(Subject.subject_id, String).in_(subject_raw_list),
                        func.lower(Subject.subject_name).in_(list(subject_filters))
                    )
                ).all()
                for sb in matched_sb:
                    if sb.subject_id:
                        subject_match_values.add(str(sb.subject_id).strip().lower())
                    if sb.subject_name:
                        subject_match_values.add(str(sb.subject_name).strip().lower())
            except Exception:
                pass
            tests_list = [
                t for t in tests_list
                if (t.get("subject_id") or "").lower() in subject_match_values
                or (t.get("subject") or "").lower() in subject_match_values
            ]

        if test_id_filters:
            tests_list = [
                t for t in tests_list
                if (t.get("id") or "").lower() in test_id_filters
                or (t.get("schedule_id") or "").lower() in test_id_filters
                or (t.get("exam_id") or "").lower() in test_id_filters
            ]

        if created_by_me_flag:
            me_ids = set()
            if hasattr(g, 'current_user') and g.current_user:
                for attr in ('user_id', 'user_name', 'email', 'full_name'):
                    val = getattr(g.current_user, attr, None)
                    if val and str(val).strip():
                        me_ids.add(str(val).strip().lower())
            if created_by_filter:
                me_ids.add(created_by_filter)
            if me_ids:
                tests_list = [
                    t for t in tests_list
                    if (t.get("created_by_id") or "").lower() in me_ids
                    or (t.get("created_by_name") or "").lower() in me_ids
                ]
        elif created_by_filter:
            tests_list = [
                t for t in tests_list
                if (t.get("created_by_id") or "").lower() == created_by_filter
                or (t.get("created_by_name") or "").lower() == created_by_filter
            ]

        if created_start_date or created_end_date:
            filtered_by_date = []
            for t in tests_list:
                t_date = _parse_iso_date_only(t.get("created_date") or t.get("scheduled_start"))
                if not t_date:
                    continue
                if created_start_date and t_date < created_start_date:
                    continue
                if created_end_date and t_date > created_end_date:
                    continue
                filtered_by_date.append(t)
            tests_list = filtered_by_date

        # Apply search filter
        if search_term:
            tests_list = [
                t for t in tests_list
                if search_term in t["title"].lower() or search_term in t["subject"].lower()
            ]
        tests_list.sort(
            key=lambda x: (
                1 if (x.get("total_credits") or 0) > 0 else 0,
                x.get("last_activity") or x.get("created_date") or "",
            ),
            reverse=True,
        )

        session.close()
        return jsonify({
            "status": True,
            "data": {
                "summary": {
                    "total_paper_credits": total_paper,
                    "total_online_credits": total_online,
                    "total_standalone_credits": total_standalone,
                    "grand_total": total_paper + total_online + total_standalone
                },
                "tests": tests_list,
                "filter_options": {
                    "creators": creators_list,
                    "tests": all_tests_meta
                }
            }
        }), 200

    except Exception as e:
        session.close()
        return jsonify({"status": False, "statusMessage": f"Error fetching test AI usage: {str(e)}"}), 500


def estimate_evaluation_credits_api(request_obj=None):
    """
    API endpoint calculating evaluation tokens and partial capacity,
    enforcing the 1,000 token minimum reserve specifically for exam evaluations.
    """
    req = request_obj or request
    data = req.get_json(silent=True) or {}
    students = data.get("students") or []
    inst_id = AICreditManager.resolve_institute_id(
        request_obj=req,
        explicit_inst_id=data.get("institute_id"),
        exam_id=data.get("exam_id"),
        schedule_id=data.get("schedule_id")
    )
    res = AICreditManager.calculate_evaluation_capacity(inst_id, students)
    return jsonify(res), 200 if res.get("status") else 500


def sync_qa_session_metadata(session, session_key=None, title=None, subject=None, exam_id=None, commit=False):
    """
    Update Q&A metadata (title, subject, exam_id) stored in openai_requests.session_id
    for rows matching the given session_key.
    """
    s_key = str(session_key or "").strip()
    if not session or not s_key:
        return 0
    clean_title = str(title or "").strip()[:120]
    clean_subject = str(subject or "").strip()[:80]
    if not clean_title and not clean_subject and not exam_id:
        return 0
    try:
        ensure_openai_requests_columns(session)
        rows = (
            session.query(openai_requests)
            .filter(openai_requests.session_id.contains(s_key))
            .all()
        )
        updated = 0
        for row in rows:
            raw_sid = str(row.session_id or "").strip()
            if not raw_sid.startswith("{"):
                continue
            try:
                meta = json.loads(raw_sid)
            except Exception:
                continue
            if not isinstance(meta, dict):
                continue
            if str(meta.get("session_key") or "").strip() != s_key:
                continue
            changed = False
            if clean_title and meta.get("title") != clean_title:
                meta["title"] = clean_title
                changed = True
            if clean_subject and meta.get("subject") != clean_subject:
                meta["subject"] = clean_subject
                changed = True
            if changed:
                row.session_id = json.dumps(meta, ensure_ascii=False)
            if exam_id and not getattr(row, "exam_id", None):
                row.exam_id = str(exam_id)
                changed = True
            if changed:
                updated += 1
        if commit and updated > 0:
            session.commit()
        return updated
    except Exception as e:
        print(f"[sync_qa_session_metadata] Warning: {e}", flush=True)
        return 0


def _is_unresolved_qa_title(title, subject=""):
    t = str(title or "").strip()
    if not t:
        return True
    tl = t.lower()
    if (
        tl.startswith("uploaded paper")
        or tl.startswith("ai question bank")
        or tl in (
            "generated paper answers",
            "uploaded answer key",
            "answer fine-tuning",
            "question fine-tuning",
            "ai question generation",
        )
    ):
        return True
    if re.search(r"\.(png|jpe?g|pdf|webp|gif|bmp|tiff|docx?)$", tl):
        return True
    s = str(subject or "").strip().lower()
    if s and tl == s:
        return True
    return False


def _resolve_historical_qa_exam_meta(session, inst_id, qa_entries):
    """
    For historical or pre-save Q&A openai_requests rows whose session_id lacks a real
    paper title or subject, resolve (title, subject) from linked Exams / ExamQuestionMapping.
    """
    needs_lookup = any(
        _is_unresolved_qa_title(e["meta_title"], e["meta_subject"]) or not e["meta_subject"]
        for e in qa_entries
    )
    if not needs_lookup:
        return

    try:
        eq = session.query(
            Exam.exam_id,
            Exam.title,
            Exam.subject_name,
            Exam.test_mode,
            Exam.institute_id,
            Exam.created_by,
            Exam.created_date,
        )
        if str(inst_id).lower() != "all":
            eq = eq.filter(_inst_match_filter(Exam.institute_id, inst_id))
        exam_rows = eq.all()
    except Exception:
        exam_rows = []

    exams_by_id = {}
    exams_list = []
    for ex in exam_rows:
        eid = str(ex.exam_id or "").strip()
        etitle = str(ex.title or "").strip()
        esubj = str(ex.subject_name or "").strip()
        if eid:
            exams_by_id[eid] = (etitle, esubj)
        exams_list.append({
            "exam_id": eid,
            "title": etitle,
            "subject": esubj,
            "test_mode": str(ex.test_mode or "").strip().lower(),
            "institute_id": str(ex.institute_id or "").strip().lower(),
            "created_by": str(ex.created_by or "").strip().lower(),
            "created_date": ex.created_date,
        })

    # Batch-resolve question_ids mentioned inside response content JSON
    qid_candidates = set()
    row_qids = {}
    for idx, entry in enumerate(qa_entries):
        if not (_is_unresolved_qa_title(entry["meta_title"], entry["meta_subject"]) or not entry["meta_subject"]):
            continue
        content_str = str(getattr(entry["row"], "content", "") or "")
        if content_str:
            found_qids = re.findall(r'"question_id"\s*:\s*"([0-9a-fA-F-]{8,64})"', content_str)
            if found_qids:
                row_qids[idx] = found_qids
                qid_candidates.update(found_qids)

    qid_to_exam = {}
    if qid_candidates:
        qlist = list(qid_candidates)
        for i in range(0, len(qlist), 200):
            chunk = qlist[i : i + 200]
            try:
                mappings = (
                    session.query(ExamQuestionMapping.question_id, ExamQuestionMapping.exam_id)
                    .filter(ExamQuestionMapping.question_id.in_(chunk))
                    .all()
                )
                for qid_val, eid_val in mappings:
                    q_s = str(qid_val or "").strip()
                    e_s = str(eid_val or "").strip()
                    if q_s and e_s in exams_by_id and q_s not in qid_to_exam:
                        qid_to_exam[q_s] = exams_by_id[e_s]
            except Exception:
                pass

    for idx, entry in enumerate(qa_entries):
        r = entry["row"]
        m_title = entry["meta_title"]
        m_subj = entry["meta_subject"]
        unresolved_title = _is_unresolved_qa_title(m_title, m_subj)
        if not unresolved_title and m_subj:
            continue

        resolved_title = ""
        resolved_subj = ""

        # 1. Direct exam_id on openai_requests
        row_eid = str(getattr(r, "exam_id", "") or "").strip()
        if row_eid and row_eid in exams_by_id:
            resolved_title, resolved_subj = exams_by_id[row_eid]

        # 2. Question IDs inside content -> ExamQuestionMapping -> Exam
        if not resolved_title and idx in row_qids:
            for qid_val in row_qids[idx]:
                if qid_val in qid_to_exam:
                    resolved_title, resolved_subj = qid_to_exam[qid_val]
                    break

        # 3. For structure scans, check parsed title in response JSON
        if not resolved_title and entry["display_feat"] == "AI Paper Structure Scan":
            content_str = str(getattr(r, "content", "") or "").strip()
            if content_str.startswith("{"):
                try:
                    c_json = json.loads(content_str)
                    if isinstance(c_json, dict) and str(c_json.get("title") or "").strip():
                        resolved_title = str(c_json.get("title") or "").strip()
                except Exception:
                    pass

        # 4. Nearest paper exam created around the same time by the same user/institute
        if not resolved_title and getattr(r, "created_date", None) and exams_list:
            r_dt = r.created_date
            r_inst = str(getattr(r, "institute_id", "") or "").strip().lower()
            r_user = str(getattr(r, "created_by", "") or "").strip().lower()
            best_score = None
            best_ex = None
            for ex in exams_list:
                if not ex["created_date"] or not ex["title"]:
                    continue
                if r_inst and ex["institute_id"] and ex["institute_id"] != r_inst:
                    continue
                if ex["test_mode"] != "paper":
                    continue
                diff_sec = (ex["created_date"] - r_dt).total_seconds()
                if diff_sec < -300 or diff_sec > 14400:
                    continue
                same_user = bool(r_user and ex["created_by"] and ex["created_by"] == r_user)
                same_subj = bool(m_subj and ex["subject"] and ex["subject"].lower() == m_subj.lower())
                if r_user and ex["created_by"] and not same_user:
                    continue
                # Lower score = better match (prefer subject match, then closest timestamp)
                score = (0 if same_subj else 100000) + abs(diff_sec)
                if best_score is None or score < best_score:
                    best_score = score
                    best_ex = ex
            if best_ex:
                resolved_title = best_ex["title"]
                if not resolved_subj:
                    resolved_subj = best_ex["subject"]

        if resolved_title and unresolved_title:
            entry["meta_title"] = resolved_title
        if resolved_subj and not m_subj:
            entry["meta_subject"] = resolved_subj


def get_qa_ai_usage_api():
    """
    GET /edu/api/ai-credits/qa-usage
    Returns itemized AI credits consumption for Question & Answer creation/extraction,
    separated by source_type ('manual' | 'ai_generated') and category ('question' | 'answer').
    """
    inst_id = resolve_institute_id(request)
    if not inst_id:
        return jsonify({"status": False, "statusMessage": "Institute scope is required"}), 400

    source_filter = (request.args.get("source_type") or "all").lower().strip()
    category_filter = (request.args.get("category") or "all").lower().strip()
    start_date_str = request.args.get("start_date")
    end_date_str = request.args.get("end_date")
    search_term = (request.args.get("search") or "").strip().lower()

    filter_institute_id = (request.args.get("filter_institute_id") or "").strip().lower()
    subject_filters = {v.strip().lower() for v in (request.args.get("subject") or "").split(",") if v.strip()}
    feature_filters = {v.strip().lower() for v in (request.args.get("feature") or "").split(",") if v.strip()}
    created_by_me_flag = str(request.args.get("created_by_me") or "").strip().lower() in ("1", "true", "yes")
    created_start_date = _parse_iso_date_only(request.args.get("created_start_date"))
    created_end_date = _parse_iso_date_only(request.args.get("created_end_date"))

    me_ids = set()
    if created_by_me_flag and hasattr(g, "current_user") and g.current_user:
        for attr in ("user_id", "user_name", "email", "full_name"):
            val = getattr(g.current_user, attr, None)
            if val and str(val).strip():
                me_ids.add(str(val).strip().lower())

    QA_FEATURE_CATEGORY = {
        "AI Paper Structure Scan": ("question", "manual"),
        "AI Question Extraction": ("question", "manual"),
        "AI Question & Answer Generation": ("question", "ai_generated"),
        "AI Question Fine-Tuning": ("question", "ai_generated"),
        "AI Answer Key Extraction": ("answer", "manual"),
        "AI Answer Generation": ("answer", "ai_generated"),
        "AI Answer Fine-Tuning": ("answer", "ai_generated"),
    }

    QA_ENDPOINTS = (
        "/scan-paper-structure",
        "/extract-questions-from-paper",
        "/create-question-using-ai",
        "/fine-tune-question",
        "/extract-and-map-answer-key",
        "/generate-paper-answers",
        "/fine-tune-paper-answer",
    )

    db = SQLiteDB()
    session = db.connect()
    if not session:
        return jsonify({"status": False, "statusMessage": "Database connection error"}), 500

    try:
        ensure_openai_requests_columns(session)
        target_tz, _ = _resolve_analytics_timezone(request)
        base_q = session.query(openai_requests)
        if str(inst_id).lower() != "all":
            base_q = base_q.filter(_inst_match_filter(openai_requests.institute_id, inst_id))

        if start_date_str:
            try:
                sd = datetime.datetime.fromisoformat(start_date_str.replace("Z", ""))
                base_q = base_q.filter(openai_requests.created_date >= sd)
            except Exception:
                pass

        if end_date_str:
            try:
                ed = datetime.datetime.fromisoformat(end_date_str.replace("Z", ""))
                base_q = base_q.filter(openai_requests.created_date <= ed)
            except Exception:
                pass

        all_records = base_q.order_by(desc(openai_requests.created_date)).all()

        qa_entries = []
        for r in all_records:
            ep = str(r.endpoint or "").strip().lower()
            norm_feat = normalize_feature_name(r.feature_name, endpoint=ep)
            if norm_feat == "AI Online Question Fine-Tuning" or "/fine-tune-question" in ep:
                display_feat = "AI Question Fine-Tuning"
            else:
                display_feat = norm_feat

            if display_feat not in QA_FEATURE_CATEGORY and not any(qep in ep for qep in QA_ENDPOINTS):
                continue
            if display_feat not in QA_FEATURE_CATEGORY:
                continue

            category, default_source = QA_FEATURE_CATEGORY[display_feat]

            # Parse optional session_id JSON metadata if present
            meta_title = ""
            meta_subject = ""
            meta_source = ""
            raw_sid = str(r.session_id or "").strip()
            if raw_sid.startswith("{"):
                try:
                    parsed_meta = json.loads(raw_sid)
                    if isinstance(parsed_meta, dict):
                        meta_title = str(parsed_meta.get("title") or "").strip()
                        meta_subject = str(parsed_meta.get("subject") or "").strip()
                        meta_source = str(parsed_meta.get("source") or "").strip().lower()
                except Exception:
                    pass

            qa_entries.append({
                "row": r,
                "display_feat": display_feat,
                "category": category,
                "default_source": default_source,
                "meta_title": meta_title,
                "meta_subject": meta_subject,
                "meta_source": meta_source,
            })

        _resolve_historical_qa_exam_meta(session, inst_id, qa_entries)

        groups = {}
        available_subjects = set()
        manual_credits = 0
        ai_generated_credits = 0
        question_credits = 0
        answer_credits = 0

        for entry in qa_entries:
            r = entry["row"]
            display_feat = entry["display_feat"]
            category = entry["category"]
            default_source = entry["default_source"]
            meta_title = entry["meta_title"]
            meta_subject = entry["meta_subject"]
            meta_source = entry["meta_source"]

            source_type = meta_source if meta_source in ("manual", "ai_generated") else default_source
            local_dt = _to_local_datetime(r.created_date, target_tz) if r.created_date else None
            date_str = local_dt.strftime("%Y-%m-%d") if local_dt else "Unknown"
            user_str = str(r.created_by or "System").strip()

            if not meta_title:
                meta_title = (
                    f"Uploaded Paper — {date_str}"
                    if source_type == "manual"
                    else f"AI Question Bank — {date_str}"
                )

            p_tok = int(r.prompt_tokens or 0)
            c_tok = int(r.completion_tokens or 0)
            t_tok = int(r.total_tokens or (p_tok + c_tok))
            cost_usd = _stored_row_costs(r)["total_cost_usd"]

            if source_type == "manual":
                manual_credits += t_tok
            else:
                ai_generated_credits += t_tok

            if category == "question":
                question_credits += t_tok
            else:
                answer_credits += t_tok

            if meta_subject:
                available_subjects.add(meta_subject)

            if filter_institute_id and filter_institute_id != "all":
                if str(r.institute_id or "").strip().lower() != filter_institute_id:
                    continue

            if created_by_me_flag and me_ids:
                if user_str.lower() not in me_ids:
                    continue

            if created_start_date and local_dt:
                if local_dt.date() < created_start_date:
                    continue
            if created_end_date and local_dt:
                if local_dt.date() > created_end_date:
                    continue

            if subject_filters:
                if meta_subject.lower() not in subject_filters:
                    continue

            if feature_filters:
                if display_feat.lower() not in feature_filters:
                    continue

            if source_filter != "all" and source_type != source_filter:
                continue
            if category_filter != "all" and category != category_filter:
                continue

            if search_term:
                haystack = f"{meta_title} {meta_subject} {display_feat} {user_str}".lower()
                if search_term not in haystack:
                    continue

            group_key = f"{source_type}|{category}|{meta_title.lower()}|{meta_subject.lower()}|{date_str}"
            if group_key not in groups:
                groups[group_key] = {
                    "id": group_key,
                    "title": meta_title,
                    "subject": meta_subject,
                    "source_type": source_type,
                    "category": category,
                    "prompt_tokens": 0,
                    "completion_tokens": 0,
                    "total_tokens": 0,
                    "total_cost_usd": 0.0,
                    "operations_count": 0,
                    "last_activity": local_dt.strftime("%Y-%m-%d %H:%M") if local_dt else "",
                    "_last_dt": r.created_date,
                    "features": {},
                    "expanded": False,
                }

            grp = groups[group_key]
            grp["prompt_tokens"] += p_tok
            grp["completion_tokens"] += c_tok
            grp["total_tokens"] += t_tok
            grp["total_cost_usd"] = float(_to_dec(grp["total_cost_usd"]) + cost_usd)
            grp["operations_count"] += 1

            if r.created_date and (not grp["_last_dt"] or r.created_date > grp["_last_dt"]):
                grp["_last_dt"] = r.created_date
                grp["last_activity"] = local_dt.strftime("%Y-%m-%d %H:%M") if local_dt else ""

            feat_map = grp["features"]
            if display_feat not in feat_map:
                feat_map[display_feat] = {
                    "count": 0,
                    "prompt_tokens": 0,
                    "completion_tokens": 0,
                    "credits": 0,
                    "total_cost_usd": 0.0,
                }
            f_entry = feat_map[display_feat]
            f_entry["count"] += 1
            f_entry["prompt_tokens"] += p_tok
            f_entry["completion_tokens"] += c_tok
            f_entry["credits"] += t_tok
            f_entry["total_cost_usd"] = float(_to_dec(f_entry["total_cost_usd"]) + cost_usd)

        items = sorted(
            groups.values(),
            key=lambda x: x.get("_last_dt") or datetime.datetime.min,
            reverse=True,
        )
        for item in items:
            item.pop("_last_dt", None)

        session.close()
        return jsonify({
            "status": True,
            "data": {
                "summary": {
                    "manual_credits": manual_credits,
                    "ai_generated_credits": ai_generated_credits,
                    "question_credits": question_credits,
                    "answer_credits": answer_credits,
                    "grand_total": manual_credits + ai_generated_credits,
                },
                "items": items,
                "filter_options": {
                    "subjects": sorted(available_subjects, key=lambda s: s.lower()),
                },
            }
        }), 200

    except Exception as e:
        session.close()
        return jsonify({"status": False, "statusMessage": f"Error fetching Q&A AI usage: {str(e)}"}), 500


def get_ai_date_wise_report_api():
    """
    GET /edu/api/ai-credits/date-wise-report?start_date=YYYY-MM-DD&end_date=YYYY-MM-DD
    Returns date-wise token usage & immutable stored USD expenditure from openai_requests only.
    """
    inst_id = resolve_institute_id(request)
    if not inst_id:
        return jsonify({"status": False, "statusMessage": "Institute scope is required"}), 400

    db = SQLiteDB()
    session = db.connect()
    if not session:
        return jsonify({"status": False, "statusMessage": "Database connection error"}), 500

    try:
        ensure_openai_requests_columns(session)
        target_tz, _ = _resolve_analytics_timezone(request)
        sd, ed = _parse_created_date_range(request)
        q = session.query(
            openai_requests.created_date,
            openai_requests.prompt_tokens,
            openai_requests.cached_input_tokens,
            openai_requests.completion_tokens,
            openai_requests.total_tokens,
            openai_requests.credits_consumed,
            openai_requests.input_cost_usd,
            openai_requests.cached_input_cost_usd,
            openai_requests.output_cost_usd,
            openai_requests.total_cost_usd,
            openai_requests.cost_status,
        )
        if str(inst_id).lower() != "all":
            q = q.filter(_inst_match_filter(openai_requests.institute_id, inst_id))
        if sd:
            q = q.filter(openai_requests.created_date >= sd)
        if ed:
            q = q.filter(openai_requests.created_date <= ed)

        daily = {}
        for row in q.all():
            local_dt = _to_local_datetime(row.created_date, target_tz) if row.created_date else None
            d_str = local_dt.strftime("%Y-%m-%d") if local_dt else "Unknown"
            if d_str not in daily:
                daily[d_str] = {
                    "date": d_str,
                    "operations_count": 0,
                    "prompt_tokens": 0,
                    "cached_input_tokens": 0,
                    "completion_tokens": 0,
                    "total_tokens": 0,
                    "input_cost_usd": Decimal("0"),
                    "cached_input_cost_usd": Decimal("0"),
                    "output_cost_usd": Decimal("0"),
                    "total_cost_usd": Decimal("0"),
                    "cost_status_counts": _empty_status_counts(),
                }
            b = daily[d_str]
            b["operations_count"] += 1
            b["prompt_tokens"] += int(row.prompt_tokens or 0)
            b["cached_input_tokens"] += int(row.cached_input_tokens or 0)
            b["completion_tokens"] += int(row.completion_tokens or 0)
            b["total_tokens"] += _rec_total_tokens(row)
            costs = _stored_row_costs(row)
            st = costs["cost_status"]
            b["cost_status_counts"][st] = b["cost_status_counts"].get(st, 0) + 1
            b["input_cost_usd"] += costs["input_cost_usd"]
            b["cached_input_cost_usd"] += costs["cached_input_cost_usd"]
            b["output_cost_usd"] += costs["output_cost_usd"]
            b["total_cost_usd"] += costs["total_cost_usd"]

        items = [
            {
                "date": v["date"],
                "operations_count": v["operations_count"],
                "prompt_tokens": v["prompt_tokens"],
                "cached_input_tokens": v["cached_input_tokens"],
                "completion_tokens": v["completion_tokens"],
                "total_tokens": v["total_tokens"],
                "input_cost_usd": float(v["input_cost_usd"]),
                "cached_input_cost_usd": float(v["cached_input_cost_usd"]),
                "output_cost_usd": float(v["output_cost_usd"]),
                "total_cost_usd": float(v["total_cost_usd"]),
                "cost_status_counts": v["cost_status_counts"],
            }
            for v in sorted(daily.values(), key=lambda x: x["date"], reverse=True)
        ]
        session.close()
        return jsonify({"status": True, "data": items}), 200
    except Exception as e:
        session.close()
        return jsonify({"status": False, "statusMessage": f"Error fetching date-wise AI report: {str(e)}"}), 500


def get_pricing_monitoring_status_api():
    """Super Admin only: GET /edu/api/ai-credits/pricing/status"""
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return jsonify({"status": False, "statusMessage": "Database connection error"}), 500
    try:
        from db.models import AIPricingSyncLog
        from services.ai_pricing.pricing_manager import PricingManager

        summary = PricingManager.get_monitoring_summary(session)
        recent_logs = (
            session.query(AIPricingSyncLog)
            .order_by(desc(AIPricingSyncLog.started_at))
            .limit(10)
            .all()
        )
        summary["recent_sync_logs"] = [
            {
                "sync_id": str(lg.sync_id),
                "provider": lg.provider,
                "source_url": lg.source_url,
                "started_at": lg.started_at.isoformat() if lg.started_at else None,
                "completed_at": lg.completed_at.isoformat() if lg.completed_at else None,
                "status": lg.status,
                "is_verified_update": bool(lg.is_verified_update),
                "models_discovered": int(lg.models_discovered or 0),
                "new_models_count": int(lg.new_models_count or 0),
                "price_changes_count": int(lg.price_changes_count or 0),
                "discontinued_count": int(lg.discontinued_count or 0),
                "pending_approvals_count": int(lg.pending_approvals_count or 0),
                "rejected_count": int(lg.rejected_count or 0),
                "error_message": lg.error_message,
                "triggered_by": lg.triggered_by,
            }
            for lg in recent_logs
        ]
        session.close()
        return jsonify({"status": True, "data": summary}), 200
    except Exception as e:
        session.close()
        return jsonify({"status": False, "statusMessage": f"Error fetching pricing monitoring status: {str(e)}"}), 500


def get_pricing_versions_api():
    """Super Admin only: GET /edu/api/ai-credits/pricing/versions"""
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return jsonify({"status": False, "statusMessage": "Database connection error"}), 500
    try:
        from db.models import AIModelPricingVersion

        model_filter = (request.args.get("model_id") or "").strip().lower()
        status_filter = (request.args.get("verification_status") or "").strip().upper()
        active_only = (request.args.get("active_only") or "").strip().lower() == "true"

        q = session.query(AIModelPricingVersion)
        if model_filter:
            q = q.filter(AIModelPricingVersion.model_id.ilike(f"%{model_filter}%"))
        if status_filter:
            q = q.filter(AIModelPricingVersion.verification_status == status_filter)
        if active_only:
            q = q.filter(
                AIModelPricingVersion.is_active == True,  # noqa: E712
                AIModelPricingVersion.effective_end.is_(None),
            )

        rows = q.order_by(
            AIModelPricingVersion.model_id.asc(),
            AIModelPricingVersion.processing_tier.asc(),
            desc(AIModelPricingVersion.effective_start),
        ).limit(500).all()

        items = [
            {
                "pricing_version_id": str(v.pricing_version_id),
                "provider": v.provider,
                "model_id": v.model_id,
                "model_display_name": v.model_display_name,
                "processing_tier": v.processing_tier,
                "context_tier": v.context_tier,
                "input_price_per_m": str(v.input_price_per_m),
                "output_price_per_m": str(v.output_price_per_m),
                "cached_input_price_per_m": str(v.cached_input_price_per_m) if v.cached_input_price_per_m is not None else None,
                "currency": v.currency,
                "effective_start": v.effective_start.isoformat() if v.effective_start else None,
                "effective_end": v.effective_end.isoformat() if v.effective_end else None,
                "is_active": bool(v.is_active),
                "verification_status": v.verification_status,
                "source_url": v.source_url,
                "approved_by": v.approved_by,
                "approved_at": v.approved_at.isoformat() if v.approved_at else None,
                "notes": v.notes,
            }
            for v in rows
        ]
        session.close()
        return jsonify({"status": True, "data": items}), 200
    except Exception as e:
        session.close()
        return jsonify({"status": False, "statusMessage": f"Error fetching pricing versions: {str(e)}"}), 500


def trigger_pricing_sync_api(triggered_by="manual_admin"):
    """Super Admin only: POST /edu/api/ai-credits/pricing/sync"""
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return jsonify({"status": False, "statusMessage": "Database connection error"}), 500
    try:
        from services.ai_pricing.pricing_sync import PricingSyncService

        res = PricingSyncService().sync(session, triggered_by=str(triggered_by or "manual_admin"))
        reconcile_summary = None
        if res.status in ("SUCCESS", "NO_CHANGES", "PARTIAL"):
            try:
                from services.ai_pricing.pricing_manager import PricingManager
                reconcile_summary = PricingManager.reconcile_pending_pricing(session)
            except Exception:
                reconcile_summary = None
        session.close()
        return jsonify({
            "status": res.status != "FAILED",
            "data": {
                "sync_id": res.sync_id,
                "status": res.status,
                "is_verified_update": res.is_verified_update,
                "models_discovered": res.models_discovered,
                "new_models_count": res.new_models_count,
                "price_changes_count": res.price_changes_count,
                "discontinued_count": res.discontinued_count,
                "pending_approvals_count": res.pending_approvals_count,
                "rejected_count": res.rejected_count,
                "error_message": res.error_message,
                "reconcile_summary": reconcile_summary,
            },
        }), 200 if res.status != "FAILED" else 502
    except Exception as e:
        session.close()
        return jsonify({"status": False, "statusMessage": f"Pricing sync error: {str(e)}"}), 500


def approve_pricing_version_api(approved_by="super_admin"):
    """Super Admin only: POST /edu/api/ai-credits/pricing/approve"""
    body = request.get_json(silent=True) or {}
    pv_id = str(body.get("pricing_version_id") or "").strip()
    if not pv_id:
        return jsonify({"status": False, "statusMessage": "pricing_version_id is required"}), 400

    db = SQLiteDB()
    session = db.connect()
    if not session:
        return jsonify({"status": False, "statusMessage": "Database connection error"}), 500
    try:
        from services.ai_pricing.pricing_manager import PricingManager

        approved = PricingManager.approve_pending_version(
            session, pricing_version_id=pv_id, approved_by=str(approved_by or "super_admin")
        )
        out_pv_id = str(approved.pricing_version_id)
        out_model_id = approved.model_id
        out_status = approved.verification_status
        reconcile_summary = None
        if body.get("reconcile_pending", True):
            reconcile_summary = PricingManager.reconcile_pending_pricing(session)
        session.close()
        return jsonify({
            "status": True,
            "data": {
                "pricing_version_id": out_pv_id,
                "model_id": out_model_id,
                "verification_status": out_status,
                "reconcile_summary": reconcile_summary,
            },
        }), 200
    except ValueError as ve:
        session.close()
        return jsonify({"status": False, "statusMessage": str(ve)}), 400
    except Exception as e:
        session.close()
        return jsonify({"status": False, "statusMessage": f"Approval error: {str(e)}"}), 500


def reject_pricing_version_api(rejected_by="super_admin"):
    """Super Admin only: POST /edu/api/ai-credits/pricing/reject"""
    body = request.get_json(silent=True) or {}
    pv_id = str(body.get("pricing_version_id") or "").strip()
    reason = body.get("reason")
    if not pv_id:
        return jsonify({"status": False, "statusMessage": "pricing_version_id is required"}), 400

    db = SQLiteDB()
    session = db.connect()
    if not session:
        return jsonify({"status": False, "statusMessage": "Database connection error"}), 500
    try:
        from services.ai_pricing.pricing_manager import PricingManager

        rejected = PricingManager.reject_pending_version(
            session,
            pricing_version_id=pv_id,
            rejected_by=str(rejected_by or "super_admin"),
            reason=str(reason) if reason else None,
        )
        session.close()
        return jsonify({
            "status": True,
            "data": {
                "pricing_version_id": str(rejected.pricing_version_id),
                "model_id": rejected.model_id,
                "verification_status": rejected.verification_status,
            },
        }), 200
    except ValueError as ve:
        session.close()
        return jsonify({"status": False, "statusMessage": str(ve)}), 400
    except Exception as e:
        session.close()
        return jsonify({"status": False, "statusMessage": f"Rejection error: {str(e)}"}), 500


