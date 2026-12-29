"""
Deterministic parser for official OpenAI API pricing HTML documents.

Extracts model identifiers, input/output/cached-input USD per-1M-token rates
as exact Decimal values, processing tiers (standard, batch, flex, priority),
and context-length tiers (default, short, long) without using an LLM or guessing.
"""

from __future__ import annotations

import html as html_lib
import json
import re
from dataclasses import dataclass, field
from decimal import Decimal, InvalidOperation
from typing import Dict, List, Optional, Tuple


@dataclass(frozen=True)
class ParsedPricingRecord:
    """Normalized pricing record extracted deterministically from HTML."""

    provider: str
    model_id: str
    model_display_name: str
    processing_tier: str
    context_tier: str
    context_min_tokens: Optional[int]
    context_max_tokens: Optional[int]
    input_price_per_m: Optional[Decimal]
    output_price_per_m: Optional[Decimal]
    cached_input_price_per_m: Optional[Decimal]
    extra_rates: Dict[str, str] = field(default_factory=dict)
    is_deprecated: bool = False
    currency: str = "USD"


@dataclass
class ParseResult:
    """Output of PricingParser.parse()."""

    records: List[ParsedPricingRecord]
    tables_parsed: int
    warnings: List[str] = field(default_factory=list)


_MODEL_ID_PATTERN = re.compile(
    r"\b((?:gpt|o[1-9]|chatgpt|whisper|tts|dall-e|text-embedding|omni-moderation|computer-use)[a-z0-9._-]*)\b",
    re.IGNORECASE,
)
_DOLLAR_PATTERN = re.compile(r"\$\s*([0-9]+(?:\.[0-9]+)?)")
_SHORT_LONG_PATTERN = re.compile(
    r"short\s*\$\s*([0-9]+(?:\.[0-9]+)?)\s+long\s*\$\s*([0-9]+(?:\.[0-9]+)?)",
    re.IGNORECASE,
)


def _clean_html(fragment: str) -> str:
    no_tags = re.sub(r"<[^>]+>", " ", fragment)
    unescaped = html_lib.unescape(no_tags)
    return re.sub(r"\s+", " ", unescaped).strip()


def _normalize_model_id(raw_name: str) -> Tuple[str, bool]:
    cleaned = re.sub(r"\s+", " ", (raw_name or "")).strip()
    is_deprecated = bool(re.search(r"\bdeprecated\b", cleaned, re.IGNORECASE))
    # Remove trailing "Deprecated" badge text
    without_badge = re.sub(r"\bdeprecated\b", "", cleaned, flags=re.IGNORECASE).strip()
    m = _MODEL_ID_PATTERN.search(without_badge)
    if m:
        model_id = m.group(1).lower().strip(".")
    else:
        model_id = without_badge.lower().strip()
    if "/" in model_id:
        model_id = model_id.split("/")[-1]
    if ":" in model_id:
        model_id = model_id.split(":")[0]
    return model_id, is_deprecated


def _parse_single_usd(cell_text: str) -> Optional[Decimal]:
    text = (cell_text or "").strip()
    if not text or text in ("-", "—", "N/A", "n/a"):
        return None
    if text.lower() == "free":
        return Decimal("0")
    # Ignore per-minute / per-call / per-character non-token unit cells
    if re.search(r"/\s*(minute|min|1k calls|gb-day|character|image|second)", text, re.IGNORECASE):
        return None
    m = _DOLLAR_PATTERN.search(text)
    if not m:
        return None
    try:
        return Decimal(m.group(1))
    except InvalidOperation:
        return None


def _parse_context_cell(cell_text: str) -> Dict[str, Optional[Decimal]]:
    """
    Parses a pricing cell that may contain either a single price ('$2.50')
    or context-tiered prices ('Short $8.00 Long $16.00').
    """
    text = (cell_text or "").strip()
    if not text or text in ("-", "—", "N/A", "n/a"):
        return {}
    if text.lower() == "free":
        return {"default": Decimal("0")}
    m_sl = _SHORT_LONG_PATTERN.search(text)
    if m_sl:
        try:
            return {
                "short": Decimal(m_sl.group(1)),
                "long": Decimal(m_sl.group(2)),
            }
        except InvalidOperation:
            return {}
    single = _parse_single_usd(text)
    if single is not None:
        return {"default": single}
    return {}


