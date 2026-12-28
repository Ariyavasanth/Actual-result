"""
Live OpenAI API pricing fetcher and cache.

Fetches verified per-1M-token input and output USD rates directly from OpenAI's
official pricing documentation, caches them with a configurable refresh interval,
and repeatedly checks for updated prices in the background and on stale reads.
"""

from __future__ import annotations

import html as html_lib
import json
import os
import re
import threading
import time
from pathlib import Path
from typing import Dict, Optional, Tuple

import httpx
from dotenv import dotenv_values

DEFAULT_OPENAI_PRICING_URLS = (
    "https://developers.openai.com/api/docs/pricing",
    "https://openai.com/api/pricing/",
)
DEFAULT_REFRESH_SECONDS = 3600  # Re-check OpenAI pricing docs every 1 hour
_HTTP_TIMEOUT_SECONDS = 15.0

_CACHE_FILE = Path(__file__).resolve().parents[1] / "static" / "cache" / "openai_pricing_cache.json"

_lock = threading.Lock()
_cached_prices: Dict[str, Tuple[float, float]] = {}
_last_checked_mono: float = 0.0
_last_updated_utc: Optional[str] = None
_last_source_url: Optional[str] = None
_daemon_started: bool = False


def _get_refresh_seconds() -> int:
    raw = os.getenv("OPENAI_PRICING_REFRESH_SECONDS")
    if raw:
        try:
            val = int(raw)
            if val >= 60:
                return val
        except ValueError:
            pass
    return DEFAULT_REFRESH_SECONDS


def _get_pricing_urls() -> Tuple[str, ...]:
    raw = (os.getenv("OPENAI_PRICING_DOCS_URLS") or "").strip()
    if raw:
        urls = tuple(u.strip() for u in raw.split(",") if u.strip())
        if urls:
            return urls
    return DEFAULT_OPENAI_PRICING_URLS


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


def _normalize_model_key(model_name: str) -> str:
    key = (model_name or "").strip().lower()
    if "/" in key:
        key = key.split("/")[-1]
    if ":" in key:
        key = key.split(":")[0]
    return key


def _strip_date_suffix(model_key: str) -> str:
    return re.sub(r"-\d{4}-\d{2}-\d{2}$", "", model_key)


def _extract_usd_amount(text: str) -> Optional[float]:
    if not text:
        return None
    m = re.search(r"\$\s*([0-9]+(?:\.[0-9]+)?)", text)
    if not m:
        return None
    try:
        return float(m.group(1))
    except ValueError:
        return None


def _clean_html_text(fragment: str) -> str:
    no_tags = re.sub(r"<[^>]+>", " ", fragment)
    unescaped = html_lib.unescape(no_tags)
    return re.sub(r"\s+", " ", unescaped).strip()


def _parse_html_tables(html_content: str) -> Dict[str, Tuple[float, float]]:
    """Extracts (input_per_m, output_per_m) from HTML pricing tables."""
    prices: Dict[str, Tuple[float, float]] = {}
    table_matches = re.findall(r"<table\b[^>]*>(.*?)</table>", html_content, flags=re.IGNORECASE | re.DOTALL)
    for table_html in table_matches:
        rows = re.findall(r"<tr\b[^>]*>(.*?)</tr>", table_html, flags=re.IGNORECASE | re.DOTALL)
        if not rows:
            continue

        header_cells = re.findall(r"<t[hd]\b[^>]*>(.*?)</t[hd]>", rows[0], flags=re.IGNORECASE | re.DOTALL)
        headers = [_clean_html_text(c).lower() for c in header_cells]

        model_idx = next((i for i, h in enumerate(headers) if "model" in h), 0)
        input_idx = next(
            (i for i, h in enumerate(headers) if "input" in h and "cached" not in h),
            None,
        )
        output_idx = next((i for i, h in enumerate(headers) if "output" in h), None)

        if input_idx is None or output_idx is None:
            continue

        for row_html in rows[1:]:
            cells = re.findall(r"<t[hd]\b[^>]*>(.*?)</t[hd]>", row_html, flags=re.IGNORECASE | re.DOTALL)
            if len(cells) <= max(model_idx, input_idx, output_idx):
                continue
            model_raw = _clean_html_text(cells[model_idx])
            model_key = _normalize_model_key(model_raw)
            if not model_key or not re.search(r"(?:gpt|o1|o3|o4|chatgpt|whisper|tts|dall|embedding)", model_key):
                continue
            in_rate = _extract_usd_amount(_clean_html_text(cells[input_idx]))
            out_rate = _extract_usd_amount(_clean_html_text(cells[output_idx]))
            if in_rate is not None and out_rate is not None:
                prices[model_key] = (in_rate, out_rate)
    return prices


