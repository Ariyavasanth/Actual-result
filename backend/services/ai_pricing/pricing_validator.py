"""
Deterministic validator for parsed AI model pricing records.

Rejects incomplete, negative, or duplicate records, detects unchanged rates,
and flags unusual price changes for administrator approval instead of auto-applying.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from decimal import Decimal
from typing import Dict, List, Mapping, Optional, Tuple

from services.ai_pricing.pricing_parser import ParsedPricingRecord

PricingKey = Tuple[str, str, str, str]  # (provider, model_id, processing_tier, context_tier)
DEFAULT_UNUSUAL_CHANGE_THRESHOLD = Decimal("0.50")  # 50% relative change


@dataclass(frozen=True)
class ExistingActiveRate:
    """Snapshot of an existing active verified pricing record for comparison."""

    input_price_per_m: Decimal
    output_price_per_m: Decimal
    cached_input_price_per_m: Optional[Decimal] = None


@dataclass(frozen=True)
class ValidatedPricingItem:
    """Validation outcome for a single ParsedPricingRecord."""

    record: ParsedPricingRecord
    status: str  # 'VERIFIED', 'PENDING_APPROVAL', 'REJECTED', 'UNCHANGED'
    reason: Optional[str] = None
    is_new_model: bool = False


@dataclass
class ValidationResult:
    """Aggregated validation outcomes for a parsed batch."""

    verified: List[ValidatedPricingItem] = field(default_factory=list)
    pending_approval: List[ValidatedPricingItem] = field(default_factory=list)
    rejected: List[ValidatedPricingItem] = field(default_factory=list)
    unchanged: List[ValidatedPricingItem] = field(default_factory=list)


def _record_key(rec: ParsedPricingRecord) -> PricingKey:
    return (
        (rec.provider or "openai").strip().lower(),
        (rec.model_id or "").strip().lower(),
        (rec.processing_tier or "standard").strip().lower(),
        (rec.context_tier or "default").strip().lower(),
    )


def _relative_delta(old_val: Optional[Decimal], new_val: Optional[Decimal]) -> Optional[Decimal]:
    if old_val is None or new_val is None:
        return None
    if old_val == Decimal("0"):
        return None if new_val == Decimal("0") else Decimal("1.00")
    return abs(new_val - old_val) / abs(old_val)


class PricingValidator:
    """Validates parsed pricing records against completeness, sanity, and delta rules."""

    def __init__(
        self,
        unusual_change_threshold: Decimal = DEFAULT_UNUSUAL_CHANGE_THRESHOLD,
    ) -> None:
        self.unusual_change_threshold = unusual_change_threshold

    def validate(
        self,
        records: List[ParsedPricingRecord],
        existing_active: Optional[Mapping[PricingKey, ExistingActiveRate]] = None,
    ) -> ValidationResult:
        existing_map = existing_active or {}
        result = ValidationResult()
        seen_keys: Dict[PricingKey, ParsedPricingRecord] = {}

        for rec in records:
            # 1. Completeness checks
            if not rec.model_id or not rec.model_id.strip():
                result.rejected.append(
                    ValidatedPricingItem(record=rec, status="REJECTED", reason="Missing model_id")
                )
                continue

            if rec.input_price_per_m is None or rec.output_price_per_m is None:
                result.rejected.append(
                    ValidatedPricingItem(
                        record=rec,
                        status="REJECTED",
                        reason="Incomplete pricing: missing input_price_per_m or output_price_per_m",
                    )
                )
                continue

            # 2. Numeric sanity checks
            if not rec.input_price_per_m.is_finite() or not rec.output_price_per_m.is_finite():
                result.rejected.append(
                    ValidatedPricingItem(record=rec, status="REJECTED", reason="Non-finite price value")
                )
                continue

            if rec.input_price_per_m < Decimal("0") or rec.output_price_per_m < Decimal("0"):
                result.rejected.append(
                    ValidatedPricingItem(record=rec, status="REJECTED", reason="Negative price value")
                )
                continue

            if rec.cached_input_price_per_m is not None:
                if not rec.cached_input_price_per_m.is_finite() or rec.cached_input_price_per_m < Decimal("0"):
                    result.rejected.append(
                        ValidatedPricingItem(
                            record=rec,
                            status="REJECTED",
                            reason="Invalid cached_input_price_per_m",
                        )
                    )
                    continue
                if rec.cached_input_price_per_m > rec.input_price_per_m:
                    result.rejected.append(
                        ValidatedPricingItem(
                            record=rec,
                            status="REJECTED",
                            reason="Invalid cached_input_price_per_m exceeds input_price_per_m",
                        )
                    )
                    continue

            # 3. Duplicate detection within the same batch
            key = _record_key(rec)
            if key in seen_keys:
                result.rejected.append(
                    ValidatedPricingItem(
                        record=rec,
                        status="REJECTED",
                        reason=f"Duplicate pricing entry in batch for {key}",
                    )
                )
                continue
            seen_keys[key] = rec

            # 4. Comparison against existing active verified pricing
            prev = existing_map.get(key)
            if prev is None:
                result.verified.append(
                    ValidatedPricingItem(
                        record=rec,
                        status="VERIFIED",
                        reason="New model pricing discovered",
                        is_new_model=True,
                    )
                )
                continue

            in_same = rec.input_price_per_m == prev.input_price_per_m
            out_same = rec.output_price_per_m == prev.output_price_per_m
            cached_same = rec.cached_input_price_per_m == prev.cached_input_price_per_m
            if in_same and out_same and cached_same:
                result.unchanged.append(
                    ValidatedPricingItem(
                        record=rec,
                        status="UNCHANGED",
                        reason="Prices match current verified version",
                    )
                )
                continue

            # 5. Unusual price change detection -> require admin approval
            unusual_reasons: List[str] = []
            for label, old_v, new_v in (
                ("input", prev.input_price_per_m, rec.input_price_per_m),
                ("output", prev.output_price_per_m, rec.output_price_per_m),
                ("cached_input", prev.cached_input_price_per_m, rec.cached_input_price_per_m),
            ):
                delta = _relative_delta(old_v, new_v)
                if delta is not None and delta > self.unusual_change_threshold:
                    pct = (delta * Decimal("100")).quantize(Decimal("0.1"))
                    unusual_reasons.append(f"{label} changed {old_v} -> {new_v} ({pct}%)")

            if unusual_reasons:
                result.pending_approval.append(
                    ValidatedPricingItem(
                        record=rec,
                        status="PENDING_APPROVAL",
                        reason="Unusual price change requires admin approval: " + "; ".join(unusual_reasons),
                    )
                )
            else:
                result.verified.append(
                    ValidatedPricingItem(
                        record=rec,
                        status="VERIFIED",
                        reason="Verified price update within threshold",
                    )
                )

        return result
