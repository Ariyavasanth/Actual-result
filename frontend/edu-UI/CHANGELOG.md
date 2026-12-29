# Changelog
## [2.6.19] - 2026-12-29

### Features & Enhancements
- **Edit/Add Paper Modal & Test Evaluation UI (`backend/app.py`, `backend/others/exams.py`, `backend/others/questions.py`, `test-evaluation.component.ts/.html/.scss`)**:
  - Implemented the Edit/Add Paper modal in `TestEvaluationComponent` with drag-and-drop/file selection, camera capture, and image preview with pan/zoom controls.
  - Updated the evaluation stepper to a 4-step flow, added timezone support, and enhanced test selection filters (including `created-by-me` and terminology updates).
- **AI Credits, Dynamic Pricing & Usage Analytics (`backend/others/ai_credits.py`, `backend/others/openai_pricing.py`, `backend/services/ai_pricing/pricing_calculator.py`, `backend/jobs/pricing_sync_job.py`, `backend/db/models.py`, `ai-credits.component.ts/.html/.scss`)**:
  - Added dynamic AI model pricing sync, database migrations (`20261228_add_ai_model_pricing_system.sql`, `20261229_widen_openai_requests_columns.sql`), and input/output/total cost calculations.
  - Enhanced `AiCreditsComponent` with custom date range and global date filters, timezone support, grouped feature sections with utilization progress bars, student/page-wise usage breakdowns, a searchable summary table, and an improved empty-state UI.
- **API Collections & Configuration (`postman/`)**:
  - Added Postman collections and environment configurations for authentication, AI credit management, pricing management, notifications, and usage analytics.

### Version Tracking
- Bumped application patch version to `2.6.19` across `version.ts`, `package.json`, `package-lock.json`, and changelog.

---
## [2.6.18] - 2026-12-23

### Features & Enhancements
- **Exam Details Retrieval (`backend/others/questions.py`, `question-paper.component.ts`)**:
  - Enhanced exam details retrieval by building a dynamic URL with `institute_id` in `QuestionPaperComponent` and updated backend question handling.

### Version Tracking
- Bumped application patch version to `2.6.18` across `version.ts`, `package.json`, `package-lock.json`, and changelog.

---
## [2.6.17] - 2026-12-23

### Features & Enhancements
- **Evaluation PDF Export & Score Display (`backend/others/exams.py`, `backend/others/llm.py`, `test-evaluation.component.ts/.html/.scss`)**:
  - Added `downloadEvaluationPdf` and a PDF export button in `TestEvaluationComponent` to download evaluation reports.
  - Enhanced score display, evaluation layout/styling, and backend LLM/exam evaluation handling.
- **Question Paper Answer Mapping (`backend/others/questions.py`, `create-question-paper.component.ts`)**:
  - Improved answer mapping logic in `CreateQuestionPaperComponent` to handle fallback scenarios.

### Refactoring & Cleanup
- **Frontend Cleanup**:
  - Removed unused `web.config` from the frontend.

### Version Tracking
- Bumped application patch version to `2.6.17` across `version.ts`, `package.json`, `package-lock.json`, and changelog.

---
## [2.6.16] - 2026-12-22

### Features & Enhancements
- **Marking Scheme Support & Inline Editor (`backend/db/models.py`, `backend/others/exams.py`, `backend/others/llm.py`, `backend/others/questions.py`, `create-question-paper.component.ts/.html/.scss`, `question-paper.component.ts`, `test-evaluation.component.ts/.html`)**:
  - Added `marking_scheme` field to the `Question` model and database schema with backend parsing/serialization and LLM evaluation rules.
  - Added inline marking scheme preview and step/note editing in `CreateQuestionPaperComponent` and improved answer key display.
- **Case Study Questions with Sub-Questions (`backend/app.py`, `backend/db/models.py`, `backend/others/exams.py`, `backend/others/questions.py`, `create-question-paper.component.ts/.html/.scss`)**:
  - Added support for the **Case Study** question type with multiple sub-questions, options management, answer display, and question paper extraction.
- **Answer Region Highlighting & Student Roll Number Matching (`backend/others/exams.py`, `backend/others/llm.py`, `backend/others/users.py`, `test-evaluation.component.ts/.html/.scss`)**:
  - Added answer region highlighting, updated highlight colors for visibility, and improved page navigation in `TestEvaluationComponent`.
  - Enhanced student identification logic to incorporate roll number matching.
- **Math Rendering & Branding (`math-render.component.ts`, `math.service.ts`, `index.html`)**:
  - Updated math rendering support and updated the application page title in `index.html` to match application branding.

### Version Tracking
- Bumped application patch version to `2.6.16` across `version.ts`, `package.json`, `package-lock.json`, and changelog.

---
## [2.6.15] - 2026-12-16

### Features & Enhancements
- **Question Evaluation Attention Indicator & Sheet Rendering (`test-evaluation.component.ts/.html/.scss`)**:
  - Added a **Need to Check** status chip for questions requiring attention in `TestEvaluationComponent`.
  - Enhanced sheet image rendering to better handle sideways-rotated answer sheets and improved sheet viewport alignment and responsiveness.
  - Improved UI text consistency and question evaluation layout.