def _parse_embedded_json(html_content: str) -> Dict[str, Tuple[float, float]]:
    """Extracts pricing from embedded JSON blobs (e.g. __NEXT_DATA__ or RSC payloads)."""
    prices: Dict[str, Tuple[float, float]] = {}

    def _walk(node):
        if isinstance(node, dict):
            model_val = node.get("model") or node.get("id") or node.get("slug") or node.get("name")
            in_val = node.get("input") or node.get("input_price") or node.get("inputPrice") or node.get("prompt")
            out_val = node.get("output") or node.get("output_price") or node.get("outputPrice") or node.get("completion")
            if isinstance(model_val, str) and in_val is not None and out_val is not None:
                try:
                    in_f = float(str(in_val).replace("$", "").strip())
                    out_f = float(str(out_val).replace("$", "").strip())
                    mkey = _normalize_model_key(model_val)
                    if mkey and re.search(r"(?:gpt|o1|o3|o4|chatgpt)", mkey):
                        prices[mkey] = (in_f, out_f)
                except (ValueError, TypeError):
                    pass
            for v in node.values():
                _walk(v)
        elif isinstance(node, list):
            for item in node:
                _walk(item)

    for m in re.finditer(r"<script[^>]*type=[\"']application/json[\"'][^>]*>(.*?)</script>", html_content, flags=re.IGNORECASE | re.DOTALL):
        try:
            data = json.loads(m.group(1))
            _walk(data)
        except Exception:
            continue
    return prices


def _parse_text_lines(html_content: str) -> Dict[str, Tuple[float, float]]:
    """Fallback text-line parser for markdown/plain pricing tables."""
    prices: Dict[str, Tuple[float, float]] = {}
    cleaned = _clean_html_text(re.sub(r"<(br|tr|/tr|/p|/div|li)\b[^>]*>", "\n", html_content, flags=re.IGNORECASE))
    model_pat = re.compile(r"\b((?:gpt|o1|o3|o4|chatgpt)-[a-z0-9._-]+)\b", flags=re.IGNORECASE)
    dollar_pat = re.compile(r"\$\s*([0-9]+(?:\.[0-9]+)?)")

    for line in cleaned.splitlines():
        m_mod = model_pat.search(line)
        if not m_mod:
            continue
        dollars = dollar_pat.findall(line[m_mod.end():])
        if len(dollars) >= 2:
            try:
                in_rate = float(dollars[0])
                out_rate = float(dollars[-1])
                prices[_normalize_model_key(m_mod.group(1))] = (in_rate, out_rate)
            except ValueError:
                continue
    return prices


def parse_openai_pricing_document(content: str) -> Dict[str, Tuple[float, float]]:
    """Parses model -> (input_per_1m_usd, output_per_1m_usd) from OpenAI pricing HTML/text."""
    if not content:
        return {}
    merged: Dict[str, Tuple[float, float]] = {}
    merged.update(_parse_text_lines(content))
    merged.update(_parse_embedded_json(content))
    merged.update(_parse_html_tables(content))
    return merged


def _load_disk_cache() -> None:
    global _cached_prices, _last_updated_utc, _last_source_url
    try:
        if not _CACHE_FILE.exists():
            return
        raw = json.loads(_CACHE_FILE.read_text(encoding="utf-8"))
        prices_raw = raw.get("prices") or {}
        loaded: Dict[str, Tuple[float, float]] = {}
        for k, v in prices_raw.items():
            if isinstance(v, (list, tuple)) and len(v) == 2:
                loaded[str(k).lower()] = (float(v[0]), float(v[1]))
        if loaded:
            _cached_prices = loaded
            _last_updated_utc = raw.get("updated_utc")
            _last_source_url = raw.get("source_url")
    except Exception:
        pass


