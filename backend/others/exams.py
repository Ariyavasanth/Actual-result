from db.models import (
    Exam,
    ExamSchedule,
    Question,
    QuestionMedia,
    Option,
    Answer,
    Exam_Attempt,
    ExamMapping,
    Categories,
    ExamScheduleMapping,
    QuestionMapping,
    ExamQuestionMapping,
    CategoriesDepartments,
    CategoriesTeams,
    ExamsDepartments,
    ExamsTeams,
    QuestionPaperUserAssignment,
    ExamSection,
    Subject,
    InstituteDepartment,
    InstituteTeam,
    AnswerSheetPage,
    ExamReviewComments,
    MarksHistory,
)
from db.db import SQLiteDB
from others.exam_review import (
    finalize_expired_attempts,
    get_exam_total_marks,
    is_after_everyone_finished_available,
    is_review_eligible_attempt,
    validate_answers,
)
import sys
import os
import re
import json
import time
import uuid
import base64
import hashlib
from datetime import datetime, timezone
from db.models import Institute, InstituteCampus, User
from sqlalchemy import func, or_, String, text
from sqlalchemy.orm import load_only
import random
from flask import g
from others.gcs_service import gcs_storage, build_student_answer_object_path


def _to_naive_utc_datetime(val):
    if val is None:
        return None
    if isinstance(val, datetime):
        if val.tzinfo is not None:
            return val.astimezone(timezone.utc).replace(tzinfo=None)
        return val
    if isinstance(val, str):
        try:
            parsed = datetime.fromisoformat(val.replace("Z", "+00:00"))
            if parsed.tzinfo is not None:
                parsed = parsed.astimezone(timezone.utc).replace(tzinfo=None)
            return parsed
        except Exception:
            return None
    return None


def _parse_balanced_braces(s_text, start_idx):
    if start_idx >= len(s_text) or s_text[start_idx] != '{':
        return None, start_idx
    count = 0
    content = []
    i = start_idx
    while i < len(s_text):
        if s_text[i] == '{':
            count += 1
            if count > 1:
                content.append('{')
        elif s_text[i] == '}':
            count -= 1
            if count == 0:
                return "".join(content), i + 1
            else:
                content.append('}')
        else:
            content.append(s_text[i])
        i += 1
    return "".join(content), len(s_text)


def _strip_frac(s_text):
    while r'\frac' in s_text:
        idx = s_text.find(r'\frac')
        b1 = s_text.find('{', idx)
        if b1 == -1:
            break
        num, b2 = _parse_balanced_braces(s_text, b1)
        if b2 >= len(s_text) or s_text[b2] != '{':
            break
        den, end_idx = _parse_balanced_braces(s_text, b2)
        s_text = s_text[:idx] + f"({num})/({den})" + s_text[end_idx:]
    return s_text


def _norm_math(s):
    s = str(s or '').strip()
    s = re.sub(r'\[(unclear|illegible|scratch|scribble)\]', '', s, flags=re.IGNORECASE).strip()
    s = re.sub(r'[*#_]', '', s).strip()
    s = s.replace('\u2212', '-').replace('−', '-').replace('±', '+-').replace('²', '^2').replace('³', '^3').replace('√', 'sqrt')
    s = s.replace('$', '').replace(r'\pm', '+-').replace(r'\sqrt', 'sqrt').replace(r'\times', '*')
    s = re.sub(r'\\(sin|cos|tan|cot|sec|csc|ln|log|exp)\b', r'\1', s)
    s = _strip_frac(s)
    s = re.sub(r'\\frac\b', '', s)
    s = s.replace('\\', '').replace('{', '(').replace('}', ')')
    s = re.sub(r'\s+', '', s).lower()
    return s


def _merge_detected_pages(*page_lists):
    """Merge and sort unique positive integer page numbers from one or more page lists."""
    merged = set()
    for plist in page_lists:
        if not plist or not isinstance(plist, (list, tuple)):
            continue
        for p in plist:
            try:
                p_int = int(p)
                if p_int > 0:
                    merged.add(p_int)
            except (ValueError, TypeError):
                continue
    return sorted(merged)


def _has_low_category_confidence(confidence_breakdown, category_thresholds):
    """Return True if any non-null criterion score is at or below its configured threshold."""
    if not isinstance(confidence_breakdown, dict) or not isinstance(category_thresholds, dict):
        return False
    for key, thresh in category_thresholds.items():
        val = confidence_breakdown.get(key)
        if val is not None:
            try:
                if 0 <= float(val) <= float(thresh):
                    return True
            except (TypeError, ValueError):
                pass
    return False


def _answer_needs_check(ans, category_thresholds, conf_threshold):
    """Return True if an Answer row requires manual check based on AI flag or category thresholds."""
    if not ans:
        return False
    cb = None
    raw_written = getattr(ans, "written_answer", None)
    if isinstance(raw_written, str) and raw_written.startswith("{"):
        try:
            meta = json.loads(raw_written)
            if meta.get("attention_cleared"):
                return False
            if isinstance(meta.get("confidence_breakdown"), dict):
                cb = meta.get("confidence_breakdown")
        except Exception:
            cb = None
    if getattr(ans, "manual_review_required", 0) == 1:
        return True
    if cb is not None:
        return _has_low_category_confidence(cb, category_thresholds)
    ai_conf = getattr(ans, "ai_confidence", None)
    return ai_conf is not None and 0 <= ai_conf <= conf_threshold


def _detect_page_continuation_mismatch(detected_pages):
    """Return (has_mismatch, sorted_pages) when an answer spans non-consecutive pages (e.g., [1, 4])."""
    sorted_pages = _merge_detected_pages(detected_pages)
    if len(sorted_pages) < 2:
        return False, sorted_pages
    for idx in range(len(sorted_pages) - 1):
        if (sorted_pages[idx + 1] - sorted_pages[idx]) > 1:
            return True, sorted_pages
    return False, sorted_pages


def _strip_equation_prefix(s):
    s = re.sub(r'^[a-z]\([a-z]\)=', '', s)
    s = re.sub(r'^[a-z]=', '', s)
    return s


def _is_math_subject(subject_name, exam_title=""):
    combined = f"{subject_name or ''} {exam_title or ''}".lower()
    non_math_keywords = (
        "science", "physics", "chemistry", "biology", "botany", "zoology",
        "english", "history", "geography", "social", "hindi", "tamil", "computer"
    )
    for nmk in non_math_keywords:
        if nmk in combined and not any(k in combined for k in ("math", "maths", "mathematics")):
            return False
    math_keywords = (
        "math", "maths", "mathematics", "algebra", "geometry", 
        "calculus", "trigonometry", "trig", "arithmetic", "statistics"
    )
    return any(k in combined for k in math_keywords)


def format_math_for_display(text, is_math=True):
    """
    Formats mathematical expressions into clean display LaTeX ($$\\displaystyle ...$$)
    matching model answer typography, strictly when is_math is True.
    Preserves all student numbers, signs, steps, typos, and mistakes verbatim without solving or correcting them.
    If is_math is False (Science, English, etc.), returns text completely untouched.
    """
    if not text or not isinstance(text, str) or not text.strip():
        return text or ""
    if not is_math:
        return text

    if "$$" in text or r"\[" in text or r"\(" in text:
        return text

    lines = text.split("\n")
    formatted_lines = []
    prefix_re = re.compile(
        r"^(\s*(?:\d+[\)\.]|Sol(?:ution)?\s*[:\.\-]?|Ans(?:wer)?\s*[:\.\-]?|Given\s*[:\.\-]?|Step\s*\d+\s*[:\.\-]?)\s*)",
        re.IGNORECASE,
    )

    for line in lines:
        trimmed = line.strip()
        if not trimmed:
            formatted_lines.append("")
            continue

        prefix = ""
        math_part = trimmed
        m_prefix = prefix_re.match(trimmed)
        if m_prefix:
            prefix = m_prefix.group(1).strip()
            math_part = trimmed[len(m_prefix.group(1)):].strip()

        if math_part.startswith("$$") and math_part.endswith("$$"):
            if prefix:
                formatted_lines.append(prefix)
            formatted_lines.append(math_part)
            continue

        # If the line already uses inline $...$ delimiters (e.g. mixed prose + $n$ or multiple $...$ blocks),
        # preserve it verbatim so the frontend MathService renders each $...$ segment without nesting $ inside $$...$$.
        if "$" in math_part:
            is_single_wrapped = (
                math_part.startswith("$")
                and math_part.endswith("$")
                and math_part.count("$") == 2
            )
            if is_single_wrapped:
                math_part = math_part[1:-1].strip()
            else:
                formatted_lines.append(trimmed)
                continue

        has_math_tokens = bool(
            re.search(r"[=><\+\-\*/\^]", math_part)
            or re.search(r"\b\d+/\d+\b", math_part)
            or r"\frac" in math_part
        )
        long_words = re.findall(r"\b[a-zA-Z]{4,}\b", math_part)
        is_descriptive = len(long_words) >= 4 and "=" not in math_part

        if not has_math_tokens or is_descriptive or not math_part:
            formatted_lines.append(trimmed)
            continue

        s = math_part

        # 1. Balanced parenthesized fractions: (...)/(...) or (...)/term
        pattern = re.compile(r'\)\s*/')
        while True:
            m = pattern.search(s)
            if not m:
                break
            close_paren_idx = m.start()
            slash_idx = m.end() - 1
            depth = 0
            open_paren_idx = None
            for i in range(close_paren_idx, -1, -1):
                if s[i] == ')':
                    depth += 1
                elif s[i] == '(':
                    depth -= 1
                    if depth == 0:
                        open_paren_idx = i
                        break
            if open_paren_idx is None:
                break

            num_content = s[open_paren_idx + 1:close_paren_idx]
            after_slash = s[slash_idx + 1:].lstrip()

            if after_slash.startswith('('):
                d_depth = 0
                d_end = None
                for j in range(len(after_slash)):
                    if after_slash[j] == '(':
                        d_depth += 1
                    elif after_slash[j] == ')':
                        d_depth -= 1
                        if d_depth == 0:
                            d_end = j
                            break
                if d_end is not None:
                    denom_content = after_slash[1:d_end]
                    end_denom_idx = slash_idx + 1 + (len(s[slash_idx + 1:]) - len(after_slash)) + d_end + 1
                    frac = f"\\frac{{{num_content}}}{{{denom_content}}}"
                    s = s[:open_paren_idx] + frac + s[end_denom_idx:]
                    continue

            m_denom = re.match(r'^(-?\d+[a-zA-Z]*|-?[a-zA-Z]+)', after_slash)
            if m_denom:
                denom_content = m_denom.group(1)
                end_denom_idx = slash_idx + 1 + (len(s[slash_idx + 1:]) - len(after_slash)) + len(denom_content)
                frac = f"\\frac{{{num_content}}}{{{denom_content}}}"
                s = s[:open_paren_idx] + frac + s[end_denom_idx:]
                continue
            break

        # 2. Term / parenthesized denominator: term / (...)
        s = re.sub(r'(-?\d+[a-zA-Z]*|-?[a-zA-Z]+)\s*/\s*\(([^()]+)\)', r'\\frac{\1}{\2}', s)

        # 3. Simple fractions: 4/3, 2/3, 54y/7, -210/242, 16x/3
        s = re.sub(
            r'(^|[^a-zA-Z0-9_/\\])(-?\d+[a-zA-Z]*|-?[a-zA-Z]+)\s*/\s*(\d+[a-zA-Z]*|[a-zA-Z]+)(?![a-zA-Z0-9_/])',
            r'\1\\frac{\2}{\3}',
            s,
        )

        # 4. Clean negative signs before \frac
        s = re.sub(r'\\frac{-(\d+[a-zA-Z]*)', r'-\\frac{\1', s)

        # 5. Multiplication * -> \times
        s = re.sub(r'\s*\*\s*', r' \\times ', s)

        # 6. Spacing around =
        s = re.sub(r'\s*=\s*', r' = ', s)

        if prefix:
            formatted_lines.append(prefix)
        formatted_lines.append(f"$$\\displaystyle {s.strip()}$$")

    return "\n\n".join(formatted_lines)


# Backwards compatibility alias
format_plain_math_to_latex = format_math_for_display


def _match_objective_option(student_text, options):
    if not student_text or not options:
        return None, None
    clean_snippet = re.sub(r'\[(unclear|illegible|scratch|scribble)\]', '', str(student_text), flags=re.IGNORECASE).strip()
    clean_snippet = re.sub(r'[*#_]', '', clean_snippet).strip()
    if not clean_snippet:
        return None, None

    clean_snippet_lower = clean_snippet.lower()
    norm_snippet = _norm_math(clean_snippet)
    norm_snippet_no_eq = _strip_equation_prefix(norm_snippet)
    norm_snippet_no_paren = norm_snippet_no_eq.replace('(', '').replace(')', '')

    # 1. Pure letter-only answer: e.g. "A", "b)", "(C)", "D.", "Option A", "Ans: B"
    m_letter_only = re.fullmatch(r'(?:option\s+|ans(?:wer)?\s*[:\.\-]?\s*)?\(?([a-z])\)?[\.\:\-]?\s*', clean_snippet_lower)
    if m_letter_only:
        letter_char = m_letter_only.group(1)
        oi = ord(letter_char) - ord('a')
        if 0 <= oi < len(options):
            return options[oi], chr(ord('A') + oi)

    # 2. Letter prefix followed by text: e.g. "B) f(x) = sin(x)", "(C) -2", "A. 3x^2"
    m_letter_prefix = re.match(r'^(?:option\s+|ans(?:wer)?\s*[:\.\-]?\s*)?\(?([a-z])\)?(?:[\)\.\:\-\s]+|\s+)(.+)$', clean_snippet_lower)
    if m_letter_prefix:
        letter_char = m_letter_prefix.group(1)
        body_text = m_letter_prefix.group(2).strip()
        oi = ord(letter_char) - ord('a')
        if 0 <= oi < len(options):
            cand_opt = options[oi]
            cand_text = (getattr(cand_opt, "option_text", None) or (cand_opt.get("text") if isinstance(cand_opt, dict) else "") or "").strip()
            norm_cand = _norm_math(cand_text)
            norm_body = _norm_math(body_text)
            if not norm_cand or norm_body == norm_cand or _strip_equation_prefix(norm_body) == _strip_equation_prefix(norm_cand):
                return cand_opt, chr(ord('A') + oi)
            if norm_body.replace('(', '').replace(')', '') == norm_cand.replace('(', '').replace(')', ''):
                return cand_opt, chr(ord('A') + oi)
            return cand_opt, chr(ord('A') + oi)

    # 3. Exact text matching across all options (Exact matches only; no suffix traps)
    for oi, opt in enumerate(options):
        letter_upper = chr(ord('A') + oi)
        opt_text = (getattr(opt, "option_text", None) or (opt.get("text") if isinstance(opt, dict) else "") or "").strip()
        if not opt_text:
            continue
        opt_text_lower = opt_text.lower()
        norm_opt = _norm_math(opt_text)

        if clean_snippet_lower == opt_text_lower or (norm_opt and norm_snippet == norm_opt):
            return opt, letter_upper

    for oi, opt in enumerate(options):
        letter_upper = chr(ord('A') + oi)
        opt_text = (getattr(opt, "option_text", None) or (opt.get("text") if isinstance(opt, dict) else "") or "").strip()
        if not opt_text:
            continue
        norm_opt = _norm_math(opt_text)
        norm_opt_no_eq = _strip_equation_prefix(norm_opt)
        if norm_snippet_no_eq and norm_opt_no_eq and norm_snippet_no_eq == norm_opt_no_eq:
            return opt, letter_upper

    for oi, opt in enumerate(options):
        letter_upper = chr(ord('A') + oi)
        opt_text = (getattr(opt, "option_text", None) or (opt.get("text") if isinstance(opt, dict) else "") or "").strip()
        if not opt_text:
            continue
        norm_opt = _norm_math(opt_text)
        norm_opt_no_eq = _strip_equation_prefix(norm_opt)
        norm_opt_no_paren = norm_opt_no_eq.replace('(', '').replace(')', '')
        if norm_snippet_no_paren and norm_opt_no_paren and norm_snippet_no_paren == norm_opt_no_paren:
            return opt, letter_upper

    return None, None


def is_exam_active_or_attended(session, exam_id):
    """
    Checks if an exam has already been scheduled and is currently active or is being attended by one or more users.
    Returns True if active or attended, False otherwise.
    """
    now = datetime.utcnow()

    schedules = (
        session.query(ExamSchedule)
        .filter(
            ExamSchedule.exam_id == exam_id,
            or_(
                ExamSchedule.is_deleted == False,
                ExamSchedule.is_deleted == None,
                ExamSchedule.is_deleted == 0,
            ),
        )
        .all()
    )

    if not schedules:
        return False

    schedule_ids = [s.schedule_id for s in schedules if s.schedule_id]

    # Check if attended by one or more users
    if schedule_ids:
        attempt_count = (
            session.query(Exam_Attempt)
            .filter(Exam_Attempt.schedule_id.in_(schedule_ids))
            .count()
        )
        if attempt_count > 0:
            return True

    return False


def safe_isoformat(val):
    if val is None:
        return None
    if hasattr(val, "isoformat"):
        return val.isoformat()
    return str(val)


def safe_utc_isoformat(val):
    value = safe_isoformat(val)
    if value and not value.endswith(("Z", "+00:00")):
        # Schedule datetimes are stored as UTC; retain that timezone when serializing them.
        return f"{value}Z"
    return value


def _extract_handwritten_image_components(answer_val):
    """
    Extracts student typed text and candidate image payloads from incoming answer value.
    Returns (student_text, image_list, is_handwritten_structure).
    """
    if isinstance(answer_val, dict):
        has_img_key = any(
            k in answer_val for k in ("images", "answerImages", "answer_images")
        )
        student_text = (
            answer_val.get("text")
            or answer_val.get("textAnswer")
            or answer_val.get("written_answer")
            or ""
        )
        if has_img_key:
            raw_imgs = (
                answer_val.get("images")
                or answer_val.get("answerImages")
                or answer_val.get("answer_images")
                or []
            )
            if not isinstance(raw_imgs, list):
                raw_imgs = [raw_imgs] if raw_imgs else []
            return str(student_text or ""), raw_imgs, True
        return None, None, False

    if isinstance(answer_val, list):
        is_opt_list = all(
            isinstance(v, str) and len(v) == 36 and "-" in v for v in answer_val if v
        )
        if is_opt_list:
            return None, None, False

        has_imgs = any(
            (
                isinstance(v, str)
                and (
                    v.startswith("data:image/")
                    or v.startswith("student_answers/")
                    or v.lower().endswith((".jpg", ".jpeg", ".png", ".webp"))
                )
            )
            or (
                isinstance(v, dict)
                and (
                    "gcs_path" in v or "image_id" in v or "data" in v or "dataUrl" in v
                )
            )
            for v in answer_val
        )
        if has_imgs:
            return "", answer_val, True
        return None, None, False

    if isinstance(answer_val, str) and answer_val.startswith("data:image/"):
        return "", [answer_val], True

    return None, None, False


def _process_handwritten_answer_images(
    session,
    exam_attempt,
    question_id,
    student_text,
    raw_images,
    existing_img_map,
    newly_uploaded_paths,
    orphaned_old_paths,
):
    """
    Validates, uploads new/modified images to GCS, reuses unchanged images,
    and returns the standardized Answer metadata dictionary.
    """
    existing_for_q = existing_img_map.get(str(question_id), [])
    existing_by_hash = {
        img.get("sha256"): img
        for img in existing_for_q
        if isinstance(img, dict) and img.get("sha256")
    }
    existing_by_path = {
        img.get("gcs_path"): img
        for img in existing_for_q
        if isinstance(img, dict) and img.get("gcs_path")
    }

    sched = None
    try:
        sched = (
            session.query(ExamSchedule)
            .filter(ExamSchedule.schedule_id == exam_attempt.schedule_id)
            .first()
        )
    except Exception:
        pass

    sched_exam_id = str(
        getattr(sched, "exam_id", None) or getattr(exam_attempt, "schedule_id", "exam")
    )
    sched_inst_id = str(getattr(sched, "institute_id", None) or "global")
    attempt_id = str(exam_attempt.attempt_id)

    final_images = []
    used_old_paths = set()

    for idx, item in enumerate(raw_images, start=1):
        if isinstance(item, dict) and item.get("gcs_path"):
            existing_path = item.get("gcs_path")
            used_old_paths.add(existing_path)
            final_images.append(
                {
                    "image_id": item.get("image_id") or str(uuid.uuid4()),
                    "gcs_path": existing_path,
                    "storage_provider": item.get("storage_provider", "gcs"),
                    "mime_type": item.get("mime_type", "image/jpeg"),
                    "file_size": item.get("file_size", 0),
                    "sha256": item.get("sha256"),
                    "order": idx,
                    "original_filename": item.get("original_filename")
                    or f"page_{idx}.jpg",
                    "uploaded_at": item.get("uploaded_at")
                    or datetime.now(timezone.utc).isoformat(),
                }
            )
            continue

        b64_str = ""
        orig_filename = None
        if isinstance(item, dict):
            b64_str = (
                item.get("data")
                or item.get("dataUrl")
                or item.get("image_base64")
                or item.get("base64")
                or ""
            )
            orig_filename = item.get("filename") or item.get("original_filename")
        elif isinstance(item, str):
            b64_str = item

        if not b64_str or not isinstance(b64_str, str):
            continue

        if not b64_str.startswith("data:") and (
            b64_str.startswith("student_answers/")
            or ("/" in b64_str and not b64_str.startswith("/9j/"))
        ):
            used_old_paths.add(b64_str)
            final_images.append(
                {
                    "image_id": str(uuid.uuid4()),
                    "gcs_path": b64_str,
                    "storage_provider": "gcs",
                    "mime_type": "image/jpeg",
                    "file_size": 0,
                    "order": idx,
                    "uploaded_at": datetime.now(timezone.utc).isoformat(),
                }
            )
            continue

        mime_type = "image/jpeg"
        if b64_str.startswith("data:"):
            parts = b64_str.split(",", 1)
            if len(parts) == 2:
                header, raw_b64 = parts
                mime_type = header.split(";")[0].replace("data:", "").strip().lower()
                b64_payload = raw_b64
            else:
                b64_payload = b64_str
        else:
            b64_payload = b64_str

        try:
            file_bytes = base64.b64decode(b64_payload)
        except Exception as e:
            raise ValueError(
                f"Invalid Base64 image payload for question {question_id}: {e}"
            )

        if not file_bytes:
            continue

        content_sha256 = hashlib.sha256(file_bytes).hexdigest()

        if content_sha256 in existing_by_hash:
            matched_existing = existing_by_hash[content_sha256]
            matched_path = matched_existing.get("gcs_path")
            used_old_paths.add(matched_path)
            final_images.append(
                {
                    "image_id": matched_existing.get("image_id") or str(uuid.uuid4()),
                    "gcs_path": matched_path,
                    "storage_provider": matched_existing.get("storage_provider", "gcs"),
                    "mime_type": matched_existing.get("mime_type", mime_type),
                    "file_size": matched_existing.get("file_size", len(file_bytes)),
                    "sha256": content_sha256,
                    "order": idx,
                    "original_filename": matched_existing.get("original_filename")
                    or (orig_filename or f"page_{idx}.jpg"),
                    "uploaded_at": matched_existing.get("uploaded_at")
                    or datetime.now(timezone.utc).isoformat(),
                }
            )
            continue

        ext = ".jpg"
        if "png" in mime_type:
            ext = ".png"
        elif "webp" in mime_type:
            ext = ".webp"
        elif "gif" in mime_type:
            ext = ".gif"

        image_uuid = str(uuid.uuid4())
        object_path = build_student_answer_object_path(
            institute_id=sched_inst_id,
            exam_id=sched_exam_id,
            attempt_id=attempt_id,
            question_id=str(question_id),
            image_uuid=image_uuid,
            extension=ext,
        )

        safe_filename = orig_filename or f"{image_uuid}{ext}"

        t_upload_start = time.perf_counter()
        upload_res = gcs_storage.upload_media(
            file_bytes=file_bytes,
            filename=safe_filename,
            exact_object_path=object_path,
            expected_type="image",
            is_private=True,
        )
        t_upload_duration = time.perf_counter() - t_upload_start
        print(
            f"[PERF] [GCS_UPLOAD] question_id={question_id} image_index={idx} size_bytes={len(file_bytes)} duration={t_upload_duration:.4f}s",
            flush=True,
        )

        newly_uploaded_paths.append(object_path)

        final_images.append(
            {
                "image_id": image_uuid,
                "gcs_path": object_path,
                "storage_provider": upload_res.get("storage_provider", "gcs"),
                "mime_type": upload_res.get("mime_type", mime_type),
                "file_size": upload_res.get("file_size", len(file_bytes)),
                "sha256": content_sha256,
                "order": idx,
                "original_filename": safe_filename,
                "uploaded_at": datetime.now(timezone.utc).isoformat(),
            }
        )

    for old_img in existing_for_q:
        if isinstance(old_img, dict):
            old_path = old_img.get("gcs_path")
            if old_path and old_path not in used_old_paths:
                orphaned_old_paths.append(old_path)

    return {
        "version": 2,
        "text": student_text or "",
        "images": final_images,
    }


def _replace_attempt_answers(session, exam_attempt, answers):
    """Persist the latest browser answer snapshot without creating duplicates, offloading images to GCS."""
    existing_img_map = {}
    try:
        existing_answers = (
            session.query(Answer)
            .filter(Answer.attempt_id == exam_attempt.attempt_id)
            .all()
        )
        if isinstance(existing_answers, (list, tuple)):
            for old_ans in existing_answers:
                if old_ans.written_answer:
                    try:
                        parsed = json.loads(old_ans.written_answer)
                        if isinstance(parsed, dict) and parsed.get("images"):
                            existing_img_map[str(old_ans.question_id)] = parsed[
                                "images"
                            ]
                    except Exception:
                        pass
    except Exception:
        pass

    newly_uploaded_paths = []
    orphaned_old_paths = []

    try:
        session.query(Answer).filter(
            Answer.attempt_id == exam_attempt.attempt_id
        ).delete(synchronize_session=False)
        for question_id, answer_value in (answers or {}).items():
            if answer_value is None or answer_value == "":
                continue

            student_text, raw_imgs, is_hw = _extract_handwritten_image_components(
                answer_value
            )
            if is_hw and raw_imgs:
                payload_dict = _process_handwritten_answer_images(
                    session=session,
                    exam_attempt=exam_attempt,
                    question_id=question_id,
                    student_text=student_text,
                    raw_images=raw_imgs,
                    existing_img_map=existing_img_map,
                    newly_uploaded_paths=newly_uploaded_paths,
                    orphaned_old_paths=orphaned_old_paths,
                )
                session.add(
                    Answer(
                        user_id=exam_attempt.user_id,
                        schedule_id=exam_attempt.schedule_id,
                        question_id=str(question_id),
                        attempt_id=exam_attempt.attempt_id,
                        selected_option_id=None,
                        written_answer=json.dumps(payload_dict),
                    )
                )
            elif is_hw and not raw_imgs:
                payload_dict = {
                    "version": 2,
                    "text": student_text or "",
                    "images": [],
                }
                session.add(
                    Answer(
                        user_id=exam_attempt.user_id,
                        schedule_id=exam_attempt.schedule_id,
                        question_id=str(question_id),
                        attempt_id=exam_attempt.attempt_id,
                        selected_option_id=None,
                        written_answer=json.dumps(payload_dict),
                    )
                )
                for old_img in existing_img_map.get(str(question_id), []):
                    old_path = (
                        old_img.get("gcs_path")
                        if isinstance(old_img, dict)
                        else (
                            old_img
                            if isinstance(old_img, str)
                            and old_img.startswith("student_answers/")
                            else None
                        )
                    )
                    if old_path and old_path not in orphaned_old_paths:
                        orphaned_old_paths.append(old_path)
            elif isinstance(answer_value, dict):
                session.add(
                    Answer(
                        user_id=exam_attempt.user_id,
                        schedule_id=exam_attempt.schedule_id,
                        question_id=str(question_id),
                        attempt_id=exam_attempt.attempt_id,
                        selected_option_id=None,
                        written_answer=json.dumps(answer_value),
                    )
                )
            elif isinstance(answer_value, list):
                is_option_list = all(
                    isinstance(v, str) and len(v) == 36 and "-" in v
                    for v in answer_value
                    if v
                )
                if is_option_list and answer_value:
                    for opt_id in answer_value:
                        if opt_id:
                            session.add(
                                Answer(
                                    user_id=exam_attempt.user_id,
                                    schedule_id=exam_attempt.schedule_id,
                                    question_id=str(question_id),
                                    attempt_id=exam_attempt.attempt_id,
                                    selected_option_id=opt_id,
                                    written_answer=None,
                                )
                            )
                else:
                    session.add(
                        Answer(
                            user_id=exam_attempt.user_id,
                            schedule_id=exam_attempt.schedule_id,
                            question_id=str(question_id),
                            attempt_id=exam_attempt.attempt_id,
                            selected_option_id=None,
                            written_answer=json.dumps(answer_value),
                        )
                    )
            else:
                value = str(answer_value)
                if not value.strip():
                    continue
                is_option = len(value) == 36 and "-" in value
                session.add(
                    Answer(
                        user_id=exam_attempt.user_id,
                        schedule_id=exam_attempt.schedule_id,
                        question_id=str(question_id),
                        attempt_id=exam_attempt.attempt_id,
                        selected_option_id=value if is_option else None,
                        written_answer=None if is_option else value,
                    )
                )
                if not is_option and str(question_id) in existing_img_map:
                    for old_img in existing_img_map.get(str(question_id), []):
                        old_path = (
                            old_img.get("gcs_path")
                            if isinstance(old_img, dict)
                            else (
                                old_img
                                if isinstance(old_img, str)
                                and old_img.startswith("student_answers/")
                                else None
                            )
                        )
                        if old_path and old_path not in orphaned_old_paths:
                            orphaned_old_paths.append(old_path)

        # Collect unreferenced images from questions that were completely omitted or cleared
        retained_paths = set(newly_uploaded_paths)
        for added_ans in getattr(session, "new", []):
            if isinstance(added_ans, Answer) and added_ans.written_answer:
                try:
                    p = json.loads(added_ans.written_answer)
                    if isinstance(p, dict) and p.get("images"):
                        for im in p["images"]:
                            if isinstance(im, dict) and im.get("gcs_path"):
                                retained_paths.add(im["gcs_path"])
                            elif isinstance(im, str) and (im.startswith("student_answers/") or "/" in im):
                                retained_paths.add(im)
                except Exception:
                    pass

        processed_qids = {str(qid) for qid in (answers or {}).keys() if (answers or {}).get(qid)}
        for old_qid, old_imgs in existing_img_map.items():
            if old_qid not in processed_qids:
                for old_im in old_imgs:
                    p = (
                        old_im.get("gcs_path")
                        if isinstance(old_im, dict)
                        else (
                            old_im
                            if isinstance(old_im, str)
                            and old_im.startswith("student_answers/")
                            else None
                        )
                    )
                    if p and p not in retained_paths and p not in orphaned_old_paths:
                        orphaned_old_paths.append(p)

        orphaned_old_paths = [
            p for p in dict.fromkeys(orphaned_old_paths)
            if p not in retained_paths
        ]
        return newly_uploaded_paths, orphaned_old_paths
    except Exception as e:
        for p in newly_uploaded_paths:
            try:
                gcs_storage.delete_media(p)
            except Exception:
                pass
        raise


def _category_pool_question_ids(session, category_id):
    if not category_id:
        return []
    cat = (
        session.query(Categories)
        .filter(
            Categories.category_id == category_id,
            or_(
                Categories.is_deleted == False,
                Categories.is_deleted == 0,
                Categories.is_deleted.is_(None),
            ),
        )
        .first()
    )
    if not cat:
        return []
    rows = (
        session.query(QuestionMapping.question_id)
        .filter(QuestionMapping.category_id == category_id)
        .all()
    )
    return [r.question_id for r in rows]


def _resolve_fixed_question_ids(
    session, category_id, number_of_questions, question_ids
):
    """Resolve the fixed (non-randomized) question set for a category.

    Admin hand-picks (if any) are honored as-is. Any remaining slots up to
    number_of_questions are filled with a one-time random pick from the
    category's question bank, so every user is served the exact same set.
    """
    seen = set()
    unique_ids = []
    for qid in question_ids or []:
        key = str(qid)
        if key not in seen:
            seen.add(key)
            unique_ids.append(qid)

    if number_of_questions and len(unique_ids) < number_of_questions:
        pool_ids = _category_pool_question_ids(session, category_id)
        remaining_pool = [qid for qid in pool_ids if str(qid) not in seen]
        needed = number_of_questions - len(unique_ids)
        if needed >= len(remaining_pool):
            unique_ids.extend(remaining_pool)
        else:
            unique_ids.extend(random.sample(remaining_pool, needed))

    return unique_ids


_exam_columns_ensured = False
_rc_regions_column_ensured = False


def ensure_exam_columns(session):
    global _exam_columns_ensured
    if _exam_columns_ensured:
        return
    try:
        from sqlalchemy import text

        try:
            session.execute(text("""
                IF EXISTS (
                    SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS 
                    WHERE TABLE_NAME = 'Exams' AND COLUMN_NAME = 'title' AND (CHARACTER_MAXIMUM_LENGTH < 255 AND CHARACTER_MAXIMUM_LENGTH > 0)
                )
                BEGIN
                    ALTER TABLE Exams ALTER COLUMN title NVARCHAR(500) NOT NULL;
                END;
            """))
            session.commit()
        except Exception as title_schema_err:
            session.rollback()
            print(f"Error ensuring Exams.title schema: {title_schema_err}", flush=True)

        # Check and add subject_id, subject_name, and test_mode to Exams
        try:
            session.execute(text("""
                IF COL_LENGTH('Exams', 'subject_id') IS NULL
                BEGIN
                    ALTER TABLE Exams ADD subject_id NVARCHAR(50) NULL;
                END;
                IF COL_LENGTH('Exams', 'subject_name') IS NULL
                BEGIN
                    ALTER TABLE Exams ADD subject_name NVARCHAR(255) NULL;
                END;
                IF COL_LENGTH('Exams', 'test_mode') IS NULL
                BEGIN
                    ALTER TABLE Exams ADD test_mode NVARCHAR(50) NULL;
                END;
                IF COL_LENGTH('Exams', 'total_marks') IS NULL
                BEGIN
                    ALTER TABLE Exams ADD total_marks INT NULL;
                END;
                IF COL_LENGTH('Exams', 'is_draft') IS NULL
                BEGIN
                    ALTER TABLE Exams ADD is_draft INT NULL DEFAULT 0;
                END;
            """))
            session.commit()
        except Exception as exam_columns_err:
            session.rollback()
            print(f"Error ensuring Exams columns: {exam_columns_err}", flush=True)

        # Check and create ExamSections table
        try:
            session.execute(text("""
                IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='ExamSections' AND xtype='U')
                BEGIN
                    CREATE TABLE ExamSections (
                        section_id NVARCHAR(50) PRIMARY KEY,
                        exam_id NVARCHAR(50) NOT NULL,
                        name NVARCHAR(255) NOT NULL,
                        question_type NVARCHAR(50) NOT NULL,
                        target_count INT NULL,
                        order_number INT DEFAULT 1,
                        created_date DATETIME
                    );
                    CREATE INDEX IX_ExamSections_Exam ON ExamSections(exam_id);
                END;
            """))
            session.commit()
        except Exception:
            session.rollback()

        try:
            session.execute(text("""
                IF COL_LENGTH('ExamSections', 'target_count') IS NULL
                BEGIN
                    ALTER TABLE ExamSections ADD target_count INT NULL;
                END;
                IF COL_LENGTH('ExamSections', 'sub_heading') IS NULL
                BEGIN
                    ALTER TABLE ExamSections ADD sub_heading NVARCHAR(500) NULL;
                END;
                IF COL_LENGTH('ExamSections', 'instructions') IS NULL
                BEGIN
                    ALTER TABLE ExamSections ADD instructions NVARCHAR(MAX) NULL;
                END;
                IF COL_LENGTH('ExamSections', 'max_questions_to_answer') IS NULL
                BEGIN
                    ALTER TABLE ExamSections ADD max_questions_to_answer INT NULL;
                END;
                IF COL_LENGTH('Answers', 'is_ignored') IS NULL
                BEGIN
                    ALTER TABLE Answers ADD is_ignored INT DEFAULT 0;
                END;
                IF COL_LENGTH('Questions', 'marking_scheme') IS NULL
                BEGIN
                    ALTER TABLE Questions ADD marking_scheme NVARCHAR(MAX) NULL;
                END;
                IF COL_LENGTH('Questions', 'sub_questions') IS NULL
                BEGIN
                    ALTER TABLE Questions ADD sub_questions NVARCHAR(MAX) NULL;
                END;
            """))
            session.commit()
        except Exception as section_schema_err:
            session.rollback()
            print(
                f"Error ensuring ExamSections columns: {section_schema_err}", flush=True
            )

        from db.models import ensure_unicode_schema
        ensure_unicode_schema(session)

        # Check and add section_id to exam_question_mapping
        try:
            session.execute(text("""
                IF COL_LENGTH('exam_question_mapping', 'section_id') IS NULL
                BEGIN
                    ALTER TABLE exam_question_mapping ADD section_id NVARCHAR(50) NULL;
                END;
            """))
            session.commit()
        except Exception:
            session.rollback()

        # Printable papers are assigned directly to users, independently of
        # online-test schedules and ExamScheduleMapping.
        try:
            session.execute(text("""
                IF OBJECT_ID('QuestionPaperUserAssignments', 'U') IS NULL
                BEGIN
                    CREATE TABLE QuestionPaperUserAssignments (
                        assignment_id UNIQUEIDENTIFIER NOT NULL PRIMARY KEY,
                        exam_id UNIQUEIDENTIFIER NOT NULL,
                        user_id UNIQUEIDENTIFIER NOT NULL,
                        created_by NVARCHAR(255) NULL,
                        created_date DATETIME NOT NULL DEFAULT GETUTCDATE(),
                        CONSTRAINT UQ_QuestionPaperUserAssignments UNIQUE (exam_id, user_id)
                    );
                    CREATE INDEX IX_QuestionPaperUserAssignments_Exam
                        ON QuestionPaperUserAssignments(exam_id);
                    CREATE INDEX IX_QuestionPaperUserAssignments_User
                        ON QuestionPaperUserAssignments(user_id);
                END;
            """))
            session.commit()
        except Exception as assignment_schema_err:
            session.rollback()
            print(
                f"Error ensuring paper assignment table: {assignment_schema_err}",
                flush=True,
            )
        _exam_columns_ensured = True
    except Exception as e:
        session.rollback()


def _extract_option_prefix_rank(text):
    """Return 1-based rank (A->1, B->2, ...) if option_text starts with an embedded letter prefix."""
    m = re.match(r"^\s*(?:\(([A-Za-z])\)|([A-Za-z])[\)\.\:]|([A-Za-z])-\s+)", str(text or ""))
    if not m:
        return None
    letter = (m.group(1) or m.group(2) or m.group(3) or "").upper()
    if "A" <= letter <= "Z":
        return ord(letter) - ord("A") + 1
    return None


def _sort_options_deterministically(options):
    """Sort Option rows by explicit order_number, falling back to embedded A/B/C/D prefix."""
    if not options:
        return []

    def _sort_key(item):
        idx, opt = item
        ord_num = getattr(opt, "order_number", None)
        if ord_num is not None:
            return (0, int(ord_num), idx)
        prefix_rank = _extract_option_prefix_rank(getattr(opt, "option_text", ""))
        if prefix_rank is not None:
            return (1, prefix_rank, idx)
        return (2, idx, idx)

    return [opt for _, opt in sorted(enumerate(options), key=_sort_key)]


def _does_option_match_answer(opt_text, answer_str, opt_idx):
    """Exact prefix-stripped match (plus single-letter index fallback) without length limits."""
    ans_raw = str(answer_str or "").strip()
    if not ans_raw:
        return False
    prefix_re = r'^\s*(?:\([A-Za-z0-9]+\)\s*|[A-Za-z0-9]+[\)\.\:\-]\s*)'
    clean_opt = re.sub(prefix_re, '', str(opt_text or '')).strip().lower()
    clean_ans = re.sub(prefix_re, '', ans_raw).strip().lower()
    if clean_opt and clean_ans and clean_opt == clean_ans:
        return True
    letter_match = re.match(r'^\(?([A-Za-z])\)?[\.\)\:\-]?$', ans_raw)
    if letter_match:
        return (ord(letter_match.group(1).upper()) - 65) == opt_idx
    return False


def _parse_marking_scheme(raw):
    """Parse stored marking_scheme JSON string or dict into a normalized dict or None."""
    if not raw:
        return None
    if isinstance(raw, dict):
        return raw
    if isinstance(raw, str):
        s = raw.strip()
        if not s:
            return None
        try:
            parsed = json.loads(s)
            return parsed if isinstance(parsed, dict) else None
        except Exception:
            return None
    return None


def _serialize_marking_scheme(raw):
    """Serialize marking_scheme dict or JSON string for DB storage, or None if empty."""
    parsed = _parse_marking_scheme(raw)
    if not parsed:
        return None
    has_note = bool(str(parsed.get("note") or "").strip())
    has_steps = bool(isinstance(parsed.get("steps"), list) and len(parsed.get("steps")) > 0)
    if not has_note and not has_steps:
        return None
    return json.dumps(parsed, ensure_ascii=False)


def _parse_sub_questions(raw):
    """Parse stored sub_questions JSON string or list into a normalized list or None."""
    if not raw:
        return None
    if isinstance(raw, str):
        try:
            raw = json.loads(raw)
        except Exception:
            return None
    if isinstance(raw, list) and len(raw) > 0:
        return raw
    return None


def _serialize_sub_questions(raw):
    """Serialize sub_questions list or JSON string for DB storage, or None if empty."""
    parsed = _parse_sub_questions(raw)
    if not parsed:
        return None
    return json.dumps(parsed, ensure_ascii=False)


def _sync_question_answer_options(session, qid, q_item, created_by=None):
    if not qid:
        return
    try:
        q_type = str(q_item.get("type") or q_item.get("question_type") or "descriptive").lower()
        answer_str = str(q_item.get("answer") or "").strip()
        raw_options = q_item.get("options") or []

        raw_marks = q_item.get("marks")
        has_marks = (
            raw_marks is not None
            and not isinstance(raw_marks, bool)
            and str(raw_marks).strip() != ""
        )
        if has_marks or "marking_scheme" in q_item or "sub_questions" in q_item:
            q_row = (
                session.query(Question)
                .filter(
                    or_(
                        Question.question_id == str(qid),
                        func.cast(Question.question_id, String) == str(qid),
                    )
                )
                .first()
            )
            if q_row is not None:
                if has_marks:
                    try:
                        parsed_marks = int(round(float(raw_marks)))
                        if parsed_marks >= 0:
                            q_row.marks = parsed_marks
                    except (TypeError, ValueError):
                        pass
                if "marking_scheme" in q_item:
                    q_row.marking_scheme = _serialize_marking_scheme(q_item.get("marking_scheme"))
                if "sub_questions" in q_item:
                    q_row.sub_questions = _serialize_sub_questions(q_item.get("sub_questions"))

        existing_opts = _sort_options_deterministically(
            session.query(Option).filter_by(question_id=str(qid), active_status=1).all()
        )

        is_objective = q_type in ["choose", "multi"] or (raw_options and len(raw_options) > 0)
        if is_objective:
            correct_incoming_idx = None
            raw_corr_idx = q_item.get("correct_option_index")
            if raw_corr_idx is not None and str(raw_corr_idx).strip() != "":
                try:
                    correct_incoming_idx = int(raw_corr_idx)
                except (TypeError, ValueError):
                    correct_incoming_idx = None

            if correct_incoming_idx is None:
                for idx, r_opt in enumerate(raw_options):
                    if isinstance(r_opt, dict) and (
                        r_opt.get("is_correct") in (1, True, "1", "true")
                        or r_opt.get("isCorrect") in (1, True, "1", "true")
                    ):
                        correct_incoming_idx = idx
                        break

            if existing_opts:
                for idx, opt_obj in enumerate(existing_opts):
                    is_corr = 0
                    if correct_incoming_idx is not None:
                        if idx == correct_incoming_idx:
                            is_corr = 1
                    elif _does_option_match_answer(opt_obj.option_text, answer_str, idx):
                        is_corr = 1
                    opt_obj.is_correct = is_corr
            elif raw_options:
                for idx, r_opt in enumerate(raw_options):
                    opt_text = (
                        r_opt.get("text") or r_opt.get("option_text") or r_opt.get("value")
                        if isinstance(r_opt, dict)
                        else str(r_opt)
                    ).strip()
                    is_corr = 0
                    if correct_incoming_idx is not None:
                        if idx == correct_incoming_idx:
                            is_corr = 1
                    elif _does_option_match_answer(opt_text, answer_str, idx):
                        is_corr = 1
                    session.add(
                        Option(
                            question_id=str(qid),
                            option_text=opt_text,
                            is_correct=is_corr,
                            order_number=idx + 1,
                        )
                    )
        elif answer_str:
            if existing_opts:
                existing_opts[0].option_text = answer_str
                existing_opts[0].is_correct = 1
            else:
                session.add(
                    Option(
                        question_id=str(qid),
                        option_text=answer_str,
                        is_correct=1,
                    )
                )
    except Exception as e:
        print(f"[_sync_question_answer_options] Error syncing options for question {qid}: {e}", flush=True)


def sync_paper_answers(request):
    data = request.get_json(silent=True) or {}
    exam_id = data.get("exam_id")
    sections = data.get("sections") or []
    created_by = data.get("created_by")

    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    ensure_exam_columns(session)

    try:
        updated_count = 0
        for sec in sections:
            questions = sec.get("questions") or []
            for q_item in questions:
                qid = q_item.get("question_id") or q_item.get("id")
                if qid:
                    _sync_question_answer_options(session, qid, q_item, created_by=created_by)
                    updated_count += 1
        session.commit()
        return {
            "status": True,
            "statusMessage": f"Successfully synced answers for {updated_count} questions to database.",
            "count": updated_count,
        }, 200
    except Exception as e:
        session.rollback()
        return {"statusMessage": f"Error syncing answers: {str(e)}", "status": False}, 500
    finally:
        session.close()


def add_exam(request):
    # get exam details from the request
    data = request.get_json(silent=True) or {}
    title = data.get("title")
    description = data.get("description", None)
    institute_id = data.get("institute_id")
    duration_mins = data.get("duration_minutes", 0)
    total_questions = data.get("total_questions", 0)
    pass_mark = data.get("pass_mark", 0)
    number_of_attempts = data.get("number_of_attempts", 0)

    start_time_str = data.get("start_time", None)
    end_time_str = data.get("end_time", None)
    created_by = data.get("created_by")
    subject_id = data.get("subject_id")
    subject_name = data.get("subject_name")
    test_mode = data.get("test_mode", "online")
    total_marks = data.get("total_marks", None)

    if not title or not str(title).strip():
        return {"statusMessage": "Title is required", "status": False}, 400
    if not institute_id:
        return {"statusMessage": "Institute is required", "status": False}, 400

    # Convert ISO 8601 string to datetime object
    try:
        start_time = _to_naive_utc_datetime(start_time_str) if start_time_str else None
        end_time = _to_naive_utc_datetime(end_time_str) if end_time_str else None
    except Exception:
        return {"statusMessage": "Invalid exam date/time", "status": False}, 400

    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    ensure_exam_columns(session)

    ensure_exam_columns(session)

    try:
        if subject_id and not subject_name:
            subj_obj = session.query(Subject).filter_by(subject_id=subject_id).first()
            if subj_obj:
                subject_name = subj_obj.subject_name

        published_val = 1 if data.get("published") in (True, 1, "1", "true") else 0
        is_draft_val = 0
        if test_mode == "paper":
            is_draft_val = 1 if data.get("is_draft") in (True, 1, "1", "true") else 0

        add_exam = Exam(
            title=title,
            description=description,
            institute_id=institute_id,
            duration_mins=duration_mins,
            total_questions=total_questions,
            number_of_attempts=number_of_attempts,
            pass_mark=pass_mark,
            start_time=start_time,
            end_time=end_time,
            created_by=created_by,
            subject_id=subject_id,
            subject_name=subject_name,
            test_mode=test_mode,
            total_marks=total_marks,
            published=published_val,
            is_draft=is_draft_val,
        )
        session.add(add_exam)
        session.flush()

        exam_id = str(add_exam.exam_id) if add_exam.exam_id else None

        for dept_id in data.get("departments", []):
            if dept_id and str(dept_id).upper() != "ALL":
                session.add(
                    ExamsDepartments(
                        exam_id=exam_id,
                        department_id=str(dept_id),
                        created_by=created_by,
                    )
                )

        for team_id in data.get("teams", []):
            if team_id and str(team_id).upper() != "ALL":
                session.add(
                    ExamsTeams(
                        exam_id=exam_id, team_id=str(team_id), created_by=created_by
                    )
                )

        if test_mode == "paper" and "assigned_user_ids" in data:
            requested_user_ids = list(
                dict.fromkeys(
                    str(user_id)
                    for user_id in (data.get("assigned_user_ids") or [])
                    if user_id
                )
            )
            valid_users = []
            if requested_user_ids:
                valid_users = (
                    session.query(User)
                    .filter(
                        func.cast(User.user_id, String).in_(requested_user_ids),
                        func.cast(User.institute_id, String) == str(institute_id),
                        func.lower(User.user_role).in_(
                            ["user", "candidate", "student"]
                        ),
                        or_(User.active_status == 1, User.active_status == None),
                        or_(User.is_deleted == 0, User.is_deleted == None),
                    )
                    .all()
                )
            valid_ids = {str(user.user_id).lower() for user in valid_users}
            requested_ids_lower = {uid.lower() for uid in requested_user_ids}
            if len(valid_ids) != len(requested_ids_lower):
                fallback_users = (
                    session.query(User)
                    .filter(
                        func.cast(User.user_id, String).in_(requested_user_ids),
                        func.cast(User.institute_id, String) == str(institute_id),
                        or_(User.is_deleted == 0, User.is_deleted == None),
                    )
                    .all()
                )
                valid_ids = {str(user.user_id).lower() for user in fallback_users}
                if len(valid_ids) != len(requested_ids_lower):
                    session.rollback()
                    return {
                        "statusMessage": "One or more selected users are invalid or outside this institute.",
                        "status": False,
                    }, 400
            for user_id in requested_user_ids:
                session.add(
                    QuestionPaperUserAssignment(
                        exam_id=exam_id,
                        user_id=user_id,
                        created_by=created_by,
                    )
                )

        sections_list = data.get("sections", [])
        if sections_list:
            category_counts = {}
            for sec_idx, sec in enumerate(sections_list, 1):
                sec_name = sec.get("name") or f"Section {sec_idx}"
                sec_type = sec.get("question_type") or "objective"
                raw_target_cnt = sec.get("target_count") or sec.get("targetCount")
                raw_max_q = sec.get("max_questions_to_answer")
                if raw_max_q is None:
                    raw_max_q = sec.get("maxQuestionsToAnswer")
                max_q_val = None
                if raw_max_q is not None and str(raw_max_q).strip() != "":
                    try:
                        max_q_val = int(raw_max_q)
                    except (TypeError, ValueError):
                        session.rollback()
                        session.close()
                        return {"statusMessage": f"Invalid maximum questions to answer in {sec_name}", "status": False}, 400
                    sec_qs_len = len(sec.get("questions", []) or [])
                    sec_total_q = int(raw_target_cnt) if raw_target_cnt else sec_qs_len
                    if max_q_val < 1 or (sec_total_q > 0 and max_q_val > sec_total_q):
                        session.rollback()
                        session.close()
                        return {
                            "statusMessage": f"Maximum questions to answer ({max_q_val}) in {sec_name} must be between 1 and total questions ({sec_total_q}).",
                            "status": False,
                        }, 400
                raw_sub = str(sec.get("sub_heading") or sec.get("instructions") or "").strip()
                raw_instr = str(sec.get("instructions") or sec.get("sub_heading") or "").strip()
                new_sec = ExamSection(
                    exam_id=exam_id,
                    name=sec_name,
                    sub_heading=raw_sub[:500],
                    instructions=raw_instr,
                    question_type=sec_type,
                    target_count=raw_target_cnt,
                    max_questions_to_answer=max_q_val,
                    order_number=sec.get("order_number") or sec_idx,
                )
                session.add(new_sec)
                session.flush()

                for q_idx, q_item in enumerate(sec.get("questions", []), 1):
                    qid = q_item.get("question_id") or q_item.get("id")
                    if not qid:
                        continue
                    cat_id = q_item.get("category_id")
                    if not cat_id:
                        q_map = (
                            session.query(QuestionMapping)
                            .filter_by(question_id=qid)
                            .first()
                        )
                        if q_map:
                            cat_id = q_map.category_id

                    new_eqm = ExamQuestionMapping(
                        exam_id=exam_id,
                        category_id=cat_id,
                        question_id=qid,
                        section_id=str(new_sec.section_id),
                        order_number=q_idx,
                    )
                    session.add(new_eqm)

                    # Ensure QuestionMedia is preserved/saved if provided
                    q_img = q_item.get("image_url") or ""
                    q_med = q_item.get("media") or []
                    if not q_img and isinstance(q_med, list) and len(q_med) > 0:
                        q_img = q_med[0].get("file_url") or q_med[0].get("url") or ""
                    if q_img:
                        existing_qm = session.query(QuestionMedia).filter_by(question_id=qid, active_status=1).first()
                        if not existing_qm:
                            session.add(QuestionMedia(
                                question_id=qid,
                                media_type="image",
                                file_url=q_img,
                                order_number=1,
                                created_by=created_by
                            ))
                        elif existing_qm.file_url != q_img:
                            existing_qm.file_url = q_img

                    # Sync question answer and option correctness in DB
                    _sync_question_answer_options(session, qid, q_item, created_by=created_by)

                    if cat_id:
                        category_counts[cat_id] = category_counts.get(cat_id, 0) + 1

            for cat_id, count in category_counts.items():
                session.add(
                    ExamMapping(
                        exam_id=exam_id,
                        category_id=cat_id,
                        number_of_questions=count,
                        randomize_questions=0,
                        created_by=created_by,
                    )
                )
        else:
            categories_list = data.get("categories", [])
            for category in categories_list:
                category_id = category.get("category_id")
                if not category_id:
                    continue
                raw_noq = (
                    category.get("number_of_questions")
                    if category.get("number_of_questions") is not None
                    else category.get("questions", 0)
                )
                try:
                    number_of_questions = int(raw_noq or 0)
                except (ValueError, TypeError):
                    number_of_questions = 0
                randomize_questions = category.get("randomize_questions", 0)
                if randomize_questions == True:
                    randomize_questions = 1
                else:
                    randomize_questions = 0

                pool_count = len(_category_pool_question_ids(session, category_id))
                if number_of_questions and pool_count < number_of_questions:
                    session.rollback()
                    return {
                        "statusMessage": f"Question bank does not have enough questions (requested {number_of_questions}, available {pool_count})",
                        "status": False,
                    }, 400

                new_mapping = ExamMapping(
                    exam_id=exam_id,
                    category_id=category_id,
                    number_of_questions=number_of_questions,
                    randomize_questions=randomize_questions,
                    created_by=created_by,
                )
                session.add(new_mapping)
                if randomize_questions == 0:
                    questions_list = _resolve_fixed_question_ids(
                        session,
                        category_id,
                        number_of_questions,
                        category.get("question_ids", []),
                    )
                    for question_id in questions_list:
                        add_exam_question_mapping = ExamQuestionMapping(
                            exam_id=exam_id,
                            category_id=category_id,
                            question_id=question_id,
                        )
                        session.add(add_exam_question_mapping)

        if data.get("qa_session_key"):
            from others.ai_credits import sync_qa_session_metadata
            sync_qa_session_metadata(
                session,
                session_key=data.get("qa_session_key"),
                title=title,
                subject=subject_name,
                exam_id=exam_id,
            )

        session.commit()
        json_data = {
            "statusMessage": "Exam inserted successfully",
            "status": True,
            "exam_id": exam_id,
        }
        return json_data, 200
    except Exception as e:
        session.rollback()
        import traceback

        traceback.print_exc()
        print(
            f"{e} occurred while inserting exam at line {sys.exc_info()[-1].tb_lineno}"
        )
        json_data = {
            "statusMessage": f"Error inserting exam: {str(e)}",
            "status": False,
        }
        return json_data, 500


def update_exam(request):
    data = request.json
    exam_id = data.get("exam_id") or data.get("id")
    if not exam_id:
        return {"statusMessage": "Missing exam_id", "status": False}, 400

    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    ensure_exam_columns(session)

    try:
        exam = session.query(Exam).filter(Exam.exam_id == exam_id).first()
        if not exam:
            return {"statusMessage": "Exam not found", "status": False}, 404

        if is_exam_active_or_attended(session, exam_id):
            return {
                "statusMessage": "This test cannot be edited because it is currently active or is being attended by users.",
                "status": False,
            }, 400

        # Protect finalized paper questions: allow editing only if is_draft == 1
        if (
            getattr(exam, "test_mode", None) == "paper"
            and getattr(exam, "is_draft", 0) != 1
        ):
            return {
                "statusMessage": "This question paper is finalized and cannot be edited.",
                "status": False,
            }, 400

        # Allow updating draft status (e.g. when finalizing a draft to is_draft = 0)
        if getattr(exam, "test_mode", None) == "paper" and "is_draft" in data:
            exam.is_draft = 1 if data.get("is_draft") in (True, 1, "1", "true") else 0

        # update scalar fields
        exam.title = data.get("title", exam.title)
        exam.description = data.get("description", exam.description)
        exam.institute_id = data.get("institute_id", exam.institute_id)
        exam.duration_mins = data.get("duration_minutes", exam.duration_mins)
        exam.total_questions = data.get("total_questions", exam.total_questions)
        exam.pass_mark = data.get("pass_mark", exam.pass_mark)
        exam.number_of_attempts = data.get(
            "number_of_attempts", exam.number_of_attempts
        )
        if "subject_id" in data:
            exam.subject_id = data.get("subject_id")
        if "subject_name" in data:
            exam.subject_name = data.get("subject_name")
        elif data.get("subject_id"):
            subj_obj = (
                session.query(Subject)
                .filter_by(subject_id=data.get("subject_id"))
                .first()
            )
            if subj_obj:
                exam.subject_name = subj_obj.subject_name

        if "test_mode" in data and data.get("test_mode"):
            exam.test_mode = data.get("test_mode")
        if "total_marks" in data:
            exam.total_marks = data.get("total_marks")
        if "published" in data:
            exam.published = 1 if data.get("published") in (True, 1, "1", "true") else 0

        # handle optional start/end times
        start_time_str = data.get("start_time", None)
        end_time_str = data.get("end_time", None)

        # updated_by and updated_date
        exam.updated_by = data.get("updated_by", exam.updated_by)
        exam.updated_date = datetime.utcnow()

        if start_time_str:
            try:
                exam.start_time = _to_naive_utc_datetime(start_time_str)
            except Exception:
                pass
        if end_time_str:
            try:
                exam.end_time = _to_naive_utc_datetime(end_time_str)
            except Exception:
                pass

        # remove ExamMapping, ExamQuestionMapping, ExamSection, ExamsDepartments, and ExamsTeams rows for this exam
        session.query(ExamMapping).filter(ExamMapping.exam_id == exam_id).delete(
            synchronize_session=False
        )
        session.query(ExamQuestionMapping).filter(
            ExamQuestionMapping.exam_id == exam_id
        ).delete(synchronize_session=False)
        session.query(ExamSection).filter(ExamSection.exam_id == exam_id).delete(
            synchronize_session=False
        )
        session.query(ExamsDepartments).filter(
            ExamsDepartments.exam_id == exam_id
        ).delete(synchronize_session=False)
        session.query(ExamsTeams).filter(ExamsTeams.exam_id == exam_id).delete(
            synchronize_session=False
        )
        if "assigned_user_ids" in data:
            session.query(QuestionPaperUserAssignment).filter(
                QuestionPaperUserAssignment.exam_id == exam_id
            ).delete(synchronize_session=False)

        updated_by_user = data.get("updated_by")
        for dept_id in data.get("departments", []):
            if dept_id and str(dept_id).upper() != "ALL":
                session.add(
                    ExamsDepartments(
                        exam_id=exam_id,
                        department_id=str(dept_id),
                        created_by=updated_by_user,
                    )
                )

        for team_id in data.get("teams", []):
            if team_id and str(team_id).upper() != "ALL":
                session.add(
                    ExamsTeams(
                        exam_id=exam_id,
                        team_id=str(team_id),
                        created_by=updated_by_user,
                    )
                )

        if getattr(exam, "test_mode", None) == "paper" and "assigned_user_ids" in data:
            requested_user_ids = list(
                dict.fromkeys(
                    str(user_id)
                    for user_id in (data.get("assigned_user_ids") or [])
                    if user_id
                )
            )
            valid_users = []
            if requested_user_ids:
                valid_users = (
                    session.query(User)
                    .filter(
                        func.cast(User.user_id, String).in_(requested_user_ids),
                        func.cast(User.institute_id, String) == str(exam.institute_id),
                        func.lower(User.user_role).in_(
                            ["user", "candidate", "student"]
                        ),
                        or_(User.active_status == 1, User.active_status == None),
                        or_(User.is_deleted == 0, User.is_deleted == None),
                    )
                    .all()
                )
            valid_ids = {str(user.user_id).lower() for user in valid_users}
            requested_ids_lower = {uid.lower() for uid in requested_user_ids}
            if len(valid_ids) != len(requested_ids_lower):
                fallback_users = (
                    session.query(User)
                    .filter(
                        func.cast(User.user_id, String).in_(requested_user_ids),
                        func.cast(User.institute_id, String) == str(exam.institute_id),
                        or_(User.is_deleted == 0, User.is_deleted == None),
                    )
                    .all()
                )
                valid_ids = {str(user.user_id).lower() for user in fallback_users}
                if len(valid_ids) != len(requested_ids_lower):
                    session.rollback()
                    return {
                        "statusMessage": "One or more selected users are invalid or outside this institute.",
                        "status": False,
                    }, 400
            for user_id in requested_user_ids:
                session.add(
                    QuestionPaperUserAssignment(
                        exam_id=exam_id,
                        user_id=user_id,
                        created_by=updated_by_user,
                    )
                )

        sections_list = data.get("sections", [])
        if sections_list:
            category_counts = {}
            for sec_idx, sec in enumerate(sections_list, 1):
                sec_name = sec.get("name") or f"Section {sec_idx}"
                sec_type = sec.get("question_type") or "objective"
                raw_target_cnt = sec.get("target_count") or sec.get("targetCount")
                raw_max_q = sec.get("max_questions_to_answer")
                if raw_max_q is None:
                    raw_max_q = sec.get("maxQuestionsToAnswer")
                max_q_val = None
                if raw_max_q is not None and str(raw_max_q).strip() != "":
                    try:
                        max_q_val = int(raw_max_q)
                    except (TypeError, ValueError):
                        session.rollback()
                        session.close()
                        return {"statusMessage": f"Invalid maximum questions to answer in {sec_name}", "status": False}, 400
                    sec_qs_len = len(sec.get("questions", []) or [])
                    sec_total_q = int(raw_target_cnt) if raw_target_cnt else sec_qs_len
                    if max_q_val < 1 or (sec_total_q > 0 and max_q_val > sec_total_q):
                        session.rollback()
                        session.close()
                        return {
                            "statusMessage": f"Maximum questions to answer ({max_q_val}) in {sec_name} must be between 1 and total questions ({sec_total_q}).",
                            "status": False,
                        }, 400
                raw_sub = str(sec.get("sub_heading") or sec.get("instructions") or "").strip()
                raw_instr = str(sec.get("instructions") or sec.get("sub_heading") or "").strip()
                new_sec = ExamSection(
                    exam_id=exam_id,
                    name=sec_name,
                    sub_heading=raw_sub[:500],
                    instructions=raw_instr,
                    question_type=sec_type,
                    target_count=raw_target_cnt,
                    max_questions_to_answer=max_q_val,
                    order_number=sec.get("order_number") or sec_idx,
                )
                session.add(new_sec)
                session.flush()

                for q_idx, q_item in enumerate(sec.get("questions", []), 1):
                    qid = q_item.get("question_id") or q_item.get("id")
                    if not qid:
                        continue
                    cat_id = q_item.get("category_id")
                    if not cat_id:
                        q_map = (
                            session.query(QuestionMapping)
                            .filter_by(question_id=qid)
                            .first()
                        )
                        if q_map:
                            cat_id = q_map.category_id

                    new_eqm = ExamQuestionMapping(
                        exam_id=exam_id,
                        category_id=cat_id,
                        question_id=qid,
                        section_id=str(new_sec.section_id),
                        order_number=q_idx,
                    )
                    session.add(new_eqm)

                    # Ensure QuestionMedia is preserved/saved if provided
                    q_img = q_item.get("image_url") or ""
                    q_med = q_item.get("media") or []
                    if not q_img and isinstance(q_med, list) and len(q_med) > 0:
                        q_img = q_med[0].get("file_url") or q_med[0].get("url") or ""
                    if q_img:
                        existing_qm = session.query(QuestionMedia).filter_by(question_id=qid, active_status=1).first()
                        if not existing_qm:
                            session.add(QuestionMedia(
                                question_id=qid,
                                media_type="image",
                                file_url=q_img,
                                order_number=1,
                                created_by=updated_by_user
                            ))
                        elif existing_qm.file_url != q_img:
                            existing_qm.file_url = q_img

                    # Sync question answer and option correctness in DB
                    _sync_question_answer_options(session, qid, q_item, created_by=updated_by_user)

                    if cat_id:
                        category_counts[cat_id] = category_counts.get(cat_id, 0) + 1

            for cat_id, count in category_counts.items():
                session.add(
                    ExamMapping(
                        exam_id=exam_id,
                        category_id=cat_id,
                        number_of_questions=count,
                        randomize_questions=0,
                        created_by=updated_by_user,
                    )
                )
        else:
            categories_list = data.get("categories", [])
            for category in categories_list:
                category_id = category.get("category_id")
                if not category_id:
                    continue
                raw_noq = (
                    category.get("number_of_questions")
                    if category.get("number_of_questions") is not None
                    else category.get("questions", 0)
                )
                try:
                    number_of_questions = int(raw_noq or 0)
                except (ValueError, TypeError):
                    number_of_questions = 0
                randomize_questions = category.get("randomize_questions", 0)
                if randomize_questions == True:
                    randomize_questions = 1
                else:
                    randomize_questions = 0

                pool_count = len(_category_pool_question_ids(session, category_id))
                if number_of_questions and pool_count < number_of_questions:
                    session.rollback()
                    return {
                        "statusMessage": f"Question bank does not have enough questions (requested {number_of_questions}, available {pool_count})",
                        "status": False,
                    }, 400

                new_mapping = ExamMapping(
                    exam_id=exam_id,
                    category_id=category_id,
                    number_of_questions=number_of_questions,
                    randomize_questions=randomize_questions,
                )
                session.add(new_mapping)
                if randomize_questions == 0:
                    questions_list = _resolve_fixed_question_ids(
                        session,
                        category_id,
                        number_of_questions,
                        category.get("question_ids", []),
                    )
                    for question_id in questions_list:
                        add_exam_question_mapping = ExamQuestionMapping(
                            exam_id=exam_id,
                            category_id=category_id,
                            question_id=question_id,
                        )
                        session.add(add_exam_question_mapping)

        if data.get("qa_session_key"):
            from others.ai_credits import sync_qa_session_metadata
            sync_qa_session_metadata(
                session,
                session_key=data.get("qa_session_key"),
                title=exam.title,
                subject=exam.subject_name,
                exam_id=exam_id,
            )

        session.commit()
        return {"statusMessage": "Exam updated successfully", "status": True}, 200
    except Exception as e:
        print(
            f"{e} occurred while updating exam at line {sys.exc_info()[-1].tb_lineno}"
        )
        session.rollback()
        return {"statusMessage": "Error updating exam", "status": False}, 500


def delete_exam(exam_id, deleted_by):
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    ensure_exam_columns(session)

    exam_id_str = str(exam_id).strip()

    exam = session.query(Exam).filter(
        (Exam.exam_id == exam_id_str) | (func.cast(Exam.exam_id, String) == exam_id_str)
    ).first()
    if not exam:
        return {"statusMessage": "Exam not found", "status": False}, 404

    if is_exam_active_or_attended(session, exam_id_str):
        return {
            "statusMessage": "Exam cannot be deleted because it has active schedules or student submissions.",
            "status": False,
        }, 400

    try:
        # 1. Clean up unused schedules and their mappings (if any without attempts)
        schedules = session.query(ExamSchedule).filter(
            func.cast(ExamSchedule.exam_id, String) == exam_id_str
        ).all()
        for sched in schedules:
            session.query(ExamScheduleMapping).filter(
                func.cast(ExamScheduleMapping.schedule_id, String) == str(sched.schedule_id)
            ).delete(synchronize_session=False)
            session.delete(sched)

        # 2. Clean up all child and mapping records
        session.query(ExamQuestionMapping).filter(
            func.cast(ExamQuestionMapping.exam_id, String) == exam_id_str
        ).delete(synchronize_session=False)

        session.query(ExamMapping).filter(
            func.cast(ExamMapping.exam_id, String) == exam_id_str
        ).delete(synchronize_session=False)

        session.query(ExamSection).filter(
            func.cast(ExamSection.exam_id, String) == exam_id_str
        ).delete(synchronize_session=False)

        session.query(ExamsDepartments).filter(
            func.cast(ExamsDepartments.exam_id, String) == exam_id_str
        ).delete(synchronize_session=False)

        session.query(ExamsTeams).filter(
            func.cast(ExamsTeams.exam_id, String) == exam_id_str
        ).delete(synchronize_session=False)

        session.query(QuestionPaperUserAssignment).filter(
            func.cast(QuestionPaperUserAssignment.exam_id, String) == exam_id_str
        ).delete(synchronize_session=False)

        # 3. Delete the exam row safely without pyodbc/ODBC Driver 17 UUID cast failure
        session.execute(
            text("DELETE FROM Exams WHERE CAST(exam_id AS NVARCHAR(64)) = :eid OR exam_id = :eid"),
            {"eid": exam_id_str}
        )
        session.commit()
        return {"statusMessage": "Exam deleted successfully", "status": True}, 200
    except Exception as e:
        session.rollback()
        print(
            f"{e} occurred while deleting exam at line {sys.exc_info()[-1].tb_lineno}"
        )
        return {"statusMessage": f"Error deleting exam: {str(e)}", "status": False}, 500
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    ensure_exam_columns(session)

    exam = session.query(Exam).filter_by(exam_id=exam_id).first()
    if not exam:
        return {"statusMessage": "Exam not found", "status": False}, 404

    try:
        # delete exam question mappings
        session.query(ExamQuestionMapping).filter_by(exam_id=exam_id).delete()
        # delete exam mappings
        session.query(ExamMapping).filter_by(exam_id=exam_id).delete()
        session.query(QuestionPaperUserAssignment).filter_by(exam_id=exam_id).delete()
        # delete the exam
        session.delete(exam)
        session.commit()
        return {"statusMessage": "Exam deleted successfully", "status": True}, 200
    except Exception as e:
        session.rollback()
        print(
            f"{e} occurred while deleting exam at line {sys.exc_info()[-1].tb_lineno}"
        )
        return {"statusMessage": f"Error deleting exam: {str(e)}", "status": False}, 500


def publish_exam(request):
    data = request.get_json(silent=True) or {}
    exam_id = data.get("exam_id") or data.get("id")
    if not exam_id:
        return {"statusMessage": "Missing exam_id", "status": False}, 400

    published = 1 if data.get("published", True) in (True, 1, "1", "true") else 0

    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    ensure_exam_columns(session)

    try:
        exam = session.query(Exam).filter(Exam.exam_id == exam_id).first()
        if not exam:
            return {"statusMessage": "Question paper not found", "status": False}, 404

        exam.published = published
        exam.updated_date = datetime.utcnow()
        if g and hasattr(g, "user_id") and g.user_id:
            exam.updated_by = g.user_id

        session.commit()
        status_msg = (
            "Question paper published successfully"
            if published == 1
            else "Question paper moved to draft"
        )
        return {
            "statusMessage": status_msg,
            "status": True,
            "published": published,
            "exam_id": str(exam_id),
        }, 200
    except Exception as e:
        session.rollback()
        print(f"Error publishing exam {exam_id}: {e}", flush=True)
        return {
            "statusMessage": f"Error publishing question paper: {str(e)}",
            "status": False,
        }, 500


def _batch_exam_question_and_mark_stats(session, exam_ids):
    """
    Batch-computes (q_counts_by_exam, marks_by_exam) for a list of exam_ids.
    - q_counts_by_exam: total distinct mapped questions per exam.
    - marks_by_exam: sum of Question.marks per exam, respecting
      ExamSection.max_questions_to_answer when configured (> 0).
    """
    q_counts_by_exam = {}
    marks_by_exam = {}
    if not exam_ids:
        return q_counts_by_exam, marks_by_exam

    sec_rows = (
        session.query(
            ExamSection.exam_id,
            ExamSection.section_id,
            ExamSection.max_questions_to_answer,
        )
        .filter(ExamSection.exam_id.in_(exam_ids))
        .order_by(ExamSection.order_number.asc(), ExamSection.created_date.asc())
        .all()
    )
    sections_by_exam = {}
    for eid, sid, max_q in sec_rows:
        sections_by_exam.setdefault(str(eid).strip().lower(), []).append(
            (str(sid).strip().lower(), max_q)
        )

    eqm_rows = (
        session.query(
            ExamQuestionMapping.exam_id,
            ExamQuestionMapping.section_id,
            ExamQuestionMapping.question_id,
            func.coalesce(Question.marks, 1),
        )
        .join(Question, Question.question_id == ExamQuestionMapping.question_id)
        .filter(ExamQuestionMapping.exam_id.in_(exam_ids))
        .order_by(ExamQuestionMapping.order_number.asc())
        .all()
    )

    seen_by_exam = {}
    sec_marks_by_exam = {}
    unsectioned_by_exam = {}

    for eid, sid, qid, q_marks in eqm_rows:
        eid_str = str(eid).strip().lower()
        qid_str = str(qid).strip().lower()
        seen = seen_by_exam.setdefault(eid_str, set())
        if qid_str in seen:
            continue
        seen.add(qid_str)

        mark_val = float(q_marks if q_marks is not None else 1.0)
        if sid is not None and str(sid).strip():
            sec_marks_by_exam.setdefault(eid_str, {}).setdefault(
                str(sid).strip().lower(), []
            ).append(mark_val)
        else:
            unsectioned_by_exam[eid_str] = unsectioned_by_exam.get(eid_str, 0.0) + mark_val

    for eid_raw in exam_ids:
        eid_key = str(eid_raw)
        eid_norm = eid_key.strip().lower()
        seen = seen_by_exam.get(eid_norm, set())
        q_counts_by_exam[eid_key] = len(seen)
        total_m = 0.0
        sec_map = sec_marks_by_exam.get(eid_norm, {})
        handled_sids = set()

        for sid_str, max_q in sections_by_exam.get(eid_norm, []):
            handled_sids.add(sid_str)
            m_list = sec_map.get(sid_str, [])
            if max_q is not None and int(max_q) > 0:
                m_list = m_list[: int(max_q)]
            total_m += sum(m_list)

        for sid_str, m_list in sec_map.items():
            if sid_str not in handled_sids:
                total_m += sum(m_list)

        total_m += unsectioned_by_exam.get(eid_norm, 0.0)
        marks_by_exam[eid_key] = total_m

    return q_counts_by_exam, marks_by_exam


def get_exam_details(request):
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    ensure_exam_columns(session)

    try:
        filter = []
        args = getattr(request, "args", {})
        if args.get("institute_id", None):
            inst_val = str(args["institute_id"]).strip()
            if "," in inst_val:
                inst_ids = [i.strip() for i in inst_val.split(",") if i.strip()]
                filter.append(Exam.institute_id.in_(inst_ids))
            else:
                filter.append(Exam.institute_id == inst_val)
        else:
            try:
                current_user = getattr(g, "current_user", None)
                if current_user and getattr(
                    current_user, "user_role", ""
                ).lower() not in ("super_admin", "superadmin", "super-admin"):
                    if getattr(current_user, "institute_id", None):
                        filter.append(Exam.institute_id == current_user.institute_id)
            except Exception:
                pass
        if args.get("name", None):
            filter.append(Exam.title.ilike(f"%{args.get('name')}%"))
        if args.get("created_before", None):
            try:
                cb_val = str(args["created_before"]).strip()
                created_before = datetime.fromisoformat(cb_val.replace("Z", "+00:00"))
                if len(cb_val) <= 10 or (
                    created_before.hour == 0
                    and created_before.minute == 0
                    and created_before.second == 0
                ):
                    created_before = created_before.replace(
                        hour=23, minute=59, second=59, microsecond=999999
                    )
                filter.append(Exam.created_date <= created_before)
            except Exception as e:
                print(f"Error parsing created_before date in exams: {e}", flush=True)
        if args.get("created_after", None):
            try:
                ca_val = str(args["created_after"]).strip()
                created_after = datetime.fromisoformat(ca_val.replace("Z", "+00:00"))
                filter.append(Exam.created_date >= created_after)
            except Exception as e:
                print(f"Error parsing created_after date in exams: {e}", flush=True)
        created_by = args.get("created_by", None)
        if created_by:
            user = (
                session.query(User)
                .filter(or_(User.user_id == created_by, User.username == created_by))
                .first()
            )
            if user:
                filter.append(Exam.created_by == user.user_id)
            else:
                filter.append(Exam.created_by == created_by)
        has_specific_exam_id = bool(args.get("exam_id", None))
        if has_specific_exam_id:
            req_exam_id = str(args["exam_id"]).strip()
            # If a schedule_id was passed, look up its master exam_id in PaperSchedules
            try:
                from db.models import PaperSchedule
                ps = session.query(PaperSchedule).filter(
                    or_(
                        PaperSchedule.schedule_id == req_exam_id,
                        func.cast(PaperSchedule.schedule_id, String) == req_exam_id,
                    )
                ).first()
                if ps and ps.exam_id:
                    req_exam_id = str(ps.exam_id).strip()
            except Exception as e:
                print(f"[get_exam_details] PaperSchedule lookup error: {e}", flush=True)

            filter.append(Exam.exam_id == req_exam_id)

        test_mode_arg = args.get("test_mode", None) or args.get("exam_type_mode", None)
        if test_mode_arg:
            tm_val = str(test_mode_arg).strip().lower()
            if tm_val == "paper":
                # Question papers are a separate workflow from online tests.
                # Legacy rows without a mode belong to the online-test flow and
                # must not leak into the question-paper list.
                filter.append(Exam.test_mode == "paper")
            elif tm_val == "online":
                filter.append(
                    or_(
                        Exam.test_mode == "online",
                        Exam.test_mode == None,
                        Exam.test_mode == "",
                    )
                )
            elif tm_val == "all":
                pass
        elif not has_specific_exam_id:
            filter.append(
                or_(
                    Exam.test_mode == "online",
                    Exam.test_mode == None,
                    Exam.test_mode == "",
                )
            )

        published_arg = args.get("published", None)
        if published_arg is not None:
            if str(published_arg).lower() in ("1", "true"):
                filter.append(Exam.published == 1)
            elif str(published_arg).lower() in ("0", "false"):
                filter.append(or_(Exam.published == 0, Exam.published == None))

        is_draft_arg = args.get("is_draft", None)
        if is_draft_arg is not None:
            if str(is_draft_arg).lower() in ("1", "true"):
                filter.append(Exam.is_draft == 1)
            elif str(is_draft_arg).lower() in ("0", "false"):
                filter.append(or_(Exam.is_draft == 0, Exam.is_draft == None))

        dept_arg = args.get("departments", None) or args.get("department", None)
        if dept_arg:
            dept_ids = [d.strip() for d in str(dept_arg).split(",") if d.strip()]
            if dept_ids:
                resolved_dept_keys = set(dept_ids)
                try:
                    dept_objs = (
                        session.query(InstituteDepartment)
                        .filter(
                            or_(
                                InstituteDepartment.department_id.in_(dept_ids),
                                InstituteDepartment.name.in_(dept_ids),
                            )
                        )
                        .all()
                    )
                    for d in dept_objs:
                        if d.department_id:
                            resolved_dept_keys.add(str(d.department_id))
                        if d.name:
                            resolved_dept_keys.add(str(d.name))
                except Exception:
                    pass
                all_dept_keys = list(resolved_dept_keys)

                exam_dept_ids = [
                    r[0]
                    for r in session.query(ExamsDepartments.exam_id)
                    .filter(ExamsDepartments.department_id.in_(all_dept_keys))
                    .all()
                ]
                cat_exam_ids = [
                    r[0]
                    for r in session.query(ExamMapping.exam_id)
                    .join(
                        CategoriesDepartments,
                        CategoriesDepartments.category_id == ExamMapping.category_id,
                    )
                    .filter(CategoriesDepartments.department_id.in_(all_dept_keys))
                    .all()
                ]
                user_exam_ids = [
                    r[0]
                    for r in session.query(Exam.exam_id)
                    .join(User, User.user_id == Exam.created_by)
                    .filter(User.department_id.in_(all_dept_keys))
                    .all()
                ]
                sched_exam_ids = [
                    r[0]
                    for r in session.query(ExamSchedule.exam_id)
                    .join(
                        ExamScheduleMapping,
                        ExamScheduleMapping.schedule_id == ExamSchedule.schedule_id,
                    )
                    .filter(ExamScheduleMapping.department_id.in_(all_dept_keys))
                    .all()
                ]
                assigned_exam_ids = [
                    r[0]
                    for r in session.query(QuestionPaperUserAssignment.exam_id)
                    .join(User, User.user_id == QuestionPaperUserAssignment.user_id)
                    .filter(User.department_id.in_(all_dept_keys))
                    .all()
                ]
                matching_exam_ids = list(
                    set(
                        exam_dept_ids
                        + cat_exam_ids
                        + user_exam_ids
                        + sched_exam_ids
                        + assigned_exam_ids
                    )
                )
                filter.append(
                    Exam.exam_id.in_(
                        matching_exam_ids if matching_exam_ids else ["__none__"]
                    )
                )

            pass
            if False:
                cat_exam_ids = [
                    r[0]
                    for r in session.query(ExamMapping.exam_id)
                    .join(
                        CategoriesDepartments,
                        CategoriesDepartments.category_id == ExamMapping.category_id,
                    )
                    .filter(CategoriesDepartments.department_id.in_(dept_ids))
                    .all()
                ]
                user_exam_ids = [
                    r[0]
                    for r in session.query(Exam.exam_id)
                    .join(User, User.user_id == Exam.created_by)
                    .filter(User.department_id.in_(dept_ids))
                    .all()
                ]
                sched_exam_ids = [
                    r[0]
                    for r in session.query(ExamSchedule.exam_id)
                    .join(
                        ExamScheduleMapping,
                        ExamScheduleMapping.schedule_id == ExamSchedule.schedule_id,
                    )
                    .filter(ExamScheduleMapping.department_id.in_(dept_ids))
                    .all()
                ]
                matching_exam_ids = list(
                    set(cat_exam_ids + user_exam_ids + sched_exam_ids)
                )
                filter.append(
                    Exam.exam_id.in_(
                        matching_exam_ids if matching_exam_ids else ["__none__"]
                    )
                )

        team_arg = args.get("teams", None) or args.get("team", None)
        if team_arg:
            team_ids = [t.strip() for t in str(team_arg).split(",") if t.strip()]
            if team_ids:
                resolved_team_keys = set(team_ids)
                try:
                    team_objs = (
                        session.query(InstituteTeam)
                        .filter(
                            or_(
                                InstituteTeam.team_id.in_(team_ids),
                                InstituteTeam.name.in_(team_ids),
                            )
                        )
                        .all()
                    )
                    for t in team_objs:
                        if t.team_id:
                            resolved_team_keys.add(str(t.team_id))
                        if t.name:
                            resolved_team_keys.add(str(t.name))
                except Exception:
                    pass
                all_team_keys = list(resolved_team_keys)

                exam_team_ids = [
                    r[0]
                    for r in session.query(ExamsTeams.exam_id)
                    .filter(ExamsTeams.team_id.in_(all_team_keys))
                    .all()
                ]
                cat_exam_ids = [
                    r[0]
                    for r in session.query(ExamMapping.exam_id)
                    .join(
                        CategoriesTeams,
                        CategoriesTeams.category_id == ExamMapping.category_id,
                    )
                    .filter(CategoriesTeams.team_id.in_(all_team_keys))
                    .all()
                ]
                user_exam_ids = [
                    r[0]
                    for r in session.query(Exam.exam_id)
                    .join(User, User.user_id == Exam.created_by)
                    .filter(User.team_id.in_(all_team_keys))
                    .all()
                ]
                sched_exam_ids = [
                    r[0]
                    for r in session.query(ExamSchedule.exam_id)
                    .join(
                        ExamScheduleMapping,
                        ExamScheduleMapping.schedule_id == ExamSchedule.schedule_id,
                    )
                    .filter(ExamScheduleMapping.team_id.in_(all_team_keys))
                    .all()
                ]
                assigned_exam_ids = [
                    r[0]
                    for r in session.query(QuestionPaperUserAssignment.exam_id)
                    .join(User, User.user_id == QuestionPaperUserAssignment.user_id)
                    .filter(User.team_id.in_(all_team_keys))
                    .all()
                ]
                matching_exam_ids = list(
                    set(
                        exam_team_ids
                        + cat_exam_ids
                        + user_exam_ids
                        + sched_exam_ids
                        + assigned_exam_ids
                    )
                )
                filter.append(
                    Exam.exam_id.in_(
                        matching_exam_ids if matching_exam_ids else ["__none__"]
                    )
                )

            if False:
                cat_exam_ids = [
                    r[0]
                    for r in session.query(ExamMapping.exam_id)
                    .join(
                        CategoriesTeams,
                        CategoriesTeams.category_id == ExamMapping.category_id,
                    )
                    .filter(CategoriesTeams.team_id.in_(team_ids))
                    .all()
                ]
                user_exam_ids = [
                    r[0]
                    for r in session.query(Exam.exam_id)
                    .join(User, User.user_id == Exam.created_by)
                    .filter(User.team_id.in_(team_ids))
                    .all()
                ]
                sched_exam_ids = [
                    r[0]
                    for r in session.query(ExamSchedule.exam_id)
                    .join(
                        ExamScheduleMapping,
                        ExamScheduleMapping.schedule_id == ExamSchedule.schedule_id,
                    )
                    .filter(ExamScheduleMapping.team_id.in_(team_ids))
                    .all()
                ]
                matching_exam_ids = list(
                    set(cat_exam_ids + user_exam_ids + sched_exam_ids)
                )
                filter.append(
                    Exam.exam_id.in_(
                        matching_exam_ids if matching_exam_ids else ["__none__"]
                    )
                )

        campus_arg = args.get("campuses", None) or args.get("campus", None)
        if campus_arg:
            campus_ids = [c.strip() for c in str(campus_arg).split(",") if c.strip()]
            if campus_ids:
                sched_exam_ids = [
                    r[0]
                    for r in session.query(ExamSchedule.exam_id)
                    .join(
                        ExamScheduleMapping,
                        ExamScheduleMapping.schedule_id == ExamSchedule.schedule_id,
                    )
                    .filter(ExamScheduleMapping.campus_id.in_(campus_ids))
                    .all()
                ]
                filter.append(
                    Exam.exam_id.in_(
                        list(set(sched_exam_ids)) if sched_exam_ids else ["__none__"]
                    )
                )

        # Country/city filters come from the location hierarchy used by the institute picker.
        # Match against institute campus data first, then fall back to any text stored on Institute.
        if args.get("country", None):
            country_val = str(args.get("country")).strip().lower()
            filter.append(
                or_(
                    InstituteCampus.country_id.ilike(country_val),
                    Institute.country.ilike(f"%{country_val}%"),
                )
            )
        if args.get("city", None):
            city_val = str(args.get("city")).strip().lower()
            filter.append(
                or_(
                    InstituteCampus.city_name.ilike(f"%{city_val}%"),
                    Institute.city.ilike(f"%{city_val}%"),
                )
            )
        if args.get("industry", None):
            ind_val = str(args.get("industry")).strip().lower()
            filter.append(Institute.industry_type.ilike(f"%{ind_val}%"))
        if args.get("sector", None):
            sec_val = str(args.get("sector")).strip().lower()
            filter.append(Institute.industry_sector.ilike(f"%{sec_val}%"))

        # join with Institute to fetch institute details as well
        # rows = session.query(ExamScheduleMapping, ExamSchedule, Exam).join(ExamSchedule, ExamScheduleMapping.schedule_id == ExamSchedule.schedule_id).join(Exam, ExamSchedule.exam_id == Exam.exam_id).filter(*filter).all()
        rows = session.query(Exam, Institute).join(
            Institute, Exam.institute_id == Institute.institute_id
        )
        if args.get("country", None) or args.get("city", None):
            rows = rows.outerjoin(
                InstituteCampus, InstituteCampus.institute_id == Institute.institute_id
            )
        rows = rows.filter(*filter).order_by(Exam.created_date.desc()).all()

        # keep exams as list of Exam objects for existing usage
        exams = [row[0] for row in rows]
        # map institute_id -> Institute object for later use
        institutes_by_id = {row[1].institute_id: row[1] for row in rows}
        if exams is None or len(exams) == 0:
            if not args.get("exam_id") or args.get("summary_only", "").lower() in ("1", "true"):
                return {
                    "statusMessage": "No exams found",
                    "status": True,
                    "data": [],
                }, 200
            return {"statusMessage": "No exams found", "status": False}, 404

        # Fast path for Question Papers listing: activated only when summary_only=1
        if args.get("summary_only", "").lower() in ("1", "true"):
            try:
                exam_ids = [str(exam.exam_id) for exam in exams if exam.exam_id]
                depts_by_exam = {}
                teams_by_exam = {}
                sec_counts_by_exam = {}
                q_counts_by_exam = {}
                marks_by_exam = {}
                assigned_uids_by_exam = {}
                active_attended_exam_ids = set()

                if exam_ids:
                    # 1. Batch Departments
                    dept_tuples = (
                        session.query(ExamsDepartments.exam_id, ExamsDepartments.department_id)
                        .filter(ExamsDepartments.exam_id.in_(exam_ids))
                        .all()
                    )
                    for eid, did in dept_tuples:
                        depts_by_exam.setdefault(str(eid), []).append(did)

                    # 2. Batch Teams
                    team_tuples = (
                        session.query(ExamsTeams.exam_id, ExamsTeams.team_id)
                        .filter(ExamsTeams.exam_id.in_(exam_ids))
                        .all()
                    )
                    for eid, tid in team_tuples:
                        teams_by_exam.setdefault(str(eid), []).append(tid)

                    # 3. Batch Section Counts
                    sec_counts = (
                        session.query(ExamSection.exam_id, func.count(ExamSection.section_id))
                        .filter(ExamSection.exam_id.in_(exam_ids))
                        .group_by(ExamSection.exam_id)
                        .all()
                    )
                    sec_counts_by_exam = {str(eid): (cnt or 0) for eid, cnt in sec_counts}

                    # 4. Batch Question Counts & Added Marks (respecting section max_questions_to_answer)
                    q_counts_by_exam, marks_by_exam = _batch_exam_question_and_mark_stats(session, exam_ids)

                    # 5. Batch Assigned User IDs (QuestionPaperUserAssignment.exam_id is uniqueidentifier in SQL Server)
                    try:
                        valid_uuid_exam_ids = []
                        for eid in exam_ids:
                            try:
                                uuid.UUID(str(eid))
                                valid_uuid_exam_ids.append(str(eid))
                            except (ValueError, AttributeError, TypeError):
                                pass

                        if valid_uuid_exam_ids:
                            ua_rows = (
                                session.query(QuestionPaperUserAssignment.exam_id, QuestionPaperUserAssignment.user_id)
                                .filter(QuestionPaperUserAssignment.exam_id.in_(valid_uuid_exam_ids))
                                .all()
                            )
                            for eid, uid in ua_rows:
                                assigned_uids_by_exam.setdefault(str(eid), []).append(str(uid))
                    except Exception as ua_err:
                        print(f"[get_exam_details summary] Warning: error querying QuestionPaperUserAssignment: {ua_err}", flush=True)

                    # 6. Batch Editability: exact same logic as is_exam_active_or_attended
                    sched_tuples = (
                        session.query(ExamSchedule.exam_id, ExamSchedule.schedule_id)
                        .filter(
                            ExamSchedule.exam_id.in_(exam_ids),
                            or_(
                                ExamSchedule.is_deleted == False,
                                ExamSchedule.is_deleted == None,
                                ExamSchedule.is_deleted == 0,
                            ),
                        )
                        .all()
                    )
                    if sched_tuples:
                        sched_ids = [st[1] for st in sched_tuples if st[1]]
                        attended_sched_ids = set(
                            r[0] for r in session.query(Exam_Attempt.schedule_id)
                            .filter(Exam_Attempt.schedule_id.in_(sched_ids))
                            .distinct()
                            .all()
                        )
                        for eid, sid in sched_tuples:
                            if sid in attended_sched_ids:
                                active_attended_exam_ids.add(str(eid))

                summary_list = []
                for exam in exams:
                    eid_str = str(exam.exam_id)
                    inst_obj = institutes_by_id.get(exam.institute_id)
                    e_depts = depts_by_exam.get(eid_str, [])
                    e_teams = teams_by_exam.get(eid_str, [])
                    assigned_uids = assigned_uids_by_exam.get(eid_str, [])

                    sec_count = sec_counts_by_exam.get(eid_str, 0)
                    q_added = q_counts_by_exam.get(eid_str, 0)
                    m_added = marks_by_exam.get(eid_str, 0.0)

                    tot_q = int(exam.total_questions or 0)
                    tot_m = float(exam.total_marks if exam.total_marks is not None else 0.0)

                    # Strict status calculation
                    is_q_complete = (q_added >= tot_q) if tot_q > 0 else (q_added > 0)
                    is_m_complete = (m_added >= tot_m) if tot_m > 0 else (m_added > 0)

                    if exam.published == 1:
                        computed_status = "published"
                        is_editable = False
                    elif getattr(exam, "test_mode", None) == "paper":
                        if getattr(exam, "is_draft", 0) == 1:
                            computed_status = "draft"
                            is_editable = True
                        else:
                            computed_status = "ready_to_publish"
                            is_editable = False
                    elif is_q_complete and is_m_complete:
                        computed_status = "ready_to_publish"
                        is_editable = eid_str not in active_attended_exam_ids
                    else:
                        computed_status = "draft"
                        is_editable = eid_str not in active_attended_exam_ids

                    summary_list.append({
                        "exam_id": exam.exam_id,
                        "test_id": exam.exam_id,
                        "id": exam.exam_id,
                        "title": exam.title,
                        "name": exam.title,
                        "description": exam.description or "",
                        "subject_id": getattr(exam, "subject_id", None),
                        "subject_name": getattr(exam, "subject_name", None),
                        "institute_id": exam.institute_id,
                        "institute": {
                            "institute_id": exam.institute_id,
                            "institute_name": inst_obj.name if inst_obj else "",
                        },
                        "department_id": e_depts[0] if e_depts else getattr(exam, "department_id", None),
                        "departments": e_depts,
                        "teams": e_teams,
                        "assigned_users": [],
                        "assigned_user_ids": assigned_uids,
                        "template_id": getattr(exam, "template_id", None),
                        "master_exam_id": getattr(exam, "master_exam_id", None),
                        "duration_mins": exam.duration_mins if exam.duration_mins is not None else 60,
                        "duration": exam.duration_mins if exam.duration_mins is not None else 60,
                        "total_questions": tot_q,
                        "sections_count": sec_count,
                        "questions_added": q_added,
                        "total_marks": exam.total_marks,
                        "marks_added": m_added,
                        "number_of_attempts": exam.number_of_attempts,
                        "pass_mark": exam.pass_mark,
                        "published": True if exam.published == 1 else False,
                        "is_published": True if exam.published == 1 else False,
                        "is_draft": getattr(exam, "is_draft", 0),
                        "status": computed_status,
                        "created_by": str(exam.created_by) if getattr(exam, "created_by", None) is not None else None,
                        "created_date": safe_utc_isoformat(exam.created_date),
                        "created_at": safe_utc_isoformat(exam.created_date),
                        "updated_date": safe_utc_isoformat(exam.updated_date),
                        "test_mode": getattr(exam, "test_mode", None) or "online",
                        "is_editable": is_editable,
                    })

                session.close()
                return {
                    "statusMessage": "Exams retrieved successfully",
                    "status": True,
                    "data": summary_list,
                }, 200

            except Exception as e:
                session.rollback()
                session.close()
                print(f"[get_exam_details summary] Database error during summary extraction: {e}", flush=True)
                return {
                    "statusMessage": f"Failed to retrieve question paper summaries: {str(e)}",
                    "status": False,
                }, 500

        exam_list = []
        for exam in exams:
            category_list = []
            mappings = (
                session.query(ExamMapping)
                .filter(ExamMapping.exam_id == exam.exam_id)
                .all()
            )
            for mapping in mappings:
                category_data = {
                    "number_of_questions": (
                        mapping.number_of_questions if mapping else 0
                    ),
                    "randomize_questions": (
                        True if mapping and mapping.randomize_questions == 1 else False
                    ),
                }
                category_data["category"] = {}
                categories = (
                    session.query(Categories)
                    .filter(Categories.category_id == mapping.category_id)
                    .all()
                )
                # categories, mappings = session.query(Categories, ExamMapping).join(ExamMapping, Categories.category_id == ExamMapping.category_id).filter(ExamMapping.exam_id == exam.exam_id).all()

                for category in categories:
                    category_data["category"] = {
                        "category_id": category.category_id,
                        "category_name": category.name,
                        "description": category.description,
                    }
                    if mapping.randomize_questions == 0:
                        question_mappings = (
                            session.query(ExamQuestionMapping)
                            .filter(
                                ExamQuestionMapping.exam_id == exam.exam_id,
                                ExamQuestionMapping.category_id == category.category_id,
                            )
                            .all()
                        )
                        question_ids = [qm.question_id for qm in question_mappings]
                        questions = (
                            session.query(Question)
                            .filter(Question.question_id.in_(question_ids))
                            .all()
                        )
                        category_data["questions"] = [
                            {
                                "question_id": q.question_id,
                                "question_text": q.question_text,
                                "question_type": q.question_type,
                                "marks": q.marks,
                            }
                            for q in questions
                        ]
                    else:
                        category_data["questions"] = []

                category_list.append(category_data)
            # category_list = [{"category_id": cat.category_id, "category_name": cat.name, "description": cat.description} for cat in categories]
            # get created user details
            Institute_data = (
                session.query(Institute)
                .filter(Institute.institute_id == exam.institute_id)
                .first()
            )
            created_user_name = None
            if exam.created_by:
                created_user = (
                    session.query(User).filter_by(user_id=exam.created_by).first()
                )
                if created_user:
                    created_user_name = created_user.full_name
            # updated user details
            updated_user_name = None
            if exam.updated_by:
                updated_user = (
                    session.query(User).filter_by(user_id=exam.updated_by).first()
                )
                if updated_user:
                    updated_user_name = updated_user.full_name

            active_or_attended = is_exam_active_or_attended(session, exam.exam_id)
            is_editable = not active_or_attended

            try:
                dept_rows = (
                    session.query(ExamsDepartments.department_id)
                    .filter(ExamsDepartments.exam_id == exam.exam_id)
                    .all()
                )
            except Exception:
                dept_rows = []
            try:
                team_rows = (
                    session.query(ExamsTeams.team_id)
                    .filter(ExamsTeams.exam_id == exam.exam_id)
                    .all()
                )
            except Exception:
                team_rows = []

            assigned_users = []
            if (getattr(exam, "test_mode", None) or "online") == "paper":
                try:
                    exam_id_str = str(exam.exam_id)
                    assignment_rows = (
                        session.query(QuestionPaperUserAssignment, User)
                        .join(
                            User,
                            func.cast(User.user_id, String)
                            == func.cast(QuestionPaperUserAssignment.user_id, String),
                        )
                        .filter(
                            func.cast(QuestionPaperUserAssignment.exam_id, String)
                            == exam_id_str
                        )
                        .order_by(User.full_name.asc())
                        .all()
                    )

                    sched_ids = [
                        str(r[0])
                        for r in session.query(
                            func.cast(ExamSchedule.schedule_id, String)
                        )
                        .filter(func.cast(ExamSchedule.exam_id, String) == exam_id_str)
                        .all()
                    ]
                    valid_sched_ids = list(
                        set([exam_id_str] + [s for s in sched_ids if s])
                    )

                    from others.settings import get_ai_confidence_threshold, get_confidence_category_thresholds

                    conf_threshold = get_ai_confidence_threshold(session)
                    cat_thresholds = get_confidence_category_thresholds(session)

                    all_u_dept_ids = list(set([str(u.department_id) for _, u in assignment_rows if getattr(u, 'department_id', None)]))
                    all_u_team_ids = list(set([str(u.team_id) for _, u in assignment_rows if getattr(u, 'team_id', None)]))
                    dept_name_map = {}
                    if all_u_dept_ids:
                        try:
                            for d in session.query(InstituteDepartment).filter(InstituteDepartment.department_id.in_(all_u_dept_ids)).all():
                                dept_name_map[str(d.department_id)] = d.name
                        except Exception:
                            pass
                    team_name_map = {}
                    if all_u_team_ids:
                        try:
                            for t in session.query(InstituteTeam).filter(InstituteTeam.team_id.in_(all_u_team_ids)).all():
                                team_name_map[str(t.team_id)] = t.name
                        except Exception:
                            pass

                    for _, user in assignment_rows:
                        u_id = str(user.user_id)
                        # Resolve student attempt(s) for this paper exam
                        all_u_attempts = (
                            session.query(Exam_Attempt)
                            .filter(
                                func.cast(Exam_Attempt.user_id, String) == u_id,
                                func.cast(Exam_Attempt.schedule_id, String).in_(
                                    valid_sched_ids
                                ),
                            )
                            .order_by(
                                Exam_Attempt.started_date.desc(),
                                Exam_Attempt.submitted_date.desc(),
                            )
                            .all()
                        )

                        u_pages_count = 0
                        u_status = "Not Evaluated"
                        u_score = None
                        u_pct = None

                        if all_u_attempts:
                            att_ids = [str(a.attempt_id) for a in all_u_attempts]
                            u_pages_count = (
                                session.query(AnswerSheetPage)
                                .filter(
                                    func.cast(AnswerSheetPage.attempt_id, String).in_(
                                        att_ids
                                    )
                                )
                                .count()
                            )

                            target_att = all_u_attempts[0]
                            target_att_id = str(target_att.attempt_id)
                            has_manual_edits = False

                            # Check if any answer on the latest attempt has manual edits / teacher overrides
                            ans_ids = [
                                str(r[0])
                                for r in session.query(Answer.answer_id)
                                .filter(
                                    func.cast(Answer.attempt_id, String) == target_att_id
                                )
                                .all()
                            ]

                            has_need_to_check = False
                            if ans_ids:
                                mh_count = (
                                    session.query(MarksHistory)
                                    .filter(MarksHistory.answer_id.in_(ans_ids))
                                    .count()
                                )
                                ans_with_edit_reason = (
                                    session.query(Answer)
                                    .filter(
                                        Answer.answer_id.in_(ans_ids),
                                        Answer.edit_reason.isnot(None),
                                        Answer.edit_reason != "",
                                    )
                                    .count()
                                )
                                if mh_count > 0 or ans_with_edit_reason > 0:
                                    has_manual_edits = True

                                ans_rows_for_check = (
                                    session.query(Answer)
                                    .filter(Answer.answer_id.in_(ans_ids))
                                    .all()
                                )
                                if any(_answer_needs_check(a, cat_thresholds, conf_threshold) for a in ans_rows_for_check):
                                    has_need_to_check = True

                            if has_manual_edits:
                                u_status = "Manual Reviewed"
                            elif has_need_to_check:
                                u_status = "Need to Check"
                            elif u_pages_count > 0 or target_att.status in (
                                "in_progress",
                                "submitted",
                                "evaluated",
                            ):
                                u_status = "AI Evaluated"
                            else:
                                u_status = "Not Evaluated"

                            # Calculate score from Answers or attempt.score
                            ans_sum = (
                                session.query(func.sum(Answer.marks_awarded))
                                .filter(
                                    func.cast(Answer.attempt_id, String).in_(att_ids)
                                )
                                .scalar()
                            )

                            if ans_sum is not None:
                                u_score = round(float(ans_sum), 1)
                            elif target_att.score is not None and target_att.score > 0:
                                u_score = round(float(target_att.score), 1)

                            if (
                                u_score is not None
                                and getattr(exam, "total_marks", None)
                                and float(exam.total_marks) > 0
                            ):
                                u_pct = round(
                                    (u_score / float(exam.total_marks)) * 100, 1
                                )

                        assigned_users.append(
                            {
                                "user_id": u_id,
                                "id": u_id,
                                "full_name": user.full_name,
                                "name": user.full_name,
                                "email": user.email,
                                "user_name": getattr(user, "user_name", "") or "",
                                "roll_no": getattr(user, "user_name", "") or "",
                                "department_id": getattr(user, "department_id", "")
                                or "",
                                "department_name": dept_name_map.get(str(getattr(user, "department_id", "")), ""),
                                "team_id": getattr(user, "team_id", "") or "",
                                "team_name": team_name_map.get(str(getattr(user, "team_id", "")), ""),
                                "pages_count": u_pages_count,
                                "evaluation_status": u_status,
                                "status": u_status,
                                "score": u_score,
                                "marks_awarded": u_score,
                                "percentage": u_pct,
                            }
                        )
                except Exception as assignment_err:
                    print(
                        f"Error querying paper assignments for exam {exam.exam_id}: {assignment_err}",
                        flush=True,
                    )

            sections_data = []
            try:
                sec_rows = (
                    session.query(ExamSection)
                    .filter(ExamSection.exam_id == exam.exam_id)
                    .order_by(ExamSection.order_number.asc())
                    .all()
                )
                for sec in sec_rows:
                    sec_id_str = str(sec.section_id)
                    eq_mappings = (
                        session.query(ExamQuestionMapping)
                        .filter(
                            ExamQuestionMapping.exam_id == exam.exam_id,
                            or_(
                                ExamQuestionMapping.section_id == sec_id_str,
                                ExamQuestionMapping.section_id == sec.section_id,
                                func.cast(ExamQuestionMapping.section_id, String)
                                == sec_id_str,
                            ),
                        )
                        .order_by(ExamQuestionMapping.order_number.asc())
                        .all()
                    )
                    sec_questions = []
                    for eqm in eq_mappings:
                        q_obj = (
                            session.query(Question)
                            .filter(
                                or_(
                                    Question.question_id == eqm.question_id,
                                    func.cast(Question.question_id, String)
                                    == str(eqm.question_id),
                                )
                            )
                            .first()
                        )
                        if not q_obj:
                            continue
                        cat_name = ""
                        if eqm.category_id:
                            cat_obj = (
                                session.query(Categories)
                                .filter_by(category_id=eqm.category_id)
                                .first()
                            )
                            if cat_obj:
                                cat_name = cat_obj.name

                        q_media = (
                            session.query(QuestionMedia)
                            .filter_by(question_id=q_obj.question_id, active_status=1)
                            .order_by(QuestionMedia.order_number.asc())
                            .all()
                        )
                        media_list = [
                            {
                                "media_id": str(m.media_id),
                                "media_type": m.media_type,
                                "file_url": gcs_storage.resolve_media_url(m.file_url, m.gcs_path),
                                "url": gcs_storage.resolve_media_url(m.file_url, m.gcs_path),
                                "gcs_path": m.gcs_path,
                                "caption": m.caption,
                                "play_limit": getattr(m, "play_limit", 0) or 0,
                                "original_filename": getattr(m, "original_filename", "") or "",
                            }
                            for m in q_media
                        ]
                        q_opts = _sort_options_deterministically(
                            session.query(Option)
                            .filter_by(question_id=q_obj.question_id, active_status=1)
                            .all()
                        )
                        opt_list = [
                            {
                                "id": opt.options_id,
                                "text": opt.option_text,
                                "image_url": opt.image_url,
                                "url": opt.image_url,
                                "is_correct": opt.is_correct,
                            }
                            for opt in q_opts
                        ]

                        # Determine correct answer from Option table
                        correct_opt = next((opt for opt in q_opts if opt.is_correct in (1, True, "1")), None)
                        ans_text = (correct_opt.option_text or "").strip() if correct_opt else ""

                        # Descriptive/text-based questions store their model answer in Option;
                        # do not expose it as an MCQ choice in `options` (keep `answer` intact).
                        parsed_sq = _parse_sub_questions(getattr(q_obj, "sub_questions", None))
                        q_type_lower = str(q_obj.question_type or "").strip().lower()
                        is_text_based_q = bool(parsed_sq) or q_type_lower in (
                            "descriptive",
                            "case_study",
                            "paragraph",
                            "subjective",
                            "long_answer",
                            "short_answer",
                            "essay",
                            "description",
                            "fill",
                        )

                        sec_questions.append(
                            {
                                "question_id": str(q_obj.question_id),
                                "id": str(q_obj.question_id),
                                "question_text": q_obj.question_text,
                                "question": q_obj.question_text,
                                "question_type": "case_study" if parsed_sq else q_obj.question_type,
                                "marks": q_obj.marks,
                                "answer": ans_text,
                                "marking_scheme": _parse_marking_scheme(getattr(q_obj, "marking_scheme", None)),
                                "sub_questions": parsed_sq,
                                "media": media_list,
                                "image_url": media_list[0]["file_url"] if (media_list and media_list[0].get("file_url")) else "",
                                "options": [] if is_text_based_q else opt_list,
                                "category_id": eqm.category_id,
                                "category_name": cat_name,
                                "order_number": eqm.order_number,
                            }
                        )
                    sections_data.append(
                        {
                            "section_id": str(sec.section_id),
                            "id": str(sec.section_id),
                            "name": sec.name,
                            "question_type": sec.question_type,
                            "sub_heading": getattr(sec, "sub_heading", "")
                            or getattr(sec, "instructions", "")
                            or "",
                            "instructions": getattr(sec, "instructions", "")
                            or getattr(sec, "sub_heading", "")
                            or "",
                            "target_count": getattr(sec, "target_count", None),
                            "max_questions_to_answer": getattr(sec, "max_questions_to_answer", None),
                            "order_number": sec.order_number,
                            "questions": sec_questions,
                        }
                    )
            except Exception as sec_err:
                print(
                    f"Error querying sections for exam {exam.exam_id}: {sec_err}",
                    flush=True,
                )
                sections_data = []

            exam_list.append(
                {
                    "exam_id": exam.exam_id,
                    "title": exam.title,
                    "subject_id": getattr(exam, "subject_id", None),
                    "subject_name": getattr(exam, "subject_name", None),
                    "institute": {
                        "institute_id": exam.institute_id,
                        "institute_name": Institute_data.name if Institute_data else "",
                    },
                    "departments": [r[0] for r in dept_rows],
                    "teams": [r[0] for r in team_rows],
                    "assigned_users": assigned_users,
                    "assigned_user_ids": [user["user_id"] for user in assigned_users],
                    "categories": category_list,
                    "sections": sections_data,
                    "description": exam.description,
                    "duration_mins": exam.duration_mins,
                    "total_questions": exam.total_questions,
                    "number_of_attempts": exam.number_of_attempts,
                    "pass_mark": exam.pass_mark,
                    "total_marks": getattr(exam, "total_marks", None),
                    "published": True if exam.published == 1 else False,
                    "public_access": True if exam.public_access == 1 else False,
                    "start_time": safe_isoformat(exam.start_time),
                    "end_time": safe_isoformat(exam.end_time),
                    "created_by": created_user_name,
                    "created_date": exam.created_date,
                    "updated_by": updated_user_name,
                    "updated_date": exam.updated_date,
                    "is_draft": getattr(exam, "is_draft", 0),
                    "is_editable": is_editable,
                    "test_mode": getattr(exam, "test_mode", None) or "online",
                }
            )
        # institute_id	start_time	end_time	created_by	created_date	updated_by	updated_date	published
        json_data = {
            "statusMessage": "Exams retrieved successfully",
            "status": True,
            "data": exam_list,
        }
        return json_data, 200
    except Exception as e:
        print(
            f"{e} occurred while retrieving exams at line {sys.exc_info()[-1].tb_lineno}"
        )
        json_data = {
            "statusMessage": "Error retrieving exams",
            "status": False,
        }
        return json_data, 500


def get_exam_list(request):
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    ensure_exam_columns(session)

    try:
        filter = []
        args = getattr(request, "args", {})
        if args.get("institute_id", None):
            inst_val = str(args.get("institute_id")).strip()
            filter.append(
                or_(
                    func.lower(func.cast(Exam.institute_id, String))
                    == inst_val.lower(),
                    func.cast(Exam.institute_id, String) == inst_val,
                    Exam.institute_id == None,
                    Exam.institute_id == "",
                )
            )
        exams = session.query(Exam).filter(*filter).all()
        if exams is None or len(exams) == 0:
            if not args.get("exam_id") or args.get("summary_only", "").lower() in ("1", "true"):
                return {
                    "statusMessage": "No exams found",
                    "status": True,
                    "data": [],
                }, 200
            return {"statusMessage": "No exams found", "status": False}, 404

        exam_list = []
        for exam in exams:
            exam_list.append(
                {
                    "id": exam.exam_id,
                    "title": exam.title,
                    "description": exam.description,
                }
            )

        json_data = {
            "statusMessage": "Exams retrieved successfully",
            "status": True,
            "data": exam_list,
        }
        return json_data, 200
    except Exception as e:
        print(
            f"{e} occurred while retrieving exams at line {sys.exc_info()[-1].tb_lineno}"
        )
        json_data = {
            "statusMessage": "Error retrieving exams",
            "status": False,
        }
        return json_data, 500


def get_user_exam_details(request):
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    ensure_exam_columns(session)

    try:
        args = getattr(request, "args", {})
        user_id = args.get("user_id", None)
        institute_id = args.get("institute_id", None)
        department_id = args.get("department_id", None)
        team_id = args.get("team_id", None)

        eligible_schedule_ids = set()

        # 1. Resolve user and their institute
        user_obj = session.query(User).filter_by(user_id=user_id).first() if user_id else None
        effective_inst_id = institute_id or (getattr(user_obj, "institute_id", None) if user_obj else None)

        # 2. Include all published schedules for the institute (or all if super admin)
        inst_query = session.query(ExamSchedule.schedule_id).filter(ExamSchedule.published == 1)
        user_role = str(getattr(user_obj, "user_role", "") or "").lower() if user_obj else ""
        if effective_inst_id and user_role not in ("super_admin", "superadmin", "super-admin"):
            inst_query = inst_query.filter(ExamSchedule.institute_id == effective_inst_id)
        for (s_id,) in inst_query.all():
            if s_id:
                eligible_schedule_ids.add(str(s_id))

        # 3. Include any schedules specifically mapped to this user/dept/team
        if user_id:
            user_dept_id = department_id or (getattr(user_obj, "department_id", None) if user_obj else None)
            user_team_id = team_id or (getattr(user_obj, "team_id", None) if user_obj else None)
            user_campus_id = getattr(user_obj, "campus_id", None) if user_obj else None

            mapping_conds = [ExamScheduleMapping.user_id == user_id]
            if user_dept_id:
                mapping_conds.append(ExamScheduleMapping.department_id == user_dept_id)
            if user_team_id:
                mapping_conds.append(ExamScheduleMapping.team_id == user_team_id)
            if user_campus_id:
                mapping_conds.append(ExamScheduleMapping.campus_id == user_campus_id)

            mapped_rows = (
                session.query(ExamScheduleMapping.schedule_id)
                .join(
                    ExamSchedule,
                    ExamScheduleMapping.schedule_id == ExamSchedule.schedule_id,
                )
                .filter(ExamSchedule.published == 1, or_(*mapping_conds))
                .distinct()
                .all()
            )
            for (s_id,) in mapped_rows:
                if s_id:
                    eligible_schedule_ids.add(str(s_id))

            # 4. Include all schedules where this user has attempts (submitted, in-progress, evaluated)
            attempt_rows = (
                session.query(Exam_Attempt.schedule_id)
                .filter(Exam_Attempt.user_id == user_id)
                .distinct()
                .all()
            )
            for (s_id,) in attempt_rows:
                if s_id:
                    eligible_schedule_ids.add(str(s_id))

        if not eligible_schedule_ids:
            return {"statusMessage": "No exams found", "status": True, "data": []}, 200

        # Query unique (ExamSchedule, Exam) pairs for all eligible schedule IDs
        rows = (
            session.query(ExamSchedule, Exam)
            .options(
                load_only(
                    ExamSchedule.schedule_id,
                    ExamSchedule.exam_id,
                    ExamSchedule.title,
                    ExamSchedule.institute_id,
                    ExamSchedule.start_time,
                    ExamSchedule.end_time,
                    ExamSchedule.number_of_attempts,
                    ExamSchedule.user_review,
                    ExamSchedule.multiple_review,
                    ExamSchedule.review_mode,
                    ExamSchedule.manual_review_enabled,
                    ExamSchedule.review_at,
                    ExamSchedule.review_end_at,
                    ExamSchedule.created_by,
                    ExamSchedule.created_date,
                    ExamSchedule.updated_by,
                    ExamSchedule.updated_date,
                    ExamSchedule.enable_microphone,
                    ExamSchedule.enable_scan_text,
                    ExamSchedule.enable_camera,
                )
            )
            .join(Exam, ExamSchedule.exam_id == Exam.exam_id)
            .filter(ExamSchedule.schedule_id.in_(list(eligible_schedule_ids)))
            .all()
        )

        if not rows:
            return {"statusMessage": "No exams found", "status": True, "data": []}, 200

        scheduler_data = []
        seen_schedule_ids = set()

        for schedule_obj, exam_obj in rows:
            if not schedule_obj or str(schedule_obj.schedule_id) in seen_schedule_ids:
                continue
            seen_schedule_ids.add(str(schedule_obj.schedule_id))

            # get attempt data for this user and schedule
            user_id = args.get("user_id", None)
            attempts = (
                session.query(Exam_Attempt)
                .filter(
                    Exam_Attempt.user_id == user_id,
                    (
                        Exam_Attempt.schedule_id == str(schedule_obj.schedule_id)
                        if schedule_obj
                        else None
                    ),
                )
                .all()
            )

            if not attempts:
                user_attempt = 0
            else:
                user_attempt = len(attempts)

            # Match the attempt represented by this user's list row. These are
            # the same fields used by the Test Review dialog.
            displayed_attempt = max(
                attempts,
                key=lambda attempt: getattr(attempt, "attempt_number", 0) or 0,
                default=None,
            )

            no_of_attempts = (
                schedule_obj.number_of_attempts
                if schedule_obj
                else exam_obj.number_of_attempts if exam_obj else 0
            )

            user_review_data = schedule_obj.user_review if schedule_obj else None
            user_review = False

            # check score and feedback for last attempt
            attempts = sorted(
                attempts, key=lambda x: getattr(x, "attempt_number", 0) or 0
            )
            last_attempt = attempts[-1] if attempts else None
            feedback = (
                getattr(last_attempt, "feedback", None)
                or getattr(last_attempt, "result", None)
                if last_attempt
                else ""
            )

            # if current time between start and end time, exam is active
            current_time = datetime.utcnow()
            attempted = user_attempt > 0
            expired = bool(
                schedule_obj.end_time and current_time > schedule_obj.end_time
            )
            # Finalize expired browser-abandoned attempts before calculating review eligibility.
            finalized_ids = finalize_expired_attempts(
                session, schedule_obj, attempts, current_time
            )
            for finalized_id in finalized_ids:
                try:
                    validate_answers(finalized_id)
                except Exception as eval_err:
                    print(
                        f"AI evaluation warning for attempt {finalized_id}: {eval_err}"
                    )

            # Re-read attempts after finalization
            submitted_attempts = [
                attempt for attempt in attempts if is_review_eligible_attempt(attempt)
            ]
            in_progress_attempts = [
                attempt
                for attempt in attempts
                if getattr(attempt, "status", None) == "in_progress"
            ]
            has_in_progress = bool(in_progress_attempts)

            # An exam is completed by user ONLY IF there are submitted attempts AND no attempt is currently in progress
            completed_by_user = bool(submitted_attempts) and not has_in_progress
            review_mode = schedule_obj.review_mode or (
                "instant" if user_review_data == 1 else "no_review"
            )
            if submitted_attempts:
                if review_mode == "instant":
                    user_review = True
                elif review_mode == "after_schedule_ends":
                    user_review = expired
                elif review_mode == "after_everyone_finishes":
                    user_review = is_after_everyone_finished_available(
                        session, schedule_obj, current_time
                    )
                elif review_mode == "scheduled":
                    user_review = bool(
                        schedule_obj.review_at
                        and current_time >= schedule_obj.review_at
                        and (
                            not schedule_obj.review_end_at
                            or current_time <= schedule_obj.review_end_at
                        )
                    )
                elif review_mode in ("manual", "no_review"):
                    # Admin-controlled review requires both completed evaluation and the
                    # admin-controlled access gate to be enabled.
                    user_review = bool(schedule_obj.manual_review_enabled) and any(
                        attempt.status == "evaluated" for attempt in submitted_attempts
                    )

            # The review row represents one submitted attempt. With one-time
            # review, select the newest eligible attempt that is still unseen.
            review_candidates = submitted_attempts
            if review_mode in ("manual", "no_review"):
                review_candidates = [
                    attempt
                    for attempt in submitted_attempts
                    if attempt.status == "evaluated"
                ]
            unreviewed_attempts = [
                attempt
                for attempt in review_candidates
                if not getattr(attempt, "review_opened_at", None)
            ]
            displayed_review_attempt = max(
                (
                    unreviewed_attempts
                    if not bool(schedule_obj.multiple_review) and unreviewed_attempts
                    else review_candidates
                ),
                key=lambda attempt: getattr(attempt, "attempt_number", 0) or 0,
                default=None,
            )
            already_reviewed = bool(review_candidates) and not bool(unreviewed_attempts)
            if already_reviewed and not bool(schedule_obj.multiple_review):
                user_review = False

            effective_pass_mark = getattr(schedule_obj, "pass_mark", None)
            if effective_pass_mark is None:
                effective_pass_mark = getattr(exam_obj, "pass_mark", 0) or 0

            exam_total_marks, _ = get_exam_total_marks(
                session,
                exam_id=getattr(exam_obj, "exam_id", None) if exam_obj else None,
                schedule_id=(
                    getattr(schedule_obj, "schedule_id", None) if schedule_obj else None
                ),
            )
            if not exam_total_marks:
                exam_total_marks = float(getattr(exam_obj, "total_marks", 0) or 0)

            # Check if any attempt passed
            has_passed_attempt = any(
                str(getattr(a, "feedback", "") or getattr(a, "result", ""))
                .strip()
                .lower()
                in ("pass", "passed")
                or (
                    getattr(a, "percentage", None) is not None
                    and getattr(a, "percentage", None) >= effective_pass_mark
                )
                or (
                    getattr(a, "score", None) is not None
                    and exam_total_marks > 0
                    and (float(a.score) / float(exam_total_marks) * 100)
                    >= effective_pass_mark
                )
                for a in attempts
            )

            if has_in_progress:
                type = "active"
            elif schedule_obj.start_time <= current_time <= schedule_obj.end_time:
                type = "active"
                if has_passed_attempt or str(feedback).strip().lower() in (
                    "pass",
                    "passed",
                ):
                    type = "completed"
            elif schedule_obj.end_time and current_time > schedule_obj.end_time:
                type = "completed"
            else:
                type = "upcoming"

            if not has_in_progress:
                if no_of_attempts <= user_attempt or has_passed_attempt:
                    type = "completed"  # if no of attempts exceeded or user passed, move to completed

            attempts_history = []
            active_remaining_seconds = None
            active_answered_count = None

            if attempts:
                sorted_atts = sorted(
                    attempts, key=lambda a: getattr(a, "attempt_number", 0) or 0
                )
                for att in sorted_atts:
                    att_status = getattr(att, "status", None)
                    is_in_progress = att_status == "in_progress"
                    att_score = (
                        getattr(att, "score", None) if not is_in_progress else None
                    )
                    att_pass_mark = effective_pass_mark
                    att_pct = (
                        getattr(att, "percentage", None) if not is_in_progress else None
                    )
                    if (
                        att_pct is None
                        and att_score is not None
                        and exam_total_marks > 0
                    ):
                        att_pct = round(
                            (float(att_score) / float(exam_total_marks)) * 100, 2
                        )
                    raw_result = getattr(att, "feedback", None) or getattr(
                        att, "result", None
                    )

                    remaining_seconds = None
                    answered_count = None
                    if is_in_progress:
                        att_result = "In Progress"
                        duration_mins = int(
                            getattr(exam_obj, "duration_mins", 0)
                            or getattr(schedule_obj, "duration_mins", 0)
                            or 30
                        )
                        if getattr(att, "remaining_seconds", None) is not None:
                            remaining_seconds = max(0, int(att.remaining_seconds))
                        else:
                            remaining_seconds = max(0, int(duration_mins * 60))

                        if schedule_obj and schedule_obj.end_time:
                            sched_rem = max(
                                0,
                                int(
                                    (
                                        schedule_obj.end_time - current_time
                                    ).total_seconds()
                                ),
                            )
                            remaining_seconds = min(remaining_seconds, sched_rem)
                        answered_count = (
                            session.query(func.count(func.distinct(Answer.question_id)))
                            .filter(Answer.attempt_id == att.attempt_id)
                            .scalar()
                            or 0
                        )
                        active_remaining_seconds = remaining_seconds
                        active_answered_count = answered_count
                    elif att_pct is not None:
                        att_result = "Passed" if att_pct >= att_pass_mark else "Failed"
                        if (
                            att.percentage is None
                            or att.percentage != att_pct
                            or att.feedback != att_result
                        ):
                            try:
                                att.percentage = att_pct
                                att.feedback = att_result
                                session.add(att)
                                session.commit()
                            except Exception:
                                pass
                    elif raw_result and str(raw_result).strip():
                        str_res = str(raw_result).strip().lower()
                        if str_res in ("pass", "passed"):
                            att_result = "Passed"
                        elif str_res in ("fail", "failed"):
                            att_result = "Failed"
                        else:
                            att_result = str(raw_result).strip()
                    elif att_score is not None and exam_total_marks > 0:
                        pct = (att_score / exam_total_marks) * 100
                        att_result = "Passed" if pct >= att_pass_mark else "Failed"
                    else:
                        att_result = (
                            "Submitted"
                            if att_status in ("submitted", "evaluated")
                            else "In Progress"
                        )

                    submitted_dt = getattr(att, "submitted_date", None)
                    att_review_opened = getattr(att, "review_opened_at", None)
                    att_review_viewed = bool(att_review_opened)
                    is_multi = bool(schedule_obj.multiple_review)
                    if not user_review:
                        att_review_available = False
                    elif not is_multi and att_review_viewed:
                        att_review_available = False
                    else:
                        att_review_available = att_status == "evaluated"

                    is_eval = (att_status == "submitted")
                    eval_count = 0
                    if is_eval:
                        # Auto-heal: Ensure background evaluation is triggered if attempt was submitted
                        try:
                            from others.exam_review import is_attempt_evaluating, start_async_evaluation
                            if not is_attempt_evaluating(str(att.attempt_id)):
                                start_async_evaluation(str(att.attempt_id))
                        except Exception:
                            pass

                        eval_count = (
                            session.query(func.count(func.distinct(Answer.question_id)))
                            .filter(Answer.attempt_id == att.attempt_id, Answer.is_validated == 1)
                            .scalar()
                            or 0
                        )
                    elif att_status == "evaluated":
                        eval_count = (
                            session.query(func.count(func.distinct(Answer.question_id)))
                            .filter(Answer.attempt_id == att.attempt_id, Answer.is_validated == 1)
                            .scalar()
                            or 0
                        )

                    tot_q_count = (
                        getattr(exam_obj, "total_questions", 0)
                        or getattr(schedule_obj, "total_questions", 0)
                        or (
                            session.query(func.count(func.distinct(Answer.question_id)))
                            .filter(Answer.attempt_id == att.attempt_id)
                            .scalar()
                            or 0
                        )
                    )
                    if att_status == "evaluated" and eval_count < tot_q_count:
                        eval_count = tot_q_count

                    attempts_history.append(
                        {
                            "attempt_id": str(getattr(att, "attempt_id", "")),
                            "attempt_number": getattr(att, "attempt_number", 1),
                            "status": att_status,
                            "score": att_score,
                            "percentage": att_pct,
                            "result": att_result,
                            "started_date": safe_utc_isoformat(
                                getattr(att, "started_date", None)
                            ),
                            "submitted_date": (
                                safe_utc_isoformat(submitted_dt)
                                if submitted_dt
                                else None
                            ),
                            "remaining_seconds": remaining_seconds,
                            "answered_count": answered_count,
                            "is_in_progress": is_in_progress,
                            "is_evaluating": is_eval,
                            "evaluated_questions": eval_count,
                            "total_questions": tot_q_count,
                            "review_opened_at": (
                                safe_utc_isoformat(att_review_opened)
                                if att_review_opened
                                else None
                            ),
                            "review_viewed": att_review_viewed,
                            "review_consumed": att_review_viewed and not is_multi,
                            "review_available": att_review_available,
                        }
                    )

            disp_score = (
                getattr(displayed_attempt, "score", None) if displayed_attempt else None
            )
            disp_raw_result = getattr(displayed_attempt, "feedback", None) or getattr(
                displayed_attempt, "result", None
            )
            disp_result = None
            disp_pct = (
                getattr(displayed_attempt, "percentage", None)
                if displayed_attempt
                else None
            )
            if disp_pct is None and disp_score is not None and exam_total_marks > 0:
                disp_pct = round((float(disp_score) / float(exam_total_marks)) * 100, 2)
            if disp_pct is not None:
                disp_result = "Passed" if disp_pct >= effective_pass_mark else "Failed"
            elif disp_raw_result and str(disp_raw_result).strip():
                str_disp = str(disp_raw_result).strip().lower()
                if str_disp in ("pass", "passed"):
                    disp_result = "Passed"
                elif str_disp in ("fail", "failed"):
                    disp_result = "Failed"
                else:
                    disp_result = str(disp_raw_result).strip()

            scheduler_data.append(
                {
                    "review_available": user_review,
                    "review_mode": review_mode,
                    "multiple_review": bool(schedule_obj.multiple_review),
                    "review_attempt_id": getattr(
                        displayed_review_attempt, "attempt_id", None
                    ),
                    "attempted": attempted,
                    "completed_by_user": completed_by_user,
                    "has_in_progress": has_in_progress,
                    "remaining_seconds": active_remaining_seconds,
                    "answered_count": active_answered_count,
                    "expired": expired,
                    "user_attempt": user_attempt,
                    "is_evaluating": any(a.get("is_evaluating") for a in attempts_history) if attempts_history else False,
                    "evaluated_questions": attempts_history[-1].get("evaluated_questions", 0) if attempts_history else 0,
                    "attempts_history": attempts_history,
                    # Return raw datetimes so Flask serializes them exactly like
                    # the Started/Submitted values in the Test Review API.
                    "user_start_time": getattr(displayed_attempt, "started_date", None),
                    "user_end_time": getattr(displayed_attempt, "submitted_date", None),
                    "user_percentage": disp_pct,
                    "user_score": disp_score,
                    "user_result": disp_result,
                    "total_marks": exam_total_marks,
                    "mapping_id": None,
                    "schedule_id": getattr(schedule_obj, "schedule_id", None),
                    "schedule_title": getattr(schedule_obj, "title", None),
                    "title": getattr(schedule_obj, "title", None)
                    or getattr(exam_obj, "title", None),
                    "name": getattr(schedule_obj, "title", None)
                    or getattr(exam_obj, "title", None),
                    "institute_id": getattr(schedule_obj, "institute_id", None),
                    "exam_id": getattr(exam_obj, "exam_id", None),
                    "exam_title": getattr(exam_obj, "title", None),
                    "duration_mins": getattr(exam_obj, "duration_mins", None),
                    "total_questions": getattr(exam_obj, "total_questions", None),
                    "pass_mark": effective_pass_mark,
                    "number_of_attempts": getattr(
                        schedule_obj, "number_of_attempts", None
                    ),
                    "user_review": user_review,
                    "start_time": safe_utc_isoformat(
                        getattr(
                            schedule_obj,
                            "start_time",
                            getattr(exam_obj, "start_time", None),
                        )
                    ),
                    "end_time": safe_utc_isoformat(
                        getattr(
                            schedule_obj,
                            "end_time",
                            getattr(exam_obj, "end_time", None),
                        )
                    ),
                    "created_by": getattr(
                        schedule_obj,
                        "created_by",
                        getattr(exam_obj, "created_by", None),
                    ),
                    "created_date": getattr(
                        schedule_obj,
                        "created_date",
                        getattr(exam_obj, "created_date", None),
                    ),
                    "updated_by": getattr(schedule_obj, "updated_by", None),
                    "updated_date": getattr(schedule_obj, "updated_date", None),
                    "enable_microphone": (
                        True
                        if getattr(schedule_obj, "enable_microphone", None) is None
                        else bool(schedule_obj.enable_microphone)
                    ),
                    "enable_scan_text": (
                        True
                        if getattr(schedule_obj, "enable_scan_text", None) is None
                        else bool(schedule_obj.enable_scan_text)
                    ),
                    "enable_camera": (
                        True
                        if getattr(schedule_obj, "enable_camera", None) is None
                        else bool(schedule_obj.enable_camera)
                    ),
                    "type": type,
                }
            )

            # print(getattr(schedule_obj, "schedule_id", None))
            # print(row.schedule_id)

        json_data = {
            "statusMessage": "Exams retrieved successfully",
            "status": True,
            "data": scheduler_data,
        }
        return json_data, 200
    except Exception as e:
        print(
            f"{e} occurred while retrieving exams at line {sys.exc_info()[-1].tb_lineno}"
        )
        json_data = {
            "statusMessage": "Error retrieving exams",
            "status": False,
        }
        return json_data, 500


def get_exam_list(request):
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    ensure_exam_columns(session)

    try:
        filter = []
        args = getattr(request, "args", {})
        if args.get("institute_id", None):
            filter.append(Exam.institute_id == args["institute_id"])
        if args.get("name", None):
            filter.append(Exam.title.ilike(f"%{args.get('name')}%"))
        if args.get("created_after", None):
            try:
                ca_val = str(args["created_after"]).strip()
                created_after = datetime.fromisoformat(ca_val.replace("Z", "+00:00"))
                filter.append(Exam.created_date >= created_after)
            except Exception as e:
                print(f"Error parsing created_after date in exams: {e}", flush=True)
        if args.get("created_before", None):
            try:
                cb_val = str(args["created_before"]).strip()
                created_before = datetime.fromisoformat(cb_val.replace("Z", "+00:00"))
                if len(cb_val) <= 10 or (
                    created_before.hour == 0
                    and created_before.minute == 0
                    and created_before.second == 0
                ):
                    created_before = created_before.replace(
                        hour=23, minute=59, second=59, microsecond=999999
                    )
                filter.append(Exam.created_date <= created_before)
            except Exception as e:
                print(f"Error parsing created_before date in exams: {e}", flush=True)
        if args.get("created_by", None):
            filter.append(Exam.created_by == args["created_by"])

        test_mode_arg = args.get("test_mode", None)
        if test_mode_arg:
            tm_val = str(test_mode_arg).strip().lower()
            if tm_val == "paper":
                filter.append(Exam.test_mode == "paper")
            elif tm_val == "online":
                filter.append(
                    or_(
                        Exam.test_mode == "online",
                        Exam.test_mode == None,
                        Exam.test_mode == "",
                    )
                )
        else:
            filter.append(
                or_(
                    Exam.test_mode == "online",
                    Exam.test_mode == None,
                    Exam.test_mode == "",
                )
            )

        exams = session.query(Exam).filter(*filter).all()
        if exams is None or len(exams) == 0:
            return {"statusMessage": "No exams found", "status": False, "data": []}, 200

        exam_list = []
        for exam in exams:
            exam_list.append(
                {
                    "id": exam.exam_id,
                    "title": exam.title,
                    "description": exam.description,
                    "total_questions": exam.total_questions,
                    "pass_mark": exam.pass_mark,
                    "duration_mins": exam.duration_mins,
                }
            )

        json_data = {
            "statusMessage": "Exams retrieved successfully",
            "status": True,
            "data": exam_list,
        }
        return json_data, 200
    except Exception as e:
        print(
            f"{e} occurred while retrieving exams at line {sys.exc_info()[-1].tb_lineno}"
        )
        json_data = {
            "statusMessage": "Error retrieving exams",
            "status": False,
        }
        return json_data, 500


def launch_exam_details(schedule_id, user_id):
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    ensure_exam_columns(session)

    try:
        # An unpublished schedule must behave like a missing schedule for all
        # student-facing access, including direct launch requests.
        exam_schedule = (
            session.query(ExamSchedule)
            .filter(
                ExamSchedule.schedule_id == schedule_id, ExamSchedule.published == 1
            )
            .first()
        )
        if not exam_schedule:
            return {"statusMessage": "Schedule not found", "status": False}, 404

        # Verify that the student is authorized/assigned to this test or is an admin
        user_obj = session.query(User).filter_by(user_id=user_id).first()
        is_user_admin = user_obj and str(
            getattr(user_obj, "user_role", "") or ""
        ).lower() in ("admin", "super_admin", "superadmin", "super-admin")

        if not is_user_admin:
            mapping_conditions = [ExamScheduleMapping.user_id == user_id]
            if user_obj:
                if getattr(user_obj, "department_id", None):
                    mapping_conditions.append(
                        ExamScheduleMapping.department_id == user_obj.department_id
                    )
                if getattr(user_obj, "team_id", None):
                    mapping_conditions.append(
                        ExamScheduleMapping.team_id == user_obj.team_id
                    )
                if getattr(user_obj, "campus_id", None):
                    mapping_conditions.append(
                        ExamScheduleMapping.campus_id == user_obj.campus_id
                    )

            is_assigned = (
                session.query(ExamScheduleMapping)
                .filter(
                    ExamScheduleMapping.schedule_id == schedule_id,
                    or_(*mapping_conditions),
                )
                .first()
            )

            # Also allow if user already has an existing attempt (e.g., resuming in-progress attempt)
            has_attempt = (
                session.query(Exam_Attempt)
                .filter_by(schedule_id=schedule_id, user_id=user_id)
                .first()
            )

            if not is_assigned and not has_attempt:
                return {
                    "statusMessage": "You are not authorized to access this exam",
                    "status": False,
                }, 403

            # Check if exam schedule has not started yet
            if (
                exam_schedule.start_time
                and datetime.utcnow() < exam_schedule.start_time
            ):
                return {
                    "statusMessage": "This exam has not started yet",
                    "status": False,
                }, 400

        # get Exam details
        exam_data = session.query(Exam).filter_by(exam_id=exam_schedule.exam_id).first()

        # get ExamMapping details
        exam_mapping = (
            session.query(ExamMapping).filter_by(exam_id=exam_schedule.exam_id).all()
        )

        category_ids = [
            m.category_id for m in exam_mapping if getattr(m, "category_id", None)
        ]

        randomized_question_ids = []
        non_randomized_question_ids = []

        for mapping in exam_mapping:
            if mapping.randomize_questions == 1:
                # Get random questions for this category
                all_questions = (
                    session.query(QuestionMapping.question_id)
                    .filter(QuestionMapping.category_id == mapping.category_id)
                    .all()
                )
                question_ids_for_category = [q.question_id for q in all_questions]

                # Randomly select the specified number of questions
                if len(question_ids_for_category) >= mapping.number_of_questions:
                    selected_questions = random.sample(
                        question_ids_for_category, mapping.number_of_questions
                    )
                else:
                    selected_questions = (
                        question_ids_for_category  # Take all if not enough
                    )
                randomized_question_ids.extend(selected_questions)
            else:
                # Prefer the fixed questions saved with the test. Legacy tests
                # may have the category mapping but no ExamQuestionMapping rows;
                # fill those from the same category pool used when tests are
                # created so a valid test does not fail launch with a 404.
                predefined_questions = (
                    session.query(ExamQuestionMapping.question_id)
                    .filter(
                        ExamQuestionMapping.exam_id == exam_schedule.exam_id,
                        or_(
                            ExamQuestionMapping.category_id == mapping.category_id,
                            ExamQuestionMapping.category_id == None,
                        ),
                    )
                    .order_by(ExamQuestionMapping.order_number.asc())
                    .all()
                )
                fixed_question_ids = [q.question_id for q in predefined_questions]
                target_count = (
                    mapping.number_of_questions
                    if (mapping.number_of_questions and mapping.number_of_questions > 0)
                    else len(fixed_question_ids)
                )
                resolved_ids = _resolve_fixed_question_ids(
                    session,
                    mapping.category_id,
                    target_count,
                    fixed_question_ids,
                )
                if target_count and len(resolved_ids) > target_count:
                    resolved_ids = resolved_ids[:target_count]
                non_randomized_question_ids.extend(resolved_ids)

        # Combine both randomized and non-randomized questions
        question_ids = randomized_question_ids + non_randomized_question_ids

        # Deduplicate while strictly preserving insertion order
        unique_qids = list(dict.fromkeys(question_ids))

        # Enforce global total_questions ceiling from schedule or exam if configured
        effective_total_questions = getattr(
            exam_schedule, "total_questions", None
        ) or getattr(exam_data, "total_questions", None)
        if effective_total_questions and effective_total_questions > 0:
            if len(unique_qids) > effective_total_questions:
                unique_qids = unique_qids[:effective_total_questions]

        questions = (
            session.query(Question).filter(Question.question_id.in_(unique_qids)).all()
        )
        if not questions:
            return {
                "statusMessage": "No questions found for this test",
                "status": False,
            }, 404

        # Preserve the exact ordering of unique_qids and enforce total_questions count
        qid_order_map = {str(qid): idx for idx, qid in enumerate(unique_qids)}
        questions.sort(key=lambda q: qid_order_map.get(str(q.question_id), 999999))
        if effective_total_questions and effective_total_questions > 0:
            questions = questions[:effective_total_questions]

        # Check for existing in-progress attempt for this schedule and user
        existing_attempt = (
            session.query(Exam_Attempt)
            .filter_by(schedule_id=schedule_id, user_id=user_id)
            .order_by(Exam_Attempt.attempt_number.desc())
            .first()
        )

        current_attempt = None
        saved_answers = {}
        duration_mins = exam_data.duration_mins or 30

        if existing_attempt and existing_attempt.status == "in_progress":
            finalized_ids = finalize_expired_attempts(
                session, exam_schedule, [existing_attempt]
            )
            if finalized_ids:
                for fid in finalized_ids:
                    try:
                        validate_answers(fid)
                    except Exception as eval_err:
                        print(f"AI evaluation warning for attempt {fid}: {eval_err}")
            else:
                current_attempt = existing_attempt
                # Fetch existing saved answers for this attempt
                saved_answers_records = (
                    session.query(Answer)
                    .filter_by(attempt_id=current_attempt.attempt_id)
                    .all()
                )
                for ans in saved_answers_records:
                    qid = ans.question_id
                    if ans.selected_option_id:
                        if qid in saved_answers:
                            if isinstance(saved_answers[qid], list):
                                saved_answers[qid].append(ans.selected_option_id)
                            else:
                                saved_answers[qid] = [
                                    saved_answers[qid],
                                    ans.selected_option_id,
                                ]
                        else:
                            saved_answers[qid] = ans.selected_option_id
                    elif ans.written_answer is not None:
                        saved_answers[qid] = ans.written_answer

        if not current_attempt:
            attempt_number = (
                (existing_attempt.attempt_number + 1) if existing_attempt else 1
            )
            max_allowed_attempts = (
                exam_schedule.number_of_attempts
                if (
                    exam_schedule
                    and exam_schedule.number_of_attempts is not None
                    and exam_schedule.number_of_attempts > 0
                )
                else (
                    exam_data.number_of_attempts
                    if (
                        exam_data
                        and exam_data.number_of_attempts is not None
                        and exam_data.number_of_attempts > 0
                    )
                    else 1
                )
            )
            if attempt_number > max_allowed_attempts:
                return {
                    "statusMessage": f"Maximum attempts ({max_allowed_attempts}) reached for this test",
                    "status": False,
                }, 400

            initial_rem_sec = duration_mins * 60
            if exam_schedule and exam_schedule.end_time:
                sched_rem = max(
                    0, int((exam_schedule.end_time - datetime.utcnow()).total_seconds())
                )
                initial_rem_sec = min(initial_rem_sec, sched_rem)

            current_attempt = Exam_Attempt(
                schedule_id=schedule_id,
                user_id=user_id,
                attempt_number=attempt_number,
                started_date=datetime.utcnow(),
                status="in_progress",
                remaining_seconds=initial_rem_sec,
            )
            session.add(current_attempt)
            session.commit()
            remaining_seconds = initial_rem_sec
        else:
            if current_attempt.remaining_seconds is not None:
                remaining_seconds = max(0, int(current_attempt.remaining_seconds))
            else:
                remaining_seconds = max(0, int(duration_mins * 60))

            if exam_schedule and exam_schedule.end_time:
                sched_rem = max(
                    0, int((exam_schedule.end_time - datetime.utcnow()).total_seconds())
                )
                remaining_seconds = min(remaining_seconds, sched_rem)

            current_attempt.remaining_seconds = remaining_seconds
            session.commit()

        # Normalize multi-choice answers to lists so client checkbox state restores properly
        for q in questions:
            qid = str(q.question_id)
            if (
                getattr(q, "question_type", "") or ""
            ).lower() == "multi" and qid in saved_answers:
                if not isinstance(saved_answers[qid], list):
                    saved_answers[qid] = [saved_answers[qid]]

        enable_mic = (
            bool(exam_schedule.enable_microphone)
            if (
                exam_schedule
                and hasattr(exam_schedule, "enable_microphone")
                and exam_schedule.enable_microphone is not None
            )
            else True
        )
        enable_scan = (
            bool(exam_schedule.enable_scan_text)
            if (
                exam_schedule
                and hasattr(exam_schedule, "enable_scan_text")
                and exam_schedule.enable_scan_text is not None
            )
            else True
        )
        enable_cam = (
            bool(exam_schedule.enable_camera)
            if (
                exam_schedule
                and hasattr(exam_schedule, "enable_camera")
                and exam_schedule.enable_camera is not None
            )
            else True
        )

        schedule_title = (
            exam_schedule.title
            if (
                exam_schedule
                and hasattr(exam_schedule, "title")
                and exam_schedule.title
                and str(exam_schedule.title).strip()
            )
            else None
        )

        exam_id_val = str(exam_data.exam_id) if exam_data else ""
        exam_title_val = str(exam_data.title or "") if exam_data else ""
        exam_total_q_val = exam_data.total_questions if exam_data else 0

        exam_detail = {
            "exam_id": exam_id_val,
            "schedule_id": str(schedule_id),
            "title": schedule_title or exam_title_val,
            "attempt_id": str(current_attempt.attempt_id),
            "duration_mins": duration_mins,
            "total_questions": exam_total_q_val,
            "started_date": (
                safe_utc_isoformat(current_attempt.started_date)
                if current_attempt.started_date
                else None
            ),
            "remaining_seconds": remaining_seconds,
            "saved_answers": saved_answers,
            "enable_microphone": enable_mic,
            "enable_scan_text": enable_scan,
            "enable_camera": enable_cam,
        }

        # get all the Questions and options for exam id
        question_list = []
        rng = random.Random(str(current_attempt.attempt_id))

        for question in questions:
            q_media = (
                session.query(QuestionMedia)
                .filter_by(question_id=question.question_id, active_status=1)
                .order_by(QuestionMedia.order_number.asc())
                .all()
            )
            media_list = [
                {
                    "media_id": str(m.media_id),
                    "media_type": m.media_type,
                    "file_url": gcs_storage.resolve_media_url(m.file_url, m.gcs_path),
                    "url": gcs_storage.resolve_media_url(m.file_url, m.gcs_path),
                    "gcs_path": m.gcs_path,
                    "original_filename": getattr(m, "original_filename", "") or "",
                    "caption": m.caption,
                    "play_limit": getattr(m, "play_limit", 0) or 0,
                }
                for m in q_media
            ]

            options = (
                session.query(Option)
                .filter_by(question_id=question.question_id, active_status=1)
                .all()
            )
            option_list = [
                {
                    "id": opt.options_id,
                    "text": opt.option_text,
                    "image_url": opt.image_url,
                    "url": opt.image_url,
                    "gcs_path": opt.gcs_path,
                }
                for opt in options
            ]
            if question.question_type in ["choose", "multi"] and option_list:
                rng.shuffle(option_list)

            question_list.append(
                {
                    "question_id": question.question_id,
                    "id": question.question_id,
                    "question_text": question.question_text,
                    "question": question.question_text,
                    "question_type": question.question_type,
                    "type": question.question_type,
                    "marks": question.marks if question.marks is not None else 1,
                    "media": media_list,
                    "options": (
                        option_list
                        if question.question_type in ["choose", "multi"]
                        else []
                    ),
                }
            )

        rng.shuffle(question_list)

        json_data = {
            "statusMessage": "Exam details retrieved successfully",
            "status": True,
            "data": {
                "title": schedule_title or (exam_data.title if exam_data else ""),
                "exam_detail": exam_detail,
                "questions": question_list,
                "enable_microphone": enable_mic,
                "enable_scan_text": enable_scan,
                "enable_camera": enable_cam,
            },
        }
        return json_data, 200
    except Exception as e:
        print(
            f"{e} occurred while retrieving exam details at line {sys.exc_info()[-1].tb_lineno}"
        )
        json_data = {
            "statusMessage": "Error retrieving exam details",
            "status": False,
        }
        return json_data, 500


def get_active_exam_status(attempt_id, user_id, remaining_seconds=None):
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    ensure_exam_columns(session)

    try:
        # Bind the lightweight publication check to the JWT-authenticated attempt owner.
        exam_attempt = (
            session.query(Exam_Attempt)
            .filter(
                Exam_Attempt.attempt_id == attempt_id, Exam_Attempt.user_id == user_id
            )
            .first()
        )
        if not exam_attempt:
            return {"statusMessage": "Attempt not found", "status": False}, 404

        if remaining_seconds is not None and exam_attempt.status == "in_progress":
            try:
                rem_val = max(0, int(float(remaining_seconds)))
                exam_attempt.remaining_seconds = rem_val
                session.commit()
            except (ValueError, TypeError):
                pass

        exam_schedule = (
            session.query(ExamSchedule)
            .filter_by(schedule_id=exam_attempt.schedule_id)
            .first()
        )
        if not exam_schedule:
            return {"statusMessage": "Schedule not found", "status": False}, 404

        finalized_ids = finalize_expired_attempts(
            session, exam_schedule, [exam_attempt]
        )
        for finalized_id in finalized_ids:
            try:
                validate_answers(finalized_id)
            except Exception as eval_err:
                print(f"AI evaluation warning for attempt {finalized_id}: {eval_err}")

        return {
            "statusMessage": "Exam status retrieved successfully",
            "status": True,
            "published": bool(exam_schedule.published),
            "attempt_status": exam_attempt.status,
        }, 200
    except Exception as e:
        print(
            f"{e} occurred while retrieving active exam status at line {sys.exc_info()[-1].tb_lineno}"
        )
        return {"statusMessage": "Error retrieving exam status", "status": False}, 500
    finally:
        session.close()


def autosave_exam_answers(data, authenticated_user_id=None):
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    ensure_exam_columns(session)
    try:
        attempt = (
            session.query(Exam_Attempt)
            .filter_by(attempt_id=data.get("attempt_id"))
            .first()
        )
        if not attempt or (
            authenticated_user_id and str(attempt.user_id) != str(authenticated_user_id)
        ):
            return {"statusMessage": "Attempt not found", "status": False}, 404
        if attempt.status != "in_progress":
            return {
                "statusMessage": "Attempt is already finalized",
                "status": False,
            }, 409
        newly_uploaded, orphaned_old = _replace_attempt_answers(
            session, attempt, data.get("answers", {})
        )
        rem_sec = data.get("remaining_seconds")
        if rem_sec is not None:
            try:
                attempt.remaining_seconds = max(0, int(float(rem_sec)))
            except (ValueError, TypeError):
                pass
        session.commit()
        for old_p in orphaned_old or []:
            try:
                gcs_storage.delete_media(old_p)
            except Exception:
                pass
        return {"statusMessage": "Answers saved", "status": True}, 200
    except Exception as e:
        session.rollback()
        print(
            f"{e} occurred while autosaving exam answers at line {sys.exc_info()[-1].tb_lineno}"
        )
        return {"statusMessage": "Error saving answers", "status": False}, 500
    finally:
        session.close()


def submit_exam_answers(data, authenticated_user_id=None):
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    ensure_exam_columns(session)

    try:
        user_id = data.get("user_id")
        schedule_id = data.get("schedule_id")
        answers = data.get("answers", {})
        time_taken_mins = data.get("time_taken_mins")
        attempt_id = data.get("attempt_id")

        # Re-check publication at submission time because a schedule may have
        # been unpublished after the student launched it. When an attempt
        # exists, bind this check to its actual schedule as well as the
        # request's schedule_id so a different published ID cannot bypass it.
        exam_attempt = (
            session.query(Exam_Attempt).filter_by(attempt_id=attempt_id).first()
        )
        if not exam_attempt or (
            authenticated_user_id
            and str(exam_attempt.user_id) != str(authenticated_user_id)
        ):
            session.close()
            return {"statusMessage": "Attempt not found", "status": False}, 404

        if exam_attempt.status in ("submitted", "evaluated"):
            session.close()
            return {
                "statusMessage": "Exam attempt has already been submitted",
                "status": True,
                "alreadySubmitted": True,
            }, 200

        if exam_attempt.status != "in_progress":
            session.close()
            return {
                "statusMessage": "Exam attempt is not in progress",
                "status": False,
                "errorCode": "INVALID_ATTEMPT_STATUS",
            }, 400

        # The authenticated attempt is authoritative; client identifiers are compatibility hints only.
        user_id = exam_attempt.user_id
        attempt_schedule_id = exam_attempt.schedule_id
        exam_schedule = (
            session.query(ExamSchedule)
            .filter(
                ExamSchedule.schedule_id == attempt_schedule_id,
                ExamSchedule.published == 1,
            )
            .first()
        )
        if not exam_schedule:
            session.close()
            return {
                "statusMessage": "This test has been stopped by the administrator.",
                "status": False,
                "errorCode": "EXAM_UNPUBLISHED",
            }, 409

        # Store server UTC so malformed or timezone-aware client dates cannot block submission.
        submitted_date = datetime.utcnow()
        schedule_id = attempt_schedule_id

        # Save the final snapshot and status atomically so retries cannot duplicate answers.
        newly_uploaded, orphaned_old = _replace_attempt_answers(session, exam_attempt, answers)
        exam_attempt.submitted_date = submitted_date
        exam_attempt.remaining_seconds = 0
        exam_attempt.status = "submitted"
        session.commit()
        for old_p in (orphaned_old or []):
            try:
                gcs_storage.delete_media(old_p)
            except Exception:
                pass
        session.close()
        try:
            from others.exam_review import start_async_evaluation
            start_async_evaluation(attempt_id)
        except Exception as eval_err:
            print(f"AI evaluation warning for attempt {attempt_id}: {eval_err}", flush=True)
        json_data = {
            "statusMessage": "Exam answers submitted successfully",
            "status": True,
        }
        return json_data, 200
    except Exception as e:
        session.rollback()
        session.close()
        print(
            f"{e} occurred while submitting exam answers at line {sys.exc_info()[-1].tb_lineno}"
        )
        json_data = {
            "statusMessage": "Error submitting exam answers",
            "status": False,
        }
        return json_data, 500


def _build_student_evaluation_details_payload(session, exam, exam_id, user_id, attempt, student=None):
    """Builds the evaluation details payload for a student's paper attempt using an active DB session."""
    global _rc_regions_column_ensured
    if not student and user_id:
        student = session.query(User).filter(User.user_id == user_id).first()

    # Fetch Answer Sheet Pages (strictly unique by page_number)
    pages_data = []
    att_id_str = str(attempt.attempt_id) if (attempt and attempt.attempt_id) else None
    if attempt and att_id_str:
        pages = (
            session.query(AnswerSheetPage)
            .filter(func.cast(AnswerSheetPage.attempt_id, String) == att_id_str)
            .order_by(
                AnswerSheetPage.page_number.asc(),
                AnswerSheetPage.created_date.desc(),
            )
            .all()
        )
        seen_page_nums = set()
        for p in pages:
            if p.page_number not in seen_page_nums:
                seen_page_nums.add(p.page_number)
                img_path = p.image_path or ""
                if img_path.startswith("http"):
                    img_url = img_path
                elif gcs_storage.is_gcs_active():
                    img_url = gcs_storage.generate_signed_url(img_path)
                else:
                    img_url = f"/edu/api/uploads/answer_sheets/{img_path}"
                pages_data.append(
                    {
                        "page_id": str(p.page_id),
                        "page_number": p.page_number,
                        "image_url": img_url,
                    }
                )
        pages_data.sort(key=lambda x: x["page_number"])

    # Check if original PDF exists in GCS for direct client-side canvas rendering
    # Only check GCS if submission has a PDF file; skip remote blob.exists network latency for JPG/PNG sheets
    pdf_signed_url = None
    has_pdf_pages = any((p.image_path or "").lower().endswith(".pdf") for p in pages) if (attempt and att_id_str and 'pages' in locals()) else False
    if has_pdf_pages and gcs_storage.is_gcs_active() and user_id:
        try:
            candidate_ids = []
            for cid in (exam_id, getattr(exam, "exam_id", None), getattr(attempt, "schedule_id", None) if attempt else None):
                if cid and str(cid) not in candidate_ids:
                    candidate_ids.append(str(cid))
            for cid in candidate_ids:
                pdf_object_path = f"student_answers/test_evaluation/{user_id}/test_id_{cid}/answersheet.pdf"
                blob = gcs_storage.bucket.blob(pdf_object_path)
                if blob.exists():
                    pdf_signed_url = gcs_storage.generate_signed_url(
                        pdf_object_path,
                        expiration_minutes=60,
                    )
                    break
        except Exception:
            pdf_signed_url = None

    # Fetch Questions & Answer Keys in exact sequential section/question order
    target_exam_ids = list({str(exam_id), str(exam.exam_id)}) if exam else [str(exam_id)]
    sec_rows = (
        session.query(ExamSection)
        .filter(ExamSection.exam_id.in_(target_exam_ids))
        .order_by(ExamSection.order_number.asc(), ExamSection.created_date.asc())
        .all()
    )

    eqm_rows = []
    seen_q_ids = set()

    if sec_rows:
        for sec in sec_rows:
            sec_id_str = str(sec.section_id)
            sec_eqms = (
                session.query(ExamQuestionMapping, Question)
                .join(
                    Question,
                    Question.question_id == ExamQuestionMapping.question_id,
                )
                .filter(
                    ExamQuestionMapping.exam_id.in_(target_exam_ids),
                    or_(
                        ExamQuestionMapping.section_id == sec_id_str,
                        ExamQuestionMapping.section_id == sec.section_id,
                        func.cast(ExamQuestionMapping.section_id, String)
                        == sec_id_str,
                    ),
                )
                .order_by(ExamQuestionMapping.order_number.asc())
                .all()
            )
            for eqm, q in sec_eqms:
                if str(q.question_id) not in seen_q_ids:
                    seen_q_ids.add(str(q.question_id))
                    eqm_rows.append((eqm, q, sec.name))

    # Catch any remaining questions not mapped to a specific section
    rem_eqms = (
        session.query(ExamQuestionMapping, Question)
        .join(Question, Question.question_id == ExamQuestionMapping.question_id)
        .filter(ExamQuestionMapping.exam_id.in_(target_exam_ids))
        .order_by(ExamQuestionMapping.order_number.asc())
        .all()
    )
    for eqm, q in rem_eqms:
        if str(q.question_id) not in seen_q_ids:
            seen_q_ids.add(str(q.question_id))
            eqm_rows.append((eqm, q, None))

    questions_data = []
    total_exam_marks = float(exam.total_marks or 0)
    calculated_total_possible = 0.0

    # --- Batch-fetch all related question data in bulk to eliminate N+1 roundtrips ---
    all_q_ids = [q.question_id for _, q, _ in eqm_rows]

    # 1. Bulk Options
    all_options = (
        session.query(Option).filter(Option.question_id.in_(all_q_ids)).all()
        if all_q_ids
        else []
    )
    options_by_qid = {}
    for opt in all_options:
        options_by_qid.setdefault(str(opt.question_id), []).append(opt)
    for qid_key, opt_list in options_by_qid.items():
        options_by_qid[qid_key] = _sort_options_deterministically(opt_list)

    # 2. Bulk Answers & Collect user IDs
    answers_by_qid = {}
    all_ans_ids = []
    user_ids_to_fetch = set()
    if attempt and att_id_str:
        all_answers = (
            session.query(Answer)
            .filter(func.cast(Answer.attempt_id, String) == att_id_str)
            .all()
        )
        for a in all_answers:
            answers_by_qid[str(a.question_id)] = a
            all_ans_ids.append(a.answer_id)
            if a.created_by and str(a.created_by).lower() not in ("system", "ai", "auto"):
                user_ids_to_fetch.add(str(a.created_by))

    # 3. Bulk Review Comments
    rc_by_qid = {}
    if attempt and att_id_str:
        if not _rc_regions_column_ensured:
            try:
                session.execute(text("IF COL_LENGTH('ExamReviewComments', 'regions') IS NULL ALTER TABLE ExamReviewComments ADD regions NVARCHAR(MAX) NULL"))
                session.commit()
                _rc_regions_column_ensured = True
            except Exception:
                session.rollback()
                try:
                    session.execute(text("ALTER TABLE ExamReviewComments ADD COLUMN regions TEXT"))
                    session.commit()
                    _rc_regions_column_ensured = True
                except Exception:
                    session.rollback()
        all_rc = (
            session.query(ExamReviewComments)
            .filter(
                func.cast(ExamReviewComments.attempt_id, String) == att_id_str,
                or_(
                    ExamReviewComments.is_deleted == 0,
                    ExamReviewComments.is_deleted.is_(None),
                ),
            )
            .order_by(ExamReviewComments.created_date.asc())
            .all()
        )
        for rc in all_rc:
            rc_by_qid.setdefault(str(rc.question_id), []).append(rc)

    # 4. Bulk Marks History
    mh_by_ans_id = {}
    if all_ans_ids:
        all_mh = (
            session.query(MarksHistory)
            .filter(MarksHistory.answer_id.in_(all_ans_ids))
            .order_by(MarksHistory.updated_date.desc())
            .all()
        )
        for mh in all_mh:
            mh_by_ans_id.setdefault(str(mh.answer_id), []).append(mh)
            if mh.updated_by and str(mh.updated_by).lower() not in ("system", "ai", "auto"):
                user_ids_to_fetch.add(str(mh.updated_by))

    # 5. Bulk Users (evaluators / updaters)
    users_by_id = {}
    if user_ids_to_fetch:
        all_users = (
            session.query(User)
            .filter(User.user_id.in_(list(user_ids_to_fetch)))
            .all()
        )
        for u in all_users:
            users_by_id[str(u.user_id)] = u.full_name or u.user_name

    # 6. Bulk Media
    media_by_qid = {}
    if all_q_ids:
        all_media = (
            session.query(QuestionMedia)
            .filter(
                QuestionMedia.question_id.in_(all_q_ids),
                QuestionMedia.active_status == 1,
            )
            .order_by(QuestionMedia.order_number.asc())
            .all()
        )
        for m in all_media:
            media_by_qid.setdefault(str(m.question_id), []).append(m)

    for idx, (eqm, q, sec_name) in enumerate(eqm_rows):
        q_marks = float(q.marks or 1.0)
        calculated_total_possible += q_marks

        options = options_by_qid.get(str(q.question_id), [])
        correct_opts = [
            opt for opt in options if str(opt.is_correct).lower() in ("1", "true")
        ]
        model_answer = ""
        if correct_opts:
            model_answer = correct_opts[0].option_text or ""
        elif options:
            model_answer = options[0].option_text or ""

        ans = answers_by_qid.get(str(q.question_id))

        marks_awarded = float(ans.marks_awarded or 0.0) if ans else 0.0
        ai_marks = float(ans.ai_marks) if (ans and ans.ai_marks is not None) else None
        ai_confidence = ans.ai_confidence if (ans and ans.ai_confidence is not None) else None
        feedback = ans.feedback if ans else ""
        manual_marks = float(ans.manual_marks) if (ans and ans.manual_marks is not None) else None
        manual_review_required = bool(ans.manual_review_required) if ans else False

        review_comments = []
        rc_rows = rc_by_qid.get(str(q.question_id), [])
        for rc in rc_rows:
            rc_topic = getattr(rc, "topic", "") or ""
            rc_issue = getattr(rc, "issue", "") or ""
            rc_label = getattr(rc, "label", "") or ""
            rc_statement = getattr(rc, "statement", "") or ""

            if not rc_topic and not rc_statement and rc.comment_text:
                raw_txt = rc.comment_text
                lbl_pattern = r"\b(Needed|Correct|Complete)\s*:\s*"
                parts = re.split(lbl_pattern, raw_txt, flags=re.IGNORECASE)
                if len(parts) >= 3:
                    left_side = parts[0].strip()
                    rc_label = parts[1].capitalize()
                    rc_statement = parts[2].strip()
                    if ":" in left_side:
                        sub = left_side.split(":", 1)
                        rc_topic = sub[0].strip("() \t\n\r")
                        rc_issue = sub[1].strip()
                    else:
                        rc_issue = left_side
                elif ":" in raw_txt:
                    sub = raw_txt.split(":", 1)
                    rc_topic = sub[0].strip("() \t\n\r")
                    rc_issue = sub[1].strip()

            rc_regions = []
            raw_reg = getattr(rc, "regions", None)
            if raw_reg:
                try:
                    parsed_reg = json.loads(raw_reg) if isinstance(raw_reg, str) else raw_reg
                    if isinstance(parsed_reg, list):
                        rc_regions = parsed_reg
                except Exception:
                    rc_regions = []

            review_comments.append(
                {
                    "comment_id": str(rc.comment_id),
                    "comment_text": rc.comment_text,
                    "topic": rc_topic,
                    "issue": rc_issue or rc.comment_text,
                    "label": rc_label or ("Correct" if (rc.category or "").lower() == "incorrect" else ("Needed" if (rc.category or "").lower() == "missing" else "Complete")),
                    "statement": rc_statement,
                    "category": rc.category or "missing",
                    "action": rc.action,
                    "regions": rc_regions,
                    "updated_by": rc.updated_by or rc.created_by,
                    "updated_date": (
                        rc.updated_date.isoformat()
                        if rc.updated_date
                        else (rc.created_date.isoformat() if rc.created_date else None)
                    ),
                    "edit_reason": rc.edit_reason,
                }
            )

        marks_history = []
        current_updater_name = "SYSTEM"
        current_updated_date = None
        current_edit_reason = None

        if ans:
            if ans.created_by:
                c_by_str = str(ans.created_by)
                if c_by_str in users_by_id:
                    current_updater_name = users_by_id[c_by_str]
                elif c_by_str.lower() in ("system", "ai", "auto"):
                    current_updater_name = "SYSTEM"
                else:
                    current_updater_name = "SYSTEM"

            current_updated_date = ans.created_date.isoformat() if ans.created_date else None
            current_edit_reason = getattr(ans, "edit_reason", None)

            mh_rows = mh_by_ans_id.get(str(ans.answer_id), []) or mh_by_ans_id.get(ans.answer_id, [])
            for mh in mh_rows:
                updater_name = (
                    users_by_id.get(str(mh.updated_by)) if mh.updated_by else None
                ) or (str(mh.updated_by) if mh.updated_by else "SYSTEM")
                marks_history.append(
                    {
                        "history_id": str(mh.history_id),
                        "marks_awarded": float(mh.marks_awarded or 0.0),
                        "source": mh.source or "manual",
                        "edit_reason": mh.edit_reason or "Marks updated",
                        "updated_by": updater_name,
                        "updated_date": mh.updated_date.isoformat() if mh.updated_date else None,
                    }
                )

        detected_pages = []
        answer_regions = []
        student_written_text = ""
        page_continuation_mismatch = False
        answer_not_detected = False
        attention_reasons = []
        attention_cleared = False
        confidence_breakdown = None
        if ans and ans.written_answer:
            try:
                if ans.written_answer.startswith("{") and "detected_pages" in ans.written_answer:
                    meta = json.loads(ans.written_answer)
                    detected_pages = meta.get("detected_pages", [])
                    raw_regions = meta.get("answer_regions")
                    if isinstance(raw_regions, list):
                        answer_regions = raw_regions
                    student_written_text = meta.get("student_answer", "")
                    page_continuation_mismatch = bool(meta.get("page_continuation_mismatch", False))
                    answer_not_detected = bool(meta.get("answer_not_detected", False))
                    attention_reasons = meta.get("attention_reasons") or []
                    attention_cleared = bool(meta.get("attention_cleared", False))
                    raw_cb = meta.get("confidence_breakdown")
                    if isinstance(raw_cb, dict):
                        confidence_breakdown = raw_cb
                else:
                    student_written_text = ans.written_answer
            except Exception:
                student_written_text = ans.written_answer or ""
        student_display_text = student_written_text

        q_media = media_by_qid.get(str(q.question_id), [])
        media_list = []
        for m in q_media:
            resolved_m_url = gcs_storage.resolve_media_url(m.file_url, m.gcs_path)
            media_list.append(
                {
                    "media_id": str(m.media_id),
                    "media_type": m.media_type,
                    "file_url": resolved_m_url,
                    "url": resolved_m_url,
                    "gcs_path": m.gcs_path,
                    "caption": m.caption,
                    "play_limit": getattr(m, "play_limit", 0) or 0,
                    "original_filename": getattr(m, "original_filename", "") or "",
                }
            )
        q_options_list = [
            {
                "id": str(opt.options_id) if opt.options_id else None,
                "text": opt.option_text,
                "image_url": opt.image_url,
                "url": opt.image_url,
                "is_correct": opt.is_correct,
            }
            for opt in options
        ]

        is_objective_q = str(q.question_type or "").lower() not in ("descriptive", "paragraph")
        sel_opt_id = str(ans.selected_option_id) if (ans and ans.selected_option_id) else None
        if is_objective_q:
            model_answer = ""
            review_comments = []

        questions_data.append(
            {
                "question_id": str(q.question_id),
                "answer_id": str(ans.answer_id) if ans else None,
                "question_number": idx + 1,
                "section_name": sec_name or "General",
                "section_id": str(eqm.section_id) if eqm.section_id else None,
                "question_text": q.question_text,
                "question_type": q.question_type,
                "max_marks": q_marks,
                "media": media_list,
                "options": q_options_list,
                "model_answer": model_answer,
                "student_answer": student_display_text,
                "selected_option_id": sel_opt_id.lower() if sel_opt_id else None,
                "ai_marks": ai_marks,
                "marks_awarded": marks_awarded,
                "ai_confidence": ai_confidence,
                "confidence_breakdown": confidence_breakdown,
                "feedback": feedback,
                "manual_marks": manual_marks,
                "manual_review_required": manual_review_required,
                "detected_on_page": detected_pages,
                "answer_regions": answer_regions,
                "page_continuation_mismatch": page_continuation_mismatch,
                "answer_not_detected": answer_not_detected,
                "attention_reasons": attention_reasons,
                "attention_cleared": attention_cleared,
                "review_comments": review_comments,
                "updated_by": current_updater_name,
                "updated_date": current_updated_date,
                "edit_reason": current_edit_reason,
                "marks_history": marks_history,
            }
        )

    if total_exam_marks <= 0:
        total_exam_marks = calculated_total_possible or 1.0

    current_score = sum(q["marks_awarded"] for q in questions_data)
    percentage = (
        round((current_score / total_exam_marks * 100), 2)
        if total_exam_marks > 0
        else 0.0
    )
    attempt_status = attempt.status if attempt else "not_started"

    from others.settings import get_ai_confidence_threshold, get_confidence_category_thresholds
    from db.models import PaperSchedule

    conf_threshold = get_ai_confidence_threshold(session)
    cat_thresholds = get_confidence_category_thresholds(session)

    has_manual_review = any(
        (q.get("marks_history") and len(q["marks_history"]) > 0)
        or (q.get("edit_reason"))
        or (q.get("manual_marks") is not None and q.get("manual_marks") != q.get("ai_marks"))
        for q in questions_data
    )
    has_need_to_check = any(
        not q.get("attention_cleared")
        and (
            q.get("manual_review_required")
            or _has_low_category_confidence(q.get("confidence_breakdown"), cat_thresholds)
        )
        for q in questions_data
    )
    has_evaluated_content = bool(
        attempt and (pages_data or any(q.get("marks_awarded", 0) > 0 or q.get("ai_marks") is not None for q in questions_data))
    )
    if not has_evaluated_content:
        display_status = "Not Evaluated"
    elif has_manual_review:
        display_status = "Manual Reviewed"
    elif has_need_to_check:
        display_status = "Need to Check"
    else:
        display_status = "AI Evaluated"

    ps_rec = None
    if exam_id:
        ps_rec = session.query(PaperSchedule).filter(PaperSchedule.schedule_id == str(exam_id)).first()
    effective_pass_mark = (
        ps_rec.pass_mark if (ps_rec and ps_rec.pass_mark is not None)
        else (exam.pass_mark if (exam and exam.pass_mark is not None) else 35)
    )
    is_passed = bool(percentage >= effective_pass_mark) if has_evaluated_content else None
    result_label = ("Pass" if is_passed else "Fail") if has_evaluated_content else None

    return {
        "status": True,
        "ai_confidence_threshold": conf_threshold,
        "confidence_category_thresholds": cat_thresholds,
        "exam_id": str(exam.exam_id),
        "exam_title": (ps_rec.title if (ps_rec and ps_rec.title) else exam.title),
        "subject_name": exam.subject_name or "",
        "user_id": str(student.user_id) if student else (user_id or ""),
        "student_name": (
            student.full_name or student.user_name if student else "Student"
        ),
        "roll_no": (
            getattr(student, "roll_no", None) or getattr(student, "user_name", "")
            if student
            else ""
        ),
        "attempt_id": str(attempt.attempt_id) if attempt else None,
        "status_code_name": attempt_status,
        "pages": pages_data,
        "pdf_url": pdf_signed_url,
        "questions": questions_data,
        "summary": {
            "total_marks": total_exam_marks,
            "marks_awarded": current_score,
            "percentage": percentage,
            "pass_mark": effective_pass_mark,
            "is_passed": is_passed,
            "result": result_label,
            "total_questions": len(questions_data),
            "evaluated_questions": sum(
                1
                for q in questions_data
                if q["marks_awarded"] > 0 or q["ai_marks"] is not None
            ),
            "status": display_status,
        },
    }


def get_student_evaluation_details(request, current_user=None):
    """
    Returns full evaluation details for a student on a published paper exam.
    Left pane: AnswerSheetPage items (page images)
    Right pane: Questions, Answer keys/Model answers, AI suggestions, Teacher overrides,
                Review comments (points missed/incorrect/incomplete), Marks history.
    """
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    ensure_exam_columns(session)

    try:
        args = request.args or {}
        exam_id = args.get("exam_id") or args.get("schedule_id")
        user_id = args.get("user_id")
        attempt_id = args.get("attempt_id")

        current_role = str(getattr(current_user, "user_role", "") or "").lower() if current_user else ""
        is_student_request = current_role in ("user", "student", "learner", "candidate")
        enforce_review_gate = is_student_request or (
            str(args.get("student_review") or "").strip().lower() in ("1", "true")
        )
        if is_student_request:
            if not current_user or not getattr(current_user, "user_id", None):
                session.close()
                return {"statusMessage": "Authentication required", "status": False}, 401
            # Never allow a student to view another student's evaluation sheet
            user_id = str(current_user.user_id)

        if not exam_id and not attempt_id:
            session.close()
            return {
                "statusMessage": "exam_id or attempt_id is required",
                "status": False,
            }, 400

        # Resolve Attempt
        attempt = None
        if attempt_id:
            attempt = (
                session.query(Exam_Attempt)
                .filter(Exam_Attempt.attempt_id == attempt_id)
                .first()
            )
            if attempt and is_student_request and str(attempt.user_id) != user_id:
                session.close()
                return {"statusMessage": "Access denied for this attempt", "status": False}, 403
            if attempt and not user_id:
                user_id = str(attempt.user_id)
            if attempt and not exam_id:
                from db.models import PaperSchedule
                sched = (
                    session.query(ExamSchedule)
                    .filter(ExamSchedule.schedule_id == attempt.schedule_id)
                    .first()
                )
                if not sched:
                    sched = (
                        session.query(PaperSchedule)
                        .filter(PaperSchedule.schedule_id == str(attempt.schedule_id))
                        .first()
                    )
                exam_id = str(sched.exam_id) if sched else str(attempt.schedule_id)

        if not attempt and exam_id and user_id:
            from db.models import PaperSchedule
            online_sched_ids = [
                str(r[0])
                for r in session.query(ExamSchedule.schedule_id)
                .filter(ExamSchedule.exam_id == exam_id)
                .all()
            ]
            paper_sched_ids = [
                str(r[0])
                for r in session.query(PaperSchedule.schedule_id)
                .filter(PaperSchedule.exam_id == exam_id)
                .all()
            ]
            valid_sched_ids = list(set([str(exam_id)] + [s for s in online_sched_ids if s] + [s for s in paper_sched_ids if s]))

            attempt = (
                session.query(Exam_Attempt)
                .filter(
                    Exam_Attempt.user_id == user_id,
                    Exam_Attempt.schedule_id.in_(valid_sched_ids),
                )
                .order_by(
                    Exam_Attempt.started_date.desc(), Exam_Attempt.submitted_date.desc()
                )
                .first()
            )

        # Enforce student review access gate (Instant / Scheduled / Manual & Single vs Multiple Review)
        if enforce_review_gate:
            from db.models import PaperSchedule
            if not attempt or str(getattr(attempt, "status", "")).lower() != "evaluated":
                session.close()
                return {"statusMessage": "Evaluated test result not found", "status": False}, 403

            ps_gate = (
                session.query(PaperSchedule)
                .filter(
                    PaperSchedule.schedule_id == str(attempt.schedule_id),
                    PaperSchedule.published == 1,
                    or_(PaperSchedule.is_deleted == False, PaperSchedule.is_deleted.is_(None), PaperSchedule.is_deleted == 0),
                )
                .first()
            )
            if not ps_gate and exam_id:
                ps_gate = (
                    session.query(PaperSchedule)
                    .filter(
                        PaperSchedule.schedule_id == str(exam_id),
                        PaperSchedule.published == 1,
                        or_(PaperSchedule.is_deleted == False, PaperSchedule.is_deleted.is_(None), PaperSchedule.is_deleted == 0),
                    )
                    .first()
                )
            if not ps_gate:
                session.close()
                return {"statusMessage": "Published paper schedule not found", "status": False}, 403

            now_utc = datetime.utcnow()
            r_mode = getattr(ps_gate, "review_mode", None) or ("instant" if getattr(ps_gate, "user_review", 0) == 1 else "no_review")
            is_multi_rev = bool(getattr(ps_gate, "multiple_review", False))
            r_at = getattr(ps_gate, "review_at", None)
            r_end_at = getattr(ps_gate, "review_end_at", None)

            allowed_by_mode = False
            if r_mode == "instant":
                allowed_by_mode = True
            elif r_mode == "scheduled":
                allowed_by_mode = bool(r_at and now_utc >= r_at and (not r_end_at or now_utc <= r_end_at))
            elif r_mode in ("manual", "no_review"):
                allowed_by_mode = bool(getattr(ps_gate, "manual_review_enabled", False))

            already_consumed = (not is_multi_rev) and bool(getattr(attempt, "review_opened_at", None))
            if not allowed_by_mode or already_consumed:
                session.close()
                return {"statusMessage": "Review is not available for this test", "status": False}, 403

            if not getattr(attempt, "review_opened_at", None):
                try:
                    attempt.review_opened_at = now_utc
                    session.add(attempt)
                    session.commit()
                except Exception:
                    session.rollback()

        # Resolve Exam (supports Exam table and dedicated PaperSchedules table)
        exam = session.query(Exam).filter(Exam.exam_id == exam_id).first()
        if not exam and exam_id:
            from db.models import PaperSchedule
            ps = session.query(PaperSchedule).filter(PaperSchedule.schedule_id == str(exam_id)).first()
            if ps:
                exam = session.query(Exam).filter(Exam.exam_id == ps.exam_id).first()
        if not exam:
            session.close()
            return {"statusMessage": "Exam not found", "status": False}, 404

        # Resolve Student User
        student = (
            session.query(User).filter(User.user_id == user_id).first()
            if user_id
            else None
        )

        payload = _build_student_evaluation_details_payload(
            session=session,
            exam=exam,
            exam_id=exam_id,
            user_id=user_id,
            attempt=attempt,
            student=student,
        )

        session.close()
        return payload, 200

    except Exception as e:
        session.rollback()
        session.close()
        print(
            f"Error in get_student_evaluation_details: {str(e)} - line {sys.exc_info()[-1].tb_lineno}"
        )
        return {
            "statusMessage": f"Error retrieving student evaluation details: {str(e)}",
            "status": False,
        }, 500


def _calculate_paper_total_marks(session, target_exam_ids):
    """
    Calculates maximum possible marks for a handwritten paper exam,
    respecting ExamSection.max_questions_to_answer when configured.
    Legacy sections with max_questions_to_answer IS NULL sum all questions.
    """
    if not target_exam_ids:
        return 0.0

    sec_rows = (
        session.query(ExamSection)
        .filter(ExamSection.exam_id.in_(target_exam_ids))
        .order_by(ExamSection.order_number.asc(), ExamSection.created_date.asc())
        .all()
    )
    total_possible = 0.0
    seen_qids = set()

    for sec in sec_rows:
        sec_id_str = str(sec.section_id)
        sec_eqms = (
            session.query(ExamQuestionMapping, Question)
            .join(Question, Question.question_id == ExamQuestionMapping.question_id)
            .filter(
                ExamQuestionMapping.exam_id.in_(target_exam_ids),
                or_(
                    ExamQuestionMapping.section_id == sec_id_str,
                    ExamQuestionMapping.section_id == sec.section_id,
                    func.cast(ExamQuestionMapping.section_id, String) == sec_id_str,
                ),
            )
            .order_by(ExamQuestionMapping.order_number.asc())
            .all()
        )
        sec_marks_list = []
        for eqm, q in sec_eqms:
            qid_str = str(q.question_id)
            if qid_str not in seen_qids:
                seen_qids.add(qid_str)
                sec_marks_list.append(float(q.marks or 1.0))

        max_q = getattr(sec, "max_questions_to_answer", None)
        if max_q is not None and int(max_q) > 0:
            sec_marks_list = sec_marks_list[: int(max_q)]
        total_possible += sum(sec_marks_list)

    # Include any remaining mapped questions not attached to a section
    rem_eqms = (
        session.query(ExamQuestionMapping, Question)
        .join(Question, Question.question_id == ExamQuestionMapping.question_id)
        .filter(ExamQuestionMapping.exam_id.in_(target_exam_ids))
        .order_by(ExamQuestionMapping.order_number.asc())
        .all()
    )
    for eqm, q in rem_eqms:
        qid_str = str(q.question_id)
        if qid_str not in seen_qids:
            seen_qids.add(qid_str)
            total_possible += float(q.marks or 1.0)

    if total_possible <= 0:
        ex_obj = session.query(Exam).filter(Exam.exam_id.in_(target_exam_ids)).first()
        if ex_obj and getattr(ex_obj, "total_marks", None):
            total_possible = float(ex_obj.total_marks)
        elif ex_obj and getattr(ex_obj, "total_questions", None):
            total_possible = float(ex_obj.total_questions)

    return float(total_possible)


def _ev_has_written_attempt(ev):
    """Return True only when Phase 2 AI found an actual written attempt (not Unattempted)."""
    if not isinstance(ev, dict):
        return False
    rel = str(ev.get("relevance_classification") or "").strip().lower()
    if rel == "unattempted":
        return False
    snippet = str(ev.get("student_answer_snippet") or "").strip()
    if snippet and snippet.lower() not in ("none", "null", "unattempted"):
        return True
    if float(ev.get("suggested_marks") or 0.0) > 0:
        return True
    return False


def _apply_section_limits_after_eval(rubric_sections, evaluations_by_qid):
    """
    Enforce section `max_questions_to_answer` AFTER Phase 2 evaluates actual attempts,
    so unattempted/phantom Phase-1 numbers never steal a section slot or get marked Ignored.
    """
    ignored_qids_set = set()
    ignored_limit_by_qid = {}

    for sec in rubric_sections:
        max_q = sec.get("max_questions_to_answer")
        try:
            max_q_int = int(max_q) if (max_q is not None and str(max_q).strip() != "") else None
        except (TypeError, ValueError):
            max_q_int = None

        if max_q_int is None or max_q_int <= 0:
            continue

        attempted_qids = []
        for q in sec.get("questions", []):
            qid_str = str(q.get("question_id") or "")
            if qid_str and _ev_has_written_attempt(evaluations_by_qid.get(qid_str)):
                attempted_qids.append(qid_str)

        if len(attempted_qids) > max_q_int:
            for dqid in attempted_qids[max_q_int:]:
                ignored_qids_set.add(dqid)
                ignored_limit_by_qid[dqid] = max_q_int

    return ignored_qids_set, ignored_limit_by_qid


def _filter_paper_eval_sections(rubric_sections, detected_q_nums_set):
    """
    Filters detected handwritten questions per section to at most
    `max_questions_to_answer` in section order before Phase 2 Vision evaluation.
    Returns (eval_sections, ignored_qids_set, ignored_limit_by_qid).
    """
    eval_sections = []
    ignored_qids_set = set()
    ignored_limit_by_qid = {}

    for sec in rubric_sections:
        sec_qs = sec.get("questions", [])
        max_q = sec.get("max_questions_to_answer")
        try:
            max_q_int = int(max_q) if (max_q is not None and str(max_q).strip() != "") else None
        except (TypeError, ValueError):
            max_q_int = None

        if detected_q_nums_set:
            eligible_qs = [
                q for q in sec_qs
                if int(q.get("question_number", 0)) in detected_q_nums_set
            ]
        else:
            eligible_qs = list(sec_qs)

        if max_q_int is not None and max_q_int > 0 and len(eligible_qs) > max_q_int:
            kept_qs = eligible_qs[:max_q_int]
            dropped_qs = eligible_qs[max_q_int:]
            for dq in dropped_qs:
                dqid = str(dq.get("question_id"))
                ignored_qids_set.add(dqid)
                ignored_limit_by_qid[dqid] = max_q_int
            eligible_qs = kept_qs

        if eligible_qs:
            eval_sections.append({
                "section_name": sec.get("section_name", "Section"),
                "questions": eligible_qs,
            })

    return eval_sections, ignored_qids_set, ignored_limit_by_qid


def finalize_student_evaluation(request, current_user=None):
    """
    Finalizes the teacher review for a student's answer sheet attempt.
    Uses standard database constraint status: 'evaluated'.
    """
    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    ensure_exam_columns(session)

    try:
        data = request.json or {}
        exam_id = data.get("exam_id")
        user_id = data.get("user_id")
        attempt_id = data.get("attempt_id")

        attempt = None
        if attempt_id:
            attempt = (
                session.query(Exam_Attempt)
                .filter(Exam_Attempt.attempt_id == attempt_id)
                .first()
            )
        if not attempt and exam_id and user_id:
            sched_ids = [
                str(r[0])
                for r in session.query(func.cast(ExamSchedule.schedule_id, String))
                .filter(func.cast(ExamSchedule.exam_id, String) == str(exam_id))
                .all()
            ]
            valid_sched_ids = list(set([str(exam_id)] + [s for s in sched_ids if s]))

            attempt = (
                session.query(Exam_Attempt)
                .filter(
                    func.cast(Exam_Attempt.user_id, String) == str(user_id),
                    func.cast(Exam_Attempt.schedule_id, String).in_(valid_sched_ids),
                )
                .order_by(
                    Exam_Attempt.started_date.desc(), Exam_Attempt.submitted_date.desc()
                )
                .first()
            )

        if not attempt:
            session.close()
            return {
                "statusMessage": "Exam attempt not found to finalize",
                "status": False,
            }, 404

        # Recalculate score from all counted Answer records (excluding ignored attempt-limit answers)
        answers = (
            session.query(Answer)
            .filter(func.cast(Answer.attempt_id, String) == str(attempt.attempt_id))
            .all()
        )
        total_score = sum(
            float(a.marks_awarded or 0.0)
            for a in answers
            if not getattr(a, "is_ignored", 0)
        )

        exam = (
            session.query(Exam).filter(Exam.exam_id == exam_id).first()
            if exam_id
            else None
        )
        ps = None
        if not exam and exam_id:
            from db.models import PaperSchedule
            ps = session.query(PaperSchedule).filter(PaperSchedule.schedule_id == str(exam_id)).first()
            if ps:
                exam = session.query(Exam).filter(Exam.exam_id == ps.exam_id).first()
        target_exam_ids = [str(exam.exam_id)] if exam else ([str(exam_id)] if exam_id else [])
        total_possible = _calculate_paper_total_marks(session, target_exam_ids)
        if total_possible <= 0:
            total_possible = float(exam.total_marks or 0) if exam else 0.0
        if total_possible <= 0:
            total_possible = total_score or 1.0

        percentage = (
            round((total_score / total_possible * 100), 2)
            if total_possible > 0
            else 0.0
        )
        pass_mark = float(
            (ps.pass_mark if ps and ps.pass_mark is not None else (exam.pass_mark if exam and exam.pass_mark is not None else 50.0))
        )
        feedback_str = "Pass" if percentage >= pass_mark else "Fail"
        final_attempt_id = str(attempt.attempt_id)

        attempt.score = total_score
        attempt.percentage = percentage
        attempt.feedback = feedback_str
        attempt.status = "evaluated"
        attempt.submitted_date = attempt.submitted_date or datetime.utcnow()

        session.add(attempt)
        session.commit()
        session.close()

        return {
            "status": True,
            "statusMessage": "Student evaluation finalized successfully",
            "data": {
                "attempt_id": final_attempt_id,
                "status": "evaluated",
                "score": total_score,
                "percentage": percentage,
                "feedback": feedback_str,
            },
        }, 200

    except Exception as e:
        session.rollback()
        session.close()
        print(
            f"Error in finalize_student_evaluation: {str(e)} - line {sys.exc_info()[-1].tb_lineno}"
        )
        return {
            "statusMessage": f"Error finalizing student evaluation: {str(e)}",
            "status": False,
        }, 500


def _build_detection_progress_callback(on_progress, user_id, total_pages):
    """Create a per-page detection progress callback and emit the initial 0/N state."""
    import threading

    total_detect_pages = max(0, int(total_pages or 0))
    if not on_progress or total_detect_pages <= 0:
        return None

    try:
        on_progress("detection_progress", {
            "user_id": str(user_id),
            "detected_pages": 0,
            "total_detect_pages": total_detect_pages,
            "detected_questions_count": 0,
        })
    except Exception:
        pass

    seen_pages = set()
    seen_qnums = set()
    lock = threading.Lock()

    def _on_page_detected(page_obj):
        if not isinstance(page_obj, dict):
            return
        raw_pnum = page_obj.get("page_number")
        try:
            pnum = int(raw_pnum) if raw_pnum is not None else None
        except (ValueError, TypeError):
            pnum = None

        with lock:
            if pnum is not None:
                seen_pages.add(pnum)
                det_count = min(len(seen_pages), total_detect_pages)
            else:
                idx_key = f"_idx_{len(seen_pages) + 1}"
                seen_pages.add(idx_key)
                det_count = min(len(seen_pages), total_detect_pages)

            for q_entry in (page_obj.get("questions") or page_obj.get("detected_questions") or []):
                if not isinstance(q_entry, dict):
                    continue
                q_num = q_entry.get("question_number")
                if q_num is not None:
                    try:
                        seen_qnums.add(int(q_num))
                    except (ValueError, TypeError):
                        pass

            q_count = len(seen_qnums)

        try:
            on_progress("detection_progress", {
                "user_id": str(user_id),
                "detected_pages": det_count,
                "total_detect_pages": total_detect_pages,
                "current_page": pnum if pnum is not None else det_count,
                "detected_questions_count": q_count,
            })
        except Exception:
            pass

    return _on_page_detected


def process_single_student_answer_sheet(
    exam_id, user_id, file_items, replace=True, current_user=None, on_progress=None, schedule_id=None, institute_id=None, cancel_check=None
):
    """
    Core function to process and AI-evaluate a single student's answer sheet.
    file_items: list of (filename, file_bytes) tuples or file-like objects.
    Thread-safe and usable by both direct HTTP requests and background worker pool.
    """
    import os
    import sys
    import uuid
    import time
    import json

    if not exam_id or not user_id:
        return {
            "statusMessage": "exam_id and user_id are required",
            "status": False,
        }, 400

    if not file_items or len(file_items) == 0:
        return {"statusMessage": "No files found in upload", "status": False}, 400

    # Pre-flight check via AICreditManager enforcing 8,000 tokens/page and 1,000 token reserve
    from others.ai_credits import AICreditManager, TOKENS_PER_EVAL_PAGE
    target_inst = institute_id
    if not target_inst:
        target_inst = AICreditManager.resolve_institute_id(
            request_obj=None,
            explicit_inst_id=institute_id,
            exam_id=schedule_id or exam_id,
            user_id=user_id
        )
    if not target_inst and current_user:
        target_inst = getattr(current_user, "institute_id", None)
        if not target_inst and isinstance(current_user, dict):
            target_inst = current_user.get("institute_id")
    est_single_pages = max(1, len(file_items))
    has_acc, c_msg, c_code, _ = AICreditManager.check_and_reserve(
        institute_id=target_inst,
        user_id=user_id,
        estimated_tokens=est_single_pages * TOKENS_PER_EVAL_PAGE,
        feature_name="Single Paper Evaluation",
        enforce_reserve=True
    )
    if not has_acc:
        return {
            "status": False,
            "code": "AI_CREDIT_EXHAUSTED",
            "statusMessage": c_msg or "Insufficient AI credits to evaluate answer sheet. Minimum 1,000 token reserve required."
        }, c_code

    # Base upload directory: backend/static/uploads/answer_sheets/<exam_id>/<user_id>/
    static_dir = os.path.join(
        os.path.dirname(os.path.dirname(__file__)),
        "static",
        "uploads",
        "answer_sheets",
        str(exam_id),
        str(user_id),
    )
    os.makedirs(static_dir, exist_ok=True)

    # 1. Ensure GCS storage service is active (Strict: GCS required)
    if not gcs_storage.is_gcs_active():
        return {
            "statusMessage": "Google Cloud Storage is not configured or inactive. Cannot upload answer sheet.",
            "status": False,
        }, 500

    # 2. Rasterize and upload all pages to GCS under student_answers/test_evaluation/{user_id}/test_id_{exam_id}/page_{n}.jpg
    saved_page_files = []
    replace_flag = replace if isinstance(replace, bool) else str(replace).lower() in ("true", "1")
    start_page_num = 1

    # In Add mode (replace=False), determine the starting page number after existing pages
    if not replace_flag:
        db_pre = SQLiteDB()
        sess_pre = db_pre.connect()
        if sess_pre:
            try:
                att_rows = sess_pre.query(Exam_Attempt.attempt_id).filter(
                    Exam_Attempt.user_id == user_id,
                    or_(
                        Exam_Attempt.schedule_id == exam_id,
                        Exam_Attempt.schedule_id.in_(
                            sess_pre.query(ExamSchedule.schedule_id).filter(ExamSchedule.exam_id == exam_id)
                        )
                    )
                ).all()
                all_att_ids_pre = [str(r[0]) for r in att_rows if r[0]]
                if all_att_ids_pre:
                    max_p = sess_pre.query(func.max(AnswerSheetPage.page_number)).filter(
                        func.cast(AnswerSheetPage.attempt_id, String).in_(all_att_ids_pre)
                    ).scalar()
                    if max_p is not None:
                        start_page_num = int(max_p) + 1
            except Exception as e_pnum:
                print(f"[upload_answer_sheet] max page_number lookup warning: {e_pnum}")
            finally:
                sess_pre.close()

    curr_page_num = start_page_num
    gcs_folder_prefix = f"student_answers/test_evaluation/{user_id}/test_id_{exam_id}"

    for item in file_items:
        if isinstance(item, tuple):
            fname, file_bytes = item
        else:
            fname = getattr(item, "filename", "") or ""
            file_bytes = item.read() if hasattr(item, "read") else b""

        if not fname:
            continue

        filename = fname.lower()

        if filename.endswith(".pdf"):
            rendered_pdf = False
            # Safely archive original PDF in GCS for direct client-side canvas rendering
            try:
                gcs_storage.upload_media(
                    file_bytes=file_bytes,
                    filename="answersheet.pdf",
                    exact_object_path=f"{gcs_folder_prefix}/answersheet.pdf",
                    expected_type="pdf",
                )
            except Exception as pdf_save_err:
                print(f"[GCS PDF Save Warning] Could not store original PDF: {pdf_save_err}")
            try:
                import fitz

                doc = fitz.open(stream=file_bytes, filetype="pdf")
                for page_idx in range(len(doc)):
                    page = doc[page_idx]
                    pix = page.get_pixmap(dpi=200)
                    page_filename = f"page_{curr_page_num}.jpg"
                    page_filepath = os.path.join(static_dir, page_filename)
                    pix.save(page_filepath)

                    # Upload to GCS: student_answers/test_evaluation/<user_id>/test_id_<exam_id>/page_<n>.jpg
                    img_bytes = pix.tobytes("jpeg")
                    gcs_object_path = f"{gcs_folder_prefix}/{page_filename}"
                    try:
                        gcs_storage.upload_media(
                            file_bytes=img_bytes,
                            filename=page_filename,
                            exact_object_path=gcs_object_path,
                            expected_type="image",
                        )
                    except Exception as gcs_err:
                        return {
                            "statusMessage": f"GCS Storage Error: Failed to upload page {curr_page_num} to GCS: {str(gcs_err)}",
                            "status": False,
                        }, 500

                    saved_page_files.append((curr_page_num, gcs_object_path))
                    curr_page_num += 1
                doc.close()
                rendered_pdf = True
            except Exception as fitz_err:
                print(f"PyMuPDF rasterization warning: {fitz_err}")

            if not rendered_pdf:
                try:
                    from pdf2image import convert_from_bytes
                    import io

                    images = convert_from_bytes(file_bytes, dpi=200)
                    for img in images:
                        page_filename = f"page_{curr_page_num}.jpg"
                        page_filepath = os.path.join(static_dir, page_filename)
                        img.save(page_filepath, "JPEG")

                        # Save to buffer and upload to GCS
                        buf = io.BytesIO()
                        img.save(buf, format="JPEG")
                        img_bytes = buf.getvalue()
                        gcs_object_path = f"{gcs_folder_prefix}/{page_filename}"
                        try:
                            gcs_storage.upload_media(
                                file_bytes=img_bytes,
                                filename=page_filename,
                                exact_object_path=gcs_object_path,
                                expected_type="image",
                            )
                        except Exception as gcs_err:
                            return {
                                "statusMessage": f"GCS Storage Error: Failed to upload page {curr_page_num} to GCS: {str(gcs_err)}",
                                "status": False,
                            }, 500

                        saved_page_files.append((curr_page_num, gcs_object_path))
                        curr_page_num += 1
                    rendered_pdf = True
                except Exception as p2i_err:
                    print(f"pdf2image rasterization warning: {p2i_err}")

            if not rendered_pdf:
                page_filename = f"page_{curr_page_num}.pdf"
                page_filepath = os.path.join(static_dir, page_filename)
                with open(page_filepath, "wb") as f:
                    f.write(file_bytes)
                gcs_object_path = f"{gcs_folder_prefix}/{page_filename}"
                try:
                    gcs_storage.upload_media(
                        file_bytes=file_bytes,
                        filename=page_filename,
                        exact_object_path=gcs_object_path,
                        expected_type="pdf",
                    )
                except Exception as gcs_err:
                    return {
                        "statusMessage": f"GCS Storage Error: Failed to upload PDF page {curr_page_num} to GCS: {str(gcs_err)}",
                        "status": False,
                    }, 500
                saved_page_files.append((curr_page_num, gcs_object_path))
                curr_page_num += 1
        else:
            page_filename = f"page_{curr_page_num}.jpg"
            page_filepath = os.path.join(static_dir, page_filename)
            with open(page_filepath, "wb") as f:
                f.write(file_bytes)

            gcs_object_path = f"{gcs_folder_prefix}/{page_filename}"
            try:
                gcs_storage.upload_media(
                    file_bytes=file_bytes,
                    filename=page_filename,
                    exact_object_path=gcs_object_path,
                    expected_type="image",
                )
            except Exception as gcs_err:
                return {
                    "statusMessage": f"GCS Storage Error: Failed to upload page {curr_page_num} to GCS: {str(gcs_err)}",
                    "status": False,
                }, 500

            saved_page_files.append((curr_page_num, gcs_object_path))
            curr_page_num += 1

    # 2. Database transaction with retry on deadlock (40001 / 1205)
    max_retries = 3
    for attempt_retry in range(max_retries):
        db = SQLiteDB()
        session = db.connect()
        if not session:
            return {
                "statusMessage": "Error connecting to database",
                "status": False,
            }, 500

        try:
            from db.models import PaperSchedule, PaperScheduleMapping

            # 1. Resolve master Exam and unique schedule_id
            target_sched_id = str(schedule_id).strip() if schedule_id else None
            exam_obj = None

            # Check if target_sched_id or incoming exam_id is a PaperSchedule ID
            ps = None
            if target_sched_id:
                ps = session.query(PaperSchedule).filter(PaperSchedule.schedule_id == target_sched_id).first()
            if not ps and exam_id:
                ps = session.query(PaperSchedule).filter(PaperSchedule.schedule_id == str(exam_id)).first()
                if ps:
                    target_sched_id = str(ps.schedule_id)

            if ps:
                exam_obj = session.query(Exam).filter(Exam.exam_id == ps.exam_id).first()
            else:
                exam_obj = session.query(Exam).filter(Exam.exam_id == str(exam_id)).first()

            # If still not resolved to a specific schedule, find the candidate's assigned paper schedule
            if not target_sched_id and exam_obj and getattr(exam_obj, "test_mode", None) == "paper":
                mapping_ps = (
                    session.query(PaperSchedule)
                    .join(PaperScheduleMapping, PaperScheduleMapping.schedule_id == PaperSchedule.schedule_id)
                    .filter(
                        PaperScheduleMapping.user_id == str(user_id),
                        PaperSchedule.exam_id == str(exam_obj.exam_id)
                    )
                    .order_by(PaperSchedule.start_time.desc(), PaperSchedule.created_date.desc())
                    .first()
                )
                if mapping_ps:
                    target_sched_id = str(mapping_ps.schedule_id)
                else:
                    latest_ps = (
                        session.query(PaperSchedule)
                        .filter(PaperSchedule.exam_id == str(exam_obj.exam_id))
                        .order_by(PaperSchedule.start_time.desc(), PaperSchedule.created_date.desc())
                        .first()
                    )
                    target_sched_id = str(latest_ps.schedule_id) if latest_ps else str(exam_id)
            elif not target_sched_id:
                target_sched_id = str(exam_id)

            is_math_exam = _is_math_subject(
                getattr(exam_obj, "subject_name", None),
                getattr(exam_obj, "title", None),
            )

            # 2. Query attempt strictly scoped to this specific schedule_id
            attempt = (
                session.query(Exam_Attempt)
                .filter(
                    Exam_Attempt.user_id == str(user_id),
                    Exam_Attempt.schedule_id == target_sched_id,
                )
                .first()
            )

            is_new_attempt = attempt is None
            if not attempt:
                attempt = Exam_Attempt(
                    attempt_id=str(uuid.uuid4()),
                    user_id=str(user_id),
                    schedule_id=target_sched_id,
                    status="in_progress",
                    started_date=datetime.utcnow(),
                )
                session.add(attempt)
                session.commit()

            attempt_id = str(attempt.attempt_id)
            attempt_schedule_id = str(attempt.schedule_id)

            # 3. Clean up old duplicate answer sheet pages strictly for this attempt / schedule
            all_attempt_rows = (
                session.query(Exam_Attempt.attempt_id)
                .filter(
                    Exam_Attempt.user_id == str(user_id),
                    Exam_Attempt.schedule_id == target_sched_id,
                )
                .all()
            )
            all_att_ids = [str(r[0]) for r in all_attempt_rows if r[0]]
            replace_flag = replace if isinstance(replace, bool) else str(replace).lower() in ("true", "1")
            if replace_flag:
                # Clean up existing GCS images that are NOT overwritten by the newly uploaded files
                new_saved_paths = set(path for _, path in saved_page_files)
                old_pages = (
                    session.query(AnswerSheetPage)
                    .filter(func.cast(AnswerSheetPage.attempt_id, String).in_(all_att_ids))
                    .all()
                )
                for old_p in old_pages:
                    if old_p.image_path and old_p.image_path not in new_saved_paths and not old_p.image_path.startswith("http"):
                        try:
                            gcs_storage.delete_media(old_p.image_path)
                        except Exception:
                            pass

                has_new_pdf = any(
                    (item[0] if isinstance(item, tuple) else getattr(item, "filename", "") or "").lower().endswith(".pdf")
                    for item in file_items
                )
                if not has_new_pdf:
                    try:
                        gcs_storage.delete_media(f"{gcs_folder_prefix}/answersheet.pdf")
                    except Exception:
                        pass

                session.query(AnswerSheetPage).filter(
                    func.cast(AnswerSheetPage.attempt_id, String).in_(all_att_ids)
                ).delete(synchronize_session=False)

            created_pages = []
            for pnum, rel_img_path in saved_page_files:
                page_obj = AnswerSheetPage(
                    page_id=str(uuid.uuid4()),
                    attempt_id=str(attempt_id),
                    page_number=pnum,
                    image_path=rel_img_path,
                    created_date=datetime.utcnow(),
                )
                session.add(page_obj)

                try:
                    page_img_url = gcs_storage.generate_signed_url(
                        rel_img_path, expiration_minutes=60
                    )
                    if not page_img_url or not str(page_img_url).startswith(
                        ("http://", "https://")
                    ):
                        raise ValueError(
                            f"Could not generate a valid GCS signed URL for {rel_img_path}"
                        )
                except Exception as sign_err:
                    session.rollback()
                    session.close()
                    return {
                        "statusMessage": f"GCS URL Error: Failed to generate signed URL for page {pnum}: {str(sign_err)}",
                        "status": False,
                    }, 500

                created_pages.append(
                    {
                        "page_id": str(page_obj.page_id),
                        "page_number": pnum,
                        "image_url": page_img_url,
                    }
                )

            # Pre-commit Exam_Attempt and AnswerSheetPages before evaluation
            # so foreign key references are committed and valid
            session.commit()

            # Build question blueprint & rubric for AI visual evaluation
            target_exam_ids = list({str(exam_id), str(exam_obj.exam_id)}) if exam_obj else [str(exam_id)]
            sec_rows = (
                session.query(ExamSection)
                .filter(ExamSection.exam_id.in_(target_exam_ids))
                .order_by(
                    ExamSection.order_number.asc(), ExamSection.created_date.asc()
                )
                .all()
            )
            rubric_sections = []
            seen_qids_rubric = set()
            opt_id_by_letter_by_qid = {}

            if sec_rows:
                for sec in sec_rows:
                    sec_id_str = str(sec.section_id)
                    sec_eqms = (
                        session.query(ExamQuestionMapping, Question)
                        .join(
                            Question,
                            Question.question_id == ExamQuestionMapping.question_id,
                        )
                        .filter(
                            ExamQuestionMapping.exam_id.in_(target_exam_ids),
                            or_(
                                ExamQuestionMapping.section_id == sec_id_str,
                                ExamQuestionMapping.section_id == sec.section_id,
                                func.cast(ExamQuestionMapping.section_id, String)
                                == sec_id_str,
                            ),
                        )
                        .order_by(ExamQuestionMapping.order_number.asc())
                        .all()
                    )
                    sec_q_list = []
                    for eqm, q in sec_eqms:
                        if str(q.question_id) not in seen_qids_rubric:
                            seen_qids_rubric.add(str(q.question_id))
                            options = _sort_options_deterministically(
                                session.query(Option)
                                .filter(Option.question_id == q.question_id)
                                .all()
                            )
                            correct_opts = [
                                opt
                                for opt in options
                                if str(opt.is_correct).lower() in ("1", "true")
                            ]
                            model_ans = (
                                correct_opts[0].option_text
                                if correct_opts
                                else (options[0].option_text if options else "")
                            )
                            q_entry = {
                                "question_id": str(q.question_id),
                                "question_number": len(seen_qids_rubric),
                                "question_text": q.question_text,
                                "question_type": q.question_type,
                                "max_marks": float(q.marks or 1.0),
                                "model_answer": model_ans,
                            }
                            q_ms = _parse_marking_scheme(getattr(q, "marking_scheme", None))
                            if q_ms:
                                q_entry["marking_scheme"] = q_ms
                            q_sq = _parse_sub_questions(getattr(q, "sub_questions", None))
                            if q_sq:
                                q_entry["sub_questions"] = q_sq
                            if (
                                q.question_type in ("choose", "multi", "scq", "mcq")
                                and options
                            ):
                                formatted_options = []
                                correct_letters = []
                                correct_texts = []
                                for idx, opt in enumerate(options):
                                    letter = chr(ord("a") + idx)
                                    opt_id_by_letter_by_qid.setdefault(str(q.question_id), {})[letter] = str(opt.options_id)
                                    opt_text = opt.option_text or ""
                                    formatted_options.append(
                                        {"letter": letter, "text": opt_text}
                                    )
                                    if str(getattr(opt, "is_correct", 0)).lower() in (
                                        "1",
                                        "true",
                                    ):
                                        correct_letters.append(letter)
                                        correct_texts.append(opt_text)
                                q_entry["options"] = formatted_options
                                if correct_letters:
                                    q_entry["correct_option_letter"] = ", ".join(
                                        correct_letters
                                    )
                                if correct_texts:
                                    q_entry["correct_option_text"] = ", ".join(
                                        correct_texts
                                    )
                            sec_q_list.append(q_entry)
                    if sec_q_list:
                        rubric_sections.append(
                            {
                                "section_name": sec.name or "Section",
                                "max_questions_to_answer": getattr(
                                    sec, "max_questions_to_answer", None
                                ),
                                "questions": sec_q_list,
                            }
                        )

            rem_eqms = (
                session.query(ExamQuestionMapping, Question)
                .join(Question, Question.question_id == ExamQuestionMapping.question_id)
                .filter(ExamQuestionMapping.exam_id.in_(target_exam_ids))
                .order_by(ExamQuestionMapping.order_number.asc())
                .all()
            )
            rem_q_list = []
            for eqm, q in rem_eqms:
                if str(q.question_id) not in seen_qids_rubric:
                    seen_qids_rubric.add(str(q.question_id))
                    options = _sort_options_deterministically(
                        session.query(Option)
                        .filter(Option.question_id == q.question_id)
                        .all()
                    )
                    correct_opts = [
                        opt
                        for opt in options
                        if str(opt.is_correct).lower() in ("1", "true")
                    ]
                    model_ans = (
                        correct_opts[0].option_text
                        if correct_opts
                        else (options[0].option_text if options else "")
                    )
                    q_entry = {
                        "question_id": str(q.question_id),
                        "question_number": len(seen_qids_rubric),
                        "question_text": q.question_text,
                        "question_type": q.question_type,
                        "max_marks": float(q.marks or 1.0),
                        "model_answer": model_ans,
                    }
                    q_ms = _parse_marking_scheme(getattr(q, "marking_scheme", None))
                    if q_ms:
                        q_entry["marking_scheme"] = q_ms
                    q_sq = _parse_sub_questions(getattr(q, "sub_questions", None))
                    if q_sq:
                        q_entry["sub_questions"] = q_sq
                    if q.question_type in ("choose", "multi", "scq", "mcq") and options:
                        formatted_options = []
                        correct_letters = []
                        correct_texts = []
                        for idx, opt in enumerate(options):
                            letter = chr(ord("a") + idx)
                            opt_id_by_letter_by_qid.setdefault(str(q.question_id), {})[letter] = str(opt.options_id)
                            opt_text = opt.option_text or ""
                            formatted_options.append(
                                {"letter": letter, "text": opt_text}
                            )
                            if str(getattr(opt, "is_correct", 0)).lower() in (
                                "1",
                                "true",
                            ):
                                correct_letters.append(letter)
                                correct_texts.append(opt_text)
                        q_entry["options"] = formatted_options
                        if correct_letters:
                            q_entry["correct_option_letter"] = ", ".join(
                                correct_letters
                            )
                        if correct_texts:
                            q_entry["correct_option_text"] = ", ".join(correct_texts)
                    rem_q_list.append(q_entry)
            if rem_q_list:
                rubric_sections.append(
                    {"section_name": "General", "questions": rem_q_list}
                )

            exam_rubric = {"exam_id": str(exam_id), "sections": rubric_sections}

            options_by_qid = {
                str(q["question_id"]): q["options"]
                for sec in rubric_sections
                for q in (sec.get("questions") or [])
                if q.get("options")
            }

            # Direct GCS signed URLs for AI visual analysis (no Base64)
            # Combine all attempt pages (both existing and newly uploaded) for comprehensive AI evaluation
            all_attempt_pages = (
                session.query(AnswerSheetPage)
                .filter(func.cast(AnswerSheetPage.attempt_id, String) == str(attempt_id))
                .order_by(AnswerSheetPage.page_number.asc())
                .all()
            )
            all_eval_pages = []
            for p_row in all_attempt_pages:
                match_created = next((cp for cp in created_pages if cp["page_number"] == p_row.page_number), None)
                if match_created:
                    all_eval_pages.append({"page_number": p_row.page_number, "url": match_created["image_url"]})
                else:
                    try:
                        old_url = gcs_storage.generate_signed_url(p_row.image_path, expiration_minutes=60)
                        if old_url:
                            all_eval_pages.append({"page_number": p_row.page_number, "url": old_url})
                    except Exception:
                        pass

            ai_page_inputs = all_eval_pages if all_eval_pages else [
                {"page_number": p["page_number"], "url": p["image_url"]}
                for p in created_pages
            ]

            # Build question number map
            all_exam_q_nums = []
            exam_q_num_by_qid = {}
            for sec in rubric_sections:
                for q in sec.get("questions", []):
                    qn = int(q.get("question_number", 0))
                    if qn > 0:
                        all_exam_q_nums.append(qn)
                        exam_q_num_by_qid[str(q.get("question_id"))] = qn

            # Execute Phase 1: Question Detection + Phase 2: Isolated Evaluation
            evaluations_by_qid = {}
            ignored_qids_set = set()
            ignored_limit_by_qid = {}
            detected_pages_by_qid = {}
            detected_q_nums_set = set()
            pages_by_qnum = {}
            uncertain_q_nums_set = set()

            # Snapshot ORM-derived metadata before releasing the DB connection for multi-minute AI calls
            total_pages_count = len(all_attempt_pages) if all_attempt_pages else len(created_pages)
            created_page_ids = [str(p["page_id"]) for p in created_pages if p.get("page_id")]
            auth_inst_id = str(
                target_inst
                or getattr(ps, "institute_id", "")
                or getattr(exam_obj, "institute_id", "")
            ).strip() or None
            if not auth_inst_id:
                auth_inst_id = AICreditManager.resolve_institute_id(
                    request_obj=None,
                    explicit_inst_id=None,
                    exam_id=str(exam_obj.exam_id) if exam_obj else str(exam_id),
                    schedule_id=str(ps.schedule_id) if ps else str(target_sched_id or schedule_id or exam_id),
                    user_id=user_id,
                )
            eff_exam_id = str(exam_obj.exam_id) if exam_obj else str(exam_id)
            eff_sched_id = str(ps.schedule_id) if ps else str(target_sched_id or schedule_id or exam_id)
            exam_subject_name = str(getattr(exam_obj, "subject_name", "") or getattr(exam_obj, "title", "") or "")

            # Identify already-evaluated questions so resuming after credit exhaustion
            # never re-evaluates or double-charges for previously saved questions.
            already_evaluated_qids = set()
            if not replace_flag:
                try:
                    done_rows = (
                        session.query(Answer.question_id)
                        .filter(
                            func.cast(Answer.attempt_id, String) == str(attempt_id),
                            Answer.is_validated == 1,
                            Answer.ai_marks.isnot(None),
                        )
                        .all()
                    )
                    already_evaluated_qids = {str(r[0]) for r in done_rows if r[0]}
                except Exception:
                    already_evaluated_qids = set()

            # Release DB session cleanly before waiting on OpenAI (prevents SQL idle timeout / pool_recycle drop)
            db.close()
            session = None

            ai_failure_msg = None
            ai_failure_code = 502
            detection_result = None
            ai_eval_result = None

            try:
                import httpx
                import threading
                from others.llm import (
                    calculate_weighted_ai_confidence,
                    vision_detect_question_anchors,
                    vision_transcribe_answersheet,
                    vision_evaluate_answersheet,
                    openai_client,
                )

                def _persist_single_question(q_session, qid_str, ev_override=None):
                    """Persist a single question's evaluation and review comments atomically."""
                    q_num_local = exam_q_num_by_qid.get(qid_str) or 1
                    try:
                        # Clean previous review comments strictly for this attempt and this question_id
                        q_session.query(ExamReviewComments).filter(
                            func.cast(ExamReviewComments.attempt_id, String) == str(attempt_id),
                            func.cast(ExamReviewComments.question_id, String) == str(qid_str)
                        ).delete(synchronize_session=False)

                        q_obj = (
                            q_session.query(Question)
                            .filter(func.cast(Question.question_id, String) == qid_str)
                            .first()
                        )
                        q_marks = float(q_obj.marks or 1.0) if q_obj else 1.0
                        q_type = str(getattr(q_obj, "question_type", "")).lower() if q_obj else ""
                        is_objective = q_type not in ("descriptive", "paragraph")

                        existing_ans = (
                            q_session.query(Answer)
                            .filter(
                                func.cast(Answer.attempt_id, String) == str(attempt_id),
                                func.cast(Answer.question_id, String) == qid_str,
                            )
                            .first()
                        )

                        q_num_local = exam_q_num_by_qid.get(qid_str)
                        if ev_override is not None:
                            ev = ev_override
                        else:
                            ev = evaluations_by_qid.get(qid_str)
                        print(
                            f"[BEFORE_PY_OVERRIDE] qid={qid_str} q_num={q_num_local} ev={json.dumps(ev, ensure_ascii=False, default=str)}",
                            flush=True,
                        )
                        has_attempt = _ev_has_written_attempt(ev)
                        is_detected = has_attempt or (
                            bool(ev) and bool(ev.get("detected_on_pages")) and str(ev.get("relevance_classification") or "").strip().lower() != "unattempted"
                        )
                        manual_review = 0

                        is_ignored_flag = 1 if qid_str in ignored_qids_set else 0
                        matched_opt_id = None
                        conf = None
                        conf_breakdown = None
                        conf_valid = False
                        if ev and isinstance(ev, dict):
                            conf, conf_breakdown, conf_valid, _ = calculate_weighted_ai_confidence(
                                ev.get("confidence_breakdown"),
                                is_objective=is_objective,
                            )

                        if is_ignored_flag:
                            awarded = 0.0
                            is_corr = 0
                            is_val = 1
                            manual_review = 0
                            limit_num = ignored_limit_by_qid.get(qid_str)
                            fb = (
                                f"Ignored: Exceeded section maximum attemptable questions limit ({limit_num})."
                                if limit_num
                                else "Ignored: Exceeded section maximum attemptable questions limit."
                            )
                            ev_pages = (ev.get("detected_on_pages") if ev else None) or []
                            detected_pages = _merge_detected_pages(
                                ev_pages if ev_pages else pages_by_qnum.get(q_num_local)
                            )
                            student_snippet = (ev.get("student_answer_snippet") or "").strip() if ev else ""
                        elif is_objective:
                            student_snippet = ev.get("student_answer_snippet", "").strip() if ev else ""

                            if is_detected and ev:
                                ev_pages = ev.get("detected_on_pages") or []
                                detected_pages = _merge_detected_pages(
                                    ev_pages if ev_pages else (detected_pages_by_qid.get(qid_str) or pages_by_qnum.get(q_num_local))
                                )
                                awarded = min(max(0.0, float(ev.get("suggested_marks", 0.0) or 0.0)), q_marks)
                                is_corr = int(ev.get("is_correct", 0))
                                fb = ev.get("feedback", "")
                                manual_review = 1 if int(ev.get("manual_review_required", 0) or 0) == 1 else 0
                                is_val = 1

                                selected_letter = str(ev.get("selected_option_letter") or "").strip().lower()
                                matched_opt_id = opt_id_by_letter_by_qid.get(qid_str, {}).get(selected_letter)
                            else:
                                detected_pages = []
                                awarded = 0.0
                                is_corr = 0
                                manual_review = 0
                                is_val = 1
                                fb = (ev.get("feedback") if ev and ev.get("feedback") else None) or "Question was not attempted or not found on the uploaded answer sheet."
                        elif is_detected and ev:
                            awarded = min(max(0.0, float(ev.get("suggested_marks", 0.0) or 0.0)), q_marks)
                            fb = ev.get("feedback") or ""
                            manual_review = 1 if int(ev.get("manual_review_required", 0) or 0) == 1 else 0
                            is_corr = int(
                                ev.get(
                                    "is_correct", 1 if awarded >= q_marks and q_marks > 0 else 0
                                )
                            )
                            is_val = 1
                            ev_pages = ev.get("detected_on_pages") or []
                            detected_pages = _merge_detected_pages(
                                ev_pages if ev_pages else (detected_pages_by_qid.get(qid_str) or pages_by_qnum.get(q_num_local))
                            )
                            student_snippet = ev.get("student_answer_snippet", "") or ""
                        else:
                            awarded = min(max(0.0, float(ev.get("suggested_marks", 0.0) or 0.0)), q_marks) if ev else 0.0
                            fb = (ev.get("feedback") if ev and ev.get("feedback") else None) or "Question was not attempted or not found on the uploaded answer sheet."
                            is_corr = int(ev.get("is_correct", 0)) if ev else 0
                            is_val = 1
                            detected_pages = []
                            manual_review = 1 if (ev and int(ev.get("manual_review_required", 0) or 0) == 1) else 0
                            student_snippet = (ev.get("student_answer_snippet") if ev else "") or ""

                        page_mismatch = False
                        if not is_ignored_flag and (is_detected or bool(ev)):
                            detected_pages = _merge_detected_pages(detected_pages)

                        ai_attention_reasons = (
                            list(ev.get("attention_reasons"))
                            if (ev and isinstance(ev.get("attention_reasons"), list))
                            else []
                        )
                        answer_not_detected_flag = False

                        if not is_ignored_flag and not conf_valid:
                            conf = None
                            conf_breakdown = None

                        raw_regions = (ev.get("answer_regions") if ev else None) or []
                        sanitized_regions = []
                        if isinstance(raw_regions, list):
                            for reg in raw_regions:
                                if (
                                    isinstance(reg, dict)
                                    and reg.get("page") is not None
                                    and isinstance(reg.get("box_2d"), list)
                                    and len(reg.get("box_2d")) == 4
                                ):
                                    try:
                                        coords = [max(0, min(1000, int(round(float(c))))) for c in reg["box_2d"]]
                                        sanitized_regions.append({"page": int(reg["page"]), "box_2d": coords})
                                    except (TypeError, ValueError):
                                        pass

                        meta_payload = json.dumps(
                            {
                                "detected_pages": detected_pages,
                                "answer_regions": sanitized_regions,
                                "student_answer": student_snippet,
                                "page_continuation_mismatch": page_mismatch,
                                "answer_not_detected": answer_not_detected_flag,
                                "attention_reasons": ai_attention_reasons,
                                "confidence_breakdown": conf_breakdown,
                            }
                        )

                        if existing_ans:
                            existing_ans.marks_awarded = awarded
                            existing_ans.ai_marks = awarded if is_val else None
                            existing_ans.ai_confidence = conf
                            existing_ans.feedback = fb
                            existing_ans.is_validated = is_val
                            existing_ans.is_correct = is_corr
                            existing_ans.manual_review_required = manual_review
                            existing_ans.is_ignored = is_ignored_flag
                            existing_ans.written_answer = meta_payload
                            if is_objective:
                                existing_ans.selected_option_id = matched_opt_id
                        else:
                            ans = Answer(
                                answer_id=str(uuid.uuid4()),
                                attempt_id=str(attempt_id),
                                schedule_id=attempt_schedule_id,
                                user_id=user_id,
                                question_id=qid_str,
                                written_answer=meta_payload,
                                marks_awarded=awarded,
                                ai_marks=awarded if is_val else None,
                                ai_confidence=conf,
                                manual_review_required=manual_review,
                                is_ignored=is_ignored_flag,
                                feedback=fb,
                                is_validated=is_val,
                                is_correct=is_corr,
                                selected_option_id=matched_opt_id if is_objective else None,
                            )
                            q_session.add(ans)

                        if ev and not is_objective:
                            for cat in ["missing", "incomplete", "incorrect"]:
                                raw_cat_val = ev.get(cat)
                                items = []
                                default_lbl = "Correct" if cat == "incorrect" else ("Needed" if cat == "missing" else "Complete")
                                if isinstance(raw_cat_val, str):
                                    if raw_cat_val.strip().lower() not in ("none", "null", "n/a", ""):
                                        for pt in raw_cat_val.split("|"):
                                            pt = pt.strip()
                                            if not pt or pt.lower() in ("none", "null", "n/a"):
                                                continue
                                            parts = re.split(rf"\b{default_lbl}\s*:\s*", pt, flags=re.IGNORECASE)
                                            left_side = parts[0].strip() if len(parts) > 0 else pt
                                            stmt_text = parts[1].strip() if len(parts) > 1 else ""
                                            if ":" in left_side:
                                                sub = left_side.split(":", 1)
                                                top_text, iss_text = sub[0].strip(), sub[1].strip()
                                                top_text = top_text.strip("() \t\n\r")
                                            else:
                                                top_text, iss_text = "", left_side
                                            items.append({
                                                "topic": top_text,
                                                "issue": iss_text,
                                                "label": default_lbl,
                                                "statement": stmt_text
                                            })
                                elif isinstance(raw_cat_val, dict):
                                    items = [raw_cat_val]
                                elif isinstance(raw_cat_val, list):
                                    items = raw_cat_val

                                for item in items:
                                    if not isinstance(item, dict):
                                        continue
                                    top = str(item.get("topic") or "").strip().strip("() \t\n\r")
                                    iss = str(item.get("issue") or "").strip()
                                    lbl = str(item.get("label") or default_lbl).strip()
                                    stmt = str(item.get("statement") or "").strip()
                                    if not iss and not stmt and not top:
                                        continue
                                    comment_text = f"({top}): {iss} {lbl}: {stmt}" if top and iss and stmt else (f"{top}: {iss}" if top and not stmt else (f"{iss} {lbl}: {stmt}" if stmt and iss else (iss or stmt or top)))
                                    comment_text = comment_text[:255]
                                    raw_regions = item.get("regions")
                                    regions_json = None
                                    if isinstance(raw_regions, list) and raw_regions:
                                        try:
                                            regions_json = json.dumps(raw_regions)
                                        except Exception:
                                            regions_json = None
                                    try:
                                        q_session.execute(text("IF COL_LENGTH('ExamReviewComments', 'regions') IS NULL ALTER TABLE ExamReviewComments ADD regions NVARCHAR(MAX) NULL"))
                                        q_session.commit()
                                    except Exception:
                                        q_session.rollback()
                                        try:
                                            q_session.execute(text("ALTER TABLE ExamReviewComments ADD COLUMN regions TEXT"))
                                            q_session.commit()
                                        except Exception:
                                            q_session.rollback()
                                    rc = ExamReviewComments(
                                        comment_id=str(uuid.uuid4()),
                                        attempt_id=str(attempt_id),
                                        question_id=qid_str,
                                        topic=top,
                                        issue=iss,
                                        label=lbl,
                                        statement=stmt,
                                        comment_text=comment_text,
                                        category=cat,
                                        regions=regions_json,
                                        reviewer_id=None,
                                    )
                                    q_session.add(rc)

                        q_session.commit()
                        return True, awarded, q_num_local, None
                    except Exception as q_err:
                        q_session.rollback()
                        return False, 0.0, q_num_local, str(q_err)

                stream_saved_qids = set()
                stream_failed_qids = set()
                stream_saved_lock = threading.Lock()
                stream_counts = {"completed": 0, "failed": 0}
                eval_target_qids_set = set()

                client = openai_client()
                paper_eval_timeout = httpx.Timeout(
                    connect=30.0,
                    read=600.0,
                    write=60.0,
                    pool=30.0,
                )

                if cancel_check and cancel_check():
                    return {"status": False, "statusMessage": "Evaluation cancelled by user."}, 499

                # Phase 1: Visually detect physically written question numbers (with section & topic hints)
                on_page_det = _build_detection_progress_callback(on_progress, user_id, len(ai_page_inputs))
                detection_result = vision_detect_question_anchors(
                    client, ai_page_inputs, exam_question_numbers=all_exam_q_nums,
                    timeout=paper_eval_timeout,
                    institute_id=auth_inst_id, feature_name="Question Anchor Detection", endpoint="/test-evaluation/upload-answer-sheet",
                    exam_id=eff_exam_id, schedule_id=eff_sched_id, test_type="paper",
                    rubric_sections=rubric_sections,
                    student_id=user_id, attempt_id=attempt_id,
                    on_page_detected=on_page_det,
                    cancel_check=cancel_check,
                )
                print(
                    f"[QUESTION_DETECTION_OUTPUT] Exam: {exam_id} | Student: {user_id} | {json.dumps(detection_result, ensure_ascii=False, default=str)}",
                    flush=True,
                )

                if (cancel_check and cancel_check()) or (detection_result and detection_result.get("status_code") == 499):
                    return {"status": False, "statusMessage": "Evaluation cancelled by user."}, 499

                if not detection_result or not detection_result.get("status"):
                    raw_det_err = (detection_result or {}).get("error") or "AI question detection failed."
                    det_err = str(raw_det_err.get("message") or raw_det_err) if isinstance(raw_det_err, dict) else str(raw_det_err)
                    if (detection_result or {}).get("credit_exhausted") or (detection_result or {}).get("status_code") == 403 or any(term in det_err.lower() for term in ("credit", "quota", "super admin", "ai access")):
                        ai_failure_code = 403
                    elif (detection_result or {}).get("status_code") == 504 or "timed out" in det_err.lower():
                        ai_failure_code = 504
                    ai_failure_msg = det_err
                else:
                    for p in detection_result.get("pages", []):
                        p_num = p.get("page_number", 1)
                        for q_entry in (
                            p.get("questions") or p.get("detected_questions") or []
                        ):
                            q_num = q_entry.get("question_number")
                            q_status = str(q_entry.get("status", "detected")).lower()
                            if q_num is not None:
                                try:
                                    q_num_int = int(q_num)
                                    pages_by_qnum.setdefault(q_num_int, []).append(
                                        p_num
                                    )
                                    detected_q_nums_set.add(q_num_int)
                                    if q_status == "uncertain":
                                        uncertain_q_nums_set.add(q_num_int)
                                except (ValueError, TypeError):
                                    pass
                    for qn in detection_result.get("all_detected_question_numbers", []):
                        try:
                            detected_q_nums_set.add(int(qn))
                        except (ValueError, TypeError):
                            pass
                    for qn in detection_result.get("uncertain_question_numbers", []):
                        try:
                            uncertain_q_nums_set.add(int(qn))
                        except (ValueError, TypeError):
                            pass

                    # Phase 2: Send remaining unevaluated rubric questions so resuming after
                    # credit exhaustion never re-evaluates or double-charges completed questions.
                    eval_sections = []
                    for sec in rubric_sections:
                        rem_qs = [
                            q for q in sec.get("questions", [])
                            if str(q.get("question_id")) not in already_evaluated_qids
                        ]
                        if rem_qs:
                            eval_sections.append(
                                {
                                    "section_name": sec.get("section_name", "Section"),
                                    "questions": rem_qs,
                                }
                            )
                    ignored_qids_set = set()
                    ignored_limit_by_qid = {}
                    eval_rubric = {
                        "exam_id": eff_exam_id,
                        "schedule_id": eff_sched_id,
                        "subject_name": exam_subject_name,
                        "is_math": is_math_exam,
                        "sections": eval_sections,
                    }
                    eval_target_q_nums = [
                        int(q.get("question_number"))
                        for sec in eval_sections
                        for q in sec.get("questions", [])
                        if q.get("question_number") is not None
                    ]
                    eval_target_qids_set = {
                        str(q.get("question_id"))
                        for sec in eval_sections
                        for q in sec.get("questions", [])
                        if q.get("question_id") is not None
                    }
                    paper_total_q_count = len(seen_qids_rubric) or len(all_exam_q_nums) or len(eval_target_q_nums) or 1
                    if on_progress:
                        try:
                            on_progress("questions_detected", {
                                "user_id": str(user_id),
                                "total_questions": paper_total_q_count,
                                "question_numbers": eval_target_q_nums or all_exam_q_nums,
                                "detected_questions": sorted(detected_q_nums_set),
                            })
                        except Exception:
                            pass

                    ai_stream_completed = {"count": 0}
                    ai_stream_qids = set()
                    ai_stream_total = len(eval_target_q_nums) or len(all_exam_q_nums) or 1
                    live_total_q_count = paper_total_q_count
                    valid_target_qids = eval_target_qids_set if eval_target_qids_set else seen_qids_rubric

                    def _on_ai_question_done(ev_obj):
                        if cancel_check and cancel_check():
                            return
                        if not isinstance(ev_obj, dict):
                            return
                        qid_val = str(ev_obj.get("question_id") or "").strip()
                        q_num_val = ev_obj.get("question_number") or exam_q_num_by_qid.get(qid_val)
                        is_valid_target_qid = bool(qid_val) and (
                            qid_val in valid_target_qids if valid_target_qids else True
                        )

                        if is_valid_target_qid:
                            with stream_saved_lock:
                                if qid_val not in ai_stream_qids:
                                    ai_stream_qids.add(qid_val)
                                    ai_stream_completed["count"] = min(len(ai_stream_qids), ai_stream_total)
                                ai_comp_now = ai_stream_completed["count"]

                            if on_progress:
                                try:
                                    on_progress("question_ai_evaluated", {
                                        "user_id": str(user_id),
                                        "question_id": qid_val,
                                        "question_number": q_num_val,
                                        "completed": ai_comp_now,
                                        "total": ai_stream_total,
                                    })
                                except Exception:
                                    pass

                        if not qid_val:
                            return

                        # Immediately persist this single question in its own short-lived DB session
                        q_db = SQLiteDB()
                        q_sess = q_db.connect()
                        if not q_sess:
                            return
                        ok = False
                        awarded_val = 0.0
                        err_val = None
                        try:
                            ok, awarded_val, q_num_saved, err_val = _persist_single_question(
                                q_sess, qid_val, ev_override=ev_obj
                            )
                            q_num_val = q_num_saved or q_num_val
                        finally:
                            q_db.close()

                        if not is_valid_target_qid:
                            return

                        with stream_saved_lock:
                            if ok:
                                if qid_val not in stream_saved_qids:
                                    stream_saved_qids.add(qid_val)
                                    stream_failed_qids.discard(qid_val)
                            else:
                                if qid_val not in stream_saved_qids and qid_val not in stream_failed_qids:
                                    stream_failed_qids.add(qid_val)
                            stream_counts["completed"] = len(stream_saved_qids)
                            stream_counts["failed"] = len(stream_failed_qids)
                            comp_now = (
                                min(stream_counts["completed"], live_total_q_count)
                                if live_total_q_count
                                else stream_counts["completed"]
                            )
                            fail_now = stream_counts["failed"]

                        if on_progress:
                            try:
                                payload = {
                                    "user_id": str(user_id),
                                    "question_id": qid_val,
                                    "question_number": q_num_val,
                                    "status": "Evaluated" if ok else "Failed",
                                    "marks": round(awarded_val, 1) if ok else None,
                                    "completed_questions": comp_now,
                                    "failed_questions": fail_now,
                                    "total_questions": live_total_q_count,
                                }
                                if not ok and err_val:
                                    payload["error"] = err_val
                                on_progress("question_saved", payload)
                            except Exception as cb_err:
                                print(f"[upload_answer_sheet] progress callback warning: {cb_err}")

                    if cancel_check and cancel_check():
                        return {"status": False, "statusMessage": "Evaluation cancelled by user."}, 499

                    if not eval_sections and already_evaluated_qids:
                        ai_eval_result = {"status": True, "evaluations": [], "usage": {}}
                    else:
                        transcriptions_by_qnum = None
                        trans_res = vision_transcribe_answersheet(
                            client,
                            ai_page_inputs,
                            exam_question_numbers=eval_target_q_nums or all_exam_q_nums,
                            is_math=is_math_exam,
                            timeout=paper_eval_timeout,
                            institute_id=auth_inst_id,
                            feature_name="Answer Sheet Transcription",
                            endpoint="/test-evaluation/upload-answer-sheet",
                            exam_id=eff_exam_id,
                            schedule_id=eff_sched_id,
                            test_type="paper",
                            cancel_check=cancel_check,
                            student_id=user_id,
                            attempt_id=attempt_id,
                        )
                        if trans_res and trans_res.get("status"):
                            transcriptions_by_qnum = trans_res.get("transcriptions_by_qnum") or None
                            print(
                                f"[BLIND_TRANSCRIPTION_OUTPUT] Exam: {exam_id} | Student: {user_id} | transcribed_q_nums={sorted(list((transcriptions_by_qnum or {}).keys()))}",
                                flush=True,
                            )
                        elif trans_res and trans_res.get("credit_exhausted"):
                            ai_failure_msg = trans_res.get("error") or "Insufficient AI credits to continue transcription."
                            ai_failure_code = 403
                            ai_eval_result = {
                                "status": False,
                                "status_code": 403,
                                "credit_exhausted": True,
                                "error": ai_failure_msg,
                                "evaluations": [],
                            }
                            transcriptions_by_qnum = False

                        if transcriptions_by_qnum is not False:
                            has_p2_acc, p2_msg, p2_code, _ = AICreditManager.check_and_reserve(
                                institute_id=auth_inst_id,
                                user_id=user_id,
                                estimated_tokens=max(1000, len(ai_page_inputs) * TOKENS_PER_EVAL_PAGE),
                                feature_name="Paper Evaluation",
                                exam_id=eff_exam_id,
                                schedule_id=eff_sched_id,
                                enforce_reserve=True,
                            )
                            if not has_p2_acc:
                                ai_failure_msg = p2_msg or "Insufficient AI credits to continue evaluation."
                                ai_failure_code = p2_code or 403
                                ai_eval_result = {
                                    "status": False,
                                    "status_code": ai_failure_code,
                                    "credit_exhausted": True,
                                    "error": ai_failure_msg,
                                    "evaluations": [],
                                }
                            else:
                                ai_eval_result = vision_evaluate_answersheet(
                                    client, eval_rubric, ai_page_inputs,
                                    timeout=paper_eval_timeout,
                                    institute_id=auth_inst_id, feature_name="Paper Evaluation", endpoint="/test-evaluation/upload-answer-sheet",
                                    exam_id=eff_exam_id, schedule_id=eff_sched_id, test_type="paper",
                                    on_question_evaluated=_on_ai_question_done,
                                    cancel_check=cancel_check,
                                    transcriptions=transcriptions_by_qnum,
                                    student_id=user_id, attempt_id=attempt_id,
                                )
                    print(
                        f"[ANSWER_EVALUATION_OUTPUT] Exam: {exam_id} | Student: {user_id} | {json.dumps(ai_eval_result, ensure_ascii=False, default=str)}",
                        flush=True,
                    )
                    if not ai_eval_result or not ai_eval_result.get("status"):
                        raw_eval_err = (ai_eval_result or {}).get("error") or "AI evaluation failed."
                        eval_err = str(raw_eval_err.get("message") or raw_eval_err) if isinstance(raw_eval_err, dict) else str(raw_eval_err)
                        if (ai_eval_result or {}).get("credit_exhausted") or (ai_eval_result or {}).get("status_code") == 403 or any(term in eval_err.lower() for term in ("credit", "quota", "super admin", "ai access")):
                            ai_failure_code = 403
                        elif "timed out" in eval_err.lower():
                            ai_failure_code = 504
                        ai_failure_msg = eval_err
                        # Preserve any partial evaluations returned before credit exhaustion
                        for ev in (ai_eval_result or {}).get("evaluations", []):
                            if ev.get("question_id"):
                                qid = str(ev["question_id"])
                                evaluations_by_qid[qid] = ev
                    else:
                        for ev in ai_eval_result.get("evaluations", []):
                            if ev.get("question_id"):
                                qid = str(ev["question_id"])
                                evaluations_by_qid[qid] = ev
                                q_num_val = exam_q_num_by_qid.get(qid)
                                if ev.get("detected_on_pages"):
                                    detected_pages_by_qid[qid] = ev.get(
                                        "detected_on_pages"
                                    )
                                elif _ev_has_written_attempt(ev) and q_num_val and q_num_val in pages_by_qnum:
                                    detected_pages_by_qid[qid] = pages_by_qnum[
                                        q_num_val
                                    ]
                        ignored_qids_set, ignored_limit_by_qid = _apply_section_limits_after_eval(
                            rubric_sections, evaluations_by_qid
                        )
                        if ignored_qids_set:
                            with stream_saved_lock:
                                for iqid in ignored_qids_set:
                                    if iqid in stream_saved_qids:
                                        stream_saved_qids.discard(iqid)
                                stream_counts["completed"] = len(stream_saved_qids)
                        if eval_sections and not evaluations_by_qid:
                            ai_failure_msg = "AI evaluation returned no graded answers."
                            ai_failure_code = 502

                # --- Accurate Token Audit (Direct from OpenAI API usage) ---
                det_usage = detection_result.get("usage") if (detection_result and isinstance(detection_result, dict)) else None
                eval_usage = ai_eval_result.get("usage") if (ai_eval_result and isinstance(ai_eval_result, dict)) else None

                # 1. Detect missing API usage instead of silently assuming zero
                missing_calls = []
                if not det_usage:
                    missing_calls.append("Call 1 (Detection)")
                if not eval_usage:
                    missing_calls.append("Call 2 (Evaluation)")

                # 2. Extract API-reported metrics (using API's official total_tokens)
                step1_in = det_usage.get("prompt_tokens", 0) if det_usage else 0
                step1_out = det_usage.get("completion_tokens", 0) if det_usage else 0
                step1_total = det_usage.get("total_tokens", step1_in + step1_out) if det_usage else 0

                step2_in = eval_usage.get("prompt_tokens", 0) if eval_usage else 0
                step2_out = eval_usage.get("completion_tokens", 0) if eval_usage else 0
                step2_total = eval_usage.get("total_tokens", step2_in + step2_out) if eval_usage else 0

                total_input = step1_in + step2_in
                total_output = step1_out + step2_out
                # Use the API's official total_tokens sum
                total_billed = step1_total + step2_total

                print("\n" + "=" * 65, flush=True)
                print(f"[TOKEN AUDIT (API REPORTED)] Exam: {exam_id} | Student: {user_id}", flush=True)
                print("=" * 65, flush=True)

                if missing_calls:
                    print(f"   [WARNING] API usage missing for: {', '.join(missing_calls)}.", flush=True)
                    print(f"             Reported totals below are partial / incomplete.", flush=True)

                call1_str = f"Input = {step1_in:,} | Output = {step1_out:,} | Total = {step1_total:,}" if det_usage else "N/A (Missing from API response)"
                call2_str = f"Input = {step2_in:,} | Output = {step2_out:,} | Total = {step2_total:,}" if eval_usage else "N/A (Missing from API response)"
                print(f"   Call 1 (Detection)   : {call1_str}", flush=True)
                print(f"   Call 2 (Evaluation)  : {call2_str}", flush=True)
                print("-" * 65, flush=True)
                print(f"   Total Input Tokens   : {total_input:,} (Images + Prompts combined by API)", flush=True)
                print(f"   Total Output Tokens  : {total_output:,} (Generated JSON & Math)", flush=True)
                status_suffix = " (INCOMPLETE)" if missing_calls else ""
                print(f"   Total Billed Tokens  : {total_billed:,}{status_suffix}", flush=True)
                print("=" * 65 + "\n", flush=True)
            except Exception as eval_err:
                print(f"AI evaluation error in upload_answer_sheet: {eval_err}")
                ai_failure_msg = str(eval_err)
                ai_failure_code = 502

            # Re-open a fresh DB session after AI evaluation completes
            session = db.connect()
            if not session:
                return {
                    "status": False,
                    "statusMessage": "Database connection lost after AI evaluation. Please retry.",
                }, 500

            # Never delete already-evaluated answers when credits are exhausted;
            # preserve completed questions so evaluation can resume after recharge.
            if ai_failure_msg:
                partial_saved_count = 0
                try:
                    existing_ans_count = (
                        session.query(Answer)
                        .filter(func.cast(Answer.attempt_id, String) == str(attempt_id))
                        .count()
                    )
                    if ai_failure_code == 403 and (existing_ans_count > 0 or evaluations_by_qid):
                        # Persist any partial evaluations returned before pause that weren't streamed yet
                        for qid_str in evaluations_by_qid:
                            if qid_str not in stream_saved_qids:
                                _persist_single_question(session, qid_str)
                        saved_answers = (
                            session.query(Answer)
                            .filter(func.cast(Answer.attempt_id, String) == str(attempt_id))
                            .all()
                        )
                        partial_saved_count = len(saved_answers)
                        att_row = (
                            session.query(Exam_Attempt)
                            .filter(func.cast(Exam_Attempt.attempt_id, String) == str(attempt_id))
                            .first()
                        )
                        if att_row:
                            total_awarded = sum(
                                float(a.marks_awarded or 0.0)
                                for a in saved_answers
                                if not getattr(a, "is_ignored", 0)
                            )
                            att_row.score = total_awarded
                            total_possible = float(_calculate_paper_total_marks(session, target_exam_ids) or 0.0)
                            if total_possible > 0:
                                att_row.percentage = round((total_awarded / total_possible * 100), 2)
                            att_row.status = "in_progress"
                            session.add(att_row)
                            session.commit()
                    elif is_new_attempt and existing_ans_count == 0:
                        if created_page_ids:
                            session.query(AnswerSheetPage).filter(
                                func.cast(AnswerSheetPage.page_id, String).in_(created_page_ids)
                            ).delete(synchronize_session=False)
                        session.query(Exam_Attempt).filter(
                            func.cast(Exam_Attempt.attempt_id, String) == str(attempt_id)
                        ).delete(synchronize_session=False)
                        session.commit()
                    elif not replace_flag and created_page_ids and existing_ans_count == 0:
                        # In "Add More Pages" mode, remove only the newly appended pages on failure;
                        # preserve all previously uploaded pages, answers, marks, and attempt status.
                        session.query(AnswerSheetPage).filter(
                            func.cast(AnswerSheetPage.page_id, String).in_(created_page_ids)
                        ).delete(synchronize_session=False)
                        session.commit()
                except Exception as cleanup_err:
                    print(f"[upload_answer_sheet] Cleanup warning after AI failure: {cleanup_err}")
                    session.rollback()
                db.close()
                session = None
                user_msg = (
                    ai_failure_msg
                    if ai_failure_code == 403
                    else f"AI evaluation failed: {ai_failure_msg}. Please retry."
                )
                err_resp = {
                    "status": False,
                    "statusMessage": user_msg,
                    "error": ai_failure_msg,
                }
                if ai_failure_code == 403:
                    err_resp["code"] = "AI_CREDIT_EXHAUSTED"
                    err_resp["partial_saved"] = partial_saved_count
                return err_resp, ai_failure_code

            attempt = (
                session.query(Exam_Attempt)
                .filter(func.cast(Exam_Attempt.attempt_id, String) == str(attempt_id))
                .first()
            )
            if not attempt:
                db.close()
                session = None
                return {
                    "status": False,
                    "statusMessage": "Evaluation attempt record not found. Please retry.",
                }, 500

            # Persist any remaining questions not already saved during AI streaming
            completed_qids = set(stream_saved_qids)
            failed_qids = set(stream_failed_qids)
            total_q_count = len(seen_qids_rubric) or len(eval_target_qids_set)
            completed_q_count = (
                min(len(completed_qids), total_q_count)
                if total_q_count
                else len(completed_qids)
            )
            failed_q_count = len(failed_qids)

            for qid_str in seen_qids_rubric:
                if qid_str in stream_saved_qids or qid_str in already_evaluated_qids:
                    if qid_str in already_evaluated_qids and qid_str not in completed_qids:
                        completed_qids.add(qid_str)
                        failed_qids.discard(qid_str)
                        completed_q_count = (
                            min(len(completed_qids), total_q_count)
                            if total_q_count
                            else len(completed_qids)
                        )
                        failed_q_count = len(failed_qids)
                    continue
                ok, awarded, q_num, q_err = _persist_single_question(session, qid_str)
                if ok:
                    completed_qids.add(qid_str)
                    failed_qids.discard(qid_str)
                    completed_q_count = (
                        min(len(completed_qids), total_q_count)
                        if total_q_count
                        else len(completed_qids)
                    )
                    failed_q_count = len(failed_qids)
                    if on_progress:
                        try:
                            on_progress("question_saved", {
                                "user_id": str(user_id),
                                "question_id": str(qid_str),
                                "question_number": q_num,
                                "status": "Evaluated",
                                "marks": round(awarded, 1),
                                "completed_questions": completed_q_count,
                                "failed_questions": failed_q_count,
                                "total_questions": total_q_count
                            })
                        except Exception as cb_err:
                            print(f"[upload_answer_sheet] progress callback warning: {cb_err}")
                else:
                    if qid_str not in completed_qids:
                        failed_qids.add(qid_str)
                    failed_q_count = len(failed_qids)
                    print(f"[upload_answer_sheet] Error saving Question {q_num} (qid: {qid_str}): {q_err}")
                    if on_progress:
                        try:
                            on_progress("question_saved", {
                                "user_id": str(user_id),
                                "question_id": str(qid_str),
                                "question_number": q_num,
                                "status": "Failed",
                                "marks": None,
                                "completed_questions": completed_q_count,
                                "failed_questions": failed_q_count,
                                "total_questions": total_q_count,
                                "error": str(q_err)
                            })
                        except Exception as cb_err:
                            print(f"[upload_answer_sheet] progress callback warning: {cb_err}")

            # Calculate final attempt score and percentage strictly from counted Answer records in DB
            saved_answers = (
                session.query(Answer)
                .filter(func.cast(Answer.attempt_id, String) == str(attempt_id))
                .all()
            )
            total_awarded = sum(
                float(ans.marks_awarded or 0.0)
                for ans in saved_answers
                if not getattr(ans, "is_ignored", 0)
            )
            attempt.score = total_awarded
            total_possible = _calculate_paper_total_marks(session, target_exam_ids)
            total_possible = float(total_possible or 0.0)
            final_percentage = 0.0
            if total_possible > 0:
                final_percentage = round(
                    (total_awarded / total_possible * 100), 2
                )
                attempt.percentage = final_percentage
            attempt.status = "evaluated" if (failed_q_count == 0 and completed_q_count == total_q_count) else "in_progress"
            session.add(attempt)

            # Final commit for attempt score and status
            session.commit()

            from others.settings import get_ai_confidence_threshold, get_confidence_category_thresholds
            conf_threshold = get_ai_confidence_threshold(session)
            cat_thresholds = get_confidence_category_thresholds(session)
            ans_rows_for_check = (
                session.query(Answer)
                .filter(func.cast(Answer.attempt_id, String) == str(attempt_id))
                .all()
            )
            need_check_count = sum(
                1 for a in ans_rows_for_check if _answer_needs_check(a, cat_thresholds, conf_threshold)
            )
            display_status = "Need to Check" if need_check_count > 0 else "AI Evaluated"

            db.close()
            session = None

            marks_display = (
                f"{round(total_awarded, 1)} / {round(total_possible, 1)}"
                if total_possible > 0
                else f"{round(total_awarded, 1)}"
            )

            return {
                "status": True,
                "statusMessage": f"Successfully uploaded and rasterized {len(created_pages)} page(s).",
                "data": {
                    "attempt_id": attempt_id,
                    "pages": created_pages,
                    "total_pages": total_pages_count,
                    "marks": marks_display,
                    "score": total_awarded,
                    "total_marks": total_possible,
                    "percentage": final_percentage,
                    "display_status": display_status,
                },
            }, 200

        except Exception as e:
            if session:
                try:
                    session.rollback()
                except Exception:
                    pass
            db.close()
            session = None
            err_str = str(e)
            is_deadlock = (
                "deadlock" in err_str.lower() or "1205" in err_str or "40001" in err_str
            )
            if is_deadlock and attempt_retry < max_retries - 1:
                time.sleep(0.3 * (attempt_retry + 1))
                continue
            print(
                f"Error in upload_answer_sheet: {err_str} - line {sys.exc_info()[-1].tb_lineno}"
            )
            return {
                "statusMessage": f"Error uploading answer sheet: {err_str}",
                "status": False,
            }, 500

def upload_answer_sheet(request, current_user=None):
    """
    Accepts multipart/form-data upload with 'file'/'files' (PDF or JPG/PNG), 'exam_id', and 'user_id'.
    Delegates to process_single_student_answer_sheet for atomic evaluation.
    """
    exam_id = request.form.get("exam_id")
    schedule_id = request.form.get("schedule_id") or exam_id
    user_id = request.form.get("user_id")
    replace = request.form.get("replace", "true").lower() in ("true", "1")

    if not exam_id or not user_id:
        return {
            "statusMessage": "exam_id and user_id are required",
            "status": False,
        }, 400

    if "file" not in request.files and "files" not in request.files:
        return {"statusMessage": "No file uploaded in request", "status": False}, 400

    files = request.files.getlist("file") or request.files.getlist("files")
    if not files or len(files) == 0:
        return {"statusMessage": "No files found in upload", "status": False}, 400

    raw_items = [(f.filename, f.read()) for f in files if f.filename]
    page_specs_raw = request.form.get("page_specs")
    file_items = raw_items
    if page_specs_raw:
        try:
            import json
            import fitz
            page_specs = json.loads(page_specs_raw)
            if isinstance(page_specs, list) and page_specs:
                by_name = {fname: fbytes for fname, fbytes in raw_items}
                assembled_items = []
                for spec in page_specs:
                    if not isinstance(spec, dict):
                        continue
                    fname = spec.get("file_name") or ""
                    pnums = spec.get("page_numbers") or []
                    fbytes = by_name.get(fname)
                    if not fbytes:
                        continue
                    if fname.lower().endswith(".pdf") and pnums:
                        src_doc = fitz.open(stream=fbytes, filetype="pdf")
                        out_doc = fitz.open()
                        try:
                            for pn in pnums:
                                idx = int(pn) - 1
                                if 0 <= idx < len(src_doc):
                                    out_doc.insert_pdf(src_doc, from_page=idx, to_page=idx)
                            if len(out_doc) > 0:
                                assembled_items.append((fname, out_doc.tobytes()))
                        finally:
                            out_doc.close()
                            src_doc.close()
                    else:
                        assembled_items.append((fname, fbytes))
                if assembled_items:
                    file_items = assembled_items
        except Exception as spec_err:
            print(f"[start_single_answer_sheet_job] page_specs parse warning: {spec_err}")
    target_inst = (request.form.get("institute_id") or "").strip() or None
    return process_single_student_answer_sheet(
        exam_id=exam_id,
        user_id=user_id,
        file_items=file_items,
        replace=replace,
        current_user=current_user,
        schedule_id=schedule_id,
        institute_id=target_inst
    )


_single_eval_jobs = {}
_single_eval_lock = None


def _get_single_eval_lock():
    global _single_eval_lock
    if _single_eval_lock is None:
        import threading
        _single_eval_lock = threading.Lock()
    return _single_eval_lock


def start_single_answer_sheet_job(request, current_user=None):
    """Starts single-student PDF evaluation in a background thread and returns a job_id for SSE streaming."""
    import uuid
    import queue
    import threading
    import time

    exam_id = request.form.get("exam_id")
    schedule_id = request.form.get("schedule_id") or exam_id
    user_id = request.form.get("user_id")
    replace = request.form.get("replace", "true").lower() in ("true", "1")

    if not exam_id or not user_id:
        return {"statusMessage": "exam_id and user_id are required", "status": False}, 400

    if "file" not in request.files and "files" not in request.files:
        return {"statusMessage": "No file uploaded in request", "status": False}, 400

    files = request.files.getlist("file") or request.files.getlist("files")
    if not files or len(files) == 0:
        return {"statusMessage": "No files found in upload", "status": False}, 400

    raw_items = [(f.filename, f.read()) for f in files if f.filename]
    page_specs_raw = request.form.get("page_specs")
    file_items = raw_items
    if page_specs_raw:
        try:
            import json
            import fitz
            page_specs = json.loads(page_specs_raw)
            if isinstance(page_specs, list) and page_specs:
                by_name = {fname: fbytes for fname, fbytes in raw_items}
                assembled_items = []
                for spec in page_specs:
                    if not isinstance(spec, dict):
                        continue
                    fname = spec.get("file_name") or ""
                    pnums = spec.get("page_numbers") or []
                    fbytes = by_name.get(fname)
                    if not fbytes:
                        continue
                    if fname.lower().endswith(".pdf") and pnums:
                        src_doc = fitz.open(stream=fbytes, filetype="pdf")
                        out_doc = fitz.open()
                        try:
                            for pn in pnums:
                                idx = int(pn) - 1
                                if 0 <= idx < len(src_doc):
                                    out_doc.insert_pdf(src_doc, from_page=idx, to_page=idx)
                            if len(out_doc) > 0:
                                assembled_items.append((fname, out_doc.tobytes()))
                        finally:
                            out_doc.close()
                            src_doc.close()
                    else:
                        assembled_items.append((fname, fbytes))
                if assembled_items:
                    file_items = assembled_items
        except Exception as spec_err:
            print(f"[start_single_answer_sheet_job] page_specs parse warning: {spec_err}")
    target_inst = (request.form.get("institute_id") or "").strip() or None

    job_id = str(uuid.uuid4())
    job_state = {
        "history": [],
        "subscribers": [],
        "done": False,
        "created_at": time.time(),
    }

    lock = _get_single_eval_lock()
    with lock:
        # Prune finished jobs older than 15 minutes
        cutoff = time.time() - 900
        stale = [k for k, v in _single_eval_jobs.items() if v.get("done") and v.get("created_at", 0) < cutoff]
        for k in stale:
            _single_eval_jobs.pop(k, None)
        _single_eval_jobs[job_id] = job_state

    def _emit(event_name, payload):
        item = (event_name, payload)
        with lock:
            job_state["history"].append(item)
            for q in list(job_state["subscribers"]):
                q.put(item)

    def _worker():
        try:
            _emit("stage", {"stage": "uploading", "message": "Rasterizing PDF and preparing pages..."})
            res_data, status_code = process_single_student_answer_sheet(
                exam_id=exam_id,
                user_id=user_id,
                file_items=file_items,
                replace=replace,
                current_user=current_user,
                on_progress=_emit,
                schedule_id=schedule_id,
                institute_id=target_inst,
            )
            if status_code == 200 and res_data and res_data.get("status"):
                _emit("completed", res_data)
            else:
                _emit("eval_error", {
                    "status": False,
                    "statusMessage": (res_data or {}).get("statusMessage") or "AI evaluation failed.",
                    "status_code": status_code,
                })
        except Exception as exc:
            _emit("eval_error", {"status": False, "statusMessage": str(exc), "status_code": 500})
        finally:
            with lock:
                job_state["done"] = True
                for q in list(job_state["subscribers"]):
                    q.put(None)

    t = threading.Thread(target=_worker, daemon=True)
    t.start()

    return {"status": True, "job_id": job_id}, 202


def subscribe_single_eval_events(job_id):
    """Generator yielding SSE events for a single-student evaluation job."""
    import json
    import queue

    lock = _get_single_eval_lock()
    with lock:
        job_state = _single_eval_jobs.get(job_id)
        if not job_state:
            yield f"event: eval_error\ndata: {json.dumps({'status': False, 'statusMessage': 'Evaluation job not found'})}\n\n"
            return
        sub_q = queue.Queue()
        backlog = list(job_state["history"])
        already_done = job_state["done"]
        if not already_done:
            job_state["subscribers"].append(sub_q)

    try:
        for ev_name, payload in backlog:
            yield f"event: {ev_name}\ndata: {json.dumps(payload)}\n\n"

        if already_done:
            return

        while True:
            try:
                item = sub_q.get(timeout=15)
            except queue.Empty:
                yield ": keepalive\n\n"
                continue
            if item is None:
                break
            ev_name, payload = item
            yield f"event: {ev_name}\ndata: {json.dumps(payload)}\n\n"
    finally:
        with lock:
            if job_state and sub_q in job_state["subscribers"]:
                job_state["subscribers"].remove(sub_q)


def _build_paper_exam_rubric(session, target_exam_ids):
    """Build ordered rubric sections, seen question IDs, and option-letter lookup for a paper exam."""
    sec_rows = (
        session.query(ExamSection)
        .filter(ExamSection.exam_id.in_(target_exam_ids))
        .order_by(ExamSection.order_number.asc(), ExamSection.created_date.asc())
        .all()
    )
    rubric_sections = []
    seen_qids_rubric = set()
    opt_id_by_letter_by_qid = {}

    def _build_q_entry(q):
        seen_qids_rubric.add(str(q.question_id))
        options = _sort_options_deterministically(
            session.query(Option).filter(Option.question_id == q.question_id).all()
        )
        correct_opts = [
            opt for opt in options if str(opt.is_correct).lower() in ("1", "true")
        ]
        model_ans = (
            correct_opts[0].option_text
            if correct_opts
            else (options[0].option_text if options else "")
        )
        q_entry = {
            "question_id": str(q.question_id),
            "question_number": len(seen_qids_rubric),
            "question_text": q.question_text,
            "question_type": q.question_type,
            "max_marks": float(q.marks or 1.0),
            "model_answer": model_ans,
        }
        q_ms = _parse_marking_scheme(getattr(q, "marking_scheme", None))
        if q_ms:
            q_entry["marking_scheme"] = q_ms
        q_sq = _parse_sub_questions(getattr(q, "sub_questions", None))
        if q_sq:
            q_entry["sub_questions"] = q_sq
        if q.question_type in ("choose", "multi", "scq", "mcq") and options:
            formatted_options = []
            correct_letters = []
            correct_texts = []
            for idx, opt in enumerate(options):
                letter = chr(ord("a") + idx)
                opt_id_by_letter_by_qid.setdefault(str(q.question_id), {})[letter] = str(opt.options_id)
                opt_text = opt.option_text or ""
                formatted_options.append({"letter": letter, "text": opt_text})
                if str(getattr(opt, "is_correct", 0)).lower() in ("1", "true"):
                    correct_letters.append(letter)
                    correct_texts.append(opt_text)
            q_entry["options"] = formatted_options
            if correct_letters:
                q_entry["correct_option_letter"] = ", ".join(correct_letters)
            if correct_texts:
                q_entry["correct_option_text"] = ", ".join(correct_texts)
        return q_entry

    if sec_rows:
        for sec in sec_rows:
            sec_id_str = str(sec.section_id)
            sec_eqms = (
                session.query(ExamQuestionMapping, Question)
                .join(Question, Question.question_id == ExamQuestionMapping.question_id)
                .filter(
                    ExamQuestionMapping.exam_id.in_(target_exam_ids),
                    or_(
                        ExamQuestionMapping.section_id == sec_id_str,
                        ExamQuestionMapping.section_id == sec.section_id,
                        func.cast(ExamQuestionMapping.section_id, String) == sec_id_str,
                    ),
                )
                .order_by(ExamQuestionMapping.order_number.asc())
                .all()
            )
            sec_q_list = [
                _build_q_entry(q) for _, q in sec_eqms if str(q.question_id) not in seen_qids_rubric
            ]
            if sec_q_list:
                rubric_sections.append({
                    "section_name": sec.name or "Section",
                    "max_questions_to_answer": getattr(sec, "max_questions_to_answer", None),
                    "questions": sec_q_list,
                })

    rem_eqms = (
        session.query(ExamQuestionMapping, Question)
        .join(Question, Question.question_id == ExamQuestionMapping.question_id)
        .filter(ExamQuestionMapping.exam_id.in_(target_exam_ids))
        .order_by(ExamQuestionMapping.order_number.asc())
        .all()
    )
    rem_q_list = [
        _build_q_entry(q) for _, q in rem_eqms if str(q.question_id) not in seen_qids_rubric
    ]
    if rem_q_list:
        rubric_sections.append({"section_name": "General", "questions": rem_q_list})

    return rubric_sections, seen_qids_rubric, opt_id_by_letter_by_qid


def _persist_edited_question_answer(
    q_session,
    attempt_id,
    attempt_schedule_id,
    user_id,
    qid_str,
    ev,
    exam_q_num_by_qid,
    opt_id_by_letter_by_qid,
    ignored_qids_set,
    ignored_limit_by_qid,
    pages_by_qnum,
    preserved_kept_pages=None,
    preserved_kept_regions=None,
):
    """Persist a single newly evaluated question's Answer & ExamReviewComments during Edit/Add Paper."""
    import uuid
    from others.llm import calculate_weighted_ai_confidence

    q_num_local = exam_q_num_by_qid.get(qid_str) or 1
    try:
        q_session.query(ExamReviewComments).filter(
            func.cast(ExamReviewComments.attempt_id, String) == str(attempt_id),
            func.cast(ExamReviewComments.question_id, String) == str(qid_str),
        ).delete(synchronize_session=False)

        q_obj = (
            q_session.query(Question)
            .filter(func.cast(Question.question_id, String) == qid_str)
            .first()
        )
        q_marks = float(q_obj.marks or 1.0) if q_obj else 1.0
        q_type = str(getattr(q_obj, "question_type", "")).lower() if q_obj else ""
        is_objective = q_type not in ("descriptive", "paragraph")

        existing_ans = (
            q_session.query(Answer)
            .filter(
                func.cast(Answer.attempt_id, String) == str(attempt_id),
                func.cast(Answer.question_id, String) == qid_str,
            )
            .first()
        )

        has_attempt = _ev_has_written_attempt(ev)
        is_detected = has_attempt or (
            bool(ev)
            and bool(ev.get("detected_on_pages"))
            and str(ev.get("relevance_classification") or "").strip().lower() != "unattempted"
        )
        manual_review = 0
        is_ignored_flag = 1 if qid_str in ignored_qids_set else 0
        matched_opt_id = None
        conf = None
        conf_breakdown = None
        conf_valid = False
        if ev and isinstance(ev, dict):
            conf, conf_breakdown, conf_valid, _ = calculate_weighted_ai_confidence(
                ev.get("confidence_breakdown"), is_objective=is_objective
            )

        if is_ignored_flag:
            awarded = 0.0
            is_corr = 0
            is_val = 1
            limit_num = ignored_limit_by_qid.get(qid_str)
            fb = (
                f"Ignored: Exceeded section maximum attemptable questions limit ({limit_num})."
                if limit_num
                else "Ignored: Exceeded section maximum attemptable questions limit."
            )
            ev_pages = (ev.get("detected_on_pages") if ev else None) or []
            detected_pages = _merge_detected_pages(ev_pages if ev_pages else pages_by_qnum.get(q_num_local))
            student_snippet = (ev.get("student_answer_snippet") or "").strip() if ev else ""
        elif is_objective:
            student_snippet = ev.get("student_answer_snippet", "").strip() if ev else ""
            if is_detected and ev:
                ev_pages = ev.get("detected_on_pages") or []
                detected_pages = _merge_detected_pages(ev_pages if ev_pages else pages_by_qnum.get(q_num_local))
                awarded = min(max(0.0, float(ev.get("suggested_marks", 0.0) or 0.0)), q_marks)
                is_corr = int(ev.get("is_correct", 0))
                fb = ev.get("feedback", "")
                manual_review = 1 if int(ev.get("manual_review_required", 0) or 0) == 1 else 0
                is_val = 1
                selected_letter = str(ev.get("selected_option_letter") or "").strip().lower()
                matched_opt_id = opt_id_by_letter_by_qid.get(qid_str, {}).get(selected_letter)
            else:
                detected_pages = []
                awarded = 0.0
                is_corr = 0
                manual_review = 0
                is_val = 1
                fb = (ev.get("feedback") if ev and ev.get("feedback") else None) or "Question was not attempted or not found on the uploaded answer sheet."
        elif is_detected and ev:
            awarded = min(max(0.0, float(ev.get("suggested_marks", 0.0) or 0.0)), q_marks)
            fb = ev.get("feedback") or ""
            manual_review = 1 if int(ev.get("manual_review_required", 0) or 0) == 1 else 0
            is_corr = int(ev.get("is_correct", 1 if awarded >= q_marks and q_marks > 0 else 0))
            is_val = 1
            ev_pages = ev.get("detected_on_pages") or []
            detected_pages = _merge_detected_pages(ev_pages if ev_pages else pages_by_qnum.get(q_num_local))
            student_snippet = ev.get("student_answer_snippet", "") or ""
        else:
            awarded = min(max(0.0, float(ev.get("suggested_marks", 0.0) or 0.0)), q_marks) if ev else 0.0
            fb = (ev.get("feedback") if ev and ev.get("feedback") else None) or "Question was not attempted or not found on the uploaded answer sheet."
            is_corr = int(ev.get("is_correct", 0)) if ev else 0
            is_val = 1
            detected_pages = []
            manual_review = 1 if (ev and int(ev.get("manual_review_required", 0) or 0) == 1) else 0
            student_snippet = (ev.get("student_answer_snippet") if ev else "") or ""

        if preserved_kept_pages:
            detected_pages = _merge_detected_pages(preserved_kept_pages, detected_pages)

        if not is_ignored_flag and not conf_valid:
            conf = None
            conf_breakdown = None

        raw_regions = (ev.get("answer_regions") if ev else None) or []
        sanitized_regions = list(preserved_kept_regions or [])
        if isinstance(raw_regions, list):
            for reg in raw_regions:
                if (
                    isinstance(reg, dict)
                    and reg.get("page") is not None
                    and isinstance(reg.get("box_2d"), list)
                    and len(reg.get("box_2d")) == 4
                ):
                    try:
                        coords = [max(0, min(1000, int(round(float(c))))) for c in reg["box_2d"]]
                        sanitized_regions.append({"page": int(reg["page"]), "box_2d": coords})
                    except (TypeError, ValueError):
                        pass

        meta_payload = json.dumps({
            "detected_pages": detected_pages,
            "answer_regions": sanitized_regions,
            "student_answer": student_snippet,
            "page_continuation_mismatch": False,
            "answer_not_detected": False,
            "attention_reasons": list(ev.get("attention_reasons")) if (ev and isinstance(ev.get("attention_reasons"), list)) else [],
            "confidence_breakdown": conf_breakdown,
        })

        if existing_ans:
            existing_ans.marks_awarded = awarded
            existing_ans.ai_marks = awarded if is_val else None
            existing_ans.ai_confidence = conf
            existing_ans.feedback = fb
            existing_ans.is_validated = is_val
            existing_ans.is_correct = is_corr
            existing_ans.manual_review_required = manual_review
            existing_ans.is_ignored = is_ignored_flag
            existing_ans.written_answer = meta_payload
            if is_objective:
                existing_ans.selected_option_id = matched_opt_id
        else:
            q_session.add(Answer(
                answer_id=str(uuid.uuid4()),
                attempt_id=str(attempt_id),
                schedule_id=attempt_schedule_id,
                user_id=user_id,
                question_id=qid_str,
                written_answer=meta_payload,
                marks_awarded=awarded,
                ai_marks=awarded if is_val else None,
                ai_confidence=conf,
                manual_review_required=manual_review,
                is_ignored=is_ignored_flag,
                feedback=fb,
                is_validated=is_val,
                is_correct=is_corr,
                selected_option_id=matched_opt_id if is_objective else None,
            ))

        if ev and not is_objective:
            for cat in ["missing", "incomplete", "incorrect"]:
                raw_cat_val = ev.get(cat)
                items = []
                default_lbl = "Correct" if cat == "incorrect" else ("Needed" if cat == "missing" else "Complete")
                if isinstance(raw_cat_val, str):
                    if raw_cat_val.strip().lower() not in ("none", "null", "n/a", ""):
                        for pt in raw_cat_val.split("|"):
                            pt = pt.strip()
                            if not pt or pt.lower() in ("none", "null", "n/a"):
                                continue
                            parts = re.split(rf"\b{default_lbl}\s*:\s*", pt, flags=re.IGNORECASE)
                            left_side = parts[0].strip() if len(parts) > 0 else pt
                            stmt_text = parts[1].strip() if len(parts) > 1 else ""
                            if ":" in left_side:
                                sub = left_side.split(":", 1)
                                top_text, iss_text = sub[0].strip().strip("() \t\n\r"), sub[1].strip()
                            else:
                                top_text, iss_text = "", left_side
                            items.append({"topic": top_text, "issue": iss_text, "label": default_lbl, "statement": stmt_text})
                elif isinstance(raw_cat_val, dict):
                    items = [raw_cat_val]
                elif isinstance(raw_cat_val, list):
                    items = raw_cat_val

                for item in items:
                    if not isinstance(item, dict):
                        continue
                    top = str(item.get("topic") or "").strip().strip("() \t\n\r")
                    iss = str(item.get("issue") or "").strip()
                    lbl = str(item.get("label") or default_lbl).strip()
                    stmt = str(item.get("statement") or "").strip()
                    if not iss and not stmt and not top:
                        continue
                    comment_text = (
                        f"({top}): {iss} {lbl}: {stmt}"
                        if top and iss and stmt
                        else (f"{top}: {iss}" if top and not stmt else (f"{iss} {lbl}: {stmt}" if stmt and iss else (iss or stmt or top)))
                    )[:255]
                    raw_r = item.get("regions")
                    regions_json = json.dumps(raw_r) if isinstance(raw_r, list) and raw_r else None
                    q_session.add(ExamReviewComments(
                        comment_id=str(uuid.uuid4()),
                        attempt_id=str(attempt_id),
                        question_id=qid_str,
                        topic=top,
                        issue=iss,
                        label=lbl,
                        statement=stmt,
                        comment_text=comment_text,
                        category=cat,
                        regions=regions_json,
                        reviewer_id=None,
                    ))

        q_session.commit()
        return True, awarded, q_num_local, None
    except Exception as q_err:
        q_session.rollback()
        return False, 0.0, q_num_local, str(q_err)


def process_edit_student_paper(
    exam_id,
    user_id,
    page_layout,
    deleted_page_ids,
    uploaded_files_by_key,
    current_user=None,
    on_progress=None,
    schedule_id=None,
    institute_id=None,
):
    """
    Applies per-student page reordering, individual page deletion, and new page
    additions (PDF pages / images / camera captures) strictly for one student.
    Only newly added pages are sent for AI evaluation; existing unchanged pages
    and unrelated evaluations are preserved, while deleted/reordered pages are
    synchronized in AnswerSheetPage and Answer.written_answer.
    """
    import uuid
    import fitz

    if not exam_id or not user_id:
        return {"status": False, "statusMessage": "exam_id and user_id are required"}, 400

    if not gcs_storage.is_gcs_active():
        return {"status": False, "statusMessage": "Google Cloud Storage is not configured or inactive."}, 500

    page_layout = page_layout if isinstance(page_layout, list) else []
    deleted_page_ids_set = {str(pid) for pid in (deleted_page_ids or []) if pid}
    new_layout_entries = [item for item in page_layout if isinstance(item, dict) and item.get("kind") == "new"]

    from others.ai_credits import AICreditManager, TOKENS_PER_EVAL_PAGE
    target_inst = institute_id
    if not target_inst:
        target_inst = AICreditManager.resolve_institute_id(
            request_obj=None,
            explicit_inst_id=institute_id,
            exam_id=schedule_id or exam_id,
            user_id=user_id,
        )
    if not target_inst and current_user:
        target_inst = getattr(current_user, "institute_id", None)
        if not target_inst and isinstance(current_user, dict):
            target_inst = current_user.get("institute_id")

    if new_layout_entries:
        has_acc, c_msg, c_code, _ = AICreditManager.check_and_reserve(
            institute_id=target_inst,
            user_id=user_id,
            estimated_tokens=max(1, len(new_layout_entries)) * TOKENS_PER_EVAL_PAGE,
            feature_name="Single Paper Evaluation",
            enforce_reserve=True,
        )
        if not has_acc:
            return {
                "status": False,
                "code": "AI_CREDIT_EXHAUSTED",
                "statusMessage": c_msg or "Insufficient AI credits to evaluate newly added pages.",
            }, c_code

    # Pre-rasterize only the newly added pages referenced in page_layout
    pdf_docs_cache = {}
    new_page_bytes_by_idx = {}
    try:
        for l_idx, item in enumerate(page_layout):
            if not isinstance(item, dict) or item.get("kind") != "new":
                continue
            fkey = str(item.get("file_key") or "")
            src_page = int(item.get("source_page") or 1)
            raw_info = uploaded_files_by_key.get(fkey)
            if not raw_info:
                continue
            fname, fbytes = raw_info
            if fname.lower().endswith(".pdf"):
                doc = pdf_docs_cache.get(fkey)
                if doc is None:
                    doc = fitz.open(stream=fbytes, filetype="pdf")
                    pdf_docs_cache[fkey] = doc
                if 1 <= src_page <= len(doc):
                    pix = doc[src_page - 1].get_pixmap(dpi=200)
                    new_page_bytes_by_idx[l_idx] = pix.tobytes("jpeg")
            else:
                new_page_bytes_by_idx[l_idx] = fbytes
    finally:
        for d in pdf_docs_cache.values():
            try:
                d.close()
            except Exception:
                pass

    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"status": False, "statusMessage": "Error connecting to database"}, 500

    try:
        from db.models import PaperSchedule, PaperScheduleMapping, MarksHistory

        target_sched_id = str(schedule_id).strip() if schedule_id else None
        ps = session.query(PaperSchedule).filter(PaperSchedule.schedule_id == target_sched_id).first() if target_sched_id else None
        if not ps and exam_id:
            ps = session.query(PaperSchedule).filter(PaperSchedule.schedule_id == str(exam_id)).first()
            if ps:
                target_sched_id = str(ps.schedule_id)
        exam_obj = (
            session.query(Exam).filter(Exam.exam_id == ps.exam_id).first()
            if ps
            else session.query(Exam).filter(Exam.exam_id == str(exam_id)).first()
        )
        if not target_sched_id and exam_obj and getattr(exam_obj, "test_mode", None) == "paper":
            mapping_ps = (
                session.query(PaperSchedule)
                .join(PaperScheduleMapping, PaperScheduleMapping.schedule_id == PaperSchedule.schedule_id)
                .filter(PaperScheduleMapping.user_id == str(user_id), PaperSchedule.exam_id == str(exam_obj.exam_id))
                .order_by(PaperSchedule.start_time.desc(), PaperSchedule.created_date.desc())
                .first()
            )
            target_sched_id = str(mapping_ps.schedule_id) if mapping_ps else str(exam_id)
        elif not target_sched_id:
            target_sched_id = str(exam_id)

        is_math_exam = _is_math_subject(
            getattr(exam_obj, "subject_name", None),
            getattr(exam_obj, "title", None),
        )
        target_exam_ids = list({str(exam_id), str(exam_obj.exam_id)}) if exam_obj else [str(exam_id)]

        attempt = (
            session.query(Exam_Attempt)
            .filter(Exam_Attempt.user_id == str(user_id), Exam_Attempt.schedule_id == target_sched_id)
            .first()
        )
        if not attempt and exam_obj:
            attempt = (
                session.query(Exam_Attempt)
                .filter(Exam_Attempt.user_id == str(user_id), Exam_Attempt.schedule_id == str(exam_obj.exam_id))
                .first()
            )
        if not attempt and len(page_layout) == 0:
            db.close()
            return {"status": True, "statusMessage": "No pages to update.", "data": {"total_pages": 0, "removed_all": True}}, 200

        if not attempt:
            attempt = Exam_Attempt(
                attempt_id=str(uuid.uuid4()),
                user_id=str(user_id),
                schedule_id=target_sched_id,
                status="in_progress",
                started_date=datetime.utcnow(),
            )
            session.add(attempt)
            session.commit()

        attempt_id = str(attempt.attempt_id)
        attempt_schedule_id = str(attempt.schedule_id)
        gcs_folder_prefix = f"student_answers/test_evaluation/{user_id}/test_id_{exam_id}"

        # Remove stale archived answersheet.pdf so edited/deleted pages are authoritative
        for cid in {str(exam_id), str(target_sched_id), str(getattr(exam_obj, "exam_id", "") or "")}:
            if cid:
                try:
                    gcs_storage.delete_media(f"student_answers/test_evaluation/{user_id}/test_id_{cid}/answersheet.pdf")
                except Exception:
                    pass

        existing_pages = (
            session.query(AnswerSheetPage)
            .filter(func.cast(AnswerSheetPage.attempt_id, String) == attempt_id)
            .order_by(AnswerSheetPage.page_number.asc())
            .all()
        )
        existing_by_id = {str(p.page_id): p for p in existing_pages}

        # Delete removed pages from GCS and DB
        deleted_old_page_nums = set()
        for pid in deleted_page_ids_set:
            p_obj = existing_by_id.get(pid)
            if p_obj:
                deleted_old_page_nums.add(int(p_obj.page_number))
                if p_obj.image_path and not p_obj.image_path.startswith("http"):
                    try:
                        gcs_storage.delete_media(p_obj.image_path)
                    except Exception:
                        pass
                session.delete(p_obj)
        session.flush()

        # If all pages were deleted, clean attempt answers/reviews and exit
        if len(page_layout) == 0:
            ans_ids = [
                str(r[0]) for r in session.query(Answer.answer_id).filter(
                    func.cast(Answer.attempt_id, String) == attempt_id
                ).all()
            ]
            if ans_ids:
                session.query(MarksHistory).filter(MarksHistory.answer_id.in_(ans_ids)).delete(synchronize_session=False)
            session.query(ExamReviewComments).filter(func.cast(ExamReviewComments.attempt_id, String) == attempt_id).delete(synchronize_session=False)
            session.query(Answer).filter(func.cast(Answer.attempt_id, String) == attempt_id).delete(synchronize_session=False)
            session.query(AnswerSheetPage).filter(func.cast(AnswerSheetPage.attempt_id, String) == attempt_id).delete(synchronize_session=False)
            session.delete(attempt)
            session.commit()
            db.close()
            return {
                "status": True,
                "statusMessage": "All pages removed from student paper.",
                "data": {"total_pages": 0, "removed_all": True, "marks": "Not marked", "display_status": "Not Evaluated"},
            }, 200

        # Apply final page order 1..N and upload new pages with unique paths
        old_to_new_page_map = {}
        new_eval_pages = []
        created_page_ids = []
        final_page_count = 0

        for l_idx, item in enumerate(page_layout):
            if not isinstance(item, dict):
                continue
            kind = item.get("kind")
            if kind == "existing":
                pid = str(item.get("page_id") or "")
                p_obj = existing_by_id.get(pid)
                if not p_obj or pid in deleted_page_ids_set:
                    continue
                final_page_count += 1
                old_to_new_page_map[int(p_obj.page_number)] = final_page_count
                p_obj.page_number = final_page_count
                session.add(p_obj)
            elif kind == "new":
                img_bytes = new_page_bytes_by_idx.get(l_idx)
                if not img_bytes:
                    continue
                final_page_count += 1
                page_fname = f"page_{final_page_count}_{uuid.uuid4().hex[:8]}.jpg"
                gcs_obj_path = f"{gcs_folder_prefix}/{page_fname}"
                gcs_storage.upload_media(
                    file_bytes=img_bytes,
                    filename=page_fname,
                    exact_object_path=gcs_obj_path,
                    expected_type="image",
                )
                page_obj = AnswerSheetPage(
                    page_id=str(uuid.uuid4()),
                    attempt_id=attempt_id,
                    page_number=final_page_count,
                    image_path=gcs_obj_path,
                    created_date=datetime.utcnow(),
                )
                session.add(page_obj)
                created_page_ids.append(str(page_obj.page_id))
                signed_url = gcs_storage.generate_signed_url(gcs_obj_path, expiration_minutes=60)
                new_eval_pages.append({
                    "page_id": str(page_obj.page_id),
                    "page_number": final_page_count,
                    "url": signed_url,
                })

        session.commit()

        # Build rubric and synchronize existing Answer rows for reordered/deleted pages
        rubric_sections, seen_qids_rubric, opt_id_by_letter_by_qid = _build_paper_exam_rubric(session, target_exam_ids)
        exam_q_num_by_qid = {}
        all_exam_q_nums = []
        for sec in rubric_sections:
            for q in sec.get("questions", []):
                qn = int(q.get("question_number", 0))
                if qn > 0:
                    all_exam_q_nums.append(qn)
                    exam_q_num_by_qid[str(q.get("question_id"))] = qn

        existing_answers = (
            session.query(Answer)
            .filter(func.cast(Answer.attempt_id, String) == attempt_id)
            .all()
        )
        ans_ids = [str(a.answer_id) for a in existing_answers]
        manual_edited_qids = set()
        if ans_ids:
            mh_qids = (
                session.query(Answer.question_id)
                .filter(Answer.answer_id.in_(ans_ids))
                .join(MarksHistory, MarksHistory.answer_id == Answer.answer_id)
                .all()
            )
            manual_edited_qids.update(str(r[0]) for r in mh_qids if r[0])
        for a in existing_answers:
            if getattr(a, "edit_reason", None):
                manual_edited_qids.add(str(a.question_id))

        questions_losing_all_pages = set()
        unattempted_qids = set(seen_qids_rubric)
        kept_pages_by_qid = {}
        kept_regions_by_qid = {}

        for ans in existing_answers:
            qid_str = str(ans.question_id)
            unattempted_qids.discard(qid_str)
            raw_written = ans.written_answer or ""
            meta = {}
            if isinstance(raw_written, str) and raw_written.strip().startswith("{"):
                try:
                    meta = json.loads(raw_written)
                except Exception:
                    meta = {"student_answer": raw_written}
            elif raw_written:
                meta = {"student_answer": raw_written}

            orig_detected = []
            for dp in (meta.get("detected_pages") or []):
                try:
                    orig_detected.append(int(dp))
                except (TypeError, ValueError):
                    pass

            kept_detected = []
            for old_p in orig_detected:
                if old_p in old_to_new_page_map and old_p not in deleted_old_page_nums:
                    mapped_p = old_to_new_page_map[old_p]
                    if mapped_p not in kept_detected:
                        kept_detected.append(mapped_p)

            remapped_regions = []
            for reg in (meta.get("answer_regions") or []):
                if isinstance(reg, dict) and reg.get("page") is not None:
                    try:
                        old_rp = int(reg["page"])
                        if old_rp in old_to_new_page_map and old_rp not in deleted_old_page_nums:
                            r_copy = dict(reg)
                            r_copy["page"] = old_to_new_page_map[old_rp]
                            remapped_regions.append(r_copy)
                    except (TypeError, ValueError):
                        pass

            meta["detected_pages"] = kept_detected
            meta["answer_regions"] = remapped_regions

            if not orig_detected:
                unattempted_qids.add(qid_str)
            elif len(kept_detected) == 0:
                questions_losing_all_pages.add(qid_str)
                manual_edited_qids.discard(qid_str)
                session.query(MarksHistory).filter(MarksHistory.answer_id == ans.answer_id).delete(synchronize_session=False)
                session.query(ExamReviewComments).filter(
                    func.cast(ExamReviewComments.attempt_id, String) == attempt_id,
                    func.cast(ExamReviewComments.question_id, String) == qid_str,
                ).delete(synchronize_session=False)
                session.delete(ans)
                continue
            else:
                kept_pages_by_qid[qid_str] = kept_detected
                kept_regions_by_qid[qid_str] = remapped_regions

            # Update review comment regions only for kept questions (never dirty rows about to be bulk-deleted)
            rc_rows = (
                session.query(ExamReviewComments)
                .filter(
                    func.cast(ExamReviewComments.attempt_id, String) == attempt_id,
                    func.cast(ExamReviewComments.question_id, String) == qid_str,
                )
                .all()
            )
            for rc in rc_rows:
                if rc.regions:
                    try:
                        r_list = json.loads(rc.regions)
                        if isinstance(r_list, list):
                            new_r_list = []
                            for r_item in r_list:
                                if isinstance(r_item, dict) and r_item.get("page") is not None:
                                    old_rp = int(r_item["page"])
                                    if old_rp in old_to_new_page_map and old_rp not in deleted_old_page_nums:
                                        rc_copy = dict(r_item)
                                        rc_copy["page"] = old_to_new_page_map[old_rp]
                                        new_r_list.append(rc_copy)
                                else:
                                    new_r_list.append(r_item)
                            rc.regions = json.dumps(new_r_list)
                            session.add(rc)
                    except Exception:
                        pass

            ans.written_answer = json.dumps(meta)
            session.add(ans)

        session.commit()

        # If no new pages were added, recalculate attempt totals & status and finish immediately
        if not new_eval_pages:
            saved_answers = session.query(Answer).filter(func.cast(Answer.attempt_id, String) == attempt_id).all()
            total_awarded = sum(float(a.marks_awarded or 0.0) for a in saved_answers if not getattr(a, "is_ignored", 0))
            total_possible = float(_calculate_paper_total_marks(session, target_exam_ids) or 0.0)
            final_percentage = round((total_awarded / total_possible * 100), 2) if total_possible > 0 else 0.0
            attempt.score = total_awarded
            attempt.percentage = final_percentage
            attempt.status = "evaluated"
            session.add(attempt)
            session.commit()

            from others.settings import get_ai_confidence_threshold, get_confidence_category_thresholds
            conf_threshold = get_ai_confidence_threshold(session)
            cat_thresholds = get_confidence_category_thresholds(session)
            if manual_edited_qids:
                display_status = "Manual Reviewed"
            elif any(_answer_needs_check(a, cat_thresholds, conf_threshold) for a in saved_answers):
                display_status = "Need to Check"
            else:
                display_status = "AI Evaluated"

            eval_payload = None
            if exam_obj:
                try:
                    eval_payload = _build_student_evaluation_details_payload(
                        session=session,
                        exam=exam_obj,
                        exam_id=str(exam_id),
                        user_id=user_id,
                        attempt=attempt,
                    )
                except Exception:
                    eval_payload = None

            db.close()
            marks_display = f"{round(total_awarded, 1)} / {round(total_possible, 1)}" if total_possible > 0 else f"{round(total_awarded, 1)}"
            return {
                "status": True,
                "statusMessage": "Updated student answer sheet pages.",
                "data": {
                    "attempt_id": attempt_id,
                    "total_pages": final_page_count,
                    "marks": marks_display,
                    "score": total_awarded,
                    "total_marks": total_possible,
                    "percentage": final_percentage,
                    "display_status": display_status,
                    "evaluation_details": eval_payload,
                },
            }, 200

        # New pages were added: evaluate ONLY newly added pages
        auth_inst_id = str(
            target_inst or getattr(ps, "institute_id", "") or getattr(exam_obj, "institute_id", "")
        ).strip() or None
        if not auth_inst_id:
            auth_inst_id = AICreditManager.resolve_institute_id(
                request_obj=None,
                explicit_inst_id=None,
                exam_id=str(exam_obj.exam_id) if exam_obj else str(exam_id),
                schedule_id=target_sched_id,
                user_id=user_id,
            )
        eff_exam_id = str(exam_obj.exam_id) if exam_obj else str(exam_id)
        eff_sched_id = str(ps.schedule_id) if ps else str(target_sched_id or schedule_id or exam_id)
        exam_subject_name = str(getattr(exam_obj, "subject_name", "") or getattr(exam_obj, "title", "") or "")

        db.close()
        session = None

        import httpx
        from others.llm import (
            vision_detect_question_anchors,
            vision_transcribe_answersheet,
            vision_evaluate_answersheet,
            openai_client,
        )

        client = openai_client()
        paper_eval_timeout = httpx.Timeout(connect=30.0, read=600.0, write=60.0, pool=30.0)

        # Phase 1: Detect which questions are written on the newly added pages ONLY
        on_edit_page_det = _build_detection_progress_callback(on_progress, user_id, len(new_eval_pages))
        detection_result = vision_detect_question_anchors(
            client,
            new_eval_pages,
            exam_question_numbers=all_exam_q_nums,
            timeout=paper_eval_timeout,
            institute_id=auth_inst_id,
            feature_name="Question Anchor Detection",
            endpoint="/test-evaluation/edit-student-paper-async",
            exam_id=eff_exam_id,
            schedule_id=eff_sched_id,
            test_type="paper",
            rubric_sections=rubric_sections,
            student_id=user_id,
            attempt_id=attempt_id,
            on_page_detected=on_edit_page_det,
        )

        pages_by_qnum = {}
        detected_q_nums_on_new = set()
        if detection_result and detection_result.get("status"):
            for p in detection_result.get("pages", []):
                p_num = p.get("page_number", 1)
                for q_entry in (p.get("questions") or p.get("detected_questions") or []):
                    q_num = q_entry.get("question_number")
                    if q_num is not None:
                        try:
                            qn_int = int(q_num)
                            pages_by_qnum.setdefault(qn_int, []).append(p_num)
                            detected_q_nums_on_new.add(qn_int)
                        except (ValueError, TypeError):
                            pass
            for qn in detection_result.get("all_detected_question_numbers", []):
                try:
                    detected_q_nums_on_new.add(int(qn))
                except (ValueError, TypeError):
                    pass

        # Target ONLY questions detected on new pages (or fallback to unattempted/deleted-page questions if none detected),
        # never touching unchanged evaluated questions or manual teacher edits.
        eval_sections = []
        target_qids_to_evaluate = set()
        for sec in rubric_sections:
            sec_qs = []
            for q in sec.get("questions", []):
                qid_str = str(q.get("question_id"))
                qn = int(q.get("question_number") or 0)
                if qid_str in manual_edited_qids:
                    continue
                if detected_q_nums_on_new:
                    include = qn in detected_q_nums_on_new
                else:
                    include = (qid_str in unattempted_qids) or (qid_str in questions_losing_all_pages)
                if include:
                    sec_qs.append(q)
                    target_qids_to_evaluate.add(qid_str)
            if sec_qs:
                eval_sections.append({"section_name": sec.get("section_name", "Section"), "questions": sec_qs})

        eval_target_q_nums = [
            int(q.get("question_number"))
            for sec in eval_sections
            for q in sec.get("questions", [])
            if q.get("question_number") is not None
        ]
        if on_progress:
            try:
                on_progress("questions_detected", {
                    "user_id": str(user_id),
                    "total_questions": len(eval_target_q_nums) or 1,
                    "question_numbers": eval_target_q_nums or [1],
                    "detected_questions": sorted(detected_q_nums_on_new),
                })
            except Exception:
                pass

        evaluations_by_qid = {}
        stream_saved_qids = set()
        stream_failed_qids = set()
        stream_saved_lock = threading.Lock()
        stream_counts = {"completed": 0, "failed": 0}
        eval_total_count = max(1, len(eval_target_q_nums))

        if eval_sections:
            eval_rubric = {
                "exam_id": eff_exam_id,
                "schedule_id": eff_sched_id,
                "subject_name": exam_subject_name,
                "is_math": is_math_exam,
                "sections": eval_sections,
            }

            transcriptions_by_qnum = None
            trans_res = vision_transcribe_answersheet(
                client,
                new_eval_pages,
                exam_question_numbers=eval_target_q_nums or all_exam_q_nums,
                is_math=is_math_exam,
                timeout=paper_eval_timeout,
                institute_id=auth_inst_id,
                feature_name="Answer Sheet Transcription",
                endpoint="/test-evaluation/edit-student-paper-async",
                exam_id=eff_exam_id,
                schedule_id=eff_sched_id,
                test_type="paper",
                student_id=user_id,
                attempt_id=attempt_id,
            )
            if trans_res and trans_res.get("status"):
                transcriptions_by_qnum = trans_res.get("transcriptions_by_qnum") or None

            def _on_edit_q_done(ev_obj):
                if not isinstance(ev_obj, dict):
                    return
                qid_val = str(ev_obj.get("question_id") or "").strip()
                q_num_val = ev_obj.get("question_number") or exam_q_num_by_qid.get(qid_val)
                if not qid_val or qid_val not in target_qids_to_evaluate:
                    return
                # Only persist questions that actually appear on the newly added page(s)
                if not (_ev_has_written_attempt(ev_obj) or (ev_obj.get("detected_on_pages") and str(ev_obj.get("relevance_classification") or "").strip().lower() != "unattempted")):
                    return
                q_db = SQLiteDB()
                q_sess = q_db.connect()
                if not q_sess:
                    return
                try:
                    ok, awarded_val, q_num_saved, err_val = _persist_edited_question_answer(
                        q_sess,
                        attempt_id,
                        attempt_schedule_id,
                        user_id,
                        qid_val,
                        ev_obj,
                        exam_q_num_by_qid,
                        opt_id_by_letter_by_qid,
                        set(),
                        {},
                        pages_by_qnum,
                        preserved_kept_pages=kept_pages_by_qid.get(qid_val),
                        preserved_kept_regions=kept_regions_by_qid.get(qid_val),
                    )
                finally:
                    q_db.close()
                with stream_saved_lock:
                    if ok:
                        if qid_val not in stream_saved_qids:
                            stream_saved_qids.add(qid_val)
                            stream_failed_qids.discard(qid_val)
                    else:
                        if qid_val not in stream_saved_qids and qid_val not in stream_failed_qids:
                            stream_failed_qids.add(qid_val)
                    stream_counts["completed"] = len(stream_saved_qids)
                    stream_counts["failed"] = len(stream_failed_qids)
                    comp_now = min(stream_counts["completed"], eval_total_count)
                    fail_now = stream_counts["failed"]
                if on_progress:
                    try:
                        on_progress("question_saved", {
                            "user_id": str(user_id),
                            "question_id": qid_val,
                            "question_number": q_num_saved or q_num_val,
                            "status": "Evaluated" if ok else "Failed",
                            "marks": round(awarded_val, 1) if ok else None,
                            "completed_questions": comp_now,
                            "failed_questions": fail_now,
                            "total_questions": eval_total_count,
                        })
                    except Exception:
                        pass

            ai_eval_result = vision_evaluate_answersheet(
                client,
                eval_rubric,
                new_eval_pages,
                timeout=paper_eval_timeout,
                institute_id=auth_inst_id,
                feature_name="Paper Evaluation",
                endpoint="/test-evaluation/edit-student-paper-async",
                exam_id=eff_exam_id,
                schedule_id=eff_sched_id,
                test_type="paper",
                on_question_evaluated=_on_edit_q_done,
                transcriptions=transcriptions_by_qnum,
                student_id=user_id,
                attempt_id=attempt_id,
            )
            if not ai_eval_result or not ai_eval_result.get("status"):
                raw_err = (ai_eval_result or {}).get("error") or "AI evaluation failed for new pages."
                err_msg = str(raw_err.get("message") or raw_err) if isinstance(raw_err, dict) else str(raw_err)
                status_code = 403 if (ai_eval_result or {}).get("credit_exhausted") else 502
                return {"status": False, "statusMessage": err_msg}, status_code

            for ev in ai_eval_result.get("evaluations", []):
                if ev.get("question_id"):
                    evaluations_by_qid[str(ev["question_id"])] = ev

        session = db.connect()
        if not session:
            return {"status": False, "statusMessage": "Database connection lost after evaluation."}, 500

        for qid_str in target_qids_to_evaluate:
            if qid_str in stream_saved_qids:
                continue
            ev = evaluations_by_qid.get(qid_str)
            if ev is not None and (
                _ev_has_written_attempt(ev)
                or (ev.get("detected_on_pages") and str(ev.get("relevance_classification") or "").strip().lower() != "unattempted")
            ):
                _persist_edited_question_answer(
                    session,
                    attempt_id,
                    attempt_schedule_id,
                    user_id,
                    qid_str,
                    ev,
                    exam_q_num_by_qid,
                    opt_id_by_letter_by_qid,
                    set(),
                    {},
                    pages_by_qnum,
                    preserved_kept_pages=kept_pages_by_qid.get(qid_str),
                    preserved_kept_regions=kept_regions_by_qid.get(qid_str),
                )

        saved_answers = session.query(Answer).filter(func.cast(Answer.attempt_id, String) == attempt_id).all()
        total_awarded = sum(float(a.marks_awarded or 0.0) for a in saved_answers if not getattr(a, "is_ignored", 0))
        total_possible = float(_calculate_paper_total_marks(session, target_exam_ids) or 0.0)
        final_percentage = round((total_awarded / total_possible * 100), 2) if total_possible > 0 else 0.0
        attempt = session.query(Exam_Attempt).filter(func.cast(Exam_Attempt.attempt_id, String) == attempt_id).first()
        if attempt:
            attempt.score = total_awarded
            attempt.percentage = final_percentage
            attempt.status = "evaluated"
            session.add(attempt)
            session.commit()

        from others.settings import get_ai_confidence_threshold, get_confidence_category_thresholds
        conf_threshold = get_ai_confidence_threshold(session)
        cat_thresholds = get_confidence_category_thresholds(session)
        if manual_edited_qids:
            display_status = "Manual Reviewed"
        elif any(_answer_needs_check(a, cat_thresholds, conf_threshold) for a in saved_answers):
            display_status = "Need to Check"
        else:
            display_status = "AI Evaluated"

        eval_payload = None
        if exam_obj:
            try:
                eval_payload = _build_student_evaluation_details_payload(
                    session=session,
                    exam=exam_obj,
                    exam_id=str(exam_id),
                    user_id=user_id,
                    attempt=attempt,
                )
            except Exception:
                eval_payload = None

        db.close()
        session = None
        marks_display = f"{round(total_awarded, 1)} / {round(total_possible, 1)}" if total_possible > 0 else f"{round(total_awarded, 1)}"

        return {
            "status": True,
            "statusMessage": f"Updated paper ({final_page_count} page(s)) and evaluated {len(new_eval_pages)} new page(s).",
            "data": {
                "attempt_id": attempt_id,
                "total_pages": final_page_count,
                "new_pages_evaluated": len(new_eval_pages),
                "marks": marks_display,
                "score": total_awarded,
                "total_marks": total_possible,
                "percentage": final_percentage,
                "display_status": display_status,
                "evaluation_details": eval_payload,
            },
        }, 200

    except Exception as exc:
        if session:
            try:
                session.rollback()
            except Exception:
                pass
        db.close()
        return {"status": False, "statusMessage": f"Error updating student paper: {str(exc)}"}, 500


def start_edit_student_paper_job(request, current_user=None):
    """Starts per-student paper edit/reorder/delete/add-page evaluation in background with SSE progress."""
    import uuid
    import threading
    import time

    exam_id = request.form.get("exam_id")
    schedule_id = request.form.get("schedule_id") or exam_id
    user_id = request.form.get("user_id")
    if not exam_id or not user_id:
        return {"status": False, "statusMessage": "exam_id and user_id are required"}, 400

    try:
        page_layout = json.loads(request.form.get("page_layout") or "[]")
    except Exception:
        page_layout = []
    try:
        deleted_page_ids = json.loads(request.form.get("deleted_page_ids") or "[]")
    except Exception:
        deleted_page_ids = []

    uploaded_files_by_key = {}
    for key in request.files:
        for f in request.files.getlist(key):
            if f:
                uploaded_files_by_key[key] = (f.filename or f"{key}.jpg", f.read())

    target_inst = (request.form.get("institute_id") or "").strip() or None
    job_id = str(uuid.uuid4())
    job_state = {"history": [], "subscribers": [], "done": False, "created_at": time.time()}

    lock = _get_single_eval_lock()
    with lock:
        cutoff = time.time() - 900
        for k in [k for k, v in _single_eval_jobs.items() if v.get("done") and v.get("created_at", 0) < cutoff]:
            _single_eval_jobs.pop(k, None)
        _single_eval_jobs[job_id] = job_state

    def _emit(event_name, payload):
        item = (event_name, payload)
        with lock:
            job_state["history"].append(item)
            for q in list(job_state["subscribers"]):
                q.put(item)

    def _worker():
        try:
            _emit("stage", {"stage": "saving", "message": "Updating paper pages and evaluating new additions..."})
            res_data, status_code = process_edit_student_paper(
                exam_id=exam_id,
                user_id=user_id,
                page_layout=page_layout,
                deleted_page_ids=deleted_page_ids,
                uploaded_files_by_key=uploaded_files_by_key,
                current_user=current_user,
                on_progress=_emit,
                schedule_id=schedule_id,
                institute_id=target_inst,
            )
            if status_code == 200 and res_data and res_data.get("status"):
                _emit("completed", res_data)
            else:
                _emit("eval_error", {
                    "status": False,
                    "statusMessage": (res_data or {}).get("statusMessage") or "Failed to update student paper.",
                    "status_code": status_code,
                })
        except Exception as exc:
            _emit("eval_error", {"status": False, "statusMessage": str(exc), "status_code": 500})
        finally:
            with lock:
                job_state["done"] = True
                for q in list(job_state["subscribers"]):
                    q.put(None)

    threading.Thread(target=_worker, daemon=True).start()
    return {"status": True, "job_id": job_id}, 202


def _extract_pdf_header_crop(page, dpi=280):
    """Render a zoomed JPEG crop of the top 30% header region of a PDF page."""
    import fitz
    header_rect = fitz.Rect(0, 0, page.rect.width, page.rect.height * 0.30)
    header_pix = page.get_pixmap(dpi=dpi, clip=header_rect)
    return header_pix.tobytes("jpeg")


def _match_roster_by_roll(roll_no, students_roster):
    """Return the unique matching student dict from students_roster by roll_no, or None."""
    norm_roll = str(roll_no or "").strip().lower()
    if not norm_roll or not students_roster:
        return None
    hits = [
        st for st in students_roster
        if str(st.get("roll_no") or "").strip().lower() == norm_roll
    ]
    return hits[0] if len(hits) == 1 else None


def identify_student_from_answer_sheet(request, current_user=None):
    """
    Identifies a student from an uploaded answer sheet (PDF or image).
    Inspects multiple pages sequentially (Page 1, Page 2, Page 3, ...)
    until the student's handwritten or printed name/roll_no is recognized.
    """
    import os
    import sys
    import json
    import base64
    from others.llm import openai_client

    if "file" not in request.files and "files" not in request.files:
        return {
            "statusMessage": "No file provided for identification",
            "status": False,
        }, 400

    uploaded_file = request.files.get("file") or request.files.get("files")
    if not uploaded_file or not uploaded_file.filename:
        return {"statusMessage": "Invalid file uploaded", "status": False}, 400

    exam_id = request.form.get("exam_id")
    students_json = request.form.get("students")
    students_roster = []

    # Resolve target institute for credit verification
    target_inst_id = (request.form.get("institute_id") or "").strip()
    if not target_inst_id and exam_id:
        try:
            from others.ai_credits import AICreditManager
            target_inst_id = AICreditManager.resolve_institute_id(
                request_obj=request,
                explicit_inst_id=None,
                user_id=getattr(current_user, "user_id", None) if current_user else None,
                exam_id=exam_id
            )
        except Exception:
            pass
    if not target_inst_id:
        target_inst_id = getattr(current_user, "institute_id", None) if current_user else None

    # Pre-flight AI Credit check: block paper inspection if quota is exhausted
    if target_inst_id:
        try:
            from others.ai_credits import AICreditManager
            has_access, err_msg, status_code, remaining = AICreditManager.check_and_reserve(
                institute_id=target_inst_id,
                user_id=getattr(current_user, "user_id", None) if current_user else None,
                estimated_tokens=500,
                feature_name="Paper Evaluation",
                request_obj=request,
                exam_id=exam_id
            )
            if not has_access:
                return {
                    "status": False,
                    "statusMessage": err_msg or "AI Credit Quota Exhausted. 0 credits remaining. Please recharge your AI credits.",
                    "credit_error": True,
                    "error_code": "AI_CREDIT_EXHAUSTED",
                    "available_credits": remaining or 0
                }, 402
        except Exception as _chk_err:
            print(f"[identify_student] Credit check error: {_chk_err}", flush=True)

    if students_json:
        try:
            students_roster = json.loads(students_json)
        except Exception:
            students_roster = []

    # If no roster passed, query database using exam_id if available
    if not students_roster and exam_id:
        db = SQLiteDB()
        session = db.connect()
        if session:
            try:
                assigned_users = (
                    session.query(User)
                    .filter(
                        User.user_id.in_(
                            session.query(QuestionPaperUserAssignment.user_id).filter(
                                QuestionPaperUserAssignment.exam_id == exam_id
                            )
                        )
                    )
                    .all()
                )
                students_roster = [
                    {
                        "user_id": str(u.user_id),
                        "name": u.full_name or u.user_name or "",
                        "roll_no": getattr(u, "roll_no", "") or u.user_name or "",
                    }
                    for u in assigned_users
                ]
            except Exception as e:
                print(f"Error fetching roster for identification: {e}")
            finally:
                session.close()

    filename = uploaded_file.filename.lower()
    file_bytes = uploaded_file.read()

    if not file_bytes:
        return {"statusMessage": "Uploaded file is empty", "status": False}, 400

    # Extract pages as images
    page_images = []  # list of (page_num, bytes, text_content)
    if filename.endswith(".pdf"):
        try:
            import fitz

            doc = fitz.open(stream=file_bytes, filetype="pdf")
            for p_idx in range(len(doc)):
                page = doc[p_idx]
                page_text = page.get_text() or ""
                pix = page.get_pixmap(dpi=200)
                img_bytes = pix.tobytes("jpeg")
                header_bytes = _extract_pdf_header_crop(page, dpi=280)
                page_images.append((p_idx + 1, img_bytes, page_text, header_bytes))
            doc.close()
        except Exception as fitz_err:
            print(f"PyMuPDF error reading PDF pages for identification: {fitz_err}")
    else:
        page_images.append((1, file_bytes, "", None))

    if not page_images:
        return {
            "status": True,
            "matched": False,
            "statusMessage": "No readable pages found in file",
        }, 200

    # Step 1: Check text layer first if any (instant match)
    if students_roster:
        for page_num, _, page_text, _ in page_images:
            if page_text and len(page_text.strip()) > 3:
                norm_text = page_text.lower()
                for st in students_roster:
                    st_name = (st.get("name") or "").lower().strip()
                    st_roll = (st.get("roll_no") or "").lower().strip()
                    if (st_name and len(st_name) >= 3 and st_name in norm_text) or (
                        st_roll and len(st_roll) >= 3 and st_roll in norm_text
                    ):
                        return {
                            "status": True,
                            "matched": True,
                            "matched_by": f"Identified on Page {page_num} (Text)",
                            "page_number": page_num,
                            "student_name": st.get("name"),
                            "user_id": st.get("user_id"),
                            "roll_no": st.get("roll_no"),
                            "confidence": 98,
                        }, 200

    # Step 2: Use OpenAI Vision to visually inspect each page sequentially
    client = openai_client()
    if client.api_key:
        roster_summary = [
            {
                "user_id": str(s.get("user_id")),
                "name": s.get("name"),
                "roll_no": s.get("roll_no"),
            }
            for s in students_roster
        ]

        system_prompt = (
            "You are an expert AI exam evaluation assistant specializing in recognizing student identity from physical handwritten or printed answer sheets.\n"
            "Examine the provided answer sheet page image (and zoomed header crop, if provided) and determine if any student Name, Roll Number, Exam Number, Registration Number, or Student ID is written or printed anywhere on this page (such as in the header, title box, top-left/top-right corners, or signature blocks). Ignore teacher red-ink bundle notes (e.g., '6211 - 6223', 'No of scripts', 'Abs') and do NOT confuse 'Additional Sheet Number' (e.g., 01, 02) with the student's Roll/Exam Number. If the name is partially cut off at the edge, still match by the Roll/Exam Number if clearly readable.\n\n"
            f"Candidate Students Roster:\n{json.dumps(roster_summary, ensure_ascii=False)}\n\n"
            "Instructions:\n"
            "1. Match the handwriting or text against the Candidate Students Roster.\n"
            "2. If you identify a student from the roster, return a JSON object:\n"
            '   {"matched": true, "student_name": "<Full Name>", "roll_no": "<Roll No>", "user_id": "<user_id>", "confidence": 90, "detected_text": "<text found>"}\n'
            "3. If this page has no student identity details or does not match the roster, return:\n"
            '   {"matched": false, "detected_text": ""}\n'
            "4. Return ONLY the raw JSON object without markdown code blocks."
        )

        for page_num, img_bytes, _, header_bytes in page_images:
            try:
                base64_img = base64.b64encode(img_bytes).decode("utf-8")
                data_uri = f"data:image/jpeg;base64,{base64_img}"

                user_content = [
                    {
                        "type": "text",
                        "text": f"Inspect Page {page_num} of this answer sheet for student name, Exam Number, or Roll Number matching the roster.",
                    },
                    {"type": "image_url", "image_url": {"url": data_uri, "detail": "high"}},
                ]
                if header_bytes:
                    header_b64 = base64.b64encode(header_bytes).decode("utf-8")
                    user_content.append({
                        "type": "image_url",
                        "image_url": {"url": f"data:image/jpeg;base64,{header_b64}", "detail": "high"},
                    })

                target_inst_id = (
                    request.form.get("institute_id")
                    or (getattr(current_user, "institute_id", None) if current_user else None)
                )
                target_exam_id = request.form.get("exam_id") or request.form.get("schedule_id")
                target_sched_id = request.form.get("schedule_id") or request.form.get("exam_id")
                response = client.chat_completion(
                    system_message=system_prompt,
                    InputData=user_content,
                    aimodel=1,
                    max_tokens=300,
                    temperature=0.1,
                    institute_id=target_inst_id,
                    feature_name="Student Identification",
                    endpoint="/test-evaluation/identify-student",
                    exam_id=target_exam_id,
                    schedule_id=target_sched_id,
                    test_type="paper",
                    page_numbers=[page_num],
                )

                if response.status_code == 200:
                    resp_data = response.json()
                    choices = resp_data.get("choices", [])
                    if choices:
                        raw_content = (
                            choices[0].get("message", {}).get("content", "").strip()
                        )
                        if raw_content.startswith("```"):
                            lines = raw_content.splitlines()
                            if lines[0].startswith("```"):
                                lines = lines[1:]
                            if lines and lines[-1].startswith("```"):
                                lines = lines[:-1]
                            raw_content = "\n".join(lines).strip()

                        parsed = json.loads(raw_content)
                        if not parsed.get("matched"):
                            matched_st = _match_roster_by_roll(parsed.get("roll_no"), students_roster)
                            if matched_st:
                                parsed["matched"] = True
                                parsed["user_id"] = matched_st.get("user_id")
                                parsed["student_name"] = matched_st.get("name")
                                parsed["roll_no"] = matched_st.get("roll_no")
                        if parsed.get("matched"):
                            det_roll = parsed.get("roll_no") or ""
                            det_name = parsed.get("student_name") or ""
                            matched_label = f"Identified on Page {page_num}"
                            if det_roll:
                                matched_label += f" (Roll No: {det_roll})"
                            elif det_name:
                                matched_label += f" ({det_name})"

                            return {
                                "status": True,
                                "matched": True,
                                "matched_by": matched_label,
                                "page_number": page_num,
                                "student_name": parsed.get("student_name"),
                                "user_id": parsed.get("user_id"),
                                "roll_no": parsed.get("roll_no"),
                                "confidence": parsed.get("confidence", 90),
                                "detected_text": parsed.get("detected_text", ""),
                            }, 200
                else:
                    resp_code = getattr(response, "code", "")
                    resp_txt = str(getattr(response, "text", "") or getattr(response, "message", "") or "").lower()
                    if response.status_code in (402, 403) or resp_code == "AI_CREDIT_EXHAUSTED" or "credit" in resp_txt:
                        return {
                            "status": False,
                            "statusMessage": getattr(response, "message", None) or "AI Credit Quota Exhausted. 0 credits remaining. Please recharge your AI credits.",
                            "credit_error": True,
                            "error_code": "AI_CREDIT_EXHAUSTED",
                            "available_credits": 0
                        }, 402
            except Exception as page_vision_err:
                print(f"Vision inspection error on page {page_num}: {page_vision_err}")
                continue

    return {
        "status": True,
        "matched": False,
        "statusMessage": "No student identity recognized on any page of this document.",
    }, 200


def remove_answer_sheet(request, current_user=None):
    """
    Removes uploaded answer sheet, pages from GCS and database,
    and resets the exam attempt for a student.
    Accepts JSON or form data: exam_id, user_id.
    Optimized with bounded concurrency GCS deletion, timing metrics, and non-blocking failure tracking.
    """
    t_start = time.perf_counter()
    req_data = request.get_json(silent=True) or {}
    exam_id = req_data.get("exam_id") or request.form.get("exam_id")
    user_id = req_data.get("user_id") or request.form.get("user_id")

    if not exam_id or not user_id:
        return {"statusMessage": "exam_id and user_id are required", "status": False}, 400

    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"statusMessage": "Error connecting to database", "status": False}, 500

    ensure_exam_columns(session)

    try:
        from db.models import ExamReviewCommentsHistory, MarksHistory, PaperSchedule, ExamSchedule

        # Institute-level access check if current_user provided and not superadmin
        if current_user and getattr(current_user, "user_role", None) not in ("super_admin", "superadmin", "super-admin"):
            curr_inst = str(getattr(current_user, "institute_id", "") or "").strip()
            if curr_inst:
                exam = session.query(Exam).filter(Exam.exam_id == str(exam_id)).first()
                if not exam:
                    ps = session.query(PaperSchedule).filter(PaperSchedule.schedule_id == str(exam_id)).first()
                    if ps:
                        exam = session.query(Exam).filter(Exam.exam_id == ps.exam_id).first()
                if exam and str(getattr(exam, "institute_id", "") or "").strip() and str(exam.institute_id).strip() != curr_inst:
                    return {"statusMessage": "Unauthorized access to exam in different institute", "status": False}, 403

        # Collect all candidate schedule_id and master exam_id values across PaperSchedules and ExamSchedules
        sched_id_candidates = {str(exam_id)}

        # 1. Resolve PaperSchedule (Paper Exam tests)
        ps_matches = session.query(PaperSchedule).filter(
            or_(
                func.cast(PaperSchedule.schedule_id, String) == str(exam_id),
                func.cast(PaperSchedule.exam_id, String) == str(exam_id),
            )
        ).all()
        for ps_item in ps_matches:
            if ps_item.schedule_id:
                sched_id_candidates.add(str(ps_item.schedule_id))
            if ps_item.exam_id:
                sched_id_candidates.add(str(ps_item.exam_id))

        # 2. Resolve ExamSchedule (Online Exam tests)
        es_matches = session.query(ExamSchedule).filter(
            or_(
                func.cast(ExamSchedule.schedule_id, String) == str(exam_id),
                func.cast(ExamSchedule.exam_id, String) == str(exam_id),
            )
        ).all()
        for es_item in es_matches:
            if es_item.schedule_id:
                sched_id_candidates.add(str(es_item.schedule_id))
            if es_item.exam_id:
                sched_id_candidates.add(str(es_item.exam_id))

        candidate_list = [c for c in sched_id_candidates if c]

        # Find all attempts for this student and exam using all resolved candidate IDs
        all_attempt_rows = (
            session.query(Exam_Attempt.attempt_id)
            .filter(
                func.cast(Exam_Attempt.user_id, String) == str(user_id),
                func.cast(Exam_Attempt.schedule_id, String).in_(candidate_list),
            )
            .all()
        )
        all_att_ids = [str(r[0]) for r in all_attempt_rows if r[0]]

        gcs_duration_ms = 0
        failed_cleanups = []

        paths_to_delete = []
        static_dir = None

        if all_att_ids:
            # 1. Collect all GCS target paths to delete (pages + answersheet.pdf)
            old_pages = (
                session.query(AnswerSheetPage)
                .filter(func.cast(AnswerSheetPage.attempt_id, String).in_(all_att_ids))
                .all()
            )
            for old_p in old_pages:
                if old_p.image_path and not old_p.image_path.startswith("http"):
                    paths_to_delete.append(old_p.image_path)

            for cid in candidate_list:
                paths_to_delete.append(f"student_answers/test_evaluation/{user_id}/test_id_{cid}/answersheet.pdf")

            # Static directory for local fallback files
            static_dir = os.path.join(
                os.path.dirname(os.path.dirname(__file__)),
                "static",
                "uploads",
                "answer_sheets",
                str(exam_id),
                str(user_id),
            )

        # 2. Database Cleanup immediately (strict foreign key deletion order)
        db_start = time.perf_counter()
        if all_att_ids:
            # First collect answer IDs to cleanly cascade MarksHistory before Answers deletion
            ans_id_rows = (
                session.query(Answer.answer_id)
                .filter(func.cast(Answer.attempt_id, String).in_(all_att_ids))
                .all()
            )
            all_ans_ids = [str(r[0]) for r in ans_id_rows if r[0]]
            if all_ans_ids:
                try:
                    session.query(MarksHistory).filter(
                        func.cast(MarksHistory.answer_id, String).in_(all_ans_ids)
                    ).delete(synchronize_session=False)
                except Exception as e:
                    print(f"[remove_answer_sheet] DB delete MarksHistory notice: {e}")

            try:
                session.query(ExamReviewCommentsHistory).filter(
                    func.cast(ExamReviewCommentsHistory.attempt_id, String).in_(all_att_ids)
                ).delete(synchronize_session=False)
            except Exception as e:
                print(f"[remove_answer_sheet] DB delete ExamReviewCommentsHistory notice: {e}")

            try:
                session.query(ExamReviewComments).filter(
                    func.cast(ExamReviewComments.attempt_id, String).in_(all_att_ids)
                ).delete(synchronize_session=False)
            except Exception as e:
                print(f"[remove_answer_sheet] DB delete ExamReviewComments notice: {e}")

            try:
                session.query(Answer).filter(
                    func.cast(Answer.attempt_id, String).in_(all_att_ids)
                ).delete(synchronize_session=False)
            except Exception as e:
                print(f"[remove_answer_sheet] DB delete Answer notice: {e}")

            try:
                session.query(AnswerSheetPage).filter(
                    func.cast(AnswerSheetPage.attempt_id, String).in_(all_att_ids)
                ).delete(synchronize_session=False)
            except Exception as e:
                print(f"[remove_answer_sheet] DB delete AnswerSheetPage notice: {e}")

            try:
                session.query(Exam_Attempt).filter(
                    func.cast(Exam_Attempt.attempt_id, String).in_(all_att_ids)
                ).delete(synchronize_session=False)
            except Exception as e:
                print(f"[remove_answer_sheet] DB delete Exam_Attempt notice: {e}")

        session.commit()
        db_duration_ms = int((time.perf_counter() - db_start) * 1000)
        total_duration_ms = int((time.perf_counter() - t_start) * 1000)

        # 3. Offload GCS media batch deletion & local folder removal to background thread
        if paths_to_delete or static_dir:
            import threading

            def _async_cloud_cleanup(paths, sdir, u_id, e_id):
                try:
                    if paths:
                        res = gcs_storage.delete_media_batch(paths, max_workers=6)
                        failed = res.get("failed", [])
                        if failed:
                            print(f"[remove_answer_sheet:async] Warning: {len(failed)} GCS objects failed: {failed}")
                except Exception as ex:
                    print(f"[remove_answer_sheet:async] GCS deletion exception for user={u_id}: {ex}")

                try:
                    if sdir and os.path.exists(sdir):
                        import shutil
                        shutil.rmtree(sdir, ignore_errors=True)
                except Exception as rmtree_err:
                    print(f"[remove_answer_sheet:async] Local rmtree error: {rmtree_err}")

            threading.Thread(
                target=_async_cloud_cleanup,
                args=(paths_to_delete, static_dir, str(user_id), str(exam_id)),
                daemon=True,
            ).start()

        print(
            f"[remove_answer_sheet] Fast DB cleanup committed for user={user_id}, exam={exam_id}: "
            f"DB={db_duration_ms}ms, Total={total_duration_ms}ms (GCS offloaded to background)"
        )

        response_payload = {
            "status": True,
            "statusMessage": "Answer sheet and evaluation removed successfully.",
            "timings": {
                "db_ms": db_duration_ms,
                "total_ms": total_duration_ms,
            },
        }

        return response_payload, 200
    except Exception as e:
        session.rollback()
        return {
            "status": False,
            "statusMessage": f"Failed to remove answer sheet: {str(e)}",
        }, 500
    finally:
        session.close()



import threading

_SPLIT_JOBS = {}
_SPLIT_JOB_SEGMENT_BYTES = {}  # batch_id -> {seg_idx: pdf_bytes} (used only when GCS is inactive)
_SPLIT_JOB_SOURCE_BYTES = {}   # batch_id -> original PDF bytes (used only when GCS is inactive)
_SPLIT_JOBS_LOCK = threading.Lock()


def get_split_multi_student_status(batch_id):
    with _SPLIT_JOBS_LOCK:
        job = _SPLIT_JOBS.get(str(batch_id))
        if not job:
            return {"status": False, "statusMessage": "Split job not found"}, 404
        return dict(job), 200


def cancel_split_multi_student_job(batch_id):
    with _SPLIT_JOBS_LOCK:
        job = _SPLIT_JOBS.get(str(batch_id))
        if job:
            job["cancelled"] = True
            if job.get("job_status") == "scanning":
                job["job_status"] = "cancelled"
                job["statusMessage"] = "Scanning cancelled"
        _SPLIT_JOB_SEGMENT_BYTES.pop(str(batch_id), None)
        _SPLIT_JOB_SOURCE_BYTES.pop(str(batch_id), None)
    return {"status": True, "statusMessage": "Scanning cancelled"}, 200


def _normalize_name_tokens(name_str):
    """Extract lowercase alphanumeric tokens from a student name."""
    return [t for t in re.findall(r"[a-z0-9]+", (name_str or "").lower()) if t]


def _is_partial_name_match(page_name, active_name, active_is_ambiguous=False):
    """
    Checks whether a partial/shortened name on a continuation page matches
    the currently active student's full name (e.g. 'Arun', 'Kumar', 'Arun K.').
    """
    p_tokens = _normalize_name_tokens(page_name)
    a_tokens = _normalize_name_tokens(active_name)
    if not p_tokens or not a_tokens:
        return False

    # Avoid matching tiny 1-2 character noise unless accompanied by another valid token
    has_substantial_token = any(len(t) >= 3 for t in p_tokens)
    if not has_substantial_token and not (len(p_tokens) >= 2 and any(len(t) >= 2 for t in p_tokens)):
        return False

    # If the page is ambiguous across multiple roster students on a new sheet start, do not guess
    if active_is_ambiguous:
        return False

    matched_indices = set()
    for pt in p_tokens:
        found = False
        for idx, at in enumerate(a_tokens):
            if idx in matched_indices:
                continue
            # Exact token match or initial match (e.g., 'k' matches 'kumar')
            if pt == at or (len(pt) == 1 and at.startswith(pt)) or (len(pt) >= 3 and at.startswith(pt)):
                matched_indices.add(idx)
                found = True
                break
        if not found:
            return False

    return len(matched_indices) > 0


def _matches_active_student(insp, active_student, students_roster=None):
    """
    Determines whether an inspected page belongs to the currently active student.
    Priority:
      1. Conflicting roll number -> NEVER same student (Rule 5).
      2. Same roll number -> ALWAYS same student (Rule 1).
      3. Same user_id (when no roll conflict) -> same student.
      4. Same full name with missing roll number -> same student (Rule 2).
      5. Partial name with missing roll number -> same student if safe (Rule 3).
    """
    if not active_student:
        return False

    d_uid = str(insp.get("user_id") or "").strip()
    d_roll = str(insp.get("roll_no") or "").strip().lower()
    d_name = str(insp.get("student_name") or "").strip()

    a_uid = str(active_student.get("user_id") or "").strip()
    a_roll = str(active_student.get("roll_no") or "").strip().lower()
    a_name = str(active_student.get("student_name") or "").strip()

    # Rule 5: Different roll number = Different student (highest priority guard)
    if d_roll and a_roll and d_roll != a_roll:
        return False

    # Rule 1: Same roll number = Same student (even if name is missing or partial)
    if d_roll and a_roll and d_roll == a_roll:
        return True

    # Same matched user_id with no roll conflict
    if d_uid and a_uid and d_uid == a_uid:
        return True

    # Rule 2 & Rule 3: Missing roll number on this page -> compare name against active student
    if not d_roll and d_name and a_name:
        norm_d = " ".join(_normalize_name_tokens(d_name))
        norm_a = " ".join(_normalize_name_tokens(a_name))
        if norm_d and norm_d == norm_a:
            return True

        # Check if partial name is ambiguous across multiple roster students when page looks like a new start
        is_ambiguous_new_start = False
        if insp.get("is_start") and students_roster:
            matching_roster_count = sum(
                1 for st in students_roster
                if _is_partial_name_match(d_name, st.get("name") or "", active_is_ambiguous=False)
            )
            if matching_roster_count > 1:
                is_ambiguous_new_start = True

        if _is_partial_name_match(d_name, a_name, active_is_ambiguous=is_ambiguous_new_start):
            return True

    return False


def _group_multi_student_pages(total_pages, inspections_by_pnum, students_roster, any_credit_exhausted=False):
    """
    Groups pages sequentially into per-student segments without a rigid page-count cap.
    Preserves continuation pages (roll-only, name-only, partial-name, or blank/no-ID)
    under the currently active student until a different student or conflicting ID is seen.
    """
    student_page_groups = {}
    ordered_group_keys = []
    active_student = None
    active_key = None
    unmatched_counter = 0
    current_unmatched_key = None

    def _start_or_append_unmatched(p_idx, insp):
        nonlocal current_unmatched_key, unmatched_counter
        if not current_unmatched_key:
            unmatched_counter += 1
            current_unmatched_key = f"unmatched_block_{unmatched_counter}"
            student_page_groups[current_unmatched_key] = {
                "user_id": None,
                "student_name": "",
                "roll_no": insp.get("roll_no") or "",
                "is_matched": False,
                "confidence": 0,
                "matched_by": "Unmatched – AI credits exhausted" if any_credit_exhausted else "Unmatched",
                "pages": [p_idx],
                "_is_unmatched_block": True,
            }
            ordered_group_keys.append(current_unmatched_key)
        else:
            student_page_groups[current_unmatched_key]["pages"].append(p_idx)

    for p_idx in range(total_pages):
        pnum = p_idx + 1
        insp = inspections_by_pnum.get(pnum, {})
        uid = insp.get("user_id")
        roll = str(insp.get("roll_no") or "").strip()
        name = str(insp.get("student_name") or "").strip()
        is_m = bool(insp.get("matched"))

        # 1. Check if this page belongs to the currently active student (Rules 1, 2, 3, 5)
        if active_student and _matches_active_student(insp, active_student, students_roster):
            student_page_groups[active_key]["pages"].append(p_idx)
            current_unmatched_key = None
            continue

        # 2. Check if this page clearly identifies a different registered student
        st_key = str(uid) if uid else (roll.lower() if roll else None)
        if is_m and (st_key or name):
            if not st_key:
                st_key = name.lower()
            current_unmatched_key = None
            active_key = st_key
            if st_key not in student_page_groups:
                student_page_groups[st_key] = {
                    "user_id": uid,
                    "student_name": name or f"Student (Roll {roll})",
                    "roll_no": roll,
                    "is_matched": True,
                    "confidence": insp.get("confidence", 90),
                    "matched_by": insp.get("matched_by", f"Detected on Page {pnum}"),
                    "pages": [p_idx],
                }
                ordered_group_keys.append(st_key)
            else:
                student_page_groups[st_key]["pages"].append(p_idx)
            active_student = student_page_groups[st_key]
            continue

        # 3. Rule 4: Page has NO name and NO roll number -> continuation of active student
        has_any_id = bool(uid or roll or name)
        if not has_any_id:
            if active_student and active_key:
                student_page_groups[active_key]["pages"].append(p_idx)
                current_unmatched_key = None
            else:
                _start_or_append_unmatched(p_idx, insp)
            continue

        # 4. Page has conflicting/unrecognized roll number or ambiguous duplicate name on a new sheet
        active_student = None
        active_key = None
        _start_or_append_unmatched(p_idx, insp)

    # Finalize display labels for any unmatched blocks
    final_groups = {}
    for k in ordered_group_keys:
        grp = student_page_groups[k]
        if grp.pop("_is_unmatched_block", False):
            pages = grp["pages"]
            first_up = pages[0] + 1
            last_up = pages[-1] + 1
            p_label = f"Pages {first_up}–{last_up}" if first_up != last_up else f"Page {first_up}"
            grp["student_name"] = f"Student not identified ({p_label})"
        final_groups[k] = grp

    return final_groups


def split_and_identify_multi_student_pdf(request, current_user=None):
    """
    Splits a single multi-student PDF containing multiple students' answer sheets.
    Identifies each student from the exam roster via text matching and OpenAI Vision,
    extracts per-student sub-PDFs, and returns segmented student records for teacher review.
    """
    import os
    import sys
    import json
    import uuid
    import time
    import base64
    from datetime import datetime
    from concurrent.futures import ThreadPoolExecutor, as_completed
    from others.llm import openai_client

    if "file" not in request.files and "files" not in request.files:
        return {"status": False, "statusMessage": "No PDF file uploaded for multi-student evaluation"}, 400

    uploaded_file = request.files.get("file") or request.files.get("files")
    if not uploaded_file or not uploaded_file.filename:
        return {"status": False, "statusMessage": "Invalid file uploaded"}, 400

    exam_id = request.form.get("exam_id")
    if not exam_id:
        return {"status": False, "statusMessage": "exam_id is required"}, 400

    pages_per_student_param = (request.form.get("pages_per_student") or "auto").strip()
    fixed_pages = None
    if pages_per_student_param.isdigit() and int(pages_per_student_param) > 0:
        fixed_pages = int(pages_per_student_param)

    file_bytes = uploaded_file.read()
    if not file_bytes:
        return {"status": False, "statusMessage": "Uploaded file is empty"}, 400

    # 1. Parse PDF with PyMuPDF (fitz)
    try:
        import fitz
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        total_pages = len(doc)
    except Exception as err:
        return {"status": False, "statusMessage": f"Failed to parse PDF document: {str(err)}"}, 400

    if total_pages == 0:
        return {"status": False, "statusMessage": "The uploaded PDF has 0 pages."}, 400

    # 2. Retrieve Exam Student Roster & Owning Institute
    db = SQLiteDB()
    session = db.connect()
    students_roster = []
    target_exam_institute_id = None
    if session:
        try:
            from db.models import PaperSchedule, PaperScheduleMapping
            # Check PaperSchedule first (for paper-based evaluations)
            ps_row = session.query(PaperSchedule).filter(
                (PaperSchedule.schedule_id == str(exam_id)) | (PaperSchedule.exam_id == str(exam_id))
            ).first()
            if ps_row:
                if ps_row.institute_id:
                    target_exam_institute_id = str(ps_row.institute_id).strip()
                # Query assigned candidates via PaperScheduleMapping
                ps_mappings = session.query(PaperScheduleMapping).filter(
                    PaperScheduleMapping.schedule_id == ps_row.schedule_id,
                    PaperScheduleMapping.user_id.isnot(None)
                ).all()
                assigned_uids = [m.user_id for m in ps_mappings if m.user_id]
                if assigned_uids:
                    ps_users = session.query(User).filter(User.user_id.in_(assigned_uids)).all()
                    students_roster = [
                        {
                            "user_id": str(u.user_id),
                            "name": u.full_name or u.user_name or "",
                            "roll_no": getattr(u, "roll_no", "") or u.user_name or "",
                        }
                        for u in ps_users
                    ]

            # If not found in PaperSchedule or empty roster, try QuestionPaperUserAssignment
            if not students_roster:
                assigned_users = (
                    session.query(User)
                    .filter(
                        User.user_id.in_(
                            session.query(QuestionPaperUserAssignment.user_id).filter(
                                QuestionPaperUserAssignment.exam_id == exam_id
                            )
                        )
                    )
                    .all()
                )
                if assigned_users:
                    students_roster = [
                        {
                            "user_id": str(u.user_id),
                            "name": u.full_name or u.user_name or "",
                            "roll_no": getattr(u, "roll_no", "") or u.user_name or "",
                        }
                        for u in assigned_users
                    ]

            # If institute not yet determined, check Exam table
            if not target_exam_institute_id:
                ex_row = session.query(Exam).filter(
                    Exam.exam_id == str(exam_id)
                ).first()
                if ex_row and ex_row.institute_id:
                    target_exam_institute_id = str(ex_row.institute_id).strip()
        except Exception as roster_err:
            print(f"[split_multi_student_pdf] Roster query error: {roster_err}")
        finally:
            session.close()

    # Fallback to frontend-provided students roster if DB query returned empty
    if not students_roster:
        try:
            req_st = request.form.get("students")
            if req_st:
                parsed_st = json.loads(req_st)
                if isinstance(parsed_st, list):
                    students_roster = [
                        {
                            "user_id": str(s.get("user_id")),
                            "name": s.get("name") or "",
                            "roll_no": str(s.get("roll_no") or s.get("rollNo") or ""),
                        }
                        for s in parsed_st
                    ]
        except Exception as fallback_err:
            print(f"[split_multi_student_pdf] Fallback roster parse error: {fallback_err}")

    # Resolve institute ID for credit verification
    split_inst_id = (request.form.get("institute_id") or "").strip()
    if not split_inst_id:
        try:
            from others.ai_credits import AICreditManager
            split_inst_id = AICreditManager.resolve_institute_id(
                request_obj=request,
                explicit_inst_id=None,
                user_id=getattr(current_user, "user_id", None) if current_user else None,
                exam_id=exam_id
            )
        except Exception:
            pass
    if not split_inst_id:
        split_inst_id = target_exam_institute_id or (getattr(current_user, "institute_id", None) if current_user else None)

    # Pre-flight AI Credit check: block before expensive page extraction and OpenAI calls if quota exhausted
    if split_inst_id:
        try:
            from others.ai_credits import AICreditManager
            has_access, err_msg, status_code, remaining = AICreditManager.check_and_reserve(
                institute_id=split_inst_id,
                user_id=getattr(current_user, "user_id", None) if current_user else None,
                estimated_tokens=1000,
                feature_name="Paper Evaluation",
                request_obj=request,
                exam_id=exam_id
            )
            if not has_access:
                try:
                    from others.ai_credit_notifications import AICreditNotificationManager
                    AICreditNotificationManager().create_notification(
                        institute_id=split_inst_id,
                        event_type="EXHAUSTED",
                        severity="critical",
                        title="AI Evaluation - Insufficient Credits",
                        message="Cannot scan multi-student PDF because AI credit quota has been exhausted. Please recharge credits to evaluate.",
                        credits_amount=0,
                        remaining_credits=remaining or 0
                    )
                except Exception:
                    pass
                try:
                    doc.close()
                except Exception:
                    pass
                return {
                    "status": False,
                    "statusMessage": err_msg or "AI Credit Quota Exhausted. 0 credits remaining. Please recharge your AI credits.",
                    "credit_error": True,
                    "error_code": "AI_CREDIT_EXHAUSTED",
                    "available_credits": remaining or 0
                }, 402
        except Exception as _chk_err:
            print(f"[split_multi_student_pdf] Credit check error: {_chk_err}", flush=True)

    # 3. Pre-extract page texts and images for all pages
    page_data = []
    for p_idx in range(total_pages):
        page = doc[p_idx]
        p_text = page.get_text() or ""
        pix = page.get_pixmap(dpi=180)
        img_bytes = pix.tobytes("jpeg")
        header_bytes = _extract_pdf_header_crop(page, dpi=280)
        thumb_b64 = f"data:image/jpeg;base64,{base64.b64encode(img_bytes).decode('utf-8')}"
        page_data.append({
            "page_idx": p_idx,
            "page_num": p_idx + 1,
            "text": p_text,
            "img_bytes": img_bytes,
            "header_bytes": header_bytes,
            "thumb_b64": thumb_b64,
        })

    # Pre-extract request parameters on the main thread (worker threads do not have request context)
    split_inst_id = (
        (request.form.get("institute_id") or "").strip()
        or target_exam_institute_id
        or (getattr(current_user, "institute_id", None) if current_user else None)
    )
    if not split_inst_id and exam_id:
        try:
            from others.ai_credits import AICreditManager
            split_inst_id = AICreditManager.resolve_institute_id(
                explicit_inst_id=None,
                exam_id=exam_id
            )
        except Exception:
            pass
    split_exam_id = request.form.get("exam_id") or request.form.get("schedule_id")
    split_sched_id = request.form.get("schedule_id") or request.form.get("exam_id")

    # Helper function to inspect a single page
    def _inspect_page(p_info):
        p_num = p_info["page_num"]
        p_text = p_info["text"]
        img_bytes = p_info["img_bytes"]

        # Step A: Fast Text Layer Check (word-boundary match to avoid partial roll/name collisions)
        if p_text and len(p_text.strip()) > 3 and students_roster:
            norm_text = p_text.lower()
            roll_matches = []
            name_matches = []
            for st in students_roster:
                st_name = (st.get("name") or "").lower().strip()
                st_roll = (st.get("roll_no") or "").lower().strip()
                if st_roll and len(st_roll) >= 3 and re.search(rf'(?<!\w){re.escape(st_roll)}(?!\w)', norm_text):
                    roll_matches.append(st)
                elif st_name and len(st_name) >= 3 and re.search(rf'(?<!\w){re.escape(st_name)}(?!\w)', norm_text):
                    name_matches.append(st)

            if len(roll_matches) == 1:
                st = roll_matches[0]
                return {
                    "page_num": p_num,
                    "is_start": False,
                    "matched": True,
                    "student_name": st.get("name"),
                    "user_id": st.get("user_id"),
                    "roll_no": st.get("roll_no"),
                    "confidence": 98,
                    "detected_text": st.get("roll_no") or st.get("name"),
                    "matched_by": f"Identified on Page {p_num} (Text)",
                }
            elif len(name_matches) == 1 and not roll_matches:
                st = name_matches[0]
                return {
                    "page_num": p_num,
                    "is_start": False,
                    "matched": True,
                    "student_name": st.get("name"),
                    "user_id": st.get("user_id"),
                    "roll_no": st.get("roll_no"),
                    "confidence": 98,
                    "detected_text": st.get("name"),
                    "matched_by": f"Identified on Page {p_num} (Text)",
                }
            elif len(name_matches) > 1 and not roll_matches:
                # Duplicate name without roll number: preserve name for context-aware grouping without guessing
                return {
                    "page_num": p_num,
                    "is_start": False,
                    "matched": False,
                    "student_name": name_matches[0].get("name"),
                    "user_id": None,
                    "roll_no": "",
                    "confidence": 60,
                    "detected_text": name_matches[0].get("name"),
                    "matched_by": f"Ambiguous name on Page {p_num} (Text)",
                }

        # Step B: OpenAI Vision inspection on page header
        client = openai_client()
        if client.api_key:
            roster_summary = [
                {"user_id": str(s.get("user_id")), "name": s.get("name"), "roll_no": s.get("roll_no")}
                for s in students_roster
            ]
            system_prompt = (
                "You are an expert AI vision assistant specializing in handwriting analysis on student exam papers.\n"
                "Examine this page image carefully. Look at the top, header, corners, title area, and question numbering to determine:\n"
                "1. Student Identification: Read the handwritten Name, Exam Number, and Roll Number / Register Number from the student header (often in the top-left, top-center, or top-right corner).\n"
                "   - IGNORE teacher/examiner red-ink bundle annotations (e.g., roll ranges like '6211 - 6223', 'No of scripts', 'Abs', 'A-3, 2', dates, or signatures) and do NOT confuse 'Additional Sheet Number' (e.g., 01, 02) with the student's Roll/Exam Number.\n"
                "   - If the student's name is partially cut off on the edge (e.g., 'M. Mithr'), still use the complete Roll Number / Exam Number if it is clearly readable.\n"
                "2. Roster Cross-Reference (STRICT): Compare the handwritten name and roll number against Candidate Students Roster.\n"
                "   - NEVER map a sheet to a roster student whose roll number conflicts with the handwritten roll number (for example, NEVER map '2308' to '2306').\n"
                "   - Initials & Name Order: Students often write initials before or after their name, with or without periods/spaces (for example, 'V. Varshini', 'V Varshini', and 'Varshini V' refer to the same student). Treat these as matching formats.\n"
                "   - Missing Roll Number: If no roll number is written on the sheet, still set 'matched': true and 'user_id' when the handwritten name (accounting for initials and name order) unambiguously matches a single student in the roster.\n"
                "   - Only set 'matched': true and 'user_id' when the handwritten name/roll number unambiguously matches that roster student.\n"
                "   - If the student is not in the roster, multiple roster students match ambiguously, or the roll number does not match anyone in the roster, set 'matched': false, 'user_id': null, and still put the exact transcribed name and roll number in 'student_name', 'roll_no', and 'detected_text'.\n"
                "3. Boundary Detection (is_start): Set 'is_start': true ONLY if this page clearly begins a NEW student's answer paper (e.g., cover/title block). If it only repeats a student's name or roll number in a top header while continuing later questions (e.g., Q4, Q5), set 'is_start': false.\n\n"
                f"Candidate Students Roster:\n{json.dumps(roster_summary, ensure_ascii=False)}\n\n"
                "Return ONLY a valid JSON object (no markdown, no backticks):\n"
                '{\n'
                '  "is_start": true,\n'
                '  "matched": true,\n'
                '  "student_name": "<official student name from roster if matched, else transcribed name>",\n'
                '  "roll_no": "<roll number from roster if matched, else transcribed roll number>",\n'
                '  "user_id": "<user_id from roster or null if unmatched>",\n'
                '  "confidence": 95,\n'
                '  "detected_text": "<exact handwritten text seen on paper>"\n'
                '}'
            )

            try:
                base64_img = base64.b64encode(img_bytes).decode("utf-8")
                data_uri = f"data:image/jpeg;base64,{base64_img}"
                user_content = [
                    {"type": "text", "text": f"Analyze Page {p_num}: detect student name, Exam Number, and Roll Number (using both the zoomed header and full page), match against candidate roster, and check if it starts a student sheet."},
                    {"type": "image_url", "image_url": {"url": data_uri, "detail": "high"}},
                ]
                header_bytes = p_info.get("header_bytes")
                if header_bytes:
                    header_b64 = base64.b64encode(header_bytes).decode("utf-8")
                    user_content.append({
                        "type": "image_url",
                        "image_url": {"url": f"data:image/jpeg;base64,{header_b64}", "detail": "high"},
                    })
                resp = client.chat_completion(
                    system_message=system_prompt,
                    InputData=user_content,
                    aimodel=1,
                    max_tokens=800,
                    temperature=0.1,
                    response_format={"type": "json_object"},
                    institute_id=split_inst_id,
                    feature_name="Student Identification",
                    endpoint="/test-evaluation/split-multi-student-pdf",
                    exam_id=split_exam_id,
                    schedule_id=split_sched_id,
                    test_type="paper",
                    page_numbers=[p_num],
                )
                if resp.status_code == 200:
                    choices = resp.json().get("choices", [])
                    if choices:
                        raw_c = choices[0].get("message", {}).get("content", "").strip()
                        if raw_c.startswith("```"):
                            lines = raw_c.splitlines()
                            if lines[0].startswith("```"): lines = lines[1:]
                            if lines and lines[-1].startswith("```"): lines = lines[:-1]
                            raw_c = "\n".join(lines).strip()

                        parsed = None
                        try:
                            parsed = json.loads(raw_c)
                        except Exception as j_err:
                            # Fallback regex parsing if AI responded with markdown bullet points
                            clean_name = None
                            clean_roll = None
                            name_match = re.search(r"(?:student|name)[:\*\s]+([A-Za-z0-9_\s\-]+)", raw_c, re.IGNORECASE)
                            if name_match:
                                clean_name = name_match.group(1).split("\n")[0].strip()
                            roll_match = re.search(r"(?:roll|reg(?:ister)?)[^\w\d]*([A-Za-z0-9\-]+)", raw_c, re.IGNORECASE)
                            if roll_match:
                                clean_roll = roll_match.group(1).strip()
                            is_start_inferred = bool("is_start" in raw_c.lower() and "false" not in raw_c.lower() or "starts a student" in raw_c.lower() or clean_name or clean_roll)
                            parsed = {
                                "is_start": is_start_inferred,
                                "matched": False,
                                "student_name": clean_name,
                                "roll_no": clean_roll,
                                "user_id": None,
                                "confidence": 85 if (clean_name or clean_roll) else 0,
                                "detected_text": f"{clean_name or ''} {clean_roll or ''}".strip()
                            }

                        if parsed:
                            parsed["page_num"] = p_num
                            parsed["matched_by"] = f"AI Vision on Page {p_num}"

                            # Verify/link against roster strictly (no partial substring guesses or roll conflicts)
                            d_uid = str(parsed.get("user_id") or "").strip()
                            d_roll = str(parsed.get("roll_no") or "").strip().lower()
                            d_name = str(parsed.get("student_name") or "").strip().lower()
                            roster_by_uid = {str(st.get("user_id")): st for st in students_roster if st.get("user_id")}

                            if d_uid and d_uid in roster_by_uid:
                                st = roster_by_uid[d_uid]
                                s_roll = str(st.get("roll_no") or "").strip().lower()
                                # Reject if AI transcribed a conflicting roll number
                                if d_roll and s_roll and d_roll != s_roll:
                                    parsed["user_id"] = None
                                    parsed["matched"] = False
                                elif not d_roll and d_name:
                                    # If multiple roster students share this exact name and no roll_no was seen, do not guess
                                    same_name_cnt = sum(
                                        1 for r_st in students_roster
                                        if str(r_st.get("name") or "").strip().lower() == d_name
                                    )
                                    if same_name_cnt > 1:
                                        parsed["user_id"] = None
                                        parsed["matched"] = False
                                    else:
                                        parsed["student_name"] = st.get("name")
                                        parsed["roll_no"] = st.get("roll_no")
                                        parsed["matched"] = True
                                else:
                                    parsed["student_name"] = st.get("name")
                                    parsed["roll_no"] = st.get("roll_no")
                                    parsed["matched"] = True
                            elif d_uid:
                                # Unknown user_id not in roster
                                parsed["user_id"] = None
                                parsed["matched"] = False
                            elif d_roll:
                                matched_st = _match_roster_by_roll(d_roll, students_roster)
                                if matched_st:
                                    parsed["user_id"] = str(matched_st.get("user_id"))
                                    parsed["student_name"] = matched_st.get("name")
                                    parsed["roll_no"] = matched_st.get("roll_no")
                                    parsed["matched"] = True

                            if not parsed.get("user_id"):
                                parsed["matched"] = False

                            return parsed
                else:
                    print(f"[split_multi_student_pdf] OpenAI Vision error on page {p_num}: HTTP {resp.status_code}", flush=True)
                    resp_code = getattr(resp, "code", "")
                    resp_txt = str(getattr(resp, "text", "") or getattr(resp, "message", "") or "").lower()
                    if resp.status_code in (402, 403) or resp_code == "AI_CREDIT_EXHAUSTED" or "credit" in resp_txt:
                        return {
                            "page_num": p_num,
                            "credit_exhausted": True,
                            "error_message": getattr(resp, "message", None) or "AI Credit Quota Exhausted. 0 credits remaining. Please recharge your AI credits.",
                            "matched": False
                        }
            except Exception as vis_err:
                print(f"[split_multi_student_pdf] Vision error on page {p_num}: {vis_err}", flush=True)
                err_str = str(vis_err).lower()
                if "credit" in err_str or "quota" in err_str or "402" in err_str:
                    return {
                        "page_num": p_num,
                        "credit_exhausted": True,
                        "error_message": "AI Credit Quota Exhausted. Please recharge your AI credits.",
                        "matched": False
                    }

        return {
            "page_num": p_num,
            "is_start": False,
            "matched": False,
            "student_name": None,
            "user_id": None,
            "roll_no": None,
            "confidence": 0,
            "detected_text": "",
            "matched_by": "Unidentified"
        }

    # 4. Determine Segments in Background Worker (in-memory + GCS, no local disk folder)
    batch_id = str(uuid.uuid4())
    original_filename = uploaded_file.filename if uploaded_file and uploaded_file.filename else "multistudent.pdf"

    with _SPLIT_JOBS_LOCK:
        _SPLIT_JOBS[batch_id] = {
            "status": True,
            "job_status": "scanning",
            "batch_id": batch_id,
            "total_pages": total_pages,
            "scanned_pages": 0,
            "total_students": 0,
            "identified_count": 0,
            "unmatched_count": 0,
            "segments": [],
            "credit_exhausted_midway": False,
            "credit_message": None,
            "credit_estimation": None,
            "cancelled": False,
            "statusMessage": "Scanning started..."
        }

    def _run_split_worker():
        segments = []
        segment_bytes_map = {}
        any_credit_exhausted = False

        def _is_cancelled():
            with _SPLIT_JOBS_LOCK:
                return bool(_SPLIT_JOBS.get(batch_id, {}).get("cancelled"))

        def _update_live_progress(seg_list=None, scanned_delta=0):
            with _SPLIT_JOBS_LOCK:
                job = _SPLIT_JOBS.get(batch_id)
                if not job:
                    return
                if scanned_delta:
                    job["scanned_pages"] += scanned_delta
                if seg_list is not None:
                    job["segments"] = list(seg_list)
                    matched_cnt = sum(1 for s in seg_list if s.get("is_matched"))
                    job["total_students"] = len(seg_list)
                    job["identified_count"] = matched_cnt
                    job["unmatched_count"] = len(seg_list) - matched_cnt

        try:
            if fixed_pages:
                # Fixed pages chunking (e.g. 1 page per student or 2 pages per student)
                chunks = []
                for start_idx in range(0, total_pages, fixed_pages):
                    end_idx = min(start_idx + fixed_pages - 1, total_pages - 1)
                    chunks.append((start_idx, end_idx))

                chunk_by_start_pnum = {c[0] + 1: (idx, c[0], c[1]) for idx, c in enumerate(chunks)}
                start_pages_info = [page_data[c[0]] for c in chunks]
                inspections_by_pnum = {}
                live_segments_map = {}

                with ThreadPoolExecutor(max_workers=min(5, len(chunks) or 1)) as executor:
                    futures = {executor.submit(_inspect_page, p_info): p_info["page_num"] for p_info in start_pages_info}
                    for fut in as_completed(futures):
                        if _is_cancelled():
                            break
                        try:
                            insp = fut.result()
                            pnum = insp["page_num"]
                            inspections_by_pnum[pnum] = insp
                            if insp.get("credit_exhausted"):
                                any_credit_exhausted = True

                            s_idx, start_idx, end_idx = chunk_by_start_pnum[pnum]
                            u_id = insp.get("user_id")
                            s_name = insp.get("student_name")
                            r_no = insp.get("roll_no")
                            is_m = bool(insp.get("matched"))
                            conf = insp.get("confidence", 85 if is_m else 0)

                            # Leave unmatched sheets as Unmatched rather than blindly assigning by roster sequence
                            if not is_m:
                                u_id = None
                                s_name = s_name or f"Student not identified (Pages {start_idx + 1}–{end_idx + 1})"
                                r_no = r_no or ""
                                is_m = False
                                conf = 0
                                insp["matched_by"] = "Unmatched – AI credits exhausted" if any_credit_exhausted else "Unmatched"

                            chunk_pages = list(range(start_idx + 1, end_idx + 2))
                            live_segments_map[s_idx] = {
                                "segment_index": s_idx,
                                "start_page": start_idx + 1,
                                "end_page": end_idx + 1,
                                "page_numbers": chunk_pages,
                                "total_pages": (end_idx - start_idx + 1),
                                "user_id": u_id,
                                "student_name": s_name or f"Student (Pages {start_idx + 1}-{end_idx + 1})",
                                "roll_no": r_no or "",
                                "is_matched": is_m,
                                "confidence": conf,
                                "matched_by": insp.get("matched_by", "Fixed page boundary"),
                                "thumbnail_url": page_data[start_idx]["thumb_b64"]
                            }
                            ordered_live = [live_segments_map[k] for k in sorted(live_segments_map.keys())]
                            _update_live_progress(seg_list=ordered_live, scanned_delta=1)
                        except Exception as ex:
                            print(f"[split_multi_student_pdf] Future error: {ex}")
                            _update_live_progress(scanned_delta=1)

                if _is_cancelled():
                    doc.close()
                    return

                if any_credit_exhausted and split_inst_id:
                    try:
                        from others.ai_credit_notifications import AICreditNotificationManager
                        AICreditNotificationManager().create_notification(
                            institute_id=split_inst_id,
                            event_type="EXHAUSTED",
                            severity="critical",
                            title="AI Evaluation - Insufficient Credits",
                            message="AI credits ran out while scanning multi-student PDF. Matched student papers were preserved; remaining sheets are marked as Unmatched.",
                            credits_amount=0,
                            remaining_credits=0
                        )
                    except Exception as _notif_err:
                        print(f"[split_multi_student_pdf] Bell notification error: {_notif_err}", flush=True)

                segments = [live_segments_map[k] for k in sorted(live_segments_map.keys())]
            else:
                # Dynamic Auto-detect boundaries
                inspections_by_pnum = {}
                live_matched_by_key = {}

                with ThreadPoolExecutor(max_workers=min(5, total_pages)) as executor:
                    futures = {executor.submit(_inspect_page, p_info): p_info["page_num"] for p_info in page_data}
                    for fut in as_completed(futures):
                        if _is_cancelled():
                            break
                        try:
                            insp = fut.result()
                            pnum = insp["page_num"]
                            inspections_by_pnum[pnum] = insp
                            if insp.get("credit_exhausted"):
                                any_credit_exhausted = True

                            uid = insp.get("user_id")
                            roll = str(insp.get("roll_no") or "").strip().lower()
                            name = str(insp.get("student_name") or "").strip()
                            st_key = str(uid) if uid else (roll if roll else (name.lower() if name else None))

                            if insp.get("matched") and st_key and st_key not in live_matched_by_key:
                                live_matched_by_key[st_key] = {
                                    "segment_index": len(live_matched_by_key),
                                    "start_page": pnum,
                                    "end_page": pnum,
                                    "page_numbers": [pnum],
                                    "total_pages": 1,
                                    "user_id": uid,
                                    "student_name": name or f"Student (Roll {roll})",
                                    "roll_no": insp.get("roll_no") or "",
                                    "is_matched": True,
                                    "confidence": insp.get("confidence", 90),
                                    "matched_by": insp.get("matched_by", f"Detected on Page {pnum}"),
                                    "thumbnail_url": page_data[pnum - 1]["thumb_b64"],
                                }
                                _update_live_progress(seg_list=list(live_matched_by_key.values()), scanned_delta=1)
                            else:
                                _update_live_progress(scanned_delta=1)
                        except Exception as ex:
                            print(f"[split_multi_student_pdf] Future error: {ex}")
                            _update_live_progress(scanned_delta=1)

                if _is_cancelled():
                    doc.close()
                    return

                if any_credit_exhausted and split_inst_id:
                    try:
                        from others.ai_credit_notifications import AICreditNotificationManager
                        AICreditNotificationManager().create_notification(
                            institute_id=split_inst_id,
                            event_type="EXHAUSTED",
                            severity="critical",
                            title="AI Evaluation - Insufficient Credits",
                            message="AI credits ran out while scanning multi-student PDF. Matched student papers were preserved; remaining sheets are marked as Unmatched.",
                            credits_amount=0,
                            remaining_credits=0
                        )
                    except Exception as _notif_err:
                        print(f"[split_multi_student_pdf] Bell notification error: {_notif_err}", flush=True)

                # Group all pages sequentially across the PDF by active student context
                student_page_groups = _group_multi_student_pages(
                    total_pages=total_pages,
                    inspections_by_pnum=inspections_by_pnum,
                    students_roster=students_roster,
                    any_credit_exhausted=any_credit_exhausted,
                )

                # 5. Extract sub-PDFs in memory for each unique student combining ALL their pages (no disk writes)
                segments = []
                for s_idx, (st_key, s_data) in enumerate(student_page_groups.items()):
                    p_list = sorted(s_data["pages"])
                    sub_pdf_filename = f"segment_{s_idx}.pdf"
                    gcs_seg_path = f"split_batches/{exam_id}/{batch_id}/{sub_pdf_filename}"
                    try:
                        sub_doc = fitz.open()
                        for p_i in p_list:
                            sub_doc.insert_pdf(doc, from_page=p_i, to_page=p_i)
                        segment_bytes_map[s_idx] = sub_doc.tobytes()
                        sub_doc.close()
                    except Exception as split_err:
                        print(f"[split_multi_student_pdf] Error splitting segment {s_idx}: {split_err}")

                    first_p = p_list[0] + 1
                    last_p = p_list[-1] + 1
                    page_nums = [p + 1 for p in p_list]
                    segments.append({
                        "segment_index": s_idx,
                        "start_page": first_p,
                        "end_page": last_p,
                        "page_numbers": page_nums,
                        "total_pages": len(p_list),
                        "user_id": s_data["user_id"],
                        "student_name": s_data["student_name"],
                        "roll_no": s_data["roll_no"],
                        "is_matched": s_data["is_matched"],
                        "confidence": s_data["confidence"],
                        "matched_by": s_data["matched_by"],
                        "sub_pdf_file": sub_pdf_filename,
                        "gcs_path": gcs_seg_path,
                        "thumbnail_url": page_data[p_list[0]]["thumb_b64"],
                    })

            doc.close()

            # Build per-page metadata list from final grouped segments so UI can display
            # individual page thumbnails and allow page-level assignment/reassignment.
            page_segment_lookup = {}
            for seg in segments:
                seg_pages = seg.get("page_numbers") or list(range(int(seg.get("start_page", 1)), int(seg.get("end_page", 1)) + 1))
                for p_n in seg_pages:
                    page_segment_lookup[int(p_n)] = seg

            pages_payload = []
            for p_info in page_data:
                p_num = int(p_info["page_num"])
                seg = page_segment_lookup.get(p_num, {})
                pages_payload.append({
                    "page_number": p_num,
                    "thumbnail_url": p_info["thumb_b64"],
                    "segment_index": seg.get("segment_index"),
                    "is_matched": bool(seg.get("is_matched")),
                    "user_id": seg.get("user_id"),
                    "student_name": seg.get("student_name") or "",
                    "roll_no": seg.get("roll_no") or "",
                    "matched_by": seg.get("matched_by") or "",
                })

            # Build manifest in memory and persist directly to GCS (or RAM fallback if GCS is inactive)
            manifest_data = {
                "batch_id": batch_id,
                "exam_id": str(exam_id),
                "total_pages": total_pages,
                "created_at": datetime.utcnow().isoformat(),
                "original_filename": original_filename,
                "source_gcs_path": f"split_batches/{exam_id}/{batch_id}/source.pdf",
                "segments": segments,
                "pages": pages_payload,
            }
            uploaded_to_gcs = False
            try:
                from others.gcs_service import gcs_storage
                if gcs_storage.is_gcs_active():
                    gcs_storage.upload_media(
                        file_bytes=file_bytes,
                        filename="source.pdf",
                        exact_object_path=f"split_batches/{exam_id}/{batch_id}/source.pdf",
                        expected_type="pdf",
                    )
                    for seg in segments:
                        seg_idx = seg.get("segment_index")
                        seg_fname = f"segment_{seg_idx}.pdf"
                        seg_bytes = segment_bytes_map.get(seg_idx)
                        if seg_bytes:
                            gcs_storage.upload_media(
                                file_bytes=seg_bytes,
                                filename=seg_fname,
                                exact_object_path=f"split_batches/{exam_id}/{batch_id}/{seg_fname}",
                                expected_type="pdf",
                            )
                    gcs_storage.upload_media(
                        file_bytes=json.dumps(manifest_data, indent=2).encode("utf-8"),
                        filename="latest_batch.json",
                        exact_object_path=f"split_batches/{exam_id}/latest_batch.json",
                        expected_type="any",
                    )
                    uploaded_to_gcs = True
            except Exception as gcs_split_err:
                print(f"[split_multi_student_pdf] GCS backup warning: {gcs_split_err}")

            if not uploaded_to_gcs:
                with _SPLIT_JOBS_LOCK:
                    if segment_bytes_map:
                        _SPLIT_JOB_SEGMENT_BYTES[batch_id] = segment_bytes_map
                    _SPLIT_JOB_SOURCE_BYTES[batch_id] = file_bytes

            matched_count = sum(1 for s in segments if s.get("is_matched") and s.get("user_id"))
            unmatched_count = len(segments) - matched_count

            credit_estimation = None
            try:
                from others.ai_credits import AICreditManager
                target_inst = split_inst_id
                if not target_inst:
                    target_inst = AICreditManager.resolve_institute_id(
                        explicit_inst_id=None,
                        exam_id=exam_id,
                        user_id=getattr(current_user, "user_id", None) if current_user else None
                    )
                student_pages_list = [
                    {"user_id": s.get("user_id"), "student_name": s.get("student_name"), "pages": s.get("total_pages", 1)}
                    for s in segments
                ]
                credit_estimation = AICreditManager.calculate_evaluation_capacity(target_inst, student_pages_list)
            except Exception as ce_err:
                print(f"[split_multi_student_pdf] Credit capacity calc error: {ce_err}")

            is_capacity_exhausted = bool(credit_estimation and credit_estimation.get("has_allocation") and (credit_estimation.get("available_credits", 0) <= 0))
            is_credit_exhausted_overall = any_credit_exhausted or is_capacity_exhausted

            with _SPLIT_JOBS_LOCK:
                job = _SPLIT_JOBS.get(batch_id)
                if job and not job.get("cancelled"):
                    job.update({
                        "status": True,
                        "job_status": "completed",
                        "total_students": len(segments),
                        "identified_count": matched_count,
                        "unmatched_count": unmatched_count,
                        "credit_exhausted_midway": is_credit_exhausted_overall,
                        "credit_message": "AI credits were exhausted during scanning. Matched sheets were preserved; remaining sheets are marked as Unmatched." if is_credit_exhausted_overall else None,
                        "segments": segments,
                        "pages": pages_payload,
                        "original_filename": original_filename,
                        "credit_estimation": credit_estimation,
                        "statusMessage": "Completed"
                    })
        except Exception as worker_err:
            print(f"[split_multi_student_pdf] Worker error: {worker_err}", flush=True)
            try:
                doc.close()
            except Exception:
                pass
            with _SPLIT_JOBS_LOCK:
                job = _SPLIT_JOBS.get(batch_id)
                if job:
                    job["status"] = False
                    job["job_status"] = "error"
                    job["statusMessage"] = str(worker_err)

    threading.Thread(target=_run_split_worker, daemon=True).start()

    return {
        "status": True,
        "job_status": "scanning",
        "batch_id": batch_id,
        "total_pages": total_pages
    }, 202


def _assemble_student_pdf_from_batches(exam_id, page_refs):
    """
    Builds a combined PDF bytes object from an ordered list of
    {batch_id, page_number (1-based), segment_index (optional)} page references.
    Uses source.pdf in GCS/RAM first; falls back to segment_<idx>.pdf if needed.
    """
    import fitz
    from others.gcs_service import gcs_storage

    if not page_refs:
        return None

    with _SPLIT_JOBS_LOCK:
        ram_sources = dict(_SPLIT_JOB_SOURCE_BYTES)
        ram_segments = dict(_SPLIT_JOB_SEGMENT_BYTES)

    source_docs = {}
    out_doc = fitz.open()
    try:
        for ref in page_refs:
            if not isinstance(ref, dict):
                continue
            b_id = str(ref.get("batch_id") or "").strip()
            p_num = ref.get("page_number")
            if not b_id or p_num is None:
                continue
            p_num = int(p_num)
            if p_num < 1:
                continue

            src_doc = source_docs.get(b_id)
            if src_doc is None and b_id not in source_docs:
                src_bytes = None
                if gcs_storage.is_gcs_active():
                    try:
                        src_bytes = gcs_storage.download_media_bytes(
                            f"split_batches/{exam_id}/{b_id}/source.pdf"
                        )
                    except Exception:
                        src_bytes = None
                if not src_bytes:
                    src_bytes = ram_sources.get(b_id)
                if src_bytes:
                    try:
                        src_doc = fitz.open(stream=src_bytes, filetype="pdf")
                    except Exception:
                        src_doc = None
                source_docs[b_id] = src_doc

            if src_doc is not None and 0 <= (p_num - 1) < len(src_doc):
                out_doc.insert_pdf(src_doc, from_page=p_num - 1, to_page=p_num - 1)
                continue

            # Legacy fallback: segment_<idx>.pdf if source.pdf wasn't stored
            seg_idx = ref.get("segment_index")
            if seg_idx is not None:
                seg_bytes = None
                if gcs_storage.is_gcs_active():
                    try:
                        seg_bytes = gcs_storage.download_media_bytes(
                            f"split_batches/{exam_id}/{b_id}/segment_{seg_idx}.pdf"
                        )
                    except Exception:
                        seg_bytes = None
                if not seg_bytes:
                    seg_bytes = (ram_segments.get(b_id) or {}).get(seg_idx)
                if seg_bytes:
                    seg_doc = fitz.open(stream=seg_bytes, filetype="pdf")
                    try:
                        out_doc.insert_pdf(seg_doc)
                    finally:
                        seg_doc.close()

        if len(out_doc) == 0:
            return None
        return out_doc.tobytes()
    finally:
        for d in source_docs.values():
            if d is not None:
                try:
                    d.close()
                except Exception:
                    pass
        try:
            out_doc.close()
        except Exception:
            pass


def assemble_split_pages_pdf(request, current_user=None):
    """
    Assembles a custom PDF from selected split batch page references for single-student
    evaluation or preview.
    """
    req_data = request.get_json(silent=True) or {}
    exam_id = req_data.get("exam_id")
    pages = req_data.get("pages") or []
    if not exam_id or not isinstance(pages, list) or len(pages) == 0:
        return {"status": False, "statusMessage": "exam_id and non-empty pages list are required"}, 400

    pdf_bytes = _assemble_student_pdf_from_batches(str(exam_id), pages)
    if not pdf_bytes:
        return {"status": False, "statusMessage": "Could not assemble PDF from selected pages."}, 404
    return pdf_bytes, 200


def confirm_and_enqueue_split_evaluations(request, current_user=None):
    """
    Takes confirmed student-to-page mappings from teacher and enqueues
    the extracted individual student PDFs directly into BulkEvaluationManager.
    Supports both page-level `assignments` and legacy segment-level `batches`/`mappings`,
    as well as partial queuing (`allowed_user_ids` / `limit`).
    """
    import os
    import json
    from others.bulk_eval_manager import bulk_eval_manager

    req_data = request.get_json(silent=True) or {}
    batch_id = req_data.get("batch_id")
    exam_id = req_data.get("exam_id")
    assignments_payload = req_data.get("assignments") or []
    confirmed_mappings = req_data.get("mappings") or []
    batches_payload = req_data.get("batches") or []

    if not exam_id:
        return {"status": False, "statusMessage": "exam_id is required"}, 400

    from others.gcs_service import gcs_storage

    student_tasks = []
    batch_ids_to_clean = set()

    if isinstance(assignments_payload, list) and len(assignments_payload) > 0:
        allowed_uids = req_data.get("allowed_user_ids")
        allowed_set = set(str(uid) for uid in allowed_uids if uid) if isinstance(allowed_uids, list) and allowed_uids else None
        filtered_assignments = [
            a for a in assignments_payload
            if isinstance(a, dict) and a.get("user_id") and (not allowed_set or str(a.get("user_id")) in allowed_set)
        ]
        if not allowed_set and req_data.get("limit") and int(req_data.get("limit")) > 0:
            filtered_assignments = filtered_assignments[:int(req_data.get("limit"))]

        for item in filtered_assignments:
            user_id = str(item.get("user_id") or "")
            student_name = item.get("student_name") or "Student"
            roll_no = str(item.get("roll_no") or item.get("rollNo") or "")
            page_refs = item.get("pages") or []
            if not user_id or user_id.lower() in ("null", "none", "choose student") or not page_refs:
                continue
            for p_ref in page_refs:
                if isinstance(p_ref, dict) and p_ref.get("batch_id"):
                    batch_ids_to_clean.add(str(p_ref.get("batch_id")))

            pdf_bytes = _assemble_student_pdf_from_batches(str(exam_id), page_refs)
            if pdf_bytes:
                target_filename = f"{student_name.replace(' ', '_')}_answersheet.pdf"
                student_tasks.append({
                    "user_id": user_id,
                    "student_name": student_name,
                    "roll_no": roll_no,
                    "file_items": [(target_filename, pdf_bytes)]
                })
    else:
        # Legacy segment-based path
        normalized_mappings = []

        if isinstance(batches_payload, list) and len(batches_payload) > 0:
            for b_item in batches_payload:
                if not isinstance(b_item, dict):
                    continue
                b_id = b_item.get("batch_id") or batch_id
                if not b_id:
                    continue
                batch_ids_to_clean.add(str(b_id))
                for m in (b_item.get("mappings") or []):
                    if isinstance(m, dict):
                        m_copy = dict(m)
                        m_copy.setdefault("batch_id", b_id)
                        normalized_mappings.append(m_copy)
        elif batch_id:
            batch_ids_to_clean.add(str(batch_id))
            for m in confirmed_mappings:
                if isinstance(m, dict):
                    m_copy = dict(m)
                    m_copy.setdefault("batch_id", batch_id)
                    normalized_mappings.append(m_copy)

        allowed_uids = req_data.get("allowed_user_ids")
        if allowed_uids and isinstance(allowed_uids, list):
            allowed_set = set(str(uid) for uid in allowed_uids if uid)
            normalized_mappings = [m for m in normalized_mappings if str(m.get("user_id") or "") in allowed_set]
        elif req_data.get("limit") and int(req_data.get("limit")) > 0:
            normalized_mappings = normalized_mappings[:int(req_data.get("limit"))]

        if not batch_ids_to_clean:
            return {"status": False, "statusMessage": "batch_id (or batches/assignments) and exam_id are required"}, 400

        with _SPLIT_JOBS_LOCK:
            ram_segments_by_batch = {
                b_id: _SPLIT_JOB_SEGMENT_BYTES.get(b_id, {})
                for b_id in batch_ids_to_clean
            }

        for mapping in normalized_mappings:
            user_id = str(mapping.get("user_id") or "")
            student_name = mapping.get("student_name") or "Student"
            roll_no = str(mapping.get("roll_no") or mapping.get("rollNo") or "")
            seg_idx = mapping.get("segment_index")
            item_batch_id = str(mapping.get("batch_id") or batch_id or "")

            if not user_id or user_id.lower() in ("null", "none", "choose student") or not item_batch_id:
                continue

            pdf_filename = f"segment_{seg_idx}.pdf"
            pdf_bytes = None
            if gcs_storage.is_gcs_active():
                try:
                    pdf_bytes = gcs_storage.download_media_bytes(f"split_batches/{exam_id}/{item_batch_id}/{pdf_filename}")
                except Exception:
                    pdf_bytes = None
            if not pdf_bytes:
                pdf_bytes = ram_segments_by_batch.get(item_batch_id, {}).get(seg_idx)

            if pdf_bytes:
                target_filename = f"{student_name.replace(' ', '_')}_answersheet.pdf"
                student_tasks.append({
                    "user_id": user_id,
                    "student_name": student_name,
                    "roll_no": roll_no,
                    "file_items": [(target_filename, pdf_bytes)]
                })

    if not student_tasks:
        return {"status": False, "statusMessage": "No valid student mappings confirmed to evaluate."}, 400

    target_inst_id = req_data.get("institute_id")
    if not target_inst_id:
        from others.ai_credits import AICreditManager
        target_inst_id = AICreditManager.resolve_institute_id(
            request_obj=request,
            explicit_inst_id=req_data.get("institute_id"),
            exam_id=exam_id,
            user_id=current_user
        )

    job_id = bulk_eval_manager.create_job(
        exam_id=exam_id,
        student_tasks=student_tasks,
        current_user=current_user,
        explicit_inst_id=target_inst_id
    )

    if not req_data.get("keep_remaining_pages"):
        with _SPLIT_JOBS_LOCK:
            for b_id in batch_ids_to_clean:
                _SPLIT_JOB_SEGMENT_BYTES.pop(b_id, None)
                _SPLIT_JOB_SOURCE_BYTES.pop(b_id, None)

        try:
            if gcs_storage.is_gcs_active():
                gcs_storage.delete_media(f"split_batches/{exam_id}/latest_batch.json")
        except Exception:
            pass

    return {
        "status": True,
        "statusMessage": f"Successfully queued {len(student_tasks)} student answer sheets for AI evaluation.",
        "job_id": job_id,
        "total": len(student_tasks)
    }, 200


def clear_question_attention(req, current_user=None):
    """Clear Needs Attention for an evaluated Answer and recompute attempt display_status."""
    data = req.get_json(silent=True) or {}
    answer_id = data.get("answer_id")
    attempt_id = data.get("attempt_id")
    question_id = data.get("question_id")

    db = SQLiteDB()
    session = db.connect()
    if not session:
        return {"status": False, "statusMessage": "Database connection failed"}, 500
    try:
        ans = None
        if answer_id:
            ans = session.query(Answer).filter(func.cast(Answer.answer_id, String) == str(answer_id)).first()
        elif attempt_id and question_id:
            ans = (
                session.query(Answer)
                .filter(
                    func.cast(Answer.attempt_id, String) == str(attempt_id),
                    func.cast(Answer.question_id, String) == str(question_id),
                )
                .first()
            )

        if not ans:
            return {"status": False, "statusMessage": "Answer record not found"}, 404

        ans.manual_review_required = 0
        raw_written = ans.written_answer or ""
        meta = {}
        if isinstance(raw_written, str) and raw_written.strip().startswith("{"):
            try:
                meta = json.loads(raw_written)
            except Exception:
                meta = {"student_answer": raw_written}
        elif raw_written:
            meta = {"student_answer": raw_written}

        meta["attention_cleared"] = True
        ans.written_answer = json.dumps(meta)
        session.add(ans)
        session.commit()

        att_id_str = str(ans.attempt_id)
        from others.settings import get_ai_confidence_threshold, get_confidence_category_thresholds
        conf_threshold = get_ai_confidence_threshold(session)
        cat_thresholds = get_confidence_category_thresholds(session)

        attempt_answers = (
            session.query(Answer)
            .filter(func.cast(Answer.attempt_id, String) == att_id_str)
            .all()
        )
        ans_ids = [str(a.answer_id) for a in attempt_answers]
        has_manual_edits = False
        if ans_ids:
            mh_count = session.query(MarksHistory).filter(MarksHistory.answer_id.in_(ans_ids)).count()
            edit_count = (
                session.query(Answer)
                .filter(
                    Answer.answer_id.in_(ans_ids),
                    Answer.edit_reason.isnot(None),
                    Answer.edit_reason != "",
                )
                .count()
            )
            has_manual_edits = (mh_count > 0 or edit_count > 0)

        has_need_to_check = any(
            _answer_needs_check(a, cat_thresholds, conf_threshold) for a in attempt_answers
        )
        if has_manual_edits:
            display_status = "Manual Reviewed"
        elif has_need_to_check:
            display_status = "Need to Check"
        else:
            display_status = "AI Evaluated"

        return {
            "status": True,
            "statusMessage": "Attention cleared successfully",
            "data": {
                "answer_id": str(ans.answer_id),
                "display_status": display_status,
                "has_need_to_check": has_need_to_check,
            },
        }, 200
    except Exception as exc:
        session.rollback()
        return {"status": False, "statusMessage": f"Failed to clear attention: {exc}"}, 500
    finally:
        session.close()
