import json
import math
import unittest
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

from others.llm import (
    CONFIDENCE_CRITERIA_WEIGHTS,
    calculate_weighted_ai_confidence,
    descriptive_evaluation,
    vision_evaluate_answersheet,
)


class TestWeightedAIConfidenceCalculator(unittest.TestCase):
    def test_all_six_criteria_applicable_mcq(self):
        breakdown = {
            "handwriting_readability": 92,
            "crossed_out_answers": 80,
            "mcq_option_text_consistency": 95,
            "mcq_option_matching": 90,
            "answer_page_continuity": 85,
            "question_number_identification": 95,
        }
        overall, norm, valid, err = calculate_weighted_ai_confidence(breakdown, is_objective=True)
        # (20*92 + 15*80 + 20*95 + 10*90 + 15*85 + 20*95) / 100 = 9015 / 100 = 90.15 -> 90
        self.assertTrue(valid)
        self.assertIsNone(err)
        self.assertEqual(overall, 90)
        self.assertEqual(norm, breakdown)

    def test_four_criteria_applicable_descriptive_with_nulls(self):
        breakdown = {
            "handwriting_readability": 80,
            "crossed_out_answers": 100,
            "mcq_option_text_consistency": None,
            "mcq_option_matching": None,
            "answer_page_continuity": 60,
            "question_number_identification": 90,
        }
        overall, norm, valid, err = calculate_weighted_ai_confidence(breakdown, is_objective=False)
        # Applicable weights = 20 + 15 + 15 + 20 = 70
        # Weighted sum = 20*80 + 15*100 + 15*60 + 20*90 = 1600 + 1500 + 900 + 1800 = 5800
        # 5800 / 70 = 82.857... -> 83
        self.assertTrue(valid)
        self.assertIsNone(err)
        self.assertEqual(overall, 83)
        self.assertIsNone(norm["mcq_option_text_consistency"])
        self.assertIsNone(norm["mcq_option_matching"])

    def test_null_mcq_criterion_on_objective_is_invalid(self):
        breakdown = {
            "handwriting_readability": 90,
            "crossed_out_answers": 90,
            "mcq_option_text_consistency": None,
            "mcq_option_matching": 90,
            "answer_page_continuity": 90,
            "question_number_identification": 90,
        }
        overall, norm, valid, err = calculate_weighted_ai_confidence(breakdown, is_objective=True)
        self.assertFalse(valid)
        self.assertIsNone(overall)
        self.assertIsNone(norm)
        self.assertIn("mcq_option_text_consistency", err)

    def test_zero_confidence_for_applicable_criterion(self):
        breakdown = {
            "handwriting_readability": 0,
            "crossed_out_answers": 0,
            "mcq_option_text_consistency": None,
            "mcq_option_matching": None,
            "answer_page_continuity": 0,
            "question_number_identification": 0,
        }
        overall, norm, valid, err = calculate_weighted_ai_confidence(breakdown, is_objective=False)
        self.assertTrue(valid)
        self.assertIsNone(err)
        self.assertEqual(overall, 0)
        self.assertEqual(norm["handwriting_readability"], 0)

    def test_invalid_values_and_missing_breakdown(self):
        self.assertEqual(calculate_weighted_ai_confidence(None, is_objective=True)[:3], (None, None, False))
        self.assertEqual(calculate_weighted_ai_confidence([], is_objective=False)[:3], (None, None, False))

        base = {k: 80 for k in CONFIDENCE_CRITERIA_WEIGHTS}

        out_of_range = dict(base, handwriting_readability=101)
        self.assertFalse(calculate_weighted_ai_confidence(out_of_range, is_objective=True)[2])

        negative = dict(base, crossed_out_answers=-5)
        self.assertFalse(calculate_weighted_ai_confidence(negative, is_objective=True)[2])

        bool_val = dict(base, answer_page_continuity=True)
        self.assertFalse(calculate_weighted_ai_confidence(bool_val, is_objective=True)[2])

        str_val = dict(base, question_number_identification="90")
        self.assertFalse(calculate_weighted_ai_confidence(str_val, is_objective=True)[2])

        nan_val = dict(base, handwriting_readability=float("nan"))
        self.assertFalse(calculate_weighted_ai_confidence(nan_val, is_objective=True)[2])

        missing_key = dict(base)
        del missing_key["handwriting_readability"]
        self.assertFalse(calculate_weighted_ai_confidence(missing_key, is_objective=True)[2])

        extra_key = dict(base, unknown_criterion=90)
        self.assertFalse(calculate_weighted_ai_confidence(extra_key, is_objective=True)[2])


