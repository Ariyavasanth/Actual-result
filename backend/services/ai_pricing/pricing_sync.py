"""
Pricing synchronization and version management service.

Compares retrieved official pricing against active verified database versions,
atomically closes superseded versions, inserts new immutable versions,
queues unusual changes for admin approval, and records detailed sync logs.
"""

from __future__ import annotations

import json
import logging
import threading
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Dict, Optional, Set, Tuple

from sqlalchemy import text
from sqlalchemy.orm import Session

from db.models import AIModelPricingVersion, AIPricingSyncLog
from services.ai_pricing.pricing_fetcher import PricingFetcher
from services.ai_pricing.pricing_parser import ParsedPricingRecord, PricingParser
from services.ai_pricing.pricing_validator import (
    ExistingActiveRate,
    PricingKey,
    PricingValidator,
)

logger = logging.getLogger(__name__)

_PROCESS_SYNC_LOCK = threading.Lock()
_APPLOCK_RESOURCE = "AI_PRICING_SYNC_LOCK"


@dataclass(frozen=True)
class SyncRunSummary:
    """Result summary of a single pricing synchronization run."""

    sync_id: str
    status: str
    is_verified_update: bool
    models_discovered: int
    new_models_count: int
    price_changes_count: int
    discontinued_count: int
    pending_approvals_count: int
    rejected_count: int
    error_message: Optional[str] = None


def _utcnow_naive() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def _record_key(rec: ParsedPricingRecord) -> PricingKey:
    return (
        (rec.provider or "openai").strip().lower(),
        (rec.model_id or "").strip().lower(),
        (rec.processing_tier or "standard").strip().lower(),
        (rec.context_tier or "default").strip().lower(),
    )


def _is_mssql(session: Session) -> bool:
    try:
        bind = session.get_bind()
        return bind is not None and bind.dialect.name == "mssql"
    except Exception:
        return False


def _acquire_sql_applock(session: Session) -> bool:
    if not _is_mssql(session):
        return True
    try:
        res = session.execute(
            text(
                "DECLARE @res INT; "
                "EXEC @res = sp_getapplock "
                "@Resource = :res_name, "
                "@LockMode = 'Exclusive', "
                "@LockOwner = 'Session', "
                "@LockTimeout = 0; "
                "SELECT @res;"
            ),
            {"res_name": _APPLOCK_RESOURCE},
        ).scalar()
        return res is not None and int(res) >= 0
    except Exception as exc:
        logger.warning("Failed acquiring sp_getapplock: %s", exc)
        return False


def _release_sql_applock(session: Session) -> None:
    if not _is_mssql(session):
        return
    try:
        session.execute(
            text(
                "IF APPLOCK_MODE('public', :res_name, 'Session') <> 'NoLock' "
                "EXEC sp_releaseapplock @Resource = :res_name, @LockOwner = 'Session';"
            ),
            {"res_name": _APPLOCK_RESOURCE},
        )
    except Exception as exc:
        logger.warning("Failed releasing sp_releaseapplock: %s", exc)


