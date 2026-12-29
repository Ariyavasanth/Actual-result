"""
Deterministic fetcher for official OpenAI API pricing documentation.
"""

from __future__ import annotations

import logging
import os
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Optional, Tuple

import httpx

logger = logging.getLogger(__name__)

PRIMARY_OPENAI_PRICING_URL = "https://developers.openai.com/api/docs/pricing"
DEFAULT_HTTP_TIMEOUT_SECONDS = 20.0


@dataclass(frozen=True)
class FetchResult:
    """Result of a pricing retrieval attempt."""

    success: bool
    source_url: str
    final_url: Optional[str]
    retrieved_at_utc: datetime
    status_code: Optional[int]
    content: str
    method: str
    error_message: Optional[str] = None


class PricingFetcher:
    """Retrieves official OpenAI pricing HTML/content deterministically."""

    def __init__(
        self,
        urls: Optional[Tuple[str, ...]] = None,
        timeout_seconds: float = DEFAULT_HTTP_TIMEOUT_SECONDS,
        enable_playwright_fallback: bool = True,
    ) -> None:
        if urls:
            self.urls = urls
        else:
            env_url = (os.getenv("OPENAI_PRICING_DOCS_URL") or "").strip()
            self.urls = (env_url,) if env_url else (PRIMARY_OPENAI_PRICING_URL,)
        self.timeout_seconds = timeout_seconds
        self.enable_playwright_fallback = enable_playwright_fallback

    def fetch(self) -> FetchResult:
        """
        Attempts to retrieve pricing from the official OpenAI pricing page.
        Uses httpx first; falls back to Playwright only if HTML lacks tables
        and Playwright is available.
        """
        headers = {
            "User-Agent": (
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
                "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
            ),
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.9",
        }

        last_error: Optional[str] = None
        last_status: Optional[int] = None

        for url in self.urls:
            retrieved_at = datetime.now(timezone.utc)
            try:
                resp = httpx.get(
                    url,
                    headers=headers,
                    timeout=self.timeout_seconds,
                    follow_redirects=True,
                )
                last_status = resp.status_code
                if resp.status_code == 200 and resp.text:
                    if "<table" in resp.text.lower():
                        logger.info(
                            "Pricing fetch succeeded via httpx: url=%s bytes=%d",
                            url,
                            len(resp.text),
                        )
                        return FetchResult(
                            success=True,
                            source_url=url,
                            final_url=str(resp.url),
                            retrieved_at_utc=retrieved_at,
                            status_code=resp.status_code,
                            content=resp.text,
                            method="httpx",
                        )

                    # Page returned 200 without HTML tables; try Playwright if enabled
                    if self.enable_playwright_fallback:
                        pw_result = self._fetch_with_playwright(url)
                        if pw_result.success:
                            return pw_result
                        last_error = pw_result.error_message or "HTML lacked pricing tables"
                    else:
                        last_error = "Retrieved document contained no HTML pricing tables"
                else:
                    last_error = f"HTTP {resp.status_code} from {url}"
            except Exception as exc:
                last_error = f"{type(exc).__name__}: {exc}"
                logger.warning("Pricing fetch failed via httpx for %s: %s", url, last_error)

            if self.enable_playwright_fallback and last_status != 200:
                pw_result = self._fetch_with_playwright(url)
                if pw_result.success:
                    return pw_result

        retrieved_at = datetime.now(timezone.utc)
        logger.error("All pricing retrieval attempts failed: %s", last_error)
        return FetchResult(
            success=False,
            source_url=self.urls[0],
            final_url=None,
            retrieved_at_utc=retrieved_at,
            status_code=last_status,
            content="",
            method="httpx",
            error_message=last_error or "Unknown retrieval error",
        )

    def _fetch_with_playwright(self, url: str) -> FetchResult:
        """Optional Playwright fallback for JS-rendered pages."""
        retrieved_at = datetime.now(timezone.utc)
        try:
            from playwright.sync_api import sync_playwright  # type: ignore
        except ImportError:
            return FetchResult(
                success=False,
                source_url=url,
                final_url=None,
                retrieved_at_utc=retrieved_at,
                status_code=None,
                content="",
                method="playwright",
                error_message="Playwright is not installed",
            )

        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(headless=True)
                try:
                    page = browser.new_page()
                    page.goto(url, wait_until="networkidle", timeout=int(self.timeout_seconds * 1000))
                    page.wait_for_selector("table", timeout=10000)
                    html_content = page.content()
                    final_url = page.url
                finally:
                    browser.close()

            if html_content and "<table" in html_content.lower():
                logger.info("Pricing fetch succeeded via playwright: url=%s", url)
                return FetchResult(
                    success=True,
                    source_url=url,
                    final_url=final_url,
                    retrieved_at_utc=retrieved_at,
                    status_code=200,
                    content=html_content,
                    method="playwright",
                )
            return FetchResult(
                success=False,
                source_url=url,
                final_url=final_url,
                retrieved_at_utc=retrieved_at,
                status_code=200,
                content="",
                method="playwright",
                error_message="Playwright rendered page contained no pricing tables",
            )
        except Exception as exc:
            err = f"Playwright error: {exc}"
            logger.warning("Pricing fetch failed via playwright for %s: %s", url, err)
            return FetchResult(
                success=False,
                source_url=url,
                final_url=None,
                retrieved_at_utc=retrieved_at,
                status_code=None,
                content="",
                method="playwright",
                error_message=err,
            )