def _extract_table_rows(table_html: str) -> List[List[str]]:
    rows: List[List[str]] = []
    for tr_html in re.findall(r"<tr\b[^>]*>(.*?)</tr>", table_html, flags=re.IGNORECASE | re.DOTALL):
        cells = re.findall(r"<t[hd]\b[^>]*>(.*?)</t[hd]>", tr_html, flags=re.IGNORECASE | re.DOTALL)
        if cells:
            rows.append([_clean_html(c) for c in cells])
    return rows


def _find_header_row(rows: List[List[str]]) -> Tuple[int, List[str]]:
    """
    Finds the actual column header row (handles 2-row headers where row 0
    is a group banner like ['', 'Prompt caching']).
    """
    for idx in range(min(3, len(rows))):
        lowered = [c.lower() for c in rows[idx]]
        has_model = any("model" in c for c in lowered)
        has_input = any("input" in c for c in lowered)
        if has_model and has_input:
            return idx, lowered
    return -1, []


class PricingParser:
    """Deterministic parser for OpenAI API pricing tables."""

    def parse(self, html_content: str) -> ParseResult:
        if not html_content or not html_content.strip():
            return ParseResult(records=[], tables_parsed=0, warnings=["Empty HTML content"])

        records: List[ParsedPricingRecord] = []
        warnings: List[str] = []
        tables_parsed = 0
        seen_table_spans = set()

        # 1. Parse Astro Island TextTokenPricingTables blocks (carry explicit processing tier)
        island_pat = re.compile(
            r"<astro-island\b([^>]*)>(.*?)</astro-island>",
            flags=re.IGNORECASE | re.DOTALL,
        )
        for m in island_pat.finditer(html_content):
            attrs = m.group(1)
            body = m.group(2)
            if "TextTokenPricingTables" not in attrs:
                continue
            tier = self._extract_island_tier(attrs) or "standard"
            for tbl_m in re.finditer(r"<table\b[^>]*>(.*?)</table>", body, flags=re.IGNORECASE | re.DOTALL):
                abs_span = (m.start(2) + tbl_m.start(), m.start(2) + tbl_m.end())
                seen_table_spans.add(abs_span)
                parsed_rows = self._parse_token_table(
                    tbl_m.group(1),
                    default_tier=tier,
                    warnings=warnings,
                )
                records.extend(parsed_rows)
                tables_parsed += 1

        # 2. Parse any remaining HTML tables outside TextTokenPricingTables
        for tbl_m in re.finditer(r"<table\b[^>]*>(.*?)</table>", html_content, flags=re.IGNORECASE | re.DOTALL):
            if tbl_m.span() in seen_table_spans:
                continue
            # Check if this table is inside a span already parsed
            if any(s <= tbl_m.start() and tbl_m.end() <= e for (s, e) in seen_table_spans):
                continue
            parsed_rows = self._parse_token_table(
                tbl_m.group(1),
                default_tier="standard",
                warnings=warnings,
                require_text_or_direct=True,
            )
            if parsed_rows:
                records.extend(parsed_rows)
                tables_parsed += 1

        return ParseResult(records=records, tables_parsed=tables_parsed, warnings=warnings)

    @staticmethod
    def _extract_island_tier(attrs: str) -> Optional[str]:
        pm = re.search(r"""props=(?:"([^"]+)"|'([^']+)')""", attrs)
        if not pm:
            return None
        raw_props = pm.group(1) if pm.group(1) is not None else pm.group(2)
        try:
            props_data = json.loads(html_lib.unescape(raw_props))
            tier_val = props_data.get("tier")
            if isinstance(tier_val, list) and len(tier_val) >= 2 and isinstance(tier_val[1], str):
                return tier_val[1].strip().lower()
            if isinstance(tier_val, str):
                return tier_val.strip().lower()
        except Exception:
            return None
        return None

    def _parse_token_table(
        self,
        table_html: str,
        default_tier: str,
        warnings: List[str],
        require_text_or_direct: bool = False,
    ) -> List[ParsedPricingRecord]:
        rows = _extract_table_rows(table_html)
        hdr_idx, headers = _find_header_row(rows)
        if hdr_idx < 0:
            return []

        # Skip Fine-tuning tables (they have a "Training" column) so they don't collide with inference rates
        if any("training" in h for h in headers):
            return []

        model_idx = next((i for i, h in enumerate(headers) if h == "model" or "model" in h), None)
        input_idx = next((i for i, h in enumerate(headers) if "input" in h and "cached" not in h), None)
        output_idx = next((i for i, h in enumerate(headers) if "output" in h), None)
        cached_idx = next((i for i, h in enumerate(headers) if "cached" in h), None)
        modality_idx = next((i for i, h in enumerate(headers) if "modality" in h), None)
        category_idx = next((i for i, h in enumerate(headers) if "category" in h), None)

        if model_idx is None or input_idx is None or output_idx is None:
            return []

        extra_cols = [
            (i, headers[i].replace(" ", "_"))
            for i in range(len(headers))
            if i not in {model_idx, input_idx, output_idx, cached_idx, modality_idx, category_idx}
            and headers[i]
        ]

        out: List[ParsedPricingRecord] = []
        current_model_raw = ""

        for row in rows[hdr_idx + 1 :]:
            # GroupedPricingTable sub-rows omit the repeated model cell (len(row) == len(headers) - 1)
            row_offset = 0
            if len(row) == len(headers) - 1 and current_model_raw and model_idx == 0:
                eff_row = [current_model_raw] + row
                row_offset = 0
            elif len(row) == len(headers):
                eff_row = row
                current_model_raw = row[model_idx]
            else:
                continue

            model_raw = eff_row[model_idx].strip()
            if not model_raw:
                continue

            modality = eff_row[modality_idx].strip().lower() if modality_idx is not None else ""
            category = eff_row[category_idx].strip() if category_idx is not None else ""

            if require_text_or_direct and modality and modality != "text":
                # Keep non-text modalities tagged under modality processing_tier so they don't collide
                tier = f"{default_tier}_{modality}"
            else:
                tier = default_tier

            model_id, is_deprecated = _normalize_model_id(model_raw)
            if not model_id:
                continue

            in_map = _parse_context_cell(eff_row[input_idx + row_offset])
            out_map = _parse_context_cell(eff_row[output_idx + row_offset])
            cached_map = _parse_context_cell(eff_row[cached_idx + row_offset]) if cached_idx is not None else {}

            # If a row has '-' for output or input (e.g. text-only row in image table), skip or emit with None for validator
            all_ctx_keys = sorted(set(in_map.keys()) | set(out_map.keys()))
            if not all_ctx_keys:
                # Emit incomplete record so validator can explicitly reject/track it if it's a real model row
                if _MODEL_ID_PATTERN.search(model_id):
                    out.append(
                        ParsedPricingRecord(
                            provider="openai",
                            model_id=model_id,
                            model_display_name=model_raw,
                            processing_tier=tier,
                            context_tier="default",
                            context_min_tokens=None,
                            context_max_tokens=None,
                            input_price_per_m=None,
                            output_price_per_m=None,
                            cached_input_price_per_m=None,
                            extra_rates={"category": category} if category else {},
                            is_deprecated=is_deprecated,
                        )
                    )
                continue

            extra_base: Dict[str, str] = {}
            if category:
                extra_base["category"] = category
            if modality:
                extra_base["modality"] = modality
            for e_idx, e_name in extra_cols:
                val_str = eff_row[e_idx].strip()
                if val_str and val_str != "-":
                    extra_base[e_name] = val_str

            for ctx in all_ctx_keys:
                in_price = in_map.get(ctx)
                out_price = out_map.get(ctx)
                cached_price = cached_map.get(ctx)
                out.append(
                    ParsedPricingRecord(
                        provider="openai",
                        model_id=model_id,
                        model_display_name=model_raw,
                        processing_tier=tier,
                        context_tier=ctx,
                        context_min_tokens=None,
                        context_max_tokens=None,
                        input_price_per_m=in_price,
                        output_price_per_m=out_price,
                        cached_input_price_per_m=cached_price,
                        extra_rates=dict(extra_base),
                        is_deprecated=is_deprecated,
                    )
                )

        return out
