"""
Backward-compatible facade for legacy callers of `others.openai_pricing`.

Delegates all pricing lookups, synchronization, and monitoring metadata to the
centralized database-backed `services.ai_pricing` system.
"""

from __future__ import annotations

import os
from pathlib import Path
from typing import Dict, Optional, Tuple

from dotenv import dotenv_values

from db.db import SQLiteDB
from db.models import AIModelPricingVersion
from jobs.pricing_sync_job import get_sync_interval_seconds, start_pricing_sync_scheduler
from services.ai_pricing.pricing_manager import PricingManager, normalize_model_identifier
from services.ai_pricing.pricing_sync import PricingSyncService


def _get_default_configured_model() -> str:
    env_file = Path(__file__).resolve().parents[1] / ".env"
    config = dotenv_values(env_file) if env_file.exists() else {}
    return (
        os.getenv("OPENAI_MODEL_1")
        or os.getenv("model1")
        or config.get("OPENAI_MODEL_1")
        or config.get("model1")
        or ""
    ).strip()


def refresh_openai_pricing(force: bool = False) -> Dict[str, Tuple[float, float]]:
    """
    Returns active verified pricing from the database; if force=True, runs
    a synchronized update from the official OpenAI pricing source first.
    """
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {}
    try:
        if force:
            PricingSyncService().sync(session, triggered_by="manual_refresh")
        rows = (
            session.query(AIModelPricingVersion)
            .filter(
                AIModelPricingVersion.provider == "openai",
                AIModelPricingVersion.effective_end.is_(None),
                AIModelPricingVersion.verification_status == "VERIFIED",
                AIModelPricingVersion.is_active == True,  # noqa: E712
            )
            .all()
        )
        out: Dict[str, Tuple[float, float]] = {}
        for r in rows:
            key = normalize_model_identifier(r.model_id)
            if key and (r.context_tier == "default" or key not in out):
                out[key] = (float(r.input_price_per_m), float(r.output_price_per_m))
        return out
    except Exception:
        return {}
    finally:
        try:
            session.close()
        except Exception:
            pass


def start_pricing_refresh_daemon() -> None:
    """Starts the centralized 24-hour pricing sync scheduler."""
    start_pricing_sync_scheduler(run_immediately=False)


def get_model_token_rates(model: Optional[str] = None) -> Tuple[float, float]:
    """
    Returns (input_rate_per_1m_usd, output_rate_per_1m_usd) from the centralized
    verified pricing database. Returns (0.0, 0.0) if verified pricing is unavailable.
    """
    target = normalize_model_identifier(model or _get_default_configured_model())
    if not target:
        return 0.0, 0.0

    db = SQLiteDB()
    session = db.connect()
    if not session:
        return 0.0, 0.0
    try:
        ver = PricingManager.get_active_pricing(session, model_id=target, provider="openai")
        if not ver:
            return 0.0, 0.0
        return float(ver.input_price_per_m), float(ver.output_price_per_m)
    except Exception:
        return 0.0, 0.0
    finally:
        try:
            session.close()
        except Exception:
            pass


def get_pricing_metadata() -> dict:
    """Returns centralized pricing synchronization metadata for monitoring."""
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {
            "source_url": None,
            "updated_utc": None,
            "models_loaded": 0,
            "refresh_seconds": get_sync_interval_seconds(),
        }
    try:
        summary = PricingManager.get_monitoring_summary(session)
        last_ok = summary.get("last_successful_sync") or {}
        return {
            "source_url": "https://developers.openai.com/api/docs/pricing",
            "updated_utc": last_ok.get("completed_at"),
            "models_loaded": summary.get("active_verified_models_count", 0),
            "refresh_seconds": get_sync_interval_seconds(),
            "monitoring": summary,
        }
    except Exception:
        return {
            "source_url": None,
            "updated_utc": None,
            "models_loaded": 0,
            "refresh_seconds": get_sync_interval_seconds(),
        }
    finally:
        try:
            session.close()
        except Exception:
            pass