### Version Tracking
- Bumped application patch version to `2.6.15` across `version.ts`, `package.json`, `package-lock.json`, and changelog.

---
## [2.6.14] - 2026-12-15

### Features & Enhancements
- **Weighted AI Confidence & Category Thresholds (`backend/app.py`, `backend/db/models.py`, `backend/others/ai_credits.py`, `backend/others/exams.py`, `backend/others/llm.py`, `backend/others/paper_schedules.py`, `backend/others/settings.py`, `settings.component.ts/.html/.scss`, `test-evaluation.component.ts/.html/.scss`)**:
  - Added weighted AI confidence breakdown per question with a toggleable breakdown card in `TestEvaluationComponent` and unit tests (`backend/test_weighted_ai_confidence.py`).
  - Updated default AI confidence threshold to `80.0`, added per-category confidence thresholds with database column migration, reset-to-default controls, and validation in `SettingsComponent`.
- **Test Evaluation & Answer Detection (`backend/others/exams.py`, `test-evaluation.component.ts/.html/.scss`)**:
  - Enhanced student evaluation details with attention reasons, answer detection flags, and a page locator button to jump to a question's detected page.
- **Question Paper Image Cropping & Math Rendering (`backend/others/exam_review.py`, `backend/others/gcs_service.py`, `backend/others/questions.py`, `create-question-paper.component.ts/.html/.scss`, `math.service.ts`)**:
  - Added an image cropping modal with canvas editing, zoom controls, fit-to-screen, and auto-crop margin detection in `CreateQuestionPaperComponent`.
  - Enhanced math rendering in `MathService` and added department and team selection in paper scheduling (`backend/others/paper_schedules.py`).
- **Unicode Support & Logging (`backend/app.py`, `backend/db/models.py`, `backend/others/exams.py`, `backend/others/institute.py`, `backend/others/questions.py`, `backend/others/tamil.json`)**:
  - Enhanced exam management with Unicode support and detailed logging.

### Bug Fixes & UI Polish
- **Evaluation Media & Attention Display (`test-evaluation.component.ts/.html`)**:
  - Improved media handling to prevent broken image links and refined single/multiple attention issue display.

### Version Tracking
- Bumped application patch version to `2.6.14` across `version.ts`, `package.json`, `package-lock.json`, and changelog.

---
## [2.6.13] - 2026-12-12

### Features & Enhancements
- **Test Evaluation & Bulk AI Evaluation (`backend/others/bulk_eval_manager.py`, `backend/others/exams.py`, `backend/others/llm.py`, `test-evaluation.component.ts/.html/.scss`)**:
  - Implemented the `BulkEvaluationManager` backend service and integrated bulk evaluation workflows, filtering, assessment UI, and batch progress synchronization in `TestEvaluationComponent`.
  - Added contextual attention explanation cards, page continuation mismatch detection, and needs-attention validation rules (`backend/test_needs_attention_rules.py`).
  - Added multi-student PDF grouping support (`backend/test_multi_student_grouping.py`) and enhanced media handling and memory management for split PDF segments (`backend/app.py`, `math.service.ts`).
- **Question Paper & Paper Schedules (`backend/db/models.py`, `backend/others/paper_schedules.py`, `question-paper.component.ts`, `create-question-paper.component.ts/.html`, `scheduled-paper-test.component.ts/.html`)**:
  - Added backend and frontend support for paper schedules, question paper creation/testing, and paper review access configuration (`paper-review-access-dialog.component.ts`, `paper-test-results.component.ts`, `schedule-test.component.html/.scss`).
- **Admin, Institute & User Exam Updates (`backend/others/institute.py`, `backend/others/questions.py`, `institute-register.component.ts/.html`, `user-register.component.ts`, `questions.component.ts/.html`, `exam.component.ts/.html`)**:
  - Updated institute registration and backend handling, admin question management (manual, bulk, and AI modes), and user exam templates.

### Configuration & Styling
- **Deployment & UI Styling (`web.config`, `styles.scss`)**:
  - Added `web.config` for Angular routing and JSON MIME type handling, along with global style updates in `styles.scss`.

### Version Tracking
- Bumped application patch version to `2.6.13` across `version.ts`, `package.json`, `package-lock.json`, and changelog.

---
## [2.6.12] - 2026-11-26

### Features & Enhancements
- **AI Credits Test Mode Filtering (`backend/others/ai_credits.py`, `ai-credits.component.ts/.html`)**:
  - Exposed `allow_online_test` and `allow_paper_test` in `get_ai_credits_summary_api` and synchronized them in `AiCreditsComponent` (`syncSelectedInstituteTestModes`, `applyInstituteTestModes`) to dynamically show/hide Paper Tests vs. Online Tests filter buttons and subtitles per institute.
- **Category Question Counts (`backend/others/category.py`, `category.component.ts/.html`)**:
  - Added batch `question_count` aggregation in `get_category_details` and a new **No. of Questions** (`question_count`) column in the admin categories table.
- **AI Question Complexity Validation (`questions.component.ts/.html`)**:
  - Marked Complexity as required in the AI question generation form with inline validation (`complexitySubmitted`).

