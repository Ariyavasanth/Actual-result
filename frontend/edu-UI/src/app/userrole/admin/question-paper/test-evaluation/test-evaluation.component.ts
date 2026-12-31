import { Component, OnInit, OnDestroy, ViewChild, ElementRef, ChangeDetectorRef, TemplateRef, ViewContainerRef, HostListener, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { Overlay, OverlayRef, OverlayModule } from '@angular/cdk/overlay';
import { PortalModule, TemplatePortal } from '@angular/cdk/portal';
import { PageMetaService } from 'src/app/shared/services/page-meta.service';
import { AuthService } from 'src/app/home/service/auth.service';
import { LoaderService } from 'src/app/shared/services/loader.service';
import { API_BASE, resolveMediaUrl } from 'src/app/shared/api.config';
import { notify } from 'src/app/shared/global-notify';
import { ConfirmService } from 'src/app/shared/services/confirm.service';
import { AiCreditAlertService } from 'src/app/shared/services/ai-credit-alert.service';
import { Subscription, forkJoin, of } from 'rxjs';
import { catchError, finalize, timeout } from 'rxjs/operators';
import { getInstituteTerminology, InstituteTerminology } from 'src/app/shared/services/institute-terminology.service';
import { MathRenderComponent } from 'src/app/shared/components/math-render/math-render.component';
import * as pdfjsLib from 'pdfjs-dist';

if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'assets/pdf.worker.min.js';
}

export interface ScannedPageItem {
  id: string;
  pageNumber: number;
  status: 'scanned' | 'ready';
  dataUrl?: string;
  blob?: Blob;
  thumbnailUrl?: string;
  timestamp?: number;
}

export interface PaperPageItem {
  pageId: string;
  batchId?: string;
  segmentIndex?: number;
  sourceFileName: string;
  pageNumber: number;
  thumbnailUrl: string;
  file?: File;
  isMatched: boolean;
  assignedUserId?: string;
  assignedStudentName?: string;
  assignedRollNo?: string;
  matchedBy?: string;
  selected?: boolean;
  isScanning?: boolean;
  bulkItemId?: number;
}

export interface StudentEvaluation {
  sno: number;
  user_id?: string;
  name: string;
  rollNo: string;
  pagesInfo: string;
  missingPagesWarning?: string;
  status: 'Manual Reviewed' | 'Need to Check' | 'AI Evaluated' | 'Not Evaluated' | 'Completed' | 'evaluated' | 'Evaluating...' | 'Failed';
  marks: string;
  result?: 'Pass' | 'Fail' | null;
  actionText: string;
  actionClass: string;
  scannedPagesData?: ScannedPageItem[];
  matchedFile?: string;
  matchedBy?: string;
  isMatched?: boolean;
  rawFile?: File;
  isUploaded?: boolean;
  thumbnailUrl?: string;
  subPdfFile?: string;
  splitSegment?: MultiStudentSplitSegment;
  splitBatchId?: string;
  assignedPages?: PaperPageItem[];
  isRemoving?: boolean;
  isQueued?: boolean;
  isEvaluating?: boolean;
  completedQuestions?: number;
  totalQuestions?: number;
  detectedPages?: number;
  totalDetectPages?: number;
  detectedQuestionsCount?: number;
  failureReason?: string;
  isStopping?: boolean;
}

export interface MultiStudentSplitSegment {
  segment_index: number;
  start_page: number;
  end_page: number;
  page_numbers?: number[];
  total_pages: number;
  user_id?: string;
  student_name: string;
  roll_no: string;
  is_matched: boolean;
  confidence: number;
  matched_by: string;
  thumbnail_url: string;
  sub_pdf_file?: string;
  gcs_path?: string;
  batch_id?: string;
}

export interface MultiPdfBatchCard {
  id: string;
  file: File;
  fileName: string;
  fileSizeBytes: number;
  fileSizeLabel: string;
  batchId?: string;
  status: 'queued' | 'scanning' | 'completed' | 'error';
  errorMessage?: string;
  totalPages: number;
  segments: MultiStudentSplitSegment[];
  identifiedCount: number;
  unmatchedCount: number;
  pollInterval?: any;
  uploadSub?: Subscription | null;
}

export interface MultiStudentSplitBatch {
  batch_id: string;
  total_pages: number;
  total_students: number;
  identified_count: number;
  unmatched_count: number;
  segments: MultiStudentSplitSegment[];
  credit_estimation?: {
    status: boolean;
    has_allocation: boolean;
    total_students: number;
    total_pages: number;
    estimated_tokens: number;
    available_credits: number;
    minimum_reserve: number;
    usable_credits: number;
    has_sufficient: boolean;
    feasible_count: number;
    pending_count: number;
    feasible_user_ids: string[];
    pending_user_ids: string[];
  };
}

export interface StudentLiveProgress {
  userId: string;
  studentName: string;
  rollNo: string;
  status: 'Waiting' | 'Evaluating' | 'Completed' | 'Failed';
  statusPhase: string;
  totalQuestions: number;
  completedQuestions: number;
  failedQuestions?: number;
  detectedPages?: number;
  totalDetectPages?: number;
  detectedQuestionsCount?: number;
  progressPercent: number;
  isExpanded: boolean;
  questions: Array<{
    questionId?: string;
    number: number | string;
    status: 'Waiting' | 'Evaluating' | 'Evaluated' | 'Failed';
    marks?: string | number;
  }>;
}

export interface BulkFileItem {
  id: number;
  fileName: string;
  studentName: string;
  matchedBy: string;
  isMatched: boolean;
  isScanning?: boolean;
  pagesInfo: string;
  isPageWarning?: boolean;
  aiStatus: 'Manual Reviewed' | 'Need to Check' | 'AI Evaluated' | 'Waiting' | 'Completed' | 'Evaluating...' | 'Failed';
  evaluation: string;
  actionText: string;
  actionClass: string;
  selectedStudent?: string;
  selectedUserId?: string;
  file?: File;
  isUploaded?: boolean;
  thumbnailUrl?: string;
  subPdfFile?: string;
  segmentData?: MultiStudentSplitSegment;
  splitBatchId?: string;
}

export interface EditablePaperPageItem {
  localId: string;
  kind: 'existing' | 'new';
  pageId?: string;
  originalPageNumber?: number;
  thumbnailUrl: string;
  fileKey?: string;
  file?: File;
  sourcePage?: number;
  label?: string;
  imageLoaded?: boolean;
  imageError?: boolean;
}

@Component({
  selector: 'app-test-evaluation',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    MatIconModule,
    MatTooltipModule,
    MatSelectModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCheckboxModule,
    OverlayModule,
    PortalModule,
    MathRenderComponent,
  ],
  templateUrl: './test-evaluation.component.html',
  styleUrls: ['./test-evaluation.component.scss']
})
export class TestEvaluationComponent implements OnInit, OnDestroy {
  resolveMediaUrl = resolveMediaUrl;
  scannerVideoRef?: ElementRef<HTMLVideoElement>;
  private scannerVideoElement?: HTMLVideoElement;

  @ViewChild('scannerVideo') set scannerVideo(element: ElementRef<HTMLVideoElement> | undefined) {
    this.scannerVideoRef = element;
    this.scannerVideoElement = element?.nativeElement;
    if (this.scannerVideoElement && this.mediaStream && this.isCameraStreaming) {
      this.attachStreamToVideo();
    }
  }

  @ViewChild('filtersBtn') filtersBtn?: ElementRef;
  @ViewChild('filtersPanel') filtersPanelTpl!: TemplateRef<any>;
  filtersOverlayRef: OverlayRef | null = null;

  instituteFilterSearch = '';
  deptFilterSearch = '';
  teamFilterSearch = '';
  subjectFilterSearch = '';
  testFilterSearch = '';

  get filteredInstitutesList() {
    const q = (this.instituteFilterSearch || '').toLowerCase().trim();
    if (!q) return this.institutes;
    return this.institutes.filter(i => i.name && i.name.toLowerCase().includes(q));
  }

  get filteredClassList() {
    const q = (this.deptFilterSearch || '').toLowerCase().trim();
    if (!q) return this.classList;
    return this.classList.filter(c => c.name && c.name.toLowerCase().includes(q));
  }

  get filteredSectionList() {
    const q = (this.teamFilterSearch || '').toLowerCase().trim();
    const list = this.filtersOverlayRef ? this.draftSectionList : this.sectionList;
    if (!q) return list;
    return list.filter(s => s.name && s.name.toLowerCase().includes(q));
  }

  get filteredSubjectList() {
    const q = (this.subjectFilterSearch || '').toLowerCase().trim();
    if (!q) return this.subjectList;
    return this.subjectList.filter(sub => sub.name && sub.name.toLowerCase().includes(q));
  }

  get filteredExamsList() {
    const q = (this.testFilterSearch || '').toLowerCase().trim();
    const list = this.filtersOverlayRef ? this.draftTestList : this.testList;
    if (!q) return list;
    return list.filter(t => t.title && t.title.toLowerCase().includes(q));
  }

  // ─── Role & Institute State ───
  isSuperAdmin = false;
  loggedInstituteId = '';
  loggedInstituteName = '';
  selectedInstitute = '';
  institutes: Array<{ institute_id: string; name: string; industry_type?: string; industry?: string }> = [];

  get terminology(): InstituteTerminology {
    let industry = '';
    if (this.isSuperAdmin) {
      if (this.selectedInstitute) {
        const inst = this.institutes.find(i => String(i.institute_id) === String(this.selectedInstitute));
        industry = inst?.industry_type || inst?.industry || '';
      }
    } else {
      const u = this.auth.currentUserValue || JSON.parse(sessionStorage.getItem('user') || '{}');
      industry = u?.industry_type || u?.industry || '';
    }
    if (!industry && this.activeInstituteName) {
      const lower = this.activeInstituteName.toLowerCase();
      if (lower.includes('school')) industry = 'School';
      else if (lower.includes('college')) industry = 'College';
    }
    return getInstituteTerminology(industry);
  }

  getTargetInstituteId(): string {
    if (this.selectedInstitute && String(this.selectedInstitute).trim()) {
      return String(this.selectedInstitute).trim();
    }
    const saved = sessionStorage.getItem('test_eval_institute');
    if (saved && String(saved).trim()) {
      return String(saved).trim();
    }
    try {
      const saCtx = sessionStorage.getItem('super_admin_institute_context');
      if (saCtx) {
        const parsed = JSON.parse(saCtx);
        if (parsed?.institute_id && String(parsed.institute_id).trim()) {
          return String(parsed.institute_id).trim();
        }
      }
    } catch (_) {}
    const u = this.auth.currentUserValue || JSON.parse(sessionStorage.getItem('user') || '{}');
    return (u && u.institute_id) ? String(u.institute_id).trim() : '';
  }

  // ─── Filter Selectors State ───
  selectedClass = '';
  selectedSection = '';
  selectedSubject = '';
  selectedExamId = '';
  filterCreatedByMe = false;

  private getCurrentUserIdentifiers(): Set<string> {
    const identifiers = new Set<string>();
    const addFromObj = (u: any) => {
      if (!u || typeof u !== 'object') return;
      [u.user_id, u.id, u.userId, u._id, u.username, u.user_name, u.email]
        .filter((v) => v !== null && v !== undefined && String(v).trim() !== '')
        .forEach((v) => identifiers.add(String(v).trim().toLowerCase()));
    };

    addFromObj(this.auth.currentUserValue);
    try {
      const rawProfile = sessionStorage.getItem('user_profile');
      if (rawProfile) addFromObj(JSON.parse(rawProfile));
      const rawUser = sessionStorage.getItem('user');
      if (rawUser) addFromObj(JSON.parse(rawUser));
    } catch (_) {}

    return identifiers;
  }

  onCreatedByMeChange(): void {
    this.applyExamFilters();
  }

  classList: Array<{ id: string; name: string }> = [];
  allInstituteTeams: Array<{ id: string; name: string; department_id?: string | null; department_name?: string | null }> = [];
  sectionList: Array<{ id: string; name: string }> = [];
  subjectList: Array<{ id: string; name: string }> = [];
  allPublishedExams: Array<any> = [];
  testList: Array<{ exam_id: string; title: string }> = [];
  isLoadingExams = false;

  // Draft state for Filter Popup (only committed on Apply)
  draftInstitute = '';
  draftClass = '';
  draftSection = '';
  draftSubject = '';
  draftExamId = '';
  draftCreatedByMe = false;
  draftSectionList: Array<{ id: string; name: string }> = [];
  draftTestList: Array<{ exam_id: string; title: string }> = [];

  uploadTab: 'user' | 'bulk' = 'bulk';
  searchQuery = '';
  selectedStatus = 'All statuses';
  statusList = ['All statuses', 'AI Evaluated', 'Manual Reviewed', 'Need to Check', 'Not Evaluated'];
  isStudentReadOnly = false;
  studentReviewError = '';

  // Test KPI Summary Data
  testDetails = {
    title: 'Select a published test',
    class: '—',
    section: '—',
    subject: '—',
    totalMarks: '0 marks',
    totalQuestions: '0 questions',
    totalStudents: 0,
    aiEvaluated: 0,
    manualReview: 0,
    needToCheck: 0,
    notEvaluated: 0
  };

  students: StudentEvaluation[] = [];
  filteredStudents: StudentEvaluation[] = [];

  // Bulk Upload File Data
  availableStudents: string[] = ['Choose student'];
  bulkFiles: BulkFileItem[] = [];

  // ─── Multi-Student PDF Bulk Upload & Page-Level Identification State ───
  bulkUploadMode: 'individual' | 'combined_pdf' = 'combined_pdf';
  isSplittingPdf = false;
  splitPdfSubscription: Subscription | null = null;
  splitPollInterval: any = null;
  activeSplitBatchId: string | null = null;
  splitBatchData: MultiStudentSplitBatch | null = null;
  combinedPdfFileName = '';
  multiPdfBatches: MultiPdfBatchCard[] = [];
  isMultiPdfDragOver = false;
  isIndividualBulkDragOver = false;
  paperPages: PaperPageItem[] = [];
  pageViewMode: 'unidentified' | 'student' = 'unidentified';
  activeInspectorStudentId: string | null = null;
  identificationStudentSearch = '';
  isUnidentifiedWorkspaceExpanded = false;
  private lastSyncedUnidentifiedCount: number | null = null;

  // ─── Camera & Scanner State ───
  mediaStream: MediaStream | null = null;
  isCameraStreaming = false;
  cameraError = '';
  availableCameras: Array<{ id: string; label: string }> = [];
  selectedCameraId = '';
  scannedPages: ScannedPageItem[] = [];
  activeScanPageIndex = 0;
  isFlashing = false;
  selectedStudentForScan: StudentEvaluation | null = null;
  isScanModalOpen = false;

  // ─── Attach File Modal State ───
  isAttachModalOpen = false;
  selectedStudentForAttach: StudentEvaluation | null = null;
  selectedFilesList: Array<{ id: string; name: string; size: string; pages: string }> = [];
  uploadedRawFiles: File[] = [];
  isUploading = false;
  isAttachConfirmPopupOpen = false;
  pendingAttachStudent: StudentEvaluation | null = null;
  attachMode: 'replace' | 'add' = 'replace';

  // ─── Confirm Remove Modal State ───
  isConfirmRemoveModalOpen = false;
  studentToRemove: StudentEvaluation | null = null;
  isRemovingSheet = false;

  // ─── Edit/Add Paper Modal State (Per-Student Page Manager) ───
  isEditPaperModalOpen = false;
  editPaperStudent: StudentEvaluation | null = null;
  editablePaperPages: EditablePaperPageItem[] = [];
  deletedExistingPageIds: string[] = [];
  isEditPaperCameraOpen = false;
  isSavingEditPaper = false;
  isEditPaperLoadingPages = false;
  editPaperSaveProgressMsg = '';
  private editPaperFileCounter = 0;
  private editPaperEventSource?: EventSource;

  // ─── Split-View Evaluation State ───
  currentView: 'list' | 'evaluate' =
    typeof window !== 'undefined' && typeof sessionStorage !== 'undefined' && sessionStorage.getItem('test_eval_user_id')
      ? 'evaluate'
      : 'list';
  splitMode: 'split' | 'viewer-expanded' | 'eval-expanded' = 'split';
  evaluatingStudent: StudentEvaluation | null = null;
  evaluationDetails: any = null;
  isLoadingEvaluation = false;
  private evaluationDetailsSub?: Subscription;
  private evaluationDetailsLoadSeq = 0;
  activeSheetPageIndex = 0;
  sheetPageSearch = '';
  private _lastRawPagesRef: any = null;
  private _cachedEvaluationPages: any[] = [];
  private sheetPageOptions: Array<{ page: any; index: number }> = [];
  filteredSheetPages: Array<{ page: any; index: number }> = [];
  zoomLevel = 100;
  sheetRotation = 0;
  activeLocatorQuestionId: string | number | null = null;
  activeAnswerRegion: { page: number; box_2d: [number, number, number, number]; isCommentHighlight?: boolean } | null = null;
  activeReviewCommentKey: string | null = null;
  isOpenedFromReport = false;

  // ── PDF.js Canvas State ──
  @ViewChild('pdfCanvas') pdfCanvasRef?: ElementRef<HTMLCanvasElement>;
  pdfDoc: any = null;
  currentLoadedPdfUrl = '';
  isRenderingPdfPage = false;
  private pdfRenderTask: any = null;

  // ── Drag & Pan (Hand Tool) for Answer Sheet ──
  isPanningSheet = false;
  panX = 0;
  panY = 0;
  private dragStartX = 0;
  private dragStartY = 0;
  evaluationCategoryFilter: 'all' | 'needs_attention' | 'marks_lost' = 'all';
  aiConfidenceThreshold = 80;
  categoryThresholds: Record<string, number> = {
    handwriting_readability: 80,
    crossed_out_answers: 80,
    mcq_option_text_consistency: 80,
    mcq_option_matching: 80,
    answer_page_continuity: 80,
    question_number_identification: 80,
  };
  showNeedsAttentionHelp = false;
  expandedConfidenceQids = new Set<string>();

  private authSubscription?: Subscription;

  // ── Bulk Evaluation Streaming & Bounded Queue State (Stage 3) ──
  isBulkEvaluating = false;
  isStoppingAllBulk = false;
  hasCompletedEvalInSession = false;
  private singleEvalStreams = new Map<string, EventSource>();

  get isAnyEvaluationRunning(): boolean {
    return this.isBulkEvaluating || this.singleEvalStreams.size > 0;
  }

  get isStepperEvaluating(): boolean {
    return (
      this.isBulkEvaluating ||
      this.singleEvalStreams.size > 0 ||
      this.students.some((s) => !!s.isEvaluating || !!s.isQueued)
    );
  }

  get isStepperEvalCompleted(): boolean {
    return (
      !this.isStepperEvaluating &&
      (this.hasCompletedEvalInSession ||
        (this.bulkFiles.length > 0 &&
          !this.isScanningBulkFiles &&
          !this.isSplittingPdf &&
          this.matchedCount > 0 &&
          this.bulkEvaluatedCount === this.matchedCount))
    );
  }

  get isStepperUploadDone(): boolean {
    return this.bulkFiles.length > 0 || this.isStepperEvaluating || this.isStepperEvalCompleted;
  }

  get isStepperIdentifyScanning(): boolean {
    return this.bulkFiles.length > 0 && (this.isScanningBulkFiles || this.isSplittingPdf);
  }

  get isStepperIdentifyDone(): boolean {
    return (
      !this.isStepperIdentifyScanning &&
      ((this.bulkFiles.length > 0 && this.unmatchedCount === 0) ||
        this.isStepperEvaluating ||
        this.isStepperEvalCompleted)
    );
  }

  get stepperEvalTotalCount(): number {
    return Number(this.bulkProgress?.total || 0);
  }

  get stepperEvalCompletedCount(): number {
    const total = this.stepperEvalTotalCount;
    const completed = Number(this.bulkProgress?.completed || 0);
    return total > 0 ? Math.min(completed, total) : 0;
  }

  get shouldShowStopAllButton(): boolean {
    if (this.isBulkEvaluating) return true;
    if (this.singleEvalStreams.size === 0) return false;
    const hasRemainingToEvaluate = this.students.some(
      (s) =>
        !this.isStudentAlreadyEvaluated(s) &&
        s.status !== 'Evaluating...' &&
        !s.isEvaluating &&
        !s.isQueued &&
        !this.isEvaluateDisabled(s)
    );
    return !hasRemainingToEvaluate;
  }

  hasStartedEvaluation = false;
  activeBulkJobId: string | null = null;
  stoppedStudentIds = new Set<string>();
  bulkProgress = {
    total: 0,
    completed: 0,
    failed: 0,
    percentage: 0,
    message: ''
  };
  batchProgressSummary: {
    processed: number;
    total: number;
    failed: number;
    status: 'idle' | 'processing' | 'completed' | 'stopped';
  } = {
    processed: 0,
    total: 0,
    failed: 0,
    status: 'idle'
  };

  private syncBatchProgressFromBulk(statusOverride?: 'processing' | 'completed' | 'stopped'): void {
    const enrolledTotal = this.students.length;
    const evaluatedCount = this.students.filter((s) => this.isStudentAlreadyEvaluated(s)).length;
    const tableFailed = this.students.filter((s) => s.status === 'Failed').length;
    const bulkTotal = Number(this.bulkProgress.total || 0);
    const liveTotal = this.studentLiveList.length;

    const bulkCompleted = Number(this.bulkProgress.completed || 0);
    const liveCompleted = this.studentLiveList.filter((st) => st.status === 'Completed').length;
    const liveFailed = this.studentLiveList.filter((st) => st.status === 'Failed').length;

    const isProcessing = statusOverride === 'processing' || this.isBulkEvaluating;
    let total: number;
    let rawProcessed: number;
    let failed: number;

    if (isProcessing) {
      total = bulkTotal > 0 ? bulkTotal : (liveTotal > 0 ? liveTotal : enrolledTotal);
      rawProcessed = bulkTotal > 0 ? Math.max(bulkCompleted, liveCompleted) : evaluatedCount;
      failed = liveTotal > 0 ? liveFailed : Number(this.bulkProgress.failed || 0);
    } else {
      total = enrolledTotal > 0 ? enrolledTotal : (bulkTotal > 0 ? bulkTotal : liveTotal);
      rawProcessed = evaluatedCount;
      failed = enrolledTotal > 0 ? tableFailed : (liveTotal > 0 ? liveFailed : Number(this.bulkProgress.failed || 0));
    }

    const processed = total > 0 ? Math.min(rawProcessed, total) : rawProcessed;

    this.batchProgressSummary = {
      processed,
      total,
      failed,
      status: statusOverride || (total > 0 ? 'processing' : 'idle')
    };
  }

  private syncSingleEvalBatchSummary(): void {
    const nextStatus = (this.singleEvalStreams.size === 0 && !this.isBulkEvaluating) ? 'completed' : 'processing';
    this.syncBatchProgressFromBulk(nextStatus);
  }

  private refreshBatchSummaryAfterRemoval(removedUserId?: string): void {
    if (this.isBulkEvaluating) return;
    if (removedUserId) {
      this.studentLiveList = this.studentLiveList.filter(
        (st) => String(st.userId) !== String(removedUserId)
      );
    } else {
      this.studentLiveList = [];
    }
    this.bulkProgress = { total: 0, completed: 0, failed: 0, percentage: 0, message: '' };
    if (this.batchProgressSummary.status !== 'idle') {
      if (this.students.some((s) => this.isStudentAlreadyEvaluated(s))) {
        this.syncBatchProgressFromBulk('completed');
      } else {
        this.batchProgressSummary = { processed: 0, total: 0, failed: 0, status: 'idle' };
      }
    }
  }
  isBulkDetailsExpanded: boolean = false;
  studentLiveList: StudentLiveProgress[] = [];

  toggleLiveDetails(): void {
    this.isBulkDetailsExpanded = !this.isBulkDetailsExpanded;
  }

  toggleStudentQuestions(st: StudentLiveProgress): void {
    st.isExpanded = !st.isExpanded;
  }

  formatMarksDisplay(marks: string | undefined | null): string {
    if (!marks || marks === 'Not marked') return '-';
    return String(marks).replace(/\s*\/\s*/g, '/');
  }

  getStudentPercentage(s: StudentEvaluation): string {
    if (
      !s ||
      s.isRemoving ||
      s.isEvaluating ||
      s.isQueued ||
      s.status === 'Evaluating...' ||
      s.status === 'Not Evaluated' ||
      s.status === 'Failed' ||
      !s.marks ||
      s.marks === 'Not marked'
    ) {
      return '-';
    }
    const parts = String(s.marks).split('/');
    const obtained = parseFloat(parts[0]);
    const total =
      parts.length > 1
        ? parseFloat(parts[1])
        : parseFloat(String(this.testDetails?.totalMarks || '').replace(/[^\d.]/g, '')) || 0;
    if (!isNaN(obtained) && !isNaN(total) && total > 0) {
      const pct = Math.round((obtained / total) * 1000) / 10;
      return `${pct}%`;
    }
    return '-';
  }

  getRowEvalProgressPercent(s: StudentEvaluation): number {
    if (!s || !s.isEvaluating) {
      return 0;
    }
    if (s.totalQuestions && s.totalQuestions > 0) {
      const raw = ((s.completedQuestions || 0) / s.totalQuestions) * 100;
      return Math.min(99, Math.round(raw * 100) / 100);
    }
    if (s.totalDetectPages && s.totalDetectPages > 0) {
      const raw = ((s.detectedPages || 0) / s.totalDetectPages) * 100;
      return Math.min(100, Math.round(raw * 100) / 100);
    }
    return 0;
  }

  private applyDetectionProgressUpdate(
    student: StudentEvaluation | undefined,
    liveTarget: StudentLiveProgress | undefined,
    data: any
  ): void {
    const detPages = Math.max(0, Number(data?.detected_pages ?? 0));
    const totPages = Math.max(0, Number(data?.total_detect_pages ?? 0));
    const detQCount = Math.max(0, Number(data?.detected_questions_count ?? 0));

    if (student && (!student.totalQuestions || student.totalQuestions <= 0)) {
      student.status = 'Evaluating...';
      student.isEvaluating = true;
      student.isQueued = false;
      student.detectedPages = detPages;
      student.totalDetectPages = totPages > 0 ? totPages : undefined;
      student.detectedQuestionsCount = detQCount;
    }

    if (liveTarget && (!liveTarget.totalQuestions || liveTarget.totalQuestions <= 0)) {
      liveTarget.status = 'Evaluating';
      liveTarget.detectedPages = detPages;
      liveTarget.totalDetectPages = totPages > 0 ? totPages : undefined;
      liveTarget.detectedQuestionsCount = detQCount;
      liveTarget.statusPhase = data?.status_phase || (totPages > 0 ? `Detecting ${detPages}/${totPages}` : 'Detecting Questions...');
      if (totPages > 0) {
        liveTarget.progressPercent = Math.min(100, Math.round((detPages / totPages) * 100));
      }
    }
  }

  private clearRowDetectionProgress(student?: StudentEvaluation): void {
    if (!student) return;
    student.detectedPages = undefined;
    student.totalDetectPages = undefined;
    student.detectedQuestionsCount = undefined;
  }

  private bulkEvalEventSource?: EventSource;
  private singleEvalEventSource?: EventSource;

  constructor(
    private http: HttpClient,
    private auth: AuthService,
    private loader: LoaderService,
    private pageMeta: PageMetaService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone,
    private overlay: Overlay,
    private vcr: ViewContainerRef,
    private sanitizer: DomSanitizer,
    private route: ActivatedRoute,
    private confirmService: ConfirmService,
    private aiCreditAlert: AiCreditAlertService
  ) {
    this.detectUserRole();
  }

  ngOnInit(): void {
    this.pageMeta.setMeta('Paper Evaluation');
    const routeStudentOnly = Boolean(this.route?.snapshot?.data?.['studentReadOnly']);
    const currentUser = this.auth.currentUserValue || JSON.parse(sessionStorage.getItem('user') || '{}');
    const currentRole = String(currentUser?.role || currentUser?.user_role || sessionStorage.getItem('userRole') || '').toLowerCase();
    const isStudentRole = ['user', 'candidate', 'student', 'learner'].includes(currentRole);
    this.isStudentReadOnly = routeStudentOnly || isStudentRole || this.route?.snapshot?.queryParams?.['student_review'] === 'true';

    // Check query params if navigated from exam-reports or student Paper Test Results
    const qExamId = this.route?.snapshot?.queryParams?.['exam_id'] || this.route?.snapshot?.queryParams?.['schedule_id'];
    const qUserId = this.route?.snapshot?.queryParams?.['user_id'] || this.route?.snapshot?.queryParams?.['student_id'];
    const qAttemptId = this.route?.snapshot?.queryParams?.['attempt_id'] || '';
    const qFromReport = this.route?.snapshot?.queryParams?.['from_report'];
    const qOpenSheet = this.route?.snapshot?.queryParams?.['open_sheet'];

    if (this.isStudentReadOnly) {
      this.pageMeta.setMeta('Paper Test Review');
      this.isOpenedFromReport = true;
      this.currentView = 'evaluate';
      const selfUserId = String(currentUser?.user_id || currentUser?.id || qUserId || '');
      if (qExamId || qAttemptId) {
        this.selectedExamId = String(qExamId || '');
        this.loadEvaluationDetails(String(qExamId || ''), selfUserId, String(qAttemptId || ''));
      } else {
        this.studentReviewError = 'Missing test identifier for review.';
      }
      return;
    }

    const savedJobId = sessionStorage.getItem('activeBulkJobId');
    if (savedJobId) {
      this.activeBulkJobId = savedJobId;
      this.http.get<any>(`${API_BASE}/test-evaluation/evaluation-status/${savedJobId}`).subscribe({
        next: (res) => {
          if (res && res.status && res.data) {
            const d = res.data;
            if (d.status !== 'in_progress') {
              sessionStorage.removeItem('activeBulkJobId');
              this.activeBulkJobId = null;
              return;
            }
            this.bulkProgress.total = d.total || 0;
            this.bulkProgress.completed = d.completed || 0;
            this.bulkProgress.failed = d.failed || 0;
            this.bulkProgress.percentage = d.percentage || 0;
            if (Array.isArray(d.students)) {
              this.studentLiveList = d.students.map((stData: any) => {
                const totalQ = stData.total_questions || (stData.questions ? stData.questions.length : 0);
                const compQ = stData.completed_questions || (stData.status === 'completed' ? totalQ : 0);
                const detP = Number(stData.detected_pages || 0);
                const totDetP = Number(stData.total_detect_pages || 0);
                const pct = totalQ > 0
                  ? Math.round((compQ / totalQ) * 100)
                  : (totDetP > 0 ? Math.round((detP / totDetP) * 100) : 0);
                return {
                  userId: String(stData.user_id),
                  studentName: stData.student_name || 'Student',
                  rollNo: stData.roll_no || '',
                  status: stData.status === 'completed' ? 'Completed' : (stData.status === 'evaluating' ? 'Evaluating' : (stData.status === 'failed' ? 'Failed' : 'Waiting')),
                  statusPhase: stData.status_phase || 'Paused – Awaiting AI credits',
                  totalQuestions: totalQ,
                  completedQuestions: compQ,
                  failedQuestions: stData.failed_questions || 0,
                  detectedPages: detP,
                  totalDetectPages: totDetP > 0 ? totDetP : undefined,
                  detectedQuestionsCount: Number(stData.detected_questions_count || 0),
                  progressPercent: pct,
                  isExpanded: false,
                  questions: Array.isArray(stData.questions) ? stData.questions.map((q: any) => ({
                    questionId: q.question_id ? String(q.question_id) : undefined,
                    number: q.number,
                    status: q.status || 'Waiting',
                    marks: q.marks
                  })) : []
                };
              });
            }
            if (d.status === 'paused_insufficient_credits') {
              this.isBulkEvaluating = false;
              this.bulkProgress.message = 'Evaluation paused: Insufficient AI credits. Recharge credits to resume.';
            } else if (d.status === 'in_progress') {
              this.isBulkEvaluating = true;
              this.syncBatchProgressFromBulk('processing');
              this.startEvaluationEventStream(savedJobId);
            }
            this.cdr.detectChanges();
          }
        }
      });
    }
    this.loadAIConfidenceThreshold();

    if (qFromReport === 'true' || qFromReport === true || qOpenSheet === 'true' || qOpenSheet === true) {
      this.isOpenedFromReport = true;
    }
    if (qExamId && qUserId) {
      sessionStorage.setItem('test_eval_exam_id', String(qExamId));
      sessionStorage.setItem('test_eval_user_id', String(qUserId));
    }

    // If refreshing while on student evaluation review, restore immediately without falling back to list
    const savedExamId = sessionStorage.getItem('test_eval_exam_id');
    const savedUserId = sessionStorage.getItem('test_eval_user_id');
    const savedStudentRaw = sessionStorage.getItem('test_eval_student');
    const savedMetaRaw = sessionStorage.getItem('test_eval_meta');

    if (savedExamId && savedUserId) {
      this.selectedExamId = savedExamId;
      this.currentView = 'evaluate';
      if (savedStudentRaw) {
        try {
          this.evaluatingStudent = JSON.parse(savedStudentRaw);
        } catch (e) { }
      }
      if (savedMetaRaw) {
        try {
          this.testDetails = { ...this.testDetails, ...JSON.parse(savedMetaRaw) };
        } catch (e) { }
      }
      this.loadEvaluationDetails(savedExamId, savedUserId, String(qAttemptId || ''));
    }

    const savedClass = sessionStorage.getItem('test_eval_class');
    const savedSection = sessionStorage.getItem('test_eval_section');
    const savedSubject = sessionStorage.getItem('test_eval_subject');
    if (savedClass && savedClass !== 'ALL') this.selectedClass = savedClass;
    if (savedSection) this.selectedSection = savedSection;
    if (savedSubject && savedSubject !== 'ALL') this.selectedSubject = savedSubject;

    this.initFilterCascade();
  }

  loadAIConfidenceThreshold(): void {
    this.http.get<any>(`${API_BASE}/settings/ai-confidence-threshold`).subscribe({
      next: (res) => {
        if (res && res.data) {
          if (res.data.ai_confidence_threshold != null) {
            this.aiConfidenceThreshold = Number(res.data.ai_confidence_threshold);
          }
          if (res.data.confidence_category_thresholds && typeof res.data.confidence_category_thresholds === 'object') {
            this.categoryThresholds = {
              ...this.categoryThresholds,
              ...res.data.confidence_category_thresholds,
            };
          }
        }
      },
      error: (err) => {
        console.warn('Could not load AI confidence threshold:', err);
      }
    });
  }

  ngOnDestroy(): void {
    this.closeAnswerSheetPreview();
    this.stopCameraStream();
    if (this.pdfDoc) {
      try {
        this.pdfDoc.destroy();
      } catch { }
      this.pdfDoc = null;
    }
    if (this.bulkEvalEventSource) {
      this.bulkEvalEventSource.close();
      this.bulkEvalEventSource = undefined;
    }
    if (this.singleEvalEventSource) {
      this.singleEvalEventSource.close();
      this.singleEvalEventSource = undefined;
    }
    if (this.evalProgressInterval) {
      clearInterval(this.evalProgressInterval);
      this.evalProgressInterval = null;
    }
    if (this.splitPollInterval) {
      clearInterval(this.splitPollInterval);
      this.splitPollInterval = null;
    }
    for (const card of this.multiPdfBatches) {
      if (card.pollInterval) {
        clearInterval(card.pollInterval);
        card.pollInterval = null;
      }
      if (card.uploadSub) {
        card.uploadSub.unsubscribe();
        card.uploadSub = null;
      }
    }
    if (this.authSubscription) {
      this.authSubscription.unsubscribe();
    }
    this.closeFiltersOverlay();
  }

  private detectUserRole(): void {
    try {
      const currentUser = this.auth.currentUserValue || JSON.parse(sessionStorage.getItem('user') || '{}');
      const role = (currentUser?.role || currentUser?.user_role || '').toLowerCase();
      this.isSuperAdmin = ['super_admin', 'superadmin', 'super-admin'].includes(role);
      this.loggedInstituteId = currentUser?.institute_id || currentUser?.institute || '';
      this.loggedInstituteName = currentUser?.institute_name || currentUser?.instituteName || 'My Institute';

      if (!this.isSuperAdmin && this.loggedInstituteId) {
        this.selectedInstitute = this.loggedInstituteId;
      }
    } catch (e) {
      this.isSuperAdmin = false;
    }

    this.authSubscription = this.auth.user$.subscribe((user: any) => {
      if (user) {
        const role = (user.role || user.user_role || '').toLowerCase();
        this.isSuperAdmin = ['super_admin', 'superadmin', 'super-admin'].includes(role);
        if (!this.isSuperAdmin && user.institute_id) {
          this.loggedInstituteId = user.institute_id;
          this.loggedInstituteName = user.institute_name || this.loggedInstituteName;
          this.selectedInstitute = this.loggedInstituteId;
        }
      }
    });
  }

  get activeInstituteId(): string {
    return this.isSuperAdmin ? this.selectedInstitute : this.loggedInstituteId;
  }

  get activeInstituteName(): string {
    if (this.isSuperAdmin) {
      const found = this.institutes.find((i) => String(i.institute_id) === String(this.selectedInstitute));
      return found ? found.name : '';
    }
    return this.loggedInstituteName || '';
  }

  get selectedExamTitle(): string {
    const found = this.testList.find((t) => t.exam_id === this.selectedExamId);
    return found ? found.title : (this.selectedExamId ? (this.testDetails.title || '') : '');
  }

  get selectedTest(): string {
    return this.selectedExamTitle;
  }

  get selectedClassName(): string {
    const c = this.classList.find(x => String(x.id) === String(this.selectedClass));
    if (c && c.id !== 'ALL') return c.name;
    if (this.selectedExamId && this.testDetails?.class && this.testDetails.class !== '—' && this.testDetails.class !== this.terminology.deptLabel) {
      return this.testDetails.class;
    }
    return '';
  }

  get selectedSectionName(): string {
    if (this.selectedSection === 'ALL') {
      return `All ${this.terminology.teamPlural}`;
    }
    const s = this.sectionList.find(x => String(x.id) === String(this.selectedSection));
    if (s && s.id !== 'ALL') return s.name;
    if (this.selectedExamId && this.testDetails?.section && this.testDetails.section !== '—' && this.testDetails.section !== this.terminology.teamLabel) {
      return this.testDetails.section;
    }
    return '';
  }

  get selectedSubjectName(): string {
    const s = this.subjectList.find(x => String(x.id) === String(this.selectedSubject));
    if (s && s.id !== 'ALL') return s.name;
    if (this.selectedExamId && this.testDetails?.subject && this.testDetails.subject !== '—' && this.testDetails.subject !== 'General') {
      return this.testDetails.subject;
    }
    return '';
  }

  get hasAppliedFilters(): boolean {
    return (
      (this.isSuperAdmin && !!this.selectedInstitute) ||
      (this.selectedClass && this.selectedClass !== 'ALL') ||
      !!this.selectedSection ||
      (this.selectedSubject && this.selectedSubject !== 'ALL') ||
      !!this.selectedExamId ||
      this.filterCreatedByMe ||
      (this.selectedStatus && this.selectedStatus !== 'All statuses') ||
      !!(this.searchQuery && this.searchQuery.trim()) ||
      this.bulkFiles.length > 0
    );
  }

  clearAppliedFilters(): void {
    sessionStorage.removeItem('test_eval_institute');
    sessionStorage.removeItem('test_eval_exam_id');
    sessionStorage.removeItem('test_eval_user_id');
    sessionStorage.removeItem('test_eval_student');
    sessionStorage.removeItem('test_eval_meta');
    sessionStorage.removeItem('test_eval_class');
    sessionStorage.removeItem('test_eval_section');
    sessionStorage.removeItem('test_eval_subject');
    this.selectedClass = '';
    this.selectedSection = '';
    this.selectedSubject = '';
    this.selectedExamId = '';
    this.filterCreatedByMe = false;
    this.searchQuery = '';
    this.selectedStatus = 'All statuses';
    this.hasStartedEvaluation = false;
    this.hasCompletedEvalInSession = false;
    this.bulkFiles = [];
    this.multiPdfBatches = [];
    this.splitBatchData = null;
    this.paperPages = [];
    this.pageViewMode = 'unidentified';
    this.activeInspectorStudentId = null;
    this.identificationStudentSearch = '';
    this.isUnidentifiedWorkspaceExpanded = false;
    this.lastSyncedUnidentifiedCount = null;
    this.instituteFilterSearch = '';
    this.deptFilterSearch = '';
    this.teamFilterSearch = '';
    this.subjectFilterSearch = '';
    this.testFilterSearch = '';

    this.draftInstitute = this.selectedInstitute;
    this.draftClass = this.selectedClass;
    this.draftSection = this.selectedSection;
    this.draftSubject = this.selectedSubject;
    this.draftExamId = this.selectedExamId;
    this.draftCreatedByMe = this.filterCreatedByMe;
    this.updateDraftSectionList();
    this.updateDraftTestList();

    if (this.isSuperAdmin) {
      this.selectedInstitute = '';
      this.resetAllDependentDropdowns();
    } else {
      this.filterSectionList();
      this.applyExamFilters();
      this.filterStudents();
      this.resetTestDetails();
      this.recalculateKpiTotals();
    }

    if (this.currentView === 'evaluate') {
      this.closeStudentEvaluation();
    }
  }

  resetAllDependentDropdowns(): void {
    sessionStorage.removeItem('test_eval_exam_id');
    sessionStorage.removeItem('test_eval_user_id');
    sessionStorage.removeItem('test_eval_student');
    sessionStorage.removeItem('test_eval_meta');
    sessionStorage.removeItem('test_eval_class');
    sessionStorage.removeItem('test_eval_section');
    sessionStorage.removeItem('test_eval_subject');
    this.selectedClass = '';
    this.selectedSection = '';
    this.selectedSubject = '';
    this.selectedExamId = '';
    this.classList = [];
    this.sectionList = [];
    this.subjectList = [];
    this.testList = [];
    this.allPublishedExams = [];
    this.allInstituteTeams = [];
    this.students = [];
    this.filteredStudents = [];
    this.hasStartedEvaluation = false;
    this.hasCompletedEvalInSession = false;
    this.bulkFiles = [];
    this.multiPdfBatches = [];
    this.splitBatchData = null;
    this.paperPages = [];
    this.pageViewMode = 'unidentified';
    this.activeInspectorStudentId = null;
    this.identificationStudentSearch = '';
    this.isUnidentifiedWorkspaceExpanded = false;
    this.lastSyncedUnidentifiedCount = null;
    this.resetTestDetails();
    this.recalculateKpiTotals();
  }

  // ─── Filter Cascade Loading Logic ───
  initFilterCascade(): void {
    if (this.isSuperAdmin) {
      this.loadInstitutes();
    } else if (this.loggedInstituteId) {
      this.selectedInstitute = this.loggedInstituteId;
      this.onInstituteSelected(this.loggedInstituteId);
    }
  }

  loadInstitutes(): void {
    this.http.get<any>(`${API_BASE}/get-institute-list`).subscribe({
      next: (res) => {
        const data = res?.data || res || [];
        this.institutes = Array.isArray(data) ? data : [];
        const savedInst = sessionStorage.getItem('test_eval_institute');
        const instToSelect = this.selectedInstitute || savedInst || '';
        if (instToSelect && this.institutes.some(i => String(i.institute_id) === String(instToSelect))) {
          this.selectedInstitute = instToSelect;
          this.onInstituteSelected(this.selectedInstitute);
        } else {
          this.selectedInstitute = '';
          this.resetAllDependentDropdowns();
        }
      },
      error: (err) => {
        console.error('Failed to load institutes:', err);
      }
    });
  }

  onInstituteChange(instituteId: string): void {
    this.selectedInstitute = instituteId;
    if (instituteId) {
      sessionStorage.setItem('test_eval_institute', instituteId);
      this.onInstituteSelected(instituteId);
    } else {
      sessionStorage.removeItem('test_eval_institute');
      this.resetAllDependentDropdowns();
    }
  }

  onInstituteSelected(instituteId: string): void {
    if (!instituteId) {
      this.resetAllDependentDropdowns();
      return;
    }

    const isEvaluating =
      this.currentView === 'evaluate' ||
      (typeof sessionStorage !== 'undefined' && !!sessionStorage.getItem('test_eval_user_id'));
    const hasActiveExam =
      !!this.selectedExamId ||
      (typeof sessionStorage !== 'undefined' && !!sessionStorage.getItem('test_eval_exam_id'));

    if (!isEvaluating && !hasActiveExam) {
      // Reset all dependent filters when manually switching institute in list mode
      this.selectedClass = '';
      this.selectedSection = '';
      this.selectedSubject = '';
      this.selectedExamId = '';
      sessionStorage.removeItem('test_eval_class');
      sessionStorage.removeItem('test_eval_section');
      sessionStorage.removeItem('test_eval_subject');
      this.testList = [];
      this.allPublishedExams = [];
      this.allInstituteTeams = [];
      this.students = [];
      this.filteredStudents = [];
      this.resetTestDetails();
    }

    // Load dependent masters for this institute
    this.loadDepartments(instituteId);
    this.loadTeams(instituteId);
    this.loadSubjects(instituteId);
    this.loadPublishedExams(instituteId);
  }

  openFiltersOverlay(): void {
    if (!this.filtersBtn) return;
    if (this.filtersOverlayRef) {
      try {
        this.filtersOverlayRef.dispose();
      } catch (e) { }
      this.filtersOverlayRef = null;
    }

    this.instituteFilterSearch = '';
    this.deptFilterSearch = '';
    this.teamFilterSearch = '';
    this.subjectFilterSearch = '';
    this.testFilterSearch = '';

    this.draftInstitute = this.selectedInstitute;
    this.draftClass = this.selectedClass;
    this.draftSection = this.selectedSection;
    this.draftSubject = this.selectedSubject;
    this.draftExamId = this.selectedExamId;
    this.draftCreatedByMe = this.filterCreatedByMe;
    this.updateDraftSectionList();
    this.updateDraftTestList();

    const targetEl =
      this.filtersBtn?.nativeElement ||
      (this.filtersBtn as any)?._elementRef?.nativeElement ||
      this.filtersBtn;

    const positionStrategy = this.overlay
      .position()
      .flexibleConnectedTo(targetEl)
      .withPositions([
        { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 8 },
        { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 8 },
      ])
      .withPush(true);

    this.filtersOverlayRef = this.overlay.create({
      positionStrategy,
      hasBackdrop: true,
      backdropClass: 'cdk-overlay-transparent-backdrop',
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
    });
    this.filtersOverlayRef.backdropClick().subscribe(() => this.closeFiltersOverlay());
    this.filtersOverlayRef.keydownEvents().subscribe((ev: any) => {
      if (ev.key === 'Escape') this.closeFiltersOverlay();
    });

    const portal = new TemplatePortal(this.filtersPanelTpl, this.vcr);
    this.filtersOverlayRef.attach(portal);
  }

  closeFiltersOverlay(): void {
    if (this.filtersOverlayRef) {
      try {
        this.filtersOverlayRef.dispose();
      } catch (e) { }
      this.filtersOverlayRef = null;
    }
  }

  private isFilterSelected(value: string | null | undefined): boolean {
    return !!value && value !== 'ALL';
  }

  private isSectionSelected(value: string | null | undefined): boolean {
    return !!value;
  }

  private areMandatoryFiltersSelected(): boolean {
    return (
      (!this.isSuperAdmin || !!this.selectedInstitute) &&
      this.isFilterSelected(this.selectedClass) &&
      this.isSectionSelected(this.selectedSection) &&
      this.isFilterSelected(this.selectedSubject)
    );
  }

  applyFiltersPanel(): void {
    if (this.isSuperAdmin && !this.draftInstitute) {
      notify('Please select an Institute.', 'error');
      return;
    }
    if (!this.isFilterSelected(this.draftClass)) {
      notify(`Please select a ${this.terminology.deptLabel}.`, 'error');
      return;
    }
    if (!this.isSectionSelected(this.draftSection)) {
      notify(`Please select a ${this.terminology.teamLabel}.`, 'error');
      return;
    }
    if (!this.isFilterSelected(this.draftSubject)) {
      notify('Please select a Subject.', 'error');
      return;
    }
    if (!this.draftExamId) {
      notify('Please select a Test.', 'error');
      return;
    }

    this.selectedInstitute = this.draftInstitute;
    this.selectedClass = this.draftClass;
    this.selectedSection = this.draftSection;
    this.selectedSubject = this.draftSubject;
    this.selectedExamId = this.draftExamId;
    this.filterCreatedByMe = this.draftCreatedByMe;

    if (this.isSuperAdmin && this.selectedInstitute) {
      sessionStorage.setItem('test_eval_institute', this.selectedInstitute);
    }
    sessionStorage.setItem('test_eval_class', this.selectedClass);
    sessionStorage.setItem('test_eval_section', this.selectedSection);
    sessionStorage.setItem('test_eval_subject', this.selectedSubject);
    sessionStorage.setItem('test_eval_exam_id', this.selectedExamId);

    this.closeFiltersOverlay();
    this.filterSectionList();
    this.applyExamFilters();
    this.filterStudents();
  }

  resetFiltersAndReload(): void {
    this.instituteFilterSearch = '';
    this.deptFilterSearch = '';
    this.teamFilterSearch = '';
    this.subjectFilterSearch = '';
    this.testFilterSearch = '';

    this.draftInstitute = this.selectedInstitute;
    this.draftClass = this.selectedClass;
    this.draftSection = this.selectedSection;
    this.draftSubject = this.selectedSubject;
    this.draftExamId = this.selectedExamId;
    this.draftCreatedByMe = this.filterCreatedByMe;
    this.updateDraftSectionList();
    this.updateDraftTestList();
    this.clearAppliedFilters();
    this.closeFiltersOverlay();
  }

  stopFilterSearchEvent(event: Event): void {
    event.stopPropagation();
  }

  removeAppliedFilter(key: string): void {
    switch (key) {
      case 'institute':
        if (this.isSuperAdmin) {
          sessionStorage.removeItem('test_eval_institute');
          sessionStorage.removeItem('test_eval_exam_id');
          sessionStorage.removeItem('test_eval_user_id');
          sessionStorage.removeItem('test_eval_student');
          sessionStorage.removeItem('test_eval_meta');
          this.selectedInstitute = '';
          this.resetAllDependentDropdowns();
        }
        break;
      case 'class':
      case 'department':
        this.selectedClass = '';
        this.selectedSection = '';
        this.selectedExamId = '';
        sessionStorage.removeItem('test_eval_class');
        sessionStorage.removeItem('test_eval_section');
        sessionStorage.removeItem('test_eval_exam_id');
        sessionStorage.removeItem('test_eval_user_id');
        sessionStorage.removeItem('test_eval_student');
        sessionStorage.removeItem('test_eval_meta');
        this.filterSectionList();
        this.applyExamFilters();
        this.filterStudents();
        break;
      case 'section':
      case 'team':
        this.selectedSection = '';
        this.selectedExamId = '';
        sessionStorage.removeItem('test_eval_section');
        sessionStorage.removeItem('test_eval_exam_id');
        sessionStorage.removeItem('test_eval_user_id');
        sessionStorage.removeItem('test_eval_student');
        sessionStorage.removeItem('test_eval_meta');
        this.applyExamFilters();
        this.filterStudents();
        break;
      case 'subject':
        this.selectedSubject = '';
        this.selectedExamId = '';
        sessionStorage.removeItem('test_eval_subject');
        sessionStorage.removeItem('test_eval_exam_id');
        sessionStorage.removeItem('test_eval_user_id');
        sessionStorage.removeItem('test_eval_student');
        sessionStorage.removeItem('test_eval_meta');
        this.applyExamFilters();
        this.filterStudents();
        break;
      case 'test':
        sessionStorage.removeItem('test_eval_exam_id');
        sessionStorage.removeItem('test_eval_user_id');
        sessionStorage.removeItem('test_eval_student');
        sessionStorage.removeItem('test_eval_meta');
        this.selectedExamId = '';
        this.students = [];
        this.filteredStudents = [];
        this.resetTestDetails();
        this.recalculateKpiTotals();
        break;
      case 'status':
        this.selectedStatus = 'All statuses';
        this.filterStudents();
        break;
      case 'search':
        this.searchQuery = '';
        this.filterStudents();
        break;
      case 'createdByMe':
        this.filterCreatedByMe = false;
        this.applyExamFilters();
        break;
    }
  }

  loadDepartments(instituteId: string): void {
    const url = `${API_BASE}/get-department-list?institute_id=${encodeURIComponent(instituteId)}`;
    this.http.get<any>(url).subscribe({
      next: (res) => {
        const raw = res?.data || res || [];
        const items = Array.isArray(raw) ? raw : [];
        this.classList = items.map((d: any) => ({
          id: String(d.department_id || d.id || d.dept_id || d.name || ''),
          name: String(d.name || d.department_name || d.department || d || '')
        })).filter((x: any) => !!x.name);
        this.filterSectionList();
      },
      error: (err) => {
        console.error('Failed to load departments/classes:', err);
        this.classList = [];
      }
    });
  }

  loadTeams(instituteId: string): void {
    const url = `${API_BASE}/get-teams-list?institute_id=${encodeURIComponent(instituteId)}`;
    this.http.get<any>(url).subscribe({
      next: (res) => {
        const raw = res?.data || res || [];
        const items = Array.isArray(raw) ? raw : [];
        this.allInstituteTeams = items.map((t: any) => ({
          id: String(t.team_id || t.id || t.teamId || t.name || ''),
          name: String(t.name || t.team_name || t.team || t || ''),
          department_id: t.department_id != null ? String(t.department_id) : (t.dept_id != null ? String(t.dept_id) : null),
          department_name: t.department_name || t.department || null
        })).filter((s: any) => !!s.name);
        this.filterSectionList();
      },
      error: (err) => {
        console.error('Failed to load teams/sections:', err);
        this.allInstituteTeams = [];
        this.sectionList = [];
      }
    });
  }

  loadSubjects(instituteId: string): void {
    const url = `${API_BASE}/get-subject-list?institute_id=${encodeURIComponent(instituteId)}`;
    this.http.get<any>(url).subscribe({
      next: (res) => {
        const raw = res?.data || res || [];
        const items = Array.isArray(raw) ? raw : [];
        this.subjectList = items.map((s: any) => ({
          id: String(s.subject_id || s.id || s.subjectId || s.name || ''),
          name: String(s.subject_name || s.name || s.title || s || '')
        })).filter((x: any) => !!x.name);
      },
      error: (err) => {
        console.error('Failed to load subjects:', err);
        this.subjectList = [];
      }
    });
  }

  filterSectionList(): void {
    if (!this.isFilterSelected(this.selectedClass)) {
      this.sectionList = [];
      this.selectedSection = '';
      return;
    }

    // Find matching class name if department_name is used
    const selectedClassObj = this.classList.find(c => String(c.id) === String(this.selectedClass));
    const selectedClassName = (selectedClassObj?.name || '').toLowerCase().trim();

    const filtered = this.allInstituteTeams.filter((t) => {
      const teamDeptId = t.department_id ? String(t.department_id) : '';
      const teamDeptName = t.department_name ? t.department_name.toLowerCase().trim() : '';

      if (teamDeptId && teamDeptId === String(this.selectedClass)) return true;
      if (selectedClassName && teamDeptName && teamDeptName === selectedClassName) return true;
      return false;
    });

    this.sectionList = filtered.map(t => ({ id: t.id, name: t.name }));

    // If current selectedSection is no longer in sectionList (once departments are loaded), reset to ''
    if (this.classList.length > 0 && this.selectedSection && this.selectedSection !== 'ALL' && !this.sectionList.some(s => s.id === this.selectedSection)) {
      this.selectedSection = '';
    }
  }

  loadPublishedExams(instituteId: string, forDraft = false): void {
    this.isLoadingExams = true;
    const schedUrl = API_BASE + '/get-paper-schedules?summary_only=true&institute_id=' + encodeURIComponent(instituteId);
    this.http.get<any>(schedUrl).subscribe({
      next: (res) => {
        const raw = res?.data || res || [];
        const paperSchedules = (Array.isArray(raw) ? raw : []).map((s: any) => ({
          ...s,
          test_id: s.schedule_id || s.test_id,
          exam_id: s.schedule_id || s.exam_id,
          title: s.title || s.scheduler_name || '',
          published: 1,
        }));
        const legacyUrl = API_BASE + '/get-exams-details?test_mode=paper&published=1&summary_only=true&institute_id=' + encodeURIComponent(instituteId);
        this.http.get<any>(legacyUrl).subscribe({
          next: (legacyRes) => {
            this.isLoadingExams = false;
            const legacyRaw = legacyRes?.data || legacyRes || [];
            const legacyExams = (Array.isArray(legacyRaw) ? legacyRaw : []).filter(
              (e: any) => e.published === 1 || e.published === true
            );
            const combined = [...paperSchedules];
            const seen = new Set(paperSchedules.map((s: any) => String(s.schedule_id || s.test_id)));
            for (const leg of legacyExams) {
              const lid = String(leg.exam_id || leg.test_id || leg.id);
              if (!seen.has(lid)) {
                seen.add(lid);
                combined.push(leg);
              }
            }
            this.allPublishedExams = this.sortExamsByCreatedDateDesc(combined);
            if (forDraft) {
              this.updateDraftTestList();
            } else {
              this.applyExamFilters();
            }
          },
          error: () => {
            this.isLoadingExams = false;
            this.allPublishedExams = this.sortExamsByCreatedDateDesc(paperSchedules);
            if (forDraft) {
              this.updateDraftTestList();
            } else {
              this.applyExamFilters();
            }
          }
        });
      },
      error: (err) => {
        console.error('[loadPublishedExams] /get-paper-schedules failed:', err);
        const legacyUrl = API_BASE + '/get-exams-details?test_mode=paper&published=1&summary_only=true&institute_id=' + encodeURIComponent(instituteId);
        this.http.get<any>(legacyUrl).subscribe({
          next: (legacyRes) => {
            this.isLoadingExams = false;
            const legacyRaw = legacyRes?.data || legacyRes || [];
            this.allPublishedExams = this.sortExamsByCreatedDateDesc(
              (Array.isArray(legacyRaw) ? legacyRaw : []).filter(
                (e: any) => e.published === 1 || e.published === true
              )
            );
            if (forDraft) {
              this.updateDraftTestList();
            } else {
              this.applyExamFilters();
            }
          },
          error: () => {
            this.isLoadingExams = false;
            this.allPublishedExams = [];
            if (forDraft) {
              this.updateDraftTestList();
            } else {
              this.applyExamFilters();
            }
          }
        });
      }
    });
  }

  onDraftInstituteChange(instituteId: string): void {
    this.draftInstitute = instituteId;
    this.draftClass = '';
    this.draftSection = '';
    this.draftSubject = '';
    this.draftExamId = '';
    this.draftSectionList = [];
    this.draftTestList = [];
    if (instituteId) {
      this.loadDepartments(instituteId);
      this.loadTeams(instituteId);
      this.loadSubjects(instituteId);
      this.loadPublishedExams(instituteId, true);
    }
  }

  onDraftClassChange(classId: string): void {
    this.draftClass = classId;
    this.draftSection = '';
    this.draftExamId = '';
    this.updateDraftSectionList();
    this.updateDraftTestList();
  }

  onDraftSectionChange(sectionId: string): void {
    this.draftSection = sectionId;
    this.draftExamId = '';
    this.updateDraftTestList();
  }

  onDraftSubjectChange(subjectId: string): void {
    this.draftSubject = subjectId;
    this.draftExamId = '';
    this.updateDraftTestList();
  }

  onDraftCreatedByMeChange(): void {
    this.updateDraftTestList();
  }

  updateDraftSectionList(): void {
    if (!this.isFilterSelected(this.draftClass)) {
      this.draftSectionList = [];
      this.draftSection = '';
      return;
    }
    const selectedClassObj = this.classList.find(c => String(c.id) === String(this.draftClass));
    const selectedClassName = (selectedClassObj?.name || '').toLowerCase().trim();
    const filtered = this.allInstituteTeams.filter((t) => {
      const teamDeptId = t.department_id ? String(t.department_id) : '';
      const teamDeptName = t.department_name ? t.department_name.toLowerCase().trim() : '';
      if (teamDeptId && teamDeptId === String(this.draftClass)) return true;
      if (selectedClassName && teamDeptName && teamDeptName === selectedClassName) return true;
      return false;
    });
    this.draftSectionList = filtered.map(t => ({ id: t.id, name: t.name }));
    if (this.classList.length > 0 && this.draftSection && this.draftSection !== 'ALL' && !this.draftSectionList.some(s => s.id === this.draftSection)) {
      this.draftSection = '';
    }
  }

  private getExamCreatedTimestamp(exam: any): number {
    if (!exam) return 0;
    const rawDate = exam.created_date || exam.created_at || exam.start_time || exam.exam_date;
    if (rawDate) {
      const parsed = Date.parse(String(rawDate));
      if (!isNaN(parsed)) return parsed;
    }
    return 0;
  }

  private sortExamsByCreatedDateDesc(list: any[]): any[] {
    return [...list].sort((a, b) => this.getExamCreatedTimestamp(b) - this.getExamCreatedTimestamp(a));
  }

  updateDraftTestList(): void {
    const ready =
      (!this.isSuperAdmin || !!this.draftInstitute) &&
      this.isFilterSelected(this.draftClass) &&
      this.isSectionSelected(this.draftSection) &&
      this.isFilterSelected(this.draftSubject);

    if (!ready) {
      this.draftTestList = [];
      this.draftExamId = '';
      return;
    }

    let filtered = [...this.allPublishedExams];

    const selClassId = String(this.draftClass).trim().toLowerCase();
    const selClassName = (this.classList.find(c => String(c.id).trim().toLowerCase() === selClassId)?.name || '').trim().toLowerCase();
    filtered = filtered.filter((e) => {
      const depts = (e.departments || []).map((d: any) => String(d).trim().toLowerCase());
      return depts.includes(selClassId) || (!!selClassName && depts.includes(selClassName));
    });

    if (this.draftSection === 'ALL') {
      const allowedTokens = new Set<string>();
      for (const s of this.draftSectionList) {
        if (s.id) allowedTokens.add(String(s.id).trim().toLowerCase());
        if (s.name) allowedTokens.add(String(s.name).trim().toLowerCase());
      }
      filtered = filtered.filter((e) => {
        const teams = (e.teams || []).map((t: any) => String(t).trim().toLowerCase());
        return teams.length === 0 || teams.some((t: string) => allowedTokens.has(t));
      });
    } else {
      const selSecId = String(this.draftSection).trim().toLowerCase();
      const selSecName = (this.draftSectionList.find(s => String(s.id).trim().toLowerCase() === selSecId)?.name || '').trim().toLowerCase();
      filtered = filtered.filter((e) => {
        const teams = (e.teams || []).map((t: any) => String(t).trim().toLowerCase());
        return teams.includes(selSecId) || (!!selSecName && teams.includes(selSecName));
      });
    }

    const selSubjId = String(this.draftSubject).trim().toLowerCase();
    const selSubjName = (this.subjectList.find(s => String(s.id).trim().toLowerCase() === selSubjId)?.name || '').trim().toLowerCase();
    filtered = filtered.filter((e) => {
      const eSubjId = String(e.subject_id || '').trim().toLowerCase();
      const eSubjName = String(e.subject_name || '').trim().toLowerCase();
      if (!eSubjId && !eSubjName) return true;
      return (!!eSubjId && eSubjId === selSubjId) || (!!eSubjName && (eSubjName === selSubjId || (!!selSubjName && eSubjName === selSubjName)));
    });

    if (this.draftCreatedByMe) {
      const myIds = this.getCurrentUserIdentifiers();
      if (myIds.size > 0) {
        filtered = filtered.filter((e) => {
          const creator = e.schedule_id
            ? String(e.paper_created_by ?? '').trim().toLowerCase()
            : String(e.paper_created_by ?? e.created_by ?? '').trim().toLowerCase();
          return !!creator && myIds.has(creator);
        });
      } else {
        filtered = [];
      }
    }

    filtered = this.sortExamsByCreatedDateDesc(filtered);
    this.draftTestList = filtered.map((e) => ({ exam_id: e.exam_id, title: e.title }));
    if (this.draftExamId && !this.draftTestList.some(t => String(t.exam_id) === String(this.draftExamId))) {
      this.draftExamId = '';
    }
  }

  onClassChange(classId: string): void {
    this.selectedClass = classId;
    if (this.isFilterSelected(classId)) {
      sessionStorage.setItem('test_eval_class', classId);
    } else {
      sessionStorage.removeItem('test_eval_class');
    }
    this.selectedSection = '';
    this.selectedExamId = '';
    sessionStorage.removeItem('test_eval_section');
    sessionStorage.removeItem('test_eval_exam_id');
    this.filterSectionList();
    this.applyExamFilters();
  }

  onSectionChange(sectionId: string): void {
    this.selectedSection = sectionId;
    if (this.isFilterSelected(sectionId)) {
      sessionStorage.setItem('test_eval_section', sectionId);
    } else {
      sessionStorage.removeItem('test_eval_section');
    }
    this.selectedExamId = '';
    sessionStorage.removeItem('test_eval_exam_id');
    this.applyExamFilters();
  }

  onSubjectChange(subjectId: string): void {
    this.selectedSubject = subjectId;
    if (this.isFilterSelected(subjectId)) {
      sessionStorage.setItem('test_eval_subject', subjectId);
    } else {
      sessionStorage.removeItem('test_eval_subject');
    }
    this.selectedExamId = '';
    sessionStorage.removeItem('test_eval_exam_id');
    this.applyExamFilters();
  }

  applyExamFilters(): void {
    if (!this.areMandatoryFiltersSelected()) {
      this.testList = [];
      if (this.currentView !== 'evaluate' && !(typeof sessionStorage !== 'undefined' && sessionStorage.getItem('test_eval_user_id'))) {
        this.selectedExamId = '';
        this.students = [];
        this.filteredStudents = [];
        this.resetTestDetails();
        this.recalculateKpiTotals();
      }
      return;
    }

    let filtered = [...this.allPublishedExams];

    // Filter by Class / Department
    if (this.isFilterSelected(this.selectedClass)) {
      const selClassId = String(this.selectedClass).trim().toLowerCase();
      const selClassName = (
        this.classList.find((c) => String(c.id).trim().toLowerCase() === selClassId)?.name || ''
      ).trim().toLowerCase();
      filtered = filtered.filter((e) => {
        const depts = (e.departments || []).map((d: any) => String(d).trim().toLowerCase());
        return depts.includes(selClassId) || (!!selClassName && depts.includes(selClassName));
      });
    }

    // Filter by Section / Team
    if (this.selectedSection === 'ALL') {
      const allowedTokens = new Set<string>();
      for (const s of this.sectionList) {
        if (s.id) allowedTokens.add(String(s.id).trim().toLowerCase());
        if (s.name) allowedTokens.add(String(s.name).trim().toLowerCase());
      }
      filtered = filtered.filter((e) => {
        const teams = (e.teams || []).map((t: any) => String(t).trim().toLowerCase());
        return teams.length === 0 || teams.some((t: string) => allowedTokens.has(t));
      });
    } else if (this.isFilterSelected(this.selectedSection)) {
      const selSecId = String(this.selectedSection).trim().toLowerCase();
      const selSecName = (
        this.sectionList.find((s) => String(s.id).trim().toLowerCase() === selSecId)?.name || ''
      ).trim().toLowerCase();
      filtered = filtered.filter((e) => {
        const teams = (e.teams || []).map((t: any) => String(t).trim().toLowerCase());
        return teams.includes(selSecId) || (!!selSecName && teams.includes(selSecName));
      });
    }

    // Filter by Subject
    if (this.isFilterSelected(this.selectedSubject)) {
      const selSubjId = String(this.selectedSubject).trim().toLowerCase();
      const selSubjName = (
        this.subjectList.find((s) => String(s.id).trim().toLowerCase() === selSubjId)?.name || ''
      ).trim().toLowerCase();
      filtered = filtered.filter((e) => {
        const eSubjId = String(e.subject_id || '').trim().toLowerCase();
        const eSubjName = String(e.subject_name || '').trim().toLowerCase();
        if (!eSubjId && !eSubjName) {
          return true;
        }
        return (
          (!!eSubjId && eSubjId === selSubjId) ||
          (!!eSubjName && (eSubjName === selSubjId || (!!selSubjName && eSubjName === selSubjName)))
        );
      });
    }

    // Filter strictly by underlying master question paper creator
    if (this.filterCreatedByMe) {
      const myIds = this.getCurrentUserIdentifiers();
      if (myIds.size > 0) {
        filtered = filtered.filter((e) => {
          const creator = e.schedule_id
            ? String(e.paper_created_by ?? '').trim().toLowerCase()
            : String(e.paper_created_by ?? e.created_by ?? '').trim().toLowerCase();
          return !!creator && myIds.has(creator);
        });
      } else {
        filtered = [];
      }
    }

    filtered = this.sortExamsByCreatedDateDesc(filtered);
    this.testList = filtered.map((e) => ({
      exam_id: e.exam_id,
      title: e.title
    }));

    const examToSelect = this.selectedExamId || sessionStorage.getItem('test_eval_exam_id') || '';
    if (this.testList.length > 0 && examToSelect && this.testList.some((t) => String(t.exam_id) === String(examToSelect))) {
      this.onTestChange(examToSelect);
    } else if (this.currentView !== 'evaluate' && !(typeof sessionStorage !== 'undefined' && sessionStorage.getItem('test_eval_user_id'))) {
      this.selectedExamId = '';
      this.students = [];
      this.filteredStudents = [];
      this.resetTestDetails();
      this.recalculateKpiTotals();
    }
  }

  onTestChange(examId: string): void {
    if (String(examId || '') !== String(this.selectedExamId || '')) {
      this.batchProgressSummary = { processed: 0, total: 0, failed: 0, status: 'idle' };
    }
    this.hasStartedEvaluation = false;
    this.hasCompletedEvalInSession = false;
    this.selectedExamId = examId;
    if (!examId) {
      sessionStorage.removeItem('test_eval_exam_id');
      sessionStorage.removeItem('test_eval_user_id');
      this.students = [];
      this.filteredStudents = [];
      this.resetTestDetails();
      this.recalculateKpiTotals();
      return;
    }
    sessionStorage.setItem('test_eval_exam_id', examId);

    const exam = this.allPublishedExams.find((e) => e.exam_id === examId);
    if (!exam) return;

    if (exam.schedule_id && !exam._fullLoaded) {
      exam._fullLoaded = true;
      this.refreshTableOnly();
      return;
    }

    // Resolve Department & Team names
    let deptName = '—';
    if (exam.departments && exam.departments.length > 0) {
      const matchD = this.classList.find((c) => c.id === String(exam.departments[0]));
      deptName = matchD ? matchD.name : this.terminology.deptLabel;
    }
    let teamName = '—';
    if (this.selectedSection === 'ALL') {
      teamName = `All ${this.terminology.teamPlural}`;
    } else if (exam.teams && exam.teams.length > 0) {
      const resolvedNames = Array.from(
        new Set(
          exam.teams
            .map((tid: any) => {
              const matchT =
                this.allInstituteTeams.find((s) => String(s.id) === String(tid)) ||
                this.sectionList.find((s) => String(s.id) === String(tid));
              return matchT ? matchT.name : '';
            })
            .filter(Boolean)
        )
      );
      if (this.sectionList.length > 1 && resolvedNames.length >= this.sectionList.length) {
        teamName = `All ${this.terminology.teamPlural}`;
      } else {
        teamName = resolvedNames.length ? resolvedNames.join(', ') : this.terminology.teamLabel;
      }
    }

    // Auto-sync selected filters from the exam if not set (preserve 'ALL' for section)
    if ((!this.selectedClass || this.selectedClass === 'ALL') && exam.departments && exam.departments.length > 0) {
      this.selectedClass = String(exam.departments[0]);
      sessionStorage.setItem('test_eval_class', this.selectedClass);
    }
    if (!this.selectedSection && exam.teams && exam.teams.length > 0) {
      this.selectedSection = String(exam.teams[0]);
      sessionStorage.setItem('test_eval_section', this.selectedSection);
    }
    if ((!this.selectedSubject || this.selectedSubject === 'ALL') && (exam.subject_id || exam.subject_name)) {
      const subMatch = this.subjectList.find(s => String(s.id) === String(exam.subject_id) || (s.name && exam.subject_name && s.name.toLowerCase() === String(exam.subject_name).toLowerCase()));
      this.selectedSubject = subMatch ? String(subMatch.id) : String(exam.subject_id || '');
      if (this.selectedSubject && this.selectedSubject !== 'ALL') {
        sessionStorage.setItem('test_eval_subject', this.selectedSubject);
      }
    }

    const assigned = exam.assigned_users || [];

    // Populate students list from QuestionPaperUserAssignment with real evaluation data
    const prevStudents = this.students || [];
    this.students = assigned.map((user: any, idx: number) => {
      const pCount = user.pages_count || 0;
      const rawStatus = user.evaluation_status || user.status || '';
      const totalMarksVal = exam.total_marks || 20;
      const scoreVal = user.marks_awarded != null ? user.marks_awarded : (user.score != null ? user.score : null);

      let marksDisplay = 'Not marked';
      const passMarkVal = exam.pass_mark != null ? Number(exam.pass_mark) : 50;
      let resultVal: 'Pass' | 'Fail' | null = null;
      if (scoreVal !== null) {
        marksDisplay = `${scoreVal} / ${totalMarksVal}`;
        if (totalMarksVal > 0) {
          const studentPct = (Number(scoreVal) / Number(totalMarksVal)) * 100;
          resultVal = studentPct >= passMarkVal ? 'Pass' : 'Fail';
        }
      }

      // isDbEvaluated: true only when DB status is genuinely evaluated/reviewed.
      // 'Evaluating...' and 'Failed' from backend mean evaluation is NOT complete.
      const isDbEvaluated =
        rawStatus === 'AI Evaluated' || rawStatus === 'evaluated' || rawStatus === 'Completed' ||
        rawStatus === 'Manual Reviewed' || rawStatus === 'Need to Check';

      let status: StudentEvaluation['status'] = 'Not Evaluated';
      const normStatus = String(rawStatus || '').trim().toLowerCase();
      if (normStatus === 'manual reviewed' || normStatus === 'manual review' || normStatus === 'manual_reviewed' || normStatus === 'manual_review') {
        status = 'Manual Reviewed';
      } else if (normStatus === 'need to check' || normStatus === 'need_to_check') {
        status = 'Need to Check';
      } else if (normStatus === 'evaluating...' || normStatus === 'evaluating') {
        // Backend says evaluation is running (in_progress) — show animation, never marks
        status = 'Evaluating...';
      } else if (normStatus === 'failed') {
        // Backend says evaluation failed — show Failed badge, no marks
        status = 'Failed';
      } else if (isDbEvaluated) {
        status = 'AI Evaluated';
      } else {
        const liveMatch = this.isBulkEvaluating
          ? this.studentLiveList.find((ls) => String(ls.userId) === String(user.user_id))
          : undefined;
        if (liveMatch && (liveMatch.status === 'Evaluating' || liveMatch.status === 'Waiting')) {
          status = 'Evaluating...';
        } else if (liveMatch && liveMatch.status === 'Failed') {
          status = 'Failed';
        } else {
          status = 'Not Evaluated';
        }
      }

      // Check for any staged or matched bulk file for this student
      const prevStudent = prevStudents.find((s) => String(s.user_id) === String(user.user_id));
      if (status === 'AI Evaluated' && prevStudent?.status === 'Manual Reviewed') {
        status = 'Manual Reviewed';
      }
      const matchedBulk = this.bulkFiles.find(
        (bf) => this.doesBulkItemMatchStudent(bf, user.user_id, user.full_name || user.user_name)
      );

      const rawFile = matchedBulk?.file || undefined;
      const isUploaded = (pCount > 0 && isDbEvaluated);
      const matchedFile = (isDbEvaluated || status !== 'Not Evaluated') ? undefined : (matchedBulk?.fileName || undefined);
      const matchedBy = (isDbEvaluated || status !== 'Not Evaluated') ? undefined : (matchedBulk?.matchedBy || undefined);
      const isMatched = !!matchedBulk;
      const pagesInfo = pCount > 0
        ? this.formatPagesInfo(pCount)
        : (matchedBulk?.pagesInfo || this.formatPagesInfo(0));


      const isEvaluated = isDbEvaluated;
      // Derive flags from status resolved above — drives shimmer animation on page load
      const liveMatchForFlags = this.isBulkEvaluating
        ? this.studentLiveList.find((ls) => String(ls.userId) === String(user.user_id))
        : undefined;
      const isQueuedOnLoad = status === 'Evaluating...' && liveMatchForFlags?.status === 'Waiting';
      const isEvaluatingOnLoad = (status === 'Evaluating...');
      // When evaluating, suppress provisional score/result so template shows animation
      const displayMarks = isEvaluatingOnLoad ? 'Not marked' : marksDisplay;
      const displayResult = isEvaluatingOnLoad ? null : resultVal;

      return {
        sno: idx + 1,
        user_id: user.user_id,
        name: user.full_name || user.user_name || `Student ${idx + 1}`,
        rollNo: user.roll_no || user.user_name || `Roll No. ${idx + 1}`,
        pagesInfo: pagesInfo,
        status: status,
        marks: displayMarks,
        result: displayResult,
        actionText: isEvaluated ? 'Review' : (isQueuedOnLoad ? 'Queued...' : (isEvaluatingOnLoad ? 'Evaluating...' : (status === 'Failed' ? 'Retry' : 'Evaluate'))),
        actionClass: isEvaluatingOnLoad ? 'btn-evaluating-pulse' : (status === 'Failed' ? 'btn-retry-danger' : 'btn-solid-blue'),
        rawFile: rawFile,
        isUploaded: isUploaded,
        matchedFile: matchedFile,
        matchedBy: matchedBy,
        isMatched: isMatched,
        splitSegment: (!isDbEvaluated && status === 'Not Evaluated') ? matchedBulk?.segmentData : undefined,
        splitBatchId: (!isDbEvaluated && status === 'Not Evaluated') ? matchedBulk?.splitBatchId : undefined,
        isEvaluating: isEvaluatingOnLoad && !isQueuedOnLoad,
        isQueued: isQueuedOnLoad,
        completedQuestions: isEvaluatingOnLoad ? (liveMatchForFlags?.completedQuestions ?? prevStudent?.completedQuestions) : undefined,
        totalQuestions: isEvaluatingOnLoad ? ((liveMatchForFlags?.totalQuestions && liveMatchForFlags.totalQuestions > 0) ? liveMatchForFlags.totalQuestions : prevStudent?.totalQuestions) : undefined,
        detectedPages: isEvaluatingOnLoad ? (liveMatchForFlags?.detectedPages ?? prevStudent?.detectedPages) : undefined,
        totalDetectPages: isEvaluatingOnLoad ? (liveMatchForFlags?.totalDetectPages ?? prevStudent?.totalDetectPages) : undefined,
        failureReason: status === 'Failed'
          ? this.formatFailureReason(user.error || user.failure_reason || prevStudent?.failureReason)
          : undefined
      };
    });

    let savedMeta: any = {};
    try {
      savedMeta = JSON.parse(sessionStorage.getItem('test_eval_meta') || '{}');
    } catch (e) { }

    if (deptName === '—' || deptName === this.terminology.deptLabel) {
      deptName = savedMeta.class || this.testDetails.class || deptName;
    }
    if (teamName === '—' || teamName === this.terminology.teamLabel) {
      teamName = savedMeta.section || this.testDetails.section || teamName;
    }
    const finalSubject = exam.subject_name || savedMeta.subject || this.testDetails.subject || 'General';
    const finalTitle = exam.title || savedMeta.title || this.testDetails.title;

    this.testDetails = {
      title: finalTitle,
      class: deptName,
      section: teamName,
      subject: finalSubject,
      totalMarks: `${exam.total_marks || 0} marks`,
      totalQuestions: `${exam.total_questions || 0} questions`,
      totalStudents: assigned.length,
      aiEvaluated: 0,
      manualReview: 0,
      needToCheck: 0,
      notEvaluated: assigned.length
    };
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.setItem('test_eval_meta', JSON.stringify(this.testDetails));
    }

    // Update available student list for Bulk Upload assignment
    this.availableStudents = ['Choose student', ...this.students.map((s) => s.name)];

    this.recalculateKpiTotals();
    if (!this.isBulkEvaluating && this.singleEvalStreams.size === 0) {
      if (this.students.some((s) => this.isStudentAlreadyEvaluated(s))) {
        this.syncBatchProgressFromBulk('completed');
      } else if (this.batchProgressSummary.status !== 'processing') {
        this.batchProgressSummary = { processed: 0, total: 0, failed: 0, status: 'idle' };
      }
    }
    this.filterStudents();

    // Auto-restore student evaluation view if previously viewing a student
    const savedUserId = sessionStorage.getItem('test_eval_user_id');
    if (savedUserId && this.currentView !== 'evaluate') {
      const studentToEval = this.students.find((s) => String(s.user_id) === String(savedUserId));
      if (studentToEval) {
        this.openStudentEvaluation(studentToEval);
      }
    }

    if (this.selectedExamId && this.currentView !== 'evaluate') {
      this.restoreFromGcsForExam(this.selectedExamId);
    }
  }

  restoreFromGcsForExam(examId: string): void {
    if (!examId) return;
    this.http.get<any>(`${API_BASE}/test-evaluation/active-job?exam_id=${examId}`).subscribe({
      next: (res) => {
        if (res?.status && res.data?.job_id) {
          const d = res.data;
          if (d.status !== 'in_progress') {
            if (sessionStorage.getItem('activeBulkJobId') === d.job_id) {
              sessionStorage.removeItem('activeBulkJobId');
            }
            if (this.activeBulkJobId === d.job_id) {
              this.activeBulkJobId = null;
            }
          } else {
            this.activeBulkJobId = d.job_id;
            sessionStorage.setItem('activeBulkJobId', d.job_id);
            this.bulkProgress = {
              total: d.total || 0,
              completed: d.completed || 0,
              failed: d.failed || 0,
              percentage: d.percentage || 0,
              message: 'Evaluating answer sheets...'
            };
            if (Array.isArray(d.students)) {
              this.studentLiveList = d.students.map((stData: any) => {
                const totalQ = stData.total_questions || (stData.questions ? stData.questions.length : 0);
                const compQ = stData.completed_questions || (stData.status === 'completed' ? totalQ : 0);
                const detP = Number(stData.detected_pages || 0);
                const totDetP = Number(stData.total_detect_pages || 0);
                const pct = totalQ > 0
                  ? Math.round((compQ / totalQ) * 100)
                  : (totDetP > 0 ? Math.round((detP / totDetP) * 100) : 0);
                return {
                  userId: String(stData.user_id),
                  studentName: stData.student_name || 'Student',
                  rollNo: stData.roll_no || '',
                  status: stData.status === 'completed' ? 'Completed' : (stData.status === 'evaluating' ? 'Evaluating' : (stData.status === 'failed' ? 'Failed' : 'Waiting')),
                  statusPhase: stData.status_phase || 'Evaluating...',
                  totalQuestions: totalQ,
                  completedQuestions: compQ,
                  failedQuestions: stData.failed_questions || 0,
                  detectedPages: detP,
                  totalDetectPages: totDetP > 0 ? totDetP : undefined,
                  detectedQuestionsCount: Number(stData.detected_questions_count || 0),
                  progressPercent: pct,
                  isExpanded: false,
                  questions: Array.isArray(stData.questions) ? stData.questions.map((q: any) => ({
                    questionId: q.question_id ? String(q.question_id) : undefined,
                    number: q.number,
                    status: q.status || 'Waiting',
                    marks: q.marks
                  })) : []
                };
              });
            }
            this.isBulkEvaluating = true;
            this.syncBatchProgressFromBulk('processing');
            this.startEvaluationEventStream(d.job_id);
            this.cdr.detectChanges();
            return;
          }
        }

        if (this.bulkFiles && this.bulkFiles.length > 0) return;

        this.http.get<any>(`${API_BASE}/test-evaluation/pending-split-batch?exam_id=${examId}`).subscribe({
          next: (sbRes) => {
            if (sbRes?.status && sbRes.data?.segments?.length) {
              const batch = sbRes.data;
              this.splitBatchData = batch;
              const origName = batch.original_filename || 'multistudent.pdf';
              const restoredFile = new File([], origName, { type: 'application/pdf' });
              this.ingestPagesFromSplitResponse(batch, restoredFile, true);
              this.syncStudentAndBulkStateFromPages();
              if (this.students.length > 0 && this.paperPages.length === 0) {
                this.splitBatchData = null;
                this.http.delete(`${API_BASE}/test-evaluation/pending-split-batch?exam_id=${examId}`).subscribe({ error: () => {} });
              }
              this.cdr.detectChanges();
            }
          }
        });
      }
    });
  }

  private resetTestDetails(): void {
    this.testDetails = {
      title: 'No published paper test found',
      class: '—',
      section: '—',
      subject: '—',
      totalMarks: '0 marks',
      totalQuestions: '0 questions',
      totalStudents: 0,
      aiEvaluated: 0,
      manualReview: 0,
      needToCheck: 0,
      notEvaluated: 0
    };
  }

  setUploadTab(tab: 'user' | 'bulk'): void {
    this.uploadTab = tab;
  }

  isRefreshingTable = false;

  refreshData(): void {
    if (this.currentView === 'evaluate' && this.evaluatingStudent?.user_id && this.selectedExamId) {
      this.loadEvaluationDetails(this.selectedExamId, this.evaluatingStudent.user_id);
      return;
    }
    if (this.selectedExamId) {
      this.refreshTableOnly(false);
      return;
    }
    const instId = this.activeInstituteId;
    if (instId) {
      this.loadPublishedExams(instId);
    }
  }

  refreshTableOnly(showLoader: boolean = true): void {
    if (!this.selectedExamId) {
      const instId = this.activeInstituteId;
      if (instId) {
        this.loadPublishedExams(instId);
      }
      return;
    }

    if (showLoader) {
      this.isRefreshingTable = true;
    }
    const examId = this.selectedExamId;

    const paperUrl = `${API_BASE}/get-paper-schedules?schedule_id=${encodeURIComponent(examId)}`;
    const onlineUrl = `${API_BASE}/get-exams-details?exam_id=${encodeURIComponent(examId)}&test_mode=paper`;

    this.http.get<any>(paperUrl).subscribe({
      next: (res) => {
        const raw = res?.data || res || [];
        const freshExam = Array.isArray(raw) ? raw[0] : raw;
        if (freshExam && (freshExam.assigned_users || freshExam.schedule_id || freshExam.test_id || freshExam.exam_id)) {
          this.applyFreshExamData(freshExam);
          this.isRefreshingTable = false;
        } else {
          this.http.get<any>(onlineUrl).subscribe({
            next: (oRes) => {
              const oRaw = oRes?.data || oRes || [];
              const oFreshExam = Array.isArray(oRaw) ? oRaw[0] : oRaw;
              if (oFreshExam) {
                this.applyFreshExamData(oFreshExam);
              } else {
                this.onTestChange(examId);
              }
              this.isRefreshingTable = false;
            },
            error: () => {
              this.onTestChange(examId);
              this.isRefreshingTable = false;
            }
          });
        }
      },
      error: () => {
        this.http.get<any>(onlineUrl).subscribe({
          next: (oRes) => {
            const oRaw = oRes?.data || oRes || [];
            const oFreshExam = Array.isArray(oRaw) ? oRaw[0] : oRaw;
            if (oFreshExam) {
              this.applyFreshExamData(oFreshExam);
            } else {
              this.onTestChange(examId);
            }
            this.isRefreshingTable = false;
          },
          error: () => {
            this.onTestChange(examId);
            this.isRefreshingTable = false;
          }
        });
      }
    });
  }

  private applyFreshExamData(freshExam: any): void {
    const examId = this.selectedExamId;
    const normFresh = {
      ...freshExam,
      test_id: freshExam.schedule_id || freshExam.test_id || freshExam.exam_id,
      exam_id: freshExam.schedule_id || freshExam.exam_id || freshExam.test_id,
      title: freshExam.title || freshExam.scheduler_name || '',
      published: 1,
      _fullLoaded: true,
    };

    const idx = this.allPublishedExams.findIndex(
      (e) => String(e.exam_id) === String(examId) || String(e.test_id) === String(examId) || String(e.schedule_id) === String(examId)
    );
    if (idx !== -1) {
      this.allPublishedExams[idx] = { ...this.allPublishedExams[idx], ...normFresh };
    } else {
      this.allPublishedExams.push(normFresh);
    }

    this.onTestChange(examId);
  }

  recalculateKpiTotals(): void {
    const total = this.students.length;
    let aiEvaluated = 0;
    let manualReview = 0;
    let needToCheck = 0;
    let notEvaluated = 0;

    for (const s of this.students) {
      if (s.status === 'Manual Reviewed') {
        manualReview++;
      } else if (s.status === 'Need to Check') {
        needToCheck++;
      } else if (s.status === 'AI Evaluated' || s.status === 'Completed' || s.status === 'evaluated') {
        aiEvaluated++;
      } else {
        notEvaluated++;
      }
    }

    this.testDetails.totalStudents = total;
    this.testDetails.aiEvaluated = aiEvaluated;
    this.testDetails.manualReview = manualReview;
    this.testDetails.needToCheck = needToCheck;
    this.testDetails.notEvaluated = notEvaluated;
  }

  filterStudents(): void {
    let list = [...this.students];

    if (this.selectedStatus && this.selectedStatus !== 'All statuses') {
      list = list.filter((s) => s.status === this.selectedStatus);
    }

    if (this.searchQuery && this.searchQuery.trim()) {
      const q = this.searchQuery.trim().toLowerCase();
      list = list.filter(
        (s) =>
          (s.name && s.name.toLowerCase().includes(q)) ||
          (s.rollNo && s.rollNo.toLowerCase().includes(q))
      );
    }

    this.filteredStudents = list;
  }

  getFailureTooltip(student: StudentEvaluation): string {
    if (student.failureReason) {
      return student.failureReason;
    }
    return 'AI evaluation could not be completed for this answer sheet. Click Retry to evaluate again.';
  }

  private formatFailureReason(rawError?: string): string {
    const msg = String(rawError || '').trim();
    const lower = msg.toLowerCase();

    if (!msg) {
      return 'AI evaluation could not be completed due to a temporary error. Click Retry to evaluate again.';
    }
    if (lower.includes('unable to download') || lower.includes('timed out') || lower.includes('timeout')) {
      return 'The AI service timed out while downloading the answer sheet images from storage. Click Retry to evaluate again.';
    }
    if (lower.includes('credit') || lower.includes('quota') || lower.includes('exhausted') || lower.includes('reserve')) {
      return 'AI credits were insufficient or reached the reserve limit. Top up AI credits, then click Retry.';
    }
    if (lower.includes('gcs') || lower.includes('signed url') || lower.includes('storage')) {
      return 'Could not access the answer sheet pages in cloud storage. Click Retry or re-attach the sheet.';
    }
    if (lower.includes('502') || lower.includes('503') || lower.includes('504') || lower.includes('connection') || lower.includes('network')) {
      return 'Temporary connection issue with the AI evaluation service. Click Retry to try again.';
    }
    if (lower.includes('no graded answers')) {
      return 'The AI could not extract graded answers from these pages. Click Retry or check that the uploaded pages are clear.';
    }
    const cleanMsg = msg.replace(/^Failed evaluating [^:]+:\s*/i, '').replace(/\s*Please retry\.?$/i, '').trim();
    return `${cleanMsg}. Click Retry to evaluate again.`;
  }

  // ─── Split-View Evaluation Handlers ───
  private resetStoppedStudentRow(student: StudentEvaluation): void {
    student.isEvaluating = false;
    student.isQueued = false;
    student.completedQuestions = undefined;
    student.totalQuestions = undefined;
    this.clearRowDetectionProgress(student);
    student.status = 'Not Evaluated';
    student.marks = 'Not marked';
    student.actionText = 'Evaluate';
    student.actionClass = 'btn-solid-blue';
    if (!student.matchedFile) {
      const matchedBulk = this.bulkFiles.find(
        (bf) => this.doesBulkItemMatchStudent(bf, student.user_id, student.name)
      );
      if (matchedBulk) {
        student.matchedFile = matchedBulk.fileName;
        student.matchedBy = matchedBulk.matchedBy;
        student.isMatched = true;
      }
    }
  }

  private doesBulkItemMatchStudent(bf: BulkFileItem, userId: any, studentName?: string): boolean {
    if (bf.selectedUserId) {
      return String(bf.selectedUserId) === String(userId);
    }
    return !!(bf.studentName && studentName && bf.studentName.toLowerCase() === studentName.toLowerCase());
  }

  private isStudentAlreadyEvaluated(student?: StudentEvaluation): boolean {
    if (!student) return false;
    return (
      student.status === 'AI Evaluated' ||
      student.status === 'Manual Reviewed' ||
      student.status === 'Need to Check' ||
      student.status === 'Completed' ||
      student.status === 'evaluated'
    );
  }

  isEvaluateDisabled(student: StudentEvaluation): boolean {
    if (!student) return true;
    const isEvaluated =
      student.status === 'AI Evaluated' ||
      student.status === 'Manual Reviewed' ||
      student.status === 'Need to Check' ||
      student.status === 'Completed' ||
      student.status === 'evaluated';
    if (isEvaluated || student.status === 'Failed') {
      return false;
    }
    if (this.isSplittingPdf || this.isScanningBulkFiles) {
      return true;
    }
    const hasPages = this.hasPagesInfo(student.pagesInfo);
    const hasAssignedPages = !!(student.assignedPages && student.assignedPages.length > 0);
    return !(student.isUploaded || student.rawFile || student.splitSegment || hasAssignedPages || hasPages);
  }

  getBulkFileRollNo(f: BulkFileItem): string {
    if (!f) return '';
    if (f.segmentData?.roll_no) return String(f.segmentData.roll_no);
    if (f.selectedUserId) {
      const match = this.students.find((s) => String(s.user_id) === String(f.selectedUserId));
      if (match?.rollNo) return String(match.rollNo);
    }
    return '';
  }

  openStudentEvaluation(student: StudentEvaluation): void {
    if (!this.selectedExamId || !student.user_id) {
      notify('Exam or student ID is missing.', 'info');
      return;
    }

    // Fallback: If student.rawFile was detached or missing, recover from this.bulkFiles
    if (!student.rawFile) {
      const matchedBulk = this.bulkFiles.find(
        (bf) => this.doesBulkItemMatchStudent(bf, student.user_id, student.name)
      );
      if (matchedBulk?.file) {
        student.rawFile = matchedBulk.file;
        student.matchedFile = matchedBulk.fileName;
        student.isMatched = true;
      }
    }

    const isEvaluated =
      student.status === 'AI Evaluated' ||
      student.status === 'Manual Reviewed' ||
      student.status === 'Need to Check' ||
      student.status === 'Completed' ||
      student.status === 'evaluated';

    if (!isEvaluated) {
      // 1. Page-level assigned pages (from Multi-Student PDFs or Individual Files)
      if (student.assignedPages && student.assignedPages.length > 0 && !student.isUploaded) {
        const batchPages = student.assignedPages.filter((p) => !!p.batchId);
        const localPages = student.assignedPages.filter((p) => !p.batchId && !!p.file);

        if (batchPages.length > 0 && localPages.length === 0) {
          student.isEvaluating = true;
          student.isQueued = false;
          student.status = 'Evaluating...';
          student.actionText = 'Evaluating...';
          student.actionClass = 'btn-evaluating-pulse';

          this.http.post(`${API_BASE}/test-evaluation/assemble-split-pages`, {
            exam_id: this.selectedExamId,
            pages: batchPages.map((p) => ({
              batch_id: p.batchId,
              page_number: p.pageNumber,
              segment_index: p.segmentIndex
            }))
          }, { responseType: 'blob' }).subscribe({
            next: (blob) => {
              const file = new File([blob], `${student.name.replace(/\s+/g, '_')}_answersheet.pdf`, { type: 'application/pdf' });
              this.evaluateSingleStudentFileInline(student, file);
            },
            error: (err) => {
              student.isEvaluating = false;
              student.isQueued = false;
              student.status = 'Failed';
              student.actionText = 'Retry';
              student.actionClass = 'btn-retry-danger';
              this.recalculateKpiTotals();
              this.filterStudents();
              console.error('Error assembling assigned split pages:', err);
              notify('Failed to assemble assigned answer sheet pages for evaluation. Please retry.', 'error');
            }
          });
          return;
        }

        if (localPages.length > 0 && batchPages.length === 0) {
          const groupedByFile = new Map<File, number[]>();
          for (const lp of localPages) {
            if (!lp.file) continue;
            if (!groupedByFile.has(lp.file)) {
              groupedByFile.set(lp.file, []);
            }
            groupedByFile.get(lp.file)!.push(lp.pageNumber);
          }
          const filesToSend = Array.from(groupedByFile.keys());
          const pageSpecs = Array.from(groupedByFile.entries()).map(([f, pNums]) => ({
            file_name: f.name,
            page_numbers: pNums.sort((a, b) => a - b)
          }));
          this.evaluateSingleStudentFileInline(student, filesToSend[0], filesToSend, pageSpecs);
          return;
        }
      }

      // 2. Single student from a Multi-Student Split PDF: fetch only this student's subPdfFile
      if (student.splitSegment && student.splitBatchId && !student.isUploaded) {
        const subPdfFile = student.subPdfFile || student.splitSegment.sub_pdf_file;
        if (subPdfFile) {
          student.isEvaluating = true;
          student.isQueued = false;
          student.status = 'Evaluating...';
          student.actionText = 'Evaluating...';
          student.actionClass = 'btn-evaluating-pulse';

          const gcsPath =
            student.splitSegment?.gcs_path ||
            `split_batches/${this.selectedExamId}/${student.splitBatchId}/${subPdfFile}`;
          const subPdfUrl = `${API_BASE}/get-media-content?gcs_path=${encodeURIComponent(gcsPath)}`;
          this.http.get(subPdfUrl, { responseType: 'blob' }).subscribe({
            next: (blob) => {
              const file = new File([blob], subPdfFile, { type: 'application/pdf' });
              this.evaluateSingleStudentFileInline(student, file);
            },
            error: (err) => {
              student.isEvaluating = false;
              student.isQueued = false;
              student.status = 'Failed';
              student.actionText = 'Retry';
              student.actionClass = 'btn-retry-danger';
              this.recalculateKpiTotals();
              this.filterStudents();
              console.error('Error fetching student split PDF:', err);
              notify('Failed to load split answer sheet for evaluation. Please retry.', 'error');
            }
          });
          return;
        }

        // Fallback only if subPdfFile is unavailable
        this.splitBatchData = {
          batch_id: student.splitBatchId,
          total_pages: student.splitSegment.total_pages || 1,
          segments: [student.splitSegment],
          total_students: 1,
          identified_count: 1,
          unmatched_count: 0
        };
        this.confirmSplitAndEvaluate();
        return;
      }

      // 2. Single student with a local file (from bulk individual upload)
      if (student.rawFile && !student.isUploaded) {
        this.evaluateSingleStudentFileInline(student, student.rawFile);
        return;
      }

      if (student.status !== 'Failed' && this.isEvaluateDisabled(student)) {
        notify('Please upload or attach an answer sheet first.', 'info');
        return;
      }
    }

    // Set loading state immediately so UI displays "Loading marks..." instead of 0 / 20
    this.isLoadingEvaluation = true;

    this.evaluatingStudent = student;
    this.currentView = 'evaluate';
    if (student?.user_id) {
      sessionStorage.setItem('test_eval_user_id', String(student.user_id));
      sessionStorage.setItem('test_eval_student', JSON.stringify({
        user_id: student.user_id,
        name: student.name,
        rollNo: student.rollNo,
        marks: student.marks,
        status: student.status
      }));
      sessionStorage.setItem('test_eval_meta', JSON.stringify(this.testDetails));
    }
    this.activeSheetPageIndex = 0;
    this.sheetPageSearch = '';
    this.zoomLevel = 100;
    this.sheetRotation = 0;
    this.evaluationCategoryFilter = 'all';

    // Only populate known marks if student already has a valid numeric evaluated score in memory
    let knownMarks: number | null = null;
    if (student.marks && student.marks !== 'Not marked' && student.marks !== '-') {
      const parsed = parseFloat(String(student.marks).split('/')[0]);
      if (!isNaN(parsed)) {
        knownMarks = parsed;
      }
    }
    const totalExamMarks = parseFloat(String(this.testDetails?.totalMarks || '').replace(/[^\d.]/g, '')) || 0;
    const pct = (knownMarks !== null && totalExamMarks > 0) ? Math.round((knownMarks / totalExamMarks) * 100) : undefined;

    this.evaluationDetails = {
      status: true,
      student_name: student.name,
      roll_no: student.rollNo,
      summary: {
        total_marks: totalExamMarks,
        marks_awarded: knownMarks !== null ? knownMarks : undefined,
        percentage: pct,
        status: student.status || 'Not Evaluated',
        total_questions: parseInt(String(this.testDetails?.totalQuestions || '').replace(/[^\d.]/g, ''), 10) || 0
      },
      questions: [],
      pages: []
    };
    this.rebuildSheetPageOptions();

    this.loadEvaluationDetails(this.selectedExamId, student.user_id);
  }

  private evaluateSingleStudentFileInline(
    student: StudentEvaluation,
    file: File,
    extraFiles?: File[],
    pageSpecs?: Array<{ file_name: string; page_numbers: number[] }>
  ): void {
    if (!this.selectedExamId || !student.user_id) return;

    const uid = String(student.user_id);
    const examId = this.selectedExamId;
    const parsedQ = parseInt(String(this.testDetails?.totalQuestions || '').replace(/[^\d]/g, ''), 10);
    const defaultTotalQ = parsedQ > 0 ? parsedQ : 5;

    student.isEvaluating = true;
    student.isQueued = false;
    student.status = 'Evaluating...';
    student.actionText = 'Evaluating...';
    student.actionClass = 'btn-evaluating-pulse';
    student.completedQuestions = 0;
    student.totalQuestions = undefined;
    this.clearRowDetectionProgress(student);

    const closeStream = () => {
      const existing = this.singleEvalStreams.get(uid);
      if (existing) {
        existing.close();
        this.singleEvalStreams.delete(uid);
      }
    };
    closeStream();

    // Reset stale progress counters whenever no evaluation batch/stream is currently active
    const hasActiveEvaluation = this.isBulkEvaluating || this.singleEvalStreams.size > 0;
    if (!hasActiveEvaluation || this.bulkProgress.percentage >= 100 || this.bulkProgress.total === 0) {
      this.bulkProgress = {
        total: 0,
        completed: 0,
        failed: 0,
        percentage: 0,
        message: 'Evaluating answer sheets...'
      };
      this.studentLiveList = [];
    }

    const liveCard: StudentLiveProgress = {
      userId: uid,
      studentName: student.name,
      rollNo: student.rollNo || '',
      status: 'Evaluating',
      statusPhase: 'Detecting questions...',
      totalQuestions: defaultTotalQ,
      completedQuestions: 0,
      progressPercent: 0,
      isExpanded: false,
      questions: []
    };
    const existingLiveIdx = this.studentLiveList.findIndex(s => s.userId === uid);
    if (existingLiveIdx >= 0) {
      if (this.studentLiveList[existingLiveIdx].status === 'Failed' && this.bulkProgress.failed > 0) {
        this.bulkProgress.failed -= 1;
      }
      this.studentLiveList[existingLiveIdx] = liveCard;
    } else {
      this.bulkProgress.total += 1;
      this.studentLiveList.push(liveCard);
    }
    this.bulkProgress.percentage = Math.min(
      100,
      Math.round((this.bulkProgress.completed / Math.max(1, this.bulkProgress.total)) * 100)
    );
    this.syncBatchProgressFromBulk('processing');

    const formData = new FormData();
    formData.append('exam_id', examId);
    formData.append('schedule_id', examId);
    formData.append('user_id', uid);
    formData.append('replace', 'true');
    const targetInstId = this.getTargetInstituteId();
    if (targetInstId) {
      formData.append('institute_id', targetInstId);
    }
    if (extraFiles && extraFiles.length > 0) {
      extraFiles.forEach((ef) => formData.append('files', ef));
      if (pageSpecs && pageSpecs.length > 0) {
        formData.append('page_specs', JSON.stringify(pageSpecs));
      }
    } else {
      formData.append('file', file);
    }

    this.http.post<any>(`${API_BASE}/test-evaluation/upload-answer-sheet-async`, formData).subscribe({
      next: (res) => {
        if (!res || !res.status || !res.job_id) {
          student.isEvaluating = false;
          student.isQueued = false;
          student.isUploaded = false;
          student.status = 'Failed';
          student.actionText = 'Retry';
          student.actionClass = 'btn-retry-danger';
          liveCard.status = 'Failed';
          liveCard.statusPhase = 'Failed';
          this.bulkProgress.failed += 1;
          this.recalculateKpiTotals();
          this.syncSingleEvalBatchSummary();
          if (!this.isStepperEvaluating && this.bulkProgress.completed > 0) {
            this.hasCompletedEvalInSession = true;
          }
          this.filterStudents();
          this.cdr.detectChanges();
          notify(res?.statusMessage || 'Failed to start AI evaluation.', 'error');
          return;
        }

        const token = sessionStorage.getItem('token') || '';
        const streamUrl = `${API_BASE}/test-evaluation/single-eval-stream/${res.job_id}?token=${encodeURIComponent(token)}`;
        const es = new EventSource(streamUrl);
        this.singleEvalStreams.set(uid, es);

        const updateSingleProgress = () => {
          const activeFraction = this.studentLiveList.reduce((sum, st) => {
            if (st.status === 'Evaluating') {
              return sum + (st.progressPercent || 0) / 100;
            }
            return sum;
          }, 0);
          const overall = ((this.bulkProgress.completed + activeFraction) / Math.max(1, this.bulkProgress.total)) * 100;
          this.bulkProgress.percentage = Math.min(99, Math.round(overall));
        };

        es.addEventListener('detection_progress', (e: any) => {
          try {
            const data = JSON.parse(e.data);
            this.applyDetectionProgressUpdate(student, liveCard, data);
            this.cdr.detectChanges();
          } catch { }
        });

        es.addEventListener('questions_detected', (e: any) => {
          try {
            const data = JSON.parse(e.data);
            const qNums: number[] = Array.isArray(data.question_numbers) && data.question_numbers.length > 0
              ? data.question_numbers
              : Array.from({ length: data.total_questions || defaultTotalQ }, (_, i) => i + 1);
            student.totalQuestions = qNums.length;
            student.completedQuestions = 0;
            this.clearRowDetectionProgress(student);
            liveCard.totalQuestions = qNums.length;
            liveCard.completedQuestions = 0;
            liveCard.progressPercent = 0;
            liveCard.statusPhase = `0 / ${qNums.length} Questions Evaluated`;
            liveCard.questions = qNums.map((qn, idx) => ({
              number: qn,
              status: (idx === 0 ? 'Evaluating' : 'Waiting') as 'Evaluated' | 'Evaluating' | 'Waiting' | 'Failed'
            }));
            this.cdr.detectChanges();
          } catch { }
        });

        es.addEventListener('question_saved', (e: any) => {
          try {
            const data = JSON.parse(e.data);
            const qNum = Number(data.question_number);
            const qItem = liveCard.questions.find(q => Number(q.number) === qNum);
            if (qItem) {
              qItem.status = data.status === 'Failed' ? 'Failed' : 'Evaluated';
            }
            const savedCount = data.completed_questions !== undefined
              ? Number(data.completed_questions)
              : liveCard.questions.filter(q => q.status === 'Evaluated').length;
            const totalCount = data.total_questions !== undefined
              ? Number(data.total_questions)
              : (liveCard.questions.length || defaultTotalQ);
            const clampedSavedCount = totalCount > 0 ? Math.min(savedCount, totalCount) : savedCount;

            student.completedQuestions = clampedSavedCount;
            student.totalQuestions = totalCount;
            liveCard.completedQuestions = clampedSavedCount;
            liveCard.totalQuestions = totalCount;
            liveCard.progressPercent = Math.min(100, Math.round((clampedSavedCount / Math.max(1, totalCount)) * 100));
            liveCard.statusPhase = `${clampedSavedCount} / ${totalCount} Questions Evaluated`;
            updateSingleProgress();
            this.cdr.detectChanges();
          } catch { }
        });

        es.addEventListener('completed', (e: any) => {
          closeStream();
          let data: any = {};
          try { data = JSON.parse(e.data); } catch { }

          const finalStatus = this.resolveCompletedEvalStatus(data.data?.display_status);
          student.isEvaluating = false;
          student.isQueued = false;
          this.clearRowDetectionProgress(student);
          student.isUploaded = true;
          const pagesCount = data.data?.total_pages || data.data?.pages?.length || 1;
          student.pagesInfo = this.formatPagesInfo(pagesCount);
          student.status = finalStatus;
          student.matchedFile = undefined;
          student.splitSegment = undefined;
          student.rawFile = undefined;
          student.assignedPages = undefined;
          this.paperPages = this.paperPages.filter((p) => String(p.assignedUserId || '') !== uid);
          this.updateUnidentifiedWorkspaceExpansionState();
          this.bulkFiles = this.bulkFiles.filter(
            (bf) => !this.doesBulkItemMatchStudent(bf, uid, student.name)
          );
          if (this.splitBatchData?.segments) {
            this.splitBatchData.segments = this.splitBatchData.segments.filter(
              (seg) => String(seg.user_id || '') !== uid
            );
          }
          student.actionText = 'Review';
          student.actionClass = 'btn-solid-blue';
          if (data.data?.marks) {
            student.marks = data.data.marks;
          }
          const totalMarksVal = parseFloat(String(this.testDetails?.totalMarks || '').replace(/[^\d.]/g, '')) || 0;
          const scoreVal = parseFloat(String(student.marks).split('/')[0]);
          if (!isNaN(scoreVal) && totalMarksVal > 0) {
            const studentPct = (scoreVal / totalMarksVal) * 100;
            student.result = studentPct >= this.effectivePassMark ? 'Pass' : 'Fail';
          }

          liveCard.status = 'Completed';
          liveCard.completedQuestions = liveCard.totalQuestions;
          liveCard.progressPercent = 100;
          liveCard.statusPhase = 'Completed';
          this.bulkProgress.completed += 1;
          this.bulkProgress.percentage = Math.min(
            100,
            Math.round((this.bulkProgress.completed / Math.max(1, this.bulkProgress.total)) * 100)
          );
          if (this.bulkProgress.completed >= this.bulkProgress.total) {
            this.bulkProgress.message = 'Evaluation completed.';
          }

          const currentExam = this.allPublishedExams.find(e => e.exam_id === examId);
          if (currentExam && Array.isArray(currentExam.assigned_users)) {
            const u = currentExam.assigned_users.find((au: any) => String(au.user_id) === uid);
            if (u) {
              u.pages_count = pagesCount;
              u.evaluation_status = finalStatus;
              u.status = finalStatus;
              u.score = data.data?.score != null ? data.data.score : u.score;
              u.marks_awarded = data.data?.score != null ? data.data.score : u.marks_awarded;
              u.percentage = data.data?.percentage != null ? data.data.percentage : u.percentage;
            }
          }
          this.recalculateKpiTotals();
          this.syncSingleEvalBatchSummary();
          if (!this.isStepperEvaluating) {
            this.hasCompletedEvalInSession = true;
          }
          this.filterStudents();
          this.cdr.detectChanges();
          notify(data?.statusMessage || 'Answer sheet evaluated successfully.', 'success');
        });

        const handleFailure = (errMsg: string) => {
          closeStream();
          student.isEvaluating = false;
          student.isQueued = false;
          this.clearRowDetectionProgress(student);
          student.isUploaded = false;
          student.status = 'Failed';
          student.actionText = 'Retry';
          student.actionClass = 'btn-retry-danger';
          liveCard.status = 'Failed';
          liveCard.statusPhase = 'Failed';
          this.bulkProgress.failed += 1;
          this.recalculateKpiTotals();
          this.syncSingleEvalBatchSummary();
          if (!this.isStepperEvaluating && this.bulkProgress.completed > 0) {
            this.hasCompletedEvalInSession = true;
          }
          this.filterStudents();
          this.cdr.detectChanges();
          notify(errMsg, 'error');
        };

        es.addEventListener('eval_error', (e: any) => {
          let errMsg = 'AI evaluation failed. Please retry.';
          try { errMsg = JSON.parse(e.data)?.statusMessage || errMsg; } catch { }
          handleFailure(errMsg);
        });

        es.onerror = () => {
          if (this.singleEvalStreams.has(uid)) {
            handleFailure('Lost connection to AI evaluation stream. Please retry.');
          }
        };
      },
      error: (err) => {
        student.isEvaluating = false;
        student.isQueued = false;
        student.isUploaded = false;
        student.status = 'Failed';
        student.actionText = 'Retry';
        student.actionClass = 'btn-retry-danger';
        liveCard.status = 'Failed';
        liveCard.statusPhase = 'Failed';
        this.bulkProgress.failed += 1;
        this.recalculateKpiTotals();
        this.syncSingleEvalBatchSummary();
        this.filterStudents();
        this.cdr.detectChanges();
        console.error('Error auto-uploading matched sheet:', err);
        if (!this.aiCreditAlert.handleAiError(err, 'Paper Evaluation')) {
          notify(err?.error?.statusMessage || err?.error?.message || err?.error?.error || 'Failed to upload answer sheet for evaluation. Please retry.', 'error');
        }
      }
    });
  }

  closeStudentEvaluation(): void {
    if (this.isOpenedFromReport) {
      window.close();
      setTimeout(() => {
        if (!window.closed) {
          window.history.back();
        }
      }, 150);
      return;
    }

    // Preserve the evaluated student's status, marks, and result in the students table
    if (this.evaluatingStudent && this.evaluationDetails?.summary) {
      const summary = this.evaluationDetails.summary;
      if (summary.marks_awarded != null) {
        this.evaluatingStudent.marks = `${summary.marks_awarded} / ${summary.total_marks || this.testDetails?.totalMarks || 0}`;
      }
      if (summary.status && summary.status !== 'Not Evaluated') {
        const norm = summary.status === 'Completed' || summary.status === 'evaluated' ? 'AI Evaluated' : summary.status;
        this.evaluatingStudent.status = norm as any;
        this.evaluatingStudent.actionText = 'Review';
      }
      if (summary.result) {
        this.evaluatingStudent.result = summary.result;
      }
      const pCount = (this.evaluationDetails.pages || []).length;
      if (pCount > 0) {
        this.evaluatingStudent.pagesInfo = this.formatPagesInfo(pCount);
        this.evaluatingStudent.isUploaded = true;
      }
      // Sync to allPublishedExams in-memory cache so table filters preserve the new score
      const currentExam = (this.allPublishedExams || []).find((e) => String(e.exam_id) === String(this.selectedExamId));
      if (currentExam && Array.isArray(currentExam.assigned_users)) {
        const u = currentExam.assigned_users.find((au: any) => String(au.user_id) === String(this.evaluatingStudent?.user_id));
        if (u) {
          if (summary.marks_awarded != null) {
            u.score = summary.marks_awarded;
            u.marks_awarded = summary.marks_awarded;
          }
          if (summary.status && summary.status !== 'Not Evaluated') {
            u.evaluation_status = this.evaluatingStudent.status;
            u.status = this.evaluatingStudent.status;
          }
          if (pCount > 0) u.pages_count = pCount;
        }
      }
    }

    sessionStorage.removeItem('test_eval_user_id');
    sessionStorage.removeItem('test_eval_student');
    sessionStorage.removeItem('test_eval_meta');
    this.showNeedsAttentionHelp = false;
    this.sheetPageSearch = '';
    this.currentView = 'list';
    this.evaluatingStudent = null;
    this.evaluationDetails = null;
    this.rebuildSheetPageOptions();
    this.pdfDoc = null;
    this.currentLoadedPdfUrl = '';
    if (this.pdfRenderTask) {
      try {
        this.pdfRenderTask.cancel();
      } catch { }
      this.pdfRenderTask = null;
    }
    this.recalculateKpiTotals();
    this.filterStudents();
    this.refreshData();
  }

  removeUploadedSheet(student: StudentEvaluation, event?: Event): void {
    this.openConfirmRemoveModal(student, event);
  }

  openConfirmRemoveModal(student: StudentEvaluation, event?: Event): void {
    if (this.isStudentReadOnly) return;
    if (event) {
      event.stopPropagation();
    }
    if (!student || this.evaluationPages.length === 0) return;
    this.studentToRemove = student;
    this.isConfirmRemoveModalOpen = true;
    this.isRemovingSheet = false;
  
    this.isConfirmRemoveModalOpen = true;
    this.isRemovingSheet = false;
  }

  closeConfirmRemoveModal(force: boolean = false): void {
    if (this.isRemovingSheet && !force) return;
    this.isConfirmRemoveModalOpen = false;
    this.studentToRemove = null;
    this.isRemovingSheet = false;
  }

  confirmRemoveUploadedSheet(): void {
    if (this.isStudentReadOnly) return;
    const student = this.studentToRemove;
    if (!student) return;

    this.isRemovingSheet = true;
    const examId = this.selectedExamId;
    const userId = student.user_id;

    if (!examId || !userId) {
      this.isRemovingSheet = false;
      this.closeConfirmRemoveModal(true);
      notify('Missing exam or student ID for removal.', 'error');
      return;
    }

    // 1. Immediately find the student in the table and set removing state
    const targetInList = this.students.find(s => String(s.user_id) === String(userId));
    if (targetInList) {
      targetInList.isRemoving = true;
      targetInList.actionText = 'Removing...';
    }

    // 2. IMMEDIATELY close the popup modal so it does NOT stay stuck on screen
    this.closeConfirmRemoveModal(true);

    // Clear stored student session keys so refreshData / onTestChange does NOT auto-redirect back to evaluation
    const storedUser = sessionStorage.getItem('test_eval_user_id');
    if (!storedUser || String(storedUser) === String(userId) || this.currentView === 'evaluate') {
      sessionStorage.removeItem('test_eval_user_id');
      sessionStorage.removeItem('test_eval_student');
      sessionStorage.removeItem('test_eval_meta');
    }

    // 3. If currently in the split-evaluation view, transition back to table view immediately
    if (this.currentView === 'evaluate') {
      this.currentView = 'list';
      this.evaluatingStudent = null;
      this.evaluationDetails = null;
      this.rebuildSheetPageOptions();
      this.pdfDoc = null;
      this.currentLoadedPdfUrl = '';
      if (this.pdfRenderTask) {
        try {
          this.pdfRenderTask.cancel();
        } catch { }
          this.pdfRenderTask = null;
      }
    }

    // 4. Send background deletion request to backend
    this.http.post<any>(`${API_BASE}/test-evaluation/remove-answer-sheet`, {
      exam_id: examId,
      user_id: userId
    }).subscribe({
      next: (res) => {
        this.isRemovingSheet = false;
        if (targetInList) {
          targetInList.isRemoving = false;
        }

        if (res && res.status) {
          // Successfully deleted from database: now update UI state to match DB
          if (targetInList) {
            targetInList.isUploaded = false;
            targetInList.rawFile = undefined;
            targetInList.matchedFile = undefined;
            targetInList.matchedBy = undefined;
            targetInList.isMatched = false;
            targetInList.pagesInfo = this.formatPagesInfo(0);
            targetInList.missingPagesWarning = undefined;
            targetInList.status = 'Not Evaluated';
            targetInList.marks = 'Not marked';
            targetInList.actionText = 'Evaluate';
            targetInList.actionClass = 'btn-outline-blue';
          }

          const bIdx = this.bulkFiles.findIndex(
            (f) => this.doesBulkItemMatchStudent(f, userId, student.name)
          );
          if (bIdx !== -1) {
            this.bulkFiles.splice(bIdx, 1);
          }

          const currentExam = this.allPublishedExams.find(e => e.exam_id === examId);
          if (currentExam && Array.isArray(currentExam.assigned_users)) {
            const u = currentExam.assigned_users.find((au: any) => String(au.user_id) === String(userId));
            if (u) {
              u.pages_count = 0;
              u.evaluation_status = 'Not Evaluated';
              u.status = 'Not Evaluated';
              u.marks_awarded = null;
              u.score = null;
              u.percentage = null;
            }
          }

          this.recalculateKpiTotals();
          this.refreshBatchSummaryAfterRemoval(String(userId));
          this.filterStudents();
          notify(`Answer sheet and evaluation removed successfully for ${student.name}`, 'info');
          this.refreshData();
        } else {
          notify(res?.statusMessage || 'Server could not remove answer sheet.', 'error');
        }
      },
      error: (err) => {
        this.isRemovingSheet = false;
        if (targetInList) {
          targetInList.isRemoving = false;
        }
        console.error('Error removing answer sheet from server:', err);
        notify(err?.error?.statusMessage || 'Failed to remove answer sheet from server. Database was not changed.', 'error');
      }
    });
  }

  private applyEvaluationDetailsResponse(res: any): void {
    this.evaluationDetails = res;
    this.rebuildSheetPageOptions();
    if (res.ai_confidence_threshold != null) {
      this.aiConfidenceThreshold = Number(res.ai_confidence_threshold);
    }
    if (res.confidence_category_thresholds && typeof res.confidence_category_thresholds === 'object') {
      this.categoryThresholds = {
        ...this.categoryThresholds,
        ...res.confidence_category_thresholds,
      };
    }
    this.activeSheetPageIndex = 0;
    this.pdfDoc = null;
    this.currentLoadedPdfUrl = '';
    const firstPage = this.evaluationPages[0];
    if (this.isPdfPage(firstPage)) {
      setTimeout(() => {
        this.loadAndRenderPdf(this.getPdfUrl(firstPage), firstPage.page_number || 1);
      }, 60);
    }
  }

  loadEvaluationDetails(examId: string, userId: string, attemptId: string = ''): void {
    const reqSeq = ++this.evaluationDetailsLoadSeq;
    if (this.evaluationDetailsSub) {
      this.evaluationDetailsSub.unsubscribe();
      this.evaluationDetailsSub = undefined;
    }
    this.isLoadingEvaluation = true;
    this.studentReviewError = '';
    const attemptParam = attemptId ? `&attempt_id=${encodeURIComponent(attemptId)}` : '';
    const studentReviewParam = this.isStudentReadOnly ? '&student_review=1' : '';
    const url = `${API_BASE}/test-evaluation/student-evaluation-details?exam_id=${encodeURIComponent(examId)}&user_id=${encodeURIComponent(userId)}${attemptParam}${studentReviewParam}`;
    this.evaluationDetailsSub = this.http.get<any>(url).pipe(
      timeout(30000),
      finalize(() => {
        if (reqSeq === this.evaluationDetailsLoadSeq) {
          this.isLoadingEvaluation = false;
          this.cdr.detectChanges();
        }
      })
    ).subscribe({
      next: (res) => {
        if (reqSeq !== this.evaluationDetailsLoadSeq) return;
        this.isLoadingEvaluation = false;
        if (res && res.status) {
          this.applyEvaluationDetailsResponse(res);
        } else {
          const msg = res?.statusMessage || 'Could not load evaluation details.';
          if (this.isStudentReadOnly) this.studentReviewError = msg;
          notify(msg, 'error');
        }
        this.cdr.detectChanges();
      },
      error: (err) => {
        if (reqSeq !== this.evaluationDetailsLoadSeq) return;
        this.isLoadingEvaluation = false;
        console.error('Failed to load evaluation details:', err);
        const msg = err?.name === 'TimeoutError'
          ? 'Timed out while loading evaluation details. Please click Refresh.'
          : (err?.error?.statusMessage || 'Failed to load evaluation details.');
        if (this.isStudentReadOnly) this.studentReviewError = msg;
        notify(msg, 'error');
        this.cdr.detectChanges();
      }
    });
  }

  get evaluationPages(): any[] {
    const rawPages: any[] = this.evaluationDetails?.pages || [];
    if (rawPages === this._lastRawPagesRef) {
      return this._cachedEvaluationPages;
    }
    this._lastRawPagesRef = rawPages;
    const uniqueMap = new Map<number, any>();
    for (const p of rawPages) {
      const pnum = Number(p.page_number) || 1;
      if (!uniqueMap.has(pnum)) {
        uniqueMap.set(pnum, p);
      }
    }
    this._cachedEvaluationPages = Array.from(uniqueMap.values()).sort((a, b) => a.page_number - b.page_number);
    return this._cachedEvaluationPages;
  }

  get currentSheetPage(): any {
    if (this.evaluationPages.length > 0 && this.activeSheetPageIndex >= 0 && this.activeSheetPageIndex < this.evaluationPages.length) {
      return this.evaluationPages[this.activeSheetPageIndex];
    }
    return null;
  }

  getPageImageUrl(page: any): string {
    if (!page) return '';
    const rawUrl = page.image_url || page.dataUrl || '';
    if (!rawUrl) return '';
    if (rawUrl.startsWith('data:') || rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) {
      return rawUrl;
    }
    if (rawUrl.startsWith('/edu/api')) {
      const baseHost = API_BASE.replace(/\/edu\/api\/?$/, '');
      return `${baseHost}${rawUrl}`;
    }
    return `${API_BASE}/${rawUrl.replace(/^\//, '')}`;
  }

  isPdfPage(page: any): boolean {
    if (!page) return false;
    const rawUrl = (page.image_url || page.dataUrl || page.url || '').toLowerCase();
    // If the page URL is an image, ALWAYS render with native <img>
    if (rawUrl.includes('.jpg') || rawUrl.includes('.jpeg') || rawUrl.includes('.png') || rawUrl.includes('.webp') || rawUrl.startsWith('data:image/')) {
      return false;
    }
    // Only treat as PDF if the URL itself is a PDF or explicitly application/pdf
    if (rawUrl.includes('.pdf') || page.mime_type === 'application/pdf') {
      return true;
    }
    return false;
  }

  getPdfUrl(page: any): string {
    if (this.evaluationDetails?.pdf_url) {
      const pUrl = this.evaluationDetails.pdf_url;
      if (pUrl.startsWith('http://') || pUrl.startsWith('https://')) return pUrl;
      return `${API_BASE}/${pUrl.replace(/^\//, '')}`;
    }
    return this.getPageImageUrl(page);
  }

  async loadAndRenderPdf(pdfUrl: string, pageNumber: number): Promise<void> {
    if (!pdfUrl) return;
    try {
      if (!this.pdfDoc || this.currentLoadedPdfUrl !== pdfUrl) {
        this.currentLoadedPdfUrl = pdfUrl;
        const loadingTask = pdfjsLib.getDocument({
          url: pdfUrl,
          cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/cmaps/',
          cMapPacked: true,
        });
        this.pdfDoc = await loadingTask.promise;
      }
      await this.renderPdfPage(pageNumber);
    } catch (err) {
      console.error('Failed to load PDF document in viewer:', err);
      this.isRenderingPdfPage = false;
    }
  }

  async renderPdfPage(pageNumber: number): Promise<void> {
    if (!this.pdfDoc || !this.pdfCanvasRef?.nativeElement) return;
    const canvas = this.pdfCanvasRef.nativeElement;
    const context = canvas.getContext('2d');
    if (!context) return;

    if (this.pdfRenderTask) {
      try {
        this.pdfRenderTask.cancel();
      } catch { }
      this.pdfRenderTask = null;
    }

    try {
      this.isRenderingPdfPage = true;
      const safePageNum = Math.max(1, Math.min(pageNumber, this.pdfDoc.numPages || pageNumber));
      const page = await this.pdfDoc.getPage(safePageNum);

      const dpr = window.devicePixelRatio || 1;
      const baseViewport = page.getViewport({ scale: 1.5 });

      canvas.width = Math.floor(baseViewport.width * dpr);
      canvas.height = Math.floor(baseViewport.height * dpr);
      canvas.style.width = `${Math.floor(baseViewport.width)}px`;
      canvas.style.height = `${Math.floor(baseViewport.height)}px`;

      const renderContext = {
        canvasContext: context,
        viewport: page.getViewport({ scale: 1.5 * dpr }),
      };

      this.pdfRenderTask = page.render(renderContext);
      await this.pdfRenderTask.promise;
      this.pdfRenderTask = null;
      this.isRenderingPdfPage = false;
      this.cdr.detectChanges();
    } catch (err: any) {
      if (err?.name !== 'RenderingCancelledException') {
        console.error('Error rendering PDF page:', err);
      }
      this.isRenderingPdfPage = false;
      this.cdr.detectChanges();
    }
  }

  private resolveCompletedEvalStatus(displayStatus?: string): 'Need to Check' | 'AI Evaluated' {
    const norm = String(displayStatus || '').trim().toLowerCase();
    return norm === 'need to check' || norm === 'need_to_check'
      ? 'Need to Check'
      : 'AI Evaluated';
  }

  private rebuildSheetPageOptions(): void {
    this.sheetPageOptions = (this.evaluationPages || []).map((page, index) => ({ page, index }));
    this.filterSheetPageOptions();
  }

  private filterSheetPageOptions(): void {
    const q = (this.sheetPageSearch || '').trim().toLowerCase();
    if (!q) {
      this.filteredSheetPages = this.sheetPageOptions;
      return;
    }
    this.filteredSheetPages = this.sheetPageOptions.filter(({ page, index }) => {
      const num = String(page?.page_number ?? (index + 1)).toLowerCase();
      return num.includes(q) || `page ${num}`.includes(q);
    });
  }

  onSheetPageSearchChange(value: string): void {
    this.sheetPageSearch = value || '';
    this.filterSheetPageOptions();
  }

  trackBySheetPage(_idx: number, item: { page: any; index: number }): number {
    return item.index;
  }

  selectSheetPage(index: number): void {
    if (index >= 0 && index < this.evaluationPages.length) {
      this.activeSheetPageIndex = index;
      this.resetImage();
      const viewport = document.querySelector('.sheet-viewport-container') as HTMLElement | null;
      if (viewport) {
        viewport.scrollTop = 0;
        viewport.scrollLeft = 0;
      }
      const targetPage = this.evaluationPages[index];
      if (this.isPdfPage(targetPage)) {
        setTimeout(() => {
          this.loadAndRenderPdf(this.getPdfUrl(targetPage), targetPage.page_number || (index + 1));
        }, 0);
      }
    }
  }

  isSheetPageActive(pageNum: number): boolean {
    const current = this.currentSheetPage;
    if (!current) return false;
    return Number(current.page_number ?? (this.activeSheetPageIndex + 1)) === Number(pageNum);
  }

  jumpToPage(pageNum: number, question?: any): void {
    if (this.splitMode === 'eval-expanded') {
      this.splitMode = 'split';
      this.cdr.detectChanges();
    }

    const idx = this.evaluationPages.findIndex((p) => Number(p.page_number) === Number(pageNum));
    const targetIdx = idx >= 0 ? idx : (pageNum > 0 && pageNum <= this.evaluationPages.length ? pageNum - 1 : -1);
    if (targetIdx < 0) return;

    this.selectSheetPage(targetIdx);
    this.activeLocatorQuestionId = question?.question_id ?? null;

    const region = question?.answer_regions?.find((r: any) => Number(r.page) === Number(pageNum));
    if (region?.box_2d?.length === 4) {
      this.activeAnswerRegion = { page: Number(pageNum), box_2d: region.box_2d };
      setTimeout(() => this.focusOnRegion(region.box_2d), 150);
    } else {
      this.activeAnswerRegion = null;
    }
  }

  private focusOnRegion(box: [number, number, number, number]): void {
    const content = document.querySelector('.sheet-viewport-content') as HTMLElement | null;
    if (!content) return;

    const [ymin, xmin, ymax, xmax] = box;
    const w = content.offsetWidth;
    const h = content.offsetHeight;
    if (!w || !h) return;

    const boxWidthFrac = Math.max(0.15, (xmax - xmin) / 1000);
    const boxHeightFrac = Math.max(0.15, (ymax - ymin) / 1000);
    const maxDimFrac = Math.max(boxWidthFrac, boxHeightFrac);
    const targetZoom = Math.min(225, Math.max(110, Math.round((0.85 / maxDimFrac) * 100)));
    this.zoomLevel = targetZoom;

    const centerXFrac = (xmin + xmax) / 2000 - 0.5;
    const centerYFrac = (ymin + ymax) / 2000 - 0.5;
    const scale = targetZoom / 100;

    this.panX = Math.round(-centerXFrac * w * scale);
    this.panY = Math.round(-centerYFrac * h * scale);
  }

  zoomIn(): void {
    this.zoomLevel = Math.min(250, this.zoomLevel + 25);
  }

  zoomOut(): void {
    this.zoomLevel = Math.max(50, this.zoomLevel - 25);
  }

  resetZoom(): void {
    this.zoomLevel = 100;
    this.panX = 0;
    this.panY = 0;
    this.sheetRotation = 0;
    this.activeAnswerRegion = null;
    this.activeLocatorQuestionId = null;
  }

  rotateSheetLeft(): void {
    this.sheetRotation = (this.sheetRotation + 270) % 360;
  }

  rotateSheetRight(): void {
    this.sheetRotation = (this.sheetRotation + 90) % 360;
  }

  resetImage(): void {
    this.resetZoom();
  }

  // ── Drag / Pan mouse handlers (Translate-based) ──
  startSheetPan(event: MouseEvent): void {
    if (event.button !== 0) return;
    this.isPanningSheet = true;
    this.dragStartX = event.clientX - this.panX;
    this.dragStartY = event.clientY - this.panY;
  }

  onSheetPan(event: MouseEvent): void {
    if (!this.isPanningSheet) return;
    event.preventDefault();
    this.panX = event.clientX - this.dragStartX;
    this.panY = event.clientY - this.dragStartY;
  }

  stopSheetPan(): void {
    this.isPanningSheet = false;
  }

  @HostListener('window:mouseup')
  onWindowMouseUp(): void {
    if (this.isPanningSheet) {
      this.isPanningSheet = false;
    }
    if (this.isPanningModal) {
      this.isPanningModal = false;
    }
  }

  get isStudentNotEvaluated(): boolean {
    const status = this.evaluationDetails?.summary?.status || this.evaluatingStudent?.status;
    const pagesCount = (this.evaluationDetails?.pages || []).length;
    return status === 'Not Evaluated' || (!this.isLoadingEvaluation && pagesCount === 0);
  }

  get effectivePassMark(): number {
    if (this.evaluationDetails?.summary?.pass_mark != null) {
      return Number(this.evaluationDetails.summary.pass_mark);
    }
    const exam = (this.allPublishedExams || []).find((e) => String(e.exam_id) === String(this.selectedExamId));
    if (exam && exam.pass_mark != null) {
      return Number(exam.pass_mark);
    }
    return 50;
  }

  get isStudentPassed(): boolean {
    if (this.isLoadingEvaluation || this.isStudentNotEvaluated) return false;
    const pct = Number(this.evaluationDetails?.summary?.percentage || 0);
    return pct >= this.effectivePassMark;
  }

  private getFailingConfidenceCategories(q: any): Array<{ key: string; label: string; score: number; threshold: number }> {
    const bd = q?.confidence_breakdown;
    if (!bd || typeof bd !== 'object') return [];
    const labels: Record<string, string> = {
      handwriting_readability: 'Handwriting Readability',
      crossed_out_answers: 'Crossed-Out Answers',
      mcq_option_text_consistency: 'MCQ Option & Text Consistency',
      mcq_option_matching: 'MCQ Answer Matching',
      answer_page_continuity: 'Answer Page Identification & Continuity',
      question_number_identification: 'Question Number Identification',
    };
    const failing: Array<{ key: string; label: string; score: number; threshold: number }> = [];
    for (const [key, label] of Object.entries(labels)) {
      const score = bd[key];
      const threshold = Number(this.categoryThresholds[key] ?? 80);
      if (score != null && Number(score) >= 0 && Number(score) <= threshold) {
        failing.push({ key, label, score: Number(score), threshold });
      }
    }
    return failing;
  }

  isQuestionNeedsAttention(q: any): boolean {
    if (!q || this.isStudentNotEvaluated || q.attention_cleared) return false;
    return Boolean(
      q.manual_review_required ||
      this.getFailingConfidenceCategories(q).length > 0
    );
  }

  downloadEvaluationPdf(): void {
    const details = this.evaluationDetails;
    if (!details || !details.questions?.length) return;

    const prevFilter = this.evaluationCategoryFilter;
    const prevSplitMode = this.splitMode;
    const prevExpandedConfidence = new Set(this.expandedConfidenceQids);
    const prevModelStates = details.questions.map((q: any) => Boolean(q._showModelAnswer));
    const prevStudentStates = details.questions.map((q: any) => Boolean(q._showStudentAnswer));

    this.evaluationCategoryFilter = 'all';
    if (this.splitMode === 'viewer-expanded') {
      this.splitMode = 'split';
    }
    for (const q of details.questions) {
      const key = this.getConfidenceQuestionKey(q);
      if (key) this.expandedConfidenceQids.add(key);
      q._showModelAnswer = true;
      q._showStudentAnswer = true;
    }
    this.cdr.detectChanges();

    const restoreViewState = () => {
      this.evaluationCategoryFilter = prevFilter;
      this.splitMode = prevSplitMode;
      this.expandedConfidenceQids = prevExpandedConfidence;
      details.questions.forEach((q: any, idx: number) => {
        q._showModelAnswer = prevModelStates[idx];
        q._showStudentAnswer = prevStudentStates[idx];
      });
      this.cdr.detectChanges();
    };

    const wrapperEl = document.querySelector('.evaluate-view-wrapper') as HTMLElement | null;

    if (!wrapperEl) {
      restoreViewState();
      window.alert('Unable to capture evaluation view for PDF export.');
      return;
    }

    const wrapperClone = wrapperEl.cloneNode(true) as HTMLElement;
    restoreViewState();

    // Remove toolbar, left answer-sheet viewer, filter tabs, and interactive-only buttons
    const removeSelectors = [
      '.split-view-toolbar-row',
      '.answer-sheet-column-card',
      '.eval-filter-tabs-row',
      '.btn-back-students',
      '.btn-download-eval-pdf',
      '.btn-close-sheet-header',
      '.eval-missing-alert .alert-actions',
      '.attention-clear-footer',
      '.edit-marks-btn',
      '.marks-edit-inline',
      '.btn-toggle-answer',
      '.comment-actions-links',
      '.cb-chevron',
    ];
    for (const sel of removeSelectors) {
      wrapperClone.querySelectorAll(sel).forEach((el) => el.remove());
    }
    wrapperClone.classList.add('pdf-print-root');

    // Collect all active stylesheets & Angular scoped styles from the current page
    const headStylesHtml = Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
      .map((node) => node.outerHTML)
      .join('\n');

    const studentName = details.student_name || this.evaluatingStudent?.name || 'Student Evaluation';
    const baseHref = document.querySelector('base')?.href || window.location.origin + '/';

    const printHtml = `<!doctype html>
<html>
<head>
  <meta charset="utf-8">
  <base href="${baseHref}">
  <title>${String(studentName).replace(/[<>&"]/g, '')} - AI Evaluation Report</title>
  ${headStylesHtml}
  <style>
    * {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      margin: 0 !important;
      padding: 0 !important;
      background: #ffffff !important;
      height: auto !important;
      overflow: visible !important;
    }
    .pdf-print-root {
      padding: 12px !important;
      background: #ffffff !important;
      display: block !important;
      height: auto !important;
      max-height: none !important;
      overflow: visible !important;
    }
    .pdf-print-root .evaluation-split-grid {
      display: block !important;
      height: auto !important;
      max-height: none !important;
      overflow: visible !important;
    }
    .pdf-print-root .questions-evaluation-column-card {
      display: block !important;
      width: 100% !important;
      max-width: 100% !important;
      height: auto !important;
      max-height: none !important;
      overflow: visible !important;
      border: none !important;
      box-shadow: none !important;
      padding: 0 !important;
    }
    .pdf-print-root .eval-questions-scroll-list {
      display: block !important;
      max-height: none !important;
      height: auto !important;
      overflow: visible !important;
      padding: 0 !important;
    }
    .pdf-print-root .eval-header-top-card {
      box-shadow: none !important;
      margin-bottom: 14px !important;
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .pdf-print-root .question-review-card {
      display: block !important;
      page-break-inside: auto !important;
      break-inside: auto !important;
      margin-bottom: 14px !important;
    }
    .pdf-print-root .q-head-row,
    .pdf-print-root .mcq-option-row,
    .pdf-print-root .attention-inner-box,
    .pdf-print-root .cb-criterion-row {
      page-break-inside: avoid;
      break-inside: avoid;
    }
    .pdf-print-root .page-chip-btn {
      pointer-events: none !important;
    }
    @page {
      size: A4;
      margin: 8mm;
    }
  </style>
</head>
<body>
  ${wrapperClone.outerHTML}
  <script>
    window.onload = function () {
      setTimeout(function () { window.print(); }, 400);
    };
  </script>
</body>
</html>`;

    const printWin = window.open('', '_blank', 'width=1100,height=800');
    if (!printWin) {
      window.alert('Please allow pop-ups to download the evaluation PDF.');
      return;
    }
    printWin.document.open();
    printWin.document.write(printHtml);
    printWin.document.close();
  }

  getAttentionDetails(q: any): {
    title: string;
    reasons: string[];
    checkText: string;
    isReviewed: boolean;
  } | null {
    if (!this.isQuestionNeedsAttention(q)) return null;

    const isReviewed = Boolean(
      (q.marks_history && q.marks_history.length > 0) ||
      q.edit_reason ||
      (q.manual_marks != null && q.manual_marks !== q.ai_marks)
    );

    const items: Array<{ code: string; title: string; reason: string; action: string }> = [];
    const seenCodes = new Set<string>();

    const pushItem = (code: string, title: string, reason: string, action: string) => {
      if (seenCodes.has(code)) return;
      seenCodes.add(code);
      items.push({ code, title, reason, action });
    };

    // 1. Use reasons returned by AI
    if (Array.isArray(q.attention_reasons)) {
      for (const r of q.attention_reasons) {
        if (!r || !r.reason) continue;
        // Skip AI's low_confidence so the current admin category thresholds are respected below
        if (r.code === 'low_confidence') continue;
        pushItem(
          String(r.code || r.title || r.reason),
          String(r.title || 'Answer Needs Verification'),
          String(r.reason),
          String(r.action || 'Please review the student answer and marks.')
        );
      }
    }

    // 2. Per-category confidence thresholds
    const failingCats = this.getFailingConfidenceCategories(q);
    for (const f of failingCats) {
      pushItem(
        `low_${f.key}`,
        `${f.label} (${f.score}%)`,
        `${f.label} (${f.score}%) is at or below the configured threshold (${f.threshold}%).`,
        ''
      );
    }

    if (items.length === 0) return null;

    const aiActions = items
      .filter((i) => !i.code.startsWith('low_'))
      .map((i) => i.action)
      .filter(Boolean);

    let checkText = '';
    if (aiActions.length > 0) {
      checkText = Array.from(new Set(aiActions)).join(' ');
    } else if (failingCats.length === 1) {
      const f = failingCats[0];
      checkText = `${f.label} is at or below the configured ${f.threshold}% threshold in settings, so please check the student's answer and verify the awarded marks.`;
    } else if (failingCats.length > 1) {
      const names = failingCats.map((f) => f.label).join(', ');
      checkText = `${names} are at or below their configured thresholds in settings, so please check the student's answer and verify the awarded marks.`;
    }

    return {
      title: 'Answer Needs Verification',
      reasons: items.map((i) => i.reason),
      checkText,
      isReviewed,
    };
  }

  get evaluationQuestions(): any[] {
    const questions: any[] = this.evaluationDetails?.questions || [];
    if (this.isStudentNotEvaluated) {
      return this.evaluationCategoryFilter === 'all' ? questions : [];
    }
    if (this.evaluationCategoryFilter === 'needs_attention') {
      return questions.filter((q) => this.isQuestionNeedsAttention(q));
    } else if (this.evaluationCategoryFilter === 'marks_lost') {
      return questions.filter((q) => this.isQuestionMarksLost(q));
    }
    return questions;
  }

  get needsAttentionQuestionsCount(): number {
    if (this.isStudentNotEvaluated) return 0;
    const questions: any[] = this.evaluationDetails?.questions || [];
    return questions.filter((q) => this.isQuestionNeedsAttention(q)).length;
  }

  isQuestionMarksLost(q: any): boolean {
    if (!q || this.isStudentNotEvaluated) return false;
    const maxMarks = Number(q.max_marks);
    const awarded = q.marks_awarded != null ? Number(q.marks_awarded) : 0;
    if (Number.isNaN(maxMarks) || maxMarks <= 0) return false;
    return awarded < maxMarks;
  }

  get marksLostQuestionsCount(): number {
    if (this.isStudentNotEvaluated) return 0;
    const questions: any[] = this.evaluationDetails?.questions || [];
    return questions.filter((q) => this.isQuestionMarksLost(q)).length;
  }

  hasConfidenceBreakdown(q: any): boolean {
    return Boolean(q && q.confidence_breakdown && typeof q.confidence_breakdown === 'object');
  }

  private getConfidenceQuestionKey(q: any): string {
    return String(q?.question_id || q?.answer_id || q?.question_number || '');
  }

  isConfidenceBreakdownExpanded(q: any): boolean {
    const key = this.getConfidenceQuestionKey(q);
    return key ? this.expandedConfidenceQids.has(key) : false;
  }

  toggleConfidenceBreakdown(q: any): void {
    const key = this.getConfidenceQuestionKey(q);
    if (!key) return;
    if (this.expandedConfidenceQids.has(key)) {
      this.expandedConfidenceQids.delete(key);
    } else {
      this.expandedConfidenceQids.add(key);
    }
  }

  getConfidenceBreakdownRows(q: any): Array<{
    key: string;
    label: string;
    weight: number;
    score: number | null;
    isApplicable: boolean;
  }> {
    const bd = q?.confidence_breakdown || {};
    const defs = [
      { key: 'handwriting_readability', label: 'Handwriting Readability', weight: 20 },
      { key: 'crossed_out_answers', label: 'Crossed-Out Answers', weight: 15 },
      { key: 'mcq_option_text_consistency', label: 'MCQ Option & Text Consistency', weight: 20 },
      { key: 'mcq_option_matching', label: 'MCQ Answer Matching', weight: 10 },
      { key: 'answer_page_continuity', label: 'Answer Page Identification & Continuity', weight: 15 },
      { key: 'question_number_identification', label: 'Question Number Identification', weight: 20 },
    ];
    const isDesc = this.isDescriptive(q);
    const visibleDefs = isDesc
      ? defs.filter((d) => d.key !== 'mcq_option_text_consistency' && d.key !== 'mcq_option_matching')
      : defs;
    return visibleDefs.map((d) => {
      const raw = bd[d.key];
      const isApplicable = raw !== null && raw !== undefined && !Number.isNaN(Number(raw));
      return {
        key: d.key,
        label: d.label,
        weight: d.weight,
        score: isApplicable ? Number(raw) : null,
        isApplicable,
      };
    });
  }

  getReviewCommentKey(rc: any): string {
    return String(rc?.comment_id || rc?.issue || rc?.comment_text || '');
  }

  onReviewCommentClick(rc: any, q: any): void {
    const key = this.getReviewCommentKey(rc);
    if (this.activeReviewCommentKey === key && !rc?._editing) {
      this.activeReviewCommentKey = null;
      this.activeAnswerRegion = null;
      return;
    }
    this.activeReviewCommentKey = key;

    const targetRegion =
      (Array.isArray(rc?.regions) && rc.regions.find((r: any) => r?.box_2d?.length === 4)) ||
      (Array.isArray(q?.answer_regions) && q.answer_regions.find((r: any) => r?.box_2d?.length === 4)) ||
      null;

    const rawPage = targetRegion?.page ?? (Array.isArray(q?.detected_on_page) && q.detected_on_page.length > 0 ? q.detected_on_page[0] : null);

    if (rawPage !== null && rawPage !== undefined) {
      const pageNum = Number(rawPage);
      if (this.splitMode === 'eval-expanded') {
        this.splitMode = 'split';
        this.cdr.detectChanges();
      }
      const idx = this.evaluationPages.findIndex((p) => Number(p.page_number) === pageNum);
      const targetIdx = idx >= 0 ? idx : (pageNum > 0 && pageNum <= this.evaluationPages.length ? pageNum - 1 : -1);
      if (targetIdx >= 0) {
        this.selectSheetPage(targetIdx);
      }
      this.activeLocatorQuestionId = q?.question_id ?? null;

      if (targetRegion) {
        this.activeAnswerRegion = {
          page: pageNum,
          box_2d: targetRegion.box_2d,
          isCommentHighlight: true,
        };
        setTimeout(() => {
          this.focusOnRegion(targetRegion.box_2d);
          document.querySelector('.answer-sheet-column-card')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 150);
      } else {
        this.activeAnswerRegion = null;
        setTimeout(() => {
          document.querySelector('.answer-sheet-column-card')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
      }
    } else {
      this.activeAnswerRegion = null;
    }
  }

  getReviewComments(q: any, category: string): any[] {
    return (q.review_comments || []).filter((c: any) => c.category === category && !c.is_deleted);
  }

  hasReviewComments(q: any, category: string): boolean {
    return this.getReviewComments(q, category).length > 0;
  }

  isDescriptive(q: any): boolean {
    if (!q) return false;
    const type = String(q.question_type || '').toLowerCase();
    return type === 'descriptive' || type === 'paragraph';
  }

  isObjective(q: any): boolean {
    if (!q) return false;
    return !this.isDescriptive(q);
  }

  hasStudentAnswer(q: any): boolean {
    if (!q || !q.student_answer) return false;
    const text = String(q.student_answer).trim();
    if (!text) return false;
    const lower = text.toLowerCase();
    return (
      lower !== 'unattempted' &&
      lower !== 'none' &&
      lower !== 'not answered' &&
      lower !== 'not attempted' &&
      lower !== 'null' &&
      lower !== 'undefined'
    );
  }

  isOptionCorrect(opt: any): boolean {
    if (!opt) return false;
    return opt.is_correct === 1 || opt.is_correct === true || opt.is_correct === '1' || opt.is_correct === 'true';
  }

  isStudentSelectedOption(q: any, opt: any, index: number): boolean {
    if (!q || !opt) return false;
    const letter = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[index];
    const letterLower = letter.toLowerCase();

    // 1. Direct selected_option_id check (authoritative if present)
    if (q.selected_option_id) {
      const isMatchId = !!opt.id && String(q.selected_option_id).trim().toLowerCase() === String(opt.id).trim().toLowerCase();
      if (!isMatchId) return false;

      // If marks are 0 and this option is the correct option, do NOT mark as "Your Choice" (contradictory / wrong value)
      if (this.isOptionCorrect(opt) && (Number(q.marks_awarded ?? 1) === 0 || Number(q.ai_marks ?? 1) === 0)) {
        return false;
      }

      return true;
    }

    // 2. Check selected_option field (array or single value)
    if (q.selected_option) {
      const optIdLower = opt.id ? String(opt.id).trim().toLowerCase() : '';
      if (Array.isArray(q.selected_option)) {
        const selNorm = q.selected_option.map((s: any) => String(s).trim().toLowerCase());
        if (
          (optIdLower && selNorm.includes(optIdLower)) ||
          selNorm.includes(letterLower) ||
          (opt.text && selNorm.includes(opt.text.trim().toLowerCase()))
        ) {
          return true;
        }
      } else {
        const selStr = String(q.selected_option).trim().toLowerCase();
        if (
          (optIdLower && selStr === optIdLower) ||
          selStr === letterLower ||
          (opt.text && selStr === opt.text.trim().toLowerCase())
        ) {
          return true;
        }
      }
    }

    // 3. Fallback: Match from student_answer text when selected_option_id is not set
    if (this.isOptionCorrect(opt) && (Number(q.marks_awarded ?? 1) === 0 || Number(q.ai_marks ?? 1) === 0)) {
      return false;
    }
    const studentAns = (q.student_answer || '').trim();
    if (studentAns) {
      const stripOptPrefix = (s: string) =>
        String(s || '').replace(/^\s*(?:\([a-z]\)\s*|[a-z][\)\.\:]\s*|[a-z]-\s+)/i, '').trim();
      const cleanAns = studentAns
        .replace(/\[(unclear|illegible|scratch|scribble)\]/gi, '')
        .replace(/[*#_]/g, '')
        .replace(/^OPTION\s+/i, '')
        .trim();

      if (!cleanAns) return false;

      // Check letter patterns: A, A), (A), A., A-, A:
      const letterPatterns = [
        letter,
        `${letter})`,
        `(${letter})`,
        `${letter}.`,
        `${letter}-`,
        `${letter}:`
      ];

      const cleanAnsUpper = cleanAns.toUpperCase();
      if (letterPatterns.includes(cleanAnsUpper)) {
        return true;
      }

      // Check if student wrote letter pattern followed by text e.g. "B) Under" or "(B) Under"
      for (const pat of letterPatterns) {
        if (cleanAnsUpper.startsWith(`${pat} `) || cleanAnsUpper.startsWith(`${pat}\t`)) {
          return true;
        }
      }

      // Check direct or normalized text equality
      if (opt.text) {
        const normalize = (s: string) =>
          String(s || '')
            .replace(/\[(unclear|illegible|scratch|scribble)\]/gi, '')
            .replace(/[*#_]/g, '')
            .replace(/[\u2212−]/g, '-')
            .replace(/[²]/g, '^2')
            .replace(/[³]/g, '^3')
            .replace(/[±]/g, '+-')
            .replace(/\\pm/g, '+-')
            .replace(/√/g, 'sqrt')
            .replace(/\\sqrt/g, 'sqrt')
            .replace(/\\times/g, '*')
            .replace(/\\(sin|cos|tan|cot|sec|csc|ln|log|exp)\b/gi, '$1')
            .replace(/[$]/g, '')
            .replace(/\\/g, '')
            .replace(/[{}]/g, '')
            .replace(/\s+/g, '')
            .toLowerCase();

        const stripEq = (s: string) => s.replace(/^[a-z]\([a-z]\)=/, '').replace(/^[a-z]=/, '');

        const normClean = normalize(cleanAns);
        const normOpt = normalize(opt.text);

        if (cleanAns.toLowerCase() === opt.text.trim().toLowerCase()) {
          return true;
        }
        if (normClean && normOpt && (normClean === normOpt || normClean.replace(/[()]/g, '') === normOpt.replace(/[()]/g, ''))) {
          return true;
        }
        if (stripEq(normClean) && stripEq(normOpt) && (stripEq(normClean) === stripEq(normOpt) || stripEq(normClean).replace(/[()]/g, '') === stripEq(normOpt).replace(/[()]/g, ''))) {
          return true;
        }
      }
    }

    return false;
  }

  hasStudentSelectedAnyOption(q: any): boolean {
    if (!q || !q.options || !q.options.length) return false;
    return q.options.some((opt: any, index: number) => this.isStudentSelectedOption(q, opt, index));
  }

  getNonEmptyCategoryCount(q: any): number {
    let count = 0;
    if (this.hasReviewComments(q, 'missing')) count++;
    if (this.hasReviewComments(q, 'incorrect')) count++;
    if (this.hasReviewComments(q, 'incomplete')) count++;
    return count;
  }

  /**
   * Format review comment point for UI rendering:
   * Splits into student issue (Line 1) and correction/needed/complete (Line 2 in green).
   */
  parseCard(pointText: string | null | undefined): { issue: string; label: string; solution: string } | null {
    if (!pointText) return null;
    let clean = String(pointText).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    clean = clean.replace(/^(Incorrect|Incomplete|Missed)\s*:\s*/i, '').trim();

    const match = clean.match(/^(.*?)\s*(Correct|Needed|Complete)\s*:\s*(.*)$/i);
    if (match && (match[1].trim() || match[3].trim())) {
      const rawLabel = match[2].trim();
      const label = rawLabel.charAt(0).toUpperCase() + rawLabel.slice(1).toLowerCase();
      return {
        issue: match[1].trim(),
        label: label,
        solution: match[3].trim()
      };
    }
    return null;
  }

  formatCardText(pointText: string | null | undefined): string {
    if (!pointText) return '';
    let clean = String(pointText).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    return clean.replace(/^(Incorrect|Incomplete|Missed)\s*:\s*/i, '').trim();
  }

  // ─── Teacher Mark Override Handlers ───
  startEditMarks(q: any): void {
  if (this.isStudentReadOnly || this.evaluationPages.length === 0) {
    return; // Block opening the marks editor in student read-only mode or if no sheet is uploaded
  }
  q._editingMarks = true;
  q._editedMarks = q.marks_awarded != null ? q.marks_awarded : 0;
  q._marksEditReason = '';
  q._marksReasonError = false;
}

  cancelEditMarks(q: any): void {
    q._editingMarks = false;
    q._marksReasonError = false;
  }

  clearQuestionAttention(q: any): void {
    if (this.isStudentReadOnly || !q || q._clearingAttention) return;
    q._clearingAttention = true;

    const payload = {
      answer_id: q.answer_id,
      question_id: q.question_id,
      attempt_id: this.evaluationDetails?.attempt_id,
    };

    this.http.post<any>(`${API_BASE}/clear-question-attention`, payload).subscribe({
      next: (res) => {
        q._clearingAttention = false;
        if (res && res.status) {
          q.manual_review_required = false;
          q.attention_cleared = true;
          const nextStatus = res?.data?.display_status || (this.needsAttentionQuestionsCount === 0 ? 'AI Evaluated' : 'Need to Check');

          if (this.evaluatingStudent) {
            this.evaluatingStudent.status = nextStatus;
          }
          const matchedStudent = this.students.find(
            (s) => (this.evaluatingStudent?.user_id && s.user_id === this.evaluatingStudent.user_id) ||
              (this.evaluationDetails?.user_id && s.user_id === this.evaluationDetails.user_id)
          );
          if (matchedStudent) {
            matchedStudent.status = nextStatus;
          }
          if (this.evaluationDetails?.summary) {
            this.evaluationDetails.summary.status = nextStatus;
          }
          this.recalculateKpiTotals();
          this.filterStudents();
          notify('Question marked as cleared.', 'success');
        } else {
          notify(res?.statusMessage || 'Failed to clear attention.', 'error');
        }
      },
      error: (err) => {
        q._clearingAttention = false;
        notify(err?.error?.statusMessage || 'Failed to clear attention.', 'error');
      }
    });
  }

  saveMarks(q: any): void {
    if (this.isStudentReadOnly) return;
    if (!q._marksEditReason || !q._marksEditReason.trim()) {
      q._marksReasonError = true;
      return;
    }

    const enteredMarks = Number(q._editedMarks);
    const maxMarks = Number(q.max_marks);
    if (isNaN(enteredMarks) || enteredMarks < 0) {
      notify('Awarded marks cannot be negative or invalid.', 'error');
      return;
    }
    if (!isNaN(maxMarks) && maxMarks > 0 && enteredMarks > maxMarks) {
      notify(`Awarded marks cannot exceed maximum marks (${maxMarks}).`, 'error');
      return;
    }

    q._savingMarks = true;
    q._marksReasonError = false;

    let loggedUserId = '';
    const rawUser = localStorage.getItem('user_profile') || localStorage.getItem('user') || localStorage.getItem('user_info');
    if (rawUser) {
      try {
        const uObj = JSON.parse(rawUser);
        loggedUserId = uObj.user_id || uObj.id || '';
      } catch (e) { }
    }

    const payload = {
      answer_id: q.answer_id,
      question_id: q.question_id,
      attempt_id: this.evaluationDetails?.attempt_id,
      schedule_id: this.selectedExamId,
      user_id: this.evaluationDetails?.user_id,
      marks_awarded: Number(q._editedMarks) || 0,
      updated_by: loggedUserId,
      edit_reason: q._marksEditReason.trim()
    };

    this.http.post<any>(`${API_BASE}/update-descriptive-marks`, payload).subscribe({
      next: (res) => {
        q._savingMarks = false;
        q._editingMarks = false;
        if (res && res.status) {
          q.marks_awarded = Number(q._editedMarks) || 0;
          notify('Marks updated and logged to audit trail.', 'success');

          // Transition status to 'Manual Reviewed'
          if (this.evaluatingStudent) {
            this.evaluatingStudent.status = 'Manual Reviewed';
          }
          const matchedStudent = this.students.find(
            (s) => (this.evaluatingStudent?.user_id && s.user_id === this.evaluatingStudent.user_id) ||
              (this.evaluationDetails?.user_id && s.user_id === this.evaluationDetails.user_id)
          );
          if (matchedStudent) {
            matchedStudent.status = 'Manual Reviewed';
          }
          if (this.evaluationDetails?.summary) {
            this.evaluationDetails.summary.status = 'Manual Reviewed';
          }

          // Sync in-memory cache in allPublishedExams immediately
          const currentExam = this.allPublishedExams.find(
            (e) => String(e.exam_id) === String(this.selectedExamId) || String(e.test_id) === String(this.selectedExamId)
          );
          if (currentExam && Array.isArray(currentExam.assigned_users)) {
            const targetUid = this.evaluatingStudent?.user_id || this.evaluationDetails?.user_id;
            const u = currentExam.assigned_users.find((au: any) => String(au.user_id) === String(targetUid));
            if (u) {
              u.evaluation_status = 'Manual Reviewed';
              u.status = 'Manual Reviewed';
              if (this.evaluationDetails?.summary?.marks_awarded != null) {
                u.score = this.evaluationDetails.summary.marks_awarded;
                u.marks_awarded = this.evaluationDetails.summary.marks_awarded;
              }
            }
          }

          this.recalculateKpiTotals();
          this.filterStudents();

          // Reload evaluation details to refresh MarksHistory & Summary
          if (this.selectedExamId && this.evaluationDetails?.user_id) {
            this.loadEvaluationDetails(this.selectedExamId, this.evaluationDetails.user_id);
          }
        } else {
          notify(res?.statusMessage || 'Failed to update marks.', 'error');
        }
      },
      error: (err) => {
        q._savingMarks = false;
        console.error('Error saving marks:', err);
        notify(err?.error?.statusMessage || 'Error saving marks.', 'error');
      }
    });
  }

  // ─── Rubric Comment Handlers ───
  startEditComment(comment: any): void {
    if (this.isStudentReadOnly) return;
    comment._editing = true;
    comment._editedText = comment.comment_text;
  }

  cancelEditComment(comment: any): void {
    comment._editing = false;
  }

  saveReviewComment(comment: any): void {
    if (this.isStudentReadOnly) return;
    if (!comment._editedText || !comment._editedText.trim()) return;

    const payload = {
      comment_id: comment.comment_id,
      action: 'edit',
      comment_text: comment._editedText.trim(),
      edit_reason: 'Teacher modified rubric feedback'
    };

    this.http.post<any>(`${API_BASE}/update-review-comment`, payload).subscribe({
      next: (res) => {
        if (res && res.status) {
          comment.comment_text = comment._editedText.trim();
          comment._editing = false;
          notify('Rubric point updated.', 'success');

          // Transition status to 'Manual Reviewed'
          if (this.evaluatingStudent) {
            this.evaluatingStudent.status = 'Manual Reviewed';
          }
          const matchedStudent = this.students.find(
            (s) => (this.evaluatingStudent?.user_id && s.user_id === this.evaluatingStudent.user_id) ||
              (this.evaluationDetails?.user_id && s.user_id === this.evaluationDetails.user_id)
          );
          if (matchedStudent) {
            matchedStudent.status = 'Manual Reviewed';
          }
          if (this.evaluationDetails?.summary) {
            this.evaluationDetails.summary.status = 'Manual Reviewed';
          }

          // Sync in-memory cache in allPublishedExams immediately
          const currentExam = this.allPublishedExams.find(
            (e) => String(e.exam_id) === String(this.selectedExamId) || String(e.test_id) === String(this.selectedExamId)
          );
          if (currentExam && Array.isArray(currentExam.assigned_users)) {
            const targetUid = this.evaluatingStudent?.user_id || this.evaluationDetails?.user_id;
            const u = currentExam.assigned_users.find((au: any) => String(au.user_id) === String(targetUid));
            if (u) {
              u.evaluation_status = 'Manual Reviewed';
              u.status = 'Manual Reviewed';
              if (this.evaluationDetails?.summary?.marks_awarded != null) {
                u.score = this.evaluationDetails.summary.marks_awarded;
                u.marks_awarded = this.evaluationDetails.summary.marks_awarded;
              }
            }
          }

          this.recalculateKpiTotals();
          this.filterStudents();
        } else {
          notify(res?.statusMessage || 'Failed to update comment.', 'error');
        }
      },
      error: (err) => {
        console.error('Error updating review comment:', err);
        notify('Error updating review comment.', 'error');
      }
    });
  }

  confirmDeleteComment(comment: any, q: any): void {
    if (this.isStudentReadOnly) return;
    const payload = {
      comment_id: comment.comment_id,
      action: 'delete'
    };

    this.http.post<any>(`${API_BASE}/update-review-comment`, payload).subscribe({
      next: (res) => {
        if (res && res.status) {
          comment.is_deleted = 1;
          notify('Rubric point deleted.', 'success');

          // Transition status to 'Manual Reviewed'
          if (this.evaluatingStudent) {
            this.evaluatingStudent.status = 'Manual Reviewed';
          }
          const matchedStudent = this.students.find(
            (s) => (this.evaluatingStudent?.user_id && s.user_id === this.evaluatingStudent.user_id) ||
              (this.evaluationDetails?.user_id && s.user_id === this.evaluationDetails.user_id)
          );
          if (matchedStudent) {
            matchedStudent.status = 'Manual Reviewed';
          }
          if (this.evaluationDetails?.summary) {
            this.evaluationDetails.summary.status = 'Manual Reviewed';
          }

          // Sync in-memory cache in allPublishedExams immediately
          const currentExam = this.allPublishedExams.find(
            (e) => String(e.exam_id) === String(this.selectedExamId) || String(e.test_id) === String(this.selectedExamId)
          );
          if (currentExam && Array.isArray(currentExam.assigned_users)) {
            const targetUid = this.evaluatingStudent?.user_id || this.evaluationDetails?.user_id;
            const u = currentExam.assigned_users.find((au: any) => String(au.user_id) === String(targetUid));
            if (u) {
              u.evaluation_status = 'Manual Reviewed';
              u.status = 'Manual Reviewed';
              if (this.evaluationDetails?.summary?.marks_awarded != null) {
                u.score = this.evaluationDetails.summary.marks_awarded;
                u.marks_awarded = this.evaluationDetails.summary.marks_awarded;
              }
            }
          }

          this.recalculateKpiTotals();
          this.filterStudents();
        } else {
          notify(res?.statusMessage || 'Failed to delete comment.', 'error');
        }
      },
      error: (err) => {
        console.error('Error deleting review comment:', err);
        notify('Error deleting review comment.', 'error');
      }
    });
  }


  setSplitMode(mode: 'split' | 'viewer-expanded' | 'eval-expanded'): void {
    this.splitMode = mode;
  }

  formatPagesInfo(count: number): string {
    if (!count || count <= 0) return 'Not uploaded';
    return count === 1 ? '1 page' : `${count} pages`;
  }

  hasPagesInfo(pagesInfo?: string): boolean {
    return !!pagesInfo && pagesInfo !== 'Not uploaded';
  }

  getPagesCountOnly(pagesInfo?: string): string {
    if (!pagesInfo || pagesInfo === 'Not uploaded') return '0';
    const match = pagesInfo.match(/\d+/);
    return match ? match[0] : pagesInfo;
  }

  // ─── Attach Answer Sheet Modal Handlers ───
  hasAttachedSheet(student?: StudentEvaluation | null): boolean {
    if (!student) return false;
    if (this.hasPagesInfo(student.pagesInfo)) return true;
    if (student.isUploaded) return true;
    if (student.status && student.status !== 'Not Evaluated') return true;
    if (student.matchedFile || student.rawFile || (student.scannedPagesData && student.scannedPagesData.length > 0)) return true;
    return false;
  }

  onAttachClick(student: StudentEvaluation): void {
    if (this.hasAttachedSheet(student)) {
      this.pendingAttachStudent = student;
      this.isAttachConfirmPopupOpen = true;
    } else {
      this.attachMode = 'replace';
      this.openAttachModal(student);
    }
  }

  chooseAttachAction(action: 'replace' | 'add'): void {
    this.attachMode = action;
    const targetStudent = this.pendingAttachStudent;
    this.closeAttachConfirmPopup();
    if (targetStudent) {
      this.openAttachModal(targetStudent);
    }
  }

  closeAttachConfirmPopup(): void {
    this.isAttachConfirmPopupOpen = false;
    this.pendingAttachStudent = null;
  }

  // ─── Attach Answer Sheet: Live AI Evaluation Progress State ───
  isEvalProgressExpanded: boolean = false;
  evalProgressTotal: number = 0;
  evalProgressCompleted: number = 0;
  evalProgressPercent: number = 0;
  evalQuestionList: Array<{
    number: number;
    status: 'Evaluated' | 'Evaluating' | 'Waiting' | 'Failed';
  }> = [];
  private evalProgressInterval: any = null;

  get evalProgressRemaining(): number {
    return Math.max(0, this.evalProgressTotal - this.evalProgressCompleted);
  }

  toggleEvalProgressDetails(): void {
    this.isEvalProgressExpanded = !this.isEvalProgressExpanded;
  }

  openAttachModal(student?: StudentEvaluation): void {
    if (this.isStudentReadOnly) return;
    this.selectedStudentForAttach = student || this.evaluatingStudent || null;
    this.isAttachModalOpen = true;
    this.selectedFilesList = [];
    this.uploadedRawFiles = [];
    this.isEvalProgressExpanded = false;
    this.evalProgressTotal = 0;
    this.evalProgressCompleted = 0;
    this.evalProgressPercent = 0;
    this.evalQuestionList = [];
    if (this.evalProgressInterval) {
      clearInterval(this.evalProgressInterval);
      this.evalProgressInterval = null;
    }
    if (this.splitPollInterval) {
      clearInterval(this.splitPollInterval);
      this.splitPollInterval = null;
    }
    for (const card of this.multiPdfBatches) {
      if (card.pollInterval) {
        clearInterval(card.pollInterval);
        card.pollInterval = null;
      }
      if (card.uploadSub) {
        card.uploadSub.unsubscribe();
        card.uploadSub = null;
      }
    }
  }

  closeAttachModal(): void {
    if (this.evalProgressInterval) {
      clearInterval(this.evalProgressInterval);
      this.evalProgressInterval = null;
    }
    if (this.splitPollInterval) {
      clearInterval(this.splitPollInterval);
      this.splitPollInterval = null;
    }
    for (const card of this.multiPdfBatches) {
      if (card.pollInterval) {
        clearInterval(card.pollInterval);
        card.pollInterval = null;
      }
      if (card.uploadSub) {
        card.uploadSub.unsubscribe();
        card.uploadSub = null;
      }
    }
    this.isAttachModalOpen = false;
    this.selectedStudentForAttach = null;
    this.selectedFilesList = [];
    this.uploadedRawFiles = [];
    this.isUploading = false;
    this.isEvalProgressExpanded = false;
    this.evalProgressTotal = 0;
    this.evalProgressCompleted = 0;
    this.evalProgressPercent = 0;
    this.evalQuestionList = [];
  }

  removeFileFromList(index: number): void {
    if (index >= 0 && index < this.selectedFilesList.length) {
      this.selectedFilesList.splice(index, 1);
      if (index < this.uploadedRawFiles.length) {
        this.uploadedRawFiles.splice(index, 1);
      }
    }
  }

  onModalDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
  }

  onModalDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
  }

  onModalFileDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.isUploading) return;
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.processFilesForAttach(files);
    }
  }

  onMultipleFilesSelected(event: any): void {
    const files: FileList = event.target?.files;
    if (files && files.length > 0) {
      this.processFilesForAttach(files);
    }
    // Reset file input value so user can re-select same file if needed
    if (event.target) {
      event.target.value = '';
    }
  }

  private processFilesForAttach(files: FileList | File[]): void {
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      // Avoid duplicate additions of the exact same filename
      const exists = this.uploadedRawFiles.some(existing => existing.name === f.name && existing.size === f.size);
      if (!exists) {
        this.uploadedRawFiles.push(f);
        const sizeMb = (f.size / (1024 * 1024)).toFixed(1);
        this.selectedFilesList.push({
          id: `file_${Date.now()}_${i}`,
          name: f.name,
          size: `${Number(sizeMb) > 0 ? sizeMb : '0.8'} MB`,
          pages: f.name.toLowerCase().endsWith('.pdf') ? 'PDF Document' : 'Image File'
        });
      }
    }
  }

  attachAndEvaluateAll(): void {
    const targetStudent = this.selectedStudentForAttach || this.evaluatingStudent;
    const userId = targetStudent?.user_id;
    const examId = this.selectedExamId;

    if (!examId || !userId) {
      notify('Please select a valid exam and student.', 'info');
      return;
    }

    if (this.uploadedRawFiles.length === 0) {
      notify('Please choose at least one PDF or image file to upload.', 'info');
      return;
    }

    // Pre-flight estimation check for single student paper
    const estPages = Math.max(1, this.uploadedRawFiles.length);
    const targetInstId = this.getTargetInstituteId();
    this.http.post<any>(`${API_BASE}/test-evaluation/estimate-credits`, {
      exam_id: examId,
      institute_id: targetInstId,
      students: [{ user_id: userId, student_name: targetStudent?.name, pages: estPages }]
    }).subscribe({
      next: (est) => {
        if (est && est.status && !est.has_sufficient) {
          this.aiCreditAlert.confirmEvaluationEstimate({
            title: 'Insufficient Credits for Single Evaluation',
            totalStudents: 1,
            totalPages: est.total_pages || estPages,
            estimatedTokens: est.estimated_tokens,
            availableCredits: est.available_credits,
            usableCredits: est.usable_credits,
            minimumReserve: 1000,
            feasibleCount: est.feasible_count,
            pendingCount: est.pending_count,
            cancelText: 'Close',
            confirmText: 'Understood'
          });
          return;
        }
        this.executeSingleUploadAndEvaluate(examId, userId, targetStudent);
      },
      error: () => {
        this.executeSingleUploadAndEvaluate(examId, userId, targetStudent);
      }
    });
  }

  private executeSingleUploadAndEvaluate(examId: string, userId: string, targetStudent: any): void {
    this.isUploading = true;
    this.isEvalProgressExpanded = false;

    // Initialize Question Progress from exam details or default to 5
    const parsedQ = parseInt(String(this.testDetails?.totalQuestions || '').replace(/[^\d]/g, ''), 10);
    const totalQ = parsedQ > 0 ? parsedQ : 5;
    this.evalProgressTotal = totalQ;
    this.evalProgressCompleted = 0;
    this.evalProgressPercent = 0;

    if (targetStudent) {
      targetStudent.isEvaluating = true;
      targetStudent.isQueued = false;
      targetStudent.status = 'Evaluating...';
      targetStudent.actionText = 'Evaluating...';
      targetStudent.actionClass = 'btn-evaluating-pulse';
      targetStudent.completedQuestions = 0;
      targetStudent.totalQuestions = totalQ;
    }

    this.evalQuestionList = Array.from({ length: totalQ }, (_, i) => ({
      number: i + 1,
      status: (i === 0 ? 'Evaluating' : 'Waiting') as 'Evaluated' | 'Evaluating' | 'Waiting' | 'Failed'
    }));

    if (this.evalProgressInterval) {
      clearInterval(this.evalProgressInterval);
      this.evalProgressInterval = null;
    }
    if (this.splitPollInterval) {
      clearInterval(this.splitPollInterval);
      this.splitPollInterval = null;
    }
    for (const card of this.multiPdfBatches) {
      if (card.pollInterval) {
        clearInterval(card.pollInterval);
        card.pollInterval = null;
      }
      if (card.uploadSub) {
        card.uploadSub.unsubscribe();
        card.uploadSub = null;
      }
    }
    if (this.singleEvalEventSource) {
      this.singleEvalEventSource.close();
      this.singleEvalEventSource = undefined;
    }

    const handleSingleEvalSuccess = (res: any) => {
      if (this.singleEvalEventSource) {
        this.singleEvalEventSource.close();
        this.singleEvalEventSource = undefined;
      }
      this.evalProgressCompleted = this.evalProgressTotal;
      this.evalProgressPercent = 100;
      this.evalQuestionList.forEach(q => q.status = 'Evaluated');
      this.cdr.detectChanges();

      setTimeout(() => {
        this.isUploading = false;
        notify(res?.statusMessage || 'Answer sheet uploaded successfully.', 'success');
        if (targetStudent) {
          const finalStatus = this.resolveCompletedEvalStatus(res.data?.display_status);
          const pagesCount = res.data?.total_pages || res.data?.pages?.length || 1;
          targetStudent.pagesInfo = this.formatPagesInfo(pagesCount);
          targetStudent.missingPagesWarning = undefined;
          targetStudent.isEvaluating = false;
          targetStudent.isQueued = false;
          targetStudent.status = finalStatus;
          if (res.data?.marks) {
            targetStudent.marks = res.data.marks;
          }
          const totalMarksVal = parseFloat(String(this.testDetails?.totalMarks || '').replace(/[^\d.]/g, '')) || 0;
          const passMarkVal = this.effectivePassMark;
          const scoreVal = parseFloat(String(targetStudent.marks).split('/')[0]);
          if (!isNaN(scoreVal) && totalMarksVal > 0) {
            const studentPct = (scoreVal / totalMarksVal) * 100;
            targetStudent.result = studentPct >= passMarkVal ? 'Pass' : 'Fail';
          }
          targetStudent.matchedFile = undefined;
          targetStudent.isUploaded = true;
          targetStudent.actionText = 'Review';
          targetStudent.actionClass = 'btn-solid-blue';

          const currentExam = this.allPublishedExams.find(e => e.exam_id === examId);
          if (currentExam && Array.isArray(currentExam.assigned_users)) {
            const u = currentExam.assigned_users.find((au: any) => String(au.user_id) === String(userId));
            if (u) {
              const finalStatus = this.resolveCompletedEvalStatus(res.data?.display_status);
              u.pages_count = pagesCount;
              u.evaluation_status = finalStatus;
              u.status = finalStatus;
              u.score = res.data?.score != null ? res.data.score : u.score;
              u.marks_awarded = res.data?.score != null ? res.data.score : u.marks_awarded;
              u.percentage = res.data?.percentage != null ? res.data.percentage : u.percentage;
            }
          }

          this.recalculateKpiTotals();
          this.filterStudents();
          this.cdr.detectChanges();
        }
        this.closeAttachModal();
        if (this.currentView === 'evaluate' && this.evaluatingStudent?.user_id === userId) {
          this.loadEvaluationDetails(examId, userId);
        }
      }, 600);
    };

    const handleSingleEvalFailure = (msg: string, rawErr?: any) => {
      if (this.singleEvalEventSource) {
        this.singleEvalEventSource.close();
        this.singleEvalEventSource = undefined;
      }
      this.isUploading = false;
      if (targetStudent) {
        targetStudent.isEvaluating = false;
        targetStudent.isQueued = false;
        targetStudent.status = 'Failed';
        targetStudent.actionText = 'Retry';
        targetStudent.actionClass = 'btn-retry-danger';
        targetStudent.failureReason = this.formatFailureReason(msg);
      }
      const activeQ = this.evalQuestionList.find(q => q.status === 'Evaluating');
      if (activeQ) activeQ.status = 'Failed';
      this.cdr.detectChanges();
      if (!rawErr || !this.aiCreditAlert.handleAiError(rawErr, 'Paper Evaluation')) {
        notify(msg || 'Failed to upload answer sheet.', 'error');
      }
    };

    const formData = new FormData();
    formData.append('exam_id', examId);
    formData.append('schedule_id', examId);
    formData.append('user_id', userId);
    formData.append('replace', this.attachMode === 'add' ? 'false' : 'true');
    const targetInstId = this.getTargetInstituteId();
    if (targetInstId) {
      formData.append('institute_id', targetInstId);
    }

    for (let i = 0; i < this.uploadedRawFiles.length; i++) {
      formData.append('file', this.uploadedRawFiles[i]);
    }

    this.http.post<any>(`${API_BASE}/test-evaluation/upload-answer-sheet-async`, formData).subscribe({
      next: (res) => {
        if (!res || !res.status || !res.job_id) {
          handleSingleEvalFailure(res?.statusMessage || 'Failed to start AI evaluation.');
          return;
        }

        const token = sessionStorage.getItem('token') || '';
        const streamUrl = `${API_BASE}/test-evaluation/single-eval-stream/${res.job_id}?token=${encodeURIComponent(token)}`;
        const es = new EventSource(streamUrl);
        this.singleEvalEventSource = es;

        es.addEventListener('questions_detected', (e: any) => {
          try {
            const data = JSON.parse(e.data);
            const qNums: number[] = Array.isArray(data.question_numbers) && data.question_numbers.length > 0
              ? data.question_numbers
              : Array.from({ length: data.total_questions || totalQ }, (_, i) => i + 1);
            this.evalProgressTotal = qNums.length;
            this.evalProgressCompleted = 0;
            this.evalProgressPercent = 0;
            this.evalQuestionList = qNums.map((qn, idx) => ({
              number: qn,
              status: (idx === 0 ? 'Evaluating' : 'Waiting') as 'Evaluated' | 'Evaluating' | 'Waiting' | 'Failed'
            }));
            if (targetStudent) {
              targetStudent.completedQuestions = 0;
              targetStudent.totalQuestions = qNums.length;
            }
            this.cdr.detectChanges();
          } catch { }
        });

        es.addEventListener('question_ai_evaluated', (e: any) => {
          try {
            const data = JSON.parse(e.data);
            const qNum = Number(data.question_number);
            const item = this.evalQuestionList.find(q => q.number === qNum);
            if (item && item.status === 'Waiting') {
              item.status = 'Evaluating';
            }
            this.cdr.detectChanges();
          } catch { }
        });

        es.addEventListener('question_saved', (e: any) => {
          try {
            const data = JSON.parse(e.data);
            const qNum = Number(data.question_number);
            const item = this.evalQuestionList.find(q => q.number === qNum);
            if (item) {
              item.status = data.status === 'Failed' ? 'Failed' : 'Evaluated';
            }
            const nextWaiting = this.evalQuestionList.find(q => q.status === 'Waiting');
            if (nextWaiting && !this.evalQuestionList.some(q => q.status === 'Evaluating')) {
              nextWaiting.status = 'Evaluating';
            }
            const savedCount = data.completed_questions !== undefined
              ? Number(data.completed_questions)
              : this.evalQuestionList.filter(q => q.status === 'Evaluated').length;
            const totalCount = data.total_questions !== undefined
              ? Number(data.total_questions)
              : (this.evalQuestionList.length || this.evalProgressTotal || 1);
            this.evalProgressTotal = totalCount;
            this.evalProgressCompleted = savedCount;
            this.evalProgressPercent = Math.min(100, Math.round((savedCount / Math.max(1, totalCount)) * 100));
            if (targetStudent) {
              targetStudent.completedQuestions = savedCount;
              targetStudent.totalQuestions = totalCount;
            }
            this.cdr.detectChanges();
          } catch { }
        });

        es.addEventListener('completed', (e: any) => {
          try {
            const data = JSON.parse(e.data);
            handleSingleEvalSuccess(data);
          } catch {
            handleSingleEvalSuccess({ status: true, statusMessage: 'Answer sheet evaluated successfully.' });
          }
        });

        es.addEventListener('eval_error', (e: any) => {
          let errMsg = 'AI evaluation failed. Please retry.';
          try {
            const data = JSON.parse(e.data);
            errMsg = data?.statusMessage || errMsg;
          } catch { }
          handleSingleEvalFailure(errMsg);
        });

        es.onerror = () => {
          if (this.isUploading && this.singleEvalEventSource) {
            handleSingleEvalFailure('Lost connection to AI evaluation stream. Please retry.');
          }
        };
      },
      error: (err) => {
        console.error('Error uploading answer sheet:', err);
        const errMsg = err?.error?.statusMessage || err?.error?.message || err?.error?.error || 'Error uploading answer sheet. Please retry.';
        handleSingleEvalFailure(errMsg, err);
      }
    });
  }

  // ─── Scan Answer Sheet Modal Handlers (Production-Ready) ───
  openScanModal(student?: StudentEvaluation): void {
    if (this.isStudentReadOnly) return;
    this.selectedStudentForScan = student || this.students[0] || null;
    this.isScanModalOpen = true;
    this.cameraError = '';

    // Production standard: Start with Page 1 ready to capture (no fake pre-scanned pages)
    this.scannedPages = [
      { id: `p_${Date.now()}_1`, pageNumber: 1, status: 'ready' }
    ];
    this.activeScanPageIndex = 0;

    this.initCamera();
  }

  closeScanModal(): void {
    this.stopCameraStream();
    this.isScanModalOpen = false;
    this.selectedStudentForScan = null;
    this.cameraError = '';
  }

  async initCamera(): Promise<void> {
    this.cameraError = '';

    // Verify secure context (required for production/Azure HTTPS deployments)
    if (typeof window !== 'undefined' && !window.isSecureContext && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
      this.cameraError = 'Camera access requires a secure connection (HTTPS). Please open this site over HTTPS or localhost.';
      this.isCameraStreaming = false;
      return;
    }

    if (typeof navigator === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.cameraError = 'Camera API is not supported on this browser or platform.';
      this.isCameraStreaming = false;
      return;
    }

    try {
      // 1. Request camera permission from browser
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        },
        audio: false
      };

      const initialStream = await navigator.mediaDevices.getUserMedia(constraints);
      this.mediaStream = initialStream;
      this.isCameraStreaming = true;
      this.cameraError = '';
      this.attachStreamToVideo();

      // 2. Enumerate real camera devices now that permission is granted
      await this.enumerateCameraDevices();
    } catch (err: any) {
      this.handleCameraError(err);
    }
  }

  async enumerateCameraDevices(): Promise<void> {
    try {
      if (typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
        const devices = await navigator.mediaDevices.enumerateDevices();
        const videoInputs = devices.filter((d) => d.kind === 'videoinput');
        if (videoInputs.length > 0) {
          this.availableCameras = videoInputs.map((d, index) => ({
            id: d.deviceId,
            label: d.label || (index === 0 ? 'Integrated Camera' : `Camera ${index + 1}`)
          }));

          // Sync selected camera id if available
          const activeTrack = this.mediaStream?.getVideoTracks()[0];
          const activeSettings = activeTrack?.getSettings();
          if (activeSettings?.deviceId) {
            this.selectedCameraId = activeSettings.deviceId;
          } else if (this.availableCameras.length > 0 && !this.availableCameras.some((c: { id: string; label: string }) => c.id === this.selectedCameraId)) {
            this.selectedCameraId = this.availableCameras[0].id;
          }
        }
      }
    } catch (err: any) {
      console.warn('Could not enumerate camera devices:', err);
    }
  }

  async startCameraStream(deviceId?: string): Promise<void> {
    this.stopCameraStream();
    this.cameraError = '';
    try {
      if (typeof navigator !== 'undefined' && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const constraints: MediaStreamConstraints = {
          video: deviceId && deviceId !== 'default'
            ? { deviceId: { exact: deviceId }, width: { ideal: 1920 }, height: { ideal: 1080 } }
            : { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false
        };
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        this.mediaStream = stream;
        this.isCameraStreaming = true;
        this.cameraError = '';
        this.attachStreamToVideo();
        await this.enumerateCameraDevices();
      }
    } catch (err: any) {
      this.handleCameraError(err);
    }
  }

  private attachStreamToVideo(): void {
    if (this.scannerVideoElement && this.mediaStream) {
      if (this.scannerVideoElement.srcObject !== this.mediaStream) {
        this.scannerVideoElement.srcObject = this.mediaStream;
      }
      this.scannerVideoElement.play().catch((err) => {
        console.warn('Video auto-play interrupted:', err);
      });
    }
  }

  private handleCameraError(err: any): void {
    this.stopCameraStream();
    console.error('Camera access error:', err);
    const errorName = err?.name || '';
    if (errorName === 'NotAllowedError' || errorName === 'PermissionDeniedError') {
      this.cameraError = 'Camera permission was denied. Please allow camera access in your browser settings to scan answer sheets.';
    } else if (errorName === 'NotFoundError' || errorName === 'DevicesNotFoundError') {
      this.cameraError = 'No camera device found. Please connect a webcam or camera to continue.';
    } else if (errorName === 'NotReadableError' || errorName === 'TrackStartError') {
      this.cameraError = 'Camera is in use by another application or tab. Please close other applications and retry.';
    } else if (errorName === 'OverconstrainedError') {
      this.cameraError = 'The requested camera resolution is not supported. Retrying standard resolution...';
      navigator.mediaDevices?.getUserMedia({ video: true })
        .then((stream) => {
          this.mediaStream = stream;
          this.isCameraStreaming = true;
          this.cameraError = '';
          this.attachStreamToVideo();
        })
        .catch(() => {
          this.cameraError = 'Could not initialize camera. Please check your camera connection.';
        });
    } else {
      this.cameraError = err?.message || 'Could not access the camera. Please check permissions and try again.';
    }
  }

  onCameraChange(deviceId: string): void {
    this.selectedCameraId = deviceId;
    this.startCameraStream(deviceId);
  }

  stopCameraStream(): void {
    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track: MediaStreamTrack) => {
        track.stop();
      });
      this.mediaStream = null;
    }
    if (this.scannerVideoElement) {
      this.scannerVideoElement.srcObject = null;
    }
    this.isCameraStreaming = false;
  }

  get completedScannedCount(): number {
    return this.scannedPages.filter((p: ScannedPageItem) => p.status === 'scanned').length;
  }

  get activePageNumber(): number {
    if (this.scannedPages[this.activeScanPageIndex]) {
      return this.scannedPages[this.activeScanPageIndex].pageNumber;
    }
    return this.scannedPages.length + 1;
  }

  get currentActivePage(): ScannedPageItem | null {
    return this.scannedPages[this.activeScanPageIndex] || null;
  }

  selectScanPage(index: number): void {
    if (index >= 0 && index < this.scannedPages.length) {
      this.activeScanPageIndex = index;
      if (this.scannedPages[index].status === 'ready') {
        if (!this.isCameraStreaming) {
          this.startCameraStream(this.selectedCameraId);
        } else {
          this.attachStreamToVideo();
        }
      }
    }
  }

  addNewPage(): void {
    // If the last page is already ready, focus on it
    const lastPage = this.scannedPages[this.scannedPages.length - 1];
    if (lastPage && lastPage.status === 'ready') {
      this.activeScanPageIndex = this.scannedPages.length - 1;
      if (!this.isCameraStreaming) {
        this.startCameraStream(this.selectedCameraId);
      } else {
        this.attachStreamToVideo();
      }
      return;
    }

    const nextPageNum = this.scannedPages.length > 0
      ? Math.max(...this.scannedPages.map((p: ScannedPageItem) => p.pageNumber)) + 1
      : 1;
    this.scannedPages.push({
      id: `p_${Date.now()}_${nextPageNum}`,
      pageNumber: nextPageNum,
      status: 'ready'
    });
    this.activeScanPageIndex = this.scannedPages.length - 1;

    if (!this.isCameraStreaming) {
      this.startCameraStream(this.selectedCameraId);
    } else {
      this.attachStreamToVideo();
    }
  }

  removePage(index: number, event?: MouseEvent): void {
    if (event) {
      event.stopPropagation();
    }
    if (this.scannedPages.length > 1 && index >= 0 && index < this.scannedPages.length) {
      this.scannedPages.splice(index, 1);
      // Renumber sequentially
      this.scannedPages.forEach((p: ScannedPageItem, i: number) => (p.pageNumber = i + 1));
      this.activeScanPageIndex = Math.min(this.activeScanPageIndex, this.scannedPages.length - 1);
      const currentPage = this.scannedPages[this.activeScanPageIndex];
      if (currentPage && currentPage.status === 'ready' && !this.isCameraStreaming) {
        this.startCameraStream(this.selectedCameraId);
      }
    }
  }

  captureCurrentPage(): void {
    if (this.activeScanPageIndex < 0 || this.activeScanPageIndex >= this.scannedPages.length) {
      return;
    }

    const video = this.scannerVideoElement;
    if (!this.isCameraStreaming || !video || video.videoWidth === 0 || video.videoHeight === 0) {
      console.warn('Cannot capture frame: Camera is not actively streaming.');
      return;
    }

    // Trigger camera shutter flash
    this.isFlashing = true;
    setTimeout(() => (this.isFlashing = false), 220);

    // Capture real frame from video using full source dimensions
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const capturedDataUrl = canvas.toDataURL('image/jpeg', 0.92);

    const targetPage = this.scannedPages[this.activeScanPageIndex];
    targetPage.status = 'scanned';
    targetPage.dataUrl = capturedDataUrl;
    targetPage.timestamp = Date.now();

    // Convert to Blob for backend upload/storage readiness
    canvas.toBlob((blob) => {
      if (blob) {
        targetPage.blob = blob;
      }
    }, 'image/jpeg', 0.92);

    // Automatically create and advance to next page in ready state
    const nextPageNum = this.scannedPages.length + 1;
    this.scannedPages.push({
      id: `p_${Date.now()}_${nextPageNum}`,
      pageNumber: nextPageNum,
      status: 'ready'
    });
    this.activeScanPageIndex = this.scannedPages.length - 1;

    // Ensure camera stream remains live for next page
    if (!this.isCameraStreaming) {
      this.startCameraStream(this.selectedCameraId);
    } else {
      this.attachStreamToVideo();
    }
  }

  // ─── Edit/Add Paper Modal Handlers (Per-Student Reorder / Add / Capture / Delete) ───
  openEditPaperModal(student?: StudentEvaluation): void {
    if (this.isStudentReadOnly) return;
    const target = student || this.evaluatingStudent || null;
    if (!target || !target.user_id) {
      notify('Please select a valid student first.', 'info');
      return;
    }
    this.editPaperStudent = target;
    this.isEditPaperModalOpen = true;
    this.editablePaperPages = [];
    this.deletedExistingPageIds = [];
    this.isEditPaperCameraOpen = false;
    this.isSavingEditPaper = false;
    this.editPaperSaveProgressMsg = '';

    // If we are already viewing this student's loaded evaluation details, use its pages immediately
    const loadedUid = this.evaluationDetails?.user_id || this.evaluatingStudent?.user_id;
    if (
      this.currentView === 'evaluate' &&
      String(loadedUid || '') === String(target.user_id) &&
      this.evaluationPages.length > 0
    ) {
      this.editablePaperPages = this.evaluationPages.map((p: any, idx: number) => ({
        localId: `existing_${p.page_id || p.page_number || idx}`,
        kind: 'existing' as const,
        pageId: p.page_id ? String(p.page_id) : undefined,
        originalPageNumber: Number(p.page_number) || idx + 1,
        thumbnailUrl: this.getPageImageUrl(p),
        label: `Existing Page ${p.page_number || idx + 1}`
      }));
      return;
    }

    // Otherwise fetch existing pages strictly for this student from backend
    if (this.selectedExamId && target.isUploaded) {
      this.isEditPaperLoadingPages = true;
      const url = `${API_BASE}/test-evaluation/student-evaluation-details?exam_id=${encodeURIComponent(this.selectedExamId)}&user_id=${encodeURIComponent(String(target.user_id))}`;
      this.http.get<any>(url).subscribe({
        next: (res) => {
          this.isEditPaperLoadingPages = false;
          const pages: any[] = Array.isArray(res?.pages) ? res.pages : [];
          this.editablePaperPages = pages
            .slice()
            .sort((a, b) => (Number(a.page_number) || 0) - (Number(b.page_number) || 0))
            .map((p: any, idx: number) => ({
              localId: `existing_${p.page_id || p.page_number || idx}`,
              kind: 'existing' as const,
              pageId: p.page_id ? String(p.page_id) : undefined,
              originalPageNumber: Number(p.page_number) || idx + 1,
              thumbnailUrl: this.resolveMediaUrl(p.image_url),
              label: `Existing Page ${p.page_number || idx + 1}`
            }));
          this.cdr.detectChanges();
        },
        error: () => {
          this.isEditPaperLoadingPages = false;
          this.cdr.detectChanges();
        }
      });
    }
  }

  closeEditPaperModal(): void {
    if (this.isSavingEditPaper) return;
    if (this.editPaperEventSource) {
      this.editPaperEventSource.close();
      this.editPaperEventSource = undefined;
    }
    this.stopCameraStream();
    for (const p of this.editablePaperPages) {
      if (p.kind === 'new' && p.thumbnailUrl && p.thumbnailUrl.startsWith('blob:')) {
        try { URL.revokeObjectURL(p.thumbnailUrl); } catch { }
      }
    }
    this.isEditPaperModalOpen = false;
    this.editPaperStudent = null;
    this.editablePaperPages = [];
    this.deletedExistingPageIds = [];
    this.isEditPaperCameraOpen = false;
    this.isEditPaperLoadingPages = false;
    this.editPaperSaveProgressMsg = '';
  }

  deleteEditablePaperPage(index: number, event?: Event): void {
    if (event) event.stopPropagation();
    if (index < 0 || index >= this.editablePaperPages.length) return;
    const [removed] = this.editablePaperPages.splice(index, 1);
    if (removed.kind === 'existing' && removed.pageId) {
      if (!this.deletedExistingPageIds.includes(removed.pageId)) {
        this.deletedExistingPageIds.push(removed.pageId);
      }
    } else if (removed.thumbnailUrl && removed.thumbnailUrl.startsWith('blob:')) {
      try { URL.revokeObjectURL(removed.thumbnailUrl); } catch { }
    }
  }

  onEditPaperFilesSelected(event: any): void {
    const files: FileList = event.target?.files;
    if (files && files.length > 0) {
      this.appendNewFilesToEditPaper(Array.from(files));
    }
    if (event.target) {
      event.target.value = '';
    }
  }

  onEditPaperFileDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.appendNewFilesToEditPaper(Array.from(files));
    }
  }

  private async appendNewFilesToEditPaper(files: File[]): Promise<void> {
    for (const f of files) {
      const lower = f.name.toLowerCase();
      const isPdf = f.type === 'application/pdf' || lower.endsWith('.pdf');
      const isImage = f.type.startsWith('image/') || /\.(png|jpe?g|webp)$/i.test(lower);
      if (!isPdf && !isImage) {
        notify(`Skipped unsupported file "${f.name}". Upload PDF, JPG, JPEG, or PNG.`, 'info');
        continue;
      }

      const fileKey = `new_file_${++this.editPaperFileCounter}`;
      if (!isPdf) {
        const objUrl = URL.createObjectURL(f);
        this.editablePaperPages.push({
          localId: `new_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          kind: 'new',
          thumbnailUrl: objUrl,
          fileKey,
          file: f,
          sourcePage: 1,
          label: f.name
        });
        continue;
      }

      try {
        const arrayBuffer = await f.arrayBuffer();
        const doc = await pdfjsLib.getDocument({
          data: arrayBuffer,
          cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/cmaps/',
          cMapPacked: true,
        }).promise;
        const numPages = doc.numPages || 1;
        for (let p = 1; p <= numPages; p++) {
          const pdfPage = await doc.getPage(p);
          const viewport = pdfPage.getViewport({ scale: 0.9 });
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          let thumbUrl = '';
          if (ctx) {
            canvas.width = Math.floor(viewport.width);
            canvas.height = Math.floor(viewport.height);
            await pdfPage.render({ canvasContext: ctx, viewport }).promise;
            thumbUrl = canvas.toDataURL('image/jpeg', 0.85);
          }
          this.editablePaperPages.push({
            localId: `new_${Date.now()}_p${p}_${Math.random().toString(36).slice(2, 7)}`,
            kind: 'new',
            thumbnailUrl: thumbUrl,
            fileKey,
            file: f,
            sourcePage: p,
            label: `${f.name} (Page ${p})`
          });
        }
        try { doc.destroy(); } catch { }
      } catch (err) {
        console.warn('Error rendering PDF thumbnails in Edit/Add Paper modal:', err);
        this.editablePaperPages.push({
          localId: `new_${Date.now()}_p1_${Math.random().toString(36).slice(2, 7)}`,
          kind: 'new',
          thumbnailUrl: '',
          fileKey,
          file: f,
          sourcePage: 1,
          label: f.name
        });
      }
      this.cdr.detectChanges();
    }
  }

  toggleEditPaperCamera(): void {
    if (this.isEditPaperCameraOpen) {
      this.isEditPaperCameraOpen = false;
      this.stopCameraStream();
    } else {
      this.isEditPaperCameraOpen = true;
      this.cameraError = '';
      setTimeout(() => {
        this.initCamera();
      }, 60);
    }
  }

  captureEditPaperCameraPage(): void {
    const video = this.scannerVideoElement;
    if (!this.isCameraStreaming || !video || video.videoWidth === 0 || video.videoHeight === 0) {
      notify('Camera is not ready yet.', 'info');
      return;
    }

    this.isFlashing = true;
    setTimeout(() => (this.isFlashing = false), 220);

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    canvas.toBlob((blob) => {
      if (!blob) return;
      const fileKey = `new_file_${++this.editPaperFileCounter}`;
      const camFile = new File([blob], `camera_page_${Date.now()}.jpg`, { type: 'image/jpeg' });
      this.editablePaperPages.push({
        localId: `cam_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        kind: 'new',
        thumbnailUrl: dataUrl,
        fileKey,
        file: camFile,
        sourcePage: 1,
        label: 'Camera Capture'
      });
      this.cdr.detectChanges();
    }, 'image/jpeg', 0.92);
  }

  get editPaperNewPagesCount(): number {
    return this.editablePaperPages.filter((p) => p.kind === 'new').length;
  }

  saveEditPaperChanges(): void {
    const targetStudent = this.editPaperStudent || this.evaluatingStudent;
    const userId = targetStudent?.user_id;
    const examId = this.selectedExamId;
    if (!examId || !userId || this.isSavingEditPaper) return;

    const newCount = this.editPaperNewPagesCount;
    if (newCount > 0) {
      const targetInstId = this.getTargetInstituteId();
      this.http.post<any>(`${API_BASE}/test-evaluation/estimate-credits`, {
        exam_id: examId,
        institute_id: targetInstId,
        students: [{ user_id: userId, student_name: targetStudent?.name, pages: newCount }]
      }).subscribe({
        next: (est) => {
          if (est && est.status && !est.has_sufficient) {
            this.aiCreditAlert.confirmEvaluationEstimate({
              title: 'Insufficient Credits for New Pages',
              totalStudents: 1,
              totalPages: est.total_pages || newCount,
              estimatedTokens: est.estimated_tokens,
              availableCredits: est.available_credits,
              usableCredits: est.usable_credits,
              minimumReserve: 1000,
              feasibleCount: est.feasible_count,
              pendingCount: est.pending_count,
              cancelText: 'Close',
              confirmText: 'Understood'
            });
            return;
          }
          this.executeEditPaperSave(examId, String(userId), targetStudent);
        },
        error: () => {
          this.executeEditPaperSave(examId, String(userId), targetStudent);
        }
      });
      return;
    }

    this.executeEditPaperSave(examId, String(userId), targetStudent);
  }

  private executeEditPaperSave(examId: string, userId: string, targetStudent: StudentEvaluation | null): void {
    this.isSavingEditPaper = true;
    const newCount = this.editPaperNewPagesCount;
    this.editPaperSaveProgressMsg = newCount > 0
      ? `Saving changes and evaluating ${newCount} new page(s)...`
      : 'Saving updated page order and deletions...';

    this.stopCameraStream();
    this.isEditPaperCameraOpen = false;

    const pageLayout = this.editablePaperPages.map((p) =>
      p.kind === 'existing'
        ? { kind: 'existing', page_id: p.pageId }
        : { kind: 'new', file_key: p.fileKey, source_page: p.sourcePage || 1 }
    );

    const formData = new FormData();
    formData.append('exam_id', examId);
    formData.append('schedule_id', examId);
    formData.append('user_id', userId);
    formData.append('page_layout', JSON.stringify(pageLayout));
    formData.append('deleted_page_ids', JSON.stringify(this.deletedExistingPageIds));
    const targetInstId = this.getTargetInstituteId();
    if (targetInstId) {
      formData.append('institute_id', targetInstId);
    }

    const appendedFileKeys = new Set<string>();
    for (const p of this.editablePaperPages) {
      if (p.kind === 'new' && p.file && p.fileKey && !appendedFileKeys.has(p.fileKey)) {
        appendedFileKeys.add(p.fileKey);
        formData.append(p.fileKey, p.file, p.file.name);
      }
    }

    const closeEditStream = () => {
      if (this.editPaperEventSource) {
        this.editPaperEventSource.close();
        this.editPaperEventSource = undefined;
      }
    };
    closeEditStream();

    const onEditSuccess = (res: any) => {
      closeEditStream();
      this.isSavingEditPaper = false;
      const d = res?.data || {};
      const removedAll = !!d.removed_all;

      const liveStudent = this.students.find((s) => String(s.user_id) === userId) || targetStudent;
      if (liveStudent) {
        if (removedAll) {
          this.resetStudentEvaluationFile(liveStudent);
          liveStudent.isUploaded = false;
          liveStudent.result = null;
        } else {
          const finalStatus = this.resolveCompletedEvalStatus(d.display_status);
          const pagesCount = d.total_pages ?? this.editablePaperPages.length;
          liveStudent.pagesInfo = this.formatPagesInfo(pagesCount);
          liveStudent.status = finalStatus;
          liveStudent.isUploaded = true;
          liveStudent.actionText = 'Review';
          liveStudent.actionClass = 'btn-solid-blue';
          if (d.marks) {
            liveStudent.marks = d.marks;
          }
          const totalMarksVal = parseFloat(String(this.testDetails?.totalMarks || '').replace(/[^\d.]/g, '')) || 0;
          const scoreVal = parseFloat(String(liveStudent.marks).split('/')[0]);
          if (!isNaN(scoreVal) && totalMarksVal > 0) {
            liveStudent.result = (scoreVal / totalMarksVal) * 100 >= this.effectivePassMark ? 'Pass' : 'Fail';
          }
        }
        const currentExam = this.allPublishedExams.find((e) => e.exam_id === examId);
        if (currentExam && Array.isArray(currentExam.assigned_users)) {
          const u = currentExam.assigned_users.find((au: any) => String(au.user_id) === userId);
          if (u) {
            u.pages_count = removedAll ? 0 : (d.total_pages ?? this.editablePaperPages.length);
            u.evaluation_status = removedAll ? 'Not Evaluated' : (liveStudent?.status || 'AI Evaluated');
            u.status = u.evaluation_status;
            u.score = removedAll ? null : (d.score != null ? d.score : u.score);
            u.marks_awarded = removedAll ? null : (d.score != null ? d.score : u.marks_awarded);
            u.percentage = removedAll ? null : (d.percentage != null ? d.percentage : u.percentage);
          }
        }
      }

      this.recalculateKpiTotals();
      this.filterStudents();
      this.closeEditPaperModal();

      if (this.currentView === 'evaluate' && String(this.evaluatingStudent?.user_id || '') === userId) {
        if (this.evaluationDetailsSub) {
          this.evaluationDetailsSub.unsubscribe();
          this.evaluationDetailsSub = undefined;
        }
        this.evaluationDetailsLoadSeq++;
        this.isLoadingEvaluation = false;
        if (removedAll) {
          this.evaluationDetails = {
            ...this.evaluationDetails,
            pages: [],
            questions: [],
            summary: {
              ...this.evaluationDetails?.summary,
              marks_awarded: undefined,
              percentage: undefined,
              status: 'Not Evaluated'
            }
          };
          this.activeSheetPageIndex = 0;
          this.rebuildSheetPageOptions();
        } else if (d.evaluation_details && d.evaluation_details.status) {
          this.applyEvaluationDetailsResponse(d.evaluation_details);
        } else {
          this.activeSheetPageIndex = 0;
          this.loadEvaluationDetails(examId, userId);
        }
      }

      notify(res?.statusMessage || 'Student paper updated successfully.', 'success');
      this.cdr.detectChanges();
    };

    const onEditError = (msg: string, rawErr?: any) => {
      closeEditStream();
      this.isSavingEditPaper = false;
      this.editPaperSaveProgressMsg = '';
      this.cdr.detectChanges();
      if (!rawErr || !this.aiCreditAlert.handleAiError(rawErr, 'Edit/Add Paper')) {
        notify(msg || 'Failed to update student paper.', 'error');
      }
    };

    this.http.post<any>(`${API_BASE}/test-evaluation/edit-student-paper-async`, formData).subscribe({
      next: (res) => {
        if (!res || !res.status || !res.job_id) {
          onEditError(res?.statusMessage || 'Failed to start paper update.');
          return;
        }
        const token = sessionStorage.getItem('token') || '';
        const streamUrl = `${API_BASE}/test-evaluation/single-eval-stream/${res.job_id}?token=${encodeURIComponent(token)}`;
        const es = new EventSource(streamUrl);
        this.editPaperEventSource = es;

        es.addEventListener('detection_progress', (e: any) => {
          this.ngZone.run(() => {
            try {
              const data = JSON.parse(e.data);
              const det = Number(data.detected_pages ?? 0);
              const tot = Number(data.total_detect_pages ?? 0);
              if (tot > 0) {
                this.editPaperSaveProgressMsg = `Detecting questions on new pages (${det}/${tot})...`;
                this.cdr.detectChanges();
              }
            } catch { }
          });
        });

        es.addEventListener('question_saved', (e: any) => {
          this.ngZone.run(() => {
            try {
              const data = JSON.parse(e.data);
              const comp = data.completed_questions ?? 0;
              const tot = data.total_questions ?? 1;
              this.editPaperSaveProgressMsg = `Evaluating newly added pages (${comp}/${tot} questions)...`;
              this.cdr.detectChanges();
            } catch { }
          });
        });

        es.addEventListener('completed', (e: any) => {
          this.ngZone.run(() => {
            try {
              onEditSuccess(JSON.parse(e.data));
            } catch {
              onEditSuccess({ status: true, statusMessage: 'Student paper updated successfully.' });
            }
          });
        });

        es.addEventListener('eval_error', (e: any) => {
          this.ngZone.run(() => {
            let errMsg = 'Failed to update student paper.';
            try {
              errMsg = JSON.parse(e.data)?.statusMessage || errMsg;
            } catch { }
            onEditError(errMsg);
          });
        });

        es.onerror = () => {
          this.ngZone.run(() => {
            if (this.isSavingEditPaper && this.editPaperEventSource) {
              onEditError('Lost connection while updating student paper. Please retry.');
            }
          });
        };
      },
      error: (err) => {
        const msg = err?.error?.statusMessage || err?.error?.message || 'Failed to update student paper.';
        onEditError(msg, err);
      }
    });
  }

  retakeCurrentPage(): void {
    if (this.activeScanPageIndex >= 0 && this.activeScanPageIndex < this.scannedPages.length) {
      const targetPage = this.scannedPages[this.activeScanPageIndex];
      targetPage.status = 'ready';
      targetPage.dataUrl = undefined;
      targetPage.blob = undefined;

      if (!this.isCameraStreaming) {
        this.startCameraStream(this.selectedCameraId);
      } else {
        this.attachStreamToVideo();
      }
    }
  }

  finishScanning(): void {
    const validScanned = this.scannedPages.filter((p: ScannedPageItem) => p.status === 'scanned');

    if (validScanned.length === 0) {
      this.closeScanModal();
      return;
    }

    const targetStudent = this.selectedStudentForScan || this.evaluatingStudent;
    const userId = targetStudent?.user_id;
    const examId = this.selectedExamId;

    if (!examId || !userId) {
      this.closeScanModal();
      return;
    }

    this.isUploading = true;
    const formData = new FormData();
    formData.append('exam_id', examId);
    formData.append('schedule_id', examId);
    formData.append('user_id', userId);
    formData.append('replace', 'true');

    for (let i = 0; i < validScanned.length; i++) {
      const p = validScanned[i];
      if (p.blob) {
        formData.append('file', p.blob, `scanned_page_${p.pageNumber}.jpg`);
      } else if (p.dataUrl) {
        const byteString = atob(p.dataUrl.split(',')[1]);
        const ab = new ArrayBuffer(byteString.length);
        const ia = new Uint8Array(ab);
        for (let j = 0; j < byteString.length; j++) {
          ia[j] = byteString.charCodeAt(j);
        }
        const blob = new Blob([ab], { type: 'image/jpeg' });
        formData.append('file', blob, `scanned_page_${p.pageNumber}.jpg`);
      }
    }

    this.http.post<any>(`${API_BASE}/test-evaluation/upload-answer-sheet`, formData).subscribe({
      next: (res) => {
        this.isUploading = false;
        if (res && res.status) {
          notify(res.statusMessage || 'Scanned pages saved successfully.', 'success');
          const liveStudent = this.students.find((s) => String(s.user_id) === String(userId)) || targetStudent;
          if (liveStudent) {
            const finalStatus = this.resolveCompletedEvalStatus(res.data?.display_status);
            const pagesCount = res.data?.total_pages || validScanned.length;
            liveStudent.scannedPagesData = [...validScanned];
            liveStudent.pagesInfo = this.formatPagesInfo(pagesCount);
            liveStudent.missingPagesWarning = undefined;
            liveStudent.status = finalStatus;
            if (res.data?.marks) {
              liveStudent.marks = res.data.marks;
            }
            const totalMarksVal = parseFloat(String(this.testDetails?.totalMarks || '').replace(/[^\d.]/g, '')) || 0;
            const scoreVal = parseFloat(String(liveStudent.marks).split('/')[0]);
            if (!isNaN(scoreVal) && totalMarksVal > 0) {
              const studentPct = (scoreVal / totalMarksVal) * 100;
              liveStudent.result = studentPct >= this.effectivePassMark ? 'Pass' : 'Fail';
            }
            liveStudent.matchedFile = undefined;
            liveStudent.isUploaded = true;
            liveStudent.actionText = 'Review';
            liveStudent.actionClass = 'btn-solid-blue';
            const currentExam = this.allPublishedExams.find(e => e.exam_id === examId);
            if (currentExam && Array.isArray(currentExam.assigned_users)) {
              const u = currentExam.assigned_users.find((au: any) => String(au.user_id) === String(userId));
              if (u) {
                u.pages_count = pagesCount;
                u.evaluation_status = finalStatus;
                u.status = finalStatus;
                u.score = res.data?.score != null ? res.data.score : u.score;
                u.marks_awarded = res.data?.score != null ? res.data.score : u.marks_awarded;
                u.percentage = res.data?.percentage != null ? res.data.percentage : u.percentage;
              }
            }
            this.recalculateKpiTotals();
            this.filterStudents();
          }
          this.closeScanModal();
          this.refreshTableOnly();
          if (this.currentView === 'evaluate' && this.evaluatingStudent?.user_id === userId) {
            this.loadEvaluationDetails(examId, userId);
          }
        } else {
          notify(res?.statusMessage || 'Failed to evaluate scanned pages. Please retry.', 'error');
        }
      },
      error: (err) => {
        this.isUploading = false;
        console.error('Error saving scanned pages:', err);
        if (!this.aiCreditAlert.handleAiError(err, 'Answer Sheet Scanning')) {
          notify(err?.error?.statusMessage || err?.error?.message || err?.error?.error || 'Error evaluating scanned pages. Please retry.', 'error');
        }
      }
    });
  }

  onIndividualBulkDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isIndividualBulkDragOver = true;
  }

  onIndividualBulkDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isIndividualBulkDragOver = false;
  }

  onIndividualBulkDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isIndividualBulkDragOver = false;
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.onBulkFilesSelected({ target: { files } });
    }
  }

  onBulkFilesSelected(event: any): void {
    this.hasStartedEvaluation = false;
    this.hasCompletedEvalInSession = false;
    const files: FileList = event.target?.files;
    if (!files || files.length === 0) return;

    // Check if a single combined/multi-student PDF was uploaded
    if (files.length === 1) {
      const singleFile = files[0];
      const sName = singleFile.name.toLowerCase();
      if (
        sName.endsWith('.pdf') &&
        (sName.includes('multistudent') ||
          sName.includes('multi_student') ||
          sName.includes('multi-student') ||
          sName.includes('combined') ||
          sName.includes('batch_all') ||
          this.bulkUploadMode === 'combined_pdf')
      ) {
        this.processMultiStudentPdf(singleFile);
        return;
      }
    }

    // Pre-flight AI credit quota check before processing individual bulk answer sheets
    const targetInstId = this.getTargetInstituteId();
    this.http.post<any>(`${API_BASE}/test-evaluation/estimate-credits`, {
      pages: files.length,
      student_count: files.length,
      institute_id: targetInstId,
      exam_id: this.selectedExamId
    }).subscribe({
      next: (estRes) => {
        if (estRes && estRes.status === false && (estRes.credit_error || estRes.error_code === 'EXHAUSTED')) {
          this.aiCreditAlert.handleAiError(estRes, 'Student Paper Identification');
          return;
        }
        if (estRes && estRes.has_allocation && estRes.available_credits <= 0) {
          this.aiCreditAlert.handleAiError({
            status: 402,
            error: {
              credit_error: true,
              statusMessage: 'AI Credit Quota Exhausted. 0 credits remaining. Please recharge your AI credits.'
            }
          }, 'Student Paper Identification');
          return;
        }
        this.processIndividualBulkFiles(files);
      },
      error: (err) => {
        if (err && (err.status === 402 || err.status === 403 || err?.error?.credit_error)) {
          this.aiCreditAlert.handleAiError(err, 'Student Paper Identification');
          return;
        }
        this.processIndividualBulkFiles(files);
      }
    });
  }

  processIndividualBulkFiles(files: FileList): void {
    for (let i = 0; i < files.length; i++) {
      const f = files[i];

      // Pure AI Identification: no filename matching. Inspect physical paper pages directly via AI.
      const fileItem: BulkFileItem = {
        id: Date.now() + i + Math.floor(Math.random() * 1000),
        fileName: f.name,
        studentName: 'Identifying student with AI...',
        matchedBy: 'AI scanning paper pages...',
        isMatched: false,
        isScanning: true,
        pagesInfo: this.formatPagesInfo(f.name.toLowerCase().endsWith('.pdf') ? 2 : 1),
        isPageWarning: false,
        aiStatus: 'Waiting',
        evaluation: 'Ready for evaluation',
        actionText: 'Scanning...',
        actionClass: 'btn-disabled',
        file: f
      };

      this.bulkFiles.push(fileItem);
      this.extractLocalFilePages(fileItem, f);
      this.identifyStudentFromFile(fileItem, f);
    }

    this.recalculateKpiTotals();
    this.filterStudents();
    notify(`Added ${files.length} file(s). AI is scanning answer sheets to identify students...`, 'info');
  }

  private async extractLocalFilePages(fileItem: BulkFileItem, file: File): Promise<void> {
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      const url = URL.createObjectURL(file);
      const pageItem: PaperPageItem = {
        pageId: `local_${fileItem.id}_p1`,
        sourceFileName: file.name,
        pageNumber: 1,
        thumbnailUrl: url,
        file,
        isMatched: !!fileItem.isMatched,
        assignedUserId: fileItem.selectedUserId ? String(fileItem.selectedUserId) : undefined,
        assignedStudentName: fileItem.isMatched ? fileItem.studentName : undefined,
        matchedBy: fileItem.matchedBy,
        selected: false,
        isScanning: !!fileItem.isScanning,
        bulkItemId: fileItem.id
      };
      this.paperPages.push(pageItem);
      this.syncStudentAndBulkStateFromPages();
      this.cdr.detectChanges();
      return;
    }

    try {
      const arrayBuffer = await file.arrayBuffer();
      const doc = await pdfjsLib.getDocument({
        data: arrayBuffer,
        cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/cmaps/',
        cMapPacked: true,
      }).promise;
      const total = doc.numPages || 1;
      fileItem.pagesInfo = this.formatPagesInfo(total);

      for (let p = 1; p <= total; p++) {
        if (!this.bulkFiles.some((bf) => bf.id === fileItem.id)) {
          break;
        }
        const page = await doc.getPage(p);
        const viewport = page.getViewport({ scale: 0.9 });
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        let thumbUrl = '';
        if (ctx) {
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          await page.render({ canvasContext: ctx, viewport }).promise;
          thumbUrl = canvas.toDataURL('image/jpeg', 0.82);
        }
        this.paperPages.push({
          pageId: `local_${fileItem.id}_p${p}`,
          sourceFileName: file.name,
          pageNumber: p,
          thumbnailUrl: thumbUrl,
          file,
          isMatched: !!fileItem.isMatched,
          assignedUserId: fileItem.selectedUserId ? String(fileItem.selectedUserId) : undefined,
          assignedStudentName: fileItem.isMatched ? fileItem.studentName : undefined,
          matchedBy: fileItem.matchedBy,
          selected: false,
          isScanning: !!fileItem.isScanning,
          bulkItemId: fileItem.id
        });
      }
      try { doc.destroy(); } catch { }
      this.syncStudentAndBulkStateFromPages();
      this.cdr.detectChanges();
    } catch (err) {
      console.warn('Could not extract thumbnails from individual PDF:', err);
      this.paperPages.push({
        pageId: `local_${fileItem.id}_p1`,
        sourceFileName: file.name,
        pageNumber: 1,
        thumbnailUrl: '',
        file,
        isMatched: !!fileItem.isMatched,
        assignedUserId: fileItem.selectedUserId ? String(fileItem.selectedUserId) : undefined,
        assignedStudentName: fileItem.isMatched ? fileItem.studentName : undefined,
        matchedBy: fileItem.matchedBy,
        selected: false,
        isScanning: !!fileItem.isScanning,
        bulkItemId: fileItem.id
      });
      this.syncStudentAndBulkStateFromPages();
      this.cdr.detectChanges();
    }
  }

  identifyStudentFromFile(fileItem: BulkFileItem, file: File): void {
    const formData = new FormData();
    formData.append('file', file);
    if (this.selectedExamId) {
      formData.append('exam_id', this.selectedExamId);
      formData.append('schedule_id', this.selectedExamId);
    }
    const targetInstId = this.getTargetInstituteId();
    if (targetInstId) {
      formData.append('institute_id', targetInstId);
    }
    const studentRoster = this.students.map((s) => ({
      user_id: s.user_id,
      name: s.name,
      roll_no: s.rollNo
    }));
    formData.append('students', JSON.stringify(studentRoster));

    this.http.post<any>(`${API_BASE}/test-evaluation/identify-student`, formData).subscribe({
      next: (res) => {
        fileItem.isScanning = false;
        const linkedPages = this.paperPages.filter((p) => p.bulkItemId === fileItem.id);
        linkedPages.forEach((p) => { p.isScanning = false; });

        if (res?.credit_error || (res && res.status === false && (res?.error_code === 'AI_CREDIT_EXHAUSTED' || res?.credit_error))) {
          this.aiCreditAlert.handleAiError(res, 'Student Paper Identification');
          fileItem.isMatched = false;
          fileItem.studentName = 'Student not identified';
          fileItem.matchedBy = 'AI Credit Quota Exhausted';
          fileItem.aiStatus = 'Waiting';
          fileItem.actionText = 'Select student';
          fileItem.actionClass = 'btn-disabled';
          linkedPages.forEach((p) => { p.isMatched = false; p.matchedBy = 'AI Credit Quota Exhausted'; });
          this.syncStudentAndBulkStateFromPages();
          return;
        }

        if (res && res.status && res.matched && (res.user_id || res.student_name)) {
          const foundStudent = this.students.find(
            (s) => (res.user_id && String(s.user_id) === String(res.user_id)) ||
              (res.student_name && s.name && s.name.toLowerCase() === String(res.student_name).toLowerCase()) ||
              (res.roll_no && s.rollNo && s.rollNo.toLowerCase() === String(res.roll_no).toLowerCase())
          );

          const isAlreadyEvaluated = this.isStudentAlreadyEvaluated(foundStudent);

          fileItem.isMatched = !!foundStudent;
          fileItem.studentName = res.student_name || foundStudent?.name || 'Identified Student';
          fileItem.selectedUserId = res.user_id || foundStudent?.user_id;
          fileItem.selectedStudent = fileItem.studentName;
          fileItem.matchedBy = res.matched_by || 'Identified from test paper';
          fileItem.aiStatus = isAlreadyEvaluated ? 'Completed' : 'Waiting';
          fileItem.actionText = isAlreadyEvaluated ? 'Review' : 'Evaluate';
          fileItem.actionClass = 'btn-solid-blue';

          if (foundStudent && !isAlreadyEvaluated) {
            linkedPages.forEach((p) => {
              p.isMatched = true;
              p.assignedUserId = String(foundStudent.user_id);
              p.assignedStudentName = foundStudent.name;
              p.assignedRollNo = foundStudent.rollNo || '';
              p.matchedBy = fileItem.matchedBy;
            });
            notify(`Identified ${fileItem.studentName} from ${fileItem.fileName} (${fileItem.matchedBy})`, 'success');
          } else if (foundStudent && isAlreadyEvaluated) {
            this.paperPages = this.paperPages.filter((p) => p.bulkItemId !== fileItem.id);
            notify(`${fileItem.studentName} from ${fileItem.fileName} is already evaluated.`, 'info');
          } else {
            linkedPages.forEach((p) => {
              p.isMatched = false;
              p.assignedUserId = undefined;
              p.matchedBy = 'Unidentified';
            });
            notify(`Identified ${fileItem.studentName} from ${fileItem.fileName} (${fileItem.matchedBy})`, 'success');
          }
        } else {
          fileItem.isMatched = false;
          fileItem.studentName = 'Student not identified';
          fileItem.matchedBy = 'No student matched';
          fileItem.aiStatus = 'Waiting';
          fileItem.actionText = 'Select student';
          fileItem.actionClass = 'btn-disabled';
          linkedPages.forEach((p) => {
            p.isMatched = false;
            p.assignedUserId = undefined;
            p.matchedBy = 'Unidentified';
          });
        }
        this.syncStudentAndBulkStateFromPages();
      },
      error: (err) => {
        fileItem.isScanning = false;
        fileItem.isMatched = false;
        fileItem.studentName = 'Student not identified';
        fileItem.matchedBy = 'No student matched';
        fileItem.aiStatus = 'Waiting';
        fileItem.actionText = 'Select student';
        fileItem.actionClass = 'btn-disabled';
        this.paperPages
          .filter((p) => p.bulkItemId === fileItem.id)
          .forEach((p) => {
            p.isScanning = false;
            p.isMatched = false;
            p.assignedUserId = undefined;
            p.matchedBy = 'Unidentified';
          });
        this.syncStudentAndBulkStateFromPages();
        console.warn('Student identification failed for file:', fileItem.fileName, err);

        // Raise AI Credit modal popup if credits are exhausted
        if (!this.aiCreditAlert.handleAiError(err, 'Student Paper Identification')) {
          notify(err?.error?.statusMessage || 'Error identifying student from answer sheet.', 'error');
        }
      }
    });
  }

  setBulkMode(mode: 'individual' | 'combined_pdf'): void {
    this.bulkUploadMode = mode;
  }

  onCombinedPdfSelected(event: any): void {
    const fileList: File[] = Array.from(event.target?.files || []);
    if (event.target) {
      event.target.value = '';
    }
    if (!fileList.length) return;
    this.handleMultiPdfFilesInput(fileList);
  }

  onCombinedPdfDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isMultiPdfDragOver = true;
  }

  onCombinedPdfDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isMultiPdfDragOver = false;
  }

  onCombinedPdfDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isMultiPdfDragOver = false;
    const files: File[] = Array.from(event.dataTransfer?.files || []);
    if (!files.length) return;
    this.handleMultiPdfFilesInput(files);
  }

  private handleMultiPdfFilesInput(files: File[]): void {
    const pdfFiles = files.filter((f) => f.name.toLowerCase().endsWith('.pdf'));
    if (pdfFiles.length === 0) {
      notify('Please upload valid PDF documents.', 'error');
      return;
    }
    if (pdfFiles.length < files.length) {
      notify('Some non-PDF files were skipped. Only PDF files are supported here.', 'info');
    }
    if (!this.selectedExamId) {
      notify('Please select an exam first.', 'info');
      return;
    }

    this.processMultiStudentPdfs(pdfFiles);
  }

  processMultiStudentPdf(file: File): void {
    this.processMultiStudentPdfs([file]);
  }

  processMultiStudentPdfs(files: File[]): void {
    if (!this.selectedExamId) {
      notify('Please select an exam first.', 'info');
      return;
    }
    if (!files.length) return;
    this.hasCompletedEvalInSession = false;

    // Pre-flight AI credit quota check before uploading multi-student PDFs
    const targetInstId = this.getTargetInstituteId();
    this.http.post<any>(`${API_BASE}/test-evaluation/estimate-credits`, {
      pages: files.length,
      student_count: files.length,
      institute_id: targetInstId,
      exam_id: this.selectedExamId
    }).subscribe({
      next: (estRes) => {
        if (estRes && estRes.status === false && (estRes.credit_error || estRes.error_code === 'EXHAUSTED')) {
          this.aiCreditAlert.handleAiError(estRes, 'Student Paper Identification');
          return;
        }
        if (estRes && estRes.has_allocation && estRes.available_credits <= 0) {
          this.aiCreditAlert.handleAiError({
            status: 402,
            error: {
              credit_error: true,
              statusMessage: 'AI Credit Quota Exhausted. 0 credits remaining. Please recharge your AI credits.'
            }
          }, 'Student Paper Identification');
          return;
        }
        files.forEach((file) => this.enqueueMultiPdfCard(file));
      },
      error: (err) => {
        if (err && (err.status === 402 || err.status === 403 || err?.error?.credit_error)) {
          this.aiCreditAlert.handleAiError(err, 'Student Paper Identification');
          return;
        }
        files.forEach((file) => this.enqueueMultiPdfCard(file));
      }
    });
  }

  formatFileSize(bytes: number): string {
    if (!bytes || bytes <= 0) return '0 KB';
    if (bytes < 1024 * 1024) {
      return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    }
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  get totalMultiPdfPages(): number {
    return this.multiPdfBatches.reduce((sum, b) => sum + (b.totalPages || 0), 0);
  }

  get totalMultiPdfStudents(): number {
    return this.multiPdfBatches.reduce((sum, b) => {
      const matched = (b.segments || []).filter((s) => !!s.is_matched && !!s.user_id).length;
      return sum + (matched > 0 ? matched : (b.identifiedCount || 0));
    }, 0);
  }

  get totalMultiPdfReadyCount(): number {
    if (this.paperPages.length > 0) {
      const seen = new Set<string>();
      for (const p of this.paperPages) {
        if (!p.isMatched || !p.assignedUserId) continue;
        const st = this.students.find((row) => String(row.user_id) === String(p.assignedUserId));
        if (this.isStudentAlreadyEvaluated(st)) continue;
        seen.add(String(p.assignedUserId));
      }
      return seen.size;
    }
    const seen = new Set<string>();
    let count = 0;
    for (const card of this.multiPdfBatches) {
      for (const seg of card.segments || []) {
        if (!seg.user_id || !seg.is_matched) continue;
        const st = this.students.find((row) => String(row.user_id) === String(seg.user_id));
        if (this.isStudentAlreadyEvaluated(st)) continue;
        const uid = String(seg.user_id);
        if (!seen.has(uid)) {
          seen.add(uid);
          count++;
        }
      }
    }
    return count;
  }

  private updateIsSplittingFlag(): void {
    this.isSplittingPdf = this.multiPdfBatches.some((b) => b.status === 'scanning' || b.status === 'queued');
  }

  private enqueueMultiPdfCard(file: File): void {
    const card: MultiPdfBatchCard = {
      id: `mpdf_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      file,
      fileName: file.name,
      fileSizeBytes: file.size || 0,
      fileSizeLabel: this.formatFileSize(file.size || 0),
      status: 'scanning',
      totalPages: 0,
      segments: [],
      identifiedCount: 0,
      unmatchedCount: 0
    };
    this.multiPdfBatches.push(card);
    this.executeMultiStudentPdfSplitForCard(card);
  }

  private ingestPagesFromSplitResponse(res: any, file: File, isFinal: boolean): void {
    const batchId = res?.batch_id;
    if (!batchId) return;

    this.paperPages = this.paperPages.filter((p) => p.batchId !== batchId);

    if (Array.isArray(res.pages) && res.pages.length > 0) {
      res.pages.forEach((p: any) => {
        let foundStudent: StudentEvaluation | undefined;
        if (p.user_id) {
          foundStudent = this.students.find((s) => String(s.user_id) === String(p.user_id));
        }
        if (!foundStudent && (p.student_name || p.roll_no)) {
          const pName = (p.student_name || '').toLowerCase();
          foundStudent = this.students.find(
            (s) =>
              (pName && s.name && s.name.toLowerCase() === pName) ||
              (p.roll_no && s.rollNo && s.rollNo.toLowerCase() === p.roll_no.toLowerCase())
          );
        }
        if (foundStudent && this.isStudentAlreadyEvaluated(foundStudent)) {
          return;
        }
        const canAssign = !!foundStudent;
        this.paperPages.push({
          pageId: `${batchId}_p${p.page_number}`,
          batchId,
          segmentIndex: p.segment_index,
          sourceFileName: file.name,
          pageNumber: Number(p.page_number),
          thumbnailUrl: p.thumbnail_url || '',
          file: file.size > 0 ? file : undefined,
          isMatched: canAssign,
          assignedUserId: canAssign ? String(foundStudent!.user_id) : undefined,
          assignedStudentName: canAssign ? foundStudent!.name : undefined,
          assignedRollNo: canAssign ? (foundStudent!.rollNo || '') : undefined,
          matchedBy: canAssign ? (p.matched_by || 'Identified from test paper') : 'Unidentified',
          selected: false,
          isScanning: !isFinal
        });
      });
      return;
    }

    // Fallback when only segments are present (e.g. legacy cached batch)
    if (Array.isArray(res.segments)) {
      res.segments.forEach((seg: MultiStudentSplitSegment) => {
        let foundStudent: StudentEvaluation | undefined;
        if (seg.user_id) {
          foundStudent = this.students.find((s) => String(s.user_id) === String(seg.user_id));
        }
        if (!foundStudent && (seg.student_name || seg.roll_no)) {
          const segName = (seg.student_name || '').toLowerCase();
          foundStudent = this.students.find(
            (s) =>
              (segName && s.name && s.name.toLowerCase() === segName) ||
              (seg.roll_no && s.rollNo && s.rollNo.toLowerCase() === seg.roll_no.toLowerCase())
          );
        }
        if (foundStudent && this.isStudentAlreadyEvaluated(foundStudent)) {
          return;
        }
        const canAssign = !!foundStudent;
        const pageNums = (seg.page_numbers && seg.page_numbers.length > 0)
          ? seg.page_numbers.map((n) => Number(n))
          : Array.from(
              { length: Math.max(1, (seg.end_page || seg.start_page || 1) - (seg.start_page || 1) + 1) },
              (_, i) => (seg.start_page || 1) + i
            );

        pageNums.forEach((pNum) => {
          this.paperPages.push({
            pageId: `${batchId}_p${pNum}`,
            batchId,
            segmentIndex: seg.segment_index,
            sourceFileName: file.name,
            pageNumber: pNum,
            thumbnailUrl: seg.thumbnail_url || '',
            file: file.size > 0 ? file : undefined,
            isMatched: canAssign,
            assignedUserId: canAssign ? String(foundStudent!.user_id) : undefined,
            assignedStudentName: canAssign ? foundStudent!.name : undefined,
            assignedRollNo: canAssign ? (foundStudent!.rollNo || '') : undefined,
            matchedBy: canAssign ? (seg.matched_by || 'Identified from test paper') : 'Unidentified',
            selected: false,
            isScanning: !isFinal
          });
        });
      });

      if (file.size > 0) {
        this.hydrateSplitThumbnailsFromLocalPdf(batchId, file);
      }
    }
  }

  private async hydrateSplitThumbnailsFromLocalPdf(batchId: string, file: File): Promise<void> {
    try {
      const arrayBuffer = await file.arrayBuffer();
      const doc = await pdfjsLib.getDocument({
        data: arrayBuffer,
        cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/cmaps/',
        cMapPacked: true,
      }).promise;
      const batchPages = this.paperPages.filter((p) => p.batchId === batchId);
      for (const pItem of batchPages) {
        if (pItem.pageNumber < 1 || pItem.pageNumber > (doc.numPages || 0)) continue;
        const page = await doc.getPage(pItem.pageNumber);
        const viewport = page.getViewport({ scale: 0.9 });
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (ctx) {
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          await page.render({ canvasContext: ctx, viewport }).promise;
          pItem.thumbnailUrl = canvas.toDataURL('image/jpeg', 0.82);
        }
      }
      try { doc.destroy(); } catch { }
      this.cdr.detectChanges();
    } catch (err) {
      console.warn('Could not hydrate local PDF thumbnails:', err);
    }
  }

  private formatPageRangeLabel(pageNums: number[]): string {
    if (!pageNums || pageNums.length === 0) return '';
    const sorted = [...pageNums].sort((a, b) => a - b);
    const isSeq = sorted.every((p, i, arr) => i === 0 || p === arr[i - 1] + 1);
    if (sorted.length === 1) return `Page ${sorted[0]}`;
    if (isSeq) return `Pages ${sorted[0]}–${sorted[sorted.length - 1]}`;
    return `Pages ${sorted.join(', ')}`;
  }

  private buildAssignedPagesLabel(pages: PaperPageItem[]): string {
    if (!pages || pages.length === 0) return '';
    const byFile = new Map<string, number[]>();
    for (const p of pages) {
      if (!byFile.has(p.sourceFileName)) byFile.set(p.sourceFileName, []);
      byFile.get(p.sourceFileName)!.push(p.pageNumber);
    }
    if (byFile.size === 1) {
      const [fname, pNums] = Array.from(byFile.entries())[0];
      return `${fname} (${this.formatPageRangeLabel(pNums)})`;
    }
    return `${pages.length} pages across ${byFile.size} files`;
  }

  private syncStudentAndBulkStateFromPages(): void {
    const pagesByUser = new Map<string, PaperPageItem[]>();
    for (const p of this.paperPages) {
      if (p.isMatched && p.assignedUserId) {
        const uid = String(p.assignedUserId);
        if (!pagesByUser.has(uid)) pagesByUser.set(uid, []);
        pagesByUser.get(uid)!.push(p);
      }
    }

    for (const s of this.students) {
      if (this.isStudentAlreadyEvaluated(s) || s.isEvaluating || s.isQueued) {
        continue;
      }
      const uid = s.user_id ? String(s.user_id) : '';
      const assigned = uid ? (pagesByUser.get(uid) || []) : [];
      s.assignedPages = assigned;

      if (assigned.length > 0) {
        const label = this.buildAssignedPagesLabel(assigned);
        s.matchedFile = label;
        s.matchedBy = assigned[0].matchedBy || 'Assigned';
        s.isMatched = true;
        s.pagesInfo = this.formatPagesInfo(assigned.length);
        s.thumbnailUrl = assigned[0].thumbnailUrl;
        s.rawFile = assigned[0].file;
        s.splitBatchId = assigned.find((p) => p.batchId)?.batchId;
        s.status = 'Not Evaluated';
        s.actionText = 'Evaluate';
        s.actionClass = 'btn-solid-blue';
      } else if (!s.isUploaded && !(s.scannedPagesData && s.scannedPagesData.length > 0)) {
        this.resetStudentEvaluationFile(s);
      }
    }

    // Keep scanning placeholders + rebuild matched/unmatched summary items in bulkFiles
    const scanningPlaceholders = this.bulkFiles.filter((bf) => bf.isScanning);
    const rebuilt: BulkFileItem[] = [...scanningPlaceholders];

    pagesByUser.forEach((pages, uid) => {
      const st = this.students.find((s) => String(s.user_id) === uid);
      if (!st || this.isStudentAlreadyEvaluated(st)) return;
      const first = pages[0];
      rebuilt.push({
        id: Number(uid) || Date.now() + Math.floor(Math.random() * 10000),
        fileName: this.buildAssignedPagesLabel(pages),
        studentName: st.name,
        matchedBy: first.matchedBy || 'Assigned',
        isMatched: true,
        isScanning: false,
        pagesInfo: this.formatPagesInfo(pages.length),
        isPageWarning: false,
        aiStatus: 'Waiting',
        evaluation: 'Ready for evaluation',
        actionText: 'Evaluate',
        actionClass: 'btn-solid-blue',
        selectedStudent: st.name,
        selectedUserId: uid,
        thumbnailUrl: first.thumbnailUrl,
        splitBatchId: pages.find((p) => p.batchId)?.batchId,
        file: first.file
      });
    });

    for (const p of this.paperPages) {
      if (!p.isMatched && !p.isScanning) {
        rebuilt.push({
          id: p.bulkItemId || Date.now() + p.pageNumber + Math.floor(Math.random() * 10000),
          fileName: `${p.sourceFileName} (Page ${p.pageNumber})`,
          studentName: 'Student not identified',
          matchedBy: 'No student matched',
          isMatched: false,
          isScanning: false,
          pagesInfo: this.formatPagesInfo(1),
          isPageWarning: false,
          aiStatus: 'Waiting',
          evaluation: 'Ready for evaluation',
          actionText: 'Select student',
          actionClass: 'btn-disabled',
          thumbnailUrl: p.thumbnailUrl,
          splitBatchId: p.batchId,
          file: p.file
        });
      }
    }

    this.bulkFiles = rebuilt;

    // Keep multiPdfBatches card counts & segments synced for top batch cards
    for (const card of this.multiPdfBatches) {
      if (!card.batchId || card.status !== 'completed') continue;
      const cardPages = this.paperPages.filter((p) => p.batchId === card.batchId);
      const segs: MultiStudentSplitSegment[] = [];
      const byStu = new Map<string, PaperPageItem[]>();
      const unmPages: PaperPageItem[] = [];
      for (const cp of cardPages) {
        if (cp.isMatched && cp.assignedUserId) {
          const u = String(cp.assignedUserId);
          if (!byStu.has(u)) byStu.set(u, []);
          byStu.get(u)!.push(cp);
        } else {
          unmPages.push(cp);
        }
      }
      let idx = 0;
      byStu.forEach((pList, uid) => {
        const nums = pList.map((x) => x.pageNumber).sort((a, b) => a - b);
        segs.push({
          segment_index: idx++,
          start_page: nums[0],
          end_page: nums[nums.length - 1],
          page_numbers: nums,
          total_pages: nums.length,
          user_id: uid,
          student_name: pList[0].assignedStudentName || 'Student',
          roll_no: pList[0].assignedRollNo || '',
          is_matched: true,
          confidence: 100,
          matched_by: pList[0].matchedBy || 'Assigned',
          thumbnail_url: pList[0].thumbnailUrl,
          batch_id: card.batchId
        });
      });
      if (unmPages.length > 0) {
        const nums = unmPages.map((x) => x.pageNumber).sort((a, b) => a - b);
        segs.push({
          segment_index: idx++,
          start_page: nums[0],
          end_page: nums[nums.length - 1],
          page_numbers: nums,
          total_pages: nums.length,
          student_name: `Unidentified (${this.formatPageRangeLabel(nums)})`,
          roll_no: '',
          is_matched: false,
          confidence: 0,
          matched_by: 'Unidentified',
          thumbnail_url: unmPages[0].thumbnailUrl,
          batch_id: card.batchId
        });
      }
      card.segments = segs;
      card.identifiedCount = byStu.size;
      card.unmatchedCount = unmPages.length;
    }

    this.recalculateKpiTotals();
    this.filterStudents();
    this.updateUnidentifiedWorkspaceExpansionState();
  }

  private syncSplitSegments(res: any, file: File, isFinal: boolean): number {
    if (!res?.segments) return 0;

    // Replace previously synced segments for this batch while keeping any active scanning placeholder
    this.bulkFiles = this.bulkFiles.filter((b) => b.isScanning || b.splitBatchId !== res.batch_id);

    let matchedCount = 0;

    res.segments.forEach((seg: MultiStudentSplitSegment, idx: number) => {
      let pagesLabel = '';
      if (seg.page_numbers && seg.page_numbers.length > 0) {
        const isSeq = seg.page_numbers.every((p, i, arr) => i === 0 || p === arr[i - 1] + 1);
        if (seg.page_numbers.length === 1) {
          pagesLabel = `Page ${seg.page_numbers[0]}`;
        } else if (isSeq) {
          pagesLabel = `Pages ${seg.page_numbers[0]}–${seg.page_numbers[seg.page_numbers.length - 1]}`;
        } else {
          pagesLabel = `Pages ${seg.page_numbers.join(', ')}`;
        }
      } else if (seg.start_page === seg.end_page) {
        pagesLabel = `Page ${seg.start_page}`;
      } else {
        pagesLabel = `Pages ${seg.start_page}–${seg.end_page}`;
      }
      const segmentLabel = `${file.name} (${pagesLabel})`;

      let foundStudent: StudentEvaluation | undefined;
      if (seg.user_id) {
        foundStudent = this.students.find((s) => String(s.user_id) === String(seg.user_id));
      }
      if (!foundStudent && (seg.student_name || seg.roll_no)) {
        const segName = (seg.student_name || '').toLowerCase();
        foundStudent = this.students.find(
          (s) =>
            (segName && s.name && s.name.toLowerCase() === segName) ||
            (seg.roll_no && s.rollNo && s.rollNo.toLowerCase() === seg.roll_no.toLowerCase())
        );
      }

      const isMatched = !!foundStudent;
      if (isMatched) {
        matchedCount++;
        seg.is_matched = true;
        seg.user_id = String(foundStudent!.user_id);
        seg.student_name = foundStudent!.name;
        seg.roll_no = foundStudent!.rollNo || '';
      }

      const isAlreadyEvaluated = this.isStudentAlreadyEvaluated(foundStudent);

      const bulkItem: BulkFileItem = {
        id: Date.now() + idx + Math.floor(Math.random() * 1000),
        fileName: segmentLabel,
        studentName: foundStudent ? foundStudent.name : seg.student_name || 'Student not identified',
        matchedBy: seg.matched_by || (foundStudent ? 'Identified from test paper' : 'No student matched'),
        isMatched: isMatched,
        isScanning: false,
        pagesInfo: this.formatPagesInfo(seg.total_pages),
        isPageWarning: false,
        aiStatus: isMatched ? (isAlreadyEvaluated ? 'Completed' : 'Waiting') : 'Waiting',
        evaluation:
          foundStudent?.marks !== 'Not marked'
            ? foundStudent?.marks || 'Ready for evaluation'
            : 'Ready for evaluation',
        actionText: isMatched ? (isAlreadyEvaluated ? 'Review' : 'Evaluate') : 'Select student',
        actionClass: isMatched ? 'btn-solid-blue' : 'btn-disabled',
        selectedStudent: foundStudent ? foundStudent.name : undefined,
        selectedUserId: foundStudent ? foundStudent.user_id : undefined,
        thumbnailUrl: seg.thumbnail_url,
        subPdfFile: seg.sub_pdf_file,
        segmentData: { ...seg, batch_id: res.batch_id },
        splitBatchId: res.batch_id,
        file: file
      };

      if (foundStudent) {
        foundStudent.matchedFile = segmentLabel;
        foundStudent.matchedBy = bulkItem.matchedBy;
        foundStudent.isMatched = true;
        foundStudent.pagesInfo = bulkItem.pagesInfo;
        foundStudent.status = isAlreadyEvaluated ? foundStudent.status : 'Not Evaluated';
        foundStudent.actionText = isAlreadyEvaluated ? 'Review' : 'Evaluate';
        foundStudent.actionClass = 'btn-solid-blue';
        foundStudent.thumbnailUrl = seg.thumbnail_url;
        foundStudent.subPdfFile = seg.sub_pdf_file;
        foundStudent.splitSegment = seg;
        foundStudent.splitBatchId = res.batch_id;
      }

      this.bulkFiles.push(bulkItem);
    });

    if (isFinal) {
      this.splitBatchData = res;
      this.ingestPagesFromSplitResponse(res, file, true);
      this.syncStudentAndBulkStateFromPages();
    } else {
      this.recalculateKpiTotals();
      this.filterStudents();
    }
    return matchedCount;
  }

  executeMultiStudentPdfSplit(file: File): void {
    this.enqueueMultiPdfCard(file);
  }

  private executeMultiStudentPdfSplitForCard(card: MultiPdfBatchCard): void {
    this.hasStartedEvaluation = false;
    this.combinedPdfFileName = card.fileName;
    this.updateIsSplittingFlag();

    const tempScanId = Date.now() + Math.floor(Math.random() * 10000);
    const tempScanItem: BulkFileItem = {
      id: tempScanId,
      fileName: card.fileName,
      studentName: 'Analyzing & Splitting Multi-Student PDF...',
      matchedBy: 'AI scanning student boundaries & pages...',
      isMatched: false,
      isScanning: true,
      pagesInfo: 'Multi-student PDF',
      isPageWarning: false,
      aiStatus: 'Waiting',
      evaluation: 'Ready for evaluation',
      actionText: 'Scanning...',
      actionClass: 'btn-disabled',
      file: card.file
    };
    this.bulkFiles.push(tempScanItem);
    this.recalculateKpiTotals();
    this.filterStudents();

    notify(`Analyzing multi-student PDF "${card.fileName}"... AI is scanning pages and identifying students.`, 'info');

    const formData = new FormData();
    formData.append('file', card.file);
    formData.append('exam_id', this.selectedExamId);
    const targetInstId = this.getTargetInstituteId();
    if (targetInstId) {
      formData.append('institute_id', targetInstId);
    }

    const studentRoster = this.students.map((s) => ({
      user_id: s.user_id,
      name: s.name,
      roll_no: s.rollNo
    }));
    formData.append('students', JSON.stringify(studentRoster));

    card.uploadSub = this.http.post<any>(`${API_BASE}/test-evaluation/split-multi-student-pdf`, formData).subscribe({
      next: (startRes) => {
        card.uploadSub = null;

        // Backward-compatible fallback if backend ever returns synchronous segments
        if (startRes && startRes.segments && startRes.segments.length > 0 && startRes.job_status !== 'scanning') {
          this.bulkFiles = this.bulkFiles.filter((b) => b.id !== tempScanId);
          card.batchId = startRes.batch_id;
          card.totalPages = startRes.total_pages || 0;
          const matchedCount = this.syncSplitSegments(startRes, card.file, true);
          card.segments = (startRes.segments || []).map((s: MultiStudentSplitSegment) => ({ ...s, batch_id: startRes.batch_id }));
          card.identifiedCount = matchedCount;
          card.unmatchedCount = card.segments.length - matchedCount;
          card.status = 'completed';
          this.updateIsSplittingFlag();
          notify(`Detected ${startRes.segments.length} student answer sheets in "${card.fileName}" (${matchedCount} identified).`, 'success');
          return;
        }

        if (!startRes?.status || !startRes?.batch_id) {
          this.bulkFiles = this.bulkFiles.filter((b) => b.id !== tempScanId);
          card.status = 'error';
          card.errorMessage = startRes?.statusMessage || 'Failed to start multi-student PDF scan.';
          this.updateIsSplittingFlag();
          this.recalculateKpiTotals();
          this.filterStudents();
          notify(card.errorMessage!, 'error');
          return;
        }

        card.batchId = startRes.batch_id;
        this.activeSplitBatchId = startRes.batch_id;
        if (card.pollInterval) {
          clearInterval(card.pollInterval);
        }

        card.pollInterval = setInterval(() => {
          const batchId = card.batchId;
          if (!batchId) return;

          this.http.get<any>(`${API_BASE}/test-evaluation/split-status/${batchId}`).subscribe({
            next: (res) => {
              if (res?.total_pages) {
                card.totalPages = res.total_pages;
              }
              if (res?.job_status === 'scanning') {
                const matched = this.syncSplitSegments(res, card.file, false);
                card.segments = (res.segments || []).map((s: MultiStudentSplitSegment) => ({ ...s, batch_id: batchId }));
                card.identifiedCount = matched;
                card.unmatchedCount = card.segments.length - matched;
                return;
              }

              if (card.pollInterval) {
                clearInterval(card.pollInterval);
                card.pollInterval = null;
              }
              if (this.activeSplitBatchId === batchId) {
                this.activeSplitBatchId = null;
              }
              this.bulkFiles = this.bulkFiles.filter((b) => b.id !== tempScanId);

              if ((!res?.segments || res?.segments.length === 0) && (res?.credit_error || (res?.credit_estimation?.has_allocation && res?.credit_estimation?.available_credits <= 0))) {
                card.status = 'error';
                card.errorMessage = res?.statusMessage || 'AI Credit limit reached.';
                this.updateIsSplittingFlag();
                this.recalculateKpiTotals();
                this.filterStudents();
                notify(res?.statusMessage || 'AI Credit limit reached. Please recharge your AI credits.', 'info');
                return;
              }

              if (res && res.status && res.segments && res.segments.length > 0) {
                const matchedCount = this.syncSplitSegments(res, card.file, true);
                card.segments = (res.segments || []).map((s: MultiStudentSplitSegment) => ({ ...s, batch_id: batchId }));
                card.totalPages = res.total_pages || card.totalPages || card.segments.reduce((acc, s) => acc + (s.total_pages || 1), 0);
                card.identifiedCount = matchedCount;
                card.unmatchedCount = card.segments.length - matchedCount;
                card.status = 'completed';
                this.updateIsSplittingFlag();
                if (res?.credit_exhausted_midway) {
                  notify(
                    `Scanned ${res.segments.length} student sheets in "${card.fileName}" (${matchedCount} matched). Remaining sheets marked as Unmatched due to AI credits.`,
                    'info'
                  );
                } else if (this.paperPages.filter((p) => p.batchId === batchId).length === 0 && matchedCount > 0) {
                  notify(
                    `All ${matchedCount} detected student${matchedCount > 1 ? 's' : ''} in "${card.fileName}" are already evaluated.`,
                    'info'
                  );
                } else {
                  notify(
                    `Detected ${res.segments.length} student answer sheets in "${card.fileName}" (${matchedCount} identified automatically).`,
                    'success'
                  );
                }
              } else if (res?.job_status !== 'cancelled') {
                card.status = 'error';
                card.errorMessage = res?.statusMessage || 'Failed to split and identify multi-student PDF.';
                this.updateIsSplittingFlag();
                this.recalculateKpiTotals();
                this.filterStudents();
                notify(card.errorMessage!, 'error');
              } else {
                this.updateIsSplittingFlag();
              }
            },
            error: (pollErr) => {
              if (card.pollInterval) {
                clearInterval(card.pollInterval);
                card.pollInterval = null;
              }
              if (this.activeSplitBatchId === batchId) {
                this.activeSplitBatchId = null;
              }
              card.status = 'error';
              card.errorMessage = pollErr?.error?.statusMessage || 'Error checking multi-student PDF scan status.';
              this.updateIsSplittingFlag();
              this.bulkFiles = this.bulkFiles.filter((b) => b.id !== tempScanId);
              this.recalculateKpiTotals();
              this.filterStudents();
              console.error('Error polling multi-student PDF status:', pollErr);
              notify(card.errorMessage!, 'error');
            }
          });
        }, 1500);
      },
      error: (err) => {
        card.uploadSub = null;
        card.status = 'error';
        card.errorMessage = err?.error?.statusMessage || 'Error analyzing and splitting multi-student PDF.';
        this.updateIsSplittingFlag();
        const scanIdx = this.bulkFiles.findIndex((b) => b.id === tempScanId);
        if (scanIdx !== -1) {
          this.bulkFiles.splice(scanIdx, 1);
        }
        this.recalculateKpiTotals();
        this.filterStudents();
        console.error('Error splitting multi-student PDF:', err);
        notify(card.errorMessage!, 'error');
      }
    });
  }

  removeMultiPdfBatch(card: MultiPdfBatchCard, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    if (card.uploadSub) {
      card.uploadSub.unsubscribe();
      card.uploadSub = null;
    }
    if (card.pollInterval) {
      clearInterval(card.pollInterval);
      card.pollInterval = null;
    }
    if (card.batchId && (card.status === 'scanning' || card.status === 'queued')) {
      this.http.post(`${API_BASE}/test-evaluation/split-cancel/${card.batchId}`, {}).subscribe({ error: () => {} });
    }

    if (card.batchId) {
      this.paperPages = this.paperPages.filter((p) => p.batchId !== card.batchId && p.file !== card.file);
      this.bulkFiles = this.bulkFiles.filter((b) => b.splitBatchId !== card.batchId && b.file !== card.file);
      for (const s of this.students) {
        if (s.splitBatchId === card.batchId) {
          this.resetStudentEvaluationFile(s);
        }
      }
    } else {
      this.paperPages = this.paperPages.filter((p) => p.file !== card.file);
      this.bulkFiles = this.bulkFiles.filter((b) => b.file !== card.file);
    }

    this.multiPdfBatches = this.multiPdfBatches.filter((b) => b.id !== card.id);
    this.updateIsSplittingFlag();
    this.syncStudentAndBulkStateFromPages();
    notify(`Removed "${card.fileName}"`, 'info');
  }

  previewSplitSegment(card: MultiPdfBatchCard, seg: MultiStudentSplitSegment): void {
    this.isUnidentifiedWorkspaceExpanded = true;
    if (seg.is_matched && seg.user_id) {
      const stu = this.students.find((s) => String(s.user_id) === String(seg.user_id));
      if (stu) {
        this.inspectStudentPages(stu);
        return;
      }
    }
    this.switchToUnidentifiedView();
  }

  splitAndEvaluateAllBatches(): void {
    if (this.isSplittingPdf) {
      notify('Please wait until all PDF scans finish.', 'info');
      return;
    }
    if (this.isBulkEvaluating || this.isUploading) {
      return;
    }
    this.evaluateAllMatchedBulk();
  }

  onSegmentStudentChange(segment: MultiStudentSplitSegment, newUserId: string): void {
    const selected = this.students.find((s) => String(s.user_id) === String(newUserId));
    if (selected) {
      segment.user_id = String(selected.user_id);
      segment.student_name = selected.name;
      segment.roll_no = selected.rollNo || '';
      segment.is_matched = true;
      segment.confidence = 100;
      segment.matched_by = 'Manually Assigned';
      if (this.splitBatchData) {
        this.splitBatchData.identified_count = this.splitBatchData.segments.filter((s) => s.is_matched && s.user_id).length;
        this.splitBatchData.unmatched_count = this.splitBatchData.segments.length - this.splitBatchData.identified_count;
      }
    }
  }

  confirmSplitAndEvaluate(): void {
    if (!this.splitBatchData || !this.selectedExamId) return;

    // Filter ONLY segments that are actually matched to a student who is NOT already evaluated
    const validSegments = this.splitBatchData.segments.filter((s) => {
      if (!s.user_id || !s.is_matched) return false;
      const st = this.students.find((row) => String(row.user_id) === String(s.user_id));
      return !this.isStudentAlreadyEvaluated(st);
    });
    if (validSegments.length === 0) {
      notify('All matched students are already evaluated.', 'info');
      return;
    }

    // Accurately estimate credits ONLY for the students with attached papers (e.g. Prakash only)
    const segmentsEstimateList = validSegments.map((s) => ({
      user_id: s.user_id,
      student_name: s.student_name,
      pages: s.total_pages || 1
    }));

    this.http.post<any>(`${API_BASE}/test-evaluation/estimate-credits`, {
      exam_id: this.selectedExamId,
      institute_id: this.getTargetInstituteId(),
      students: segmentsEstimateList
    }).subscribe({
      next: (est) => {
        if (est && est.status && !est.has_sufficient) {
          this.aiCreditAlert.confirmEvaluationEstimate({
            title: 'Insufficient Credits for Full Evaluation',
            totalStudents: est.total_students,
            totalPages: est.total_pages,
            estimatedTokens: est.estimated_tokens,
            availableCredits: est.available_credits,
            usableCredits: est.usable_credits,
            minimumReserve: est.minimum_reserve || 1000,
            feasibleCount: est.feasible_count,
            pendingCount: est.pending_count,
            feasibleUserIds: est.feasible_user_ids,
            pendingUserIds: est.pending_user_ids,
          }).subscribe((result) => {
            if (result && result.action === 'continue' && (result.allowedCount || 0) > 0) {
              const allowedSet = new Set(
                result.allowedUserIds && result.allowedUserIds.length
                  ? result.allowedUserIds
                  : validSegments.slice(0, result.allowedCount).map((s) => String(s.user_id))
              );
              const partialSegments = validSegments.filter((s) => allowedSet.has(String(s.user_id)));
              this.executeConfirmedSplitEvaluation(partialSegments, Array.from(allowedSet));
            } else {
              this.isBulkEvaluating = false;
              this.isUploading = false;
              notify('Evaluation cancelled. No credits consumed.', 'info');
            }
          });
          return;
        }

        // Sufficient credits - start evaluation immediately
        this.executeConfirmedSplitEvaluation(validSegments);
      },
      error: (err) => {
        console.warn('Error estimating credits for split segments, starting evaluation directly:', err);
        this.executeConfirmedSplitEvaluation(validSegments);
      }
    });
  }

  private executeConfirmedSplitEvaluation(segmentsToQueue: MultiStudentSplitSegment[], allowedUids?: string[]): void {
    if (!this.splitBatchData || !this.selectedExamId) return;

    notify(`Queuing ${segmentsToQueue.length} student answer sheets for background AI evaluation...`, 'info');
    this.isUploading = true;
    this.isBulkEvaluating = true;
    this.hasStartedEvaluation = true;
    this.studentLiveList = segmentsToQueue.map((seg) => ({
      userId: String(seg.user_id),
      studentName: seg.student_name || 'Student',
      rollNo: seg.roll_no || '',
      status: 'Waiting',
      statusPhase: 'Waiting in queue',
      totalQuestions: 0,
      completedQuestions: 0,
      failedQuestions: 0,
      progressPercent: 0,
      isExpanded: false,
      questions: []
    }));
    this.bulkProgress = {
      total: segmentsToQueue.length,
      completed: 0,
      failed: 0,
      percentage: 0,
      message: 'Processing multi-student answer sheets in background...'
    };
    this.syncBatchProgressFromBulk('processing');

    // Update status in students list
    const queuedSet = new Set(segmentsToQueue.map((s) => String(s.user_id)));
    for (const s of this.students) {
      if (s.user_id && queuedSet.has(String(s.user_id))) {
        s.isQueued = true;
        s.isEvaluating = false;
        s.status = 'Evaluating...';
        s.actionText = 'Queued...';
        s.actionClass = 'btn-evaluating-pulse';
      } else if (s.splitSegment && !this.isStudentAlreadyEvaluated(s)) {
        // Mark remaining unqueued students as Paused / Pending for credits
        s.isQueued = false;
        s.isEvaluating = false;
        s.status = 'Not Evaluated';
        s.actionText = 'Evaluate';
        s.actionClass = 'btn-solid-blue';
      }
    }

    // Group segments by batch_id so single-batch and multi-batch payloads both work cleanly
    const groupedBatches = new Map<string, MultiStudentSplitSegment[]>();
    for (const seg of segmentsToQueue) {
      const bId = seg.batch_id || this.splitBatchData.batch_id;
      if (!bId) continue;
      if (!groupedBatches.has(bId)) {
        groupedBatches.set(bId, []);
      }
      groupedBatches.get(bId)!.push(seg);
    }

    const payload: any = {
      exam_id: this.selectedExamId,
      institute_id: this.getTargetInstituteId()
    };
    if (groupedBatches.size > 1) {
      payload.batches = Array.from(groupedBatches.entries()).map(([bId, segs]) => ({
        batch_id: bId,
        mappings: segs
      }));
    } else {
      payload.batch_id = this.splitBatchData.batch_id;
      payload.mappings = segmentsToQueue;
    }
    if (allowedUids && allowedUids.length > 0) {
      payload.allowed_user_ids = allowedUids;
    }

    this.http.post<any>(`${API_BASE}/test-evaluation/confirm-split-evaluation`, payload).subscribe({
      next: (res) => {
        if (res && res.status && res.job_id) {
          this.activeBulkJobId = res.job_id;
          sessionStorage.setItem('activeBulkJobId', res.job_id);
          if (this.splitBatchData?.segments) {
            this.splitBatchData.segments = this.splitBatchData.segments.filter(
              (seg) => !seg.user_id || !queuedSet.has(String(seg.user_id))
            );
            if (this.splitBatchData.segments.length === 0) {
              this.splitBatchData = null;
            }
          }
          // Remove queued segments from multiPdfBatches cards
          for (const card of this.multiPdfBatches) {
            card.segments = card.segments.filter(
              (seg) => !seg.user_id || !queuedSet.has(String(seg.user_id))
            );
          }
          this.multiPdfBatches = this.multiPdfBatches.filter((c) => c.status === 'scanning' || c.segments.length > 0);
          this.startEvaluationEventStream(res.job_id);
          notify(`Enqueued ${res.total} students for evaluation. Streaming live results...`, 'success');
        } else {
          this.isUploading = false;
          this.isBulkEvaluating = false;
          notify(res?.statusMessage || 'Failed to start evaluation queue.', 'error');
        }
      },
      error: (err) => {
        this.isUploading = false;
        this.isBulkEvaluating = false;
        console.error('Error confirming multi-student evaluation:', err);
        if (!this.aiCreditAlert.handleAiError(err, 'Bulk Evaluation')) {
          notify(err?.error?.statusMessage || 'Failed to enqueue evaluation.', 'error');
        }
      }
    });
  }

  cancelSplitReview(): void {
    this.splitBatchData = null;
    this.combinedPdfFileName = '';
  }

  evaluateAllMatchedBulk(): void {
    if (this.isSplittingPdf || this.isScanningBulkFiles) {
      notify('Please wait until answer sheet scanning finishes.', 'info');
      return;
    }
    if (this.isBulkEvaluating || this.isUploading) {
      return;
    }

    // Page-level evaluation path when paperPages are populated
    const assignedBatchStudents: Array<{
      student: StudentEvaluation;
      pages: PaperPageItem[];
    }> = [];
    const assignedLocalStudents: StudentEvaluation[] = [];

    for (const s of this.students) {
      if (this.isStudentAlreadyEvaluated(s) || s.isUploaded || !s.user_id) continue;
      const pages = s.assignedPages || [];
      if (pages.length === 0) continue;
      const hasBatchPages = pages.some((p) => !!p.batchId);
      const hasLocalPages = pages.some((p) => !p.batchId && !!p.file);
      if (hasBatchPages && !hasLocalPages) {
        assignedBatchStudents.push({ student: s, pages });
      } else if (hasLocalPages) {
        assignedLocalStudents.push(s);
      }
    }

    if (assignedBatchStudents.length > 0) {
      if (!this.selectedExamId) {
        notify('Please select an exam first.', 'info');
        return;
      }
      this.hasStartedEvaluation = true;
      if (this.previewAnswerSheet && this.previewAnswerSheet.isMatched) {
        this.closeAnswerSheetPreview();
      }
      this.confirmAssignedBatchEvaluation(assignedBatchStudents);
      return;
    }

    if (assignedLocalStudents.length > 0) {
      if (!this.selectedExamId) {
        notify('Please select an exam first.', 'info');
        return;
      }
      this.hasStartedEvaluation = true;
      if (this.previewAnswerSheet && this.previewAnswerSheet.isMatched) {
        this.closeAnswerSheetPreview();
      }
      this.confirmIndividualBulkEvaluation(assignedLocalStudents);
      return;
    }

    // Legacy fallback: ensure all matched bulkFiles have their rawFile and matching properties synced to this.students
    for (const bf of this.bulkFiles) {
      if (bf.isMatched && (bf.file || bf.segmentData)) {
        const targetStudent = this.students.find(
          (s) => this.doesBulkItemMatchStudent(bf, s.user_id, s.name)
        );
        if (targetStudent && !this.isStudentAlreadyEvaluated(targetStudent)) {
          if (bf.file) {
            targetStudent.rawFile = bf.file;
          }
          targetStudent.matchedFile = bf.fileName;
          targetStudent.matchedBy = bf.matchedBy;
          targetStudent.isMatched = true;
          targetStudent.pagesInfo = bf.pagesInfo;
          if (bf.segmentData) {
            bf.segmentData.user_id = String(targetStudent.user_id);
            bf.segmentData.student_name = targetStudent.name;
            bf.segmentData.roll_no = targetStudent.rollNo || '';
            bf.segmentData.is_matched = true;
            targetStudent.splitSegment = bf.segmentData;
          }
          if (bf.splitBatchId) {
            targetStudent.splitBatchId = bf.splitBatchId;
          }
        }
      }
    }
    const studentsToEval = this.students.filter(
      (s) => !this.isStudentAlreadyEvaluated(s) && (s.isMatched || s.matchedFile || s.rawFile || this.hasPagesInfo(s.pagesInfo)) && s.user_id
    );

    if (studentsToEval.length === 0 && this.bulkFiles.length === 0) {
      notify('Please upload or attach answer sheets first.', 'info');
      return;
    }

    if (!this.selectedExamId) {
      notify('Please select an exam first.', 'info');
      return;
    }

    this.hasStartedEvaluation = true;
    if (this.previewAnswerSheet && this.previewAnswerSheet.isMatched) {
      this.closeAnswerSheetPreview();
    }

    // 1. Collect pending (not yet evaluated) split segments from matched students and bulkFiles
    const pendingSplitSegments: MultiStudentSplitSegment[] = [];
    const seenSplitUids = new Set<string>();
    let resolvedSplitBatchId: string | undefined = this.splitBatchData?.batch_id;

    for (const s of this.students) {
      if (!this.isStudentAlreadyEvaluated(s) && s.splitSegment && s.user_id && (s.matchedFile || s.isMatched)) {
        const uid = String(s.user_id);
        s.splitSegment.user_id = uid;
        s.splitSegment.student_name = s.name;
        s.splitSegment.roll_no = s.rollNo || '';
        s.splitSegment.is_matched = true;
        if (s.splitBatchId) {
          s.splitSegment.batch_id = s.splitBatchId;
        }
        if (!resolvedSplitBatchId && s.splitBatchId) {
          resolvedSplitBatchId = s.splitBatchId;
        }
        if (!seenSplitUids.has(uid)) {
          seenSplitUids.add(uid);
          pendingSplitSegments.push(s.splitSegment);
        }
      }
    }

    for (const bf of this.bulkFiles) {
      if (!bf.isMatched || !bf.segmentData) continue;
      const targetStudent = this.students.find(
        (s) => this.doesBulkItemMatchStudent(bf, s.user_id, s.name)
      );
      if (!targetStudent || this.isStudentAlreadyEvaluated(targetStudent) || !targetStudent.user_id) {
        continue;
      }
      const uid = String(targetStudent.user_id);
      if (!resolvedSplitBatchId && bf.splitBatchId) {
        resolvedSplitBatchId = bf.splitBatchId;
      }
      if (!seenSplitUids.has(uid)) {
        bf.segmentData.user_id = uid;
        bf.segmentData.student_name = targetStudent.name;
        bf.segmentData.roll_no = targetStudent.rollNo || '';
        bf.segmentData.is_matched = true;
        if (bf.splitBatchId) {
          bf.segmentData.batch_id = bf.splitBatchId;
        }
        seenSplitUids.add(uid);
        pendingSplitSegments.push(bf.segmentData);
      }
    }

    if (pendingSplitSegments.length > 0 && resolvedSplitBatchId) {
      this.splitBatchData = {
        batch_id: resolvedSplitBatchId,
        total_pages: pendingSplitSegments.reduce((acc, seg) => acc + (seg.total_pages || 1), 0),
        segments: pendingSplitSegments,
        total_students: pendingSplitSegments.length,
        identified_count: pendingSplitSegments.length,
        unmatched_count: 0
      };
      this.isBulkEvaluating = true;
      this.confirmSplitAndEvaluate();
      return;
    }

    const pendingUploads = this.students.filter(
      (s) => (s.matchedFile || s.rawFile) && !s.isUploaded && s.user_id && !s.splitSegment && this.hasPagesInfo(s.pagesInfo)
    );

    if (pendingUploads.length > 0) {
      this.confirmIndividualBulkEvaluation(pendingUploads);
    } else {
      // Update bulk files state
      for (const f of this.bulkFiles) {
        if (f.isMatched) {
          f.aiStatus = 'AI Evaluated';
          f.evaluation = 'Evaluated';
          f.actionText = 'Review';
          f.actionClass = 'btn-solid-blue';
          f.isUploaded = true;
        }
      }
      this.recalculateKpiTotals();
      this.filterStudents();
      notify('All matched sheets are already evaluated.', 'info');
    }
  }

  private confirmAssignedBatchEvaluation(
    assignedList: Array<{ student: StudentEvaluation; pages: PaperPageItem[] }>
  ): void {
    if (!assignedList.length || !this.selectedExamId) return;
    this.isBulkEvaluating = true;
    const estimateList = assignedList.map((entry) => ({
      user_id: entry.student.user_id,
      student_name: entry.student.name,
      pages: entry.pages.length || 1
    }));

    this.http.post<any>(`${API_BASE}/test-evaluation/estimate-credits`, {
      exam_id: this.selectedExamId,
      institute_id: this.getTargetInstituteId(),
      students: estimateList
    }).subscribe({
      next: (est) => {
        if (est && est.status && !est.has_sufficient) {
          this.aiCreditAlert.confirmEvaluationEstimate({
            title: 'Insufficient Credits for Full Evaluation',
            totalStudents: est.total_students,
            totalPages: est.total_pages,
            estimatedTokens: est.estimated_tokens,
            availableCredits: est.available_credits,
            usableCredits: est.usable_credits,
            minimumReserve: est.minimum_reserve || 1000,
            feasibleCount: est.feasible_count,
            pendingCount: est.pending_count,
            feasibleUserIds: est.feasible_user_ids,
            pendingUserIds: est.pending_user_ids
          }).subscribe((result) => {
            if (result && result.action === 'continue' && (result.allowedCount || 0) > 0) {
              const allowedSet = new Set(
                result.allowedUserIds && result.allowedUserIds.length
                  ? result.allowedUserIds
                  : assignedList.slice(0, result.allowedCount).map((e) => String(e.student.user_id))
              );
              const partial = assignedList.filter((e) => allowedSet.has(String(e.student.user_id)));
              this.executeAssignedBatchEvaluation(partial, Array.from(allowedSet));
            } else {
              this.isBulkEvaluating = false;
              this.isUploading = false;
              notify('Evaluation cancelled. No credits consumed.', 'info');
            }
          });
          return;
        }
        this.executeAssignedBatchEvaluation(assignedList);
      },
      error: () => {
        this.executeAssignedBatchEvaluation(assignedList);
      }
    });
  }

  private executeAssignedBatchEvaluation(
    assignedList: Array<{ student: StudentEvaluation; pages: PaperPageItem[] }>,
    allowedUids?: string[]
  ): void {
    if (!assignedList.length || !this.selectedExamId) return;
    notify(`Queuing ${assignedList.length} student answer sheets for background AI evaluation...`, 'info');
    this.isUploading = true;
    this.isBulkEvaluating = true;
    this.hasStartedEvaluation = true;

    this.studentLiveList = assignedList.map(({ student }) => ({
      userId: String(student.user_id),
      studentName: student.name || 'Student',
      rollNo: student.rollNo || '',
      status: 'Waiting',
      statusPhase: 'Waiting in queue',
      totalQuestions: 0,
      completedQuestions: 0,
      failedQuestions: 0,
      progressPercent: 0,
      isExpanded: false,
      questions: []
    }));
    this.bulkProgress = {
      total: assignedList.length,
      completed: 0,
      failed: 0,
      percentage: 0,
      message: 'Processing multi-student answer sheets in background...'
    };
    this.syncBatchProgressFromBulk('processing');

    const queuedSet = new Set(assignedList.map((e) => String(e.student.user_id)));
    for (const s of this.students) {
      if (s.user_id && queuedSet.has(String(s.user_id))) {
        s.isQueued = true;
        s.isEvaluating = false;
        s.status = 'Evaluating...';
        s.actionText = 'Queued...';
        s.actionClass = 'btn-evaluating-pulse';
      }
    }

    const payload: any = {
      exam_id: this.selectedExamId,
      institute_id: this.getTargetInstituteId(),
      keep_remaining_pages: this.unidentifiedPages.length > 0,
      assignments: assignedList.map(({ student, pages }) => ({
        user_id: String(student.user_id),
        student_name: student.name,
        roll_no: student.rollNo || '',
        pages: [...pages]
          .sort((a, b) => a.pageNumber - b.pageNumber)
          .map((p) => ({
            batch_id: p.batchId,
            page_number: p.pageNumber,
            segment_index: p.segmentIndex
          }))
      }))
    };
    if (allowedUids && allowedUids.length > 0) {
      payload.allowed_user_ids = allowedUids;
    }

    this.http.post<any>(`${API_BASE}/test-evaluation/confirm-split-evaluation`, payload).subscribe({
      next: (res) => {
        if (res && res.status && res.job_id) {
          this.activeBulkJobId = res.job_id;
          sessionStorage.setItem('activeBulkJobId', res.job_id);
          this.paperPages = this.paperPages.filter(
            (p) => !p.assignedUserId || !queuedSet.has(String(p.assignedUserId))
          );
          if (this.unidentifiedPages.length === 0) {
            this.multiPdfBatches = this.multiPdfBatches.filter((c) => c.status === 'scanning');
            this.splitBatchData = null;
          }
          this.syncStudentAndBulkStateFromPages();
          this.startEvaluationEventStream(res.job_id);
          notify(`Enqueued ${res.total} students for evaluation. Streaming live results...`, 'success');
        } else {
          this.isUploading = false;
          this.isBulkEvaluating = false;
          notify(res?.statusMessage || 'Failed to start evaluation queue.', 'error');
        }
      },
      error: (err) => {
        this.isUploading = false;
        this.isBulkEvaluating = false;
        console.error('Error confirming page-level evaluation:', err);
        if (!this.aiCreditAlert.handleAiError(err, 'Bulk Evaluation')) {
          notify(err?.error?.statusMessage || 'Failed to enqueue evaluation.', 'error');
        }
      }
    });
  }

  private confirmIndividualBulkEvaluation(pendingUploads: StudentEvaluation[]): void {
    if (!pendingUploads.length) return;
    this.isBulkEvaluating = true;
    const studentEstimates = pendingUploads.map((s) => ({
      user_id: s.user_id,
      student_name: s.name,
      pages: (s.assignedPages && s.assignedPages.length)
        ? s.assignedPages.length
        : (s.scannedPagesData && s.scannedPagesData.length ? s.scannedPagesData.length : 1)
    }));

    this.http.post<any>(`${API_BASE}/test-evaluation/estimate-credits`, {
      exam_id: this.selectedExamId,
      institute_id: this.getTargetInstituteId(),
      students: studentEstimates
    }).subscribe({
      next: (est) => {
        if (est && est.status && !est.has_sufficient) {
          this.aiCreditAlert.confirmEvaluationEstimate({
            title: 'Insufficient Credits for Full Evaluation',
            totalStudents: est.total_students,
            totalPages: est.total_pages,
            estimatedTokens: est.estimated_tokens,
            availableCredits: est.available_credits,
            usableCredits: est.usable_credits,
            minimumReserve: est.minimum_reserve || 1000,
            feasibleCount: est.feasible_count,
            pendingCount: est.pending_count,
            feasibleUserIds: est.feasible_user_ids,
            pendingUserIds: est.pending_user_ids
          }).subscribe((choice) => {
            if (choice && choice.action === 'continue' && (choice.allowedCount || 0) > 0) {
              const allowedSet = new Set(
                choice.allowedUserIds && choice.allowedUserIds.length
                  ? choice.allowedUserIds
                  : pendingUploads.slice(0, choice.allowedCount).map((s) => String(s.user_id))
              );
              const feasibleUploads = pendingUploads.filter((s) => allowedSet.has(String(s.user_id)));
              this.executeIndividualBulkEvaluation(feasibleUploads, Array.from(allowedSet));
            } else {
              this.isBulkEvaluating = false;
              this.isUploading = false;
              notify('Bulk evaluation cancelled. No credits consumed.', 'info');
            }
          });
          return;
        }
        this.executeIndividualBulkEvaluation(pendingUploads);
      },
      error: () => {
        this.executeIndividualBulkEvaluation(pendingUploads);
      }
    });
  }

  private executeIndividualBulkEvaluation(uploads: StudentEvaluation[], allowedUids?: string[]): void {
    if (!uploads || uploads.length === 0) return;

    notify(`Queuing ${uploads.length} answer sheet(s) for background AI evaluation...`, 'info');
    this.isUploading = true;
    this.isBulkEvaluating = true;
    this.studentLiveList = uploads.map((u) => ({
      userId: String(u.user_id),
      studentName: u.name || 'Student',
      rollNo: u.rollNo || '',
      status: 'Waiting',
      statusPhase: 'Waiting in queue',
      totalQuestions: 0,
      completedQuestions: 0,
      failedQuestions: 0,
      progressPercent: 0,
      isExpanded: false,
      questions: []
    }));
    this.bulkProgress = {
      total: uploads.length,
      completed: 0,
      failed: 0,
      percentage: 0,
      message: 'Processing answer sheets in the background...'
    };
    this.syncBatchProgressFromBulk('processing');

    const queuedSet = new Set(uploads.map((s) => String(s.user_id)));
    for (const s of this.students) {
      if (s.user_id && queuedSet.has(String(s.user_id))) {
        s.isQueued = true;
        s.isEvaluating = false;
        s.status = 'Evaluating...';
        s.actionText = 'Queued...';
        s.actionClass = 'btn-evaluating-pulse';
        s.matchedFile = undefined;
      }
    }

    const formData = new FormData();
    formData.append('exam_id', this.selectedExamId);
    formData.append('schedule_id', this.selectedExamId);
    const targetInstId = this.getTargetInstituteId();
    if (targetInstId) {
      formData.append('institute_id', targetInstId);
    }

    const manifest = uploads.map((s) => {
      if (s.assignedPages && s.assignedPages.length > 0) {
        const byFile = new Map<string, number[]>();
        for (const p of s.assignedPages) {
          const fname = p.file?.name || p.sourceFileName;
          if (!byFile.has(fname)) byFile.set(fname, []);
          byFile.get(fname)!.push(p.pageNumber);
        }
        return {
          user_id: s.user_id,
          name: s.name,
          file_entries: Array.from(byFile.entries()).map(([file_name, page_numbers]) => ({
            file_name,
            page_numbers: page_numbers.sort((a, b) => a - b)
          }))
        };
      }
      return {
        user_id: s.user_id,
        name: s.name,
        file_name: s.rawFile?.name
      };
    });
    formData.append('manifest', JSON.stringify(manifest));

    if (allowedUids && allowedUids.length > 0) {
      allowedUids.forEach((uid) => formData.append('allowed_user_ids', uid));
    }

    const uploadedFileKeys = new Set<string>();
    uploads.forEach((s) => {
      if (s.assignedPages && s.assignedPages.length > 0) {
        for (const p of s.assignedPages) {
          if (p.file && !uploadedFileKeys.has(p.file.name)) {
            uploadedFileKeys.add(p.file.name);
            formData.append('files', p.file, p.file.name);
          }
        }
      } else if (s.rawFile) {
        formData.append('files', s.rawFile, `${s.user_id}___${s.rawFile.name}`);
      }
    });

    this.http.post<any>(`${API_BASE}/test-evaluation/start-bulk-evaluation`, formData).subscribe({
      next: (res) => {
        if (res && res.status && res.job_id) {
          this.activeBulkJobId = res.job_id;
          sessionStorage.setItem('activeBulkJobId', res.job_id);
          this.paperPages = this.paperPages.filter(
            (p) => !p.assignedUserId || !queuedSet.has(String(p.assignedUserId))
          );
          this.syncStudentAndBulkStateFromPages();
          this.startEvaluationEventStream(res.job_id);
          notify(`Enqueued ${res.total} students for evaluation. Streaming live results...`, 'success');
        } else {
          this.isUploading = false;
          this.isBulkEvaluating = false;
          notify(res?.statusMessage || 'Failed to start bulk evaluation queue.', 'error');
        }
      },
      error: (err) => {
        this.isUploading = false;
        this.isBulkEvaluating = false;
        console.error('Error starting bulk evaluation:', err);
        const errMsg =
          err?.error?.statusMessage ||
          err?.error?.error ||
          err?.error?.message ||
          'Failed to enqueue bulk answer sheets.';
        if (!this.aiCreditAlert.handleAiError(err, 'Bulk Evaluation')) {
          notify(errMsg, 'error');
        }
      }
    });
  }

  resumePausedEvaluationJob(): void {
    const jobId = this.activeBulkJobId || sessionStorage.getItem('activeBulkJobId');
    if (!jobId) {
      notify('No paused evaluation job found to resume.', 'info');
      return;
    }
    this.http.post<any>(`${API_BASE}/test-evaluation/resume-bulk-job`, {
      job_id: jobId,
      institute_id: this.getTargetInstituteId()
    }).subscribe({
      next: (res) => {
        if (res && res.status) {
          notify(res.statusMessage || 'Evaluation resumed successfully.', 'success');
          this.isBulkEvaluating = true;
          this.startEvaluationEventStream(jobId);
        } else {
          notify(res?.statusMessage || 'Could not resume evaluation.', 'error');
        }
      },
      error: (err) => {
        if (!this.aiCreditAlert.handleAiError(err, 'Resume Evaluation')) {
          notify(err?.error?.statusMessage || 'Failed to resume evaluation.', 'error');
        }
      }
    });
  }

  startEvaluationEventStream(jobId: string): void {
    if (this.bulkEvalEventSource) {
      this.bulkEvalEventSource.close();
      this.bulkEvalEventSource = undefined;
    }
    if (this.singleEvalEventSource) {
      this.singleEvalEventSource.close();
      this.singleEvalEventSource = undefined;
    }
    if (this.evalProgressInterval) {
      clearInterval(this.evalProgressInterval);
      this.evalProgressInterval = null;
    }
    if (this.splitPollInterval) {
      clearInterval(this.splitPollInterval);
      this.splitPollInterval = null;
    }
    for (const card of this.multiPdfBatches) {
      if (card.pollInterval) {
        clearInterval(card.pollInterval);
        card.pollInterval = null;
      }
      if (card.uploadSub) {
        card.uploadSub.unsubscribe();
        card.uploadSub = null;
      }
    }

    const token = sessionStorage.getItem('token') || '';
    const streamUrl = `${API_BASE}/test-evaluation/evaluation-stream/${jobId}?token=${encodeURIComponent(token)}`;

    this.bulkEvalEventSource = new EventSource(streamUrl);

    this.bulkEvalEventSource.addEventListener('job_snapshot', (e: any) => {
      try {
        const data = JSON.parse(e.data);
                const activeSnapshotStudents = Array.isArray(data.students)
          ? data.students.filter((stData: any) => !this.stoppedStudentIds.has(String(stData.user_id)) && stData.status !== 'cancelled')
          : [];
        this.bulkProgress.total = activeSnapshotStudents.length || data.total || this.bulkProgress.total;
        this.bulkProgress.completed = data.completed || 0;
        this.bulkProgress.failed = data.failed || 0;
        this.bulkProgress.percentage = data.percentage || 0;
        if (data.students && Array.isArray(data.students)) {
          this.studentLiveList = activeSnapshotStudents.map((stData: any) => {
            const matchingStudent = this.students.find((s) => String(s.user_id) === String(stData.user_id));
            const rollNo = stData.roll_no || matchingStudent?.rollNo || '';
            const totalQ = stData.total_questions || (stData.questions ? stData.questions.length : 0);
            const compQ = stData.status === 'completed' ? totalQ : (stData.completed_questions || 0);
            const detP = Number(stData.detected_pages || 0);
            const totDetP = Number(stData.total_detect_pages || 0);
            const percent = stData.status === 'completed'
              ? 100
              : (totalQ > 0 ? Math.round((compQ / totalQ) * 100) : (totDetP > 0 ? Math.round((detP / totDetP) * 100) : 0));
            return {
              userId: String(stData.user_id),
              studentName: stData.student_name || matchingStudent?.name || 'Student',
              rollNo: rollNo,
              status: stData.status === 'completed' ? 'Completed' : (stData.status === 'evaluating' ? 'Evaluating' : (stData.status === 'failed' ? 'Failed' : 'Waiting')),
              statusPhase: stData.status === 'completed' ? 'Completed' : (stData.status_phase || (stData.status === 'evaluating' ? (totalQ > 0 ? `Evaluating ${totalQ} Questions` : (totDetP > 0 ? `Detecting ${detP}/${totDetP}` : 'Detecting Questions...')) : 'Waiting in queue')),
              totalQuestions: totalQ,
              completedQuestions: compQ,
              failedQuestions: stData.failed_questions || 0,
              detectedPages: detP,
              totalDetectPages: totDetP > 0 ? totDetP : undefined,
              detectedQuestionsCount: Number(stData.detected_questions_count || 0),
              progressPercent: percent,
              isExpanded: false,
              questions: Array.isArray(stData.questions) ? stData.questions.map((q: any) => ({
                questionId: q.question_id ? String(q.question_id) : undefined,
                number: q.number,
                status: q.status || 'Waiting',
                marks: q.marks
              })) : []
            };
          });

          data.students.forEach((stData: any) => {
            if (this.stoppedStudentIds.has(String(stData.user_id))) {
              return;
            }
            const student = this.students.find((s) => String(s.user_id) === String(stData.user_id));
            if (student) {
              if (stData.status === 'evaluating') {
                student.status = 'Evaluating...';
                student.isEvaluating = true;
                student.isQueued = false;
                student.totalQuestions =
                  stData.total_questions && Number(stData.total_questions) > 0
                    ? Number(stData.total_questions)
                    : undefined;
                const snapCompleted = Number(stData.completed_questions || 0);
                student.completedQuestions = student.totalQuestions
                  ? Math.min(snapCompleted, student.totalQuestions)
                  : snapCompleted;
                if (!student.totalQuestions) {
                  const totDetP = Number(stData.total_detect_pages || 0);
                  student.detectedPages = Number(stData.detected_pages || 0);
                  student.totalDetectPages = totDetP > 0 ? totDetP : undefined;
                  student.detectedQuestionsCount = Number(stData.detected_questions_count || 0);
                } else {
                  this.clearRowDetectionProgress(student);
                }
                student.actionText = 'Evaluating...';
                student.actionClass = 'btn-evaluating-pulse';
              } else if (stData.status === 'queued') {
                student.status = 'Evaluating...';
                student.isQueued = true;
                student.isEvaluating = false;
                this.clearRowDetectionProgress(student);
                student.actionText = 'Queued...';
                student.actionClass = 'btn-evaluating-pulse';
              } else if (stData.status === 'completed') {
                student.isEvaluating = false;
                student.isQueued = false;
                this.clearRowDetectionProgress(student);
                student.status = stData.display_status === 'Need to Check' ? 'Need to Check' : 'AI Evaluated';
                student.matchedFile = undefined;
                student.marks = stData.marks || student.marks;
                student.isUploaded = true;
                student.actionText = 'Review';
                student.actionClass = 'btn-solid-blue';
              } else if (stData.status === 'failed') {
                student.isEvaluating = false;
                student.isQueued = false;
                student.status = 'Failed';
                student.actionText = 'Retry';
                student.actionClass = 'btn-retry-danger';
                student.failureReason = this.formatFailureReason(stData.error);
              }
            }
          });
        }
        this.recalculateKpiTotals();
        this.cdr.detectChanges();
      } catch (err) {
        console.warn('Error parsing job_snapshot:', err);
      }
    });

    this.bulkEvalEventSource.addEventListener('sheet_started', (e: any) => {
      try {
        const data = JSON.parse(e.data);
        if (this.stoppedStudentIds.has(String(data.user_id))) {
          return;
        }
        const student = this.students.find((s) => String(s.user_id) === String(data.user_id));
        if (student) {
          student.status = 'Evaluating...';
          student.isEvaluating = true;
          student.isQueued = false;
          student.failureReason = undefined;
          student.completedQuestions = data.completed_questions || 0;
          student.totalQuestions =
            data.total_questions && Number(data.total_questions) > 0
              ? Number(data.total_questions)
              : undefined;
          this.clearRowDetectionProgress(student);
          student.actionText = 'Evaluating...';
          student.actionClass = 'btn-evaluating-pulse';
        }
        const liveTarget = this.studentLiveList.find((s) => String(s.userId) === String(data.user_id));
        if (liveTarget) {
          const initTotalQ = data.total_questions || (Array.isArray(data.questions) ? data.questions.length : 0);
          liveTarget.status = 'Evaluating';
          liveTarget.detectedPages = 0;
          liveTarget.totalDetectPages = undefined;
          liveTarget.detectedQuestionsCount = 0;
          liveTarget.statusPhase = data.status_phase || (initTotalQ > 0 ? `Evaluating ${initTotalQ} Questions (0/${initTotalQ})` : 'Detecting Questions...');
          if (Array.isArray(data.questions) && data.questions.length > 0) {
            liveTarget.questions = data.questions.map((q: any) => ({
              questionId: q.question_id ? String(q.question_id) : undefined,
              number: q.number,
              status: q.status || 'Evaluating',
              marks: q.marks
            }));
            liveTarget.totalQuestions = data.questions.length;
          } else {
            liveTarget.questions.forEach((q) => q.status = 'Evaluating');
          }
        }
        this.bulkProgress.message = data.message || `Evaluating ${data.student_name}...`;
        this.cdr.detectChanges();
      } catch (err) {
        console.warn('Error parsing sheet_started:', err);
      }
    });

    this.bulkEvalEventSource.addEventListener('detection_progress', (e: any) => {
      try {
        const data = JSON.parse(e.data);
        if (this.stoppedStudentIds.has(String(data.user_id))) return;

        const student = this.students.find((s) => String(s.user_id) === String(data.user_id));
        const liveTarget = this.studentLiveList.find((s) => String(s.userId) === String(data.user_id));
        this.applyDetectionProgressUpdate(student, liveTarget, data);
        this.cdr.detectChanges();
      } catch (err) {
        console.warn('Error parsing detection_progress:', err);
      }
    });

    this.bulkEvalEventSource.addEventListener('questions_detected', (e: any) => {
      try {
        const data = JSON.parse(e.data);
        if (this.stoppedStudentIds.has(String(data.user_id))) return;

        const totalQ = Number(data.total_questions || 0);
        const student = this.students.find((s) => String(s.user_id) === String(data.user_id));
        if (student && totalQ > 0) {
          student.totalQuestions = totalQ;
          student.completedQuestions = 0;
          this.clearRowDetectionProgress(student);
        }

        const liveTarget = this.studentLiveList.find((s) => String(s.userId) === String(data.user_id));
        if (liveTarget) {
          if (totalQ > 0) {
            liveTarget.totalQuestions = totalQ;
          }
          liveTarget.completedQuestions = 0;
          liveTarget.progressPercent = 0;
          if (liveTarget.totalDetectPages) {
            liveTarget.detectedPages = liveTarget.totalDetectPages;
          }
          liveTarget.statusPhase = data.status_phase || (totalQ > 0 ? `Evaluating ${totalQ} Questions (0/${totalQ})` : 'Evaluating Questions...');
          if ((!liveTarget.questions || liveTarget.questions.length === 0) && Array.isArray(data.question_numbers)) {
            liveTarget.questions = data.question_numbers.map((qn: any) => ({
              number: qn,
              status: 'Evaluating'
            }));
          }
        }
        this.cdr.detectChanges();
      } catch (err) {
        console.warn('Error parsing questions_detected:', err);
      }
    });

    this.bulkEvalEventSource.addEventListener('question_ai_evaluated', (e: any) => {
      try {
        const data = JSON.parse(e.data);
        if (this.stoppedStudentIds.has(String(data.user_id))) return;

        const totalQ = Number(data.total || 0);
        const student = this.students.find((s) => String(s.user_id) === String(data.user_id));
        if (student && totalQ > 0 && !student.totalQuestions) {
          student.totalQuestions = totalQ;
        }

        const liveTarget = this.studentLiveList.find((s) => String(s.userId) === String(data.user_id));
        if (liveTarget) {
          if (totalQ > 0 && !liveTarget.totalQuestions) {
            liveTarget.totalQuestions = totalQ;
          }
          if (!liveTarget.completedQuestions) {
            liveTarget.statusPhase = data.status_phase || `Evaluating Q${data.question_number ?? ''}...`;
          }
        }
        this.cdr.detectChanges();
      } catch (err) {
        console.warn('Error parsing question_ai_evaluated:', err);
      }
    });

    this.bulkEvalEventSource.addEventListener('question_saved', (e: any) => {
      try {
        const data = JSON.parse(e.data);
        if (this.stoppedStudentIds.has(String(data.user_id))) return;
        const liveTarget = this.studentLiveList.find((s) => String(s.userId) === String(data.user_id));
        const student = this.students.find((s) => String(s.user_id) === String(data.user_id));
        if (student) {
          student.status = 'Evaluating...';
          student.isEvaluating = true;
          student.isQueued = false;
          if (data.total_questions !== undefined && Number(data.total_questions) > 0) {
            student.totalQuestions = Number(data.total_questions);
          }
          if (data.completed_questions !== undefined) {
            const compVal = Number(data.completed_questions);
            student.completedQuestions = student.totalQuestions && student.totalQuestions > 0
              ? Math.min(compVal, student.totalQuestions)
              : compVal;
          }
        }
        if (liveTarget) {
          // Match by question_id if available and matched, else match by question number
          let targetQ: any = undefined;
          if (data.question_id) {
            targetQ = liveTarget.questions.find((q) => q.questionId && String(q.questionId) === String(data.question_id));
          }
          if (!targetQ && data.question_number !== undefined) {
            targetQ = liveTarget.questions.find((q) => String(q.number) === String(data.question_number));
          }
          if (targetQ) {
            targetQ.status = data.status === 'Failed' ? 'Failed' : 'Evaluated';
            targetQ.marks = data.marks;
            if (data.question_id) {
              targetQ.questionId = String(data.question_id);
            }
          }
          if (data.total_questions !== undefined && Number(data.total_questions) > 0) {
            liveTarget.totalQuestions = Number(data.total_questions);
          }
          if (data.completed_questions !== undefined) {
            const compVal = Number(data.completed_questions);
            liveTarget.completedQuestions = liveTarget.totalQuestions > 0
              ? Math.min(compVal, liveTarget.totalQuestions)
              : compVal;
          }
          if (data.failed_questions !== undefined) {
            liveTarget.failedQuestions = data.failed_questions;
          }
          if (liveTarget.totalQuestions > 0) {
            liveTarget.progressPercent = Math.min(
              100,
              Math.round((liveTarget.completedQuestions / liveTarget.totalQuestions) * 100)
            );
          }
          if (data.status === 'Failed') {
            liveTarget.statusPhase = `Error saving Q${data.question_number}`;
          } else if (liveTarget.completedQuestions >= liveTarget.totalQuestions) {
            liveTarget.statusPhase = 'Completed';
          } else {
            liveTarget.statusPhase = `Evaluated Q${data.question_number} (${liveTarget.completedQuestions}/${liveTarget.totalQuestions})`;
          }
          this.cdr.detectChanges();
        }
      } catch (err) {
        console.warn('Error parsing question_saved event:', err);
      }
    });

    this.bulkEvalEventSource.addEventListener('questions_committed', (e: any) => {
      try {
        const data = JSON.parse(e.data);
        if (this.stoppedStudentIds.has(String(data.user_id))) return;
        const liveTarget = this.studentLiveList.find((s) => String(s.userId) === String(data.user_id));
        if (liveTarget) {
          liveTarget.status = 'Completed';
          liveTarget.statusPhase = 'Completed';
          if (Array.isArray(data.questions) && data.questions.length > 0) {
            liveTarget.questions = data.questions.map((q: any) => ({
              questionId: q.question_id ? String(q.question_id) : undefined,
              number: q.number,
              status: 'Evaluated',
              marks: q.marks
            }));
            liveTarget.completedQuestions = data.questions.length;
            liveTarget.totalQuestions = data.questions.length;
            liveTarget.progressPercent = 100;
          }
        }
        this.cdr.detectChanges();
      } catch (err) {
        console.warn('Error parsing questions_committed:', err);
      }
    });

    this.bulkEvalEventSource.addEventListener('sheet_completed', (e: any) => {
      try {
        const data = JSON.parse(e.data);
        if (this.stoppedStudentIds.has(String(data.user_id))) {
          return;
        }
        const liveTarget = this.studentLiveList.find((s) => String(s.userId) === String(data.user_id));
        if (liveTarget) {
          liveTarget.status = 'Completed';
          liveTarget.statusPhase = 'Completed';
          liveTarget.completedQuestions = liveTarget.totalQuestions;
          liveTarget.progressPercent = 100;
          if (Array.isArray(data.questions) && data.questions.length > 0) {
            liveTarget.questions = data.questions.map((q: any) => ({
              questionId: q.question_id ? String(q.question_id) : undefined,
              number: q.number,
              status: 'Evaluated',
              marks: q.marks
            }));
          } else {
            liveTarget.questions.forEach((q) => q.status = 'Evaluated');
          }
        }
        const student = this.students.find((s) => String(s.user_id) === String(data.user_id));
        if (student) {
          const finalStatus = data.status === 'Need to Check' ? 'Need to Check' : 'AI Evaluated';
          student.isEvaluating = false;
          student.isQueued = false;
          this.clearRowDetectionProgress(student);
          student.status = finalStatus;
          student.matchedFile = undefined;
          student.splitSegment = undefined;
          student.rawFile = undefined;
          student.marks = data.marks || student.marks;

          // Recompute pass / fail
          const totalMarksVal = parseFloat(String(this.testDetails?.totalMarks || '').replace(/[^\d.]/g, '')) || 0;
          const passMarkVal = this.effectivePassMark;
          const scoreVal = parseFloat(String(student.marks).split('/')[0]);
          if (!isNaN(scoreVal) && totalMarksVal > 0) {
            const studentPct = (scoreVal / totalMarksVal) * 100;
            student.result = studentPct >= passMarkVal ? 'Pass' : 'Fail';
          }

          student.isUploaded = true;
          student.pagesInfo = this.formatPagesInfo(data.total_pages || 1);
          student.actionText = 'Review';
          student.actionClass = 'btn-solid-blue';

          // Sync in-memory cache so table filters preserve the new score
          const currentExam = this.allPublishedExams.find((e) => e.exam_id === this.selectedExamId);
          if (currentExam && Array.isArray(currentExam.assigned_users)) {
            const u = currentExam.assigned_users.find((au: any) => String(au.user_id) === String(data.user_id));
            if (u) {
              const finalStatus = data.status === 'Need to Check' ? 'Need to Check' : 'AI Evaluated';
              u.pages_count = data.total_pages || 1;
              u.evaluation_status = finalStatus;
              u.status = finalStatus;
              u.marks_awarded = data.marks;
              u.score = data.marks;
            }
          }
        }
        // Update corresponding item in bulkFiles table if present
        for (const bf of this.bulkFiles) {
          if (String(bf.selectedUserId) === String(data.user_id)) {
            bf.aiStatus = data.status === 'Need to Check' ? 'Need to Check' : 'AI Evaluated';
            bf.evaluation = data.marks || 'Evaluated';
            bf.actionText = 'Review';
            bf.actionClass = 'btn-solid-blue';
            bf.isUploaded = true;
          }
        }
        this.bulkProgress.completed = data.completed;
        this.bulkProgress.failed = data.failed || 0;
        this.bulkProgress.percentage = data.percentage;
        this.bulkProgress.message = data.message;
        this.syncBatchProgressFromBulk('processing');
        this.recalculateKpiTotals();
        this.filterStudents();
        this.cdr.detectChanges();
      } catch (err) {
        console.warn('Error parsing sheet_completed:', err);
      }
    });

    this.bulkEvalEventSource.addEventListener('sheet_failed', (e: any) => {
      try {
        const data = JSON.parse(e.data);
        const student = this.students.find((s) => String(s.user_id) === String(data.user_id));
        if (student) {
          student.isEvaluating = false;
          student.isQueued = false;
          this.clearRowDetectionProgress(student);
          student.status = 'Failed';
          student.actionText = 'Retry';
          student.actionClass = 'btn-retry-danger';
          student.failureReason = this.formatFailureReason(data.error || data.message);
        }
        const liveTarget = this.studentLiveList.find((s) => String(s.userId) === String(data.user_id));
        if (liveTarget) {
          liveTarget.status = 'Failed';
          liveTarget.statusPhase = 'Evaluation failed';
          liveTarget.questions.forEach((q) => {
            if (q.status !== 'Evaluated') {
              q.status = 'Failed';
            }
          });
        }
        this.bulkProgress.completed = data.completed;
        this.bulkProgress.failed = data.failed || 1;
        this.bulkProgress.percentage = data.percentage;
        this.bulkProgress.message = data.message;
        this.syncBatchProgressFromBulk('processing');
        notify(data.message || 'A sheet evaluation encountered an error.', 'error');
        this.cdr.detectChanges();
      } catch (err) {
        console.warn('Error parsing sheet_failed:', err);
      }
    });

    this.bulkEvalEventSource.addEventListener('job_completed', (e: any) => {
      try {
        const data = JSON.parse(e.data);
        this.isBulkEvaluating = false;
        this.isUploading = false;
        this.hasStartedEvaluation = false;
        sessionStorage.removeItem('activeBulkJobId');
        const failedCnt = Number(data.failed || 0);
        if (Number(data.completed || 0) > 0 || failedCnt === 0) {
          this.hasCompletedEvalInSession = true;
        }
        if (data.completed !== undefined) {
          this.bulkProgress.completed = this.bulkProgress.total > 0
            ? Math.min(Number(data.completed), this.bulkProgress.total)
            : Number(data.completed);
        } else if (failedCnt === 0 && this.bulkProgress.total > 0) {
          this.bulkProgress.completed = this.bulkProgress.total;
        }
        this.bulkProgress.failed = failedCnt;
        this.bulkProgress.percentage = 100;
        this.bulkProgress.message = data.message || 'All evaluations complete.';
        this.syncBatchProgressFromBulk('completed');
        this.studentLiveList.forEach((st) => {
          if (this.stoppedStudentIds.has(String(st.userId))) return;
          if (st.status === 'Evaluating' || (failedCnt === 0 && st.status === 'Waiting')) {
            st.status = 'Completed';
            st.statusPhase = 'Completed';
            if (!st.totalQuestions) {
              const paperQ = parseInt(String(this.testDetails?.totalQuestions || '').replace(/[^\d]/g, ''), 10) || 0;
              if (paperQ > 0) st.totalQuestions = paperQ;
            }
            st.completedQuestions = st.totalQuestions;
            st.progressPercent = 100;
            st.questions.forEach((q) => (q.status = 'Evaluated'));
          }
        });
        notify(data.message || `Evaluation completed: ${data.completed} succeeded, ${data.failed} failed.`, data.failed > 0 ? 'info' : 'success');
        if (this.bulkEvalEventSource) {
          this.bulkEvalEventSource.close();
          this.bulkEvalEventSource = undefined;
        }

        const completedUids = new Set(
          this.studentLiveList
            .filter((st) => st.status === 'Completed')
            .map((st) => String(st.userId))
        );

        // 1. Remove only completed students' items from bulkFiles and paperPages
        this.paperPages = this.paperPages.filter(
          (p) => !p.assignedUserId || !completedUids.has(String(p.assignedUserId))
        );
        this.bulkFiles = this.bulkFiles.filter((bf) => {
          const bfUid = bf.selectedUserId ? String(bf.selectedUserId) : '';
          const segUid = bf.segmentData?.user_id ? String(bf.segmentData.user_id) : '';
          return !(bfUid && completedUids.has(bfUid)) && !(segUid && completedUids.has(segUid));
        });
        if (this.bulkFiles.length === 0) {
          this.splitBatchData = null;
        }

        // 2. Clear attached file chips and segments only for evaluated rows
        this.students.forEach((s) => {
          s.isEvaluating = false;
          s.isQueued = false;
          const uid = s.user_id ? String(s.user_id) : '';
          if (s.status === 'Evaluating...' && !this.stoppedStudentIds.has(uid)) {
            const liveMatch = this.studentLiveList.find((st) => String(st.userId) === uid);
            if (liveMatch?.status === 'Failed') {
              s.status = 'Failed';
              s.actionText = 'Retry';
              s.actionClass = 'btn-retry-danger';
            } else {
              s.status = 'AI Evaluated';
              s.actionText = 'Review';
              s.actionClass = 'btn-solid-blue';
            }
          }
          if (this.isStudentAlreadyEvaluated(s) || (uid && completedUids.has(uid))) {
            s.matchedFile = undefined;
            s.rawFile = undefined;
            s.splitSegment = undefined;
            s.assignedPages = undefined;
          }
        });
        this.recalculateKpiTotals();
        this.syncBatchProgressFromBulk('completed');
        this.cdr.detectChanges();

        // 3. Fetch fresh evaluation status & marks from the database
        const instId = this.activeInstituteId;
        if (instId) {
          this.loadPublishedExams(instId);
        } else {
          this.refreshData();
        }
      } catch (err) {
        console.warn('Error parsing job_completed:', err);
      }
    });

    this.bulkEvalEventSource.addEventListener('sheet_stopped', (e: any) => {
      try {
        const data = JSON.parse(e.data);
        const student = this.students.find((s) => String(s.user_id) === String(data.user_id));
        if (student) {
          this.resetStoppedStudentRow(student);
        }
        if (data.total != null) {
          this.bulkProgress.total = data.total;
          this.bulkProgress.percentage = data.percentage || 0;
        }
        const stillEvaluating = this.students.some((s) => s.status === 'Evaluating...');
        if (!stillEvaluating || this.bulkProgress.total === 0) {
          this.isBulkEvaluating = false;
          this.isUploading = false;
          this.hasStartedEvaluation = false;
        }
        this.recalculateKpiTotals();
        this.filterStudents();
        this.cdr.detectChanges();
      } catch (err) {
        console.warn('Error parsing sheet_stopped:', err);
      }
    });

    this.bulkEvalEventSource.addEventListener('job_paused_credits', (e: any) => {
      try {
        const data = JSON.parse(e.data);
        this.isBulkEvaluating = false;
        this.isUploading = false;
        this.bulkProgress.message = data.message || 'Evaluation safely paused (1,000 credit reserve preserved).';

        this.studentLiveList.forEach((st) => {
          if (st.status === 'Waiting' || st.status === 'Evaluating') {
            st.statusPhase = 'Paused – Awaiting AI credits';
          }
        });
        this.students.forEach((s) => {
          if (s.status === 'Evaluating...' || s.isEvaluating || s.isQueued) {
            s.isEvaluating = false;
            s.isQueued = false;
            this.clearRowDetectionProgress(s);
            s.status = 'Not Evaluated';
            s.actionText = 'Evaluate';
            s.actionClass = 'btn-solid-blue';
          }
        });
        this.cdr.detectChanges();
        notify(data.message || 'Evaluation safely paused (1,000 credit reserve preserved). Completed marks are saved.', 'info');
      } catch (err) {
        console.warn('Error parsing job_paused_credits:', err);
      }
    });

    this.bulkEvalEventSource.addEventListener('job_resumed', (e: any) => {
      try {
        const data = JSON.parse(e.data);
        this.isBulkEvaluating = true;
        this.bulkProgress.message = data.message || 'Evaluation resumed for remaining pending students.';
        this.cdr.detectChanges();
        notify(data.message || 'Evaluation resumed.', 'success');
      } catch (err) {
        console.warn('Error parsing job_resumed:', err);
      }
    });

    this.bulkEvalEventSource.addEventListener('job_stopped', (e: any) => {
      try {
        const data = JSON.parse(e.data);
        this.isBulkEvaluating = false;
        this.isUploading = false;
        this.hasStartedEvaluation = false;
        sessionStorage.removeItem('activeBulkJobId');
        notify(data.message || 'Evaluation stopped.', 'info');
        if (this.bulkEvalEventSource) {
          this.bulkEvalEventSource.close();
          this.bulkEvalEventSource = undefined;
        }
        for (const s of this.students) {
          if (s.status === 'Evaluating...' || s.actionText === 'Evaluating...' || s.actionText === 'Queued...' || s.isEvaluating || s.isQueued) {
            this.resetStoppedStudentRow(s);
          }
        }
        this.recalculateKpiTotals();
        this.filterStudents();
        this.cdr.detectChanges();
      } catch (err) {
        console.warn('Error parsing job_stopped:', err);
      }
    });

    this.bulkEvalEventSource.onerror = (err) => {
      console.warn('SSE connection notice / fallback poll check:', err);
      if (this.activeBulkJobId) {
        this.http.get<any>(`${API_BASE}/test-evaluation/evaluation-status/${this.activeBulkJobId}`).subscribe({
          next: (res) => {
            if (res && res.status && res.data) {
              const d = res.data;
              this.bulkProgress.completed = d.completed;
              this.bulkProgress.failed = d.failed;
              this.bulkProgress.percentage = d.percentage;
              if (d.status === 'completed' || d.status === 'failed' || d.status === 'cancelled') {
                this.isBulkEvaluating = false;
                this.isUploading = false;
                if (this.bulkEvalEventSource) {
                  this.bulkEvalEventSource.close();
                  this.bulkEvalEventSource = undefined;
                }
                this.recalculateKpiTotals();
                this.filterStudents();
                this.cdr.detectChanges();
              }
            }
          }
        });
      }
    };
  }

  stopStudentEvaluation(student: StudentEvaluation, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    if (!student || student.status !== 'Evaluating...' || student.isStopping) return;

    const jobId = this.activeBulkJobId || sessionStorage.getItem('activeBulkJobId');
    if ((!jobId && !this.selectedExamId) || !student.user_id) {
      notify('Unable to identify evaluation job to stop.', 'error');
      return;
    }

    student.isStopping = true;
    this.cdr.detectChanges();

    this.http.post<any>(`${API_BASE}/test-evaluation/stop-bulk-evaluation`, {
      job_id: jobId || undefined,
      exam_id: this.selectedExamId || undefined,
      user_id: student.user_id
    }).subscribe({
      next: (res) => {
        student.isStopping = false;

        if (!res || !res.status) {
          this.cdr.detectChanges();
          notify(res?.statusMessage || 'Backend could not stop evaluation.', 'error');
          return;
        }

        if (student.user_id) {
          const singleEs = this.singleEvalStreams.get(String(student.user_id));
          if (singleEs) {
            singleEs.close();
            this.singleEvalStreams.delete(String(student.user_id));
          }
          this.stoppedStudentIds.add(String(student.user_id));
        }
        student.isEvaluating = false;
        student.isQueued = false;
        this.clearRowDetectionProgress(student);
        student.status = 'Not Evaluated';
        student.marks = 'Not marked';
        student.actionText = 'Evaluate';
        student.actionClass = 'btn-solid-blue';
        if (!student.matchedFile) {
          const matchedBulk = this.bulkFiles.find(
            (bf) => this.doesBulkItemMatchStudent(bf, student.user_id, student.name)
          );
          if (matchedBulk) {
            student.matchedFile = matchedBulk.fileName;
            student.matchedBy = matchedBulk.matchedBy;
            student.isMatched = true;
          }
        }

        if (this.bulkProgress.total > 0) {
          this.bulkProgress.total--;
          this.bulkProgress.percentage = this.bulkProgress.total > 0
            ? Math.round((this.bulkProgress.completed / this.bulkProgress.total) * 100)
            : 0;
        }

        if (student.user_id) {
          this.studentLiveList = this.studentLiveList.filter(
            (st) => String(st.userId) !== String(student.user_id)
          );
        }

        const stillEvaluating = this.students.some((s) => s.status === 'Evaluating...' || s.isEvaluating || s.isQueued);
        if (!stillEvaluating || this.bulkProgress.total === 0) {
          this.syncBatchProgressFromBulk('stopped');
          this.isBulkEvaluating = false;
          this.isUploading = false;
          this.bulkProgress.total = 0;
          this.bulkProgress.completed = 0;
          this.bulkProgress.percentage = 0;
          this.studentLiveList = [];
          this.activeBulkJobId = null;
          this.hasStartedEvaluation = false;
          sessionStorage.removeItem('activeBulkJobId');
          if (this.bulkEvalEventSource) {
            this.bulkEvalEventSource.close();
            this.bulkEvalEventSource = undefined;
          }
        }

        this.recalculateKpiTotals();
        this.filterStudents();
        this.cdr.detectChanges();
        notify(`Evaluation stopped for ${student.name}.`, 'info');
      },
      error: (err) => {
        student.isStopping = false;
        this.cdr.detectChanges();
        notify(err?.error?.statusMessage || 'Failed to stop evaluation. Please try again.', 'error');
      }
    });
  }

  stopAllEvaluation(): void {
    if ((!this.isBulkEvaluating && !this.activeBulkJobId && this.singleEvalStreams.size === 0) || this.isStoppingAllBulk) return;

    const jobId = this.activeBulkJobId;
    if (!jobId && this.singleEvalStreams.size > 0) {
      const runningStudents = this.students.filter(
        (s) => s.user_id && this.singleEvalStreams.has(String(s.user_id))
      );
      if (runningStudents.length === 0) return;

      this.isStoppingAllBulk = true;
      this.cdr.detectChanges();

      forkJoin(
        runningStudents.map((st) =>
          this.http.post<any>(`${API_BASE}/test-evaluation/stop-bulk-evaluation`, {
            exam_id: this.selectedExamId || undefined,
            user_id: st.user_id
          }).pipe(catchError(() => of({ status: false })))
        )
      ).subscribe((results) => {
        this.isStoppingAllBulk = false;
        let stoppedAny = false;
        results.forEach((res, idx) => {
          const st = runningStudents[idx];
          if (res?.status && st) {
            stoppedAny = true;
            const uid = String(st.user_id);
            const es = this.singleEvalStreams.get(uid);
            if (es) { es.close(); this.singleEvalStreams.delete(uid); }
            st.isEvaluating = false;
            st.isQueued = false;
            st.status = 'Not Evaluated';
            st.marks = 'Not marked';
            st.actionText = 'Evaluate';
            st.actionClass = 'btn-solid-blue';
            const matchedBulk = this.bulkFiles.find((bf) => this.doesBulkItemMatchStudent(bf, st.user_id, st.name));
            if (matchedBulk && !st.matchedFile) {
              st.matchedFile = matchedBulk.fileName;
              st.matchedBy = matchedBulk.matchedBy;
              st.isMatched = true;
            }
          }
        });
        if (stoppedAny) {
          this.syncBatchProgressFromBulk('stopped');
          this.studentLiveList = [];
          this.bulkProgress = { total: 0, completed: 0, failed: 0, percentage: 0, message: '' };
          this.recalculateKpiTotals();
          this.filterStudents();
          notify('Evaluation stopped.', 'info');
        } else {
          notify('Failed to stop evaluations. Please try again.', 'error');
        }
        this.cdr.detectChanges();
      });
      return;
    }

    if (!jobId) {
      notify('No active evaluation job found to stop.', 'error');
      return;
    }

    this.isStoppingAllBulk = true;
    this.cdr.detectChanges();

    this.http.post<any>(`${API_BASE}/test-evaluation/stop-bulk-evaluation`, {
      job_id: jobId
    }).subscribe({
      next: (res) => {
        this.isStoppingAllBulk = false;

        if (!res || !res.status) {
          this.cdr.detectChanges();
          notify(res?.statusMessage || 'Backend could not stop bulk evaluation.', 'error');
          return;
        }

        this.syncBatchProgressFromBulk('stopped');
        this.isBulkEvaluating = false;
        this.isUploading = false;
        this.bulkProgress.total = 0;
        this.bulkProgress.completed = 0;
        this.bulkProgress.percentage = 0;
        this.studentLiveList = [];
        this.activeBulkJobId = null;
        this.hasStartedEvaluation = false;
        sessionStorage.removeItem('activeBulkJobId');

        if (this.bulkEvalEventSource) {
          this.bulkEvalEventSource.close();
          this.bulkEvalEventSource = undefined;
        }
        if (this.singleEvalEventSource) {
          this.singleEvalEventSource.close();
          this.singleEvalEventSource = undefined;
        }
        if (this.evalProgressInterval) {
          clearInterval(this.evalProgressInterval);
          this.evalProgressInterval = null;
        }
        if (this.splitPollInterval) {
          clearInterval(this.splitPollInterval);
          this.splitPollInterval = null;
        }

        const evaluatedUids = new Set(
          this.students
            .filter((s) => this.isStudentAlreadyEvaluated(s) && s.user_id)
            .map((s) => String(s.user_id))
        );
        if (evaluatedUids.size > 0) {
          this.bulkFiles = this.bulkFiles.filter((bf) => {
            const bfUid = bf.selectedUserId ? String(bf.selectedUserId) : '';
            const segUid = bf.segmentData?.user_id ? String(bf.segmentData.user_id) : '';
            return !(bfUid && evaluatedUids.has(bfUid)) && !(segUid && evaluatedUids.has(segUid));
          });
        }

        for (const s of this.students) {
          if (this.isStudentAlreadyEvaluated(s)) {
            s.matchedFile = undefined;
            s.rawFile = undefined;
            s.splitSegment = undefined;
            continue;
          }
          if (s.status === 'Evaluating...' || s.isEvaluating || s.isQueued || s.actionText === 'Evaluating...' || s.actionText === 'Queued...') {
            if (s.user_id) {
              this.stoppedStudentIds.add(String(s.user_id));
            }
            s.isEvaluating = false;
            s.isQueued = false;
            s.status = 'Not Evaluated';
            s.marks = 'Not marked';
            s.actionText = 'Evaluate';
            s.actionClass = 'btn-solid-blue';
            if (!s.matchedFile) {
              const matchedBulk = this.bulkFiles.find(
                (bf) => this.doesBulkItemMatchStudent(bf, s.user_id, s.name)
              );
              if (matchedBulk) {
                s.matchedFile = matchedBulk.fileName;
                s.matchedBy = matchedBulk.matchedBy;
                s.isMatched = true;
                if (matchedBulk.segmentData) {
                  s.splitSegment = matchedBulk.segmentData;
                }
                if (matchedBulk.splitBatchId) {
                  s.splitBatchId = matchedBulk.splitBatchId;
                }
              }
            }
          }
        }

        this.recalculateKpiTotals();
        this.filterStudents();
        this.cdr.detectChanges();
        notify('Bulk evaluation stopped.', 'info');
      },
      error: (err) => {
        this.isStoppingAllBulk = false;
        this.cdr.detectChanges();
        notify(err?.error?.statusMessage || 'Failed to stop bulk evaluation. Please try again.', 'error');
      }
    });
  }

  onStudentSelectedForUnmatched(fileItem: BulkFileItem, studentName: string): void {
    fileItem.selectedStudent = studentName;
    if (studentName && studentName !== 'Choose student') {
      const foundStudent = this.students.find((s) => s.name === studentName);
      fileItem.studentName = studentName;
      fileItem.selectedUserId = foundStudent?.user_id;
      fileItem.matchedBy = 'Manually assigned';
      fileItem.isMatched = true;
      fileItem.aiStatus = 'AI Evaluated';
      fileItem.actionText = 'Review';
      fileItem.actionClass = 'btn-solid-blue';

      if (foundStudent) {
        foundStudent.matchedFile = fileItem.fileName;
        foundStudent.matchedBy = 'Manually assigned';
        foundStudent.isMatched = true;
        foundStudent.rawFile = fileItem.file;
        foundStudent.isUploaded = false;
        foundStudent.pagesInfo = fileItem.pagesInfo;
        foundStudent.status = foundStudent.status === 'Not Evaluated' ? 'AI Evaluated' : foundStudent.status;
        foundStudent.actionText = 'Review';
        foundStudent.actionClass = 'btn-solid-blue';
        if (fileItem.thumbnailUrl) foundStudent.thumbnailUrl = fileItem.thumbnailUrl;
        if (fileItem.subPdfFile) foundStudent.subPdfFile = fileItem.subPdfFile;
        if (fileItem.segmentData) {
          fileItem.segmentData.user_id = String(foundStudent.user_id);
          fileItem.segmentData.student_name = foundStudent.name;
          fileItem.segmentData.roll_no = foundStudent.rollNo || '';
          fileItem.segmentData.is_matched = true;
          fileItem.segmentData.matched_by = 'Manually assigned';
          foundStudent.splitSegment = fileItem.segmentData;
          foundStudent.splitBatchId = fileItem.splitBatchId;
        }
      }
    } else {
      if (fileItem.segmentData) {
        fileItem.segmentData.user_id = undefined;
        fileItem.segmentData.student_name = '';
        fileItem.segmentData.is_matched = false;
      }
      fileItem.studentName = 'Student not identified';
      fileItem.selectedUserId = undefined;
      fileItem.isMatched = false;
      fileItem.aiStatus = 'Waiting';
      fileItem.actionText = 'Select student';
      fileItem.actionClass = 'btn-disabled';
    }

    this.recalculateKpiTotals();
    this.filterStudents();
  }

  stopSplittingPdf(event?: Event): void {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    if (this.splitPdfSubscription) {
      this.splitPdfSubscription.unsubscribe();
      this.splitPdfSubscription = null;
    }
    if (this.splitPollInterval) {
      clearInterval(this.splitPollInterval);
      this.splitPollInterval = null;
    }
    for (const card of this.multiPdfBatches) {
      if (card.pollInterval) {
        clearInterval(card.pollInterval);
        card.pollInterval = null;
      }
      if (card.uploadSub) {
        card.uploadSub.unsubscribe();
        card.uploadSub = null;
      }
    }
    if (this.activeSplitBatchId) {
      const cancelId = this.activeSplitBatchId;
      this.activeSplitBatchId = null;
      this.http.post(`${API_BASE}/test-evaluation/split-cancel/${cancelId}`, {}).subscribe({ error: () => {} });
    }
    for (const card of this.multiPdfBatches) {
      if (card.uploadSub) {
        card.uploadSub.unsubscribe();
        card.uploadSub = null;
      }
      if (card.pollInterval) {
        clearInterval(card.pollInterval);
        card.pollInterval = null;
      }
      if (card.batchId && (card.status === 'scanning' || card.status === 'queued')) {
        this.http.post(`${API_BASE}/test-evaluation/split-cancel/${card.batchId}`, {}).subscribe({ error: () => {} });
      }
    }
    this.multiPdfBatches = this.multiPdfBatches.filter((c) => c.status === 'completed');
    this.isSplittingPdf = false;
    this.bulkFiles = this.bulkFiles.filter((b) => !b.isScanning);
    const fileInputs = document.querySelectorAll('input[type="file"]') as NodeListOf<HTMLInputElement>;
    fileInputs.forEach((input) => (input.value = ''));
    this.recalculateKpiTotals();
    this.filterStudents();
    notify('PDF scanning stopped.', 'info');
  }

  removeBulkFile(fileItem: BulkFileItem, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    if (fileItem.isScanning || this.isSplittingPdf) {
      this.stopSplittingPdf(event);
      return;
    }
    if (this.previewAnswerSheet && this.previewAnswerSheet.fileName === fileItem.fileName) {
      this.closeAnswerSheetPreview();
    }
    this.paperPages = this.paperPages.filter(
      (p) => p.bulkItemId !== fileItem.id && (!fileItem.file || p.file !== fileItem.file)
    );
    const idx = this.bulkFiles.findIndex((f) => f.id === fileItem.id || f.fileName === fileItem.fileName);
    if (idx !== -1) {
      this.bulkFiles.splice(idx, 1);
    }

    const matchedStudent = this.students.find(
      (s) => s.matchedFile === fileItem.fileName || (fileItem.selectedUserId && s.user_id === fileItem.selectedUserId) || (s.rawFile && s.rawFile === fileItem.file)
    );
    if (matchedStudent) {
      this.resetStudentEvaluationFile(matchedStudent);
    }

    const fileInputs = document.querySelectorAll('input[type="file"]') as NodeListOf<HTMLInputElement>;
    fileInputs.forEach((input) => (input.value = ''));

    this.syncStudentAndBulkStateFromPages();
    this.refreshBatchSummaryAfterRemoval(matchedStudent ? String(matchedStudent.user_id) : undefined);
    notify(`Removed "${fileItem.fileName}"`, 'info');
  }

  clearAllBulkFiles(): void {
    if (this.isSplittingPdf) {
      this.stopSplittingPdf();
    }
    this.hasStartedEvaluation = false;
    this.hasCompletedEvalInSession = false;
    if ((!this.bulkFiles || this.bulkFiles.length === 0) && this.paperPages.length === 0) return;

    for (const f of this.bulkFiles) {
      const matchedStudent = this.students.find(
        (s) => s.matchedFile === f.fileName || (f.selectedUserId && s.user_id === f.selectedUserId) || (s.rawFile && s.rawFile === f.file)
      );
      if (matchedStudent) {
        this.resetStudentEvaluationFile(matchedStudent);
      }
    }
    for (const s of this.students) {
      if (!this.isStudentAlreadyEvaluated(s) && !s.isUploaded) {
        this.resetStudentEvaluationFile(s);
      }
    }

    this.closeAnswerSheetPreview();
    this.bulkFiles = [];
    this.multiPdfBatches = [];
    this.splitBatchData = null;
    this.paperPages = [];
    this.pageViewMode = 'unidentified';
    this.activeInspectorStudentId = null;
    this.identificationStudentSearch = '';
    this.isUnidentifiedWorkspaceExpanded = false;
    this.lastSyncedUnidentifiedCount = null;
    if (this.selectedExamId) {
      this.http.delete(`${API_BASE}/test-evaluation/pending-split-batch?exam_id=${this.selectedExamId}`).subscribe();
    }
    const fileInputs = document.querySelectorAll('input[type="file"]') as NodeListOf<HTMLInputElement>;
    fileInputs.forEach((input) => (input.value = ''));

    this.recalculateKpiTotals();
    this.refreshBatchSummaryAfterRemoval();
    this.filterStudents();
    this.refreshData();
    notify('All uploaded bulk files have been removed.', 'info');
  }

  removeMatchedStudentFile(student: StudentEvaluation, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    const fileName = student.matchedFile;
    if (this.previewAnswerSheet && (this.previewAnswerSheet.fileName === fileName || (student.rawFile && this.previewAnswerSheet.file === student.rawFile))) {
      this.closeAnswerSheetPreview();
    }
    if (student.user_id) {
      const uid = String(student.user_id);
      let detachedAny = false;
      for (const p of this.paperPages) {
        if (String(p.assignedUserId || '') === uid) {
          p.isMatched = false;
          p.assignedUserId = undefined;
          p.assignedStudentName = undefined;
          p.assignedRollNo = undefined;
          p.matchedBy = 'Unidentified';
          p.selected = false;
          detachedAny = true;
        }
      }
      if (detachedAny) {
        this.resetStudentEvaluationFile(student);
        this.syncStudentAndBulkStateFromPages();
        this.refreshBatchSummaryAfterRemoval(uid);
        notify(`Moved pages for ${student.name} back to Unidentified.`, 'info');
        return;
      }
    }
    if (fileName) {
      const bIdx = this.bulkFiles.findIndex((f) => f.fileName === fileName || (f.file && f.file === student.rawFile));
      if (bIdx !== -1) {
        const bf = this.bulkFiles[bIdx];
        if (bf.segmentData) {
          bf.isMatched = false;
          bf.studentName = 'Student not identified';
          bf.selectedStudent = undefined;
          bf.selectedUserId = undefined;
          bf.matchedBy = 'No student matched';
          bf.actionText = 'Select student';
          bf.actionClass = 'btn-disabled';
          bf.segmentData.is_matched = false;
          bf.segmentData.user_id = undefined;
          bf.segmentData.student_name = '';
        } else {
          this.bulkFiles.splice(bIdx, 1);
        }
      }
    }
    this.resetStudentEvaluationFile(student);

    const fileInputs = document.querySelectorAll('input[type="file"]') as NodeListOf<HTMLInputElement>;
    fileInputs.forEach((input) => (input.value = ''));

    this.recalculateKpiTotals();
    this.refreshBatchSummaryAfterRemoval(String(student.user_id));
    this.filterStudents();
    notify(`Removed attached file for ${student.name}`, 'info');
  }

  resetStudentEvaluationFile(student: StudentEvaluation): void {
    student.matchedFile = undefined;
    student.matchedBy = undefined;
    student.isMatched = false;
    student.rawFile = undefined;
    student.thumbnailUrl = undefined;
    student.subPdfFile = undefined;
    student.splitSegment = undefined;
    student.splitBatchId = undefined;
    student.assignedPages = undefined;
    student.missingPagesWarning = undefined;
    if (!student.isUploaded) {
      student.pagesInfo = this.formatPagesInfo(0);
      student.status = 'Not Evaluated';
      student.marks = 'Not marked';
      student.actionText = 'Evaluate';
      student.actionClass = 'btn-outline-blue';
    }
  }

  getEligibleStudentsForLink(currentFile?: BulkFileItem): StudentEvaluation[] {
    if (!this.students || this.students.length === 0) {
      return [];
    }

    return this.students.filter((st) => {
      // Preserve current selection if this student is already selected for this unmatched file
      const isCurrentSelection =
        !!currentFile &&
        ((currentFile.selectedStudent && currentFile.selectedStudent === st.name) ||
          (currentFile.selectedUserId && String(currentFile.selectedUserId) === String(st.user_id)));

      if (isCurrentSelection) {
        return true;
      }

      // Exclude if already evaluated or marks awarded
      const isEvaluated =
        (st.status && st.status !== 'Not Evaluated') ||
        (st.marks && st.marks !== 'Not marked');
      if (isEvaluated) {
        return false;
      }

      // Exclude if student has uploaded sheets or attached sheets from DB / camera / attach modal
      if (st.isUploaded || (st.scannedPagesData && st.scannedPagesData.length > 0)) {
        return false;
      }

      // Exclude if already matched or linked to another file
      if (st.isMatched || st.matchedFile || st.rawFile) {
        return false;
      }

      // Exclude if matched to any other bulk file
      const isMatchedToOtherBulkFile = this.bulkFiles.some(
        (bf) =>
          bf !== currentFile &&
          bf.isMatched &&
          this.doesBulkItemMatchStudent(bf, st.user_id, st.name)
      );
      if (isMatchedToOtherBulkFile) {
        return false;
      }

      // Exclude if pagesInfo indicates attached pages
      if (this.hasPagesInfo(st.pagesInfo)) {
        return false;
      }

      return true;
    });
  }

  get isScanningBulkFiles(): boolean {
    return this.bulkFiles.some((f: BulkFileItem) => !!f.isScanning) || this.isSplittingPdf;
  }

  get unidentifiedPages(): PaperPageItem[] {
    return this.paperPages.filter((p) => !p.isMatched && !p.isScanning);
  }

  get assignedPaperPages(): PaperPageItem[] {
    return this.paperPages.filter((p) => p.isMatched && !p.isScanning);
  }

  get activeInspectorStudent(): StudentEvaluation | null {
    if (!this.activeInspectorStudentId) return null;
    return this.students.find((s) => String(s.user_id) === String(this.activeInspectorStudentId)) || null;
  }

  get inspectedStudentPages(): PaperPageItem[] {
    if (!this.activeInspectorStudentId) return [];
    return this.paperPages.filter(
      (p) => p.isMatched && String(p.assignedUserId || '') === String(this.activeInspectorStudentId)
    );
  }

  get currentLeftPanelPages(): PaperPageItem[] {
    return this.pageViewMode === 'student' ? this.inspectedStudentPages : this.unidentifiedPages;
  }

  get selectedUnidentifiedPages(): PaperPageItem[] {
    return this.unidentifiedPages.filter((p) => !!p.selected);
  }

  get selectedInspectedPages(): PaperPageItem[] {
    return this.inspectedStudentPages.filter((p) => !!p.selected);
  }

  get currentSelectedPagesCount(): number {
    return this.pageViewMode === 'student'
      ? this.selectedInspectedPages.length
      : this.selectedUnidentifiedPages.length;
  }

  get filteredIdentificationStudents(): StudentEvaluation[] {
    const eligible = (this.students || []).filter(
      (st) => !this.isStudentAlreadyEvaluated(st) && !st.isEvaluating && !st.isQueued
    );
    const q = (this.identificationStudentSearch || '').toLowerCase().trim();
    if (!q) return eligible;
    return eligible.filter(
      (st) =>
        (st.name && st.name.toLowerCase().includes(q)) ||
        (st.rollNo && st.rollNo.toLowerCase().includes(q)) ||
        (st.user_id && String(st.user_id).toLowerCase().includes(q))
    );
  }

  hasAssignedPages(student: StudentEvaluation): boolean {
    if (!student?.user_id) return false;
    return this.paperPages.some((p) => p.isMatched && String(p.assignedUserId || '') === String(student.user_id));
  }

  togglePageSelection(page: PaperPageItem, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    page.selected = !page.selected;
  }

  onPageCheckboxChange(page: PaperPageItem, checked: boolean): void {
    page.selected = checked;
  }

  selectAllCurrentPages(): void {
    const list = this.currentLeftPanelPages;
    const allSelected = list.length > 0 && list.every((p) => !!p.selected);
    list.forEach((p) => { p.selected = !allSelected; });
  }

  clearCurrentPageSelection(): void {
    this.paperPages.forEach((p) => { p.selected = false; });
  }

  toggleUnidentifiedWorkspace(): void {
    this.isUnidentifiedWorkspaceExpanded = !this.isUnidentifiedWorkspaceExpanded;
  }

  private updateUnidentifiedWorkspaceExpansionState(): void {
    const hasNonScanningPages = this.paperPages.some((p) => !p.isScanning);
    if (!hasNonScanningPages) {
      this.isUnidentifiedWorkspaceExpanded = false;
      this.lastSyncedUnidentifiedCount = null;
      return;
    }

    const currentUnidentified = this.unidentifiedPages.length;
    if (this.lastSyncedUnidentifiedCount === null) {
      this.isUnidentifiedWorkspaceExpanded = currentUnidentified > 0;
    } else if (this.lastSyncedUnidentifiedCount === 0 && currentUnidentified > 0) {
      this.isUnidentifiedWorkspaceExpanded = true;
    } else if (this.lastSyncedUnidentifiedCount > 0 && currentUnidentified === 0) {
      this.isUnidentifiedWorkspaceExpanded = false;
    }
    this.lastSyncedUnidentifiedCount = currentUnidentified;
  }

  switchToUnidentifiedView(): void {
    this.pageViewMode = 'unidentified';
    this.activeInspectorStudentId = null;
    this.clearCurrentPageSelection();
  }

  inspectStudentPages(student: StudentEvaluation): void {
    if (!student?.user_id) return;
    this.activeInspectorStudentId = String(student.user_id);
    this.pageViewMode = 'student';
    this.clearCurrentPageSelection();
  }

  onRightPanelStudentClick(student: StudentEvaluation): void {
    if (!student?.user_id) return;
    if (this.isStudentAlreadyEvaluated(student)) {
      notify('This student has already been evaluated.', 'info');
      return;
    }

    if (this.pageViewMode === 'unidentified' && this.selectedUnidentifiedPages.length > 0) {
      this.assignSelectedUnidentifiedToStudent(student);
      return;
    }

    if (this.pageViewMode === 'student' && this.selectedInspectedPages.length > 0) {
      if (String(student.user_id) !== String(this.activeInspectorStudentId)) {
        this.reassignSelectedPagesToStudent(student);
      }
      return;
    }

    this.inspectStudentPages(student);
  }

  assignSelectedUnidentifiedToStudent(student: StudentEvaluation): void {
    if (!student?.user_id) return;
    if (this.isStudentAlreadyEvaluated(student)) {
      notify('This student is already evaluated.', 'info');
      return;
    }
    const selected = this.selectedUnidentifiedPages;
    if (selected.length === 0) return;

    for (const p of selected) {
      p.isMatched = true;
      p.assignedUserId = String(student.user_id);
      p.assignedStudentName = student.name;
      p.assignedRollNo = student.rollNo || '';
      p.matchedBy = 'Manually assigned';
      p.selected = false;
    }

    this.syncStudentAndBulkStateFromPages();
    notify(`Assigned ${selected.length} page${selected.length > 1 ? 's' : ''} to ${student.name}.`, 'success');
  }

  reassignSelectedPagesToStudent(targetStudent: StudentEvaluation): void {
    if (!targetStudent?.user_id) return;
    if (this.isStudentAlreadyEvaluated(targetStudent)) {
      notify('Cannot reassign pages to an already evaluated student.', 'info');
      return;
    }
    const selected = this.selectedInspectedPages;
    if (selected.length === 0) return;

    for (const p of selected) {
      p.isMatched = true;
      p.assignedUserId = String(targetStudent.user_id);
      p.assignedStudentName = targetStudent.name;
      p.assignedRollNo = targetStudent.rollNo || '';
      p.matchedBy = 'Manually reassigned';
      p.selected = false;
    }

    this.syncStudentAndBulkStateFromPages();
    notify(`Moved ${selected.length} page${selected.length > 1 ? 's' : ''} to ${targetStudent.name}.`, 'success');
  }

  unassignSelectedStudentPages(): void {
    const selected = this.selectedInspectedPages;
    if (selected.length === 0) return;

    for (const p of selected) {
      p.isMatched = false;
      p.assignedUserId = undefined;
      p.assignedStudentName = undefined;
      p.assignedRollNo = undefined;
      p.matchedBy = 'Unidentified';
      p.selected = false;
    }

    this.syncStudentAndBulkStateFromPages();
    notify(`Moved ${selected.length} page${selected.length > 1 ? 's' : ''} back to Unidentified.`, 'info');
  }

  removePaperPage(page: PaperPageItem, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.paperPages = this.paperPages.filter((p) => p.pageId !== page.pageId);
    this.syncStudentAndBulkStateFromPages();
    notify(`Removed Page ${page.pageNumber} of "${page.sourceFileName}"`, 'info');
  }

  async previewPaperPage(page: PaperPageItem): Promise<void> {
    if (!page) return;
    const title = `${page.sourceFileName} — Page ${page.pageNumber}${page.isMatched && page.assignedStudentName ? ' (' + page.assignedStudentName + ')' : ' (Unidentified)'}`;
    if (page.thumbnailUrl) {
      this.openImageModal(page.thumbnailUrl, title);
      return;
    }
    if (page.file && (page.file.type === 'application/pdf' || page.sourceFileName.toLowerCase().endsWith('.pdf'))) {
      try {
        const arrayBuffer = await page.file.arrayBuffer();
        const doc = await pdfjsLib.getDocument({
          data: arrayBuffer,
          cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/cmaps/',
          cMapPacked: true,
        }).promise;
        const pdfPage = await doc.getPage(page.pageNumber);
        const viewport = pdfPage.getViewport({ scale: 1.5 });
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (ctx) {
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          await pdfPage.render({ canvasContext: ctx, viewport }).promise;
          page.thumbnailUrl = canvas.toDataURL('image/jpeg', 0.88);
          this.openImageModal(page.thumbnailUrl, title);
        }
        try { doc.destroy(); } catch { }
      } catch {
        notify('Unable to render preview for this page.', 'info');
      }
      return;
    }
    if (page.file) {
      this.openImageModal(URL.createObjectURL(page.file), title);
    }
  }

  get unmatchedBulkFiles(): BulkFileItem[] {
    return this.bulkFiles.filter((f: BulkFileItem) => !f.isMatched);
  }

  get unmatchedCount(): number {
    if (this.paperPages.length > 0) {
      return this.paperPages.filter((p) => !p.isMatched && !p.isScanning).length;
    }
    return this.bulkFiles.filter((f: BulkFileItem) => !f.isMatched && !f.isScanning).length;
  }

  get matchedCount(): number {
    if (this.paperPages.length > 0) {
      const uids = new Set<string>();
      for (const p of this.paperPages) {
        if (p.isMatched && p.assignedUserId) {
          uids.add(String(p.assignedUserId));
        }
      }
      return uids.size;
    }
    return this.bulkFiles.filter((f: BulkFileItem) => f.isMatched).length;
  }

  get bulkMissingPagesCount(): number {
    return this.bulkFiles.filter((f: BulkFileItem) => f.isPageWarning).length;
  }

  get bulkEvaluatedCount(): number {
    return this.bulkFiles.filter((f: BulkFileItem) => f.aiStatus === 'Completed' || f.aiStatus === 'AI Evaluated').length;
  }

  // Image Preview Modal
  previewModalImage: { url: string; title: string } | null = null;
  imageZoom: number = 1;
  isImageHandMode: boolean = true;
  isDraggingPreviewImage: boolean = false;
  imagePanX: number = 0;
  imagePanY: number = 0;
  private imageDragStartX: number = 0;
  private imageDragStartY: number = 0;
  private imageDragOriginX: number = 0;
  private imageDragOriginY: number = 0;

  openImageModal(url: string | null | undefined, title?: string) {
    if (!url) return;
    const resolved = this.resolveMediaUrl(url);
    if (!resolved) return;
    this.imageZoom = 1;
    this.imagePanX = 0;
    this.imagePanY = 0;
    this.isImageHandMode = true;
    this.isDraggingPreviewImage = false;
    this.previewModalImage = {
      url: resolved,
      title: title || 'Image Preview'
    };
  }

  closeImageModal() {
    this.previewModalImage = null;
    this.imageZoom = 1;
    this.imagePanX = 0;
    this.imagePanY = 0;
    this.isDraggingPreviewImage = false;
  }

  toggleImageHandMode(): void {
    this.isImageHandMode = !this.isImageHandMode;
    this.isDraggingPreviewImage = false;
  }

  startImageDrag(event: MouseEvent): void {
    if (!this.isImageHandMode || event.button !== 0) return;
    event.preventDefault();
    this.isDraggingPreviewImage = true;
    this.imageDragStartX = event.clientX;
    this.imageDragStartY = event.clientY;
    this.imageDragOriginX = this.imagePanX;
    this.imageDragOriginY = this.imagePanY;
  }

  onImageDrag(event: MouseEvent): void {
    if (!this.isDraggingPreviewImage) return;
    event.preventDefault();
    this.imagePanX = this.imageDragOriginX + (event.clientX - this.imageDragStartX);
    this.imagePanY = this.imageDragOriginY + (event.clientY - this.imageDragStartY);
  }

  stopImageDrag(): void {
    this.isDraggingPreviewImage = false;
  }

  openImageInNewTab(event: Event): void {
    event.preventDefault();
    const url = this.previewModalImage?.url;
    if (!url) return;

    if (url.startsWith('data:')) {
      try {
        const parts = url.split(',');
        const mimeMatch = parts[0].match(/:(.*?);/);
        const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
        const byteStr = atob(parts[1] || '');
        const bytes = new Uint8Array(byteStr.length);
        for (let i = 0; i < byteStr.length; i++) {
          bytes[i] = byteStr.charCodeAt(i);
        }
        const blob = new Blob([bytes], { type: mime });
        const blobUrl = URL.createObjectURL(blob);
        window.open(blobUrl, '_blank', 'noopener,noreferrer');
        setTimeout(() => {
          try { URL.revokeObjectURL(blobUrl); } catch { }
        }, 60000);
        return;
      } catch { }
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  modalZoomIn() {
    if (this.imageZoom < 3) {
      this.imageZoom = Math.min(3, +(this.imageZoom + 0.25).toFixed(2));
    }
  }

  modalZoomOut() {
    if (this.imageZoom > 0.5) {
      this.imageZoom = Math.max(0.5, +(this.imageZoom - 0.25).toFixed(2));
    }
  }

  modalResetZoom() {
    this.imageZoom = 1;
    this.imagePanX = 0;
    this.imagePanY = 0;
  }

  @HostListener('document:keydown.escape')
  onEscapeKey() {
    if (this.previewAnswerSheet) {
      this.closeAnswerSheetPreview();
      return;
    }
    if (this.previewModalImage) {
      this.closeImageModal();
      return;
    }
  }

  // ── Answer Sheet Modal Preview State & Handlers ──
  @ViewChild('modalPdfCanvas') modalPdfCanvasRef?: ElementRef<HTMLCanvasElement>;
  previewAnswerSheet: {
    fileName: string;
    studentName?: string;
    isMatched?: boolean;
    isScanning?: boolean;
    isPdf: boolean;
    objectUrl: string;
    safeUrl?: SafeResourceUrl;
    file?: File;
    segmentStartPage?: number;
    segmentEndPage?: number;
    pageNumbers?: number[];
  } | null = null;
  previewZoom: number = 1;
  previewPdfDoc: any = null;
  previewPdfCurrentPage: number = 1;
  previewPdfTotalPages: number = 1;
  isPreviewPdfLoading: boolean = false;
  previewError: boolean = false;
  private previewPdfRenderTask: any = null;

  // ── Drag & Pan (Hand Tool) for Modal Preview ──
  isPanningModal: boolean = false;
  private modalStartX: number = 0;
  private modalStartY: number = 0;
  private modalScrollLeft: number = 0;
  private modalScrollTop: number = 0;

  startModalPan(event: MouseEvent, container: HTMLElement): void {
    if (event.button !== 0 || !container) return;
    this.isPanningModal = true;
    this.modalStartX = event.pageX - container.offsetLeft;
    this.modalStartY = event.pageY - container.offsetTop;
    this.modalScrollLeft = container.scrollLeft;
    this.modalScrollTop = container.scrollTop;
  }

  onModalPan(event: MouseEvent, container: HTMLElement): void {
    if (!this.isPanningModal || !container) return;
    event.preventDefault();
    const x = event.pageX - container.offsetLeft;
    const y = event.pageY - container.offsetTop;
    const walkX = (x - this.modalStartX) * 1.5;
    const walkY = (y - this.modalStartY) * 1.5;
    container.scrollLeft = this.modalScrollLeft - walkX;
    container.scrollTop = this.modalScrollTop - walkY;
  }

  stopModalPan(): void {
    this.isPanningModal = false;
  }

  openAnswerSheetPreview(item: BulkFileItem | StudentEvaluation | null | undefined): void {
    if (!item) return;

    let file: File | undefined;
    let fileName: string = '';
    let studentName: string | undefined;
    let isMatched: boolean | undefined;
    let isScanning: boolean | undefined;
    let thumbnailUrl: string | undefined;
    let subPdfFile: string | undefined;
    let splitBatchId: string | undefined;
    let segmentData: MultiStudentSplitSegment | undefined;

    if ('file' in item && item.file) {
      file = item.file;
      fileName = item.fileName || file.name;
      studentName = item.studentName;
      isMatched = item.isMatched;
      isScanning = item.isScanning;
      thumbnailUrl = (item as BulkFileItem).thumbnailUrl;
      subPdfFile = (item as BulkFileItem).subPdfFile;
      splitBatchId = (item as BulkFileItem).splitBatchId;
      segmentData = (item as BulkFileItem).segmentData;
    } else if ('rawFile' in item && item.rawFile) {
      file = item.rawFile;
      fileName = item.matchedFile || file.name;
      studentName = item.name;
      isMatched = item.isMatched;
      thumbnailUrl = (item as StudentEvaluation).thumbnailUrl;
      subPdfFile = (item as StudentEvaluation).subPdfFile;
      splitBatchId = (item as StudentEvaluation).splitBatchId;
      segmentData = (item as StudentEvaluation).splitSegment;
    } else if ('matchedFile' in item && item.matchedFile) {
      const foundBulk = this.bulkFiles.find((b) => b.fileName === item.matchedFile);
      if (foundBulk) {
        file = foundBulk.file;
        fileName = foundBulk.fileName;
        studentName = item.name || foundBulk.studentName;
        isMatched = true;
        thumbnailUrl = foundBulk.thumbnailUrl || (item as StudentEvaluation).thumbnailUrl;
        subPdfFile = foundBulk.subPdfFile || (item as StudentEvaluation).subPdfFile;
        splitBatchId = foundBulk.splitBatchId || (item as StudentEvaluation).splitBatchId;
        segmentData = foundBulk.segmentData || (item as StudentEvaluation).splitSegment;
      }
    }

    // Toggle close if already open for this file
    if (this.previewAnswerSheet && this.previewAnswerSheet.fileName === fileName) {
      this.closeAnswerSheetPreview();
      return;
    }

    this.closeAnswerSheetPreview();

    // Determine segment page boundaries and exact page numbers if applicable
    let segmentStartPage: number | undefined;
    let segmentEndPage: number | undefined;
    let pageNumbers: number[] | undefined;

    if (segmentData && Array.isArray(segmentData.page_numbers) && segmentData.page_numbers.length > 0) {
      pageNumbers = segmentData.page_numbers.map((n) => Number(n)).filter((n) => !isNaN(n));
      segmentStartPage = pageNumbers[0];
      segmentEndPage = pageNumbers[pageNumbers.length - 1];
    } else if (segmentData && segmentData.start_page && segmentData.end_page) {
      segmentStartPage = Number(segmentData.start_page);
      segmentEndPage = Number(segmentData.end_page);
      if (segmentStartPage === segmentEndPage) {
        pageNumbers = [segmentStartPage];
      }
    } else if (fileName.includes('(Page')) {
      const matchRange = fileName.match(/\(Pages?\s+([0-9,\s\-–]+)\)/i);
      if (matchRange) {
        const rawPart = matchRange[1].trim();
        const parts = rawPart.split(',');
        const parsedNums: number[] = [];
        for (const p of parts) {
          const sub = p.trim();
          const dashMatch = sub.match(/(\d+)\s*[–\-]\s*(\d+)/);
          if (dashMatch) {
            const start = parseInt(dashMatch[1], 10);
            const end = parseInt(dashMatch[2], 10);
            for (let i = start; i <= end; i++) parsedNums.push(i);
          } else if (!isNaN(Number(sub)) && sub !== '') {
            parsedNums.push(Number(sub));
          }
        }
        if (parsedNums.length > 0) {
          pageNumbers = parsedNums;
          segmentStartPage = parsedNums[0];
          segmentEndPage = parsedNums[parsedNums.length - 1];
        }
      }
    }

    const isPdf =
      (file && (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf'))) ||
      fileName.toLowerCase().endsWith('.pdf') ||
      !!(subPdfFile && subPdfFile.toLowerCase().endsWith('.pdf'));

    if (isPdf) {
      this.previewZoom = 1;
      this.previewError = false;
      this.previewPdfDoc = null;
      this.previewPdfCurrentPage = 1;
      this.previewPdfTotalPages = 1;
      this.isPreviewPdfLoading = true;

      if (file) {
        const objectUrl = URL.createObjectURL(file);
        const safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(objectUrl);
        this.previewAnswerSheet = {
          fileName,
          studentName,
          isMatched,
          isScanning,
          isPdf: true,
          objectUrl,
          safeUrl,
          file,
          segmentStartPage,
          segmentEndPage,
          pageNumbers
        };
        this.loadModalPdf(file, objectUrl, segmentStartPage, segmentEndPage, pageNumbers);
      } else if (subPdfFile && splitBatchId) {
        const gcsPath =
          segmentData?.gcs_path ||
          `split_batches/${this.selectedExamId}/${splitBatchId}/${subPdfFile}`;
        const subPdfUrl = `${API_BASE}/get-media-content?gcs_path=${encodeURIComponent(gcsPath)}`;
        const safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(subPdfUrl);
        this.previewAnswerSheet = {
          fileName,
          studentName,
          isMatched,
          isScanning,
          isPdf: true,
          objectUrl: subPdfUrl,
          safeUrl,
          segmentStartPage: 1,
          segmentEndPage: segmentData?.total_pages || (pageNumbers ? pageNumbers.length : 1),
          pageNumbers: undefined
        };
        this.loadModalPdf(subPdfUrl, subPdfUrl);
      } else if (thumbnailUrl) {
        // Fallback to static thumbnail if no PDF data is present
        const previewImgUrl =
          thumbnailUrl.startsWith('data:') || thumbnailUrl.startsWith('http') || thumbnailUrl.startsWith('blob:')
            ? thumbnailUrl
            : `${API_BASE}${thumbnailUrl}`;
        const safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(previewImgUrl);
        this.previewAnswerSheet = {
          fileName,
          studentName,
          isMatched,
          isScanning,
          isPdf: false,
          objectUrl: previewImgUrl,
          safeUrl
        };
        this.isPreviewPdfLoading = false;
      } else {
        notify('No preview file available.', 'info');
        this.isPreviewPdfLoading = false;
        return;
      }
    } else {
      // Image File Preview
      if (!file && !thumbnailUrl) {
        notify('No local image available to preview.', 'info');
        return;
      }
      const rawUrl = file ? URL.createObjectURL(file) : (thumbnailUrl || '');
      const previewImgUrl =
        rawUrl.startsWith('data:') || rawUrl.startsWith('http') || rawUrl.startsWith('blob:')
          ? rawUrl
          : `${API_BASE}${rawUrl}`;
      const safeUrl = this.sanitizer.bypassSecurityTrustResourceUrl(previewImgUrl);

      this.previewZoom = 1;
      this.previewError = false;
      this.previewPdfDoc = null;
      this.previewPdfCurrentPage = 1;
      this.previewPdfTotalPages = 1;
      this.isPreviewPdfLoading = false;

      this.previewAnswerSheet = {
        fileName,
        studentName,
        isMatched,
        isScanning,
        isPdf: false,
        objectUrl: previewImgUrl,
        safeUrl,
        file
      };
    }

    setTimeout(() => {
      document.getElementById('answer-sheet-preview-panel')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 60);
  }

  async loadModalPdf(
    fileOrUrl: File | string,
    objectUrl: string,
    segmentStartPage?: number,
    segmentEndPage?: number,
    pageNumbers?: number[]
  ): Promise<void> {
    this.isPreviewPdfLoading = true;
    this.previewError = false;
    try {
      this.cdr.detectChanges();
      let loadingTask: any;
      if (typeof fileOrUrl === 'string') {
        loadingTask = pdfjsLib.getDocument({
          url: fileOrUrl,
          cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/cmaps/',
          cMapPacked: true,
        });
      } else {
        const arrayBuffer = await fileOrUrl.arrayBuffer();
        loadingTask = pdfjsLib.getDocument({
          data: arrayBuffer,
          cMapUrl: 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/cmaps/',
          cMapPacked: true,
        });
      }

      this.previewPdfDoc = await loadingTask.promise;
      const docTotal = this.previewPdfDoc.numPages || 1;

      if (pageNumbers && pageNumbers.length > 0) {
        this.previewPdfTotalPages = pageNumbers.length;
      } else if (segmentStartPage && segmentEndPage) {
        const boundedStart = Math.max(1, Math.min(segmentStartPage, docTotal));
        const boundedEnd = Math.max(boundedStart, Math.min(segmentEndPage, docTotal));
        this.previewPdfTotalPages = boundedEnd - boundedStart + 1;
      } else {
        this.previewPdfTotalPages = docTotal;
      }
      this.previewPdfCurrentPage = 1;

      await this.renderModalPdfPage(1);
    } catch (err: any) {
      console.error('Failed to load PDF in preview modal:', err);
      this.previewError = true;
      this.isPreviewPdfLoading = false;
      this.cdr.detectChanges();
    }
  }

  async renderModalPdfPage(pageNumber: number): Promise<void> {
    if (!this.previewPdfDoc) return;
    this.cdr.detectChanges();

    if (!this.modalPdfCanvasRef?.nativeElement) {
      await new Promise((resolve) => setTimeout(resolve, 60));
      this.cdr.detectChanges();
      if (!this.modalPdfCanvasRef?.nativeElement) {
        console.warn('Canvas ref not available for preview');
        return;
      }
    }

    const canvas = this.modalPdfCanvasRef.nativeElement;
    const context = canvas.getContext('2d');
    if (!context) return;

    if (this.previewPdfRenderTask) {
      try {
        this.previewPdfRenderTask.cancel();
      } catch { }
      this.previewPdfRenderTask = null;
    }

    try {
      this.isPreviewPdfLoading = true;
      const safePageNum = Math.max(1, Math.min(pageNumber, this.previewPdfTotalPages));
      this.previewPdfCurrentPage = safePageNum;

      let docPageNum = safePageNum;
      if (this.previewAnswerSheet?.pageNumbers && this.previewAnswerSheet.pageNumbers.length > 0) {
        docPageNum = this.previewAnswerSheet.pageNumbers[safePageNum - 1] || safePageNum;
      } else if (this.previewAnswerSheet?.segmentStartPage) {
        docPageNum = this.previewAnswerSheet.segmentStartPage + safePageNum - 1;
      }

      const page = await this.previewPdfDoc.getPage(docPageNum);

      const dpr = window.devicePixelRatio || 1;
      const baseViewport = page.getViewport({ scale: 1.5 });

      canvas.width = Math.floor(baseViewport.width * dpr);
      canvas.height = Math.floor(baseViewport.height * dpr);
      canvas.style.width = `${Math.floor(baseViewport.width)}px`;
      canvas.style.height = `${Math.floor(baseViewport.height)}px`;

      const renderContext = {
        canvasContext: context,
        viewport: page.getViewport({ scale: 1.5 * dpr }),
      };

      this.previewPdfRenderTask = page.render(renderContext);
      await this.previewPdfRenderTask.promise;
      this.previewPdfRenderTask = null;
      this.isPreviewPdfLoading = false;
      this.cdr.detectChanges();
    } catch (err: any) {
      if (err?.name !== 'RenderingCancelledException') {
        console.error('Error rendering modal PDF page:', err);
        this.previewError = true;
      }
      this.isPreviewPdfLoading = false;
      this.cdr.detectChanges();
    }
  }

  prevModalPdfPage(): void {
    if (this.previewPdfCurrentPage > 1 && !this.isPreviewPdfLoading) {
      this.renderModalPdfPage(this.previewPdfCurrentPage - 1);
    }
  }

  nextModalPdfPage(): void {
    if (this.previewPdfCurrentPage < this.previewPdfTotalPages && !this.isPreviewPdfLoading) {
      this.renderModalPdfPage(this.previewPdfCurrentPage + 1);
    }
  }

  previewModalZoomIn(): void {
    if (this.previewZoom < 3) {
      this.previewZoom = Math.min(3, +(this.previewZoom + 0.25).toFixed(2));
    }
  }

  previewModalZoomOut(): void {
    if (this.previewZoom > 0.5) {
      this.previewZoom = Math.max(0.5, +(this.previewZoom - 0.25).toFixed(2));
    }
  }

  previewModalResetZoom(): void {
    this.previewZoom = 1;
  }

  downloadPreviewAnswerSheet(): void {
    if (!this.previewAnswerSheet) return;
    const a = document.createElement('a');
    a.href = this.previewAnswerSheet.objectUrl;
    a.download = this.previewAnswerSheet.fileName || 'answer_sheet';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  closeAnswerSheetPreview(): void {
    if (this.previewPdfRenderTask) {
      try {
        this.previewPdfRenderTask.cancel();
      } catch { }
      this.previewPdfRenderTask = null;
    }
    if (this.previewPdfDoc) {
      try {
        this.previewPdfDoc.destroy();
      } catch { }
      this.previewPdfDoc = null;
    }
    if (this.previewAnswerSheet?.objectUrl && this.previewAnswerSheet.objectUrl.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(this.previewAnswerSheet.objectUrl);
      } catch { }
    }
    this.previewAnswerSheet = null;
    this.previewPdfDoc = null;
    this.previewZoom = 1;
    this.previewError = false;
    this.isPreviewPdfLoading = false;
    this.isPanningModal = false;
  }
}


