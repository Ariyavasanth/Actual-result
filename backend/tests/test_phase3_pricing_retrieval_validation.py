import os
import sys
import unittest
from decimal import Decimal
from unittest.mock import MagicMock, patch

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from services.ai_pricing.pricing_fetcher import PricingFetcher
from services.ai_pricing.pricing_parser import ParsedPricingRecord, PricingParser
from services.ai_pricing.pricing_validator import (
    ExistingActiveRate,
    PricingValidator,
)


SAMPLE_HTML = """
<astro-island opts='{"name":"TextTokenPricingTables","value":true}' props='{"tier":[0,"standard"]}'>
  <table>
    <tr><th></th><th colspan="3">Prompt caching</th></tr>
    <tr><th>Model</th><th>Input</th><th>Output</th><th>Cached input</th><th>30m write</th></tr>
    <tr><td>gpt-4o</td><td>$2.50</td><td>$10.00</td><td>$1.25</td><td>-</td></tr>
    <tr><td>gpt-6.3-astra</td><td>Short $16.00 Long $32.00</td><td>Short $80.00 Long $120.00</td><td>Short $0.80 Long $1.60</td><td>Short $20.00 Long $40.00</td></tr>
    <tr><td>gpt-broken-incomplete</td><td>$1.00</td><td>-</td><td>-</td><td>-</td></tr>
  </table>
</astro-island>
<astro-island opts='{"name":"TextTokenPricingTables","value":true}' props='{"tier":[0,"batch"]}'>
  <table>
    <tr><th></th><th>Prompt caching</th></tr>
    <tr><th>Model</th><th>Input</th><th>Output</th><th>Cached input</th></tr>
    <tr><td>gpt-4o</td><td>$1.25</td><td>$5.00</td><td>$0.625</td></tr>
  </table>
</astro-island>
<table>
  <tr><th>Model</th><th>Training</th><th>Input</th><th>Output</th><th>Cached input</th></tr>
  <tr><td>gpt-4.1-2025-04-14 Deprecated</td><td>$25.00</td><td>$3.00</td><td>$12.00</td><td>$0.75</td></tr>
</table>
"""


class TestPricingFetcher(unittest.TestCase):
    @patch("services.ai_pricing.pricing_fetcher.httpx.get")
    def test_fetch_success_with_tables(self, mock_get):
        mock_resp = MagicMock(status_code=200, text=SAMPLE_HTML, url="https://developers.openai.com/api/docs/pricing")
        mock_get.return_value = mock_resp
        fetcher = PricingFetcher(enable_playwright_fallback=False)
        res = fetcher.fetch()
        self.assertTrue(res.success)
        self.assertEqual(res.method, "httpx")
        self.assertEqual(res.status_code, 200)
        self.assertIn("gpt-4o", res.content)

    @patch("services.ai_pricing.pricing_fetcher.httpx.get")
    def test_fetch_failure_preserves_error(self, mock_get):
        mock_get.side_effect = RuntimeError("Network unreachable")
        fetcher = PricingFetcher(enable_playwright_fallback=False)
        res = fetcher.fetch()
        self.assertFalse(res.success)
        self.assertEqual(res.content, "")
        self.assertIn("Network unreachable", res.error_message)

    @patch("services.ai_pricing.pricing_fetcher.httpx.get")
    def test_fetch_without_tables_fails_cleanly(self, mock_get):
        mock_get.return_value = MagicMock(status_code=200, text="<html><body>Loading...</body></html>", url="https://example.com")
        fetcher = PricingFetcher(enable_playwright_fallback=False)
        res = fetcher.fetch()
        self.assertFalse(res.success)
        self.assertIn("no HTML pricing tables", res.error_message)