### Bug Fixes & UI Polish
- **Local Date Filter & Inclusive End-Date Handling (`backend/others/category.py`, `backend/others/questions.py`, `category.component.ts`, `view-questions.component.ts`)**:
  - Updated `formatFilterDate` in `CategoryComponent` and `ViewQuestionsComponent` to format local calendar dates (`YYYY-MM-DD`) instead of UTC `toISOString()`, and updated `created_before` filters in `get_categories_list`, `get_category_details`, and `get_questions_details` to use `< parsed_before + 1 day` so the selected end date is inclusive.
- **Filter Chips & Paginator Styling (`styles.scss`, `category.component.html`, `questions.component.html`)**:
  - Updated `.custom-paginator .mat-mdc-icon-button` sizing, alignment, and hover state in `styles.scss`, and removed redundant close icons from applied filter chips in `category.component.html` and `questions.component.html`.

### Version Tracking
- Bumped application patch version to `2.6.12` across `version.ts`, `package.json`, `package-lock.json`, and changelog.

---
## [2.6.11] - 2026-11-26

### Features & Enhancements
- **Paper-Only Student Redirect Routing (`login.component.ts`, `unauth.guard.ts`)**:
  - Updated `LoginComponent` and `UnauthGuard.resolveRoute` to inspect `allow_online_test` and `allow_paper_test` from the stored user profile and route paper-only students (`!allowOnline && allowPaper`) to `/user/paper-test-results` instead of `/user/exam`.

### Version Tracking
- Bumped application patch version to `2.6.11` across `version.ts`, `package.json`, `package-lock.json`, and changelog.

---
## [2.6.10] - 2026-11-26

### Bug Fixes & Enhancements
- **Paper-Mode Exam Analytics (`backend/others/exam_reports.py`)**:
  - Updated `get_exam_analytics` to detect `test_mode == 'paper'` (`is_paper_mode`) and skip expanding `QuestionMapping` question IDs across entire categories when in paper mode.
  - Extracted `_build_category_row` and split paper-mode category analytics into separate `objective` and `descriptive` rows based on `question_type`.

### Version Tracking
- Bumped application patch version to `2.6.10` across `version.ts`, `package.json`, `package-lock.json`, and changelog.

---
## [2.6.9] - 2026-11-26

### Bug Fixes & Enhancements
- **Descriptive & Text-Based Question Handling (`backend/others/exams.py`, `backend/others/questions.py`, `create-question-paper.component.ts`)**:
  - Updated `get_exam_details` and `get_questions_details` to return `options: []` (while keeping `answer` intact) for text-based question types (`descriptive`, `paragraph`, `subjective`, `long_answer`, `short_answer`, `essay`, `description`, `fill`) so stored model answers are not exposed as MCQ choices.
  - Updated `isDescriptiveQuestion` and section extraction in `create-question-paper.component.ts` to evaluate explicit descriptive/text-based types before checking `options`, clear `options` for descriptive questions, and preserve `'descriptive'` section types.
- **Question Listing Performance & Institute Filtering (`backend/others/questions.py`, `view-questions.component.ts`)**:
  - Added a thread-safe one-time guard (`_schema_lock`, `_question_media_schema_ensured`) in `ensure_question_media_schema` so runtime schema checks execute once per worker.
  - Refactored `get_questions_details` to filter categories and question IDs via SQL subqueries (`_qids_for_cat_query`).
  - Normalized institute ID comparisons (`.trim().toLowerCase()`) in `isAllowedForInstitute` and removed the `refreshQuestionBankMarkLookup` wrapper during question loading in `view-questions.component.ts`.

### Version Tracking
- Bumped application patch version to `2.6.9` across `version.ts`, `package.json`, `package-lock.json`, and changelog.

---
## [2.6.8] - 2026-11-25

### Bug Fixes & Stability
- **AI Question Generation JSON & Token Handling (`backend/others/questions.py`)**:
  - Increased `max_tokens` allocation in `create_question_using_llm` to `max(total_tokens_estimate + 4000, 8000)` and removed the smaller `// 4` override to prevent empty responses on reasoning/multi-question generations.
  - Added guards for non-JSON HTTP responses, empty LLM content (logging `finish_reason` and `usage`), markdown fence stripping, outermost JSON array/object extraction, `strict=False` parsing, and invalid-backslash sanitization.
- **Backend Server Stability (`backend/app.py`)**:
  - Updated `app.run` to `debug=False, threaded=True` on port `5001` to prevent Werkzeug auto-reloader drops during long AI requests and SSE streams.

### Version Tracking
- Bumped application patch version to `2.6.8` across `version.ts`, `package.json`, `package-lock.json`, and changelog.

---
## [2.6.7] - 2026-11-25

### Features & Enhancements
- **Context-Driven AI Question Generation (Removed Question Character Limit)**:
  - Removed the `Question Limit` (`question_character_limit`) input field and review table column from `institute-register.component.html`, and updated `institute-register.component.ts` (`qa_character_limits`, `createQaLimitGroup`, `addQaLimitRow`, and edit prefill) while keeping `Answer Min` and `Answer Max` character limits unchanged.
  - Updated `normalize_qa_character_limits` and default `qa_character_limits` in `backend/others/institute.py` to remove `question_character_limit`.
  - Updated `create_question_using_ai` in `backend/others/questions.py` to remove `question_char_limit` ceilings and instruct the AI to generate `question_text` naturally based on topic, complexity, source text, and marks, while preserving `answer_min_char_limit` and `answer_max_char_limit` enforcement.