class PricingSyncService:
    """Orchestrates fetch -> parse -> validate -> atomic DB version sync."""

    def __init__(
        self,
        fetcher: Optional[PricingFetcher] = None,
        parser: Optional[PricingParser] = None,
        validator: Optional[PricingValidator] = None,
    ) -> None:
        self.fetcher = fetcher or PricingFetcher()
        self.parser = parser or PricingParser()
        self.validator = validator or PricingValidator()

    def sync(self, session: Session, triggered_by: str = "scheduler") -> SyncRunSummary:
        """
        Executes a concurrency-safe pricing synchronization run.
        Never overwrites historical versions or last verified prices on failure.
        """
        if not _PROCESS_SYNC_LOCK.acquire(blocking=False):
            return SyncRunSummary(
                sync_id="",
                status="SKIPPED_LOCKED",
                is_verified_update=False,
                models_discovered=0,
                new_models_count=0,
                price_changes_count=0,
                discontinued_count=0,
                pending_approvals_count=0,
                rejected_count=0,
                error_message="Another pricing synchronization is already running in this process",
            )

        applock_acquired = False
        try:
            applock_acquired = _acquire_sql_applock(session)
            if not applock_acquired:
                return SyncRunSummary(
                    sync_id="",
                    status="SKIPPED_LOCKED",
                    is_verified_update=False,
                    models_discovered=0,
                    new_models_count=0,
                    price_changes_count=0,
                    discontinued_count=0,
                    pending_approvals_count=0,
                    rejected_count=0,
                    error_message="Could not acquire SQL Server sp_getapplock; sync already running",
                )

            sync_now = _utcnow_naive()
            sync_log = AIPricingSyncLog(
                provider="openai",
                started_at=sync_now,
                status="RUNNING",
                is_verified_update=False,
                triggered_by=triggered_by,
            )
            session.add(sync_log)
            session.flush()

            # 1. Fetch official pricing
            fetch_res = self.fetcher.fetch()
            sync_log.source_url = fetch_res.source_url
            if not fetch_res.success:
                return self._fail_sync(
                    session,
                    sync_log,
                    f"Pricing retrieval failed: {fetch_res.error_message}",
                )

            # 2. Parse HTML deterministically
            parse_res = self.parser.parse(fetch_res.content)
            if not parse_res.records:
                return self._fail_sync(
                    session,
                    sync_log,
                    "Pricing parser extracted 0 records from source",
                )

            # 3. Load current active VERIFIED pricing versions
            active_rows = (
                session.query(AIModelPricingVersion)
                .filter(
                    AIModelPricingVersion.provider == "openai",
                    AIModelPricingVersion.effective_end.is_(None),
                    AIModelPricingVersion.verification_status == "VERIFIED",
                    AIModelPricingVersion.is_active == True,  # noqa: E712
                )
                .all()
            )
            active_by_key: Dict[PricingKey, AIModelPricingVersion] = {}
            existing_rates: Dict[PricingKey, ExistingActiveRate] = {}
            for row in active_rows:
                k: PricingKey = (
                    row.provider.lower(),
                    row.model_id.lower(),
                    row.processing_tier.lower(),
                    row.context_tier.lower(),
                )
                active_by_key[k] = row
                existing_rates[k] = ExistingActiveRate(
                    input_price_per_m=row.input_price_per_m,
                    output_price_per_m=row.output_price_per_m,
                    cached_input_price_per_m=row.cached_input_price_per_m,
                )

            # 4. Validate parsed records
            val_res = self.validator.validate(parse_res.records, existing_active=existing_rates)

            valid_total = len(val_res.verified) + len(val_res.unchanged) + len(val_res.pending_approval)
            if valid_total == 0:
                sync_log.models_discovered = len(parse_res.records)
                sync_log.rejected_count = len(val_res.rejected)
                return self._fail_sync(
                    session,
                    sync_log,
                    "All parsed pricing records failed validation; preserving existing verified pricing",
                )

            # 5. Apply verified new models & price updates atomically
            new_models_count = 0
            price_changes_count = 0
            for item in val_res.verified:
                rec = item.record
                k = _record_key(rec)
                prev_row = active_by_key.get(k)
                if prev_row is not None:
                    prev_row.effective_end = sync_now
                    prev_row.is_active = False
                    session.flush()
                    price_changes_count += 1
                else:
                    new_models_count += 1

                session.add(
                    AIModelPricingVersion(
                        provider=k[0],
                        model_id=k[1],
                        model_display_name=rec.model_display_name,
                        processing_tier=k[2],
                        context_tier=k[3],
                        context_min_tokens=rec.context_min_tokens,
                        context_max_tokens=rec.context_max_tokens,
                        input_price_per_m=rec.input_price_per_m,
                        output_price_per_m=rec.output_price_per_m,
                        cached_input_price_per_m=rec.cached_input_price_per_m,
                        extra_rates_json=json.dumps(rec.extra_rates) if rec.extra_rates else None,
                        currency=rec.currency,
                        effective_start=sync_now,
                        effective_end=None,
                        is_active=True,
                        verification_status="VERIFIED",
                        source_url=fetch_res.source_url,
                        sync_id=sync_log.sync_id,
                        notes=item.reason,
                    )
                )

            # 6. Queue unusual changes as PENDING_APPROVAL (do NOT deactivate current verified price)
            pending_count = 0
            for item in val_res.pending_approval:
                rec = item.record
                k = _record_key(rec)
                already_pending = (
                    session.query(AIModelPricingVersion)
                    .filter(
                        AIModelPricingVersion.provider == k[0],
                        AIModelPricingVersion.model_id == k[1],
                        AIModelPricingVersion.processing_tier == k[2],
                        AIModelPricingVersion.context_tier == k[3],
                        AIModelPricingVersion.verification_status == "PENDING_APPROVAL",
                        AIModelPricingVersion.input_price_per_m == rec.input_price_per_m,
                        AIModelPricingVersion.output_price_per_m == rec.output_price_per_m,
                        AIModelPricingVersion.cached_input_price_per_m == rec.cached_input_price_per_m,
                    )
                    .first()
                )
                if already_pending is None:
                    session.add(
                        AIModelPricingVersion(
                            provider=k[0],
                            model_id=k[1],
                            model_display_name=rec.model_display_name,
                            processing_tier=k[2],
                            context_tier=k[3],
                            context_min_tokens=rec.context_min_tokens,
                            context_max_tokens=rec.context_max_tokens,
                            input_price_per_m=rec.input_price_per_m,
                            output_price_per_m=rec.output_price_per_m,
                            cached_input_price_per_m=rec.cached_input_price_per_m,
                            extra_rates_json=json.dumps(rec.extra_rates) if rec.extra_rates else None,
                            currency=rec.currency,
                            effective_start=sync_now,
                            effective_end=None,
                            is_active=False,
                            verification_status="PENDING_APPROVAL",
                            source_url=fetch_res.source_url,
                            sync_id=sync_log.sync_id,
                            notes=item.reason,
                        )
                    )
                pending_count += 1

            # 7. Mark discontinued models inactive while preserving historical rows
            seen_parsed_keys: Set[PricingKey] = {_record_key(r) for r in parse_res.records}
            discontinued_count = 0
            for k, prev_row in active_by_key.items():
                if k not in seen_parsed_keys:
                    prev_row.effective_end = sync_now
                    prev_row.is_active = False
                    prev_row.notes = "Discontinued from official pricing source"
                    discontinued_count += 1

            # 8. Finalize sync log
            is_verified_update = (new_models_count + price_changes_count + discontinued_count) > 0
            if is_verified_update:
                final_status = "SUCCESS"
            elif pending_count > 0 or len(val_res.rejected) > 0:
                final_status = "PARTIAL"
            else:
                final_status = "NO_CHANGES"

            sync_log.models_discovered = len(parse_res.records)
            sync_log.new_models_count = new_models_count
            sync_log.price_changes_count = price_changes_count
            sync_log.discontinued_count = discontinued_count
            sync_log.pending_approvals_count = pending_count
            sync_log.rejected_count = len(val_res.rejected)
            sync_log.is_verified_update = is_verified_update
            sync_log.status = final_status
            sync_log.completed_at = _utcnow_naive()

            session.commit()
            return SyncRunSummary(
                sync_id=str(sync_log.sync_id),
                status=final_status,
                is_verified_update=is_verified_update,
                models_discovered=sync_log.models_discovered,
                new_models_count=new_models_count,
                price_changes_count=price_changes_count,
                discontinued_count=discontinued_count,
                pending_approvals_count=pending_count,
                rejected_count=sync_log.rejected_count,
            )
        except Exception as exc:
            session.rollback()
            logger.exception("Pricing sync failed unexpectedly: %s", exc)
            raise
        finally:
            if applock_acquired:
                _release_sql_applock(session)
            _PROCESS_SYNC_LOCK.release()

    @staticmethod
    def _fail_sync(session: Session, sync_log: AIPricingSyncLog, error_message: str) -> SyncRunSummary:
        sync_log.status = "FAILED"
        sync_log.is_verified_update = False
        sync_log.error_message = error_message[:4000]
        sync_log.completed_at = _utcnow_naive()
        session.commit()
        logger.error("Pricing sync failed: %s", error_message)
        return SyncRunSummary(
            sync_id=str(sync_log.sync_id),
            status="FAILED",
            is_verified_update=False,
            models_discovered=sync_log.models_discovered or 0,
            new_models_count=0,
            price_changes_count=0,
            discontinued_count=0,
            pending_approvals_count=0,
            rejected_count=sync_log.rejected_count or 0,
            error_message=error_message,
        )