def _save_disk_cache(prices: Dict[str, Tuple[float, float]], updated_utc: str, source_url: str) -> None:
    try:
        _CACHE_FILE.parent.mkdir(parents=True, exist_ok=True)
        payload = {
            "updated_utc": updated_utc,
            "source_url": source_url,
            "prices": {k: [v[0], v[1]] for k, v in prices.items()},
        }
        _CACHE_FILE.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    except Exception:
        pass


def refresh_openai_pricing(force: bool = False) -> Dict[str, Tuple[float, float]]:
    """
    Fetches verified pricing from OpenAI's official pricing documentation.
    Thread-safe and rate-limited by OPENAI_PRICING_REFRESH_SECONDS unless force=True.
    """
    global _cached_prices, _last_checked_mono, _last_updated_utc, _last_source_url

    with _lock:
        now_mono = time.monotonic()
        refresh_sec = _get_refresh_seconds()
        if not _cached_prices:
            _load_disk_cache()

        if not force and _last_checked_mono > 0 and (now_mono - _last_checked_mono) < refresh_sec:
            return dict(_cached_prices)

        _last_checked_mono = now_mono

    fetched_prices: Dict[str, Tuple[float, float]] = {}
    used_url: Optional[str] = None
    headers = {
        "User-Agent": "Mozilla/5.0 (compatible; ActualResultPricingSync/1.0)",
        "Accept": "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
    }

    for url in _get_pricing_urls():
        try:
            resp = httpx.get(url, headers=headers, timeout=_HTTP_TIMEOUT_SECONDS, follow_redirects=True)
            if resp.status_code == 200 and resp.text:
                parsed = parse_openai_pricing_document(resp.text)
                if parsed:
                    fetched_prices = parsed
                    used_url = url
                    break
        except Exception as exc:
            print(f"[OpenAIPricing] Failed fetching {url}: {exc}", flush=True)

    if fetched_prices:
        updated_utc = time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
        with _lock:
            _cached_prices = fetched_prices
            _last_updated_utc = updated_utc
            _last_source_url = used_url
        _save_disk_cache(fetched_prices, updated_utc, used_url or "")

    with _lock:
        return dict(_cached_prices)


def start_pricing_refresh_daemon() -> None:
    """Starts a single background daemon thread that periodically refreshes OpenAI pricing."""
    global _daemon_started
    with _lock:
        if _daemon_started:
            return
        _daemon_started = True

    def _loop() -> None:
        while True:
            try:
                refresh_openai_pricing(force=True)
            except Exception as exc:
                print(f"[OpenAIPricing] Background refresh error: {exc}", flush=True)
            time.sleep(_get_refresh_seconds())

    t = threading.Thread(target=_loop, name="OpenAIPricingRefresh", daemon=True)
    t.start()


def get_model_token_rates(model: Optional[str] = None) -> Tuple[float, float]:
    """
    Returns (input_rate_per_1m_usd, output_rate_per_1m_usd) for the given model
    from the verified OpenAI pricing documentation cache (auto-refreshing if stale).
    Returns (0.0, 0.0) if live pricing for the model is unavailable.
    """
    start_pricing_refresh_daemon()
    prices = refresh_openai_pricing(force=False)
    if not prices:
        return 0.0, 0.0

    target = _normalize_model_key(model or _get_default_configured_model())
    if not target:
        return 0.0, 0.0

    if target in prices:
        return prices[target]

    stripped = _strip_date_suffix(target)
    if stripped in prices:
        return prices[stripped]

    # Prefix match fallback (e.g., "gpt-4o-mini-..." -> "gpt-4o-mini")
    for k in sorted(prices.keys(), key=len, reverse=True):
        if target.startswith(k) or stripped.startswith(k):
            return prices[k]

    return 0.0, 0.0


def get_pricing_metadata() -> dict:
    """Returns current pricing cache metadata for diagnostics/monitoring."""
    with _lock:
        return {
            "source_url": _last_source_url,
            "updated_utc": _last_updated_utc,
            "models_loaded": len(_cached_prices),
            "refresh_seconds": _get_refresh_seconds(),
        }