### Version Tracking
- Bumped application patch version to `2.6.7` across `version.ts`, `package.json`, `package-lock.json`, and changelog.

---
## [2.6.6] - 2026-11-25

### Features & Enhancements
- **Question Paper Creation & Scheduling UI**:
  - Added drag-and-drop section reordering (`DragDropModule`, `onSectionDrop`) and collapsible section cards (`toggleSectionCollapse`) in `create-question-paper.component.ts/.html/.scss`.
  - Moved the `Duration (mins)` field into the Test Name / Total Marks / Pass Percentage row and updated default duration and total marks fallbacks (`durationMinutes`, `durationLabel`, `totalMarksOverride`) in `create-question-paper.component.ts/.html`.
  - Restored the `duration` column to the drafts table in `question-paper.component.ts`.
  - Simplified the **Upload Existing Question Paper** modal layout/subtitle and removed redundant error toast notifications when inline error messages are shown.
  - Added `filter-col-full` to the two-column Departments & Teams filter row in `scheduled-paper-test.component.html`.
- **Navbar Notification Panel**:
  - Updated `navbar-main.component.ts/.html/.scss` to keep read notifications visible in the dropdown with unread dot indicators, outlined Material icons, and improved accessibility attributes (`aria-expanded`, `role="region"`).
- **Test Evaluation & Filter Panel Styling**:
  - Added `hideRequiredMarker` on mandatory filter fields in `test-evaluation.component.html`.
  - Added `@container (max-width: 650px)` responsive layout for `.review-columns` and `.spin-icon` animation in `test-evaluation.component.scss`.
  - Updated `.filters-panel .filter-block` spacing and added `.filters-panel .filter-col` styles in `src/styles.scss`.

### Version Tracking
- Bumped application patch version to `2.6.6` across `version.ts`, `package.json`, `package-lock.json`, and changelog.

---
## [2.6.5] - 2026-11-25

### Features & Enhancements
- **Deterministic Option Ordering & Legacy Prefix Handling**:
  - Added `order_number` column to `Option` (`backend/db/models.py`) and migration `backend/db/migrations/20261125_add_option_order_number.sql` to backfill `order_number` from embedded `A`–`F` prefixes.
  - Added `_extract_option_prefix_rank` and `_sort_options_deterministically` in `backend/others/exams.py`, applying consistent option sorting in `_sync_question_answer_options`, `get_exam_details`, `get_student_evaluation_details`, and `process_single_student_answer_sheet`.
  - Updated `extract_questions_from_paper` in `backend/others/questions.py` to strip embedded option letter prefixes and persist `order_number`.
  - Updated MCQ `CASE C` evaluation rules in `backend/others/llm.py` to account for legacy/embedded option prefixes.
- **Paper Schedules & Test Evaluation Filtering**:
  - Updated `get_paper_schedules` in `backend/others/paper_schedules.py` to fall back to `ExamsDepartments`, `ExamsTeams`, and assigned user department/team IDs when schedule mappings are omitted, and normalized `subject_id` to string.
  - Updated `test-evaluation.component.ts` to request `/get-paper-schedules?summary_only=true`, match Class/Section/Subject filters by both ID and resolved name, handle `_fullLoaded` state, and strip option prefixes / guard zero-mark answers during option matching.
  - Removed the `duration` column from the drafts table in `question-paper.component.ts`.

### Version Tracking
- Bumped application patch version to `2.6.5` across `version.ts`, `package.json`, `package-lock.json`, and changelog.

---
## [2.6.4] - 2026-11-25

### Features & Enhancements
- **AI Answer Generation Context & Source Material (`Manage Answer Key`)**:
  - Added optional context fields (`Subject or Chapter title`, `Industry`, `Target Users`, `User Role`, `Complexity`, `Additional Context`) in a 2-column grid and `Source Material` (`Upload Files` for PDF/DOCX or `Paste Text`) to the **Generate Answers with AI** modal in `create-question-paper.component.html/.ts/.scss`.
  - Updated `startAIGenerateAnswers()` to submit `FormData` to `/generate-paper-answers`.
  - Updated `generate_paper_answers` and added `_extract_source_material_text` in `backend/others/questions.py` to extract text from uploaded PDF/DOCX/text files and incorporate the optional context parameters into the AI prompt.

### Bug Fixes
- **Exam Update (`/edu/api/update-exam`)**:
  - Fixed `NameError: name 'created_by' is not defined` in `update_exam` (`backend/others/exams.py`) by passing `updated_by_user` to `QuestionMedia` and `_sync_question_answer_options`.

### Version Tracking
- Bumped application patch version to `2.6.4` across `version.ts`, `package.json`, `package-lock.json`, and changelog.

---
## [2.6.3] - 2026-11-25

### UI & Label Updates
- **Question Paper Creation Sidebar**:
  - Updated the Answer Key action button label in `create-question-paper.component.html` from `Answer Key` to `Upload/Generate answer key`.

### Version Tracking
- Bumped application patch version to `2.6.3` across `version.ts`, `package.json`, `package-lock.json`, and changelog.

---
## [2.6.2] - 2026-11-25

