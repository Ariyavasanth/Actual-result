import json
from sqlalchemy import text
from sqlalchemy.sql import func

from db.db import SQLiteDB
from db.models import Setting


DEFAULT_AI_CONFIDENCE_THRESHOLD = 80.0

DEFAULT_CONFIDENCE_CATEGORY_THRESHOLDS = {
    "handwriting_readability": 80.0,
    "crossed_out_answers": 80.0,
    "mcq_option_text_consistency": 80.0,
    "mcq_option_matching": 80.0,
    "answer_page_continuity": 80.0,
    "question_number_identification": 80.0,
}

_CATEGORY_COL_CHECKED = False


def _ensure_category_thresholds_column(session):
    """Ensure Settings.confidence_category_thresholds exists on existing databases (SQL Server & SQLite)."""
    global _CATEGORY_COL_CHECKED
    if _CATEGORY_COL_CHECKED or session is None:
        return
    dialect = ""
    try:
        bind = session.get_bind()
        dialect = (bind.dialect.name or "").lower() if bind is not None else ""
    except Exception:
        dialect = ""

    is_mssql = "mssql" in dialect
    check_sql = (
        "SELECT TOP 1 confidence_category_thresholds FROM [Settings]"
        if is_mssql
        else "SELECT confidence_category_thresholds FROM Settings LIMIT 1"
    )
    alter_sql = (
        "ALTER TABLE [Settings] ADD confidence_category_thresholds NVARCHAR(MAX) NULL"
        if is_mssql
        else "ALTER TABLE Settings ADD COLUMN confidence_category_thresholds TEXT"
    )

    try:
        session.execute(text(check_sql))
        _CATEGORY_COL_CHECKED = True
    except Exception:
        try:
            session.rollback()
            session.execute(text(alter_sql))
            session.commit()
            _CATEGORY_COL_CHECKED = True
        except Exception:
            try:
                session.rollback()
            except Exception:
                pass


def get_ai_confidence_threshold(session=None):
    """Return the live threshold, falling back safely before the seed exists."""
    owns_session = session is None
    if owns_session:
        session = SQLiteDB().connect()
    try:
        try:
            _ensure_category_thresholds_column(session)
            setting = session.query(Setting).order_by(Setting.updated_at.desc()).first()
            return float(setting.ai_confidence_threshold) if setting and setting.ai_confidence_threshold is not None else DEFAULT_AI_CONFIDENCE_THRESHOLD
        except Exception:
            return DEFAULT_AI_CONFIDENCE_THRESHOLD
    finally:
        if owns_session and session:
            session.close()


def get_confidence_category_thresholds(session=None):
    """Return the 6 per-category confidence thresholds (each defaulting to 80.0)."""
    owns_session = session is None
    if owns_session:
        session = SQLiteDB().connect()
    try:
        defaults = dict(DEFAULT_CONFIDENCE_CATEGORY_THRESHOLDS)
        try:
            _ensure_category_thresholds_column(session)
            setting = session.query(Setting).order_by(Setting.updated_at.desc()).first()
            raw = getattr(setting, "confidence_category_thresholds", None) if setting else None
            if raw:
                parsed = json.loads(raw) if isinstance(raw, str) else raw
                if isinstance(parsed, dict):
                    for key in defaults:
                        if parsed.get(key) is not None:
                            defaults[key] = float(parsed[key])
        except Exception:
            pass
        return defaults
    finally:
        if owns_session and session:
            session.close()


def get_ai_confidence_threshold_response():
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"status": False, "statusMessage": "Error connecting to database"}, 500
    try:
        threshold = get_ai_confidence_threshold(session)
        category_thresholds = get_confidence_category_thresholds(session)
        return {
            "status": True,
            "statusMessage": "Success",
            "data": {
                "ai_confidence_threshold": threshold,
                "confidence_category_thresholds": category_thresholds,
            }
        }, 200
    except Exception as exc:
        return {"status": False, "statusMessage": f"Error fetching setting: {exc}"}, 500
    finally:
        session.close()


def update_ai_confidence_threshold(data, current_user):
    payload = data or {}
    raw_categories = payload.get("confidence_category_thresholds")
    cat_thresholds = dict(DEFAULT_CONFIDENCE_CATEGORY_THRESHOLDS)

    if isinstance(raw_categories, dict):
        for key in cat_thresholds:
            if key in raw_categories and raw_categories[key] is not None:
                try:
                    val = float(raw_categories[key])
                except (TypeError, ValueError):
                    return {"status": False, "statusMessage": f"{key} must be a number"}, 400
                if val < 0 or val > 100:
                    return {"status": False, "statusMessage": f"{key} must be between 0 and 100"}, 400
                cat_thresholds[key] = val

    raw_value = payload.get("ai_confidence_threshold")
    if raw_value is not None:
        try:
            threshold = float(raw_value)
        except (TypeError, ValueError):
            return {"status": False, "statusMessage": "ai_confidence_threshold must be a number"}, 400
        if threshold < 0 or threshold > 100:
            return {"status": False, "statusMessage": "ai_confidence_threshold must be between 0 and 100"}, 400
    else:
        threshold = round(sum(cat_thresholds.values()) / len(cat_thresholds), 2)

    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"status": False, "statusMessage": "Error connecting to database"}, 500
    try:
        _ensure_category_thresholds_column(session)
        setting = session.query(Setting).order_by(Setting.updated_at.desc()).first()
        if not setting:
            setting = Setting()
        setting.ai_confidence_threshold = threshold
        setting.confidence_category_thresholds = json.dumps(cat_thresholds)
        setting.updated_by = current_user.user_id
        setting.updated_at = func.now()
        session.add(setting)
        session.commit()
        return {
            "status": True,
            "statusMessage": "AI confidence thresholds updated successfully",
            "data": {
                "ai_confidence_threshold": threshold,
                "confidence_category_thresholds": cat_thresholds,
            }
        }, 200
    except Exception as exc:
        session.rollback()
        return {"status": False, "statusMessage": f"Error updating setting: {exc}"}, 500
    finally:
        session.close()
