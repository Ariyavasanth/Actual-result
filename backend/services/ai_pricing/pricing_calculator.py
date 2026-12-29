"""
Centralized Decimal cost calculator for AI API transactions.

Uses actual API-reported token counts (prompt, cached input, completion) and
verified AIModelPricingVersion rates with DECIMAL(28, 12) precision.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal, ROUND_DOWN, ROUND_HALF_EVEN
from typing import Any, Dict, List, Optional

from sqlalchemy.orm import Session

from db.models import AIModelPricingVersion
from services.ai_pricing.pricing_manager import PricingManager

ONE_MILLION = Decimal("1000000")
COST_QUANTUM = Decimal("0.000000000001")  # 10^-12 for SQL Server DECIMAL(28, 12)


@dataclass(frozen=True)
class ExtractedTokenUsage:
    """Actual token counts extracted strictly from an OpenAI API response."""

    usage_present: bool
    prompt_tokens: int
    normal_input_tokens: int
    cached_input_tokens: int
    completion_tokens: int
    total_tokens: int
    missing_reason: Optional[str] = None


@dataclass(frozen=True)
class CostCalculationResult:
    """Immutable calculation result for a single AI request."""

    cost_status: str  # 'CALCULATED', 'PENDING_PRICING', 'USAGE_MISSING', 'LEGACY_UNPRICED'
    pricing_version_id: Optional[str]
    provider: str
    model_id: Optional[str]
    processing_tier: str
    context_tier: Optional[str]
    prompt_tokens: int
    normal_input_tokens: int
    cached_input_tokens: int
    completion_tokens: int
    total_tokens: int
    applied_input_rate: Optional[Decimal]
    applied_output_rate: Optional[Decimal]
    applied_cached_input_rate: Optional[Decimal]
    input_cost_usd: Optional[Decimal]
    cached_input_cost_usd: Optional[Decimal]
    output_cost_usd: Optional[Decimal]
    total_cost_usd: Optional[Decimal]
    unavailable_reason: Optional[str] = None


@dataclass(frozen=True)
class PageCostAllocation:
    """Reconciled per-page token and USD cost allocation."""

    page_number: int
    input_tokens: int
    cached_input_tokens: int
    output_tokens: int
    total_tokens: int
    input_cost_usd: Optional[Decimal]
    cached_input_cost_usd: Optional[Decimal]
    output_cost_usd: Optional[Decimal]
    total_cost_usd: Optional[Decimal]
    cost_status: str


def extract_api_token_usage(response_json: Any) -> ExtractedTokenUsage:
    """
    Extracts actual API-reported token usage from an OpenAI response dict.
    Never estimates or fabricates tokens from text/character length.
    """
    if not isinstance(response_json, dict):
        return ExtractedTokenUsage(
            usage_present=False,
            prompt_tokens=0,
            normal_input_tokens=0,
            cached_input_tokens=0,
            completion_tokens=0,
            total_tokens=0,
            missing_reason="API response payload is not a valid JSON object",
        )

    usage = response_json.get("usage")
    if not isinstance(usage, dict) or not usage:
        return ExtractedTokenUsage(
            usage_present=False,
            prompt_tokens=0,
            normal_input_tokens=0,
            cached_input_tokens=0,
            completion_tokens=0,
            total_tokens=0,
            missing_reason="OpenAI API response did not include token usage",
        )

    raw_in = usage.get("prompt_tokens")
    if raw_in is None:
        raw_in = usage.get("input_tokens")

    raw_out = usage.get("completion_tokens")
    if raw_out is None:
        raw_out = usage.get("output_tokens")

    if raw_in is None and raw_out is None:
        return ExtractedTokenUsage(
            usage_present=False,
            prompt_tokens=0,
            normal_input_tokens=0,
            cached_input_tokens=0,
            completion_tokens=0,
            total_tokens=0,
            missing_reason="OpenAI API usage object omitted prompt_tokens and completion_tokens",
        )

    try:
        prompt_tokens = int(raw_in if raw_in is not None else 0)
        completion_tokens = int(raw_out if raw_out is not None else 0)
        raw_total = usage.get("total_tokens")
        total_tokens = int(raw_total) if raw_total is not None else (prompt_tokens + completion_tokens)
    except (TypeError, ValueError):
        return ExtractedTokenUsage(
            usage_present=False,
            prompt_tokens=0,
            normal_input_tokens=0,
            cached_input_tokens=0,
            completion_tokens=0,
            total_tokens=0,
            missing_reason="OpenAI API usage object contained non-integer token counts",
        )

    if prompt_tokens < 0 or completion_tokens < 0 or total_tokens < 0:
        return ExtractedTokenUsage(
            usage_present=False,
            prompt_tokens=0,
            normal_input_tokens=0,
            cached_input_tokens=0,
            completion_tokens=0,
            total_tokens=0,
            missing_reason="OpenAI API usage object contained negative token counts",
        )

    details = usage.get("prompt_tokens_details") or usage.get("input_tokens_details") or {}
    raw_cached = 0
    if isinstance(details, dict) and details.get("cached_tokens") is not None:
        try:
            raw_cached = int(details.get("cached_tokens") or 0)
        except (TypeError, ValueError):
            raw_cached = 0

    # OpenAI prompt_tokens includes cached_tokens; clamp safely so normal_input >= 0
    cached_input_tokens = max(0, min(prompt_tokens, raw_cached))
    normal_input_tokens = prompt_tokens - cached_input_tokens

    return ExtractedTokenUsage(
        usage_present=True,
        prompt_tokens=prompt_tokens,
        normal_input_tokens=normal_input_tokens,
        cached_input_tokens=cached_input_tokens,
        completion_tokens=completion_tokens,
        total_tokens=total_tokens,
    )


def _to_decimal(val: Any) -> Decimal:
    return Decimal(str(val))


def _quantize_cost(val: Decimal) -> Decimal:
    return val.quantize(COST_QUANTUM, rounding=ROUND_HALF_EVEN)


class PricingCalculator:
    """Calculates DECIMAL(28, 12) USD costs using verified pricing versions."""

    @staticmethod
    def calculate_from_version(
        usage: ExtractedTokenUsage,
        version: Optional[AIModelPricingVersion],
        model_id: Optional[str],
        provider: str = "openai",
        processing_tier: str = "standard",
    ) -> CostCalculationResult:
        if not usage.usage_present:
            return CostCalculationResult(
                cost_status="USAGE_MISSING",
                pricing_version_id=None,
                provider=provider,
                model_id=model_id,
                processing_tier=processing_tier,
                context_tier=None,
                prompt_tokens=0,
                normal_input_tokens=0,
                cached_input_tokens=0,
                completion_tokens=0,
                total_tokens=0,
                applied_input_rate=None,
                applied_output_rate=None,
                applied_cached_input_rate=None,
                input_cost_usd=None,
                cached_input_cost_usd=None,
                output_cost_usd=None,
                total_cost_usd=None,
                unavailable_reason=usage.missing_reason,
            )

        if version is None or version.verification_status != "VERIFIED":
            return CostCalculationResult(
                cost_status="PENDING_PRICING",
                pricing_version_id=None,
                provider=provider,
                model_id=model_id,
                processing_tier=processing_tier,
                context_tier=None,
                prompt_tokens=usage.prompt_tokens,
                normal_input_tokens=usage.normal_input_tokens,
                cached_input_tokens=usage.cached_input_tokens,
                completion_tokens=usage.completion_tokens,
                total_tokens=usage.total_tokens,
                applied_input_rate=None,
                applied_output_rate=None,
                applied_cached_input_rate=None,
                input_cost_usd=None,
                cached_input_cost_usd=None,
                output_cost_usd=None,
                total_cost_usd=None,
                unavailable_reason=f"Verified pricing unavailable for model '{model_id}' (tier='{processing_tier}')",
            )

        in_rate = _to_decimal(version.input_price_per_m)
        out_rate = _to_decimal(version.output_price_per_m)
        cached_rate = (
            _to_decimal(version.cached_input_price_per_m)
            if version.cached_input_price_per_m is not None
            else None
        )

        input_cost = _quantize_cost((Decimal(usage.normal_input_tokens) * in_rate) / ONE_MILLION)
        if usage.cached_input_tokens > 0 and cached_rate is not None:
            cached_cost = _quantize_cost((Decimal(usage.cached_input_tokens) * cached_rate) / ONE_MILLION)
        else:
            cached_cost = Decimal("0").quantize(COST_QUANTUM)
        output_cost = _quantize_cost((Decimal(usage.completion_tokens) * out_rate) / ONE_MILLION)
        total_cost = input_cost + cached_cost + output_cost

        return CostCalculationResult(
            cost_status="CALCULATED",
            pricing_version_id=str(version.pricing_version_id),
            provider=version.provider,
            model_id=version.model_id,
            processing_tier=version.processing_tier,
            context_tier=version.context_tier,
            prompt_tokens=usage.prompt_tokens,
            normal_input_tokens=usage.normal_input_tokens,
            cached_input_tokens=usage.cached_input_tokens,
            completion_tokens=usage.completion_tokens,
            total_tokens=usage.total_tokens,
            applied_input_rate=in_rate,
            applied_output_rate=out_rate,
            applied_cached_input_rate=cached_rate,
            input_cost_usd=input_cost,
            cached_input_cost_usd=cached_cost,
            output_cost_usd=output_cost,
            total_cost_usd=total_cost,
        )

    @staticmethod
    def calculate_for_response(
        session: Optional[Session],
        response_json: Any,
        provider: str = "openai",
        processing_tier: Optional[str] = None,
        context_tier: Optional[str] = None,
        request_timestamp: Optional[datetime] = None,
        existing_cost_status: Optional[str] = None,
    ) -> CostCalculationResult:
        """
        Resolves the applicable verified pricing version and calculates costs.
        Never recalculates LEGACY_UNPRICED historical transactions.
        """
        model_id = response_json.get("model") if isinstance(response_json, dict) else None
        eff_tier = (
            (processing_tier or (response_json.get("service_tier") if isinstance(response_json, dict) else None) or "standard")
            .strip()
            .lower()
        )
        if eff_tier in ("auto", "default"):
            eff_tier = "standard"

        if existing_cost_status == "LEGACY_UNPRICED":
            usage = extract_api_token_usage(response_json)
            return CostCalculationResult(
                cost_status="LEGACY_UNPRICED",
                pricing_version_id=None,
                provider=provider,
                model_id=model_id,
                processing_tier=eff_tier,
                context_tier=context_tier,
                prompt_tokens=usage.prompt_tokens,
                normal_input_tokens=usage.normal_input_tokens,
                cached_input_tokens=usage.cached_input_tokens,
                completion_tokens=usage.completion_tokens,
                total_tokens=usage.total_tokens,
                applied_input_rate=None,
                applied_output_rate=None,
                applied_cached_input_rate=None,
                input_cost_usd=None,
                cached_input_cost_usd=None,
                output_cost_usd=None,
                total_cost_usd=None,
                unavailable_reason="Historical LEGACY_UNPRICED transaction; never recalculated with current pricing",
            )

        usage = extract_api_token_usage(response_json)
        if not usage.usage_present:
            return PricingCalculator.calculate_from_version(
                usage=usage,
                version=None,
                model_id=model_id,
                provider=provider,
                processing_tier=eff_tier,
            )

        version: Optional[AIModelPricingVersion] = None
        if session is not None and model_id:
            if request_timestamp is not None:
                version = PricingManager.get_pricing_at_timestamp(
                    session,
                    model_id=model_id,
                    at_utc=request_timestamp,
                    provider=provider,
                    processing_tier=eff_tier,
                    context_tier=context_tier or "default",
                )
            else:
                version = PricingManager.get_active_pricing(
                    session,
                    model_id=model_id,
                    provider=provider,
                    processing_tier=eff_tier,
                    context_tier=context_tier,
                )

        return PricingCalculator.calculate_from_version(
            usage=usage,
            version=version,
            model_id=model_id,
            provider=provider,
            processing_tier=eff_tier,
        )

    @staticmethod
    def allocate_page_costs(
        cost_result: CostCalculationResult,
        page_numbers: List[int],
    ) -> List[PageCostAllocation]:
        """
        Allocates parent request tokens and DECIMAL(28, 12) costs across page_numbers
        so that SUM(page costs) == parent cost exactly down to 10^-12.
        """
        if not page_numbers:
            return []

        k = len(page_numbers)
        in_base, in_rem = divmod(cost_result.prompt_tokens, k)
        out_base, out_rem = divmod(cost_result.completion_tokens, k)
        c_base, c_rem = divmod(cost_result.cached_input_tokens, k)

        p_in_list = [in_base + (1 if i < in_rem else 0) for i in range(k)]
        p_out_list = [out_base + (1 if i < out_rem else 0) for i in range(k)]
        p_cached_list = [
            min(p_in_list[i], c_base + (1 if i < c_rem else 0))
            for i in range(k)
        ]

        if cost_result.cost_status != "CALCULATED":
            return [
                PageCostAllocation(
                    page_number=page_numbers[i],
                    input_tokens=p_in_list[i],
                    cached_input_tokens=p_cached_list[i],
                    output_tokens=p_out_list[i],
                    total_tokens=p_in_list[i] + p_out_list[i],
                    input_cost_usd=None,
                    cached_input_cost_usd=None,
                    output_cost_usd=None,
                    total_cost_usd=None,
                    cost_status=cost_result.cost_status,
                )
                for i in range(k)
            ]

        def _distribute_component(parent_total: Decimal, weights: List[int]) -> List[Decimal]:
            total_w = sum(weights)
            if total_w <= 0 or parent_total == Decimal("0"):
                return [Decimal("0").quantize(COST_QUANTUM) for _ in range(k)]
            floored = [
                ((parent_total * Decimal(w)) / Decimal(total_w)).quantize(COST_QUANTUM, rounding=ROUND_DOWN)
                for w in weights
            ]
            rem_quanta = int(((parent_total - sum(floored)) / COST_QUANTUM).to_integral_value())
            for idx in range(rem_quanta):
                floored[idx % k] += COST_QUANTUM
            return floored

        normal_weights = [p_in_list[i] - p_cached_list[i] for i in range(k)]
        in_costs = _distribute_component(cost_result.input_cost_usd or Decimal("0"), normal_weights)
        cached_costs = _distribute_component(cost_result.cached_input_cost_usd or Decimal("0"), p_cached_list)
        out_costs = _distribute_component(cost_result.output_cost_usd or Decimal("0"), p_out_list)

        return [
            PageCostAllocation(
                page_number=page_numbers[i],
                input_tokens=p_in_list[i],
                cached_input_tokens=p_cached_list[i],
                output_tokens=p_out_list[i],
                total_tokens=p_in_list[i] + p_out_list[i],
                input_cost_usd=in_costs[i],
                cached_input_cost_usd=cached_costs[i],
                output_cost_usd=out_costs[i],
                total_cost_usd=in_costs[i] + cached_costs[i] + out_costs[i],
                cost_status=cost_result.cost_status,
            )
            for i in range(k)
        ]