class TestPricingParser(unittest.TestCase):
    def test_parses_tiers_context_and_skips_finetuning(self):
        parser = PricingParser()
        parsed = parser.parse(SAMPLE_HTML)
        self.assertEqual(parsed.tables_parsed, 2)

        by_key = {
            (r.model_id, r.processing_tier, r.context_tier): r
            for r in parsed.records
        }
        self.assertIn(("gpt-4o", "standard", "default"), by_key)
        self.assertEqual(by_key[("gpt-4o", "standard", "default")].input_price_per_m, Decimal("2.50"))
        self.assertEqual(by_key[("gpt-4o", "standard", "default")].output_price_per_m, Decimal("10.00"))
        self.assertEqual(by_key[("gpt-4o", "standard", "default")].cached_input_price_per_m, Decimal("1.25"))

        self.assertIn(("gpt-4o", "batch", "default"), by_key)
        self.assertEqual(by_key[("gpt-4o", "batch", "default")].cached_input_price_per_m, Decimal("0.625"))

        self.assertIn(("gpt-6.3-astra", "standard", "short"), by_key)
        self.assertIn(("gpt-6.3-astra", "standard", "long"), by_key)
        self.assertEqual(by_key[("gpt-6.3-astra", "standard", "long")].input_price_per_m, Decimal("32.00"))
        self.assertEqual(by_key[("gpt-6.3-astra", "standard", "long")].output_price_per_m, Decimal("120.00"))

        # Incomplete row is emitted with output_price_per_m=None so validator rejects it
        self.assertIn(("gpt-broken-incomplete", "standard", "default"), by_key)
        self.assertIsNone(by_key[("gpt-broken-incomplete", "standard", "default")].output_price_per_m)

        # Fine-tuning table was skipped
        self.assertNotIn(("gpt-4.1-2025-04-14", "standard", "default"), by_key)


class TestPricingValidator(unittest.TestCase):
    def _rec(self, model_id="gpt-4o", inp="2.50", out="10.00", cached="1.25", tier="standard", ctx="default"):
        return ParsedPricingRecord(
            provider="openai",
            model_id=model_id,
            model_display_name=model_id,
            processing_tier=tier,
            context_tier=ctx,
            context_min_tokens=None,
            context_max_tokens=None,
            input_price_per_m=Decimal(inp) if inp is not None else None,
            output_price_per_m=Decimal(out) if out is not None else None,
            cached_input_price_per_m=Decimal(cached) if cached is not None else None,
        )

    def test_rejects_missing_negative_and_duplicate_records(self):
        validator = PricingValidator()
        records = [
            self._rec(model_id=""),
            self._rec(model_id="gpt-missing", out=None),
            self._rec(model_id="gpt-negative", inp="-1.00"),
            self._rec(model_id="gpt-bad-cache", inp="2.00", cached="5.00"),
            self._rec(model_id="gpt-dup"),
            self._rec(model_id="gpt-dup"),
        ]
        res = validator.validate(records)
        self.assertEqual(len(res.verified), 1)  # first gpt-dup
        self.assertEqual(len(res.rejected), 5)

    def test_unchanged_normal_update_and_unusual_change(self):
        existing = {
            ("openai", "gpt-4o", "standard", "default"): ExistingActiveRate(
                input_price_per_m=Decimal("2.50"),
                output_price_per_m=Decimal("10.00"),
                cached_input_price_per_m=Decimal("1.25"),
            ),
            ("openai", "gpt-4o-mini", "standard", "default"): ExistingActiveRate(
                input_price_per_m=Decimal("0.15"),
                output_price_per_m=Decimal("0.60"),
                cached_input_price_per_m=Decimal("0.075"),
            ),
            ("openai", "gpt-spike", "standard", "default"): ExistingActiveRate(
                input_price_per_m=Decimal("2.00"),
                output_price_per_m=Decimal("8.00"),
                cached_input_price_per_m=Decimal("1.00"),
            ),
        }
        records = [
            self._rec(model_id="gpt-4o", inp="2.50", out="10.00", cached="1.25"),      # unchanged
            self._rec(model_id="gpt-4o-mini", inp="0.18", out="0.60", cached="0.075"), # +20% -> verified
            self._rec(model_id="gpt-spike", inp="10.00", out="8.00", cached="1.00"),   # +400% -> pending approval
            self._rec(model_id="gpt-brand-new", inp="1.00", out="4.00", cached="0.50"), # new -> verified
        ]
        validator = PricingValidator(unusual_change_threshold=Decimal("0.50"))
        res = validator.validate(records, existing_active=existing)

        self.assertEqual([x.record.model_id for x in res.unchanged], ["gpt-4o"])
        self.assertEqual([x.record.model_id for x in res.verified], ["gpt-4o-mini", "gpt-brand-new"])
        self.assertEqual([x.record.model_id for x in res.pending_approval], ["gpt-spike"])
        self.assertEqual(res.pending_approval[0].status, "PENDING_APPROVAL")


if __name__ == "__main__":
    unittest.main(verbosity=2)
