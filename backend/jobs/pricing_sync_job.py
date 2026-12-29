"""
Scheduled 24-hour AI model pricing synchronization job.

Runs safely as a single daemon scheduler thread and delegates concurrency locking
and atomic version updates to PricingSyncService.
"""

from __future__ import annotations

import logging
import os
import threading
from typing import Optional

from db.db import SQLiteDB
from services.ai_pricing.pricing_sync import PricingSyncService, SyncRunSummary

logger = logging.getLogger(__name__)

DEFAULT_SYNC_INTERVAL_SECONDS = 86400  # 24 hours

_scheduler_lock = threading.Lock()
_scheduler_thread: Optional[threading.Thread] = None
_stop_event = threading.Event()


def get_sync_interval_seconds() -> int:
    raw = (os.getenv("AI_PRICING_SYNC_INTERVAL_SECONDS") or "").strip()
    if raw:
        try:
            val = int(raw)
            if val >= 60:
                return val
        except ValueError:
            pass
    return DEFAULT_SYNC_INTERVAL_SECONDS


def run_pricing_sync_once(
    triggered_by: str = "scheduler",
    sync_service: Optional[PricingSyncService] = None,
) -> Optional[SyncRunSummary]:
    """Executes one synchronization cycle with a managed database session."""
    db = SQLiteDB()
    session = db.connect()
    if not session:
        logger.error("[PricingSyncJob] Failed to obtain database session")
        return None
    try:
        svc = sync_service or PricingSyncService()
        summary = svc.sync(session, triggered_by=triggered_by)
        if summary.status in ("SUCCESS", "NO_CHANGES", "PARTIAL"):
            try:
                from services.ai_pricing.pricing_manager import PricingManager
                PricingManager.reconcile_pending_pricing(session)
            except Exception as rec_exc:
                logger.warning("[PricingSyncJob] Pending reconciliation notice: %s", rec_exc)
        if summary.status == "FAILED":
            logger.error(
                "[PricingSyncJob] Sync FAILED (sync_id=%s): %s",
                summary.sync_id,
                summary.error_message,
            )
        elif summary.pending_approvals_count > 0:
            logger.warning(
                "[PricingSyncJob] Sync requires admin approval for %d unusual price change(s) (sync_id=%s)",
                summary.pending_approvals_count,
                summary.sync_id,
            )
        else:
            logger.info(
                "[PricingSyncJob] Sync completed: status=%s discovered=%d new=%d changed=%d discontinued=%d",
                summary.status,
                summary.models_discovered,
                summary.new_models_count,
                summary.price_changes_count,
                summary.discontinued_count,
            )
        return summary
    except Exception as exc:
        logger.exception("[PricingSyncJob] Unexpected error during pricing sync: %s", exc)
        return None
    finally:
        try:
            session.close()
        except Exception:
            pass


def start_pricing_sync_scheduler(run_immediately: bool = False) -> bool:
    """
    Starts the single 24-hour background pricing sync scheduler.
    Returns True if a new scheduler thread was started, False if already running.
    """
    global _scheduler_thread
    with _scheduler_lock:
        if _scheduler_thread is not None and _scheduler_thread.is_alive():
            return False
        _stop_event.clear()

        def _has_verified_pricing() -> bool:
            try:
                from db.models import AIModelPricingVersion
                db = SQLiteDB()
                sess = db.connect()
                if not sess:
                    return True
                try:
                    cnt = (
                        sess.query(AIModelPricingVersion)
                        .filter(
                            AIModelPricingVersion.provider == "openai",
                            AIModelPricingVersion.effective_end.is_(None),
                            AIModelPricingVersion.verification_status == "VERIFIED",
                            AIModelPricingVersion.is_active == True,  # noqa: E712
                        )
                        .count()
                    )
                    return cnt > 0
                finally:
                    sess.close()
            except Exception:
                return True

        def _loop() -> None:
            interval = get_sync_interval_seconds()
            if not run_immediately:
                if not _has_verified_pricing():
                    run_pricing_sync_once(triggered_by="startup_seed")
                if _stop_event.wait(interval):
                    return
            while not _stop_event.is_set():
                run_pricing_sync_once(triggered_by="scheduler")
                if _stop_event.wait(interval):
                    break

        _scheduler_thread = threading.Thread(
            target=_loop,
            name="AIPricingSync24hScheduler",
            daemon=True,
        )
        _scheduler_thread.start()
        return True


def stop_pricing_sync_scheduler(timeout: float = 2.0) -> None:
    """Stops the background scheduler thread (primarily for tests/shutdown)."""
    global _scheduler_thread
    with _scheduler_lock:
        _stop_event.set()
        t = _scheduler_thread
        _scheduler_thread = None
    if t is not None and t.is_alive():
        t.join(timeout=timeout)