### Features & Enhancements
- **Real-Time AI Credit Notifications & SSE Alerts**:
  - Added `AICreditNotificationManager` in `backend/others/ai_credit_notifications.py` with automated credit tracking, SSE streaming endpoints in `backend/app.py`, and tests in `backend/test_ai_credit_notifications.py`.
  - Added `ai-credit-notification.service.ts` and updated `ai-credit-alert.service.ts` and `navbar-main.component.ts/.html/.scss` for live header credit alerts.
  - Updated `backend/db/models.py`, `backend/others/ai_credits.py`, and `backend/others/institute.py` to support notification tracking.
- **Exam Evaluation, Paper Schedules & Bulk Evaluation**:
  - Added `backend/migrations/migrate_exam_attempt_v2.sql` and updated `backend/db/models.py`, `backend/others/exams.py`, `backend/others/bulk_eval_manager.py`, and `backend/others/paper_schedules.py`.
  - Updated `test-evaluation.component.ts/.html/.scss` for scheduled paper test evaluation workflows.
- **LLM Client & OCR Processing**:
  - Updated `backend/others/llm.py` and `backend/others/ocr.py` for OpenAI credit management, token auditing, and OCR processing.
- **Navigation UI**:
  - Updated `side-nav.component.ts/.html/.scss` with responsive support and collapsible menu groups.

### Version Tracking
- Bumped application patch version to `2.6.2` across `version.ts`, `package.json`, and changelog.

---
## [2.6.1] - 2026-11-24

### Features & Enhancements
- **Tiered AI Credit Monitoring & Status Architecture**:
  - Enhanced `backend/others/ai_credits.py` with multi-tier quota status tracking (`healthy`, `low_balance`, `critical`, `exhausted`) based on remaining credits (<= 40,000 for low balance, <= 5,000 for critical balance, <= 0 for exhausted).
  - Added API response flags (`is_critical_credit`, `is_exhausted`, `credit_tier`, `status`) to `get_ai_credits_summary_api` and `get_all_institutes_overview_api`.
- **Admin AI Credits Dashboard & Navigation Alerts**:
  - Updated `ai-credits.component.ts/.html/.scss` with dynamic KPI cards, tier indicators (`tier-critical`, `tier-exhausted`, `tier-low_balance`), alert badges, and contextual quota guidance.
  - Updated `navbar-main.component.ts/.html/.scss` to display tiered credit status warnings and balance indicators directly in the header navigation.
  - Added high-visibility snackbar alert themes (`.snack-warning`, `.snack-critical`, `.snack-error`, `.snack-success`) in `src/styles.scss` and wired severity levels in `notification.service.ts`.
- **Institute Test Mode Controls Migration**:
  - Added database migration script `backend/db/migrations/20261123_add_institute_online_paper_test_toggles.sql` to support `allow_online_test` and `allow_paper_test` bit flags on `dbo.Institutes`.
- **UI Assets & KaTeX Math Fonts**:
  - Bundled complete KaTeX math font families and refreshed UI icon/image assets in distribution package.

### Version Tracking
- Bumped application patch version to `2.6.1` across `version.ts`, `package.json`, and changelog.

---
## [2.6.0] - 2026-11-24

### Features & Enhancements
- **Scheduled Paper Test Management**:
  - Introduced dedicated Scheduled Paper Test interface (`scheduled-paper-test.component.ts/.html/.scss`) with real-time status monitoring, paper code search, schedule filtering, and evaluation routing.
  - Added backend scheduling routes, duration tracking, and paper schedule creator validation in `backend/others/paper_schedules.py`.
  - Registered `/scheduled-paper-tests` navigation item and page permissions in `home-routing.module.ts`, `side-nav.component.ts`, `permission.guard.ts`, and `page-access.service.ts`.
- **Institute Test Mode Controls & Access Toggles**:
  - Added database migration `backend/db/migrations/20261123_add_institute_online_paper_test_toggles.sql` adding `allow_online_test` and `allow_paper_test` bit flags to `dbo.Institutes`.
  - Updated `backend/db/models.py` and `backend/others/institute.py` to enforce and expose institute-level test mode toggles.
  - Added online/paper test permission toggles to `institute-register.component.ts/.html` and user permission evaluation in `backend/auth/auth.py`.
- **Question Paper Creation & Exam Module Overhaul**:
  - Overhauled `create-question-paper.component.ts/.html/.scss` with dynamic question type switching, enhanced drag-drop section handling, and character limit indicators.
  - Enhanced math formula rendering detection in `math.service.ts` for automated question paper layout preview.
  - Added media attachments handling, question type sanitization, and descriptive answer validations in `backend/others/questions.py`.
- **Admin Exam Reports & Results UI**:
  - Enhanced `exam-reports.component.ts/.html/.scss` with detailed breakdown tabs, student response previews, marks revision inputs, and feedback chips.
  - Enhanced paper test results viewer (`paper-test-results.component.ts/.html/.scss`) with student mark sheets, question-wise score breakdowns, and responsive evaluation summaries.
- **Centralized AI Credit Protection Engine**:
  - Centralized credit quota checks and token consumption pipelines in `backend/others/ai_credits.py` and `backend/others/bulk_eval_manager.py`.
  - Added comprehensive test suite `backend/test_centralized_credit_protection.py` to verify credit threshold safety across AI endpoints.
  - Refined AI credit alert notification polling in `ai-credit-alert.component.ts` and `ai-credit-alert.service.ts`.