class TestVisionEvaluateStreamingAndNonStreaming(unittest.TestCase):
    def setUp(self):
        self.rubric = {
            "exam_id": "exam-1",
            "sections": [
                {
                    "section_name": "Section A",
                    "questions": [
                        {
                            "question_id": "q-desc-1",
                            "question_number": 1,
                            "question_type": "descriptive",
                            "max_marks": 5.0,
                        },
                        {
                            "question_id": "q-mcq-2",
                            "question_number": 2,
                            "question_type": "choose",
                            "max_marks": 1.0,
                        },
                    ],
                }
            ],
        }
        self.payload = {
            "evaluations": [
                {
                    "question_id": "q-desc-1",
                    "question_number": 1,
                    "student_answer_snippet": "Photosynthesis converts light energy.",
                    "detected_on_pages": [1],
                    "relevance_classification": "Directly answers question",
                    "suggested_marks": 4.5,
                    "max_marks": 5.0,
                    "is_correct": 0,
                    "confidence_breakdown": {
                        "handwriting_readability": 90,
                        "crossed_out_answers": 100,
                        "mcq_option_text_consistency": None,
                        "mcq_option_matching": None,
                        "answer_page_continuity": 95,
                        "question_number_identification": 100,
                    },
                    "manual_review_required": 0,
                    "attention_reasons": [],
                    "missing": [],
                    "incomplete": [],
                    "incorrect": [],
                    "feedback": "Good explanation.",
                },
                {
                    "question_id": "q-mcq-2",
                    "question_number": 2,
                    "student_answer_snippet": "b) inconsistent",
                    "detected_on_pages": [1],
                    "relevance_classification": "Directly answers question",
                    "suggested_marks": 1.0,
                    "max_marks": 1.0,
                    "is_correct": 1,
                    "selected_option_letter": "b",
                    "confidence_breakdown": {
                        "handwriting_readability": 95,
                        "crossed_out_answers": 90,
                        "mcq_option_text_consistency": 100,
                        "mcq_option_matching": 100,
                        "answer_page_continuity": 90,
                        "question_number_identification": 95,
                    },
                    "manual_review_required": 0,
                    "attention_reasons": [],
                    "missing": [],
                    "incomplete": [],
                    "incorrect": [],
                    "feedback": "Correct.",
                },
            ],
            "overall_summary": "Good",
            "evaluation_notes": "Clear scan",
        }
        self.pages = [{"page_number": 1, "url": "https://example.com/page1.jpg"}]

    def test_streaming_matches_non_streaming(self):
        raw_json = json.dumps(self.payload)

        # Non-streaming mock
        non_stream_client = MagicMock()
        non_stream_resp = MagicMock(status_code=200)
        non_stream_resp.json.return_value = {
            "usage": {"prompt_tokens": 10, "completion_tokens": 10, "total_tokens": 20},
            "choices": [{"message": {"content": raw_json}}],
        }
        non_stream_client.chat_completion.return_value = non_stream_resp

        res_non_stream = vision_evaluate_answersheet(non_stream_client, self.rubric, self.pages)
        self.assertTrue(res_non_stream["status"])

        # Streaming mock
        streamed_items = []
        stream_client = MagicMock()

        def fake_chat_completion(**kwargs):
            cb = kwargs.get("on_text_chunk")
            # Feed in chunks mid-JSON
            for idx in range(0, len(raw_json), 47):
                cb(raw_json[idx : idx + 47])
            resp = MagicMock(status_code=200)
            resp.json.return_value = {
                "usage": {"prompt_tokens": 10, "completion_tokens": 10, "total_tokens": 20},
                "choices": [{"message": {"content": raw_json}}],
            }
            return resp

        stream_client.chat_completion.side_effect = fake_chat_completion
        res_stream = vision_evaluate_answersheet(
            stream_client,
            self.rubric,
            self.pages,
            on_question_evaluated=lambda item: streamed_items.append(item),
        )

        self.assertTrue(res_stream["status"])
        self.assertEqual(len(streamed_items), 2)
        for s_item, ns_item in zip(streamed_items, res_non_stream["evaluations"]):
            self.assertEqual(s_item["ai_confidence"], ns_item["ai_confidence"])
            self.assertEqual(s_item["confidence_breakdown"], ns_item["confidence_breakdown"])

        # Descriptive expected: (20*90 + 15*100 + 15*95 + 20*100) / 70 = 6725 / 70 = 96.07 -> 96
        self.assertEqual(streamed_items[0]["ai_confidence"], 96)
        # MCQ expected: (20*95 + 15*90 + 20*100 + 10*100 + 15*90 + 20*95) / 100 = 9500 / 100 = 95
        self.assertEqual(streamed_items[1]["ai_confidence"], 95)

    def test_online_descriptive_evaluation_unchanged(self):
        client = MagicMock()
        resp = MagicMock(status_code=200)
        resp.json.return_value = {
            "choices": [
                {
                    "message": {
                        "content": json.dumps(
                            {
                                "score": 4.0,
                                "missing": "None",
                                "incomplete": "None",
                                "incorrect": "None",
                                "feedback": "Well explained.",
                                "ai_confidence": 91,
                            }
                        )
                    }
                }
            ]
        }
        client.chat_completion.return_value = resp
        res = descriptive_evaluation(
            client,
            question_mark=5,
            expected_answer="Movement of water across semi-permeable membrane.",
            student_answer="Water moves through semi-permeable membrane.",
            question_text="Explain osmosis.",
        )
        self.assertTrue(res["status"])
        self.assertEqual(res["ai_confidence"], 91)
        self.assertNotIn("confidence_breakdown", res)

    def test_missing_or_invalid_breakdown_does_not_manufacture_score(self):
        bad_payload = {
            "evaluations": [
                {
                    "question_id": "q-desc-1",
                    "question_number": 1,
                    "student_answer_snippet": "Some text",
                    "detected_on_pages": [1],
                    "suggested_marks": 2.0,
                    "max_marks": 5.0,
                    "manual_review_required": 0,
                    "attention_reasons": [],
                    "missing": [],
                    "incomplete": [],
                    "incorrect": [],
                    "feedback": "Partial.",
                },
                {
                    "question_id": "q-mcq-2",
                    "question_number": 2,
                    "student_answer_snippet": "a)",
                    "detected_on_pages": [1],
                    "suggested_marks": 0.0,
                    "max_marks": 1.0,
                    "confidence_breakdown": {
                        "handwriting_readability": 90,
                        "crossed_out_answers": 90,
                        "mcq_option_text_consistency": None,
                        "mcq_option_matching": 90,
                        "answer_page_continuity": 90,
                        "question_number_identification": 90,
                    },
                    "manual_review_required": 0,
                    "attention_reasons": [],
                    "missing": [],
                    "incomplete": [],
                    "incorrect": [],
                    "feedback": "Incorrect.",
                },
            ]
        }
        client = MagicMock()
        resp = MagicMock(status_code=200)
        resp.json.return_value = {
            "usage": {"prompt_tokens": 10, "completion_tokens": 10, "total_tokens": 20},
            "choices": [{"message": {"content": json.dumps(bad_payload)}}],
        }
        client.chat_completion.return_value = resp

        res = vision_evaluate_answersheet(client, self.rubric, self.pages)
        self.assertTrue(res["status"])
        for ev in res["evaluations"]:
            self.assertIsNone(ev["ai_confidence"])
            self.assertIsNone(ev["confidence_breakdown"])
            self.assertFalse(ev["confidence_valid"])

    def test_vision_evaluate_omits_max_completion_tokens_and_recovers_truncated_json(self):
        captured = {}

        def fake_chat_completion(**kwargs):
            captured["max_tokens"] = kwargs.get("max_tokens")
            captured["estimated_tokens"] = kwargs.get("estimated_tokens")
            resp = MagicMock(status_code=200)
            # Simulate truncated JSON after Q1 completes, with Q2 cut off mid-confidence_breakdown
            truncated = (
                '{"evaluations": ['
                + json.dumps(self.payload["evaluations"][0])
                + ', {"question_id": "q-mcq-2", "confidence_breakdown": {"handwriting_readability": 90'
            )
            resp.json.return_value = {
                "usage": {"prompt_tokens": 100, "completion_tokens": 500, "total_tokens": 600},
                "choices": [{"message": {"content": truncated}}],
            }
            return resp

        client = MagicMock()
        client.chat_completion.side_effect = fake_chat_completion
        res = vision_evaluate_answersheet(client, self.rubric, self.pages)
        self.assertIsNone(captured["max_tokens"])
        self.assertEqual(captured["estimated_tokens"], 8000)
        self.assertTrue(res["status"])
        self.assertEqual(len(res["evaluations"]), 1)
        self.assertEqual(res["evaluations"][0]["question_id"], "q-desc-1")
        self.assertEqual(res["evaluations"][0]["ai_confidence"], 96)