### Bug Fixes & Refinements
- **Test Evaluation Workflows**:
  - Resolved filter edge cases and marks recalculation in `test-evaluation.component.ts/.html/.scss`.
  - Fixed modal backdrop event propagation in question paper management dialogs.
- **Build Assets Cleanup**:
  - Cleaned up obsolete build artifacts and font binaries from version control under `frontend/edu-UI/dist/`.
- **Version Tracking**:
  - Updated application version to `2.6.0` across `version.ts`, `package.json`, and lockfiles.

---
## [2.5.0] - 2026-11-18

### Features & Enhancements
- **AI Credits & Token Usage Management**:
  - Added backend AI credits engine (`backend/others/ai_credits.py`), migration script (`backend/scripts/migrate_ai_credits.py`), and database schema updates (`Institute.allocated_credits`, `Institute.credit_alert_threshold`, `InstituteCreditTransaction`, and `openai_requests` usage/exam metadata fields in `backend/db/models.py`).
  - Added Super Admin credit management APIs (`/institutes/update-credits`, `/institutes/credit-transaction`, `/institutes/credit-transactions`) and Admin AI credits APIs (`/ai-credits/summary`, `/ai-credits/feature-breakdown`, `/ai-credits/analytics`, `/ai-credits/institutes-overview`, `/ai-credits/test-usage`) in `backend/app.py`.
  - Added AI access enforcement (`check_institute_ai_access`) across AI-powered endpoints (including answer sheet uploads and bulk evaluation) and per-feature token/credit logging across `backend/others/llm.py`, `backend/others/exam_review.py`, `backend/others/exams.py`, and `backend/others/questions.py`.
  - Built the Admin **AI Credits** dashboard (`ai-credits.component.ts/.html/.scss`), route (`/admin/ai-credits` in `home-routing.module.ts`), sidebar menu entry (`side-nav.component.ts`), and global credit alert banner/service (`ai-credit-alert.component.ts`, `ai-credit-alert.service.ts`).
- **Institute Registration & Management**:
  - Redesigned `institute-register.component.ts/.html/.scss` and updated `view-institutes.component.ts/.html/.scss` with dynamic form/location management, AI credit allocation & transaction support, and configurable Q/A character limits.
  - Extended `backend/others/institute.py` with institute credit updates, addition/deduction transactions, and credit history retrieval.
- **Question Management & AI Character Limits**:
  - Added separate question and answer character limits with automatic AI length validation and token tracking in `backend/others/questions.py`, `backend/others/institute.py`, and `questions.component.ts/.html`.
- **Question Paper, Scheduling & Evaluation Enhancements**:
  - Modularized and enhanced question paper creation and scheduling (`create-question-paper.component.ts/.html/.scss`, `question-paper.component.ts/.html`, `paper-review-access-dialog.component.ts`).
  - Added paper schedule `duration_minutes` updates and creator metadata (`created_by`, `paper_created_by`) in `backend/others/paper_schedules.py`.
  - Renamed navigation/permission label to `Create/Edit Paper Test` across `home-routing.module.ts`, `side-nav.component.ts`, `permission.guard.ts`, and `page-access.service.ts`.
  - Enhanced test evaluation (`test-evaluation.component.ts/.html/.scss`, `backend/others/exams.py`) and exam reports (`exam-reports.component.ts/.html/.scss`, `backend/others/exam_reports.py`).

### Bug Fixes & Refinements
- **Math Rendering Detection (`math.service.ts`)**:
  - Defaulted `isMathSubject` to `false` when no subject is provided and improved descriptive English sentence/question detection (filtering `?`, programming tokens like `C++`/`C#`, grades like `A+`, and common English words) so non-math text is not misrendered as LaTeX.
- **Login Form Input Handling**:
  - Cleaned up `readonly` input workarounds in `login.component.ts` and `login.component.html`.
- **Version Tracking**: Updated application version to `2.5.0` across `version.ts`, `package.json`, and lockfiles.

---
## [2.4.2] - 2026-11-12

### Features & Enhancements
- **Test Evaluation Table Display**:
  - Updated unmarked student marks display in `test-evaluation.component.html` to show `-` instead of `Not marked`.

### Bug Fixes & Validation
- **Descriptive Marks Range Validation**:
  - Added frontend marks range validation (`0` to `q.max_marks`) in `saveMarks` (`test-evaluation.component.ts`).
  - Added backend validation in `update_descriptive_marks` (`backend/others/exam_review.py`) to reject negative marks and marks exceeding `Question.marks`.
- **Question Paper Modal Backdrop**:
  - Updated modal backdrop handlers in `create-question-paper.component.html` to use `(mousedown)` with a non-false ternary so drag-selecting text inside inputs does not close the modal and form inputs remain editable.
- **Version Tracking**: Updated application version to `2.4.2` across `version.ts`, `package.json`, and lockfiles.

---
## [2.4.1] - 2026-11-12