class TestAICreditEnforcementAndReservations(unittest.TestCase):
    def test_concurrent_reservations_reduce_available_balance(self):
        from others.ai_credits import AICreditManager

        inst_id = "inst-concurrent-test"
        resv_id = AICreditManager.reserve_tokens(inst_id, 3000)
        self.assertIsNotNone(resv_id)
        try:
            self.assertEqual(AICreditManager._reserved_tokens_for(inst_id), 3000)
        finally:
            AICreditManager.release_reservation(inst_id, resv_id)
        self.assertEqual(AICreditManager._reserved_tokens_for(inst_id), 0)

    def test_chat_completion_omits_max_completion_tokens_when_none(self):
        from others.llm import openai_client

        client = openai_client.__new__(openai_client)
        client.api_key = "test-key"
        client.model1 = "gpt-test"
        client.model2 = "gpt-test"
        client.url = "https://example.com/v1/chat/completions"
        client.headers = {"Authorization": "Bearer test-key"}

        mock_resp = MagicMock(status_code=200)
        mock_resp.json.return_value = {
            "id": "req-1",
            "model": "gpt-test",
            "usage": {"prompt_tokens": 10, "completion_tokens": 20, "total_tokens": 30},
            "choices": [{"message": {"content": '{"evaluations": []}'}}],
        }

        with patch("others.ai_credits.resolve_institute_id", return_value="inst-1"), \
             patch("others.ai_credits.AICreditManager.check_and_reserve", return_value=(True, None, 200, 50000)), \
             patch("others.ai_credits.AICreditManager.record_and_reconcile") as mock_rec, \
             patch("others.llm.httpx.post", return_value=mock_resp) as mock_post:
            res = client.chat_completion(
                system_message="sys",
                InputData="user",
                max_tokens=None,
                institute_id="inst-1",
                exam_id="exam-1",
                schedule_id="sched-1",
                estimated_tokens=8000,
            )
            self.assertEqual(res.status_code, 200)
            sent_payload = mock_post.call_args.kwargs["json"]
            self.assertNotIn("max_completion_tokens", sent_payload)
            mock_rec.assert_called_once()


if __name__ == "__main__":
    unittest.main()