### Features & Enhancements
- **Test Evaluation UI & Tooltip Styling**:
  - Refined filter handling (`isFilterSelected`) and evaluation layout/styling in `test-evaluation.component.ts`, `test-evaluation.component.html`, and `test-evaluation.component.scss`.
  - Added global `.ai-confidence-tooltip` styling in `frontend/edu-UI/src/styles.scss`.
- **Question Paper & Paper Results Styling**:
  - Updated layout and styling in `question-paper.component.scss` / `question-paper.component.html` and left-aligned `.cell-primary` in `paper-test-results.component.scss`.

### Bug Fixes & Security
- **Student Review Gate Enforcement**:
  - Propagated `student_review=1` from `test-evaluation.component.ts` and enforced the review access gate in `get_student_evaluation_details` (`backend/others/exams.py`).
  - Updated `paper-test-results.component.ts` and `ConfirmOneTimeReviewDialogComponent` (`test-review-modal.component.ts`) to pass `reviewMode` and prompt one-time review confirmation for `instant` review mode.
- **Login UI & Autofill Prevention**:
  - Removed the "Forgot password?" link from `login.component.html`.
  - Disabled browser autofill on `login.component.html` and `login.component.ts` using `autocomplete="off"` / `new-password` and focus-unlocked `readonly` fields (`emailReadonly`, `passwordReadonly`).
- **Version Tracking**: Updated application version to `2.4.1` across `version.ts`, `package.json`, and lockfiles.

---
## [2.4.0] - 2026-11-12

### Features & Enhancements
- **Student Paper Test Results & Read-Only Review**:
  - Added `PaperTestResultsComponent`, `/user/paper-test-results` and `/user/paper-review` routes (`home-routing.module.ts`), and sidebar navigation entry (`side-nav.component.ts`).
  - Added `/get-user-paper-results` backend endpoint (`backend/app.py`) backed by `get_user_paper_results` in `backend/others/paper_schedules.py`.
  - Added student read-only mode (`isStudentReadOnly`) and pass/fail evaluation helpers (`effectivePassMark`, `isStudentPassed`) in `test-evaluation.component.ts`, blocking mark overrides, comment edits/deletes, and sheet uploads for students.
  - Added `ConfirmOneTimeReviewDialogComponent` in `test-review-modal.component.ts`.
- **Paper Schedule Review Access Controls**:
  - Extended `PaperSchedule` (`backend/db/models.py`) with `user_review`, `multiple_review`, `review_mode`, `manual_review_enabled`, `review_at`, and `review_end_at`.
  - Added `PaperReviewAccessDialogComponent`, manual review toggle/summary columns in `question-paper.component.ts`, and paper schedule review enforcement in `backend/others/exam_review.py`.
- **Admin Exam Reports (Online & Paper Tests)**:
  - Added Online vs. Paper test reporting mode, paper subject/schedule filters, analytics, user reports, and direct sheet evaluation navigation in `exam-reports.component.ts` and `backend/others/exam_reports.py`.
- **Login UI & Layout**:
  - Redesigned `login.component.html` and `login.component.scss` with updated brand panel pillars, card styling, and removal of the demo registration link.
  - Updated `checkIsAuthRoute` in `app.component.ts` to hide navigation chrome for `/user/paper-review` and report-opened evaluation sheets.

### Bug Fixes & Security
- **Schedule-Scoped Evaluation & Bulk Uploads**:
  - Propagated `schedule_id` across `/test-evaluation/bulk-evaluate-async` (`backend/app.py`), `BulkEvaluationManager` (`backend/others/bulk_eval_manager.py`), `backend/others/exams.py`, and `test-evaluation.component.ts` to prevent cross-schedule attempt and page collisions.
- **Student Evaluation Access Guard**:
  - Updated `/test-evaluation/student-evaluation-details` from `@admin_required` to `@jwt_required` (`backend/app.py`) with student ownership enforcement in `get_student_evaluation_details` (`backend/others/exams.py`).
- **Empty Schedule Handling**:
  - Updated `get_exam_schedule_details` in `backend/others/examschedule.py` to return HTTP `200` with an empty list instead of `404` when no schedules exist.
- **Version Tracking**: Updated application version to `2.4.0` across `version.ts`, `package.json`, and lockfiles.

---
## [2.3.5] - 2026-11-09

### Features & Enhancements
- Description of feature 1
- Description of feature 2

### Bug Fixes
- Description of bug fix 1
## [2.3.4] - 2026-11-09

### Enhancements & Bug Fixes
- **Vision AI Objective Evaluation (`backend/others/llm.py`)**:
  - Replaced Python regex matching with direct Vision AI evaluation for MCQs.
  - Added support for various handwritten answer formats (`1. d) Mass`, `(D) Mass`, `Q1: D`, etc.).
  - Added `selected_option_letter` and `manual_review_required` to AI response schema.
- **Backend Evaluation Flow (`backend/others/exams.py`)**:
  - Direct 1:1 option ID mapping using in-memory rubric lookup without random UUID sorting.
  - Removed Python override logic that previously overwrote student marks to 0.0.
  - Preserved evaluation results when opening the evaluation review screen.
- **Test Evaluation UI & Bulk Sync (`test-evaluation.component.ts`)**:
  - Synced in-memory exam cache (`allPublishedExams`) immediately upon `sheet_completed`.
  - Automatically reloaded database records via `loadPublishedExams` upon `job_completed`.
  - Auto-cleared uploaded files tray and row-level attached blue chips on completion.

---
## [2.3.3] - 2026-11-06

### Features & Enhancements
- **User Management & Registration**:
  - Enhanced admin user registration (`user-register.component.ts`) with form state handling and validation.
  - Updated admin view users component (`view-users.component.ts`) for improved user administration.

---
## [2.3.2] - 2026-11-06

### Features & Enhancements
- **Paper Schedules Management**:
  - Enhanced backend schedule handling and query endpoints in `paper_schedules.py`.
- **Question Paper Creation**:
  - Updated question paper creation UI (`create-question-paper.component`) with reactive validation and schedule integrations.
  - Refined paper listing and schedule filters in `question-paper.component.ts`.

---
## [2.3.1] - 2026-11-06

### Features / Fixes
- **Feature Name**: Brief description of changes.
- **Bug Fixes**: Summary of resolved issues.

---

## [2.3.0] - 2026-11-05

### Features & Major Enhancements
- **Paper Scheduling Management**:
  - Implemented dedicated paper scheduling module in `paper_schedules.py` with full CRUD operations (`/get-paper-schedules`, `/get-paper-schedule-by-id`, `/save-paper-schedule`, `/delete-paper-schedule`).
  - Added `PaperSchedule` database model and route integration in backend API gateway.
- **Draft Question Paper Workflow**:
  - Added `is_draft` database migration (`20261105_add_is_draft_to_exams.sql`) and model attribute in `Exam`.
  - Added backend draft query filtering in `get_exam_details`.
  - Added "Save as Draft" functionality, status indicators, and draft lifecycle management in question paper creation UI.
- **Question Paper UI & Table Enhancements**:
  - Split question paper management component into modular creation flow (`create-question-paper.component`).
  - Dynamically hide "SECTIONS" and "MARKS" columns from the Published Papers view.
  - Unified loading of base question papers and published schedules using reactive `forkJoin` with chronological sorting.
- **Exam Processing & Evaluation Enhancements**:
  - Multi-ID question mapping lookup across root and scheduled exam IDs (`target_exam_ids`).
  - Math step LaTeX formatting and AI evaluation response parsing refinements.
- **Version Tracking**: Updated project version to 2.3.0 across application configuration, lockfiles, and UI environment.

---

## [2.2.1] - 2026-11-04

### Patch Fixes & Enhancements
- **Question Paper Management**: Added question paper creation, publishing, and evaluation workflows for administrators.
- **Table Navigation & Scrolling**: Fixed header sticking when scrolling in Question Bank module; fixed table pagination issues and preserved visible headers and paginators.
- **Answer Sheet Upload Validation**: Disabled the "Remove Sheet" action when no answer sheet has been uploaded, enabling it only upon active file upload.
- **Evaluation & AI Integration**: Added OpenAI API client integration and descriptive evaluation logic; added test evaluation UI components.
- **Version Tracking**: Updated application version to 2.2.1 in environment configurations and UI components.

---

## [2.2.0] - 2026-11-03

### Features & Updates
- **Admin Results Dashboard**: Added admin results component with dashboard metrics, analysis charts, and feature cards.
- **Question Paper Engine**: Enhanced question paper creation and management components for admin role.
- **Version Bump**: Bumped application release version to 2.2.0.

---

## [2.1.4] - 2026-10-20

### Patch Fixes
- **Handwritten & Test Evaluation Engine**: Enhanced evaluation cards UI with handwritten image previews, OCR text handling, and AI misconception breakdown.
- **Scoring & Dash vs Zero Logic**: Corrected evaluation mark resolution so unattempted questions display dashes (`-`) while attempted evaluated questions properly award numerical scores (`0` or awarded marks).
- **Exam Runner State & UI**: Improved candidate exam runner reliability, response persistence, and option display during active sessions.
- **Permission Guards & User Management**: Refined role-based route guards (`PermissionGuard`, `PageAccessService`) and fixed user registration and user view navigation state.

---


## [2.1.3] - 2026-10-16

---

## [2.0.3] - 2026-10-09

### Patch Fixes
- **Handwritten Descriptive Vision Evaluation**: Enhanced vision OCR pipeline, multimodal evaluation flow, and response handling for handwritten submissions.

---

## [2.0.2] - 2026-10-07

### Patch Fixes
- **Question & Department Form Validation & Scoping**: Enhanced institute context handling, department validation, and question editor stability.

---

## [2.0.1] - 2026-10-06

### Patch Fixes
- **Users Scope & State Restoration**: Fixed state caching issue in View Users component ensuring records strictly reflect active global institute scope.

---

## [2.0.0] - 2026-10-06

### Major Release Highlights
- **Production Architecture**: Complete stabilization of Examination Engine, Automated & Handwritten Evaluation workflows, and Role-Based Access Control (Super Admin, Admin, Candidate).
- **Exam Engine & Analytics**: Real-time test conduction, question shuffling, session locking, and automated score computation.
- **UI & UX Overhaul**: Responsive exam interfaces, live timers, side navigation versioning, and unified admin dashboards.

---

## [1.2.5] - 2026-08-20
- Application version tracking added
- Sidebar & Login UI displays application version
