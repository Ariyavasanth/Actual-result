import { Component, HostBinding, TemplateRef, ViewContainerRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  FormControl,
} from '@angular/forms';
import { Observable, of, firstValueFrom, Subject } from 'rxjs';
import { startWith, map, takeUntil } from 'rxjs/operators';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatStepperModule, MatStepper } from '@angular/material/stepper';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { OnInit, OnDestroy, AfterViewInit, ElementRef, ViewChild, HostListener, ChangeDetectorRef } from '@angular/core';
import { AuthService } from 'src/app/home/service/auth.service';
import { API_BASE } from 'src/app/shared/api.config';
import { notify } from 'src/app/shared/global-notify';
import { PageMetaService } from 'src/app/shared/services/page-meta.service';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { OverlayModule } from '@angular/cdk/overlay';
import { PortalModule } from '@angular/cdk/portal';
import { DragDropModule, CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { TextFieldModule } from '@angular/cdk/text-field';
import { LoaderService } from 'src/app/shared/services/loader.service';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import {
  DateRangePickerDialogComponent,
  DateRangeDialogResult,
} from 'src/app/shared/components/date-range-picker-dialog/date-range-picker-dialog.component';
import {
  getInstituteTerminology,
  InstituteTerminology,
} from 'src/app/shared/services/institute-terminology.service';
import { AiCreditAlertService } from 'src/app/shared/services/ai-credit-alert.service';

export interface MarkingSchemeStep {
  criterion: string;
  marks: string;
}

export interface MarkingScheme {
  total_marks?: number;
  note?: string;
  steps: MarkingSchemeStep[];
}

export interface SubQuestionItem {
  question: string;
  options: string[];
  answer?: string;
  marks?: number;
}

export interface PaperQuestion {
  id: string;
  question: string;
  type: string;
  marks: number;
  category_id?: string;
  category_name?: string;
  options?: any[];
  sub_questions?: SubQuestionItem[];
  raw?: any;
  answer?: any;
  marking_scheme?: MarkingScheme | null;
  image_url?: string;
  media?: any[];
}

export interface PaperSection {
  section_id?: string;
  name: string;
  sub_heading?: string;
  instructions?: string;
  question_type: 'objective' | 'descriptive';
  order_number: number;
  questions: PaperQuestion[];
  targetCount?: number | null;
  maxQuestionsToAnswer?: number | null;
  marksPerQ?: number | null;
  _collapsed?: boolean;
}

export interface PaperPageItem {
  type: 'section-header' | 'question';
  sectionIndex: number;
  sectionName?: string;
  sectionSubHeading?: string;
  sectionCalculation?: string;
  questionIndex?: number;
  globalQuestionIndex?: number;
  question?: PaperQuestion;
  questionTextOverride?: string;
  answerTextOverride?: string;
  hideQuestionHeader?: boolean;
  hideQuestionMedia?: boolean;
  hideOptions?: boolean;
  hideAnswer?: boolean;
  hideMarkingScheme?: boolean;
  isQuestionContinuation?: boolean;
  isAnswerContinuation?: boolean;
}

export interface PaperPage {
  pageNumber: number;
  totalPages: number;
  isFirstPage: boolean;
  items: PaperPageItem[];
}

import { MathRenderComponent } from 'src/app/shared/components/math-render/math-render.component';
import { MathService } from 'src/app/shared/services/math.service';
import {
  PaperReviewAccessFormComponent,
  PaperReviewSettings,
  createDefaultPaperReviewSettings,
  extractPaperReviewSettings,
  validatePaperReviewSettings,
  buildPaperReviewPayload,
} from './paper-review-access-dialog.component';

@Component({
  selector: 'app-create-question-paper',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatIconModule,
    MatListModule,
    MatCheckboxModule,
    MatDatepickerModule,
    MatTooltipModule,
    MatDialogModule,
    RouterModule,
    MatStepperModule,
    OverlayModule,
    PortalModule,
    DragDropModule,
    TextFieldModule,
    MathRenderComponent,
    PaperReviewAccessFormComponent,
  ],
  templateUrl: './create-question-paper.component.html',
  styleUrls: ['./create-question-paper.component.scss'],
})
export class CreateQuestionPaperComponent implements OnInit, AfterViewInit, OnDestroy {
  title = '';
  description = '';
  institute = '';
  durationMinutes: number | null = null;
  passMark: number | null = 35;
  startDateTime = '';
  numberOfAttempts: number | null = 1;
  institutes: Array<{
    id: string;
    name: string;
    industry_type?: string;
    industry_sector?: string;
  }> = [];

  // ── Mode Handling ('create' vs 'publish') ──
  formMode: 'create' | 'publish' = 'create';
  availableQuestionPaperTemplates: any[] = [];
  selectedQuestionPaperTemplateId = '';
  loadingTemplates = false;
  loadingInstitutes = false;
  loadingDepartments = false;
  loadingTeams = false;
  loadingTemplateDetails = false;
  loadingScheduleDetails = false;
  private instituteLoadSeq = 0;
  private departmentLoadSeq = 0;
  private teamLoadSeq = 0;
  private subjectLoadSeq = 0;
  private templateDetailLoadSeq = 0;
  private templateDropdownLoadSeq = 0;
  publishedScheduleName = '';
  scheduleNameManuallyEdited = false;

  get isPublishDataLoading(): boolean {
    if (this.formMode !== 'publish') return false;
    return (
      this.loadingTemplateDetails ||
      this.loadingScheduleDetails ||
      this.loadingInstitutes ||
      this.loadingDepartments ||
      this.loadingTeams ||
      this.loadingSubjects ||
      (!!this.selectedQuestionPaperTemplateId && this.loadingTemplates)
    );
  }

  formatSchedulerDateTime(date: Date = new Date()): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  onScheduleNameInput(): void {
    this.scheduleNameManuallyEdited = true;
  }

  // ── Subject Management ──
  subject_id = '';
  subject_name = '';
  subjects: Array<{ id: string; name: string }> = [];
  loadingSubjects = false;
  subjectFilterSearch = '';

  // ── Section Management ──
  sections: PaperSection[] = [];

  // ── Add Section Modal State ──
  showAddSectionModal = false;
  editingSectionIndex = -1;
  newSectionName = '';
  newSectionSubHeading = '';
  newSectionType: 'objective' | 'descriptive' = 'objective';
  newSectionTargetCount: number | null = null;
  newSectionMaxQuestionsToAnswer: number | null = null;
  newSectionMarksPerQ: number | null = null;

  // ── Upload Existing Question Paper Modal State ──
  showUploadPaperModal = false;
  uploadPaperFile: File | null = null;
  uploadPaperFileName = '';
  uploadPaperFileSize = '';
  uploadPaperDragging = false;
  uploadPaperLoading = false;
  uploadPaperCancelled = false;
  currentExtractionId = '';
  qaSessionKey = `qa_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  private cancelUploadPaper$ = new Subject<void>();
  uploadPaperProgressStep = '';
  uploadPaperError = '';
  uploadPaperTotalQuestions = 0;
  uploadPaperCompletedQuestions = 0;
  uploadPaperTotalBatches = 0;
  uploadPaperCurrentBatch = 0;
  uploadPaperPercent = 0;
  uploadPaperTokensUsed = 0;
  uploadPaperSectionProgress: Array<{
    name: string;
    total: number;
    completed: number;
    status: 'pending' | 'in_progress' | 'done';
  }> = [];

  // ── Answer Key Modal State ──
  showAnswerKeyModal = false;
  answerKeyModalStep: 'choose' | 'upload' | 'generate' | 'review' = 'choose';
  reviewAnswersList: any[] = [];
  uploadAnswerKeyFile: File | null = null;
  uploadAnswerKeyFileName = '';
  uploadAnswerKeyFileSize = '';
  uploadAnswerKeyDragging = false;
  uploadAnswerKeyLoading = false;
  uploadAnswerKeyProgressStep = '';
  uploadAnswerKeyError = '';
  generateAnswersLoading = false;
  generateAnswersProgressStep = '';
  generateAnswersError = '';
  generateAnswersTotalQuestions = 0;
  generateAnswersCompletedQuestions = 0;
  generateAnswersTotalBatches = 0;
  generateAnswersCurrentBatch = 0;
  generateAnswersPercent = 0;
  generateAnswersSectionProgress: Array<{
    name: string;
    total: number;
    completed: number;
    status: 'pending' | 'in_progress' | 'done';
  }> = [];
  hasUploadedOrGeneratedAnswerKey = false;
  generateAnsTopic = '';
  generateAnsIndustry = '';
  generateAnsTargetUsers = '';
  generateAnsUserRole = '';
  generateAnsComplexity = '';
  generateAnsAdditionalContext = '';
  generateAnsSourceMode: 'file' | 'text' = 'file';
  generateAnsSourceText = '';
  generateAnsSourceFiles: File[] = [];
  generateAnsSourceDragging = false;
  generateAnsComplexityLevels = [
    { value: 'easy', label: 'Easy' },
    { value: 'medium', label: 'Medium' },
    { value: 'hard', label: 'Hard' },
  ];

  private questionHasAnswer(q: any): boolean {
    const ans = typeof q?.answer === 'string' ? q.answer.trim() : '';
    if (ans.length > 0 && ans.toLowerCase() !== 'refer to model answer rubric') {
      return true;
    }
    if (Array.isArray(q?.options)) {
      return q.options.some((o: any) =>
        o.is_correct === true || o.is_correct === 1 || o.is_correct === '1' || o.isCorrect === true || o.isCorrect === 1
      );
    }
    return false;
  }

  get hasAnswerKey(): boolean {
    if (this.hasUploadedOrGeneratedAnswerKey) {
      return true;
    }
    // Check if any question has a real answer or marked correct option
    if (!this.sections || !this.sections.length) return false;
    for (const sec of this.sections) {
      for (const q of (sec.questions || [])) {
        if (this.questionHasAnswer(q)) {
          return true;
        }
      }
    }
    return false;
  }

  get allQuestionsHaveAnswers(): boolean {
    if (!this.sections || !this.sections.length || this.totalPaperQuestionsCount === 0) {
      return false;
    }
    for (const sec of this.sections) {
      for (const q of (sec.questions || [])) {
        if (!this.questionHasAnswer(q)) {
          return false;
        }
      }
    }
    return true;
  }

  // ── Add Questions Modal State ──
  showAddQuestionModal = false;
  activeModalSectionIndex = -1;
  modalQuestionBanks: Array<{
    id: string;
    name: string;
    type?: string;
    subject?: string;
    marks_per_question?: number | null;
  }> = [];
  modalSelectedBankId = '';
  modalQuestions: Array<PaperQuestion & { alreadyInOtherSection?: boolean; selected?: boolean }> =
    [];
  modalSearchTerm = '';
  modalLoadingQuestions = false;
  modalLoadingBanks = false;
  modalQuestionBankFilterSearch = '';

  get filteredModalQuestionBanks(): Array<{
    id: string;
    name: string;
    type?: string;
    subject?: string;
    marks_per_question?: number | null;
  }> {
    const term = (this.modalQuestionBankFilterSearch || '').trim().toLowerCase();
    if (!term) return this.modalQuestionBanks;
    return (this.modalQuestionBanks || []).filter((b) =>
      (b.name || '').toLowerCase().includes(term)
    );
  }

  onModalQuestionBankOpenedChange(opened: boolean) {
    if (opened) {
      setTimeout(() => {
        try {
          const input = document.querySelector(
            '.cdk-overlay-pane .select-search-input'
          ) as HTMLInputElement | null;
          input?.focus();
        } catch (e) {}
      });
    } else {
      this.modalQuestionBankFilterSearch = '';
    }
  }

  // ── New UI properties ──
  totalMarksOverride: number | null = null;
  durationLabel = '';

  // ── Filter Paper Overlay State ──
  @ViewChild('filterPaperBtn', { read: ElementRef }) filterPaperBtn?: ElementRef;
  @ViewChild('filterPaperOverlayTpl') filterPaperOverlayTpl?: TemplateRef<any>;
  private filterPaperOverlayRef: OverlayRef | null = null;
  filterPaperOpen = false;

  selectedQuestionPaperTitle = '';
  selectedInstituteName = '';

  filterPaperCountry = '';
  filterPaperCity = '';
  filterPaperIndustry = '';
  filterPaperSector = '';
  filterPaperInstituteId = '';
  tempSelectedPaperId = '';
  filterPaperSearchQuery = '';
  filterPaperDept = '';
  filterPaperTeam = '';
  filterPaperSubj = '';
  filterPaperCreatedDate = '';
  filterPaperCreatedDateStart: Date | null = null;
  filterPaperCreatedDateEnd: Date | null = null;
  filterPaperCreatedByMe = false;
  editingScheduleId: string | null = null;
  initialSelectedPaperUsers: string[] = [];
  initialScheduleDepartments: string[] = [];
  initialScheduleTeams: string[] = [];
  initialExamDate: string = '';
  initialPublishedScheduleName: string = '';
  initialDurationMinutes: number | null = null;
  paperReviewSettings: PaperReviewSettings = createDefaultPaperReviewSettings();
  initialPaperReviewSignature: string = JSON.stringify(buildPaperReviewPayload(createDefaultPaperReviewSettings()));

  formatDurationLabel(mins: number | null | undefined): string {
    const value = Number(mins);
    if (!value || isNaN(value) || value <= 0) return '';
    if (value >= 60) {
      const hrs = Math.floor(value / 60);
      const rem = value % 60;
      return `${hrs} Hour${hrs > 1 ? 's' : ''}${rem ? ' ' + rem + ' Mins' : ''}`;
    }
    return `${value} Mins`;
  }

  onDurationMinutesChange(val: any): void {
    const mins = val === '' || val === null || val === undefined ? null : Number(val);
    this.durationMinutes = mins !== null && !isNaN(mins) ? mins : null;
    this.durationLabel = this.formatDurationLabel(this.durationMinutes);
    this.markDirty();
  }

  get hasScheduleDetailsChanged(): boolean {
    if (!this.editingScheduleId) {
      return true;
    }
    const usersChanged = this.hasAssignedUsersChanged;
    const dateChanged = (this.examDate || '').trim() !== (this.initialExamDate || '').trim();
    const nameChanged = (this.publishedScheduleName || '').trim() !== (this.initialPublishedScheduleName || '').trim();
    const durationChanged = Number(this.durationMinutes || 0) !== Number(this.initialDurationMinutes || 0);
    const reviewChanged = JSON.stringify(buildPaperReviewPayload(this.paperReviewSettings)) !== this.initialPaperReviewSignature;
    const currentDepts = (this.selectedDepartments || []).filter((id) => id !== 'ALL').map(String).sort();
    const initialDepts = (this.initialScheduleDepartments || []).filter((id) => id !== 'ALL').map(String).sort();
    const deptsChanged = JSON.stringify(currentDepts) !== JSON.stringify(initialDepts);
    const currentTeams = (this.selectedTeams || []).filter((id) => id !== 'ALL').map(String).sort();
    const initialTeams = (this.initialScheduleTeams || []).filter((id) => id !== 'ALL').map(String).sort();
    const teamsChanged = JSON.stringify(currentTeams) !== JSON.stringify(initialTeams);
    return usersChanged || dateChanged || nameChanged || durationChanged || reviewChanged || deptsChanged || teamsChanged;
  }

  get hasAssignedUsersChanged(): boolean {
    if (!this.editingScheduleId) {
      return true;
    }
    if (this.selectedPaperUsers.length !== this.initialSelectedPaperUsers.length) {
      return true;
    }
    const currentSorted = [...this.selectedPaperUsers].sort();
    for (let i = 0; i < currentSorted.length; i++) {
      if (currentSorted[i] !== this.initialSelectedPaperUsers[i]) {
        return true;
      }
    }
    return false;
  }

  appliedPaperFilterChips: Array<{ key: string; label: string }> = [];
  filterPaperIndustryTypes: string[] = ['Education', 'Higher Education', 'Corporate', 'Government'];

  // User assignment mirrors the Select Users experience from Schedule Test.
  @ViewChild('userFiltersBtn', { read: ElementRef }) userFiltersBtn?: ElementRef;
  @ViewChild('filtersPanelUserAnchor') filtersPanelUserAnchorTpl?: TemplateRef<any>;
  private userFiltersOverlayRef: OverlayRef | null = null;
  userFilterOpen = false;

  userFilters: {
    joined_after: Date | null;
    joined_before: Date | null;
  } = {
    joined_after: null,
    joined_before: null,
  };

  selectedUserCountries: string[] = [];
  selectedUserCities: string[] = [];
  selectedUserDepartments: string[] = [];
  selectedUserTeams: string[] = [];
  selectedUserCampuses: string[] = [];

  userCountrySearch = '';
  userCitySearch = '';
  userDepartmentSearch = '';
  userTeamSearch = '';
  userCampusSearch = '';

  userCampuses: Array<{
    id: string;
    name: string;
    country_id?: string;
    country_name?: string;
    city_id?: string;
    city_name?: string;
  }> = [];

  superAdminUserCountries: Array<{ code: string; name: string }> = [];
  superAdminUserCities: Array<{
    code: string;
    name: string;
    countryCode: string;
    campusId?: string;
  }> = [];

  paperUsers: Array<{
    id: string;
    name: string;
    email?: string;
    department?: string;
    team?: string;
    campus?: string;
    departmentId?: string;
    teamId?: string;
  }> = [];
  selectedPaperUsers: string[] = [];
  assignmentUserSearch = '';
  loadingPaperUsers = false;
  paperUsersLoadError = '';
  assignableUserCount: number | null = null;
  userFiltersApplied = false;
  private userLoadSeq = 0;

  get examDate(): string {
    if (!this.startDateTime) return '';
    return this.startDateTime.includes('T') ? this.startDateTime.split('T')[0] : this.startDateTime;
  }
  set examDate(val: string) {
    this.startDateTime = val ? (val.includes('T') ? val : `${val}T09:00:00`) : '';
  }

  get formattedExamDate(): string {
    if (!this.examDate) return '';
    const raw = this.examDate.trim();
    if (raw.includes('-')) {
      const parts = raw.split('-');
      if (parts.length === 3) {
        if (parts[0].length === 4) {
          // YYYY-MM-DD -> DD-MM-YYYY
          return `${parts[2]}-${parts[1]}-${parts[0]}`;
        }
        return raw;
      }
    }
    const d = new Date(raw);
    if (!isNaN(d.getTime())) {
      const dd = String(d.getDate()).padStart(2, '0');
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const yyyy = d.getFullYear();
      return `${dd}-${mm}-${yyyy}`;
    }
    return raw;
  }

  // ── Preview overlays ──
  showPreviewPaper = false;
  showPreviewGuide = false;
  paginatedPaperPages: PaperPage[] = [];
  paginatedGuidePages: PaperPage[] = [];

  // ── Post-Save Action Popup ──
  showPostSavePopup = false;
  savedExamId: string | null = null;
  postSaveTab: 'drafts' | 'published' = 'drafts';
  postSaveIsDraft = false;
  postSaveIsPublished = false;
  postSaveTitle = 'Question Paper Saved Successfully';
  postSaveSubtitle = 'Your question paper has been successfully saved. Please choose an action below:';

  // ── Unsaved changes tracking ──
  isDirty = false;
  isSavedOrSubmitted = false;
  showUnsavedChangesModal = false;
  pendingDeactivateResolve: ((value: boolean) => void) | null = null;

  // ── Uploaded Question Paper flag ──
  isUploadedPaper = false;

  // ── Edit Question modal state ──
  showEditQuestionModal = false;
  editingQuestionSecIdx = -1;
  editingQuestionIdx = -1;
  editQText = '';
  editQMarks = 1;
  editQType = 'descriptive';
  editQOptions: string[] = [];
  editQSubQuestions: SubQuestionItem[] = [];
  editQAnswer = '';
  editQMarkingScheme: MarkingScheme | null = null;
  editQImageUrl = '';
  editQUploadingImage = false;
  @ViewChild('cropCanvas') cropCanvasRef?: ElementRef<HTMLCanvasElement>;
  cropImageMode = false;
  cropApplying = false;
  cropZoom = 100;
  cropCursor = 'crosshair';
  private cropImageObj: HTMLImageElement | null = null;
  private cropBaseScale = 1;
  private cropScale = 1;
  private cropAction: 'none' | 'create' | 'move' | 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' = 'none';
  private cropStartX = 0;
  private cropStartY = 0;
  private cropDragStartRect = { x: 0, y: 0, w: 0, h: 0 };
  cropRect = { x: 0, y: 0, w: 0, h: 0 };

  get cropDimWidth(): number {
    return Math.max(0, Math.round(this.cropRect.w / Math.max(0.001, this.cropScale)));
  }

  get cropDimHeight(): number {
    return Math.max(0, Math.round(this.cropRect.h / Math.max(0.001, this.cropScale)));
  }

  get terminology(): InstituteTerminology {
    let ind = '';
    const instId = this.filterPaperInstituteId || this.institute;
    if (instId && this.institutes && this.institutes.length) {
      const inst = this.institutes.find((i: any) => String(i.id) === String(instId));
      if (inst && (inst.industry_type || (inst as any).industry)) {
        ind = inst.industry_type || (inst as any).industry;
      }
    }
    return getInstituteTerminology(ind);
  }
  departmentFilterSearch = '';
  teamFilterSearch = '';
  // categories UI model
  categories: Array<any> = [];
  // 1. Property to track search input
  instituteFilterSearch = '';
  selectedCategory = '';
  categoryCtrl = new FormControl('');
  filteredCategories$: Observable<any[]> = of([]);
  newCategory: {
    questions: number;
    randomize_questions?: boolean;
    question_type?: string;
    marks_per_question?: number | null;
  } = { questions: 0, randomize_questions: false, question_type: '', marks_per_question: null };
  model: {
    categories?: Array<{
      category_id?: string;
      name?: string;
      questions: number;
      question_ids?: any[];
      randomize_questions?: boolean;
      question_type?: string;
      marks_per_question?: number | null;
      total_marks?: number | null;
    }>;
  } = { categories: [] };
  readOnly = false;
  filterEnabled = false;
  @ViewChild('filterAnchor', { static: false }) filterAnchor?: ElementRef;
  @ViewChild('filtersBtn', { read: ElementRef }) filtersBtn!: ElementRef;
  @ViewChild('filtersPanel') filtersPanelTpl!: TemplateRef<any>;
  @ViewChild('stepper') stepper!: MatStepper;
  step1Submitted = false;

  private _docClickHandler: ((ev: any) => void) | null = null;
  private _randomBlockClickHandler: ((ev: any) => void) | null = null;
  // filter state for categories
  selectedDepartments: string[] = [];
  selectedTeams: string[] = [];
  questionBankFilterDepartments: string[] = [];
  questionBankFilterTeams: string[] = [];
  questionBankDepartmentSearch = '';
  questionBankTeamSearch = '';
  selectedQuestionTypes: string[] = [];
  filterCreationDateAfter: Date | null = null;
  filterCreationDate: Date | null = null;
  filterCreatedByMe: boolean = false;
  filterPublicAccess: boolean = false;
  appliedQuestionBankFilters: string[] = [];
  departments: Array<{ id: string; name: string }> = [];
  teams: Array<{
    id: string;
    name: string;
    department_id?: string | null;
    department_name?: string | null;
  }> = [];

  compareById(o1: any, o2: any): boolean {
    if (o1 === null || o1 === undefined || o2 === null || o2 === undefined) return o1 === o2;
    return String(o1) === String(o2);
  }

  // Single-select property & change handlers for Department / Class
  get selectedDepartment(): string {
    return Array.isArray(this.selectedDepartments) && this.selectedDepartments.length > 0
      ? this.selectedDepartments[0]
      : typeof this.selectedDepartments === 'string'
        ? this.selectedDepartments
        : '';
  }

  set selectedDepartment(val: string) {
    this.selectedDepartments = val ? [val] : [];
    this.onDepartmentChange(val);
  }

  onDepartmentChange(val: string): void {
    this.selectedDepartments = val ? [val] : [];
    const validTeamIds = (this.filteredTeams || []).map((t: any) => String(t.id));
    if (this.selectedTeam && !validTeamIds.includes(String(this.selectedTeam))) {
      this.selectedTeam = '';
    }
    if (Array.isArray(this.selectedTeams)) {
      this.selectedTeams = this.selectedTeams.filter((id: string) =>
        validTeamIds.includes(String(id))
      );
    }
  }

  // Single-select property & change handlers for Team / Section
  get selectedTeam(): string {
    return Array.isArray(this.selectedTeams) && this.selectedTeams.length > 0
      ? this.selectedTeams[0]
      : typeof this.selectedTeams === 'string'
        ? this.selectedTeams
        : '';
  }

  set selectedTeam(val: string) {
    this.selectedTeams = val ? [val] : [];
  }

  onTeamChange(val: string): void {
    this.selectedTeams = val ? [val] : [];
  }

  // Select All functionality for Departments
  isAllDepartmentsSelected(): boolean {
    return (
      this.departments.length > 0 &&
      this.selectedDepartments.filter((id) => id !== 'ALL').length === this.departments.length
    );
  }

  toggleSelectAllDepartments(event: any): void {
    const selected = (event?.value || []) as string[];
    const allIds = this.departments.map((d) => String(d.id));

    if (selected.includes('ALL')) {
      if (this.selectedDepartments.filter((id) => id !== 'ALL').length === allIds.length) {
        this.selectedDepartments = [];
      } else {
        this.selectedDepartments = ['ALL', ...allIds];
      }
    } else {
      if (this.selectedDepartments.includes('ALL')) {
        this.selectedDepartments = [];
      } else {
        this.selectedDepartments = selected.filter((id) => id !== 'ALL');
      }
    }
    const validTeamIds = (this.filteredTeams || []).map((t: any) => t.id);
    if (Array.isArray(this.selectedTeams)) {
      this.selectedTeams = this.selectedTeams.filter((id: string) => validTeamIds.includes(id));
    }
  }

  // Getter to filter teams list dynamically by search text and selected departments
  get filteredTeams(): Array<{
    id: string;
    name: string;
    department_id?: string | null;
    department_name?: string | null;
  }> {
    const term = (this.teamFilterSearch || '').trim().toLowerCase();
    let list = this.teams || [];

    // Filter by selected departments if any are selected
    const deptsArr: string[] = (
      Array.isArray(this.selectedDepartments)
        ? this.selectedDepartments
        : [this.selectedDepartments]
    )
      .filter(Boolean)
      .map((v: any) => String(v).toLowerCase().trim());

    if (deptsArr.length > 0 && !deptsArr.includes('ALL')) {
      const selectedDeptObjs = (this.departments || []).filter(
        (d) =>
          deptsArr.includes(String(d.id).toLowerCase().trim()) ||
          deptsArr.includes((d.name || '').toLowerCase().trim())
      );
      const deptIds = selectedDeptObjs.map((d) => String(d.id).toLowerCase().trim());
      const deptNames = selectedDeptObjs.map((d) => (d.name || '').toLowerCase().trim());
      deptsArr.forEach((val) => {
        if (typeof val === 'string' && val.trim()) {
          deptNames.push(val.toLowerCase().trim());
          deptIds.push(val.toLowerCase().trim());
        }
      });

      list = list.filter((t: any) => {
        if (Array.isArray(this.selectedTeams) && this.selectedTeams.includes(t.id)) return true;

        const teamDeptId = t.department_id ? String(t.department_id).toLowerCase().trim() : '';
        const teamDeptName = t.department_name
          ? (t.department_name || '').toLowerCase().trim()
          : '';

        if (teamDeptId && deptIds.includes(teamDeptId)) return true;
        if (teamDeptName && deptNames.includes(teamDeptName)) return true;

        return false;
      });
    }

    if (!term) return list;
    return list.filter((t) => (t.name || '').toLowerCase().includes(term));
  }

  // Focus search input when dropdown opens, and clear search input when closed
  onTeamOpenedChange(opened: boolean) {
    if (opened) {
      setTimeout(() => {
        try {
          const input = document.querySelector(
            '.cdk-overlay-pane .select-search-input'
          ) as HTMLInputElement | null;
          input?.focus();
        } catch (e) {}
      });
    } else {
      this.teamFilterSearch = '';
    }
  }

  // 2. Getter to filter department list dynamically by search text
  get filteredDepartments(): Array<{ id: string; name: string }> {
    const term = (this.departmentFilterSearch || '').trim().toLowerCase();
    if (!term) return this.departments;
    return this.departments.filter((d) => (d.name || '').toLowerCase().includes(term));
  }

  get filteredQuestionBankDepartments(): Array<{ id: string; name: string }> {
    const term = (this.questionBankDepartmentSearch || '').trim().toLowerCase();
    if (!term) return this.departments;
    return this.departments.filter((department) =>
      (department.name || '').toLowerCase().includes(term)
    );
  }

  get filteredQuestionBankTeams(): Array<{
    id: string;
    name: string;
    department_id?: string | null;
    department_name?: string | null;
  }> {
    const term = (this.questionBankTeamSearch || '').trim().toLowerCase();
    let list = this.teams || [];

    // Filter by selected departments in Question Bank Filter
    const deptsArr: string[] = (
      Array.isArray(this.questionBankFilterDepartments)
        ? this.questionBankFilterDepartments
        : [this.questionBankFilterDepartments]
    )
      .filter(Boolean)
      .map((v: any) => String(v));

    if (deptsArr.length > 0) {
      const selectedDeptObjs = (this.departments || []).filter(
        (d) => deptsArr.includes(String(d.id)) || deptsArr.includes(d.name)
      );
      const deptNames = selectedDeptObjs.map((d) => (d.name || '').toLowerCase().trim());
      deptsArr.forEach((val) => {
        if (typeof val === 'string' && val.trim()) deptNames.push(val.toLowerCase().trim());
      });

      list = list.filter((t: any) => {
        if (
          Array.isArray(this.questionBankFilterTeams) &&
          this.questionBankFilterTeams.includes(t.id)
        )
          return true;

        const teamDeptId = t.department_id ? String(t.department_id) : '';
        const teamDeptName = t.department_name
          ? (t.department_name || '').toLowerCase().trim()
          : '';

        if (teamDeptId && deptsArr.includes(teamDeptId)) return true;
        if (teamDeptName && deptNames.includes(teamDeptName)) return true;

        return false;
      });
    }

    if (!term) return list;
    return list.filter((team) => (team.name || '').toLowerCase().includes(term));
  }

  onQuestionBankDepartmentChange(): void {
    if (
      !this.questionBankFilterDepartments ||
      (Array.isArray(this.questionBankFilterDepartments) &&
        !this.questionBankFilterDepartments.length)
    ) {
      this.questionBankFilterTeams = [];
    } else {
      const validTeamIds = (this.filteredQuestionBankTeams || []).map((t: any) => t.id);
      if (Array.isArray(this.questionBankFilterTeams)) {
        this.questionBankFilterTeams = this.questionBankFilterTeams.filter((id: string) =>
          validTeamIds.includes(id)
        );
      }
    }
  }

  onQuestionBankDepartmentOpenedChange(opened: boolean): void {
    if (opened) {
      setTimeout(() => {
        try {
          const input = document.querySelector(
            '.cdk-overlay-pane .select-search-input'
          ) as HTMLInputElement | null;
          input?.focus();
        } catch (e) {}
      });
    } else {
      this.questionBankDepartmentSearch = '';
    }
  }

  onQuestionBankTeamOpenedChange(opened: boolean): void {
    if (opened) {
      setTimeout(() => {
        try {
          const input = document.querySelector(
            '.cdk-overlay-pane .select-search-input'
          ) as HTMLInputElement | null;
          input?.focus();
        } catch (e) {}
      });
    } else {
      this.questionBankTeamSearch = '';
    }
  }

  // --- Select All: Question Bank Department ---
  isAllQuestionBankDepartmentsSelected(): boolean {
    const ids = (this.filteredQuestionBankDepartments || []).map((d: any) => d.id).filter(Boolean);
    return (
      ids.length > 0 &&
      ids.every((id: any) => (this.questionBankFilterDepartments || []).includes(id))
    );
  }

  toggleSelectAllQuestionBankDepartments(): void {
    const ids = (this.filteredQuestionBankDepartments || []).map((d: any) => d.id).filter(Boolean);
    if (this.isAllQuestionBankDepartmentsSelected()) {
      this.questionBankFilterDepartments = [];
    } else {
      this.questionBankFilterDepartments = [...ids];
    }
  }

  // --- Select All: Question Bank Team ---
  isAllQuestionBankTeamsSelected(): boolean {
    const ids = (this.filteredQuestionBankTeams || []).map((t: any) => t.id).filter(Boolean);
    return (
      ids.length > 0 && ids.every((id: any) => (this.questionBankFilterTeams || []).includes(id))
    );
  }

  toggleSelectAllQuestionBankTeams(): void {
    const ids = (this.filteredQuestionBankTeams || []).map((t: any) => t.id).filter(Boolean);
    if (this.isAllQuestionBankTeamsSelected()) {
      this.questionBankFilterTeams = [];
    } else {
      this.questionBankFilterTeams = [...ids];
    }
  }
  // 3. Focus search input when dropdown opens, and clear search input when closed
  onDepartmentOpenedChange(opened: boolean) {
    if (opened) {
      setTimeout(() => {
        try {
          const input = document.querySelector(
            '.cdk-overlay-pane .select-search-input'
          ) as HTMLInputElement | null;
          input?.focus();
        } catch (e) {}
      });
    } else {
      this.departmentFilterSearch = '';
    }
  }

  private extractEntityIds(list: any, fallbackSingle: any, keys: string[]): string[] {
    if (Array.isArray(list) && list.length > 0) {
      return list
        .map((item: any) => {
          if (item && typeof item === 'object') {
            for (const k of keys) {
              if (item[k] !== undefined && item[k] !== null && String(item[k]).trim() !== '') {
                return String(item[k]);
              }
            }
            return '';
          }
          return item !== undefined && item !== null ? String(item) : '';
        })
        .filter((v: string) => !!v && v !== 'ALL');
    }
    if (fallbackSingle !== undefined && fallbackSingle !== null && String(fallbackSingle).trim() !== '') {
      const val = typeof fallbackSingle === 'object'
        ? keys.map((k) => fallbackSingle[k]).find((v) => v !== undefined && v !== null && String(v).trim() !== '')
        : fallbackSingle;
      return val ? [String(val)] : [];
    }
    return [];
  }

  private syncAllTeamsMarker(): void {
    const cleanSelected = (this.selectedTeams || []).filter((id) => id !== 'ALL').map(String);
    const visibleIds = (this.filteredTeams || []).map((t) => String(t.id));
    if (visibleIds.length > 0 && visibleIds.every((id) => cleanSelected.includes(id))) {
      this.selectedTeams = ['ALL', ...cleanSelected];
    } else {
      this.selectedTeams = cleanSelected;
    }
  }

  // Select All functionality for Teams
  isAllTeamsSelected(): boolean {
    return (
      this.teams.length > 0 &&
      this.selectedTeams.filter((id) => id !== 'ALL').length === this.teams.length
    );
  }

  toggleSelectAllTeams(event: any): void {
    const selected = (event?.value || []) as string[];
    const allIds = (this.filteredTeams || []).map((t) => String(t.id));

    if (selected.includes('ALL')) {
      if (this.selectedTeams.filter((id) => id !== 'ALL').length === allIds.length) {
        this.selectedTeams = [];
      } else {
        this.selectedTeams = ['ALL', ...allIds];
      }
    } else {
      if (this.selectedTeams.includes('ALL')) {
        this.selectedTeams = [];
      } else {
        this.selectedTeams = selected.filter((id) => id !== 'ALL');
      }
    }
  }

  // 2. Getter to filter institute list dynamically by search text
  get filteredInstitutes(): Array<{ id: string; name: string }> {
    const term = (this.instituteFilterSearch || '').trim().toLowerCase();
    if (!term) return this.institutes;
    return this.institutes.filter((i) => (i.name || '').toLowerCase().includes(term));
  }
  // 3. Focus search input when opened, and reset search term when closed
  onInstituteOpenedChange(opened: boolean) {
    if (opened) {
      setTimeout(() => {
        try {
          const input = document.querySelector(
            '.cdk-overlay-pane .select-search-input'
          ) as HTMLInputElement | null;
          input?.focus();
        } catch (e) {}
      });
    } else {
      // Resetting when closed ensures that reopening shows all institutes, even after selecting one
      this.instituteFilterSearch = '';
    }
  }

  // ── Question paper template filter search for Publish mode dropdown ──
  questionPaperFilterSearch = '';
  get filteredQuestionPaperTemplates(): any[] {
    let list = this.availableQuestionPaperTemplates || [];
    if (this.institute) {
      list = list.filter((p: any) => !p.institute_id || String(p.institute_id) === String(this.institute));
    }
    // Exclude drafts and already-published papers from publish selection
    list = list.filter((p: any) => !this.isPaperDraft(p) && !this.isPaperPublished(p));
    // Deduplicate question paper masters by title and institute_id so repeated publications only show once
    const seen = new Set<string>();
    list = list.filter((p: any) => {
      const key = `${(p.title || p.name || '').trim().toLowerCase()}_${p.institute_id || ''}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    const term = (this.questionPaperFilterSearch || '').trim().toLowerCase();
    if (!term) return list;
    return list.filter((p: any) =>
      (p.title || p.name || '').toLowerCase().includes(term)
    );
  }

  onQuestionPaperOpenedChange(opened: boolean) {
    if (opened) {
      if (!this.availableQuestionPaperTemplates.length && !this.loadingTemplates) {
        this.loadCreatedQuestionPapersForDropdown(this.institute || undefined);
      }
      setTimeout(() => {
        try {
          const input = document.querySelector(
            '.cdk-overlay-pane .select-search-input'
          ) as HTMLInputElement | null;
          input?.focus();
        } catch (e) {}
      });
    } else {
      this.questionPaperFilterSearch = '';
    }
  }
  // 4. Prevent keystrokes in search input from triggering select dropdown shortcuts
  stopFilterSearchEvent(event: Event) {
    event.stopPropagation();
  }

  // question selection for currently selected category
  questionsForCategory: Array<any> = [];
  selectedQuestionIds: string[] = [];
  selectAllQuestions = false;
  activeQuestionCategoryId = '';
  activeQuestionCategoryName = '';
  questionCountError = '';
  categoryFilterError = '';
  tempQuestionsForCategory: Array<any> = [];
  private lastAddedQuestionSelectionByCategory: { [categoryId: string]: string } = {};

  private baseUrl = 'http://127.0.0.1:5001/edu/api';

  isSuperAdmin = false;
  private _subs: Subscription | null = null;
  editMode: boolean = false;
  editExamId: string | null = null;
  isPublished: boolean = false;
  isDraft: boolean = false;
  private filtersOverlayRef: OverlayRef | null = null;
  private categoryLoadSeq = 0;
  private questionLoadSeq = 0;
  private selectionLoadSeq = 0;
  private trackedInstituteForQuestionBanks = '';
  private hasTrackedInstituteForQuestionBanks = false;

  @HostBinding('class.hide-random-questions')
  get hideRandomQuestionsSection(): boolean {
    return !this.activeQuestionCategoryId || !this.questionsForCategory.length;
  }

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private http: HttpClient,
    private auth: AuthService,
    private pageMeta: PageMetaService,
    private overlay: Overlay,
    private vcr: ViewContainerRef,
    private loader: LoaderService,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private mathService: MathService,
    private aiCreditAlert: AiCreditAlertService
  ) {
    try {
      this._subs = this.auth.user$.subscribe((user: any) => {
        this.isSuperAdmin =
          !!user &&
          ['super_admin', 'superadmin', 'super-admin'].includes((user.role || '').toLowerCase());
      });
    } catch (e) {
      /* ignore */
    }
  }

  openFiltersOverlay() {
    if (!this.filtersBtn) return;
    this.filterEnabled = true;
    if (this.filtersOverlayRef) {
      try {
        this.filtersOverlayRef.dispose();
      } catch (e) {}
      this.filtersOverlayRef = null;
    }

    const positionStrategy = this.overlay
      .position()
      .flexibleConnectedTo(this.filtersBtn)
      .withPositions([
        { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 10 },
        { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 10 },
        { originX: 'end', originY: 'top', overlayX: 'end', overlayY: 'bottom', offsetY: -10 },
      ])
      .withPush(true);

    this.filtersOverlayRef = this.overlay.create({
      positionStrategy,
      hasBackdrop: true,
      backdropClass: 'cdk-overlay-transparent-backdrop',
      panelClass: 'overlay-filters-panel',
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
    });
    this.filtersOverlayRef.backdropClick().subscribe(() => this._closeOverlayInternal());
    this.filtersOverlayRef.keydownEvents().subscribe((ev: any) => {
      if (ev.key === 'Escape') this._closeOverlayInternal();
    });

    const portal = new TemplatePortal(this.filtersPanelTpl, this.vcr);
    this.filtersOverlayRef.attach(portal);
  }

  closeFiltersOverlay() {
    if (this.filtersOverlayRef) {
      try {
        this.filtersOverlayRef.dispose();
      } catch (e) {}
      this.filtersOverlayRef = null;
    }
    this.filterEnabled = false;
  }

  // ensure UI flag clears when overlay is closed programmatically
  private _closeOverlayInternal() {
    try {
      this.filtersOverlayRef?.dispose();
    } catch (e) {}
    this.filtersOverlayRef = null;
    this.filterEnabled = false;
  }

  ngAfterViewInit(): void {
    try {
      this._docClickHandler = (ev: any) => {
        if (!this.filterEnabled) return;
        try {
          const anchorEl = this.filterAnchor?.nativeElement;
          if (!anchorEl) return;
          if (anchorEl.contains(ev.target)) return; // click inside anchor — keep open
          // clicked outside — close filter
          this.filterEnabled = false;
        } catch (e) {
          /* ignore */
        }
      };
      document.addEventListener('click', this._docClickHandler);
      this._randomBlockClickHandler = (ev: any) => {
        const target = ev.target as HTMLElement | null;
        const button = target?.closest ? target.closest('button.next-btn') : null;
        if (!button || !this.shouldBlockRandomAllQuestionSelection()) return;
        ev.preventDefault();
        ev.stopImmediatePropagation();
        this.validateNewCategoryQuestionCount(true);
      };
      document.addEventListener('click', this._randomBlockClickHandler, true);
    } catch (e) {
      /* ignore */
    }
  }

  ngOnDestroy(): void {
    this.closeUserFiltersOverlay();
    try {
      this._subs?.unsubscribe();
    } catch (e) {}
    try {
      if (this._docClickHandler) document.removeEventListener('click', this._docClickHandler);
    } catch (e) {}
    try {
      if (this._randomBlockClickHandler)
        document.removeEventListener('click', this._randomBlockClickHandler, true);
    } catch (e) {}
    try {
      sessionStorage.removeItem('edit_exam');
    } catch (e) {}
  }

  // Called when the Enable Filters checkbox toggles
  onFilterToggle(enabled: boolean) {
    this.filterEnabled = !!enabled;
  }
  ngOnInit(): void {
    const modeParam = this.route?.snapshot?.queryParams ? this.route.snapshot.queryParams['mode'] : null;
    const scheduleIdParam = this.route?.snapshot?.queryParams ? this.route.snapshot.queryParams['schedule_id'] : null;
    if (modeParam === 'publish') {
      this.formMode = 'publish';
      this.editingScheduleId = scheduleIdParam ? String(scheduleIdParam) : null;
    } else {
      this.formMode = 'create';
    }

    // load edit payload first so editMode is populated before setting page metadata
    this.loadEditTest();

    if (this.formMode === 'publish') {
      this.readOnly = false;
      this.isPublished = false;
      if (this.editingScheduleId) {
        this.pageMeta.setMeta(
          'Edit Assigned Students',
          'Add or remove students assigned to this published written test.'
        );
      } else {
        this.pageMeta.setMeta(
          'Schedule Test',
          'Select a created question paper and assign candidates to schedule test.'
        );
      }
      if (this.editingScheduleId && !this.publishedScheduleName) {
        this.publishedScheduleName = this.formatSchedulerDateTime();
      }
    } else if (this.readOnly || this.isPublished || modeParam === 'view') {
      this.readOnly = true;
      this.pageMeta.setMeta(
        'View Question Paper',
        'Viewing question paper details in read-only mode.'
      );
    } else if (this.editMode) {
      this.pageMeta.setMeta(
        'Update Test',
        'Update the exam details and click Update to save changes.'
      );
    } else {
      this.pageMeta.setMeta('Create/Edit Paper Test', 'Fill required fields and save the exam.');
    }
    this.isDirty = false;

    const queryTemplate = this.route?.snapshot?.queryParams
      ? this.route.snapshot.queryParams['template_id']
      : null;
    const queryInst = this.route?.snapshot?.queryParams ? this.route.snapshot.queryParams['institute_id'] : null;
    if (queryInst && !this.institute && (!this.isSuperAdmin || queryTemplate)) {
      this.institute = String(queryInst);
    }

    if (this.formMode === 'publish' && !queryTemplate && !this.editingScheduleId) {
      if (this.isSuperAdmin) {
        this.institute = '';
        this.selectedInstituteName = '';
        this.filterPaperInstituteId = '';
      }
      this.publishedScheduleName = '';
      this.selectedQuestionPaperTitle = '';
    }

    // load institutes and ensure institute selection is reconciled
    this.loadInstitutes();

    // if an institute is already present (from edit payload or query), ensure dependent lists load
    if (this.institute) {
      try {
        this.onInstituteChange(this.institute);
      } catch (e) {
        /* ignore */
      }
    }

    if (this.formMode === 'publish') {
      const queryTemplate = this.route?.snapshot?.queryParams
        ? this.route.snapshot.queryParams['template_id']
        : null;
      if (queryTemplate) {
        this.selectedQuestionPaperTemplateId = String(queryTemplate);
        this.onQuestionPaperTemplateChange(this.selectedQuestionPaperTemplateId);
      }
      if (this.editingScheduleId && !this.startDateTime) {
        this.loadingScheduleDetails = true;
        this.http.get<any>(`${API_BASE}/get-paper-schedules?schedule_id=${encodeURIComponent(this.editingScheduleId)}`).subscribe({
          next: (res) => {
            this.loadingScheduleDetails = false;
            const item = Array.isArray(res?.data) && res.data.length ? res.data[0] : res?.data || res;
            if (item) {
              const isEvaluated = (item.evaluation_status || '').toLowerCase() === 'evaluated' || Number(item.evaluated_count || 0) > 0;
              if (isEvaluated) {
                this.readOnly = true;
              }
              const rawDate = item.start_time || item.exam_date || item.start || '';
              if (rawDate && !this.startDateTime) {
                this.startDateTime = String(rawDate);
              }
              if (!this.publishedScheduleName && (item.title || item.scheduler_name || item.schedule_name)) {
                this.publishedScheduleName = item.title || item.scheduler_name || item.schedule_name;
              }
              const schedMins = Number(item.duration_mins || item.duration);
              if (schedMins > 0) {
                this.durationMinutes = schedMins;
                this.durationLabel = this.formatDurationLabel(schedMins);
                this.initialDurationMinutes = schedMins;
              }
              if (!this.selectedPaperUsers.length && Array.isArray(item.assigned_users)) {
                this.selectedPaperUsers = item.assigned_users.map((u: any) => String(u.user_id || u.id || u));
              }
              const schedDepts = this.extractEntityIds(item.departments, item.department_id || item.department, ['id', 'department_id', 'dept_id', 'name']);
              if (schedDepts.length) {
                this.selectedDepartments = schedDepts;
                this.initialScheduleDepartments = [...schedDepts];
              }
              const schedTeams = this.extractEntityIds(item.teams, item.team_id || item.team, ['id', 'team_id', 'teamId', 'name']);
              if (schedTeams.length) {
                this.selectedTeams = schedTeams;
                this.initialScheduleTeams = [...schedTeams];
                if (this.teams.length) {
                  this.syncAllTeamsMarker();
                }
              }
              if (!this.initialExamDate && this.examDate) {
                this.initialExamDate = this.examDate;
              }
              if (!this.initialPublishedScheduleName && this.publishedScheduleName) {
                this.initialPublishedScheduleName = (this.publishedScheduleName || '').trim();
              }
              if (!this.initialSelectedPaperUsers.length && this.selectedPaperUsers.length) {
                this.initialSelectedPaperUsers = [...this.selectedPaperUsers].sort();
              }
              this.paperReviewSettings = extractPaperReviewSettings(item);
              this.initialPaperReviewSignature = JSON.stringify(buildPaperReviewPayload(this.paperReviewSettings));
              this.cdr.detectChanges();
            }
          },
          error: () => {
            this.loadingScheduleDetails = false;
            this.cdr.detectChanges();
          }
        });
      }
      this.loadCreatedQuestionPapersForDropdown(this.institute || undefined);
    } else {
      // try to auto-select from session user
      try {
        const raw = sessionStorage.getItem('user_profile') || sessionStorage.getItem('user');
        if (raw) {
          const u = JSON.parse(raw);
          const inst =
            sessionStorage.getItem('global_institute_id') ||
            u?.institute_id ||
            u?.instituteId ||
            (u?.institute && (u.institute.institute_id || u.institute.id || u.institute)) ||
            u?.institute ||
            '';
          if (inst && (sessionStorage.getItem('global_institute_id') || !this.isSuperAdmin)) {
            this.institute = String(inst);
            try {
              this.onInstituteChange(this.institute);
            } catch (e) {
              /* ignore */
            }
          }
        }
      } catch (e) {
        /* ignore */
      }
    }

    this.updateFilteredCategoriesStream();
  }

  /**
   * If an exam has been marked for edit (stored in sessionStorage by the list page),
   * populate the form with its values so the user can edit and save.
   */
  loadEditTest() {
    if (this.formMode !== 'publish') {
      this.loader.show();
    }
    try {
      const raw = sessionStorage.getItem('edit_exam');
      if (!raw) return;
      const e = JSON.parse(raw);
      if (!e) return;
      this.editMode = true;
      this.editExamId = e.exam_id || e.test_id || e.id || null;
      this.isPublished = !!(
        e.published ||
        e.is_published ||
        e.status === 'published' ||
        e.status === 'active'
      );
      this.isDraft = e.is_draft === 1 || e.status === 'draft';
      if (e.schedule_id) {
        this.editingScheduleId = String(e.schedule_id);
      }
      if (e.template_id || e.master_exam_id) {
        this.selectedQuestionPaperTemplateId = String(e.template_id || e.master_exam_id);
      }
      if (this.formMode !== 'publish' && (this.isPublished || e.is_editable === false || e.editable === false || e.readOnly === true || this.route?.snapshot?.queryParams?.['mode'] === 'view')) {
        this.readOnly = true;
      }
      if (this.formMode === 'publish') {
        const isEvaluated = (e.evaluation_status || '').toLowerCase() === 'evaluated' || Number(e.evaluated_count || 0) > 0;
        this.readOnly = isEvaluated;
        this.paperReviewSettings = extractPaperReviewSettings(e);
        this.initialPaperReviewSignature = JSON.stringify(buildPaperReviewPayload(this.paperReviewSettings));
      }
      this.title = e.title || e.name || '';
      this.publishedScheduleName = e.title || e.schedulerName || e.name || '';
      this.description = e.description || e.desc || '';
      const instRaw = e.institute;
      this.institute =
        (instRaw && (instRaw.institute_id || instRaw.id)) ||
        e.institute_id ||
        (typeof instRaw === 'string' ? instRaw : '') ||
        '';
      if (this.institutes.length && this.institute) {
        const matchedInst = this.institutes.find(
          (x) =>
            String(x.id) === String(this.institute) ||
            (x.name && x.name.trim().toLowerCase() === String(this.institute).trim().toLowerCase())
        );
        if (matchedInst) this.institute = String(matchedInst.id);
      }
      this.trackedInstituteForQuestionBanks = this.institute;
      this.hasTrackedInstituteForQuestionBanks = true;

      this.durationMinutes = e.duration_mins || e.duration || null;
      this.durationLabel = this.formatDurationLabel(this.durationMinutes);
      this.passMark = e.pass_mark ?? e.passMark ?? 35;
      this.numberOfAttempts = e.number_of_attempts ?? e.numberOfAttempts ?? null;
      this.startDateTime = e.start_time || e.exam_date || e.start_date || e.start || '';
      if (e.total_marks !== undefined && e.total_marks !== null) {
        this.totalMarksOverride = Number(e.total_marks);
      } else if (e.totalMarks !== undefined && e.totalMarks !== null) {
        this.totalMarksOverride = Number(e.totalMarks);
      }
      this.selectedDepartments = Array.isArray(e.departments)
        ? e.departments
            .map((d: any) =>
              String(
                typeof d === 'object' ? d.id || d.department_id || d.dept_id || d.name || '' : d
              )
            )
            .filter(Boolean)
        : [];
      this.selectedTeams = Array.isArray(e.teams)
        ? e.teams
            .map((t: any) =>
              String(typeof t === 'object' ? t.id || t.team_id || t.teamId || t.name || '' : t)
            )
            .filter(Boolean)
        : [];
      const assignedUsers = Array.isArray(e.assigned_users) ? e.assigned_users : [];
      this.selectedPaperUsers = Array.from(
        new Set(
          (Array.isArray(e.assigned_user_ids) ? e.assigned_user_ids : assignedUsers)
            .map((user: any) =>
              String(typeof user === 'object' ? user.user_id || user.id || '' : user)
            )
            .filter(Boolean)
        )
      );
      this.paperUsers = assignedUsers
        .map((user: any) => ({
          id: String(user.user_id || user.id || ''),
          name: user.full_name || user.name || user.user_name || user.email || 'User',
          email: user.email || '',
          department:
            user.department_name ||
            (user.department && (user.department.name || user.department.department_name)) ||
            (typeof user.department === 'string' ? user.department : '') ||
            '',
          team:
            user.team_name ||
            (user.team && (user.team.name || user.team.team_name)) ||
            (typeof user.team === 'string' ? user.team : '') ||
            '',
          campus:
            (user.campus && (user.campus.campus_name || user.campus.name)) ||
            user.campus_name ||
            '',
          departmentId: String(user.department_id || user.department?.department_id || ''),
          teamId: String(user.team_id || user.team?.team_id || ''),
        }))
        .filter((user: any) => !!user.id);

      this.initialSelectedPaperUsers = [...this.selectedPaperUsers].sort();
      this.initialExamDate = this.examDate || '';
      this.initialPublishedScheduleName = (this.publishedScheduleName || '').trim();
      this.initialDurationMinutes = this.durationMinutes !== null ? Number(this.durationMinutes) : null;
      this.userFiltersApplied = false;
      this.paperUsers = [];

      // normalize categories if present in the payload
      const srcCats = Array.isArray(e.categories)
        ? e.categories
        : Array.isArray(e.category_list)
          ? e.category_list
          : [];
      this.model.categories = srcCats.map((c: any) => this.normalizeEditCategory(c));
      this.hydrateMissingEditCategoryMarks();

      this.subject_id = e.subject_id ? String(e.subject_id) : '';
      this.subject_name = e.subject_name || '';
      if (this.institute) {
        this.loadSubjects(this.institute);
      }
      if (Array.isArray(e.sections) && e.sections.length > 0) {
        this.sections = e.sections.map((sec: any, idx: number) => ({
          section_id: sec.section_id || sec.id || null,
          name: sec.name || `Section ${idx + 1}`,
          sub_heading: sec.sub_heading || sec.instructions || '',
          instructions: sec.instructions || sec.sub_heading || '',
          question_type: sec.question_type || 'objective',
          targetCount: Number(sec.target_count ?? sec.targetCount) || null,
          maxQuestionsToAnswer: Number(sec.max_questions_to_answer ?? sec.maxQuestionsToAnswer) || null,
          order_number: sec.order_number || idx + 1,
          questions: Array.isArray(sec.questions)
            ? sec.questions.map((q: any) => {
                const imgUrl = q.image_url || (Array.isArray(q.media) && q.media.length ? (q.media[0].file_url || q.media[0].url) : '') || (q.raw?.media?.[0]?.file_url || q.raw?.image_url) || '';
                const mediaArr = Array.isArray(q.media) && q.media.length ? q.media : (imgUrl ? [{ media_type: 'image', file_url: imgUrl, url: imgUrl }] : (q.raw?.media || []));
                const mappedQ: PaperQuestion = {
                  id: String(q.question_id || q.id),
                  question: q.question || q.question_text || q.text || 'Question',
                  type: q.type || q.question_type || sec.question_type || 'objective',
                  marks: Number(q.marks ?? q.mark ?? 1),
                  category_id: q.category_id ? String(q.category_id) : undefined,
                  category_name: q.category_name || undefined,
                  options: q.options || q.choices || (q.raw ? q.raw.options : []),
                  sub_questions: q.sub_questions || q.raw?.sub_questions || undefined,
                  answer: q.answer || '',
                  marking_scheme: q.marking_scheme || q.raw?.marking_scheme || null,
                  image_url: imgUrl,
                  media: mediaArr,
                  raw: q,
                };
                if (
                  Array.isArray(mappedQ.sub_questions) &&
                  mappedQ.sub_questions.length > 0 &&
                  mappedQ.answer &&
                  mappedQ.sub_questions.every((sq) => !sq.answer)
                ) {
                  this.syncSubQuestionAnswersFromText(mappedQ, mappedQ.answer);
                }
                return mappedQ;
              })
            : [],
        }));

        // Detect if the loaded paper already has answers
        let hasAnswersFound = false;
        for (const sec of this.sections) {
          for (const q of (sec.questions || [])) {
            const ans = typeof q.answer === 'string' ? q.answer.trim() : '';
            if (ans && ans.toLowerCase() !== 'refer to model answer rubric') {
              hasAnswersFound = true;
              break;
            }
            if (q.options && Array.isArray(q.options)) {
              const hasCorrect = q.options.some((o: any) =>
                o.is_correct === true || o.is_correct === 1 || o.is_correct === '1' || o.isCorrect === true || o.isCorrect === 1
              );
              if (hasCorrect) {
                hasAnswersFound = true;
                break;
              }
            }
          }
          if (hasAnswersFound) break;
        }
        if (hasAnswersFound) {
          this.hasUploadedOrGeneratedAnswerKey = true;
        }
      }
    } catch (_) {
      /* ignore malformed edit payload */
    } finally {
      if (this.formMode !== 'publish') {
        this.loader.hide();
      }
      this.isDirty = false;
    }
  }

  setStartNow() {
    const d = new Date();
    const tz = d.getTimezoneOffset() * 60000;
    const local = new Date(d.getTime() - tz).toISOString().slice(0, 16);
    this.startDateTime = local;
  }

  addCategory() {
    this.addSelectedQuestionBankQuestions();
  }

  addSelectedQuestionBankQuestions() {
    const catId = this.activeQuestionCategoryId || this.selectedCategory || '';
    if (!catId) return;

    const existingIndex = Array.isArray(this.model.categories)
      ? this.model.categories.findIndex((c: any) => String(c.category_id) === String(catId))
      : -1;
    const existing = existingIndex >= 0 ? this.model.categories![existingIndex] : null;
    const cat = this.categories.find((c) => String(c.category_id) === String(catId));
    const isDraft = String(catId) === String(this.selectedCategory);
    const randomizeQuestions = isDraft
      ? !!this.newCategory.randomize_questions
      : !!existing?.randomize_questions;

    if (isDraft && !this.validateNewCategoryQuestionCount(true)) return;
    // Fixed (non-randomized) categories can either be hand-picked via the checkbox list,
    // or left to a plain count — in which case the backend randomly selects that many
    // questions once at save time and the same fixed set is served to every user.
    const manualSelection = !randomizeQuestions && this.selectedQuestionIds.length > 0;
    if (
      !randomizeQuestions &&
      !manualSelection &&
      !((Number(this.newCategory.questions) || 0) >= 1)
    )
      return;

    const selectedIds = manualSelection ? [...this.selectedQuestionIds] : [];
    const requestedQuestions = randomizeQuestions
      ? Number(this.newCategory.questions) || 0
      : manualSelection
        ? selectedIds.length
        : Number(this.newCategory.questions) || 0;
    const selectionKey = this.getQuestionSelectionKey(selectedIds);
    const draftName = this.getQuestionBankDraftName();
    const item = {
      category_id: catId,
      name: isDraft
        ? draftName
        : existing?.name || cat?.name || this.activeQuestionCategoryName || '',
      questions: requestedQuestions,
      question_ids: selectedIds,
      randomize_questions: randomizeQuestions,
      question_type: isDraft
        ? this.newCategory.question_type || ''
        : existing?.question_type || cat?.type || '',
      marks_per_question: isDraft
        ? (this.newCategory.marks_per_question ?? null)
        : (this.getMarksPerQuestion(existing) ?? this.getMarksPerQuestion(cat) ?? null),
      total_marks: this.calculateTotalMarks(
        requestedQuestions,
        isDraft
          ? this.newCategory.marks_per_question
          : (this.getMarksPerQuestion(existing) ?? this.getMarksPerQuestion(cat))
      ),
    };

    if (existingIndex >= 0) {
      this.model.categories = this.model.categories!.map((c, i) =>
        i === existingIndex ? item : c
      );
    } else {
      this.model.categories = [...(this.model.categories || []), item];
    }
    this.activeQuestionCategoryId = catId;
    this.activeQuestionCategoryName = item.name || this.activeQuestionCategoryName;
    this.newCategory.questions = requestedQuestions;
    this.lastAddedQuestionSelectionByCategory[String(catId)] = selectionKey;
    if (isDraft) this.resetQuestionBankDraft(true);
  }

  removeCategory(index: number) {
    if (!Array.isArray(this.model.categories)) return;
    const removed = this.model.categories[index];
    if (removed?.category_id)
      delete this.lastAddedQuestionSelectionByCategory[String(removed.category_id)];
    this.model.categories = this.model.categories.filter((_, i) => i !== index);
    if (removed && removed.category_id === this.activeQuestionCategoryId) {
      const next = this.model.categories[0];
      if (next) this.viewCategoryQuestions(next);
      else {
        this.activeQuestionCategoryId = '';
        this.activeQuestionCategoryName = '';
        this.questionsForCategory = [];
        this.selectedQuestionIds = [];
        this.selectAllQuestions = false;
      }
    }
  }

  loadInstitutes() {
    const reqSeq = ++this.instituteLoadSeq;
    this.loadingInstitutes = true;
    if (this.formMode !== 'publish') {
      this.loader.show();
    }
    const url = `${API_BASE}/get-institute-list`;
    this.http.get<any>(url).subscribe({
      next: (res) => {
        if (reqSeq === this.instituteLoadSeq) {
          this.loadingInstitutes = false;
        }
        const arr = Array.isArray(res) ? res : res?.data || [];
        this.institutes = arr.map((r: any) => ({
          id: String(r.institute_id || r.id || r.instituteId || ''),
          name: r.name || r.institute_name || r.short_name || '',
          industry_type: r.industry_type || r.industry || '',
          industry_sector: r.industry_sector || r.sector || '',
        }));

        // If an institute is already selected (from edit payload or elsewhere), try to reconcile
        try {
          if (this.institute) {
            const want = String(this.institute);
            const found = this.institutes.find(
              (x) =>
                String(x.id) === want ||
                String(x.id) === String(Number(want || 0)) ||
                (x.name && x.name.trim().toLowerCase() === want.trim().toLowerCase())
            );

            if (found) {
              this.institute = String(found.id);
              if (!this.selectedInstituteName && found.name && (this.selectedQuestionPaperTemplateId || this.editingScheduleId || !this.isSuperAdmin)) {
                this.selectedInstituteName = found.name;
              }
              this.onInstituteChange(this.institute);
              return;
            }
          }
        } catch (e) {
          /* ignore */
        } finally {
          if (this.formMode !== 'publish') {
            this.loader.hide();
          }
        }

        // Fallback: try reading user's institute from sessionStorage
        try {
          if (this.formMode === 'publish' && this.isSuperAdmin && !this.selectedQuestionPaperTemplateId && !this.editingScheduleId) {
            // Keep institute empty for Super Admin until selected via Filter Paper
          } else {
            const raw = sessionStorage.getItem('user_profile') || sessionStorage.getItem('user');
            if (raw) {
              const u = JSON.parse(raw);
              const instId =
                sessionStorage.getItem('global_institute_id') ||
                u?.institute_id ||
                u?.instituteId ||
                (u?.institute && (u.institute.institute_id || u.institute.id || u.institute)) ||
                u?.institute ||
                '';
              if (instId) {
                const found = this.institutes.find((x) => String(x.id) === String(instId));
                if (found) {
                  this.institute = String(found.id);
                  this.onInstituteChange(this.institute);
                }
              }
            }
          }
        } catch (e) {
          /* ignore malformed session data */
        }
        if (this.formMode === 'publish' && !this.availableQuestionPaperTemplates.length) {
          this.loadCreatedQuestionPapersForDropdown(this.institute || undefined);
        }
      },
      error: () => {
        if (reqSeq === this.instituteLoadSeq) {
          this.loadingInstitutes = false;
        }
        if (this.formMode !== 'publish') {
          this.loader.hide();
        }
        /* ignore - keep empty list */
      },
      complete: () => {
        if (reqSeq === this.instituteLoadSeq) {
          this.loadingInstitutes = false;
        }
        if (this.formMode !== 'publish') {
          this.loader.hide();
        }
      },
    });
  }

  loadCategories() {
    this.loader.show();
    const requestSeq = ++this.categoryLoadSeq;
    const url = `${API_BASE}/get-categories-list`;
    this.http.get<any>(url).subscribe({
      next: (res) => {
        if (requestSeq !== this.categoryLoadSeq) return;
        const arr = Array.isArray(res) ? res : res?.data || [];
        this.categories = arr.map((c: any) => this.normalizeCategoryOption(c));
        this.reconcileAttachedQuestionBankMarks();
        // update autocomplete stream
        this.updateFilteredCategoriesStream();
      },
      error: (err) => {
        if (requestSeq !== this.categoryLoadSeq) return;
        console.warn('Failed to load categories', err);
        this.categories = [];
        this.updateFilteredCategoriesStream();
      },
      complete: () => {
        this.loader.hide();
      },
    });
  }

  displayCategory(c: any) {
    return c ? c.name || c.category_name || '' : '';
  }

  onQuestionBankNameInput(event: Event) {
    if (!this.selectedCategory) return;
    const name = ((event.target as HTMLInputElement)?.value || '').trim();
    if (name) this.activeQuestionCategoryName = name;
  }

  private getQuestionBankDraftName(): string {
    const value: any = this.categoryCtrl.value;
    const typedName =
      typeof value === 'string'
        ? value.trim()
        : String(value?.name || value?.category_name || '').trim();
    return typedName || this.activeQuestionCategoryName || '';
  }

  private normalizeCategoryOption(c: any): any {
    return {
      ...c,
      category_id: c?.category_id || c?.id || c?._id || '',
      name: c?.name || c?.category_name || c?.title || '',
      type: c?.type || c?.category_type || c?.question_type || '',
      mark_each_question: this.getMarksPerQuestion(c),
    };
  }

  private toNumber(value: any): number | null {
    if (value === null || value === undefined || value === '') return null;
    const n = Number(value);
    return isNaN(n) ? null : n;
  }

  private getMarksPerQuestion(value: any): number | null {
    return this.toNumber(
      value?.marks_per_question ??
        value?.marksPerQuestion ??
        value?.mark_each_question ??
        value?.markEachQuestion ??
        value?.mark_for_each_question ??
        value?.marks_for_each_question ??
        value?.marksForEachQuestion ??
        value?.question_mark ??
        value?.question_marks ??
        value?.category_mark ??
        value?.category_marks ??
        value?.marks ??
        value?.mark ??
        value?.points ??
        value?.category?.marks_per_question ??
        value?.category?.mark_each_question ??
        value?.category?.mark_for_each_question ??
        value?.category?.marks ??
        value?.category?.mark
    );
  }

  private getTotalMarks(value: any): number | null {
    return this.toNumber(
      value?.total_marks ??
        value?.totalMarks ??
        value?.total_mark ??
        value?.marks_total ??
        value?.total_score ??
        value?.category?.total_marks
    );
  }

  private getQuestionCount(value: any): number {
    const count = this.toNumber(
      (Array.isArray(value?.questions) ? null : value?.questions) ??
        value?.number_of_questions ??
        value?.total_questions ??
        value?.questions_count ??
        value?.question_count ??
        value?.count
    );
    if (count !== null) return count;
    if (Array.isArray(value?.question_ids)) return value.question_ids.length;
    if (Array.isArray(value?.questionIds)) return value.questionIds.length;
    if (Array.isArray(value?.questions)) return value.questions.length;
    if (Array.isArray(value?.question_list)) return value.question_list.length;
    return 0;
  }

  private getQuestionIds(value: any): any[] {
    if (Array.isArray(value?.question_ids)) return value.question_ids;
    if (Array.isArray(value?.questionIds)) return value.questionIds;
    const questionArray = Array.isArray(value?.questions)
      ? value.questions
      : Array.isArray(value?.question_list)
        ? value.question_list
        : [];
    return questionArray.map((q: any) => q?.question_id || q?.id || q?._id || null).filter(Boolean);
  }

  private calculateTotalMarks(questions: any, marksPerQuestion: any): number | null {
    const questionCount = this.toNumber(questions);
    const marks = this.toNumber(marksPerQuestion);
    return questionCount !== null && marks !== null ? questionCount * marks : null;
  }

  private deriveMarksFromQuestionList(value: any): number | null {
    const questionArray = Array.isArray(value?.questions)
      ? value.questions
      : Array.isArray(value?.question_list)
        ? value.question_list
        : [];
    const marks = Array.from(
      new Set(
        questionArray
          .map((q: any) => this.getMarksPerQuestion(q))
          .filter((v: number | null) => v !== null)
      )
    ) as number[];
    return marks.length === 1 ? marks[0] : null;
  }

  getCategoryMarksPerQuestion(category: any): number {
    const categoryId = String(category?.category_id || category?.category?.category_id || '');
    const option = (this.categories || []).find(
      (c: any) => String(c?.category_id || '') === categoryId
    );
    return (
      this.getMarksPerQuestion(category) ??
      this.deriveMarksFromQuestionList(category) ??
      this.getMarksPerQuestion(option) ??
      0
    );
  }

  getCategoryTotalMarks(category: any): number {
    const savedTotal = this.getTotalMarks(category);
    const calculatedTotal = this.calculateTotalMarks(
      this.getQuestionCount(category),
      this.getCategoryMarksPerQuestion(category)
    );
    if (savedTotal !== null && savedTotal > 0) return savedTotal;
    return calculatedTotal ?? savedTotal ?? 0;
  }

  private normalizeEditCategory(c: any) {
    const catObj = c?.category || {};
    const questions = this.getQuestionCount(c);
    const marksPerQuestion = this.getMarksPerQuestion(c) ?? this.deriveMarksFromQuestionList(c);
    return {
      category_id: c?.category_id || catObj?.category_id || c?.id || c?._id || c?.categoryId || '',
      name: c?.category_name || catObj?.category_name || c?.name || catObj?.name || c?.title || '',
      questions,
      question_ids: this.getQuestionIds(c),
      randomize_questions:
        typeof c?.randomize_questions !== 'undefined' ? !!c.randomize_questions : !!c?.randomize,
      question_type:
        c?.question_type ||
        catObj?.question_type ||
        c?.type ||
        catObj?.type ||
        c?.category_type ||
        catObj?.category_type ||
        '',
      marks_per_question: marksPerQuestion,
      total_marks: this.getTotalMarks(c) ?? this.calculateTotalMarks(questions, marksPerQuestion),
    };
  }

  private hydrateMissingEditCategoryMarks() {
    if (!this.editMode || !Array.isArray(this.model.categories) || !this.model.categories.length)
      return;
    this.model.categories
      .filter(
        (category: any) => category?.category_id && this.getCategoryMarksPerQuestion(category) <= 0
      )
      .forEach((category: any) => {
        const categoryId = String(category.category_id);
        const url = `${API_BASE}/category-details?category_id=${encodeURIComponent(categoryId)}`;
        this.http.get<any>(url).subscribe({
          next: (res) => {
            const items = Array.isArray(res) ? res : res?.data || [];
            const detail =
              Array.isArray(items) && items.length
                ? items[0]
                : res?.data && !Array.isArray(res.data)
                  ? res.data
                  : res;
            const normalized = this.normalizeCategoryOption(detail || {});
            const marksPerQuestion = this.getMarksPerQuestion(normalized);
            if (marksPerQuestion === null) return;
            this.model.categories = (this.model.categories || []).map((item: any) => {
              if (String(item?.category_id || '') !== categoryId) return item;
              const questions = this.getQuestionCount(item);
              return {
                ...item,
                question_type: item.question_type || normalized.type || '',
                marks_per_question: marksPerQuestion,
                total_marks: this.calculateTotalMarks(questions, marksPerQuestion),
              };
            });
          },
          error: (err) => {
            console.warn('Failed to load marks for attached question bank', err);
          },
        });
      });
  }

  private reconcileAttachedQuestionBankMarks() {
    if (
      !this.editMode ||
      !Array.isArray(this.model.categories) ||
      !this.model.categories.length ||
      !this.categories.length
    )
      return;
    this.model.categories = this.model.categories.map((category: any) => {
      const categoryId = String(category?.category_id || '');
      const option = this.categories.find((c: any) => String(c?.category_id || '') === categoryId);
      const marksPerQuestion =
        this.getMarksPerQuestion(category) ?? this.getMarksPerQuestion(option);
      if (marksPerQuestion === null) return category;
      const questions = this.getQuestionCount(category);
      return {
        ...category,
        question_type: category.question_type || option?.type || '',
        marks_per_question: marksPerQuestion,
        total_marks:
          this.getTotalMarks(category) && this.getTotalMarks(category)! > 0
            ? this.getTotalMarks(category)
            : this.calculateTotalMarks(questions, marksPerQuestion),
      };
    });
  }

  private resetQuestionBanksAndQuestionsSection() {
    this.selectionLoadSeq++;
    this.questionLoadSeq++;
    this.selectedCategory = '';
    this.categoryCtrl.setValue('');
    this.newCategory = {
      questions: 0,
      randomize_questions: false,
      question_type: '',
      marks_per_question: null,
    };
    this.model.categories = [];
    this.tempQuestionsForCategory = [];
    this.questionsForCategory = [];
    this.selectedQuestionIds = [];
    this.selectAllQuestions = false;
    this.activeQuestionCategoryId = '';
    this.activeQuestionCategoryName = '';
    this.questionCountError = '';
    this.lastAddedQuestionSelectionByCategory = {};
  }
  private resetQuestionBankDraft(clearDisplayedQuestions = false) {
    this.selectedCategory = '';
    this.categoryCtrl.setValue('');
    this.newCategory = {
      questions: 0,
      randomize_questions: false,
      question_type: '',
      marks_per_question: null,
    };
    this.tempQuestionsForCategory = [];
    this.questionCountError = '';
    if (clearDisplayedQuestions) {
      this.activeQuestionCategoryId = '';
      this.activeQuestionCategoryName = '';
      this.questionsForCategory = [];
      this.selectedQuestionIds = [];
      this.selectAllQuestions = false;
    }
  }

  formatQuestionBankType(type: any): string {
    const value = String(type || '').trim();
    if (!value) return ''; // Return empty string so label doesn't float when unselected
    return value.replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }

  private deriveQuestionTypeFromQuestions(questions: Array<any>): string {
    const types = Array.from(
      new Set(
        (questions || []).map((q) => String(q.type || q.question_type || '').trim()).filter(Boolean)
      )
    );
    if (!types.length) return '';
    return types.length === 1 ? types[0] : 'Mixed';
  }

  private deriveMarksFromQuestions(questions: Array<any>): number | null {
    const marks = Array.from(
      new Set(
        (questions || [])
          .map((q: any) => this.getMarksPerQuestion(q))
          .filter((v: number | null) => v !== null)
      )
    ) as number[];
    return marks.length === 1 ? marks[0] : null;
  }
  onCategoryAutocompleteSelected(c: any) {
    if (!c) return;
    const normalized = this.normalizeCategoryOption(c);
    const existing = (this.model.categories || []).find(
      (item: any) => String(item.category_id) === String(normalized.category_id)
    );
    if (existing) {
      this.loadAttachedQuestionBankDraft(normalized, existing);
      return;
    }
    this.loadQuestionBankDraft(c);
  }
  private loadAttachedQuestionBankDraft(category: any, attached: any) {
    const catId = String(attached?.category_id || category?.category_id || '');
    if (!catId) return;
    const requestSeq = ++this.selectionLoadSeq;
    this.questionLoadSeq++;
    this.selectedCategory = catId;
    this.categoryCtrl.setValue(category);
    this.questionCountError = '';
    this.tempQuestionsForCategory = [];
    this.questionsForCategory = [];
    this.selectedQuestionIds = Array.isArray(attached.question_ids)
      ? attached.question_ids.map((id: any) => String(id))
      : [];
    this.selectAllQuestions = false;
    this.activeQuestionCategoryId = catId;
    this.activeQuestionCategoryName = attached.name || category.name || 'Selected category';
    this.newCategory = {
      questions: Number(attached.questions) || 0,
      randomize_questions: !!attached.randomize_questions,
      question_type: attached.question_type || category.type || '',
      marks_per_question: this.getMarksPerQuestion(attached) ?? this.getMarksPerQuestion(category),
    };
    this.loadAttachedQuestionBankDraftQuestions(
      catId,
      requestSeq,
      this.selectedQuestionIds,
      !!attached.randomize_questions
    );
  }

  private loadAttachedQuestionBankDraftQuestions(
    catId: string,
    requestSeq: number,
    selectedIds: string[],
    randomizeQuestions: boolean
  ) {
    this.loader.show();
    const url = `${API_BASE}/get-questions-details?category_id=${encodeURIComponent(catId)}`;
    this.http.get<any>(url).subscribe({
      next: (res) => {
        if (requestSeq !== this.selectionLoadSeq || String(this.selectedCategory) !== String(catId))
          return;
        const arr = Array.isArray(res) ? res : res?.data || [];
        this.tempQuestionsForCategory = arr.map((q: any, i: number) => ({
          id: q.id || q.question_id || q._id || String(i),
          question: q.question || q.text || q.title || '',
          type: q.type || q.question_type || '',
          marks: this.getMarksPerQuestion(q),
          raw: q,
        }));
        this.questionsForCategory = [...this.tempQuestionsForCategory];
        this.selectedQuestionIds = randomizeQuestions ? [] : selectedIds.map((id) => String(id));
        this.selectAllQuestions =
          !randomizeQuestions &&
          this.questionsForCategory.length > 0 &&
          this.questionsForCategory.every((q) => this.selectedQuestionIds.includes(String(q.id)));
        if (!this.newCategory.question_type)
          this.newCategory.question_type = this.deriveQuestionTypeFromQuestions(
            this.tempQuestionsForCategory
          );
        if (
          this.newCategory.marks_per_question === null ||
          typeof this.newCategory.marks_per_question === 'undefined'
        )
          this.newCategory.marks_per_question = this.deriveMarksFromQuestions(
            this.tempQuestionsForCategory
          );
        this.validateNewCategoryQuestionCount(false);
      },
      error: (err) => {
        if (requestSeq !== this.selectionLoadSeq) return;
        console.warn('Failed to load questions for attached question bank', err);
        this.tempQuestionsForCategory = [];
        this.questionsForCategory = [];
        this.selectedQuestionIds = [];
        this.selectAllQuestions = false;
        this.questionCountError = 'Unable to load questions for the selected Question Bank.';
      },
      complete: () => {
        if (requestSeq === this.selectionLoadSeq) this.loader.hide();
      },
    });
  }
  private loadQuestionBankDraft(category: any) {
    const normalized = this.normalizeCategoryOption(category);
    const catId = normalized.category_id || '';
    if (!catId) return;
    const requestSeq = ++this.selectionLoadSeq;
    this.selectedCategory = catId;
    this.questionCountError = '';
    this.tempQuestionsForCategory = [];
    this.questionsForCategory = [];
    this.selectedQuestionIds = [];
    this.selectAllQuestions = false;
    this.activeQuestionCategoryId = catId;
    this.activeQuestionCategoryName = normalized.name || 'Selected category';
    this.newCategory = {
      questions: 0,
      randomize_questions: true,
      question_type: normalized.type || '',
      marks_per_question: this.getMarksPerQuestion(normalized),
    };
    this.loadQuestionBankDraftDetails(catId, requestSeq);
    this.loadQuestionBankDraftQuestions(catId, requestSeq);
  }

  private loadQuestionBankDraftDetails(catId: string, requestSeq: number) {
    const url = `${API_BASE}/category-details?category_id=${encodeURIComponent(catId)}`;
    this.http.get<any>(url).subscribe({
      next: (res) => {
        if (requestSeq !== this.selectionLoadSeq || String(this.selectedCategory) !== String(catId))
          return;
        const items = Array.isArray(res) ? res : res?.data || [];
        const detail =
          Array.isArray(items) && items.length
            ? items[0]
            : res?.data && !Array.isArray(res.data)
              ? res.data
              : res;
        if (!detail) return;
        const normalized = this.normalizeCategoryOption(detail);
        this.newCategory.question_type = normalized.type || this.newCategory.question_type || '';
        this.newCategory.marks_per_question =
          this.getMarksPerQuestion(normalized) ?? this.newCategory.marks_per_question ?? null;
      },
      error: (err) => {
        console.warn('Failed to load question bank details', err);
      },
    });
  }

  private loadQuestionBankDraftQuestions(catId: string, requestSeq: number) {
    this.loader.show();
    const url = `${API_BASE}/get-questions-details?category_id=${encodeURIComponent(catId)}`;
    this.http.get<any>(url).subscribe({
      next: (res) => {
        if (requestSeq !== this.selectionLoadSeq || String(this.selectedCategory) !== String(catId))
          return;
        const arr = Array.isArray(res) ? res : res?.data || [];
        this.tempQuestionsForCategory = arr.map((q: any, i: number) => ({
          id: q.id || q.question_id || q._id || String(i),
          question: q.question || q.text || q.title || '',
          type: q.type || q.question_type || '',
          marks: this.getMarksPerQuestion(q),
          raw: q,
        }));
        this.questionsForCategory = [...this.tempQuestionsForCategory];
        this.selectedQuestionIds = [];
        this.selectAllQuestions = false;
        this.newCategory.questions = this.tempQuestionsForCategory.length;
        if (!this.newCategory.question_type)
          this.newCategory.question_type = this.deriveQuestionTypeFromQuestions(
            this.tempQuestionsForCategory
          );
        if (
          this.newCategory.marks_per_question === null ||
          typeof this.newCategory.marks_per_question === 'undefined'
        )
          this.newCategory.marks_per_question = this.deriveMarksFromQuestions(
            this.tempQuestionsForCategory
          );
        this.validateNewCategoryQuestionCount(false);
      },
      error: (err) => {
        if (requestSeq !== this.selectionLoadSeq) return;
        console.warn('Failed to load questions for selected question bank', err);
        this.tempQuestionsForCategory = [];
        this.questionsForCategory = [];
        this.selectedQuestionIds = [];
        this.selectAllQuestions = false;
        this.newCategory.questions = 0;
        this.questionCountError = 'Unable to load questions for the selected Question Bank.';
      },
      complete: () => {
        if (requestSeq === this.selectionLoadSeq) this.loader.hide();
      },
    });
  }
  // load categories with filters (called by Apply)
  loadCategoriesWithFilters(filters: any = {}) {
    // If no filters are applied, completely wipe the data and return
    if (!this.hasCategoryFilterValues()) {
      this.categories = [];
      this.updateFilteredCategoriesStream();
      return;
    }

    this.loader.show();
    const requestSeq = ++this.categoryLoadSeq;
    const currentUser = this.getCurrentUserId();
    const base = `${API_BASE}/get-categories-list`;
    const params: string[] = [];

    if (filters.institute_id)
      params.push(`institute_id=${encodeURIComponent(filters.institute_id)}`);
    if (filters.departments && filters.departments.length)
      params.push(`departments=${encodeURIComponent(filters.departments.join(','))}`);
    if (filters.teams && filters.teams.length)
      params.push(`teams=${encodeURIComponent(filters.teams.join(','))}`);
    if (filters.created_after)
      params.push(`created_after=${encodeURIComponent(filters.created_after)}`);
    if (filters.created_before)
      params.push(`created_before=${encodeURIComponent(filters.created_before)}`);
    if (filters.type) params.push(`type=${encodeURIComponent(filters.type)}`);
    if (filters.access_scope === 'owned_or_public' && currentUser) {
      params.push('access_scope=owned_or_public');
      params.push(`current_user_id=${encodeURIComponent(String(currentUser))}`);
    } else {
      if (typeof filters.created_by !== 'undefined' && filters.created_by && currentUser)
        params.push(`created_by=${encodeURIComponent(String(currentUser))}`);
      if (typeof filters.public_access !== 'undefined' && filters.public_access !== null)
        params.push(`public_access=${encodeURIComponent(String(filters.public_access))}`);
    }

    const url = params.length ? `${base}?${params.join('&')}` : base;
    this.http.get<any>(url).subscribe({
      next: (res) => {
        if (requestSeq !== this.categoryLoadSeq) return;
        const arr = Array.isArray(res) ? res : res?.data || [];
        this.categories = arr.map((c: any) => this.normalizeCategoryOption(c));
        this.reconcileAttachedQuestionBankMarks();
        this.updateFilteredCategoriesStream();

        if (this.categories.length === 0 && this.hasCategoryFilterValues()) {
          this.categoryFilterError = 'No question bank found for the selected filter / date range.';
          try {
            notify('No question bank found for the selected filter criteria.', 'info');
          } catch (e) {}
        } else {
          this.categoryFilterError = '';
        }
      },
      error: (err) => {
        if (requestSeq !== this.categoryLoadSeq) return;
        console.warn('Failed to load categories with filters', err);
        this.categories = [];
        this.updateFilteredCategoriesStream();
        if (this.hasCategoryFilterValues()) {
          this.categoryFilterError = 'No question bank found for the selected filter / date range.';
          try {
            notify('No question bank found for the selected filter criteria.', 'info');
          } catch (e) {}
        }
      },
      complete: () => {
        this.loader.hide();
      },
    });
  }

  /**
   * Ensure `filteredCategories$` observable is wired to `categoryCtrl.valueChanges`
   * so the autocomplete updates when `this.categories` changes.
   */
  updateFilteredCategoriesStream() {
    try {
      this.filteredCategories$ = this.categoryCtrl.valueChanges.pipe(
        startWith(this.categoryCtrl.value || ''),
        map((val: any) => {
          const hasAppliedFilter =
            this.appliedQuestionBankFilters &&
            this.appliedQuestionBankFilters.length > 0 &&
            this.hasCategoryFilterValues();

          // STRICT CHECK: If no filter is applied, return empty list regardless of input
          if (!hasAppliedFilter || !this.categories.length) {
            return [];
          }

          const q = typeof val === 'string' ? val.trim().toLowerCase() : '';
          const currentUser = this.getCurrentUserId();

          return (this.categories || []).filter((c: any) => {
            const matchesName = !q || (c.name || '').toLowerCase().includes(q);

            let matchesDate = true;
            if (c.created_at || c.created_date) {
              const itemDate = new Date(c.created_at || c.created_date).getTime();
              if (
                this.filterCreationDateAfter &&
                itemDate < new Date(this.filterCreationDateAfter).getTime()
              ) {
                matchesDate = false;
              }
              if (
                this.filterCreationDate &&
                itemDate > new Date(this.filterCreationDate).getTime()
              ) {
                matchesDate = false;
              }
            }

            let matchesAccess = true;
            if (this.filterCreatedByMe || this.filterPublicAccess) {
              const creator = String(c.created_by_id || c.created_by_user_id || c.created_by || '');
              const isOwned = !!currentUser && creator === String(currentUser);
              const isPublic = !!(
                c.public_access === true ||
                c.public_access === 1 ||
                String(c.public_access).toLowerCase() === 'true'
              );
              if (this.filterCreatedByMe && this.filterPublicAccess) {
                matchesAccess = isOwned || isPublic;
              } else if (this.filterCreatedByMe) {
                matchesAccess = isOwned;
              } else {
                matchesAccess = isPublic;
              }
            }

            return matchesName && matchesDate && matchesAccess;
          });
        })
      );
    } catch (e) {
      this.filteredCategories$ = of([]);
    }
  }

  hasCategoryFilterValues(): boolean {
    return !!(
      this.filterCreationDateAfter ||
      this.filterCreationDate ||
      this.filterCreatedByMe ||
      this.filterPublicAccess ||
      (this.selectedQuestionTypes && this.selectedQuestionTypes.length > 0) ||
      this.questionBankFilterDepartments.length > 0 ||
      this.questionBankFilterTeams.length > 0
    );
  }

  // Update openCreatedDateRangePicker() around line 859:
  openCreatedDateRangePicker(): void {
    const dialogRef = this.dialog.open(DateRangePickerDialogComponent, {
      width: '520px',
      data: {
        startDate: this.filterCreationDateAfter,
        endDate: this.filterCreationDate,
      },
    });

    dialogRef.afterClosed().subscribe((res: DateRangeDialogResult | undefined) => {
      if (res) {
        this.filterCreationDateAfter = res.startDate;
        this.filterCreationDate = res.endDate;

        // 💥 ADD THIS: Automatically apply filter & reload categories when date changes
        this.onApply();
      }
    });
  }

  getCreatedDateRangeDisplay(): string {
    const start = this.filterCreationDateAfter;
    const end = this.filterCreationDate;
    if (!start && !end) return '';
    const format = (d: any) => {
      if (!d) return '';
      const dt = d instanceof Date ? d : new Date(d);
      if (isNaN(dt.getTime())) return '';
      const dd = String(dt.getDate()).padStart(2, '0');
      const mm = String(dt.getMonth() + 1).padStart(2, '0');
      const yyyy = dt.getFullYear();
      return `${dd}/${mm}/${yyyy}`;
    };
    const startStr = format(start);
    const endStr = format(end);
    if (startStr && endStr) return `${startStr} - ${endStr}`;
    if (startStr) return `From ${startStr}`;
    if (endStr) return `Until ${endStr}`;
    return '';
  }

  private getQuestionBankFilterLabels(): string[] {
    const labels: string[] = [];
    if (this.filterCreationDateAfter || this.filterCreationDate) {
      const rangeDisplay = this.getCreatedDateRangeDisplay();
      if (rangeDisplay) labels.push(`Created: ${rangeDisplay}`);
    }
    if (this.selectedQuestionTypes && this.selectedQuestionTypes.length) {
      const typesFormatted = this.selectedQuestionTypes
        .map((t) => t.charAt(0).toUpperCase() + t.slice(1))
        .join(', ');
      labels.push(`Type: ${typesFormatted}`);
    }
    const departmentIds = this.questionBankFilterDepartments;
    if (departmentIds.length) {
      const names = departmentIds.map(
        (id) =>
          this.departments.find((department) => String(department.id) === String(id))?.name || id
      );
      labels.push(`Department: ${names.join(', ')}`);
    }
    const teamIds = this.questionBankFilterTeams;
    if (teamIds.length) {
      const names = teamIds.map(
        (id) => this.teams.find((team) => String(team.id) === String(id))?.name || id
      );
      labels.push(`Team: ${names.join(', ')}`);
    }
    if (this.filterCreatedByMe) labels.push('Created by me');
    if (this.filterPublicAccess) labels.push('Public access');
    return labels;
  }
  onApply() {
    if (!this.selectedQuestionTypes?.length) {
      try {
        notify('Please select a type', 'info');
      } catch (e) {}
      return;
    }
    if (!this.questionBankFilterDepartments?.length) {
      try {
        const label = (this.terminology?.deptLabel || 'department').toLowerCase();
        notify(`Please select a ${label}`, 'info');
      } catch (e) {}
      return;
    }
    if (!this.hasCategoryFilterValues()) {
      try {
        notify('Please add filters in the filter form.', 'info');
      } catch (e) {}
      return;
    }
    const filters: any = { institute_id: this.institute };
    if (this.filterCreationDateAfter)
      filters.created_after = (this.filterCreationDateAfter as Date).toISOString().slice(0, 10);
    if (this.filterCreationDate)
      filters.created_before = (this.filterCreationDate as Date).toISOString().slice(0, 10);
    if (this.selectedQuestionTypes && this.selectedQuestionTypes.length)
      filters.type = this.selectedQuestionTypes.join(',');
    const departments = this.questionBankFilterDepartments;
    const teams = this.questionBankFilterTeams;
    if (departments.length) filters.departments = departments;
    if (teams.length) filters.teams = teams;
    if (this.filterCreatedByMe && this.filterPublicAccess) {
      filters.access_scope = 'owned_or_public';
    } else if (this.filterCreatedByMe) {
      filters.created_by = true;
    } else if (this.filterPublicAccess) {
      filters.public_access = true;
    }
    this.appliedQuestionBankFilters = this.getQuestionBankFilterLabels();
    this.loadCategoriesWithFilters(filters);
    this.closeFiltersOverlay();
  }
  onReset() {
    this.filterCreationDateAfter = null;
    this.filterCreationDate = null;
    this.selectedQuestionTypes = [];
    this.questionBankFilterDepartments = [];
    this.questionBankFilterTeams = [];
    this.questionBankDepartmentSearch = '';
    this.questionBankTeamSearch = '';
    this.filterCreatedByMe = false;
    this.filterPublicAccess = false;
    this.appliedQuestionBankFilters = [];
    this.categoryFilterError = '';

    // Clear categories so nothing shows when reset
    this.categories = [];
    this.resetQuestionBankDraft(true);
    this.updateFilteredCategoriesStream();

    this.closeFiltersOverlay();
  }

  onInstituteChange(value: any) {
    const v = value !== undefined && value !== null ? String(value) : '';
    const instituteChanged =
      this.hasTrackedInstituteForQuestionBanks && this.trackedInstituteForQuestionBanks !== v;

    this.institute = v;
    this.categoryLoadSeq++;

    if (instituteChanged && !this.editMode) {
      this.categories = [];
      this.selectedDepartments = [];
      this.selectedTeams = [];
      this.departments = [];
      this.teams = [];
      this.questionBankFilterDepartments = [];
      this.questionBankFilterTeams = [];
      this.questionBankDepartmentSearch = '';
      this.questionBankTeamSearch = '';
      this.filterCreationDateAfter = null;
      this.filterCreationDate = null;
      this.filterCreatedByMe = false;
      this.filterPublicAccess = false;
      this.subject_id = '';
      this.subject_name = '';
      this.sections = [];
      this.resetQuestionBanksAndQuestionsSection();
    }
    if (instituteChanged) {
      this.selectedPaperUsers = [];
      this.paperUsers = [];
      this.assignableUserCount = null;
      this.clearUserFilters();
    }
    this.trackedInstituteForQuestionBanks = v;
    this.hasTrackedInstituteForQuestionBanks = true;

    this.updateFilteredCategoriesStream();
    if (this.formMode === 'publish') {
      const queryTemplate = this.route?.snapshot?.queryParams
        ? this.route.snapshot.queryParams['template_id']
        : null;
      if (!queryTemplate && instituteChanged) {
        this.selectedQuestionPaperTemplateId = '';
        this.availableQuestionPaperTemplates = [];
      }
      if (this.institute) {
        this.loadCreatedQuestionPapersForDropdown(this.institute);
      }
    }
    if (this.institute) {
      this.loadDepartments(this.institute);
      this.loadTeams(this.institute);
      this.loadSubjects(this.institute);
      this.loadCampusList(this.institute);
      // Removed this.loadUserLocations() so users are never fetched on page load
      this.categories = [];
      if (!this.editMode || instituteChanged) {
        this.paperUsers = [];
      }
    } else {
      this.departments = [];
      this.teams = [];
      this.subjects = [];
      this.subject_id = '';
      this.subject_name = '';
      this.sections = [];
      this.paperUsers = [];
      this.selectedPaperUsers = [];
      this.clearUserFilters();
      this.userCampuses = [];
      this.superAdminUserCountries = [];
      this.superAdminUserCities = [];
      this.assignableUserCount = null;
      this.assignmentUserSearch = '';
      this.categories = [];
    }
  }

  // ── Subject Methods ──
  get filteredSubjects(): Array<{ id: string; name: string }> {
    const term = (this.subjectFilterSearch || '').trim().toLowerCase();
    if (!term) return this.subjects;
    return this.subjects.filter((s) => (s.name || '').toLowerCase().includes(term));
  }

  onSubjectOpenedChange(opened: boolean) {
    if (opened) {
      setTimeout(() => {
        try {
          const input = document.querySelector(
            '.cdk-overlay-pane .select-search-input'
          ) as HTMLInputElement | null;
          input?.focus();
        } catch (e) {}
      });
    } else {
      this.subjectFilterSearch = '';
    }
  }

  onSubjectChange(val: any) {
    const subId = val ? String(val) : '';
    this.subject_id = subId;
    const found = this.subjects.find((s) => String(s.id) === subId);
    this.subject_name = found ? found.name : '';
  }

  loadSubjects(instId?: string) {
    const reqSeq = ++this.subjectLoadSeq;
    if (!instId) {
      this.loadingSubjects = false;
      this.subjects = [];
      this.subject_id = '';
      this.subject_name = '';
      return;
    }
    this.loadingSubjects = true;
    const url = `${API_BASE}/get-subject-list`;
    this.http.get<any>(url, { params: { institute_id: instId, active_only: 'true' } }).subscribe({
      next: (res) => {
        if (reqSeq === this.subjectLoadSeq) {
          this.loadingSubjects = false;
        }
        const data = res?.data || res || [];
        this.subjects = (Array.isArray(data) ? data : [])
          .map((s: any) => ({
            id: String(s.subject_id || s.id || ''),
            name: s.subject_name || s.name || '',
          }))
          .filter((s: any) => !!s.name);

        if (this.subject_id) {
          const matched = this.subjects.find(
            (s) =>
              String(s.id) === String(this.subject_id) ||
              s.name.toLowerCase().trim() === String(this.subject_name).toLowerCase().trim()
          );
          if (matched) {
            this.subject_id = String(matched.id);
            this.subject_name = matched.name;
          } else if (this.subject_name) {
            this.subjects.unshift({
              id: this.subject_id || this.subject_name,
              name: this.subject_name,
            });
          }
        } else if (this.subject_name) {
          const matched = this.subjects.find(
            (s) => s.name.toLowerCase().trim() === String(this.subject_name).toLowerCase().trim()
          );
          if (matched) {
            this.subject_id = String(matched.id);
            this.subject_name = matched.name;
          } else {
            this.subjects.unshift({ id: this.subject_name, name: this.subject_name });
            this.subject_id = this.subject_name;
          }
        }
      },
      error: () => {
        if (reqSeq === this.subjectLoadSeq) {
          this.loadingSubjects = false;
        }
        this.subjects = [];
      },
    });
  }

  // ── Section Management Methods ──
  get activeModalSection(): PaperSection | null {
    if (this.activeModalSectionIndex >= 0 && this.activeModalSectionIndex < this.sections.length) {
      return this.sections[this.activeModalSectionIndex];
    }
    return null;
  }

  get totalSectionsCount(): number {
    return this.sections.length;
  }

  get totalPaperQuestionsCount(): number {
    return this.sections.reduce((sum, s) => sum + (s.questions ? s.questions.length : 0), 0);
  }

  get totalPaperMarks(): number {
    return this.sections.reduce((sum, s) => sum + this.getSectionMarks(s), 0);
  }

  getSectionMarks(section: PaperSection): number {
    const qs = section.questions || [];
    const maxQ = Number((section as any).maxQuestionsToAnswer) || 0;
    const effectiveQs = maxQ > 0 ? qs.slice(0, maxQ) : qs;
    return effectiveQs.reduce((sum, q) => sum + (Number(q.marks) || 0), 0);
  }

  getSectionMarksPerQ(section: PaperSection): number {
    const qs = section.questions || [];
    if (!qs.length) return (section as any).marksPerQ || 1;
    const marks = qs.map((q) => Number(q.marks) || 0).filter((m) => m > 0);
    if (!marks.length) return (section as any).marksPerQ || 1;
    const unique = [...new Set(marks)];
    return unique.length === 1 ? unique[0] : unique[0] || 1;
  }

  getSectionMarksCalculation(sec: PaperSection): string {
    if (!sec) return '';
    const questions = sec.questions || [];
    const count = questions.length;
    const maxQ = Number((sec as any).maxQuestionsToAnswer) || 0;
    if (count === 0) {
      const target = (sec as any).targetCount;
      const effCount = maxQ > 0 ? maxQ : target;
      if (effCount && effCount > 0) {
        const marks = this.getSectionMarksPerQ(sec) || 1;
        return `${effCount} × ${marks} = ${effCount * marks}`;
      }
      return '';
    }
    const effCount = maxQ > 0 ? Math.min(maxQ, count) : count;
    const marksList = questions.slice(0, effCount).map((q) => Number(q.marks) || 0).filter((m) => m > 0);
    const uniqueMarks = [...new Set(marksList)];
    const marksPerQ = uniqueMarks.length === 1 ? uniqueMarks[0] : (this.getSectionMarksPerQ(sec) || 1);
    const totalMarks = this.getSectionMarks(sec);

    if (uniqueMarks.length <= 1) {
      return `${effCount} × ${marksPerQ} = ${totalMarks}`;
    } else {
      return `${effCount} Qs = ${totalMarks} Marks`;
    }
  }

  getSectionMetaMarksFormula(sec: PaperSection): string {
    if (!sec) return '';
    const questions = sec.questions || [];
    const maxQ = Number((sec as any).maxQuestionsToAnswer) || 0;

    if (questions.length === 0) {
      const marksPerQ = this.getSectionMarksPerQ(sec) || 1;
      if (maxQ > 0) {
        const cleanMax = Number((maxQ * marksPerQ).toFixed(2));
        return `${maxQ} × ${marksPerQ} = ${cleanMax} ${cleanMax === 1 ? 'mark' : 'marks'} (max attemptable)`;
      }
      return `0 × ${marksPerQ} = 0 marks`;
    }

    const effCount = maxQ > 0 ? Math.min(maxQ, questions.length) : questions.length;
    const effectiveQuestions = questions.slice(0, effCount);
    const countsByMark = new Map<number, number>();
    let totalMarks = 0;

    for (const q of effectiveQuestions) {
      const m = Number(q.marks) || 0;
      totalMarks += m;
      countsByMark.set(m, (countsByMark.get(m) || 0) + 1);
    }

    const cleanTotal = Number(totalMarks.toFixed(2));
    const formula = Array.from(countsByMark.entries())
      .map(([mark, qty]) => `${qty} × ${mark}`)
      .join(' + ');
    const unit = cleanTotal === 1 ? 'mark' : 'marks';

    return maxQ > 0
      ? `${formula} = ${cleanTotal} ${unit} (any ${effCount} of ${questions.length})`
      : `${formula} = ${cleanTotal} ${unit}`;
  }

  getOptionLabel(index: number): string {
    const letters = ['(a)', '(b)', '(c)', '(d)', '(e)', '(f)', '(g)', '(h)'];
    return letters[index] || `(${String.fromCharCode(97 + index)})`;
  }

  formatOptionText(opt: any, index: number): string {
    let text =
      typeof opt === 'string'
        ? opt
        : opt?.text || opt?.option_text || opt?.label || opt?.value || '';
    text = (text || '').trim();
    const hasPrefix = /^\(?[a-zA-Z0-9][\.\)\:\-]\s*/.test(text);
    if (hasPrefix) {
      return text;
    }
    return `${this.getOptionLabel(index)} ${text}`;
  }

  isShortInlineOptions(opts: any[]): boolean {
    if (!Array.isArray(opts) || opts.length === 0 || opts.length > 4) return false;
    return opts.every((o) => {
      const txt = typeof o === 'string' ? o : (o?.text || o?.option_text || '');
      return txt.trim().length <= 24;
    });
  }

  getSubQuestionAnswerDisplay(sq: SubQuestionItem): string {
    if (!sq?.answer) return '';
    const idx = (sq.options || []).findIndex(
      (o) => this.cleanOptionDisplay(o).toLowerCase() === this.cleanOptionDisplay(sq.answer).toLowerCase()
    );
    return idx >= 0 ? this.formatOptionText(sq.options[idx], idx) : sq.answer;
  }

  getCorrectAnswerText(q: PaperQuestion, secIdx?: number): string {
    if (Array.isArray(q?.sub_questions) && q.sub_questions.length > 0) {
      return q.sub_questions
        .map((sq, i) => {
          const ansDisplay = this.getSubQuestionAnswerDisplay(sq);
          return `${i + 1}. ${ansDisplay}`;
        })
        .filter((s) => s.trim().length > 3)
        .join('  |  ');
    }
    const qType = String(q?.type || (q as any)?.question_type || '').toLowerCase();
    const isTextBased =
      this.isDescriptiveQuestion(q, secIdx) ||
      ['fill', 'paragraph', 'essay', 'long_answer', 'description'].includes(qType);

    // For descriptive / text-based questions, return plain answer text without (a)/(b) prefix
    if (isTextBased) {
      if (q.answer && typeof q.answer === 'string' && q.answer.trim()) {
        return q.answer.trim();
      }
      if (q.options && q.options.length) {
        const correctOpt =
          q.options.find(
            (o: any) =>
              o.is_correct === 1 ||
              o.is_correct === true ||
              o.is_correct === '1' ||
              o.is_correct === 'true' ||
              o.isCorrect === true ||
              o.isCorrect === 1
          ) || q.options[0];
        const text =
          typeof correctOpt === 'string'
            ? correctOpt
            : correctOpt?.text || correctOpt?.option_text || correctOpt?.label || correctOpt?.value || '';
        return (text || '').trim();
      }
      return '';
    }

    // 1. If options array has a marked correct option
    if (q.options && q.options.length) {
      const correctOptIdx = q.options.findIndex(
        (o: any) =>
          o.is_correct === 1 ||
          o.is_correct === true ||
          o.is_correct === '1' ||
          o.is_correct === 'true' ||
          o.isCorrect === true ||
          o.isCorrect === 1
      );
      if (correctOptIdx >= 0) {
        return this.formatOptionText(q.options[correctOptIdx], correctOptIdx);
      }
    }
    // 2. If q.answer matches an option by value/id/label/text
    if (q.answer && q.options && q.options.length) {
      const ansStr = String(q.answer).trim().toLowerCase();
      const matchIdx = q.options.findIndex((o: any, idx: number) => {
        const oText = (typeof o === 'string' ? o : o.text || o.option_text || o.value || '')
          .trim()
          .toLowerCase();
        const oId = String(o.id || o.option_id || '')
          .trim()
          .toLowerCase();
        const optLetter = this.getOptionLabel(idx)
          .replace(/[\(\)\.]/g, '')
          .trim()
          .toLowerCase();
        return oText === ansStr || oId === ansStr || optLetter === ansStr;
      });
      if (matchIdx >= 0) {
        return this.formatOptionText(q.options[matchIdx], matchIdx);
      }
    }
    // 3. Direct string answer (e.g. descriptive questions or direct answer field)
    if (q.answer && typeof q.answer === 'string' && q.answer.trim()) {
      return q.answer.trim();
    }
    return '';
  }

  getQuestionImageUrl(q: any): string {
    if (!q) return '';
    if (q.image_url && typeof q.image_url === 'string') return q.image_url;
    if (Array.isArray(q.media) && q.media.length > 0) {
      const imgMedia = q.media.find((m: any) => m.media_type === 'image' || (!m.media_type && (m.file_url || m.url)));
      if (imgMedia) {
        return imgMedia.file_url || imgMedia.url || '';
      }
    }
    if (q.raw) {
      if (q.raw.image_url && typeof q.raw.image_url === 'string') return q.raw.image_url;
      if (Array.isArray(q.raw.media) && q.raw.media.length > 0) {
        const imgMedia = q.raw.media.find((m: any) => m.media_type === 'image' || (!m.media_type && (m.file_url || m.url)));
        if (imgMedia) return imgMedia.file_url || imgMedia.url || '';
      }
    }
    return '';
  }

  hasEmbeddedImage(text: string): boolean {
    if (!text) return false;
    return /!\[.*?\]\(.*?\)/.test(text) || /<img\s+[^>]*src=/.test(text);
  }

  hydrateMissingQuestionOptions() {
    // 1. Recover from raw if available
    for (const sec of this.sections) {
      for (const q of sec.questions || []) {
        if ((!q.options || !q.options.length) && q.raw?.options?.length) {
          q.options = q.raw.options;
        }
      }
    }

    // 2. Query questions for any category missing options
    const categoryIds = new Set<string>();
    for (const sec of this.sections) {
      for (const q of sec.questions || []) {
        if (!q.options || !q.options.length) {
          if (q.category_id) categoryIds.add(String(q.category_id));
        }
      }
    }

    categoryIds.forEach((catId) => {
      this.http
        .get<any>(`${API_BASE}/get-questions-details?category_id=${encodeURIComponent(catId)}`)
        .subscribe({
          next: (res) => {
            const arr = Array.isArray(res) ? res : res?.data || [];
            let updated = false;
            for (const raw of arr) {
              const rawId = String(raw.id || raw.question_id || raw._id);
              for (const sec of this.sections) {
                for (const q of sec.questions || []) {
                  if (String(q.id) === rawId && (!q.options || !q.options.length)) {
                    q.options = raw.options || raw.choices || [];
                    if (!q.answer) q.answer = raw.answer || raw.answerText || '';
                    updated = true;
                  }
                }
              }
            }
            if (updated) {
              if (this.showPreviewPaper) {
                this.paginatedPaperPages = this.buildPaginatedPages(false);
              }
              if (this.showPreviewGuide) {
                this.paginatedGuidePages = this.buildPaginatedPages(true);
              }
            }
          },
          error: () => {},
        });
    });
  }

  isDescriptiveQuestion(q: any, secIdx?: number): boolean {
    const sec = secIdx !== undefined && this.sections ? this.sections[secIdx] : null;
    const questionType = String(
      q?.type || q?.question_type || sec?.question_type || ''
    ).toLowerCase();
    // Check explicit descriptive/text-based types first so stored model answers
    // in `q.options` never cause a descriptive question to render as an MCQ.
    if (
      String(sec?.question_type || '').toLowerCase() === 'descriptive' ||
      questionType.includes('descriptive') ||
      questionType.includes('subjective') ||
      ['long_answer', 'short_answer', 'essay', 'paragraph', 'description', 'fill'].includes(questionType)
    ) {
      return true;
    }
    if (q?.options && Array.isArray(q.options) && q.options.length > 0) {
      return false;
    }
    return false;
  }

  private estimateRichTextHeight(rawText: string): number {
    if (!rawText) return 18;
    const matchColRegex = /(Column\s*[-–—]?\s*(?:I|A|1)[^\r\n]*)\r?\n((?:(?:\([a-zA-Z0-9]+\)|[a-zA-Z0-9]+[\.\)])[^\r\n]+\r?\n?)+)\s*(Column\s*[-–—]?\s*(?:II|B|2)[^\r\n]*)\r?\n((?:(?:\([a-zA-Z0-9]+\)|[a-zA-Z0-9]+[\.\)])[^\r\n]+\r?\n?)+)/i;
    const matchMatch = rawText.match(matchColRegex);
    const mdTableRegex = /(\|[^\r\n]+\|\r?\n\|[-:\s|]+\|\r?\n(?:\|[^\r\n]+\|\r?\n?)+)/g;
    const mdTableMatches = [...rawText.matchAll(mdTableRegex)];

    if (matchMatch) {
      const items1 = matchMatch[2].trim().split(/\r?\n/).filter((l: string) => l.trim().length > 0);
      const items2 = matchMatch[4].trim().split(/\r?\n/).filter((l: string) => l.trim().length > 0);
      const rows = Math.max(items1.length, items2.length) + 1;
      const tableHeight = rows * 22;
      const otherText = (rawText.substring(0, matchMatch.index) + rawText.substring((matchMatch.index || 0) + matchMatch[0].length)).trim();
      const otherLines = otherText ? Math.max(1, Math.ceil(otherText.length / 85)) : 0;
      return otherLines * 18 + tableHeight;
    }

    let extraHeight = 0;
    let remaining = rawText;

    if (mdTableMatches.length > 0) {
      for (const m of mdTableMatches) {
        const tableLines = m[1].trim().split(/\r?\n/).filter((l: string) => l.trim().length > 0);
        const rows = Math.max(1, tableLines.length - 1);
        extraHeight += rows * 27 + 16;
      }
      remaining = remaining.replace(mdTableRegex, '\n');
    }

    // Account for fenced code block padding/borders/margin (~32px) and narrower ~68-char code wrap
    const codeMatches = [...remaining.matchAll(/```[a-zA-Z0-9_-]*[ \t]*\r?\n([\s\S]*?)```/g)];
    if (codeMatches.length > 0) {
      for (const cm of codeMatches) {
        extraHeight += 32;
        const codeLines = cm[1].split(/\r?\n/);
        for (const cl of codeLines) {
          extraHeight += Math.max(1, Math.ceil(cl.length / 68)) * 18;
        }
      }
      remaining = remaining.replace(/```[a-zA-Z0-9_-]*[ \t]*\r?\n[\s\S]*?```/g, '');
    }

    const rawLines = remaining.split(/\r?\n/);
    let totalLines = 0;
    let prevBlank = false;
    for (const rawLine of rawLines) {
      const line = rawLine.trim();
      if (!line) {
        if (!prevBlank) {
          totalLines += 0.45;
          prevBlank = true;
        }
      } else {
        totalLines += Math.max(1, Math.ceil(line.length / 76));
        prevBlank = false;
      }
    }
    return Math.ceil(totalLines * 19) + extraHeight;
  }

  private estimateMarkingSchemeHeight(q: PaperQuestion): number {
    const summary = this.getMarkingSchemeSummary(q);
    if (!summary) return 0;
    const total = q?.marking_scheme?.total_marks || q?.marks || 1;
    const unit = total === 1 ? 'Mark' : 'Marks';
    const fullText = `Marking Scheme (${total} ${unit}): ${summary}`;
    const lines = Math.max(1, Math.ceil(fullText.length / 78));
    return lines * 18 + 10;
  }

  estimateQuestionHeight(q: PaperQuestion, sec: PaperSection, isAnswerKey: boolean): number {
    const qText = q?.question || (q as any)?.question_text || (q as any)?.text || '';
    let textHeight = this.estimateRichTextHeight(qText);

    // Account for image height if question has media or markdown image
    const hasImage = !!(
      (q as any)?.image_url ||
      (q as any)?.raw?.image_url ||
      ((q as any)?.media && (q as any).media.length > 0) ||
      /!\[([^\]]*)\]\(([^)]+)\)/.test(qText)
    );
    if (hasImage) {
      textHeight += 195;
    }

    let optionsOrAnsHeight = 0;
    if (!isAnswerKey) {
      const isDescriptive = this.isDescriptiveQuestion(q, this.sections?.indexOf(sec));
      const opts = (!isDescriptive && q?.options && q.options.length > 0)
        ? q.options
        : (q?.raw?.options && !isDescriptive ? q.raw.options : null);
      if (opts && opts.length > 0) {
        const maxOptLen = Math.max(
          ...opts.map((o: any) =>
            (typeof o === 'string' ? o : o?.text || o?.option_text || o?.value || '').length
          )
        );
        if (maxOptLen > 40) {
          // Stacked options: 1 column
          optionsOrAnsHeight = opts.length * 19 + 4;
        } else {
          // 2 column grid
          const rows = Math.ceil(opts.length / 2);
          optionsOrAnsHeight = rows * 19 + 4;
        }
      }
    } else {
      if (Array.isArray(q?.sub_questions) && q.sub_questions.length > 0) {
        const subQHeight = q.sub_questions.reduce((acc, sq) => {
          const sqTextH = this.estimateRichTextHeight(sq?.question || '');
          const sqAnsH = this.estimateRichTextHeight(this.getSubQuestionAnswerDisplay(sq) || 'Answer not set yet');
          return acc + sqTextH + sqAnsH + 6;
        }, 0);
        optionsOrAnsHeight = subQHeight + 8 + this.estimateMarkingSchemeHeight(q);
      } else {
        const ansText = this.getCorrectAnswerText(q, this.sections?.indexOf(sec)) || 'Answer not set yet';
        optionsOrAnsHeight = this.estimateRichTextHeight(ansText) + 8 + this.estimateMarkingSchemeHeight(q);
      }
    }

    return textHeight + optionsOrAnsHeight + 10;
  }

  /**
   * Splits rich Markdown text (questions or answers) into logical blocks so long items
   * can continue cleanly across A4 page boundaries without slicing tables or code blocks.
   */
  private splitMarkdownIntoBlocks(rawText: string): string[] {
    if (!rawText || !rawText.trim()) return [];
    const lines = rawText.split(/\r?\n/);
    const blocks: string[] = [];
    let currentBuf: string[] = [];

    const flushBuf = () => {
      const joined = currentBuf.join('\n').trim();
      if (joined) blocks.push(joined);
      currentBuf = [];
    };

    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      const trimmed = line.trim();

      // 1. Fenced code block: keep intact, or split by lines only if huge (> 24 lines)
      const fenceMatch = trimmed.match(/^```([a-zA-Z0-9_-]*)/);
      if (fenceMatch) {
        flushBuf();
        const lang = fenceMatch[1] || '';
        const codeLines: string[] = [];
        i++;
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(lines[i]);
          i++;
        }
        if (i < lines.length && lines[i].trim().startsWith('```')) i++;

        const MAX_CODE_LINES = 24;
        if (codeLines.length <= MAX_CODE_LINES) {
          blocks.push('```' + lang + '\n' + codeLines.join('\n') + '\n```');
        } else {
          for (let c = 0; c < codeLines.length; c += MAX_CODE_LINES) {
            const slice = codeLines.slice(c, c + MAX_CODE_LINES);
            blocks.push('```' + lang + '\n' + slice.join('\n') + '\n```');
          }
        }
        continue;
      }

      // 2. Markdown table: keep intact as an atomic block
      const nextTrimmed = i + 1 < lines.length ? lines[i + 1].trim() : '';
      const isHeader = trimmed.includes('|') && trimmed.length > 2;
      const isDivider = /^\|?[\s:-]+(?:\|[\s:-]+)+\|?$/.test(nextTrimmed) && nextTrimmed.includes('-');
      if (isHeader && isDivider) {
        flushBuf();
        const tableLines = [line, lines[i + 1]];
        i += 2;
        while (i < lines.length) {
          const rowT = lines[i].trim();
          if (!rowT || !rowT.includes('|')) break;
          tableLines.push(lines[i]);
          i++;
        }
        blocks.push(tableLines.join('\n'));
        continue;
      }

      // 3. Blank line separates paragraph blocks
      if (!trimmed) {
        flushBuf();
        i++;
        continue;
      }

      // 4. Sub-question / OR / bold sub-heading boundary starts a new block
      if (
        currentBuf.length > 0 &&
        /^(?:\*\*)?(?:\([ivxIVX0-9a-zA-Z]+\)|[ivxIVX]+[\.\)]|--\s*OR\s*--|OR$)/.test(trimmed)
      ) {
        flushBuf();
      }

      currentBuf.push(line);
      i++;
    }
    flushBuf();
    return blocks;
  }

  private isAtomicMediaOrTableBlock(blk: string): boolean {
    const t = (blk || '').trim();
    return t.startsWith('```') || (/\|[^\r\n]+\|\r?\n\|[-:\s|]+\|/.test(t));
  }

  private isHeadingLeadBlock(blk: string): boolean {
    const t = (blk || '').trim();
    if (!t || this.isAtomicMediaOrTableBlock(t)) return false;
    const lines = t.split(/\r?\n/).filter((l) => l.trim().length > 0);
    return lines.length <= 2 && (t.endsWith(':') || t.endsWith(':**') || /^(?:\*\*)?(?:\([ivxIVX0-9a-zA-Z]+\)|OR\b)/.test(t));
  }

  private packBlocksAcrossPages(
    blocks: string[],
    currentUsed: number,
    currentCap: number,
    fullPageCap: number
  ): string[] {
    if (!blocks.length) return [];
    const chunks: string[] = [];
    let buf: string[] = [];
    let used = currentUsed;
    let cap = currentCap;

    for (let i = 0; i < blocks.length; i++) {
      const blk = blocks[i];
      const h = this.estimateRichTextHeight(blk) + 6;
      const nextBlk = i + 1 < blocks.length ? blocks[i + 1] : '';
      const keepWithNextH =
        nextBlk && this.isHeadingLeadBlock(blk) && this.isAtomicMediaOrTableBlock(nextBlk)
          ? this.estimateRichTextHeight(nextBlk) + 6
          : 0;

      if (buf.length > 0 && used + h + keepWithNextH > cap) {
        chunks.push(buf.join('\n\n'));
        buf = [blk];
        used = h;
        cap = fullPageCap;
      } else {
        buf.push(blk);
        used += h;
      }
    }
    if (buf.length > 0) {
      chunks.push(buf.join('\n\n'));
    }
    return chunks;
  }

  buildPaginatedPages(isAnswerKey: boolean): PaperPage[] {
    const pages: PaperPage[] = [];

    // Standard A4 height is 297mm = 1122.5px.
    // Inner padding: 14mm top (53px) + 12mm bottom (45px) = 98px.
    // Footer: 24px + 8px margin = 32px.
    // Running header on Page 2+: 30px.
    // Exact usable content height = 1122.5 - 98 - 32 - 30 = 962.5px.
    // 905px provides a safe buffer so questions, marking schemes, and diagrams break cleanly above the footer.
    const USABLE_PAGE_HEIGHT = 905;

    // Estimate Page 1 Examination Header height
    let p1HeaderHeight = 20; // divider + margins
    if (this.instituteNameDisplay && this.instituteNameDisplay.trim()) {
      p1HeaderHeight += 22;
    }
    const metaParts = [
      this.getSelectedDepartmentsDisplay(),
      this.getSelectedTeamsDisplay(),
      this.subject_name,
    ].filter((p) => p && p.trim());
    if (metaParts.length > 0) {
      p1HeaderHeight += 18;
    }
    if (this.title) {
      p1HeaderHeight += 20;
    }
    if (this.formattedExamDate) {
      p1HeaderHeight += 16;
    }
    p1HeaderHeight += 18; // Time / Max Marks row

    const runningHeaderHeight = 0;

    let currentPageItems: PaperPageItem[] = [];
    let currentCapacity = Math.max(400, USABLE_PAGE_HEIGHT - p1HeaderHeight);
    let currentUsedHeight = 0;
    let isFirst = true;

    const commitPage = () => {
      pages.push({
        pageNumber: pages.length + 1,
        totalPages: 1,
        isFirstPage: isFirst,
        items: [...currentPageItems],
      });
      currentPageItems = [];
      isFirst = false;
      currentCapacity = USABLE_PAGE_HEIGHT - runningHeaderHeight;
      currentUsedHeight = 0;
    };

    if (!this.sections || this.sections.length === 0) {
      commitPage();
      pages.forEach((p) => (p.totalPages = pages.length));
      return pages;
    }

    for (let secIdx = 0; secIdx < this.sections.length; secIdx++) {
      const sec = this.sections[secIdx];
      const secName = sec.name || `Section ${String.fromCharCode(65 + secIdx)}`;
      const instructions = this.getSectionSubHeading(sec) || '';
      const instrLines = instructions ? Math.max(1, Math.ceil(instructions.length / 100)) : 0;
      const secHeaderHeight = 18 + (instrLines > 0 ? instrLines * 15 + 4 : 0);

      const questions = sec.questions || [];

      // Calculate first question height for orphan check ("Keep with next")
      let firstQHeight = 26;
      if (questions.length > 0) {
        firstQHeight = this.estimateQuestionHeight(questions[0], sec, isAnswerKey);
      }

      // Check if section header fits on current page WITH its first question
      const neededForSecAndFirstQ =
        secHeaderHeight + (questions.length > 0 ? firstQHeight : 15);
      if (
        currentPageItems.length > 0 &&
        currentUsedHeight + neededForSecAndFirstQ > currentCapacity
      ) {
        commitPage();
      }

      // Add section header
      const secCalc = this.getSectionMarksCalculation(sec);
      currentPageItems.push({
        type: 'section-header',
        sectionIndex: secIdx,
        sectionName: secName,
        sectionSubHeading: instructions,
        sectionCalculation: secCalc,
      });
      currentUsedHeight += secHeaderHeight;

      // Iterate questions
      for (let qIdx = 0; qIdx < questions.length; qIdx++) {
        const q = questions[qIdx];
        const globalNum = this.getGlobalQuestionIndex(secIdx, qIdx);
        const qHeight = this.estimateQuestionHeight(q, sec, isAnswerKey);
        const fullPageCap = USABLE_PAGE_HEIGHT - runningHeaderHeight;

        const onlySectionHeaderOnPage =
          currentPageItems.length === 1 && currentPageItems[0].type === 'section-header';

        const fitsCurrent = currentUsedHeight + qHeight <= currentCapacity;
        const fitsFreshPage = qHeight <= fullPageCap;

        if (fitsCurrent) {
          currentPageItems.push({
            type: 'question',
            sectionIndex: secIdx,
            questionIndex: qIdx,
            globalQuestionIndex: globalNum,
            question: q,
          });
          currentUsedHeight += qHeight;
        } else if (fitsFreshPage && currentPageItems.length > 0 && !onlySectionHeaderOnPage) {
          commitPage();
          currentPageItems.push({
            type: 'question',
            sectionIndex: secIdx,
            questionIndex: qIdx,
            globalQuestionIndex: globalNum,
            question: q,
          });
          currentUsedHeight += qHeight;
        } else {
          // Question + answer is taller than a single page (or > remaining space when it can't fit on 1 page):
          // Split cleanly across pages by logical blocks without mutating q.
          const qText = q?.question || (q as any)?.question_text || (q as any)?.text || '';
          const qBlocks = this.splitMarkdownIntoBlocks(qText);
          const ansText = isAnswerKey
            ? this.getCorrectAnswerText(q, secIdx) || 'Answer not set yet'
            : '';
          const ansBlocks = isAnswerKey ? this.splitMarkdownIntoBlocks(ansText) : [];

          const firstQBlockH = qBlocks.length ? this.estimateRichTextHeight(qBlocks[0]) + 14 : 24;
          if (
            currentPageItems.length > 0 &&
            !onlySectionHeaderOnPage &&
            currentUsedHeight + firstQBlockH > currentCapacity
          ) {
            commitPage();
          }

          // 1. Pack question text blocks across pages
          const qChunks = qBlocks.length
            ? this.packBlocksAcrossPages(qBlocks, currentUsedHeight, currentCapacity, fullPageCap)
            : [qText];

          for (let ci = 0; ci < qChunks.length; ci++) {
            const chunk = qChunks[ci];
            const chunkH = this.estimateRichTextHeight(chunk) + 10;
            const isLastQChunk = ci === qChunks.length - 1;
            const isCont = ci > 0;

            if (isCont) {
              commitPage();
            }

            currentPageItems.push({
              type: 'question',
              sectionIndex: secIdx,
              questionIndex: qIdx,
              globalQuestionIndex: globalNum,
              question: q,
              questionTextOverride: chunk,
              isQuestionContinuation: isCont,
              hideQuestionMedia: !isLastQChunk,
              hideOptions: !isLastQChunk,
              hideAnswer: true,
              hideMarkingScheme: true,
            });
            currentUsedHeight += chunkH;
          }

          // Account for image/options on the last question chunk
          const hasImage = !!(
            (q as any)?.image_url ||
            (q as any)?.raw?.image_url ||
            ((q as any)?.media && (q as any).media.length > 0) ||
            /!\[([^\]]*)\]\(([^)]+)\)/.test(qText)
          );
          if (hasImage) currentUsedHeight += 195;

          if (!isAnswerKey) {
            if (Array.isArray(q?.sub_questions) && q.sub_questions.length > 0) {
              for (const sq of q.sub_questions) {
                const cols = this.isShortInlineOptions(sq.options || []) ? 4 : 2;
                const optRows = sq.options?.length ? Math.ceil(sq.options.length / cols) : 0;
                currentUsedHeight += 20 + optRows * 19 + 6;
              }
            } else {
              const isDesc = this.isDescriptiveQuestion(q, secIdx);
              const opts = !isDesc && q?.options?.length ? q.options : null;
              if (opts?.length) {
                currentUsedHeight += Math.ceil(opts.length / 2) * 19 + 8;
              }
            }
          }

          // 2. Pack answer blocks across pages (Answer Key mode)
          if (isAnswerKey) {
            const msH = this.estimateMarkingSchemeHeight(q);
            const firstAnsH = ansBlocks.length ? this.estimateRichTextHeight(ansBlocks[0]) + 16 : 24;
            const firstAnsNeedsMs = ansBlocks.length <= 1 ? msH : 0;
            if (currentUsedHeight + firstAnsH + firstAnsNeedsMs > currentCapacity) {
              commitPage();
            }

            const ansChunks = ansBlocks.length
              ? this.packBlocksAcrossPages(ansBlocks, currentUsedHeight, currentCapacity, fullPageCap)
              : [ansText];

            for (let ai = 0; ai < ansChunks.length; ai++) {
              const aChunk = ansChunks[ai];
              const isLastAnsChunk = ai === ansChunks.length - 1;
              const aChunkH = this.estimateRichTextHeight(aChunk) + 12 + (isLastAnsChunk ? msH : 0);

              if (ai > 0 || (isLastAnsChunk && currentPageItems.length > 0 && currentUsedHeight + aChunkH > currentCapacity)) {
                commitPage();
              }

              // Attach first answer chunk to the last question chunk if on the same page
              const lastItem = currentPageItems[currentPageItems.length - 1];
              if (
                ai === 0 &&
                lastItem &&
                lastItem.type === 'question' &&
                lastItem.globalQuestionIndex === globalNum &&
                lastItem.hideAnswer
              ) {
                lastItem.hideAnswer = false;
                lastItem.answerTextOverride = aChunk;
                lastItem.isAnswerContinuation = false;
                lastItem.hideMarkingScheme = !isLastAnsChunk;
              } else {
                currentPageItems.push({
                  type: 'question',
                  sectionIndex: secIdx,
                  questionIndex: qIdx,
                  globalQuestionIndex: globalNum,
                  question: q,
                  hideQuestionHeader: true,
                  hideQuestionMedia: true,
                  hideOptions: true,
                  hideAnswer: false,
                  hideMarkingScheme: !isLastAnsChunk,
                  answerTextOverride: aChunk,
                  isAnswerContinuation: ai > 0,
                });
              }
              currentUsedHeight += aChunkH;
            }
          }
        }
      }
    }

    if (currentPageItems.length > 0 || pages.length === 0) {
      commitPage();
    }

    const total = pages.length;
    pages.forEach((p) => (p.totalPages = total));
    return pages;
  }

  previewPaper() {
    this.hydrateMissingQuestionOptions();
    this.paginatedPaperPages = this.buildPaginatedPages(false);
    this.showPreviewPaper = true;
  }

  previewGuide() {
    this.hydrateMissingQuestionOptions();
    this.paginatedGuidePages = this.buildPaginatedPages(true);
    this.showPreviewGuide = true;
  }

  switchToPaperPreview() {
    this.hydrateMissingQuestionOptions();
    this.paginatedPaperPages = this.buildPaginatedPages(false);
    this.showPreviewGuide = false;
    this.showPreviewPaper = true;
  }

  switchToGuidePreview() {
    this.hydrateMissingQuestionOptions();
    this.paginatedGuidePages = this.buildPaginatedPages(true);
    this.showPreviewPaper = false;
    this.showPreviewGuide = true;
  }

  getSectionProgressPct(section: PaperSection): number {
    const target = (section as any).targetCount || 10;
    if (!target) return 0;
    return Math.min(100, Math.round(((section.questions?.length || 0) / target) * 100));
  }

  getGlobalQuestionIndex(secIdx: number, qIdx: number): number {
    let count = 0;
    for (let i = 0; i < secIdx; i++) {
      count += this.sections[i]?.questions?.length || 0;
    }
    return count + qIdx + 1;
  }

  getTotalTargetQuestions(): number {
    return this.sections.reduce((sum, s) => sum + ((s as any).targetCount || 0), 0);
  }

  getStudentDepartment(u: any): string {
    if (u?.department) return u.department;
    if (u?.department_name) return u.department_name;
    const deptId = u?.departmentId || u?.department_id;
    if (deptId && this.departments?.length) {
      const match = this.departments.find((d) => String(d.id) === String(deptId));
      if (match?.name) return match.name;
    }
    if (this.selectedDepartment && this.departments?.length) {
      const match = this.departments.find((d) => String(d.id) === String(this.selectedDepartment));
      if (match?.name) return match.name;
    }
    return '';
  }

  getStudentYear(u: any): string {
    if (u?.team) return u.team;
    if (u?.team_name) return u.team_name;
    const teamId = u?.teamId || u?.team_id;
    if (teamId && this.teams?.length) {
      const match = this.teams.find((t) => String(t.id) === String(teamId));
      if (match?.name) return match.name;
    }
    if (this.selectedTeam && this.teams?.length) {
      const match = this.teams.find((t) => String(t.id) === String(this.selectedTeam));
      if (match?.name) return match.name;
    }
    return '';
  }

  getMarksProgressPct(): number {
    const target = this.totalMarksOverride;
    if (!target) return 0;
    return Math.min(100, Math.round((this.totalPaperMarks / target) * 100));
  }

  getSectionTotalMarks(section: PaperSection): number {
    return this.getSectionMarks(section);
  }

  getAnswerReadyCount(): number {
    let count = 0;
    for (const sec of this.sections) {
      for (const q of sec.questions || []) {
        if (q.answer || (q.options && q.options.some((o: any) => o.is_correct || o.isCorrect))) {
          count++;
        }
      }
    }
    return count;
  }

  getQuestionsNeedingEvaluationCount(): number {
    let count = 0;
    for (const sec of this.sections) {
      for (const q of sec.questions || []) {
        if (
          sec.question_type === 'descriptive' ||
          (!q.answer && (!q.options || !q.options.some((o: any) => o.is_correct || o.isCorrect)))
        ) {
          count++;
        }
      }
    }
    return count;
  }

  printPaperDocument(isAnswerKey: boolean): void {
    const printWin = window.open('', '_blank', 'width=950,height=800');
    if (!printWin) {
      try {
        notify(
          'Please allow popups to download/print the ' +
            (isAnswerKey ? 'answer key' : 'question paper'),
          'info'
        );
      } catch (_) {}
      return;
    }

    const schoolName = (this.instituteNameDisplay || '').trim().toUpperCase() || 'INSTITUTE NAME';
    const dept = (this.getSelectedDepartmentsDisplay() || '').trim().toUpperCase();
    const team = (this.getSelectedTeamsDisplay() || '').trim().toUpperCase();
    const subj = (this.subject_name || '').trim().toUpperCase();
    const metaParts = [dept, team, subj].filter(Boolean);
    const metaLine = metaParts.join(' · ');

    const paperTitle = (this.title || '').trim();
    let docTitle = '';
    if (!paperTitle) {
      docTitle = isAnswerKey ? 'Answer Key' : 'Question Paper';
    } else if (
      paperTitle.toLowerCase().includes('question paper') ||
      paperTitle.toLowerCase().includes('answer key')
    ) {
      docTitle = paperTitle;
    } else {
      docTitle = `${paperTitle} - ${isAnswerKey ? 'Answer Key' : 'Question Paper'}`;
    }

    const testTypeLabel = isAnswerKey
      ? `${(paperTitle || 'QUESTION PAPER').toUpperCase()} (ANSWER KEY)`
      : `${(paperTitle || 'QUESTION PAPER').toUpperCase()}`;

    const durationText =
      this.durationLabel || (this.durationMinutes ? `${this.durationMinutes} Mins` : '0 Mins');
    const maxMarks = this.totalMarksOverride || this.totalPaperMarks || 0;

    const pages = this.buildPaginatedPages(isAnswerKey);

    let pagesHtml = '';
    pages.forEach((page) => {
      let pageHeaderHtml = '';
      if (page.isFirstPage) {
        pageHeaderHtml = `
          <div class="paper-school-name">${schoolName}</div>
          ${metaLine ? `<div class="paper-meta-line">${metaLine}</div>` : ''}
          <div class="paper-test-type">${testTypeLabel}</div>
          ${this.formattedExamDate ? `
          <div class="paper-header-row" style="margin-bottom: 2px;">
            <span>Date: ${this.formattedExamDate}</span>
          </div>` : ''}
          <div class="paper-header-row">
            <span>Time: ${durationText}</span>
            <span>Maximum Marks: ${maxMarks}</span>
          </div>
          <hr class="paper-divider">
        `;
      }

      let itemsHtml = '';
      if (page.items && page.items.length > 0) {
        page.items.forEach((item) => {
          if (item.type === 'section-header') {
            const calcHtml = item.sectionCalculation
              ? `<div class="paper-section-marks-calc">${item.sectionCalculation}</div>`
              : '<div class="paper-section-marks-calc"></div>';
            itemsHtml += `
              <div class="paper-section-heading-wrap">
                <div class="paper-section-spacer"></div>
                <div class="paper-section-heading"><u>${item.sectionName}</u></div>
                ${calcHtml}
              </div>
              ${item.sectionSubHeading ? `<div class="paper-section-instructions">${item.sectionSubHeading}</div>` : ''}
            `;
          } else if (item.type === 'question' && item.question) {
            const q = item.question;
            const qNum = item.globalQuestionIndex;
            const rawQText =
              item.questionTextOverride !== undefined
                ? item.questionTextOverride
                : (q.question || (q as any).question_text || (q as any).text || 'Question text');
            const qText = this.mathService.render(rawQText);
            const marks = !item.isQuestionContinuation ? (q.marks ? `[${q.marks}]` : '[1]') : '';
            const contdPrefix = item.isQuestionContinuation
              ? '<em class="paper-q-contd">(continued) </em>'
              : '';

            let optionsOrAnswerHtml = '';
            if (!isAnswerKey) {
              if (!item.hideOptions && q.sub_questions && q.sub_questions.length > 0) {
                optionsOrAnswerHtml = q.sub_questions
                  .map((sq, sqIdx) => {
                    const colsClass = this.isShortInlineOptions(sq.options || []) ? 'is-inline-4' : '';
                    const sqOptsHtml = (sq.options || [])
                      .map((opt: any, optIdx: number) => {
                        const optFormatted = this.formatOptionText(opt, optIdx);
                        return `<div class="paper-q-option">${this.mathService.render(optFormatted)}</div>`;
                      })
                      .join('');
                    return `
                      <div class="paper-sub-q">
                        <div class="paper-sub-q-text">${sqIdx + 1}. ${this.mathService.render(sq.question || '')}</div>
                        <div class="paper-q-options-grid ${colsClass}">${sqOptsHtml}</div>
                      </div>
                    `;
                  })
                  .join('');
              } else {
                const isDescriptive = this.isDescriptiveQuestion(q, item.sectionIndex);
                if (!item.hideOptions && !isDescriptive && q.options && q.options.length > 0) {
                  const optionsItems = q.options
                    .map((opt: any, optIdx: number) => {
                      const optFormatted = this.formatOptionText(opt, optIdx);
                      return `<div class="paper-q-option">${this.mathService.render(optFormatted)}</div>`;
                    })
                    .join('');
                  optionsOrAnswerHtml = `<div class="paper-q-options-grid">${optionsItems}</div>`;
                }
              }
            } else if (!item.hideAnswer) {
              const msSummary = !item.hideMarkingScheme ? this.getMarkingSchemeSummary(q) : '';
              const msTotal = q.marking_scheme?.total_marks || q.marks || 1;
              const msUnit = msTotal === 1 ? 'Mark' : 'Marks';
              const msHtml = msSummary
                ? `<div class="paper-q-marking-scheme"><span class="ms-preview-title">Marking Scheme (${msTotal} ${msUnit}):</span><span class="ms-preview-text">${this.mathService.render(msSummary)}</span></div>`
                : '';

              let ansBlockHtml = '';
              if (q.sub_questions && q.sub_questions.length > 0 && !item.isAnswerContinuation) {
                ansBlockHtml = q.sub_questions
                  .map((sq, sqIdx) => {
                    const sqAns = this.getSubQuestionAnswerDisplay(sq);
                    const sqAnsHtml = sqAns
                      ? `<span class="ans-value">${this.mathService.render(sqAns)}</span>`
                      : `<em class="no-answer">Answer not set yet</em>`;
                    return `
                      <div class="paper-sub-q">
                        <div class="paper-sub-q-text">${sqIdx + 1}. ${this.mathService.render(sq.question || '')}</div>
                        <div class="paper-q-answer" style="margin-top: 2px;">
                          <span class="ans-badge">Ans:</span>
                          ${sqAnsHtml}
                        </div>
                      </div>
                    `;
                  })
                  .join('');
              } else {
                const ansText =
                  item.answerTextOverride !== undefined
                    ? item.answerTextOverride
                    : this.getCorrectAnswerText(q, item.sectionIndex);
                const ansBadge = item.isAnswerContinuation ? `Q${qNum} Ans (contd.):` : 'Ans:';
                const ansDisplay = ansText
                  ? `<span class="ans-value">${this.mathService.render(ansText)}</span>`
                  : `<em class="no-answer">Answer not set yet</em>`;
                const ansClass = item.isAnswerContinuation ? 'paper-q-answer is-continuation' : 'paper-q-answer';
                ansBlockHtml = `
                  <div class="${ansClass}">
                    <span class="ans-badge">${ansBadge}</span>
                    ${ansDisplay}
                  </div>
                `;
              }

              optionsOrAnswerHtml = `${ansBlockHtml}${msHtml}`;
            }

            const qImgUrl = this.getQuestionImageUrl(q);
            const fullQRaw = q.question || (q as any).question_text || (q as any).text || '';
            const qImgHtml = (!item.hideQuestionMedia && qImgUrl && !this.hasEmbeddedImage(fullQRaw)) ?
              `<div class="paper-q-media" style="margin: 6px 0 8px 28px; text-align: center;"><img src="${qImgUrl}" alt="Question Image" class="paper-question-image" style="max-width: 100%; max-height: 260px; object-fit: contain; display: inline-block;" /></div>` : '';

            const qHeaderHtml = !item.hideQuestionHeader
              ? `<div class="paper-q-header">
                  <span class="paper-q-num">${qNum}.</span>
                  <span class="paper-q-text">${contdPrefix}${qText}</span>
                  ${marks ? `<span class="paper-q-marks">${marks}</span>` : ''}
                </div>`
              : '';

            itemsHtml += `
              <div class="paper-question-item">
                ${qHeaderHtml}
                ${qImgHtml}
                ${optionsOrAnswerHtml}
              </div>
            `;
          }
        });
      } else {
        itemsHtml = '<p style="text-align: center; margin-top: 40px; color: #64748b;">No questions added to this test yet.</p>';
      }

      pagesHtml += `
        <div class="word-page">
          <div class="word-page-inner">
            ${pageHeaderHtml}
            <div class="page-content-flow">
              ${itemsHtml}
            </div>
            <div class="word-page-footer">
              <span class="page-footer-left"></span>
              <span class="page-footer-right">Page ${page.pageNumber} of ${page.totalPages}</span>
            </div>
          </div>
        </div>
      `;
    });

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>${docTitle}</title>
          <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css">
          <style>
            @page {
              size: A4 portrait;
              margin: 0;
            }
            * {
              box-sizing: border-box;
            }
            html, body {
              font-family: 'Times New Roman', Times, serif;
              color: #111;
              line-height: 1.5;
              margin: 0 !important;
              padding: 0 !important;
              background: #eaecf0;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            .word-page {
              width: 210mm;
              min-height: 297mm;
              margin: 24px auto;
              background: #ffffff;
              box-shadow: 0 4px 18px rgba(0,0,0,0.12);
              box-sizing: border-box;
              page-break-after: always;
              break-after: page;
            }
            .word-page-inner {
              padding: 14mm 18mm 12mm 18mm;
              min-height: 297mm;
              display: flex;
              flex-direction: column;
              box-sizing: border-box;
            }
            .page-content-flow {
              flex: 1;
            }
            .page-running-header {
              flex-shrink: 0;
              display: flex;
              justify-content: space-between;
              align-items: center;
              font-size: 11px;
              text-transform: uppercase;
              letter-spacing: 0.05em;
              color: #555;
              padding-bottom: 5px;
              margin-bottom: 12px;
              border-bottom: 1px solid #999;
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            }
            .word-page-footer {
              flex-shrink: 0;
              margin-top: auto;
              padding-top: 8px;
              border-top: 1px solid #d1d5db;
              display: flex;
              justify-content: space-between;
              align-items: center;
              gap: 16px;
              font-size: 11px;
              color: #666;
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            }
            .page-footer-left {
              min-width: 0;
              font-style: italic;
              color: #777;
            }
            .page-footer-right {
              white-space: nowrap;
              flex-shrink: 0;
              font-weight: 600;
              color: #444;
            }
            .paper-school-name {
              text-align: center;
              font-size: 16.5px;
              font-weight: 700;
              letter-spacing: 0.05em;
              margin-bottom: 2px;
              color: #000;
              line-height: 1.25;
            }
            .paper-meta-line {
              text-align: center;
              font-size: 12px;
              color: #333;
              margin-bottom: 2px;
              letter-spacing: 0.03em;
              line-height: 1.25;
            }
            .paper-test-type {
              text-align: center;
              font-size: 13px;
              font-weight: 700;
              margin-bottom: 3px;
              color: #000;
              line-height: 1.25;
            }
            .paper-header-row {
              display: flex;
              justify-content: space-between;
              font-size: 12px;
              font-weight: 600;
              margin-bottom: 3px;
              color: #111;
              line-height: 1.25;
            }
            .paper-divider {
              border: none;
              border-top: 1.5px solid #000;
              margin: 4px 0 10px 0;
            }
            .paper-section-heading-wrap {
              display: flex;
              align-items: center;
              justify-content: space-between;
              margin: 8px 0 2px;
            }
            .paper-section-spacer {
              flex: 1;
            }
            .paper-section-heading {
              flex: 2;
              text-align: center;
              font-size: 13.5px;
              font-weight: 700;
              margin: 0;
              color: #000;
              line-height: 1.25;
            }
            .paper-section-heading u {
              text-decoration: underline;
            }
            .paper-section-marks-calc {
              flex: 1;
              text-align: right;
              font-size: 13px;
              font-weight: 700;
              color: #000;
              white-space: nowrap;
            }
            .paper-section-instructions {
              text-align: center;
              font-size: 12px;
              font-style: italic;
              margin-bottom: 6px;
              color: #333;
              line-height: 1.25;
            }
            .paper-question-item {
              margin-bottom: 8px;
              font-size: 13.5px;
              color: #111;
            }
            .paper-q-header {
              display: flex;
              align-items: flex-start;
              gap: 8px;
              line-height: 1.35;
            }
            .paper-q-num {
              flex-shrink: 0;
              font-weight: 700;
              min-width: 22px;
              font-size: 13.5px;
              color: #000;
            }
            .paper-q-text {
              flex: 1;
              min-width: 0;
              font-size: 13.5px;
              color: #111;
              line-height: 1.35;
              white-space: pre-line;
              word-break: break-word;
            }
            .paper-data-table {
              width: 100%;
              max-width: 580px;
              border-collapse: collapse;
              margin: 6px 0 8px 0;
              font-family: inherit;
              font-size: 13px;
              line-height: 1.35;
            }
            .paper-data-table th,
            .paper-data-table td {
              text-align: left;
              padding: 4px 10px;
              border: 1px solid #444;
              color: #111;
              vertical-align: middle;
              white-space: normal;
              word-break: normal;
              width: auto !important;
            }
            .paper-data-table th {
              font-weight: 700;
              background-color: #f1f5f9;
              color: #000;
              border-bottom: 2px solid #222;
            }
            .paper-match-table {
              width: 100%;
              max-width: 580px;
              border-collapse: collapse;
              margin: 4px 0 6px 0;
              font-family: inherit;
              font-size: 13.5px;
              line-height: 1.35;
            }
            .paper-match-table th {
              text-align: left;
              font-weight: 700;
              padding: 3px 14px 4px 0;
              border-bottom: 1.5px solid #222;
              color: #000;
              width: 50%;
            }
            .paper-match-table td {
              text-align: left;
              padding: 3px 14px 3px 0;
              vertical-align: top;
              color: #111;
              width: 50%;
              white-space: normal;
              word-break: normal;
            }
            .paper-question-image {
              max-width: 100%;
              max-height: 280px;
              object-fit: contain;
              display: block;
              margin: 6px auto;
              border-radius: 2px;
            }
            .paper-q-marks {
              flex-shrink: 0;
              font-weight: 700;
              margin-left: 12px;
              white-space: nowrap;
              color: #000;
              font-size: 13px;
            }
            .paper-q-options-grid {
              display: grid;
              grid-template-columns: repeat(2, 1fr);
              column-gap: 24px;
              row-gap: 2.5px;
              margin-top: 3px;
              margin-left: 28px;
              font-size: 13px;
              line-height: 1.35;
            }
            .paper-sub-q {
              margin: 6px 0 6px 28px;
              font-size: 13px;
              line-height: 1.4;
            }
            .paper-sub-q .paper-q-options-grid {
              margin-left: 16px;
            }
            .paper-q-options-grid.is-inline-4 {
              grid-template-columns: repeat(4, minmax(0, 1fr));
              column-gap: 14px;
            }
            .paper-q-option {
              color: #111;
              word-break: break-word;
            }
            .paper-q-option .katex-display {
              display: inline !important;
              margin: 0 !important;
              text-align: left !important;
              text-align: -webkit-left !important;
            }
            .ans-value .katex-display {
              display: block !important;
              margin: 4px 0 !important;
              text-align: left !important;
            }
            .paper-q-option .katex-display > .katex,
            .paper-q-option .katex-display > .katex > .katex-html {
              display: inline !important;
              text-align: left !important;
              text-align: -webkit-left !important;
              white-space: normal !important;
            }
            .paper-q-answer {
              display: flex;
              align-items: flex-start;
              gap: 6px;
              margin-top: 4px;
              margin-left: 0;
              font-size: 13px;
              line-height: 1.35;
            }
            .paper-q-answer.is-continuation {
              flex-direction: column;
              gap: 4px;
            }
            .ans-badge {
              font-weight: 700;
              color: #000;
              flex-shrink: 0;
            }
            .ans-value {
              flex: 1;
              min-width: 0;
              font-weight: 400;
              color: #000;
              word-break: break-word;
            }
            .no-answer {
              color: #888;
              font-style: italic;
            }
            .paper-q-marking-scheme {
              margin: 4px 0 6px 0;
              font-size: 13px;
              line-height: 1.35;
              color: #000;
              word-break: break-word;
            }
            .ms-preview-title {
              font-weight: 700;
              color: #000;
              margin-right: 4px;
            }
            .ms-preview-text {
              font-weight: 400;
              color: #000;
            }
            .paper-q-contd {
              font-size: 12px;
              color: #64748b;
              font-style: italic;
              margin-right: 4px;
            }
            .paper-code-block {
              display: block;
              margin: 6px 0;
              padding: 8px 11px;
              background: #f8fafc;
              border: 1px solid #cbd5e1;
              border-left: 3px solid #6366f1;
              border-radius: 6px;
              font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
              font-size: 12px;
              line-height: 1.45;
              color: #0f172a;
              white-space: pre-wrap;
              word-break: break-word;
            }
            .paper-inline-code {
              font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
              font-size: 0.9em;
              background: #f1f5f9;
              border: 1px solid #e2e8f0;
              border-radius: 4px;
              padding: 1px 4px;
              color: #0f172a;
            }
            @media print {
              body {
                background: #fff !important;
              }
              .paper-section-heading-wrap,
              .paper-section-instructions,
              .paper-q-header {
                break-after: avoid !important;
                page-break-after: avoid !important;
              }
              .paper-code-block,
              .paper-data-table,
              .paper-match-table,
              .paper-q-marking-scheme,
              .paper-q-media {
                break-inside: avoid !important;
                page-break-inside: avoid !important;
              }
              .paper-q-text,
              .ans-value {
                orphans: 3;
                widows: 3;
              }
              .word-page {
                margin: 0 !important;
                box-shadow: none !important;
                border: none !important;
                width: 210mm !important;
                height: 297mm !important;
                min-height: 297mm !important;
                overflow: hidden !important;
                max-height: 297mm !important;
                page-break-after: always !important;
                break-after: page !important;
              }
              .word-page:last-child {
                page-break-after: auto !important;
                break-after: auto !important;
              }
            }
          </style>
        </head>
        <body>
          ${pagesHtml}
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
      </html>
    `;

    printWin.document.open();
    printWin.document.write(htmlContent);
    printWin.document.close();
  }


  downloadQuestionPaper() {
    this.printPaperDocument(false);
  }

  downloadEvaluationGuide() {
    this.printPaperDocument(true);
  }

  downloadAnswerKey() {
    this.printPaperDocument(true);
  }

  openAddSectionModal() {
    this.newSectionName = '';
    this.newSectionSubHeading = 'Answer all questions.';
    this.newSectionType = 'objective';
    this.newSectionTargetCount = null;
    this.newSectionMaxQuestionsToAnswer = null;
    this.newSectionMarksPerQ = null;
    this.editingSectionIndex = -1;
    this.showAddSectionModal = true;
  }

  openEditSectionModal(secIdx: number) {
    const sec = this.sections[secIdx];
    if (!sec) return;
    this.editingSectionIndex = secIdx;
    this.newSectionName = sec.name;
    this.newSectionSubHeading =
      sec.sub_heading || sec.instructions || this.getSectionSubHeading(sec);
    this.newSectionType = sec.question_type;
    this.newSectionTargetCount = (sec as any).targetCount || null;
    this.newSectionMaxQuestionsToAnswer = (sec as any).maxQuestionsToAnswer || null;
    this.newSectionMarksPerQ = this.getSectionMarksPerQ(sec) || null;
    this.showAddSectionModal = true;
  }

  closeAddSectionModal() {
    this.showAddSectionModal = false;
    this.editingSectionIndex = -1;
    this.newSectionSubHeading = '';
    this.newSectionMaxQuestionsToAnswer = null;
  }

  getSectionSubHeading(sec: PaperSection): string {
    if (sec.sub_heading && sec.sub_heading.trim()) {
      return sec.sub_heading.trim();
    }
    if (sec.instructions && sec.instructions.trim()) {
      return sec.instructions.trim();
    }
    return 'Answer all questions.';
  }

  confirmAddSection() {
    if (!this.newSectionName || !this.newSectionName.trim()) {
      notify('Please enter a section name', 'error');
      return;
    }
    const name = this.newSectionName.trim();
    const subHeading = this.newSectionSubHeading ? this.newSectionSubHeading.trim() : '';

    let maxQToAnswer: number | null = null;
    if (
      this.newSectionMaxQuestionsToAnswer !== null &&
      this.newSectionMaxQuestionsToAnswer !== undefined &&
      String(this.newSectionMaxQuestionsToAnswer).trim() !== ''
    ) {
      maxQToAnswer = Number(this.newSectionMaxQuestionsToAnswer);
      if (!Number.isInteger(maxQToAnswer) || maxQToAnswer < 1) {
        notify('Maximum questions to answer must be a positive whole number', 'error');
        return;
      }
      const existingQCount =
        this.editingSectionIndex >= 0
          ? (this.sections[this.editingSectionIndex]?.questions?.length || 0)
          : 0;
      const upperBound = this.newSectionTargetCount || existingQCount;
      if (upperBound > 0 && maxQToAnswer > upperBound) {
        notify(
          `Maximum questions to answer (${maxQToAnswer}) cannot exceed total questions in section (${upperBound})`,
          'error'
        );
        return;
      }
    }

    if (this.editingSectionIndex >= 0) {
      // Editing existing section
      const sec = this.sections[this.editingSectionIndex];
      const currentCount = sec.questions?.length || 0;
      if (this.newSectionTargetCount && this.newSectionTargetCount < currentCount) {
        notify(
          `Cannot set total questions to ${this.newSectionTargetCount} because ${currentCount} question(s) are already added. Remove extra questions first.`,
          'error'
        );
        return;
      }
      sec.name = name;
      sec.sub_heading = subHeading;
      sec.instructions = subHeading;
      sec.question_type = this.newSectionType;
      sec.targetCount = this.newSectionTargetCount || null;
      sec.maxQuestionsToAnswer = maxQToAnswer;
      sec.marksPerQ = this.newSectionMarksPerQ || null;
      this.markDirty();
      this.closeAddSectionModal();
      notify(`Updated ${name}`, 'success');
      return;
    }
    if (this.sections.some((s) => s.name.toLowerCase() === name.toLowerCase())) {
      notify(`A section named "${name}" already exists`, 'error');
      return;
    }
    const newSec: PaperSection = {
      name,
      sub_heading: subHeading,
      instructions: subHeading,
      question_type: this.newSectionType,
      order_number: this.sections.length + 1,
      questions: [],
      targetCount: this.newSectionTargetCount || null,
      maxQuestionsToAnswer: maxQToAnswer,
      marksPerQ: this.newSectionMarksPerQ || null,
    };
    this.sections.push(newSec as PaperSection);
    this.syncModelCategoriesFromSections();
    this.markDirty();
    this.closeAddSectionModal();
    notify(`Created ${newSec.name}`, 'success');
  }

  toggleSectionCollapse(sec: PaperSection) {
    sec._collapsed = !sec._collapsed;
  }

  onSectionDrop(event: CdkDragDrop<PaperSection[]>) {
    if (this.readOnly || event.previousIndex === event.currentIndex) return;
    moveItemInArray(this.sections, event.previousIndex, event.currentIndex);
    this.sections.forEach((s, i) => (s.order_number = i + 1));
    this.syncModelCategoriesFromSections();
    this.paginatedPaperPages = this.buildPaginatedPages(false);
    this.paginatedGuidePages = this.buildPaginatedPages(true);
    this.markDirty();
  }

  removeSection(index: number) {
    if (index >= 0 && index < this.sections.length) {
      const removed = this.sections.splice(index, 1)[0];
      this.sections.forEach((s, i) => (s.order_number = i + 1));
      this.syncModelCategoriesFromSections();
      this.markDirty();
      notify(`Removed ${removed.name}`, 'info');
    }
  }

  removeQuestionFromSection(secIdx: number, qIdx: number) {
    if (this.sections[secIdx] && this.sections[secIdx].questions) {
      this.sections[secIdx].questions.splice(qIdx, 1);
      this.syncModelCategoriesFromSections();
      this.markDirty();
    }
  }

  // ── Edit Question Methods ──
  openEditQuestionModal(secIdx: number, qIdx: number) {
    const sec = this.sections[secIdx];
    if (!sec || !sec.questions || !sec.questions[qIdx]) return;
    const q = sec.questions[qIdx];
    this.editingQuestionSecIdx = secIdx;
    this.editingQuestionIdx = qIdx;
    this.editQText = q.question || '';
    this.editQMarks = Number(q.marks) || 1;
    this.editQSubQuestions = Array.isArray(q.sub_questions) && q.sub_questions.length > 0
      ? q.sub_questions.map((sq) => ({
          question: sq.question || '',
          options: Array.isArray(sq.options) ? [...sq.options] : ['', '', '', ''],
          answer: sq.answer || '',
          marks: Number(sq.marks) || 1,
        }))
      : [];
    this.editQType = this.editQSubQuestions.length > 0
      ? 'case_study'
      : ((q.options && q.options.length > 0) ? 'choose' : (q.type || 'descriptive'));
    this.editQOptions = (q.options && Array.isArray(q.options))
      ? q.options.map((o: any) => typeof o === 'string' ? o : (o.option_text || o.text || ''))
      : [];
    this.editQAnswer = q.answer || '';
    this.editQMarkingScheme = q.marking_scheme
      ? this.normalizeMarkingScheme(
          JSON.parse(JSON.stringify(q.marking_scheme)),
          this.editQMarks,
          this.editQType === 'choose'
        )
      : null;
    this.editQImageUrl = this.getQuestionImageUrl(q) || '';
    this.cropImageMode = false;
    this.showEditQuestionModal = true;
  }

  closeEditQuestionModal() {
    this.showEditQuestionModal = false;
    this.editingQuestionSecIdx = -1;
    this.editingQuestionIdx = -1;
    this.editQText = '';
    this.editQMarks = 1;
    this.editQOptions = [];
    this.editQSubQuestions = [];
    this.editQAnswer = '';
    this.editQMarkingScheme = null;
    this.editQImageUrl = '';
    this.cropImageMode = false;
    this.cropImageObj = null;
  }

  addEditSubQuestion() {
    this.editQSubQuestions.push({ question: '', options: ['', '', '', ''], answer: '', marks: 1 });
  }

  removeEditSubQuestion(idx: number) {
    if (idx >= 0 && idx < this.editQSubQuestions.length) {
      this.editQSubQuestions.splice(idx, 1);
    }
  }

  addSubQOption(sqIdx: number) {
    this.editQSubQuestions[sqIdx]?.options.push('');
  }

  removeSubQOption(sqIdx: number, optIdx: number) {
    if (this.editQSubQuestions[sqIdx] && optIdx >= 0 && optIdx < this.editQSubQuestions[sqIdx].options.length) {
      this.editQSubQuestions[sqIdx].options.splice(optIdx, 1);
    }
  }

  addEditOption() {
    this.editQOptions.push('');
  }

  removeEditOption(optIdx: number) {
    if (optIdx >= 0 && optIdx < this.editQOptions.length) {
      this.editQOptions.splice(optIdx, 1);
    }
  }

  initEditMarkingScheme() {
    this.editQMarkingScheme = {
      total_marks: Number(this.editQMarks) || 1,
      note: '',
      steps: [{ criterion: '', marks: '1 mark' }]
    };
  }

  addEditMarkingSchemeStep() {
    if (!this.editQMarkingScheme) {
      this.initEditMarkingScheme();
      return;
    }
    if (!Array.isArray(this.editQMarkingScheme.steps)) {
      this.editQMarkingScheme.steps = [];
    }
    this.editQMarkingScheme.steps.push({ criterion: '', marks: '½ mark' });
  }

  removeEditMarkingSchemeStep(stepIdx: number) {
    if (this.editQMarkingScheme?.steps && Array.isArray(this.editQMarkingScheme.steps)) {
      this.editQMarkingScheme.steps.splice(stepIdx, 1);
    }
  }

  removeEditImage() {
    this.editQImageUrl = '';
    this.cropImageMode = false;
    this.cropImageObj = null;
  }

  openImageCropper() {
    if (!this.editQImageUrl) return;
    this.cropImageMode = true;
    this.cropZoom = 100;
    this.cropAction = 'none';
    this.cropCursor = 'crosshair';
    const img = new Image();
    const rawUrl = this.editQImageUrl.trim();
    const isLocalDataOrBlob = rawUrl.startsWith('data:') || rawUrl.startsWith('blob:');
    const isAlreadyProxied = rawUrl.includes('/get-media-content');
    const shouldProxy =
      !isLocalDataOrBlob &&
      !isAlreadyProxied &&
      (rawUrl.includes('storage.googleapis.com/') ||
        rawUrl.includes('/edu/api/uploads/media/') ||
        rawUrl.includes('/uploads/media/'));

    if (!isLocalDataOrBlob) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => {
      this.cropImageObj = img;
      setTimeout(() => {
        const canvas = this.cropCanvasRef?.nativeElement;
        if (!canvas || !this.cropImageObj) return;
        const maxWidth = 620;
        const maxHeight = 400;
        this.cropBaseScale = Math.min(1, maxWidth / img.naturalWidth, maxHeight / img.naturalHeight);
        this.cropScale = this.cropBaseScale * (this.cropZoom / 100);
        canvas.width = Math.max(1, Math.round(img.naturalWidth * this.cropScale));
        canvas.height = Math.max(1, Math.round(img.naturalHeight * this.cropScale));
        this.setDefaultCropRect(canvas);
        this.drawCropCanvas();
      }, 0);
    };
    img.onerror = () => {
      this.cropImageMode = false;
      this.cropImageObj = null;
      notify('Unable to load image for cropping. Please check image CORS or re-upload the image.', 'error');
    };
    img.src = shouldProxy
      ? `${API_BASE}/get-media-content?url=${encodeURIComponent(rawUrl)}`
      : rawUrl;
  }

  private setDefaultCropRect(canvas: HTMLCanvasElement) {
    const padX = Math.round(canvas.width * 0.08);
    const padY = Math.round(canvas.height * 0.08);
    this.cropRect = {
      x: padX,
      y: padY,
      w: Math.max(20, canvas.width - padX * 2),
      h: Math.max(20, canvas.height - padY * 2),
    };
  }

  zoomInCrop() {
    this.setCropZoom(Math.min(250, this.cropZoom + 25));
  }

  zoomOutCrop() {
    this.setCropZoom(Math.max(50, this.cropZoom - 25));
  }

  private setCropZoom(newZoom: number) {
    const canvas = this.cropCanvasRef?.nativeElement;
    const img = this.cropImageObj;
    if (!canvas || !img || newZoom === this.cropZoom) return;

    const oldScale = Math.max(0.001, this.cropScale);
    const imgRect = {
      x: this.cropRect.x / oldScale,
      y: this.cropRect.y / oldScale,
      w: this.cropRect.w / oldScale,
      h: this.cropRect.h / oldScale,
    };

    this.cropZoom = newZoom;
    this.cropScale = this.cropBaseScale * (this.cropZoom / 100);
    canvas.width = Math.max(1, Math.round(img.naturalWidth * this.cropScale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * this.cropScale));

    this.cropRect = {
      x: Math.max(0, Math.min(canvas.width - 16, Math.round(imgRect.x * this.cropScale))),
      y: Math.max(0, Math.min(canvas.height - 16, Math.round(imgRect.y * this.cropScale))),
      w: Math.max(16, Math.min(canvas.width, Math.round(imgRect.w * this.cropScale))),
      h: Math.max(16, Math.min(canvas.height, Math.round(imgRect.h * this.cropScale))),
    };
    this.drawCropCanvas();
  }

  fitCropToScreen() {
    const canvas = this.cropCanvasRef?.nativeElement;
    const img = this.cropImageObj;
    if (!canvas || !img) return;
    this.cropZoom = 100;
    this.cropScale = this.cropBaseScale;
    canvas.width = Math.max(1, Math.round(img.naturalWidth * this.cropScale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * this.cropScale));
    this.cropRect = { x: 0, y: 0, w: canvas.width, h: canvas.height };
    this.drawCropCanvas();
  }

  resetCrop() {
    const canvas = this.cropCanvasRef?.nativeElement;
    const img = this.cropImageObj;
    if (!canvas || !img) return;
    this.cropZoom = 100;
    this.cropScale = this.cropBaseScale;
    canvas.width = Math.max(1, Math.round(img.naturalWidth * this.cropScale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * this.cropScale));
    this.setDefaultCropRect(canvas);
    this.drawCropCanvas();
  }

  autoCrop() {
    const canvas = this.cropCanvasRef?.nativeElement;
    const img = this.cropImageObj;
    if (!canvas || !img) return;

    const scanW = img.naturalWidth;
    const scanH = img.naturalHeight;
    const offscreen = document.createElement('canvas');
    offscreen.width = scanW;
    offscreen.height = scanH;
    const ctx = offscreen.getContext('2d');
    if (!ctx) return;

    try {
      ctx.drawImage(img, 0, 0, scanW, scanH);
      const { data } = ctx.getImageData(0, 0, scanW, scanH);
      let minX = scanW;
      let minY = scanH;
      let maxX = -1;
      let maxY = -1;

      for (let y = 0; y < scanH; y++) {
        for (let x = 0; x < scanW; x++) {
          const i = (y * scanW + x) * 4;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const a = data[i + 3];
          if (a > 15 && (r < 242 || g < 242 || b < 242)) {
            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
          }
        }
      }

      if (maxX <= minX || maxY <= minY) {
        notify('Could not detect distinct diagram margins automatically.', 'info');
        return;
      }

      const pad = 10;
      minX = Math.max(0, minX - pad);
      minY = Math.max(0, minY - pad);
      maxX = Math.min(scanW, maxX + pad);
      maxY = Math.min(scanH, maxY + pad);

      this.cropRect = {
        x: Math.round(minX * this.cropScale),
        y: Math.round(minY * this.cropScale),
        w: Math.max(20, Math.round((maxX - minX) * this.cropScale)),
        h: Math.max(20, Math.round((maxY - minY) * this.cropScale)),
      };
      this.drawCropCanvas();
    } catch {
      notify('Auto Crop is unavailable for this image.', 'info');
    }
  }

  cancelImageCrop() {
    this.cropImageMode = false;
    this.cropAction = 'none';
    this.cropImageObj = null;
  }

  private getCanvasPoint(event: MouseEvent): { x: number; y: number } {
    const canvas = this.cropCanvasRef?.nativeElement;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / Math.max(1, rect.width);
    const scaleY = canvas.height / Math.max(1, rect.height);
    return {
      x: Math.max(0, Math.min(canvas.width, (event.clientX - rect.left) * scaleX)),
      y: Math.max(0, Math.min(canvas.height, (event.clientY - rect.top) * scaleY)),
    };
  }

  private getHandlePoints(r: { x: number; y: number; w: number; h: number }): Array<{ key: 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w'; x: number; y: number; cursor: string }> {
    const mx = r.x + r.w / 2;
    const my = r.y + r.h / 2;
    return [
      { key: 'nw', x: r.x, y: r.y, cursor: 'nwse-resize' },
      { key: 'n', x: mx, y: r.y, cursor: 'ns-resize' },
      { key: 'ne', x: r.x + r.w, y: r.y, cursor: 'nesw-resize' },
      { key: 'e', x: r.x + r.w, y: my, cursor: 'ew-resize' },
      { key: 'se', x: r.x + r.w, y: r.y + r.h, cursor: 'nwse-resize' },
      { key: 's', x: mx, y: r.y + r.h, cursor: 'ns-resize' },
      { key: 'sw', x: r.x, y: r.y + r.h, cursor: 'nesw-resize' },
      { key: 'w', x: r.x, y: my, cursor: 'ew-resize' },
    ];
  }

  private hitTestCrop(pt: { x: number; y: number }): { action: 'create' | 'move' | 'nw' | 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w'; cursor: string } {
    const r = this.cropRect;
    if (r.w > 4 && r.h > 4) {
      const hitRadius = 10;
      for (const h of this.getHandlePoints(r)) {
        if (Math.abs(pt.x - h.x) <= hitRadius && Math.abs(pt.y - h.y) <= hitRadius) {
          return { action: h.key, cursor: h.cursor };
        }
      }
      if (pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h) {
        return { action: 'move', cursor: 'move' };
      }
    }
    return { action: 'create', cursor: 'crosshair' };
  }

  onCropMouseDown(event: MouseEvent) {
    if (!this.cropImageMode) return;
    const pt = this.getCanvasPoint(event);
    const hit = this.hitTestCrop(pt);
    this.cropAction = hit.action;
    this.cropCursor = hit.cursor;
    this.cropStartX = pt.x;
    this.cropStartY = pt.y;
    this.cropDragStartRect = { ...this.cropRect };
    if (hit.action === 'create') {
      this.cropRect = { x: pt.x, y: pt.y, w: 0, h: 0 };
      this.drawCropCanvas();
    }
  }

  onCropMouseMove(event: MouseEvent) {
    if (!this.cropImageMode) return;
    const canvas = this.cropCanvasRef?.nativeElement;
    if (!canvas) return;
    const pt = this.getCanvasPoint(event);

    if (this.cropAction === 'none') {
      this.cropCursor = this.hitTestCrop(pt).cursor;
      return;
    }

    const dx = pt.x - this.cropStartX;
    const dy = pt.y - this.cropStartY;
    const start = this.cropDragStartRect;
    const minSize = 16;

    if (this.cropAction === 'move') {
      const nx = Math.max(0, Math.min(canvas.width - start.w, start.x + dx));
      const ny = Math.max(0, Math.min(canvas.height - start.h, start.y + dy));
      this.cropRect = { x: nx, y: ny, w: start.w, h: start.h };
    } else if (this.cropAction === 'create') {
      this.cropRect = {
        x: Math.min(this.cropStartX, pt.x),
        y: Math.min(this.cropStartY, pt.y),
        w: Math.abs(pt.x - this.cropStartX),
        h: Math.abs(pt.y - this.cropStartY),
      };
    } else {
      let left = start.x;
      let top = start.y;
      let right = start.x + start.w;
      let bottom = start.y + start.h;

      if (this.cropAction.includes('w')) left = Math.max(0, Math.min(right - minSize, start.x + dx));
      if (this.cropAction.includes('e')) right = Math.min(canvas.width, Math.max(left + minSize, start.x + start.w + dx));
      if (this.cropAction.includes('n')) top = Math.max(0, Math.min(bottom - minSize, start.y + dy));
      if (this.cropAction.includes('s')) bottom = Math.min(canvas.height, Math.max(top + minSize, start.y + start.h + dy));

      this.cropRect = { x: left, y: top, w: right - left, h: bottom - top };
    }
    this.drawCropCanvas();
  }

  onCropMouseUp() {
    this.cropAction = 'none';
  }

  private drawCropCanvas() {
    const canvas = this.cropCanvasRef?.nativeElement;
    const img = this.cropImageObj;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    // Dim area outside selection
    ctx.fillStyle = 'rgba(15, 23, 42, 0.48)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (this.cropRect.w > 2 && this.cropRect.h > 2) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(this.cropRect.x, this.cropRect.y, this.cropRect.w, this.cropRect.h);
      ctx.clip();
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      ctx.restore();

      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth = 2;
      ctx.strokeRect(this.cropRect.x, this.cropRect.y, this.cropRect.w, this.cropRect.h);

      // 8 resize handles (4 corners + 4 edge midpoints)
      const handleSize = 9;
      const half = handleSize / 2;
      for (const h of this.getHandlePoints(this.cropRect)) {
        const hx = Math.max(half, Math.min(canvas.width - half, h.x)) - half;
        const hy = Math.max(half, Math.min(canvas.height - half, h.y)) - half;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(hx, hy, handleSize, handleSize);
        ctx.strokeStyle = '#2563eb';
        ctx.lineWidth = 1.75;
        ctx.strokeRect(hx, hy, handleSize, handleSize);
      }
    }
  }

  applyImageCrop() {
    const img = this.cropImageObj;
    if (!img || this.cropRect.w < 10 || this.cropRect.h < 10) {
      notify('Please drag to select a valid crop area first.', 'error');
      return;
    }

    const srcX = Math.max(0, Math.round(this.cropRect.x / this.cropScale));
    const srcY = Math.max(0, Math.round(this.cropRect.y / this.cropScale));
    const srcW = Math.min(img.naturalWidth - srcX, Math.round(this.cropRect.w / this.cropScale));
    const srcH = Math.min(img.naturalHeight - srcY, Math.round(this.cropRect.h / this.cropScale));
    if (srcW < 5 || srcH < 5) {
      notify('Selected crop area is too small.', 'error');
      return;
    }

    const offscreen = document.createElement('canvas');
    offscreen.width = srcW;
    offscreen.height = srcH;
    const offCtx = offscreen.getContext('2d');
    if (!offCtx) return;
    offCtx.drawImage(img, srcX, srcY, srcW, srcH, 0, 0, srcW, srcH);

    this.cropApplying = true;
    try {
      offscreen.toBlob((blob) => {
        if (!blob) {
          this.cropApplying = false;
          notify('Failed to generate cropped image.', 'error');
          return;
        }
        const croppedFile = new File([blob], `cropped_diagram_${Date.now()}.png`, { type: 'image/png' });
        const formData = new FormData();
        formData.append('file', croppedFile);
        formData.append('media_type', 'image');

        this.http.post<any>(`${API_BASE}/questions/upload-media`, formData).subscribe({
          next: (res) => {
            this.cropApplying = false;
            if (res && res.status && res.data) {
              this.editQImageUrl = res.data.url || res.data.file_url || '';
              this.cropImageMode = false;
              this.cropImageObj = null;
              notify('Cropped image uploaded successfully', 'success');
            } else {
              notify(res?.statusMessage || 'Failed to upload cropped image.', 'error');
            }
          },
          error: () => {
            this.cropApplying = false;
            notify('Failed to upload cropped image. Please try again.', 'error');
          }
        });
      }, 'image/png');
    } catch {
      this.cropApplying = false;
      notify('Cannot export cropped image due to browser CORS restrictions on the image URL.', 'error');
    }
  }

  onEditImageFileSelected(event: any) {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;
    const file = input.files[0];
    if (!file.type.startsWith('image/')) {
      notify('Please select a valid image file (PNG, JPG, JPEG, WEBP, etc.)', 'error');
      input.value = '';
      return;
    }

    this.editQUploadingImage = true;
    const formData = new FormData();
    formData.append('file', file);
    formData.append('media_type', 'image');

    this.http.post<any>(`${API_BASE}/questions/upload-media`, formData).subscribe({
      next: (res) => {
        this.editQUploadingImage = false;
        if (res && res.status && res.data) {
          this.editQImageUrl = res.data.url || res.data.file_url || '';
          notify('Image uploaded successfully', 'success');
        } else {
          const reader = new FileReader();
          reader.onload = (e: any) => {
            this.editQImageUrl = e.target.result;
          };
          reader.readAsDataURL(file);
          notify('Image selected', 'info');
        }
      },
      error: () => {
        this.editQUploadingImage = false;
        const reader = new FileReader();
        reader.onload = (e: any) => {
          this.editQImageUrl = e.target.result;
        };
        reader.readAsDataURL(file);
        notify('Image loaded', 'info');
      }
    });
    input.value = '';
  }

  saveEditedQuestion() {
    if (this.editingQuestionSecIdx < 0 || this.editingQuestionIdx < 0) return;
    const sec = this.sections[this.editingQuestionSecIdx];
    if (!sec || !sec.questions || !sec.questions[this.editingQuestionIdx]) return;
    const q = sec.questions[this.editingQuestionIdx];

    q.question = this.editQText.trim();
    q.marks = Number(this.editQMarks) || 1;
    if (this.editQType === 'case_study') {
      q.type = 'case_study';
      q.options = [];
      q.sub_questions = this.editQSubQuestions
        .filter((sq) => (sq.question || '').trim().length > 0)
        .map((sq) => ({
          question: sq.question.trim(),
          options: (sq.options || []).map((o) => (o || '').trim()).filter((o) => o.length > 0),
          answer: (sq.answer || '').trim(),
          marks: Number(sq.marks) || 1,
        }));
      q.answer = this.getCorrectAnswerText(q, this.editingQuestionSecIdx);
    } else {
      q.sub_questions = undefined;
      const validOpts = this.editQOptions.map((o) => (o || '').trim()).filter((o) => o.length > 0);
      q.options = validOpts;
      if (validOpts.length > 0) {
        q.type = 'choose';
      } else {
        q.type = this.editQType === 'choose' ? 'descriptive' : this.editQType;
      }
      q.answer = this.editQAnswer.trim();
      if (validOpts.length > 0 && q.answer) {
        q.options = validOpts.map((optStr) => {
          const isMatch = q.answer.toLowerCase() === optStr.toLowerCase() ||
            (optStr.length > 2 && q.answer.toLowerCase().includes(optStr.toLowerCase())) ||
            (q.answer.length > 2 && optStr.toLowerCase().includes(q.answer.toLowerCase()));
          return {
            text: optStr,
            option_text: optStr,
            is_correct: isMatch,
            isCorrect: isMatch
          };
        });
      }
    }
    if (q.answer) {
      this.hasUploadedOrGeneratedAnswerKey = true;
    }
    (q as any).image_url = this.editQImageUrl;
    if ((q as any).media && Array.isArray((q as any).media)) {
      if (this.editQImageUrl) {
        (q as any).media = [{ media_type: 'image', file_url: this.editQImageUrl, url: this.editQImageUrl }];
      } else {
        (q as any).media = [];
      }
    } else if (this.editQImageUrl) {
      (q as any).media = [{ media_type: 'image', file_url: this.editQImageUrl, url: this.editQImageUrl }];
    }

    if (this.editQMarkingScheme) {
      const cleanedSteps = (this.editQMarkingScheme.steps || [])
        .map((s) => ({
          criterion: String(s.criterion || '').trim(),
          marks: String(s.marks || '').trim()
        }))
        .filter((s) => s.criterion.length > 0);
      const cleanedNote = String(this.editQMarkingScheme.note || '').trim();
      q.marking_scheme = (cleanedSteps.length > 0 || cleanedNote.length > 0)
        ? {
            total_marks: q.marks,
            note: cleanedNote,
            steps: cleanedSteps
          }
        : null;
    }

    this.markDirty();
    this.closeEditQuestionModal();
    if (this.showPreviewPaper) {
      this.paginatedPaperPages = this.buildPaginatedPages(false);
    }
    if (this.showPreviewGuide) {
      this.paginatedGuidePages = this.buildPaginatedPages(true);
    }
    notify('Question updated successfully', 'success');
  }

  getOptionLetter(idx: number): string {
    return String.fromCharCode(65 + idx);
  }

  trackByIndex(index: number, item: any): any {
    return index;
  }

  // ── Upload Existing Question Paper Methods ──
  openUploadPaperModal() {
    this.uploadPaperFile = null;
    this.uploadPaperFileName = '';
    this.uploadPaperFileSize = '';
    this.uploadPaperDragging = false;
    this.uploadPaperLoading = false;
    this.uploadPaperProgressStep = '';
    this.uploadPaperError = '';
    this.resetUploadPaperProgress();
    this.showUploadPaperModal = true;
  }

  private resetUploadPaperProgress() {
    this.uploadPaperTotalQuestions = 0;
    this.uploadPaperCompletedQuestions = 0;
    this.uploadPaperTotalBatches = 0;
    this.uploadPaperCurrentBatch = 0;
    this.uploadPaperPercent = 0;
    this.uploadPaperTokensUsed = 0;
    this.uploadPaperSectionProgress = [];
  }

  closeUploadPaperModal() {
    if (this.uploadPaperLoading) {
      this.uploadPaperCancelled = true;
      this.cancelUploadPaper$.next();
      if (this.currentExtractionId) {
        this.http.post(`${API_BASE}/cancel-paper-extraction`, {
          extraction_id: this.currentExtractionId,
        }).subscribe({ error: () => {} });
      }
      this.uploadPaperLoading = false;
      this.showUploadPaperModal = false;
      this.uploadPaperFile = null;
      this.uploadPaperFileName = '';
      this.uploadPaperFileSize = '';
      this.uploadPaperProgressStep = '';
      this.uploadPaperError = '';
      this.resetUploadPaperProgress();
      notify('Extraction stopped. Nothing was saved.', 'info');
      return;
    }
    this.showUploadPaperModal = false;
    this.uploadPaperFile = null;
    this.uploadPaperFileName = '';
    this.uploadPaperFileSize = '';
    this.uploadPaperDragging = false;
    this.uploadPaperProgressStep = '';
    this.uploadPaperError = '';
    this.resetUploadPaperProgress();
  }

  onPaperFileSelected(event: any) {
    const file = event?.target?.files?.[0];
    if (file) {
      this.handlePaperFile(file);
    }
  }

  onPaperFileDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.uploadPaperDragging = true;
  }

  onPaperFileDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.uploadPaperDragging = false;
  }

  onPaperFileDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.uploadPaperDragging = false;
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      this.handlePaperFile(file);
    }
  }

  private handlePaperFile(file: File) {
    const validExtensions = ['.pdf', '.png', '.jpg', '.jpeg', '.webp'];
    const lowerName = (file.name || '').toLowerCase();
    const isValid = validExtensions.some((ext) => lowerName.endsWith(ext));
    if (!isValid) {
      notify('Please upload a PDF or image file (.pdf, .png, .jpg, .jpeg)', 'error');
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      notify('File size must not exceed 20MB', 'error');
      return;
    }

    this.uploadPaperFile = file;
    this.uploadPaperFileName = file.name;
    const sizeMb = file.size / (1024 * 1024);
    this.uploadPaperFileSize = sizeMb >= 1 ? `${sizeMb.toFixed(2)} MB` : `${Math.round(file.size / 1024)} KB`;
    this.uploadPaperError = '';
  }

  removeSelectedPaperFile() {
    if (this.uploadPaperLoading) return;
    this.uploadPaperFile = null;
    this.uploadPaperFileName = '';
    this.uploadPaperFileSize = '';
    this.uploadPaperError = '';
  }

  async startAIPaperExtraction() {
    if (!this.uploadPaperFile) {
      notify('Please select a question paper file to upload', 'error');
      return;
    }
    if (!this.institute) {
      notify('Please select an Institute first', 'error');
      return;
    }

    this.uploadPaperLoading = true;
    this.uploadPaperCancelled = false;
    this.currentExtractionId = `ext_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    this.uploadPaperError = '';
    this.resetUploadPaperProgress();
    this.uploadPaperProgressStep = 'Detecting sections and counting total questions...';

    try {
      // ── Phase 1: Scan Paper Structure ──
      const effectiveTitleBeforeScan = (this.title || this.selectedQuestionPaperTitle || '').trim();
      const scanForm = new FormData();
      scanForm.append('file', this.uploadPaperFile);
      scanForm.append('institute_id', this.institute);
      scanForm.append('user_id', this.getCurrentUserId() || '');
      scanForm.append('qa_session_key', this.qaSessionKey);
      if (effectiveTitleBeforeScan) scanForm.append('paper_title', effectiveTitleBeforeScan);
      if (this.subject_name) scanForm.append('subject_name', this.subject_name);

      const scanRes = await firstValueFrom(
        this.http.post<any>(`${API_BASE}/scan-paper-structure`, scanForm).pipe(takeUntil(this.cancelUploadPaper$))
      );
      if (this.uploadPaperCancelled) return;
      if (!scanRes?.status || !scanRes?.data?.sections?.length) {
        throw new Error(scanRes?.statusMessage || 'No sections detected in the uploaded file.');
      }

      this.uploadPaperTokensUsed += Number(scanRes.data?.usage?.total_tokens || 0);
      const scannedSections = scanRes.data.sections;
      const flatTargets: Array<{ sectionIdx: number; section: string; q_num: string }> = [];

      scannedSections.forEach((sec: any, sIdx: number) => {
        const qNums: string[] = sec.question_numbers || [];
        this.uploadPaperSectionProgress.push({
          name: sec.name || `Section ${String.fromCharCode(65 + sIdx)}`,
          total: qNums.length,
          completed: 0,
          status: 'pending',
        });
        qNums.forEach((qNum) => {
          flatTargets.push({
            sectionIdx: sIdx,
            section: sec.name || `Section ${String.fromCharCode(65 + sIdx)}`,
            q_num: String(qNum),
          });
        });
      });

      if (!flatTargets.length) {
        throw new Error('No questions detected in the uploaded file.');
      }

      // ── Phase 2: Extract 10 Questions per Batch ──
      const BATCH_SIZE = 10;
      const batches: typeof flatTargets[] = [];
      for (let i = 0; i < flatTargets.length; i += BATCH_SIZE) {
        batches.push(flatTargets.slice(i, i + BATCH_SIZE));
      }

      this.uploadPaperTotalQuestions = flatTargets.length;
      this.uploadPaperTotalBatches = batches.length;

      const mergedSectionsMap = new Map<string, any>();

      for (let bIdx = 0; bIdx < batches.length; bIdx++) {
        if (this.uploadPaperCancelled) break;
        const batch = batches[bIdx];
        const startQ = bIdx * BATCH_SIZE + 1;
        const endQ = startQ + batch.length - 1;
        this.uploadPaperCurrentBatch = bIdx + 1;
        this.uploadPaperProgressStep =
          batches.length > 1
            ? `Batch ${bIdx + 1} of ${batches.length} · Extracting Questions ${startQ}–${endQ}...`
            : `Extracting ${flatTargets.length} question${flatTargets.length === 1 ? '' : 's'}...`;

        batch.forEach((t) => {
          const secProg = this.uploadPaperSectionProgress[t.sectionIdx];
          if (secProg && secProg.status === 'pending') {
            secProg.status = 'in_progress';
          }
        });

        const batchForm = new FormData();
        const effectiveBatchTitle =
          (this.title || this.selectedQuestionPaperTitle || scanRes.data?.title || '').trim();
        batchForm.append('file', this.uploadPaperFile);
        batchForm.append('institute_id', this.institute);
        batchForm.append('user_id', this.getCurrentUserId() || '');
        batchForm.append('qa_session_key', this.qaSessionKey);
        if (effectiveBatchTitle) batchForm.append('paper_title', effectiveBatchTitle);
        if (this.subject_id) batchForm.append('subject_id', this.subject_id);
        if (this.subject_name) batchForm.append('subject_name', this.subject_name);
        batchForm.append(
          'target_questions',
          JSON.stringify(batch.map((t) => ({ section: t.section, q_num: t.q_num })))
        );

        batchForm.append('extraction_id', this.currentExtractionId);
        const batchRes = await firstValueFrom(
          this.http.post<any>(`${API_BASE}/extract-questions-from-paper`, batchForm).pipe(takeUntil(this.cancelUploadPaper$))
        );
        if (this.uploadPaperCancelled) break;
        if (!batchRes?.status || !batchRes?.data?.sections) {
          throw new Error(batchRes?.statusMessage || `Failed extracting Questions ${startQ}–${endQ}.`);
        }

        this.uploadPaperTokensUsed += Number(batchRes.data?.usage?.total_tokens || 0);

        for (const sec of batchRes.data.sections) {
          const key = sec.name || 'Section';
          const existing = mergedSectionsMap.get(key);
          if (!existing) {
            mergedSectionsMap.set(key, { ...sec, questions: [...(sec.questions || [])] });
          } else {
            existing.questions.push(...(sec.questions || []));
            existing.targetCount = existing.questions.length;
          }
        }

        batch.forEach((t) => {
          const secProg = this.uploadPaperSectionProgress[t.sectionIdx];
          if (secProg) {
            secProg.completed = Math.min(secProg.total, secProg.completed + 1);
            secProg.status = secProg.completed >= secProg.total ? 'done' : 'in_progress';
          }
        });

        this.uploadPaperCompletedQuestions = Math.min(
          this.uploadPaperTotalQuestions,
          this.uploadPaperCompletedQuestions + batch.length
        );
        this.uploadPaperPercent = this.uploadPaperTotalQuestions
          ? Math.round((this.uploadPaperCompletedQuestions / this.uploadPaperTotalQuestions) * 100)
          : 100;
      }

      if (this.uploadPaperCancelled) return;
      const extractedSections = Array.from(mergedSectionsMap.values());
      if (!extractedSections.length) {
        this.uploadPaperLoading = false;
        notify('No questions detected in the uploaded file.', 'error');
        return;
      }

      this.isUploadedPaper = true;
      this.hasUploadedOrGeneratedAnswerKey = false;

      // Automatically generate template with extracted sections & questions
      this.sections = extractedSections.map((sec: any, idx: number) => {
        const rawSecType = String(sec.question_type || '').toLowerCase();
        const secQuestions = (sec.questions || []).map((q: any) => {
          const rawQType = String(q.type || q.question_type || rawSecType || 'descriptive').toLowerCase();
          const isExplicitDescriptive =
            rawQType.includes('descriptive') ||
            rawQType.includes('subjective') ||
            ['long_answer', 'short_answer', 'essay', 'paragraph', 'description', 'fill'].includes(rawQType);
          const hasOpts = Array.isArray(q.options) && q.options.length > 0;
          return {
            id: q.id,
            question: q.question,
            type: isExplicitDescriptive ? rawQType : (hasOpts ? 'choose' : (q.type || sec.question_type || 'descriptive')),
            marks: Number(q.marks) || 1,
            category_id: q.category_id,
            category_name: q.category_name,
            options: isExplicitDescriptive ? [] : (q.options || []),
            sub_questions: Array.isArray(q.sub_questions) && q.sub_questions.length > 0 ? q.sub_questions : undefined,
            answer: q.answer || '',
            image_url: q.image_url || (q.media && q.media[0] ? (q.media[0].file_url || q.media[0].url) : ''),
            media: q.media || (q.image_url ? [{ media_type: 'image', file_url: q.image_url, url: q.image_url }] : [])
          };
        });
        const hasObjectiveOptions = secQuestions.some((q: any) => q.options && q.options.length > 0);
        const resolvedSecType = rawSecType === 'descriptive'
          ? 'descriptive'
          : (hasObjectiveOptions ? 'objective' : (sec.question_type || 'descriptive'));

        const rawMaxQ = Number(sec.max_questions_to_answer ?? sec.maxQuestionsToAnswer) || null;
        const maxQuestionsToAnswer =
          rawMaxQ && rawMaxQ > 0 && rawMaxQ < secQuestions.length ? rawMaxQ : null;

        return {
          name: sec.name || `Section ${String.fromCharCode(65 + idx)}`,
          sub_heading: sec.sub_heading || sec.instructions || 'Answer all questions.',
          instructions: sec.instructions || sec.sub_heading || 'Answer all questions.',
          question_type: resolvedSecType,
          order_number: idx + 1,
          targetCount: sec.targetCount || secQuestions.length || null,
          maxQuestionsToAnswer,
          marksPerQ: sec.marksPerQ || null,
          questions: secQuestions
        };
      });

      // Set test name/title if not already filled
      if ((!this.title || !this.title.trim()) && scanRes.data.title) {
        this.title = scanRes.data.title;
      }

      // Set total marks override
      if (scanRes.data.total_marks) {
        this.totalMarksOverride = Number(scanRes.data.total_marks);
      } else {
        this.totalMarksOverride = this.totalPaperMarks;
      }

      this.syncModelCategoriesFromSections();
      this.markDirty();
      this.paginatedPaperPages = this.buildPaginatedPages(false);
      this.paginatedGuidePages = this.buildPaginatedPages(true);

      const totalQs = this.uploadPaperCompletedQuestions || this.totalPaperQuestionsCount;
      this.uploadPaperLoading = false;
      this.closeUploadPaperModal();

      notify(
        `Question paper template created successfully! Detected ${totalQs} questions across ${this.sections.length} sections.`,
        'success'
      );
    } catch (err: any) {
      if (this.uploadPaperCancelled || err?.name === 'EmptyError') {
        return;
      }
      this.uploadPaperLoading = false;
      this.uploadPaperError =
        err?.error?.statusMessage ||
        err?.error?.error ||
        err?.error?.message ||
        err?.message ||
        'Failed to extract questions using AI. Please verify the file and try again.';
    }
  }

  private prefillAnswerGenerationContext() {
    this.generateAnsTopic = this.subject_name || '';

    const inst = (this.institutes || []).find(
      (i: any) => String(i.id) === String(this.institute)
    );
    const rawIndustry = String(
      inst?.industry_type || inst?.industry_sector || (inst as any)?.industry || ''
    ).trim();

    this.generateAnsIndustry = rawIndustry;

    const lowerInd = rawIndustry.toLowerCase();
    const isEducation =
      lowerInd.includes('school') ||
      lowerInd.includes('college') ||
      lowerInd.includes('education') ||
      lowerInd.includes('university') ||
      lowerInd.includes('academy');

    if (isEducation) {
      this.generateAnsTargetUsers = 'Students';
    } else if (rawIndustry) {
      this.generateAnsTargetUsers = 'Employees or Trainee';
    } else {
      this.generateAnsTargetUsers = '';
    }
  }

  // ── Answer Key Management Methods ──
  openAnswerKeyModal() {
    if (!this.sections || !this.sections.length || this.totalPaperQuestionsCount === 0) {
      notify('Please add or upload questions before managing the answer key', 'info');
      return;
    }
    this.prefillAnswerGenerationContext();
    this.answerKeyModalStep = 'choose';
    this.uploadAnswerKeyFile = null;
    this.uploadAnswerKeyFileName = '';
    this.uploadAnswerKeyFileSize = '';
    this.uploadAnswerKeyDragging = false;
    this.uploadAnswerKeyLoading = false;
    this.uploadAnswerKeyProgressStep = '';
    this.uploadAnswerKeyError = '';
    this.generateAnswersLoading = false;
    this.generateAnswersProgressStep = '';
    this.generateAnswersError = '';
    this.resetGenerateAnswersProgress();
    this.showAnswerKeyModal = true;
  }

  private resetGenerateAnswersProgress() {
    this.generateAnswersTotalQuestions = 0;
    this.generateAnswersCompletedQuestions = 0;
    this.generateAnswersTotalBatches = 0;
    this.generateAnswersCurrentBatch = 0;
    this.generateAnswersPercent = 0;
    this.generateAnswersSectionProgress = [];
  }

  closeAnswerKeyModal() {
    if (this.uploadAnswerKeyLoading || this.generateAnswersLoading) return;
    this.showAnswerKeyModal = false;
    this.uploadAnswerKeyFile = null;
    this.uploadAnswerKeyFileName = '';
    this.uploadAnswerKeyFileSize = '';
    this.uploadAnswerKeyDragging = false;
    this.uploadAnswerKeyProgressStep = '';
    this.uploadAnswerKeyError = '';
    this.generateAnswersProgressStep = '';
    this.generateAnswersError = '';
    this.resetGenerateAnswersProgress();
  }

  setAnswerKeyStep(step: 'choose' | 'upload' | 'generate' | 'review') {
    if (this.uploadAnswerKeyLoading || this.generateAnswersLoading) return;
    this.answerKeyModalStep = step;
    this.uploadAnswerKeyError = '';
    this.generateAnswersError = '';
  }

  onAnswerKeyFileSelected(event: any) {
    const file = event?.target?.files?.[0];
    if (file) {
      this.handleAnswerKeyFile(file);
    }
  }

  onAnswerKeyDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.uploadAnswerKeyDragging = true;
  }

  onAnswerKeyDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.uploadAnswerKeyDragging = false;
  }

  onAnswerKeyDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.uploadAnswerKeyDragging = false;
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      this.handleAnswerKeyFile(file);
    }
  }

  private handleAnswerKeyFile(file: File) {
    const validExtensions = ['.pdf', '.png', '.jpg', '.jpeg', '.webp'];
    const lowerName = (file.name || '').toLowerCase();
    const isValid = validExtensions.some((ext) => lowerName.endsWith(ext));
    if (!isValid) {
      notify('Please upload a PDF or image file (.pdf, .png, .jpg, .jpeg)', 'error');
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      notify('File size must not exceed 20MB', 'error');
      return;
    }

    this.uploadAnswerKeyFile = file;
    this.uploadAnswerKeyFileName = file.name;
    const sizeMb = file.size / (1024 * 1024);
    this.uploadAnswerKeyFileSize = sizeMb >= 1 ? `${sizeMb.toFixed(2)} MB` : `${Math.round(file.size / 1024)} KB`;
    this.uploadAnswerKeyError = '';
  }

  removeSelectedAnswerKeyFile() {
    if (this.uploadAnswerKeyLoading) return;
    this.uploadAnswerKeyFile = null;
    this.uploadAnswerKeyFileName = '';
    this.uploadAnswerKeyFileSize = '';
    this.uploadAnswerKeyError = '';
  }

  getFlattenedQuestionsForAI(): any[] {
    const result: any[] = [];
    let globalIdx = 0;
    for (const sec of this.sections) {
      for (const q of (sec.questions || [])) {
        let questionTextForAI = q.question;
        if (Array.isArray(q.sub_questions) && q.sub_questions.length > 0) {
          const subLines = q.sub_questions.map((sq, idx) => {
            const optsStr = (sq.options || [])
              .map((opt, oIdx) => this.formatOptionText(opt, oIdx))
              .join('  ');
            return `${idx + 1}. ${sq.question}${optsStr ? `\n   Options: ${optsStr}` : ''}`;
          });
          questionTextForAI = `${q.question}\n\nSub-questions:\n${subLines.join('\n')}`;
        }

        result.push({
          id: q.id || `q_${globalIdx}`,
          question_index: globalIdx,
          question: questionTextForAI,
          type: (q.options && q.options.length > 0) ? 'choose' : (q.type || sec.question_type || 'descriptive'),
          marks: q.marks || 1,
          section_name: sec.name || '',
          image_url: this.getQuestionImageUrl(q) || '',
          options: (q.options || []).map((o: any) =>
            typeof o === 'string'
              ? { text: o }
              : {
                  text: o.text || o.option_text || o.value || '',
                  ...(o.image_url || o.url ? { image_url: o.image_url || o.url } : {})
                }
          )
        });
        globalIdx++;
      }
    }
    return result;
  }

  startAIAnswerKeyExtraction() {
    if (!this.uploadAnswerKeyFile) {
      notify('Please select an answer key file to upload', 'error');
      return;
    }
    if (!this.institute) {
      notify('Please select an Institute first', 'error');
      return;
    }

    this.uploadAnswerKeyLoading = true;
    this.uploadAnswerKeyError = '';
    this.uploadAnswerKeyProgressStep = 'Analyzing answer key and matching questions with AI...';

    const flattenedQuestions = this.getFlattenedQuestionsForAI();
    const effectiveAnswerKeyTitle = (this.title || this.selectedQuestionPaperTitle || '').trim();
    const formData = new FormData();
    formData.append('file', this.uploadAnswerKeyFile);
    formData.append('institute_id', this.institute);
    formData.append('user_id', this.getCurrentUserId() || '');
    formData.append('qa_session_key', this.qaSessionKey);
    if (effectiveAnswerKeyTitle) formData.append('paper_title', effectiveAnswerKeyTitle);
    if (this.subject_name) formData.append('subject_name', this.subject_name);
    formData.append('questions', JSON.stringify(flattenedQuestions));

    const url = `${API_BASE}/extract-and-map-answer-key`;
    this.http.post<any>(url, formData).subscribe({
      next: (res) => {
        this.uploadAnswerKeyLoading = false;
        if (res && res.status && res.data) {
          const answers = res.data.answers || [];
          this.populateReviewAnswersList(answers);
          this.answerKeyModalStep = 'review';
          notify(`Answer key mapped to ${answers.length} questions! Review and edit them below.`, 'success');
        } else {
          const msg = res?.statusMessage || 'Failed to map answer key to questions';
          this.uploadAnswerKeyError = msg;
          notify(msg, 'error');
        }
      },
      error: (err) => {
        this.uploadAnswerKeyLoading = false;
        if (this.aiCreditAlert && this.aiCreditAlert.handleAiError(err, 'Answer Key Extraction')) {
          this.uploadAnswerKeyError = err?.error?.statusMessage || err?.error?.message || 'AI credit quota exhausted.';
          return;
        }
        const errorDetail = typeof err?.error?.error === 'object' ? (err?.error?.error?.message || JSON.stringify(err?.error?.error)) : err?.error?.error;
        const msg =
          err?.error?.statusMessage ||
          errorDetail ||
          err?.error?.message ||
          'Failed to extract and map answer key using AI. Please verify the file and try again.';
        this.uploadAnswerKeyError = typeof msg === 'object' ? (msg.message || JSON.stringify(msg)) : msg;
        notify(this.uploadAnswerKeyError, 'error');
      }
    });
  }

  setGenerateAnsSourceMode(mode: 'file' | 'text') {
    this.generateAnsSourceMode = mode;
  }

  onGenerateAnsFilesSelected(event: any) {
    const files: FileList | null = event?.target?.files || null;
    if (files && files.length) {
      this.addGenerateAnsFiles(files);
    }
    if (event?.target) {
      event.target.value = '';
    }
  }

  onGenerateAnsDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.generateAnsSourceDragging = true;
  }

  onGenerateAnsDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.generateAnsSourceDragging = false;
  }

  onGenerateAnsDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.generateAnsSourceDragging = false;
    const files = event.dataTransfer?.files;
    if (files && files.length) {
      this.addGenerateAnsFiles(files);
    }
  }

  addGenerateAnsFiles(files: FileList | File[]) {
    const allowedExt = ['.pdf', '.docx'];
    const maxBytes = 15 * 1024 * 1024;
    Array.from(files).forEach((file) => {
      const lower = (file.name || '').toLowerCase();
      if (!allowedExt.some((ext) => lower.endsWith(ext))) {
        notify(`Unsupported file "${file.name}". Only PDF and DOCX are supported.`, 'error');
        return;
      }
      if (file.size > maxBytes) {
        notify(`File "${file.name}" exceeds the 15 MB limit.`, 'error');
        return;
      }
      const exists = this.generateAnsSourceFiles.some(
        (f) => f.name === file.name && f.size === file.size
      );
      if (!exists) {
        this.generateAnsSourceFiles.push(file);
      }
    });
  }

  removeGenerateAnsFile(idx: number) {
    this.generateAnsSourceFiles.splice(idx, 1);
  }

  async startAIGenerateAnswers() {
    if (!this.institute) {
      notify('Please select an Institute first', 'error');
      return;
    }
    if (!this.generateAnsComplexity) {
      notify('Please select Complexity before generating answers', 'error');
      return;
    }
    if (!this.generateAnsAdditionalContext?.trim()) {
      notify('Please enter Additional Context before generating answers', 'error');
      return;
    }
    const flattenedQuestions = this.getFlattenedQuestionsForAI();
    if (!flattenedQuestions.length) {
      notify('No questions available in the question paper to generate answers for', 'error');
      return;
    }

    this.generateAnswersLoading = true;
    this.generateAnswersError = '';

    // Build section-level progress tracker mapped by global question index
    const sectionIndexByGlobalIdx: number[] = [];
    this.generateAnswersSectionProgress = [];
    let qCursor = 0;
    this.sections.forEach((sec, sIdx) => {
      const count = (sec.questions || []).length;
      if (count > 0) {
        const trackerIdx = this.generateAnswersSectionProgress.length;
        this.generateAnswersSectionProgress.push({
          name: sec.name?.trim() || `Section ${sIdx + 1}`,
          total: count,
          completed: 0,
          status: 'pending',
        });
        for (let i = 0; i < count; i++) {
          sectionIndexByGlobalIdx[qCursor++] = trackerIdx;
        }
      }
    });

    const BATCH_SIZE = 10;
    const batches: any[][] = [];
    for (let i = 0; i < flattenedQuestions.length; i += BATCH_SIZE) {
      batches.push(flattenedQuestions.slice(i, i + BATCH_SIZE));
    }

    this.generateAnswersTotalQuestions = flattenedQuestions.length;
    this.generateAnswersCompletedQuestions = 0;
    this.generateAnswersTotalBatches = batches.length;
    this.generateAnswersCurrentBatch = 0;
    this.generateAnswersPercent = 0;

    const url = `${API_BASE}/generate-paper-answers`;
    const allAnswers: any[] = [];

    try {
      for (let bIdx = 0; bIdx < batches.length; bIdx++) {
        if (this.uploadPaperCancelled) break;
        const batch = batches[bIdx];
        const startQ = bIdx * BATCH_SIZE + 1;
        const endQ = startQ + batch.length - 1;
        this.generateAnswersCurrentBatch = bIdx + 1;
        this.generateAnswersProgressStep =
          batches.length > 1
            ? `Batch ${bIdx + 1} of ${batches.length} · Generating Questions ${startQ}–${endQ}...`
            : `Generating answers for ${flattenedQuestions.length} question${flattenedQuestions.length === 1 ? '' : 's'}...`;

        // Mark sections touched by this batch as in_progress (unless already done)
        for (const q of batch) {
          const trackerIdx = sectionIndexByGlobalIdx[q.question_index];
          const secItem = trackerIdx !== undefined ? this.generateAnswersSectionProgress[trackerIdx] : null;
          if (secItem && secItem.status === 'pending') {
            secItem.status = 'in_progress';
          }
        }

        const formData = new FormData();
        const effectiveGenAnsTitle = (this.title || this.selectedQuestionPaperTitle || '').trim();
        formData.append('institute_id', String(this.institute));
        formData.append('user_id', this.getCurrentUserId() || '');
        formData.append('qa_session_key', this.qaSessionKey);
        if (effectiveGenAnsTitle) formData.append('paper_title', effectiveGenAnsTitle);
        formData.append('subject_name', this.subject_name || '');
        formData.append('questions', JSON.stringify(batch));

        if (this.generateAnsTopic?.trim()) formData.append('topic', this.generateAnsTopic.trim());
        if (this.generateAnsIndustry?.trim()) formData.append('industry', this.generateAnsIndustry.trim());
        if (this.generateAnsTargetUsers?.trim()) formData.append('target_users', this.generateAnsTargetUsers.trim());
        if (this.generateAnsUserRole?.trim()) formData.append('user_role', this.generateAnsUserRole.trim());
        if (this.generateAnsComplexity) formData.append('complexity', this.generateAnsComplexity);
        if (this.generateAnsAdditionalContext?.trim()) {
          formData.append('additional_instructions', this.generateAnsAdditionalContext.trim());
        }
        if (this.generateAnsSourceMode === 'text' && this.generateAnsSourceText?.trim()) {
          formData.append('source_text', this.generateAnsSourceText.trim());
        }
        if (this.generateAnsSourceMode === 'file' && this.generateAnsSourceFiles.length) {
          this.generateAnsSourceFiles.forEach((f) => formData.append('files', f, f.name));
        }

        const res = await firstValueFrom(this.http.post<any>(url, formData));
        const batchAnswers: any[] = Array.isArray(res?.data?.answers) ? res.data.answers : [];
        const hasValidAnswerContent = batchAnswers.some(
          (a) =>
            (a?.answer && String(a.answer).trim().length > 0) ||
            (a?.correct_option_index !== undefined && a?.correct_option_index !== null)
        );

        if (!res || !res.status || !batchAnswers.length || !hasValidAnswerContent) {
          const msg =
            res?.statusMessage ||
            `Failed to generate answers for Batch ${bIdx + 1} (Questions ${startQ}–${endQ}).`;
          this.generateAnswersLoading = false;
          this.generateAnswersError = msg;
          notify(msg, 'error');
          return;
        }

        allAnswers.push(...batchAnswers);

        // Update completed question count, percentage, and section progress
        for (const q of batch) {
          const trackerIdx = sectionIndexByGlobalIdx[q.question_index];
          const secItem = trackerIdx !== undefined ? this.generateAnswersSectionProgress[trackerIdx] : null;
          if (secItem) {
            secItem.completed = Math.min(secItem.total, secItem.completed + 1);
            secItem.status = secItem.completed >= secItem.total ? 'done' : 'in_progress';
          }
        }
        this.generateAnswersCompletedQuestions = Math.min(
          this.generateAnswersTotalQuestions,
          this.generateAnswersCompletedQuestions + batch.length
        );
        this.generateAnswersPercent = this.generateAnswersTotalQuestions
          ? Math.round((this.generateAnswersCompletedQuestions / this.generateAnswersTotalQuestions) * 100)
          : 100;
      }

      this.generateAnswersLoading = false;
      if (!allAnswers.length) {
        const msg = 'No answers were generated by AI. Please try again.';
        this.generateAnswersError = msg;
        notify(msg, 'error');
        return;
      }

      this.populateReviewAnswersList(allAnswers);
      this.answerKeyModalStep = 'review';
      notify(`Answers successfully generated for ${allAnswers.length} questions! Review and edit them below.`, 'success');
    } catch (err: any) {
      this.generateAnswersLoading = false;
      if (this.aiCreditAlert && this.aiCreditAlert.handleAiError(err, 'Answer Generation')) {
        this.generateAnswersError = err?.error?.statusMessage || err?.error?.message || 'AI credit quota exhausted.';
        return;
      }
      const errorDetail =
        typeof err?.error?.error === 'object'
          ? (err?.error?.error?.message || JSON.stringify(err?.error?.error))
          : err?.error?.error;
      const msg =
        err?.error?.statusMessage ||
        errorDetail ||
        err?.error?.message ||
        'Failed to generate answers using AI. Please try again.';
      this.generateAnswersError = typeof msg === 'object' ? (msg.message || JSON.stringify(msg)) : msg;
      notify(this.generateAnswersError, 'error');
    }
  }

  populateReviewAnswersList(answersList: any[]) {
    const totalQuestions = this.sections.reduce((sum, s) => sum + (s.questions?.length || 0), 0);
    const canFallbackToSeq = Array.isArray(answersList) && answersList.length === totalQuestions;

    const ansMap = new Map<string, any>();
    (answersList || []).forEach((a, idx) => {
      if (a.question_id) ansMap.set(String(a.question_id), a);
      if (a.question_index !== undefined && a.question_index !== null) {
        ansMap.set(`idx_${a.question_index}`, a);
      }
      if (canFallbackToSeq) {
        ansMap.set(`seq_${idx}`, a);
      }
    });

    this.reviewAnswersList = [];
    let globalIdx = 0;
    this.sections.forEach((sec, secIdx) => {
      (sec.questions || []).forEach((q, qIdx) => {
        const qId = String(q.id || `q_${globalIdx}`);
        const matched =
          ansMap.get(qId) ||
          ansMap.get(`idx_${globalIdx}`) ||
          (canFallbackToSeq ? ansMap.get(`seq_${globalIdx}`) : undefined);
        const qType = String(q.type || (q as any).question_type || 'descriptive').toLowerCase();
        const rawOpts = q.options && Array.isArray(q.options) ? q.options : [];
        const isChoose = qType === 'choose' || qType === 'multi' || rawOpts.length > 0;

        let initialAns = matched?.answer ? String(matched.answer).trim() : (q.answer || '');
        let chosenOptIdx =
          matched?.correct_option_index !== undefined && matched?.correct_option_index !== null
            ? Number(matched.correct_option_index)
            : -1;

        const clonedOpts = rawOpts.map((opt: any, optI: number) => {
          const optText = (typeof opt === 'string' ? opt : opt.text || opt.option_text || opt.value || '').trim();
          let isCorr = false;
          if (chosenOptIdx >= 0 && chosenOptIdx === optI) {
            isCorr = true;
          } else if (chosenOptIdx < 0 && typeof opt === 'object' && (opt.is_correct || opt.isCorrect)) {
            isCorr = true;
            chosenOptIdx = optI;
          } else if (chosenOptIdx < 0 && initialAns && this.doesAnswerMatchOption(optText, initialAns, optI)) {
            isCorr = true;
            chosenOptIdx = optI;
          }
          return {
            text: optText,
            is_correct: isCorr
          };
        });

        if (isChoose && chosenOptIdx >= 0 && chosenOptIdx < clonedOpts.length) {
          clonedOpts.forEach((o, oI) => o.is_correct = oI === chosenOptIdx);
          if (!initialAns) initialAns = clonedOpts[chosenOptIdx].text;
        }

        const qMarks = q.marks !== null && q.marks !== undefined ? Number(q.marks) : 1;
        const rawScheme = matched?.marking_scheme ?? q.marking_scheme ?? null;
        const normalizedScheme: MarkingScheme = this.normalizeMarkingScheme(rawScheme, qMarks, isChoose);

        const clonedSubQuestions = Array.isArray(q.sub_questions) && q.sub_questions.length > 0
          ? q.sub_questions.map((sq: any, sqIdx: number) => {
              const matchedSub = Array.isArray(matched?.sub_answers)
                ? matched.sub_answers.find((sa: any) => Number(sa?.index) === sqIdx) || matched.sub_answers[sqIdx]
                : null;
              let sqAns = matchedSub?.answer ? String(matchedSub.answer).trim() : (sq.answer || '');
              const sqCorrIdx =
                matchedSub?.correct_option_index !== undefined && matchedSub?.correct_option_index !== null
                  ? Number(matchedSub.correct_option_index)
                  : -1;
              if (sqCorrIdx >= 0 && Array.isArray(sq.options) && sq.options[sqCorrIdx] !== undefined) {
                sqAns = this.cleanOptionDisplay(sq.options[sqCorrIdx]);
              }
              return {
                ...sq,
                answer: sqAns,
                ...(sqCorrIdx >= 0 ? { correct_option_index: sqCorrIdx } : {}),
              };
            })
          : undefined;

        if (clonedSubQuestions && initialAns && clonedSubQuestions.every((sq: any) => !sq.answer)) {
          this.syncSubQuestionAnswersFromText({ sub_questions: clonedSubQuestions } as any, initialAns);
        }

        this.reviewAnswersList.push({
          section_idx: secIdx,
          question_idx: qIdx,
          global_idx: globalIdx + 1,
          question_id: qId,
          question_text: q.question,
          question_type: isChoose ? 'choose' : qType,
          marks: qMarks,
          options: clonedOpts,
          sub_questions: clonedSubQuestions,
          selected_option_idx: chosenOptIdx,
          answer: initialAns,
          marking_scheme: normalizedScheme,
          image_url: q.image_url || (q.media && q.media.length ? (q.media[0].file_url || q.media[0].url) : ''),
          fineTunePrompt: '',
          fineTuningLoading: false,
          fineTuned: false
        });

        globalIdx++;
      });
    });
  }

  private normalizeMarkingScheme(raw: any, totalMarks: number, isChoose: boolean): MarkingScheme {
    if (raw && typeof raw === 'object') {
      const steps = Array.isArray(raw.steps)
        ? raw.steps
            .filter((s: any) => s && (s.criterion !== undefined || s.marks !== undefined))
            .map((s: any) => ({
              criterion: String(s.criterion ?? '').trim(),
              marks: String(s.marks ?? '').trim(),
            }))
        : [];
      return {
        total_marks: raw.total_marks !== undefined && raw.total_marks !== null ? Number(raw.total_marks) : totalMarks,
        note: String(raw.note ?? '').trim(),
        steps,
      };
    }
    if (isChoose) {
      return {
        total_marks: totalMarks,
        note: `Full ${totalMarks} ${totalMarks === 1 ? 'mark is' : 'marks are'} awarded if the student writes either the correct option letter or the correct answer value.`,
        steps: [{ criterion: 'Correct option / answer', marks: `${totalMarks} ${totalMarks === 1 ? 'mark' : 'marks'}` }],
      };
    }
    return {
      total_marks: totalMarks,
      note: '',
      steps: [],
    };
  }

  addMarkingSchemeStep(item: any) {
    if (!item) return;
    if (!item.marking_scheme) {
      item.marking_scheme = { total_marks: item.marks || 1, note: '', steps: [] };
    }
    if (!Array.isArray(item.marking_scheme.steps)) {
      item.marking_scheme.steps = [];
    }
    item.marking_scheme.steps.push({ criterion: '', marks: '½ mark' });
  }

  removeMarkingSchemeStep(item: any, stepIdx: number) {
    if (item?.marking_scheme?.steps && Array.isArray(item.marking_scheme.steps)) {
      item.marking_scheme.steps.splice(stepIdx, 1);
    }
  }

  /** Build a marking scheme summary for the Answer Key preview and PDF, preferring exact step marks. */
  getMarkingSchemeSummary(question: any): string {
    const ms = question?.marking_scheme;
    if (!ms) return '';

    if (Array.isArray(ms.steps) && ms.steps.length) {
      const optASteps: string[] = [];
      const optBSteps: string[] = [];
      const generalSteps: string[] = [];

      for (const st of ms.steps) {
        const marks = String(st?.marks ?? '').trim();
        let criterion = String(st?.criterion ?? '').trim();
        if (!marks && !criterion) continue;

        const optAMatch = criterion.match(/^\[(?:Option|Choice)\s*A\]\s*:?\s*/i);
        const optBMatch = criterion.match(/^\[(?:Option|Choice)\s*B\]\s*:?\s*/i);
        if (optAMatch) {
          criterion = criterion.slice(optAMatch[0].length).trim();
          optASteps.push(marks && criterion ? `${marks} for ${criterion}` : criterion || marks);
        } else if (optBMatch) {
          criterion = criterion.slice(optBMatch[0].length).trim();
          optBSteps.push(marks && criterion ? `${marks} for ${criterion}` : criterion || marks);
        } else {
          generalSteps.push(marks && criterion ? `${marks} for ${criterion}` : criterion || marks);
        }
      }

      if (optASteps.length || optBSteps.length) {
        const sections: string[] = [];
        if (optASteps.length) sections.push(`Option A: ${optASteps.join('; ')}`);
        if (optBSteps.length) sections.push(`Option B: ${optBSteps.join('; ')}`);
        if (generalSteps.length) sections.push(generalSteps.join('; '));
        return sections.join(' | OR ');
      }
      if (generalSteps.length) {
        return generalSteps.join('; ');
      }
    }

    return String(ms.note ?? '').trim();
  }

  cleanOptionDisplay(text: any, idx?: number): string {
    if (!text) return '';
    let str = String(text).trim();
    // Strip redundant leading prefixes like (A), (a), A., A), A:, etc.
    str = str.replace(/^\(?([a-zA-Z0-9])[\.\)\:\-]\s*/, '').trim();
    return str || String(text).trim();
  }

  private doesAnswerMatchOption(optText: string, answerText: string, optIdx: number): boolean {
    const rawAns = String(answerText || '').trim();
    if (!rawAns) return false;

    const cleanOpt = this.cleanOptionDisplay(optText).toLowerCase();
    const cleanAns = this.cleanOptionDisplay(rawAns).toLowerCase();
    if (cleanOpt && cleanAns && cleanOpt === cleanAns) {
      return true;
    }

    const letterOnly = rawAns.match(/^\(?([a-zA-Z])\)?[\.\)\:\-]?$/);
    if (letterOnly) {
      return letterOnly[1].toUpperCase().charCodeAt(0) - 65 === optIdx;
    }
    return false;
  }

  fineTuneAnswer(item: any) {
    const prompt = (item?.fineTunePrompt || '').trim();
    if (!prompt) return;

    item.fineTuningLoading = true;
    const payload = {
      institute_id: this.institute,
      user_id: this.getCurrentUserId() || '',
      qa_session_key: this.qaSessionKey,
      paper_title: (this.title || this.selectedQuestionPaperTitle || '').trim(),
      subject_name: (this.subject_name || '').trim(),
      question_text: item.question_text || '',
      current_answer: item.answer || '',
      instruction: prompt,
      question_type: item.question_type || (item.options && item.options.length ? 'choose' : 'descriptive'),
      options: item.options || [],
      marks: item.marks || 1
    };

    const url = `${API_BASE}/fine-tune-paper-answer`;
    this.http.post<any>(url, payload).subscribe({
      next: (res) => {
        item.fineTuningLoading = false;
        if (res && res.status && res.data) {
          const newAns = res.data.answer || '';
          item.answer = newAns;
          if (res.data.correct_option_index !== undefined && res.data.correct_option_index !== null) {
            const corrIdx = Number(res.data.correct_option_index);
            if (corrIdx >= 0 && corrIdx < (item.options || []).length) {
              this.onReviewOptionSelected(item, corrIdx);
            }
          } else if (item.options && item.options.length) {
            const matchedIdx = item.options.findIndex((o: any, idx: number) =>
              o.text && newAns && this.doesAnswerMatchOption(o.text, newAns, idx)
            );
            if (matchedIdx >= 0) {
              this.onReviewOptionSelected(item, matchedIdx);
            }
          }
          if (res.data.marking_scheme) {
            item.marking_scheme = this.normalizeMarkingScheme(res.data.marking_scheme, item.marks || 1, !!(item.options && item.options.length));
          }
          item.fineTuned = true;
          item.fineTunePrompt = '';
          notify(`Q${item.global_idx} answer fine-tuned successfully!`, 'success');
        } else {
          notify(res?.statusMessage || 'Failed to fine-tune answer', 'error');
        }
      },
      error: (err) => {
        item.fineTuningLoading = false;
        if (this.aiCreditAlert && this.aiCreditAlert.handleAiError(err, 'Answer Fine-Tuning')) {
          return;
        }
        const msg = err?.error?.statusMessage || err?.error?.message || 'Failed to fine-tune answer with AI.';
        notify(typeof msg === 'object' ? JSON.stringify(msg) : msg, 'error');
      }
    });
  }

  onReviewOptionSelected(item: any, optIdx: number) {
    item.selected_option_idx = optIdx;
    item.options.forEach((opt: any, idx: number) => {
      opt.is_correct = idx === optIdx;
    });
    const selectedOpt = item.options[optIdx];
    if (selectedOpt) {
      item.answer = selectedOpt.text;
    }
  }

  openReviewExistingAnswers() {
    this.populateReviewAnswersList([]);
    this.answerKeyModalStep = 'review';
  }

  private syncSubQuestionAnswersFromText(q: PaperQuestion, answerText: string): void {
    if (!Array.isArray(q?.sub_questions) || !q.sub_questions.length || !answerText) return;

    const numberedMap = new Map<number, string>();
    const numberedRegex = /(?:^|[\r\n]|\s+|\|\s*)(\d+)[\.\)\:]\s*([\s\S]*?)(?=(?:[\r\n]\s*|\s*\|\s*|\s+)\d+[\.\)\:]\s+|$)/g;
    let m: RegExpExecArray | null;
    while ((m = numberedRegex.exec(answerText)) !== null) {
      const num = parseInt(m[1], 10);
      const val = m[2].replace(/\s*\|\s*$/, '').trim();
      if (num >= 1 && val && !numberedMap.has(num)) {
        numberedMap.set(num, val);
      }
    }

    const fallbackLines = answerText
      .split(/\r?\n|\s*\|\s*/)
      .map((l) => l.trim())
      .filter(Boolean);

    q.sub_questions.forEach((sq, idx) => {
      const rawAns = (numberedMap.get(idx + 1) ?? fallbackLines[idx] ?? '').trim();
      if (!rawAns) return;

      const trimmedAns = rawAns.replace(/\.+$/, '').trim();
      const matchedOpt = (sq.options || []).find((opt, optIdx) =>
        this.doesAnswerMatchOption(String(opt), rawAns, optIdx) ||
        this.doesAnswerMatchOption(String(opt), trimmedAns, optIdx)
      );
      sq.answer = matchedOpt ? this.cleanOptionDisplay(matchedOpt) : rawAns;
    });
  }

  saveReviewedAnswers() {
    if (!this.reviewAnswersList || !this.reviewAnswersList.length) {
      this.closeAnswerKeyModal();
      return;
    }

    this.reviewAnswersList.forEach((item) => {
      const sec = this.sections[item.section_idx];
      if (sec && sec.questions && sec.questions[item.question_idx]) {
        const q = sec.questions[item.question_idx];
        q.answer = String(item.answer || '').trim();
        if (Array.isArray(item.sub_questions) && item.sub_questions.length > 0) {
          const updatedSubs = item.sub_questions.map((sq: any) => ({ ...sq }));
          q.sub_questions = updatedSubs;
          if (q.answer && updatedSubs.every((sq: any) => !sq.answer)) {
            this.syncSubQuestionAnswersFromText(q, q.answer);
          }
        } else {
          this.syncSubQuestionAnswersFromText(q, q.answer);
        }
        q.marking_scheme = item.marking_scheme
          ? {
              total_marks: item.marking_scheme.total_marks ?? item.marks ?? 1,
              note: String(item.marking_scheme.note ?? '').trim(),
              steps: Array.isArray(item.marking_scheme.steps)
                ? item.marking_scheme.steps
                    .map((s: any) => ({
                      criterion: String(s?.criterion ?? '').trim(),
                      marks: String(s?.marks ?? '').trim(),
                    }))
                    .filter((s: any) => s.criterion || s.marks)
                : [],
            }
          : null;
        if (q.options && Array.isArray(q.options) && q.options.length > 0) {
          q.options = q.options.map((opt: any, optIdx: number) => {
            const isMatch = item.selected_option_idx >= 0 && optIdx === item.selected_option_idx;
            if (typeof opt === 'object' && opt !== null) {
              return { ...opt, is_correct: isMatch, isCorrect: isMatch };
            }
            return { text: String(opt ?? ''), is_correct: isMatch, isCorrect: isMatch };
          });
        }
      }
    });

    this.hasUploadedOrGeneratedAnswerKey = true;
    this.markDirty();
    this.paginatedGuidePages = this.buildPaginatedPages(true);
    this.closeAnswerKeyModal();
    notify(`Answers applied for ${this.reviewAnswersList.length} questions!`, 'success');

    // Auto-persist directly to database if exam already exists
    if (this.editMode && this.editExamId) {
      const payload = {
        exam_id: this.editExamId,
        created_by: this.getCurrentUserId(),
        sections: this.sections.map((sec, idx) => ({
          section_id: sec.section_id || null,
          name: sec.name,
          questions: (sec.questions || []).map((q, qIdx) => ({
            question_id: q.id,
            type: q.type,
            options: q.options || [],
            sub_questions: q.sub_questions || null,
            answer: q.answer || '',
            marking_scheme: q.marking_scheme || null,
          })),
        })),
      };
      this.http.post<any>(`${API_BASE}/sync-paper-answers`, payload).subscribe({
        next: (res) => {
          if (res?.status) {
            notify(`Answers saved directly to database (${res.count || this.reviewAnswersList.length} questions)!`, 'success');
          }
        },
        error: (err) => {
          console.error('Failed to auto-sync answers to DB', err);
        }
      });
    }
  }

  applyAnswersToQuestions(answersList: any[]) {
    if (!answersList || !answersList.length) return;
    const ansMap = new Map<string, any>();
    answersList.forEach((a, idx) => {
      if (a.question_id) ansMap.set(String(a.question_id), a);
      if (a.question_index !== undefined) ansMap.set(`idx_${a.question_index}`, a);
      ansMap.set(`seq_${idx}`, a);
    });

    let globalIdx = 0;
    for (const sec of this.sections) {
      for (const q of (sec.questions || [])) {
        const qId = String(q.id || `q_${globalIdx}`);
        const matchedAns = ansMap.get(qId) || ansMap.get(`idx_${globalIdx}`) || ansMap.get(`seq_${globalIdx}`);
        if (matchedAns && matchedAns.marking_scheme) {
          q.marking_scheme = this.normalizeMarkingScheme(
            matchedAns.marking_scheme,
            Number(q.marks ?? 1),
            !!(q.options && q.options.length)
          );
        }
        if (matchedAns && Array.isArray(matchedAns.sub_answers) && Array.isArray(q.sub_questions)) {
          q.sub_questions = q.sub_questions.map((sq: any, sqIdx: number) => {
            const sa = matchedAns.sub_answers.find((x: any) => Number(x?.index) === sqIdx) || matchedAns.sub_answers[sqIdx];
            const corrIdx = sa?.correct_option_index !== undefined && sa?.correct_option_index !== null ? Number(sa.correct_option_index) : -1;
            const ans = corrIdx >= 0 && sq.options?.[corrIdx] !== undefined
              ? this.cleanOptionDisplay(sq.options[corrIdx])
              : (sa?.answer ? String(sa.answer).trim() : sq.answer || '');
            return { ...sq, answer: ans, ...(corrIdx >= 0 ? { correct_option_index: corrIdx } : {}) };
          });
        }
        if (matchedAns && matchedAns.answer) {
          q.answer = String(matchedAns.answer).trim();
          if (!Array.isArray(matchedAns.sub_answers)) {
            this.syncSubQuestionAnswersFromText(q, q.answer);
          }
          if (q.options && Array.isArray(q.options) && q.options.length > 0) {
            const correctIdx =
              matchedAns.correct_option_index !== undefined && matchedAns.correct_option_index !== null
                ? Number(matchedAns.correct_option_index)
                : -1;
            q.options = q.options.map((opt: any, optIdx: number) => {
              const optText = (typeof opt === 'string' ? opt : opt.text || opt.option_text || opt.value || '').trim();
              const isMatch =
                (correctIdx >= 0 && correctIdx === optIdx) ||
                (correctIdx < 0 && this.doesAnswerMatchOption(optText, q.answer, optIdx));
              if (typeof opt === 'object' && opt !== null) {
                return { ...opt, is_correct: isMatch, isCorrect: isMatch };
              }
              return { text: optText, is_correct: isMatch, isCorrect: isMatch };
            });
          }
        }
        globalIdx++;
      }
    }
    this.hasUploadedOrGeneratedAnswerKey = true;
    this.markDirty();
    this.paginatedGuidePages = this.buildPaginatedPages(true);
  }

  // ── Add Questions Modal Methods ──
  openAddQuestionModal(secIdx: number) {
    if (!this.subject_id) {
      notify('Please select a Subject in Step 1 before adding questions', 'error');
      return;
    }
    this.activeModalSectionIndex = secIdx;
    this.modalSelectedBankId = '';
    this.modalQuestions = [];
    this.modalSearchTerm = '';
    this.showAddQuestionModal = true;
    this.loadSubjectQuestionBanks();
  }

  closeAddQuestionModal() {
    this.showAddQuestionModal = false;
    this.activeModalSectionIndex = -1;
    this.modalSelectedBankId = '';
    this.modalQuestions = [];
    this.modalSearchTerm = '';
  }

  isQuestionBankMatchingSectionType(bank: any, secType: string): boolean {
    const rawType = String(bank.type || bank.question_type || '').toLowerCase().trim();
    const name = String(bank.name || '').toLowerCase().trim();
    const marks = Number(bank.marks_per_question || 0);

    const isExplicitDescriptiveType =
      rawType.includes('descriptive') ||
      rawType.includes('subjective') ||
      rawType.includes('paragraph') ||
      rawType.includes('essay') ||
      rawType.includes('long_answer') ||
      rawType.includes('brief');

    const isExplicitObjectiveType =
      rawType.includes('objective') ||
      rawType.includes('mcq') ||
      rawType.includes('choose') ||
      rawType.includes('single') ||
      rawType.includes('multi') ||
      rawType.includes('fill') ||
      rawType.includes('true_false');

    // Name-based hints when type is ambiguous or generic
    const isDescriptiveName =
      name.includes('descriptive') ||
      name.includes('subjective') ||
      name.includes('paragraph') ||
      name.includes('essay') ||
      name.includes('10m') ||
      name.includes('10 m') ||
      name.includes('10mark') ||
      name.includes('5m') ||
      name.includes('5 m') ||
      name.includes('5mark') ||
      name.includes('8m') ||
      name.includes('15m') ||
      marks >= 5;

    const isObjectiveName =
      name.includes('objective') ||
      name.includes('mcq') ||
      name.includes('choose') ||
      name.includes('fill') ||
      name.includes('1m') ||
      name.includes('1 m') ||
      name.includes('1mark') ||
      name.includes('2m') ||
      name.includes('2 m') ||
      name.includes('2mark') ||
      (marks > 0 && marks <= 2);

    if (secType === 'objective') {
      if (isExplicitDescriptiveType && !isExplicitObjectiveType) return false;
      if (isExplicitObjectiveType && !isExplicitDescriptiveType) return true;
      if (isDescriptiveName && !isObjectiveName) return false;
      if (isObjectiveName && !isDescriptiveName) return true;
      return true;
    } else {
      // secType === 'descriptive'
      if (isExplicitObjectiveType && !isExplicitDescriptiveType) return false;
      if (isExplicitDescriptiveType && !isExplicitObjectiveType) return true;
      if (isObjectiveName && !isDescriptiveName) return false;
      if (isDescriptiveName && !isObjectiveName) return true;
      return true;
    }
  }

  loadSubjectQuestionBanks() {
    this.modalLoadingBanks = true;
    this.modalQuestionBanks = [];
    const activeSec = this.activeModalSection;
    const secType = (activeSec?.question_type || 'objective').toLowerCase();

    const params: any = { institute_id: this.institute };
    if (this.subject_name) {
      params.subject = this.subject_name;
    }
    this.http.get<any>(`${API_BASE}/get-categories-list`, { params }).subscribe({
      next: (res) => {
        this.modalLoadingBanks = false;
        const arr = Array.isArray(res) ? res : res?.data || [];
        const mapped = arr.map((c: any) => ({
          id: String(c.category_id || c.id || ''),
          name: c.name || c.category_name || '',
          type: c.type || c.question_type || '',
          subject: c.subject || '',
          marks_per_question: this.getMarksPerQuestion(c),
        }));

        // Filter question banks so only objective question banks show for objective section,
        // and only descriptive question banks show for descriptive section
        this.modalQuestionBanks = mapped.filter((b: any) =>
          this.isQuestionBankMatchingSectionType(b, secType)
        );
      },
      error: (err) => {
        this.modalLoadingBanks = false;
        console.warn('Failed to load question banks for subject', err);
      },
    });
  }

  onModalQuestionBankChange(bankId: string) {
    this.modalSelectedBankId = bankId;
    this.modalQuestions = [];
    this.modalSearchTerm = '';
    if (!bankId) return;

    this.modalLoadingQuestions = true;
    const url = `${API_BASE}/get-questions-details?category_id=${encodeURIComponent(bankId)}`;
    this.http.get<any>(url).subscribe({
      next: (res) => {
        this.modalLoadingQuestions = false;
        const rawArr = Array.isArray(res) ? res : res?.data || [];
        const activeSec = this.activeModalSection;
        const secType = (activeSec?.question_type || 'objective').toLowerCase();

        // Collect all question IDs already in paper across all sections
        const allPaperQIds = new Set<string>();
        for (const sec of this.sections) {
          for (const q of sec.questions || []) {
            allPaperQIds.add(String(q.id));
          }
        }

        const bank = this.modalQuestionBanks.find((b) => b.id === bankId);
        const bankName = bank?.name || 'Question Bank';
        const defaultBankMark = bank?.marks_per_question ?? 1;

        // Filter by question type
        const objectiveTypes = [
          'objective',
          'choose',
          'multi',
          'fill',
          'mcq',
          'single_choice',
          'multiple_choice',
        ];
        const descriptiveTypes = [
          'descriptive',
          'paragraph',
          'subjective',
          'essay',
          'short_answer',
          'long_answer',
        ];

        const mapped: Array<
          PaperQuestion & { alreadyInOtherSection?: boolean; selected?: boolean }
        > = [];
        for (const raw of rawArr) {
          const qType = String(raw.type || raw.question_type || '').toLowerCase();
          const isObjective =
            objectiveTypes.some((t) => qType.includes(t)) || (!qType && secType === 'objective');
          const isDescriptive =
            descriptiveTypes.some((t) => qType.includes(t)) ||
            (!qType && secType === 'descriptive');

          let matchesType = false;
          if (secType === 'objective') {
            matchesType = isObjective;
          } else {
            matchesType = isDescriptive;
          }

          if (matchesType) {
            const qId = String(raw.id || raw.question_id || raw._id);
            const mark = this.getMarksPerQuestion(raw) ?? defaultBankMark ?? 1;
            const alreadyInPaper = allPaperQIds.has(qId);

            const imgUrl = raw.image_url || (Array.isArray(raw.media) && raw.media.length ? (raw.media[0].file_url || raw.media[0].url) : '') || '';
            mapped.push({
              id: qId,
              question: raw.question || raw.text || raw.title || '',
              type: raw.type || raw.question_type || secType,
              marks: Number(mark) || 1,
              category_id: bankId,
              category_name: bankName,
              options: raw.options || raw.choices || [],
              answer: raw.answer || raw.answerText || '',
              image_url: imgUrl,
              media: Array.isArray(raw.media) && raw.media.length ? raw.media : (imgUrl ? [{ media_type: 'image', file_url: imgUrl, url: imgUrl }] : []),
              raw,
              alreadyInOtherSection: alreadyInPaper,
              selected: false,
            });
          }
        }
        this.modalQuestions = mapped;
      },
      error: (err) => {
        this.modalLoadingQuestions = false;
        console.warn('Failed to load questions for bank', err);
        this.modalQuestions = [];
      },
    });
  }

  get filteredModalQuestions(): Array<
    PaperQuestion & { alreadyInOtherSection?: boolean; selected?: boolean }
  > {
    const term = (this.modalSearchTerm || '').trim().toLowerCase();
    if (!term) return this.modalQuestions;
    return this.modalQuestions.filter((q) => (q.question || '').toLowerCase().includes(term));
  }

  get selectableModalQuestions(): Array<
    PaperQuestion & { alreadyInOtherSection?: boolean; selected?: boolean }
  > {
    return this.filteredModalQuestions.filter((q) => !q.alreadyInOtherSection);
  }

  get selectableModalQuestionsCount(): number {
    return this.selectableModalQuestions.length;
  }

  get selectedModalQuestionsCount(): number {
    return this.modalQuestions.filter((q) => q.selected && !q.alreadyInOtherSection).length;
  }

  isAllModalQuestionsSelected(): boolean {
    const selectable = this.selectableModalQuestions;
    return selectable.length > 0 && selectable.every((q) => q.selected);
  }

  isSomeModalQuestionsSelected(): boolean {
    const selectable = this.selectableModalQuestions;
    return selectable.some((q) => q.selected) && !this.isAllModalQuestionsSelected();
  }

  get remainingModalSlots(): number {
    const activeSec = this.activeModalSection;
    if (!activeSec || !activeSec.targetCount) return Infinity;
    return Math.max(0, activeSec.targetCount - (activeSec.questions?.length || 0));
  }

  toggleSelectAllModalQuestions(checked: boolean) {
    const selectable = this.selectableModalQuestions;
    if (!checked) {
      selectable.forEach((q) => (q.selected = false));
      return;
    }
    const limit = this.remainingModalSlots;
    if (limit <= 0) {
      notify(`This section already reached its limit of ${this.activeModalSection?.targetCount} questions`, 'error');
      return;
    }
    let currentlySelected = this.selectedModalQuestionsCount;
    for (const q of selectable) {
      if (!q.selected) {
        if (currentlySelected >= limit) break;
        q.selected = true;
        currentlySelected++;
      }
    }
    if (selectable.length > limit) {
      notify(`Only ${limit} slot(s) remaining in ${this.activeModalSection?.name}`, 'info');
    }
  }

  toggleModalQuestion(
    q: PaperQuestion & { alreadyInOtherSection?: boolean; selected?: boolean },
    checked: boolean
  ) {
    if (q.alreadyInOtherSection) return;
    if (checked && this.selectedModalQuestionsCount >= this.remainingModalSlots) {
      q.selected = false;
      notify(
        `You can only add ${this.remainingModalSlots} more question(s) to ${this.activeModalSection?.name}`,
        'error'
      );
      return;
    }
    q.selected = checked;
  }

  confirmAddSelectedQuestions() {
    const activeSec = this.activeModalSection;
    if (!activeSec) return;

    const toAdd = this.modalQuestions.filter((q) => q.selected && !q.alreadyInOtherSection);
    if (!toAdd.length) {
      notify('Please select at least one question to add', 'error');
      return;
    }

    const currentLen = activeSec.questions?.length || 0;
    if (activeSec.targetCount && currentLen + toAdd.length > activeSec.targetCount) {
      notify(
        `Cannot add ${toAdd.length} question(s). ${activeSec.name} allows ${activeSec.targetCount} total (${currentLen} already added).`,
        'error'
      );
      return;
    }

    if (!activeSec.questions) activeSec.questions = [];
    toAdd.forEach((q) => {
      activeSec.questions.push({
        id: q.id,
        question: q.question,
        type: q.type,
        marks: activeSec.marksPerQ ?? q.marks,
        category_id: q.category_id,
        category_name: q.category_name,
        options: q.options || q.raw?.options || [],
        answer: q.answer || q.raw?.answer || '',
        raw: q.raw,
      });
    });

    this.syncModelCategoriesFromSections();
    this.markDirty();
    notify(`Added ${toAdd.length} question(s) to ${activeSec.name}`, 'success');
    this.closeAddQuestionModal();
  }

  syncModelCategoriesFromSections() {
    const catMap = new Map<
      string,
      {
        category_id: string;
        name: string;
        question_ids: string[];
        question_type: string;
        marks_per_question: number | null;
        total_marks: number;
      }
    >();

    for (const sec of this.sections) {
      for (const q of sec.questions || []) {
        const bankId = String(q.category_id || 'default');
        const bankName = q.category_name || 'Question Bank';
        if (!catMap.has(bankId)) {
          catMap.set(bankId, {
            category_id: bankId,
            name: bankName,
            question_ids: [],
            question_type: sec.question_type,
            marks_per_question: Number(q.marks) || 1,
            total_marks: 0,
          });
        }
        const entry = catMap.get(bankId)!;
        entry.question_ids.push(String(q.id));
        entry.total_marks += Number(q.marks) || 0;
      }
    }

    this.model.categories = Array.from(catMap.values()).map((entry) => ({
      category_id: entry.category_id,
      name: entry.name,
      questions: entry.question_ids.length,
      question_ids: entry.question_ids,
      randomize_questions: false,
      question_type: entry.question_type,
      marks_per_question: entry.marks_per_question,
      total_marks: entry.total_marks,
    }));
  }

  loadDepartments(instId?: string) {
    const reqSeq = ++this.departmentLoadSeq;
    if (this.formMode !== 'publish') {
      this.loader.show();
    }
    if (!instId) {
      this.loadingDepartments = false;
      this.departments = [];
      return;
    }
    this.loadingDepartments = true;
    const url = `${API_BASE}/get-department-list`;
    this.http
      .get<any>(url, {
        params: { institute_id: instId },
        ...this.explicitInstituteRequestOptions(),
      })
      .subscribe({
      next: (res) => {
        if (reqSeq === this.departmentLoadSeq) {
          this.loadingDepartments = false;
        }
        const arr = Array.isArray(res) ? res : res?.data || [];
        this.departments = arr.map((d: any) => ({
          id: String(d.dept_id || d.id || d.deptId || ''),
          name: d.name || d.dept_name || d.title || '',
        }));
        if (this.selectedDepartments && this.selectedDepartments.length) {
          const matched = this.selectedDepartments.map((sel) => {
            const match = this.departments.find(
              (d) =>
                String(d.id) === String(sel) ||
                d.name.trim().toLowerCase() === String(sel).trim().toLowerCase()
            );
            return match ? String(match.id) : String(sel);
          });
          this.selectedDepartments = [...matched];
        }
      },
      error: (err) => {
        if (reqSeq === this.departmentLoadSeq) {
          this.loadingDepartments = false;
        }
        console.warn('Failed to load departments', err);
        this.departments = [];
      },
      complete: () => {
        if (reqSeq === this.departmentLoadSeq) {
          this.loadingDepartments = false;
        }
        if (this.formMode !== 'publish') {
          this.loader.hide();
        }
      },
      });
  }

  loadTeams(instId?: string) {
    const reqSeq = ++this.teamLoadSeq;
    if (!instId) {
      this.loadingTeams = false;
      this.teams = [];
      return;
    }
    this.loadingTeams = true;
    const url = `${API_BASE}/get-teams-list`;
    this.http
      .get<any>(url, {
        params: { institute_id: instId },
        ...this.explicitInstituteRequestOptions(),
      })
      .subscribe({
      next: (res) => {
        if (reqSeq === this.teamLoadSeq) {
          this.loadingTeams = false;
        }
        const arr = Array.isArray(res) ? res : res?.data || [];
        this.teams = arr.map((t: any) => ({
          id: String(t.team_id || t.id || t.teamId || ''),
          name: t.name || t.team_name || t.title || '',
          department_id: t.department_id || t.departmentId || t.dept_id || null,
          department_name: t.department_name || t.department || null,
        }));
        if (this.selectedTeams && this.selectedTeams.length) {
          const matched = this.selectedTeams.map((sel) => {
            const match = this.teams.find(
              (t) =>
                String(t.id) === String(sel) ||
                t.name.trim().toLowerCase() === String(sel).trim().toLowerCase()
            );
            return match ? String(match.id) : String(sel);
          });
          this.selectedTeams = [...matched];
          this.syncAllTeamsMarker();
        }
      },
      error: (err) => {
        if (reqSeq === this.teamLoadSeq) {
          this.loadingTeams = false;
        }
        console.warn('Failed to load teams', err);
        this.teams = [];
      },
      });
  }

  // ── User Assignment Overlay & Filter Methods ──

  openUserFiltersOverlay(): void {
    if (!this.userFiltersBtn) return;
    this.userFilterOpen = true;
    this.loadUserLocations();
    if (this.userFiltersOverlayRef) {
      try {
        this.userFiltersOverlayRef.dispose();
      } catch (e) {}
      this.userFiltersOverlayRef = null;
    }

    const positionStrategy = this.overlay
      .position()
      .flexibleConnectedTo(this.userFiltersBtn)
      .withPositions([
        { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 8 },
        { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 8 },
        { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -8 },
      ])
      .withPush(true);

    this.userFiltersOverlayRef = this.overlay.create({
      positionStrategy,
      hasBackdrop: true,
      backdropClass: 'cdk-overlay-transparent-backdrop',
      panelClass: 'overlay-filters-panel-left',
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
    });
    this.userFiltersOverlayRef.backdropClick().subscribe(() => this.closeUserFiltersOverlay());
    this.userFiltersOverlayRef.keydownEvents().subscribe((ev: any) => {
      if (ev.key === 'Escape') this.closeUserFiltersOverlay();
    });

    if (this.filtersPanelUserAnchorTpl) {
      const portal = new TemplatePortal(this.filtersPanelUserAnchorTpl, this.vcr);
      this.userFiltersOverlayRef.attach(portal);
    }
  }

  closeUserFiltersOverlay(): void {
    if (this.userFiltersOverlayRef) {
      try {
        this.userFiltersOverlayRef.dispose();
      } catch (e) {}
      this.userFiltersOverlayRef = null;
    }
    this.userFilterOpen = false;
  }

  // ═════════════════════════════════════════════════════════════════
  // ── FILTER QUESTION PAPER OVERLAY (SUPER ADMIN + ADMIN) ──
  // ═════════════════════════════════════════════════════════════════

  generateDefaultScheduleName(paperTitle: string): string {
    const now = new Date();
    const pad = (n: number) => (n < 10 ? '0' + n : n);
    const day = pad(now.getDate());
    const month = pad(now.getMonth() + 1);
    const year = now.getFullYear();
    const hours = pad(now.getHours());
    const minutes = pad(now.getMinutes());
    return `${(paperTitle || 'Question Paper').trim()} ${day}/${month}/${year} ${hours}:${minutes}`;
  }

  openFilterPaperOverlay(): void {
    if (!this.filterPaperBtn || !this.filterPaperOverlayTpl) return;
    this.filterPaperOpen = true;

    // Load locations if Super Admin
    if (this.isSuperAdmin && (!this.superAdminUserCountries || !this.superAdminUserCountries.length)) {
      this.loadUserLocations();
    }

    if (this.filterPaperOverlayRef) {
      try { this.filterPaperOverlayRef.dispose(); } catch (e) {}
      this.filterPaperOverlayRef = null;
    }

    const positionStrategy = this.overlay
      .position()
      .flexibleConnectedTo(this.filterPaperBtn)
      .withPositions([
        { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 8 },
        { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 8 }
      ])
      .withPush(true);

    this.filterPaperOverlayRef = this.overlay.create({
      positionStrategy,
      hasBackdrop: true,
      backdropClass: 'cdk-overlay-transparent-backdrop',
      scrollStrategy: this.overlay.scrollStrategies.reposition()
    });

    this.filterPaperOverlayRef.backdropClick().subscribe(() => this.closeFilterPaperOverlay());
    this.filterPaperOverlayRef.attach(new TemplatePortal(this.filterPaperOverlayTpl, this.vcr));
  }

  closeFilterPaperOverlay(): void {
    this.filterPaperOpen = false;
    if (this.filterPaperOverlayRef) {
      try { this.filterPaperOverlayRef.dispose(); } catch (e) {}
      this.filterPaperOverlayRef = null;
    }
  }

  applyPaperFilter(): void {
    if (!this.tempSelectedPaperId) return;

    this.selectedQuestionPaperTemplateId = this.tempSelectedPaperId;

    const chosen = (this.availableQuestionPaperTemplates || []).find(
      (p: any) => String(p.exam_id || p.test_id || p.id) === String(this.tempSelectedPaperId)
    );

    if (chosen) {
      this.selectedQuestionPaperTitle = chosen.title || chosen.name || '';
      // Auto-generates schedule name like: "Physics – Unit Test 1 04/11/2026 13:25"
      this.publishedScheduleName = this.generateDefaultScheduleName(this.selectedQuestionPaperTitle);
      this.onQuestionPaperTemplateChange(this.tempSelectedPaperId);
    }

    if (this.isSuperAdmin && this.filterPaperInstituteId) {
      this.institute = this.filterPaperInstituteId;
      const matchInst = this.institutes.find(i => String(i.id) === String(this.filterPaperInstituteId));
      this.selectedInstituteName = matchInst ? matchInst.name : '';
    }

    this.buildPaperFilterChips();
    this.markDirty();
    this.closeFilterPaperOverlay();
  }

  resetPaperFilter(): void {
    this.filterPaperCountry = '';
    this.filterPaperCity = '';
    this.filterPaperIndustry = '';
    this.filterPaperSector = '';
    this.filterPaperInstituteId = '';
    this.tempSelectedPaperId = '';
    this.filterPaperSearchQuery = '';
    this.filterPaperDept = '';
    this.filterPaperTeam = '';
    this.filterPaperSubj = '';
    this.filterPaperCreatedDate = '';
    this.filterPaperCreatedDateStart = null;
    this.filterPaperCreatedDateEnd = null;
    this.filterPaperCreatedByMe = false;
  }

  onFilterPaperDeptChange(): void {
    if (this.filterPaperTeam) {
      const stillValid = this.filteredTeamsForPaperFilter.some(
        (t) => String(t.id) === String(this.filterPaperTeam)
      );
      if (!stillValid) {
        this.filterPaperTeam = '';
      }
    }
    this.onFilterPaperCriteriaChange();
  }

  onFilterPaperCriteriaChange(): void {
    if (this.tempSelectedPaperId) {
      const stillVisible = this.filteredTemplatesInFilter.some(
        (p: any) => String(p.exam_id || p.test_id || p.id) === String(this.tempSelectedPaperId)
      );
      if (!stillVisible) {
        this.tempSelectedPaperId = '';
      }
    }
    this.cdr.detectChanges();
  }

  openFilterPaperDateRangePicker(): void {
    const dialogRef = this.dialog.open(DateRangePickerDialogComponent, {
      width: '520px',
      data: {
        startDate: this.filterPaperCreatedDateStart,
        endDate: this.filterPaperCreatedDateEnd,
      },
    });

    dialogRef.afterClosed().subscribe((res: DateRangeDialogResult | undefined) => {
      if (res) {
        this.filterPaperCreatedDateStart = res.startDate;
        this.filterPaperCreatedDateEnd = res.endDate;
        this.filterPaperCreatedDate = this.getFilterPaperDateRangeDisplay();
        this.onFilterPaperCriteriaChange();
      }
    });
  }

  getFilterPaperDateRangeDisplay(): string {
    const start = this.filterPaperCreatedDateStart;
    const end = this.filterPaperCreatedDateEnd;
    if (!start && !end) {
      return this.filterPaperCreatedDate || '';
    }
    const format = (d: any) => {
      if (!d) return '';
      const dt = d instanceof Date ? d : new Date(d);
      if (isNaN(dt.getTime())) return '';
      const day = String(dt.getDate()).padStart(2, '0');
      const m = String(dt.getMonth() + 1).padStart(2, '0');
      const y = dt.getFullYear();
      return `${day}/${m}/${y}`;
    };
    if (start && end) {
      if (format(start) === format(end)) {
        return format(start);
      }
      return `${format(start)} - ${format(end)}`;
    }
    if (start) return `From ${format(start)}`;
    return `Until ${format(end)}`;
  }

  clearFilterPaperDateRange(event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    this.filterPaperCreatedDateStart = null;
    this.filterPaperCreatedDateEnd = null;
    this.filterPaperCreatedDate = '';
    this.cdr.detectChanges();
  }

  buildPaperFilterChips(): void {
    this.appliedPaperFilterChips = [];
    if (this.selectedQuestionPaperTitle) {
      this.appliedPaperFilterChips.push({ key: 'paper', label: `Paper: ${this.selectedQuestionPaperTitle}` });
    }
    if (this.filterPaperDept) {
      const d = this.filteredDepartments.find(item => item.id === this.filterPaperDept);
      if (d) this.appliedPaperFilterChips.push({ key: 'dept', label: `${this.terminology.deptLabel}: ${d.name}` });
    }
    if (this.filterPaperTeam) {
      const t = (this.teams || []).find(item => String(item.id) === String(this.filterPaperTeam));
      if (t) this.appliedPaperFilterChips.push({ key: 'team', label: `${this.terminology.teamLabel}: ${t.name}` });
    }
    if (this.filterPaperSubj) {
      const s = this.filteredSubjects.find(item => item.id === this.filterPaperSubj);
      if (s) this.appliedPaperFilterChips.push({ key: 'subj', label: `Subject: ${s.name}` });
    }
    const dateDisplay = this.getFilterPaperDateRangeDisplay();
    if (dateDisplay) {
      this.appliedPaperFilterChips.push({ key: 'date', label: `Date: ${dateDisplay}` });
    }
    if (this.filterPaperCreatedByMe) {
      this.appliedPaperFilterChips.push({ key: 'createdByMe', label: 'Created by me' });
    }
  }

  removePaperFilter(key: string): void {
    if (key === 'paper') {
      this.selectedQuestionPaperTemplateId = '';
      this.selectedQuestionPaperTitle = '';
      this.tempSelectedPaperId = '';
    } else if (key === 'dept') {
      this.filterPaperDept = '';
      this.filterPaperTeam = '';
    } else if (key === 'team') {
      this.filterPaperTeam = '';
    } else if (key === 'subj') {
      this.filterPaperSubj = '';
    } else if (key === 'date') {
      this.filterPaperCreatedDate = '';
      this.filterPaperCreatedDateStart = null;
      this.filterPaperCreatedDateEnd = null;
    } else if (key === 'createdByMe') {
      this.filterPaperCreatedByMe = false;
    }
    this.buildPaperFilterChips();
  }

  clearAllPaperFilters(): void {
    this.resetPaperFilter();
    this.selectedQuestionPaperTemplateId = '';
    this.selectedQuestionPaperTitle = '';
    this.appliedPaperFilterChips = [];
  }

  get filteredInstitutesForPaperFilter(): any[] {
    let list = this.institutes || [];
    if (this.filterPaperIndustry) {
      list = list.filter(i => (i.industry_type || '').toLowerCase() === this.filterPaperIndustry.toLowerCase());
    }
    return list;
  }

  get availableFilterPaperCities(): any[] {
    if (!this.filterPaperCountry) return [];
    return (this.superAdminUserCities || []).filter(c => c.countryCode === this.filterPaperCountry);
  }

  get availableFilterPaperSectors(): string[] {
    return ['Higher Education', 'Vocational', 'Engineering', 'Medical', 'K-12'];
  }

  isPaperPublished(p: any): boolean {
    return !!(
      p?.published === 1 ||
      p?.published === true ||
      p?.is_published === 1 ||
      p?.is_published === true ||
      p?.status === 'published' ||
      p?.status === 'active' ||
      p?.template_id
    );
  }

  isPaperDraft(p: any): boolean {
    return !!(
      p?.is_draft === 1 ||
      p?.is_draft === true ||
      p?.is_draft === '1' ||
      p?.is_draft === 'true' ||
      p?.status === 'draft'
    );
  }

  get filteredTeamsForPaperFilter(): Array<{
    id: string;
    name: string;
    department_id?: string | null;
    department_name?: string | null;
  }> {
    const list = this.teams || [];
    if (!this.filterPaperDept) return list;
    const deptObj = (this.departments || []).find(
      (d) => String(d.id) === String(this.filterPaperDept)
    );
    const deptId = String(this.filterPaperDept).toLowerCase().trim();
    const deptName = (deptObj?.name || '').toLowerCase().trim();
    return list.filter((t) => {
      const tDeptId = String(t.department_id || '').toLowerCase().trim();
      const tDeptName = (t.department_name || '').toLowerCase().trim();
      if (!tDeptId && !tDeptName) return true;
      return tDeptId === deptId || (deptName && tDeptName === deptName);
    });
  }

  get filteredTemplatesInFilter(): any[] {
    let list = this.availableQuestionPaperTemplates || [];

    // 1. Group by title and institute to separate created master papers from published schedules
    const groups = new Map<string, any[]>();
    for (const p of list) {
      if (p.template_id || p.master_exam_id || (/\s+-\s+\d{2}\/\d{2}\/\d{4}\s+\d{2}:\d{2}/.test(p.title || p.name || ''))) {
        continue;
      }
      // Exclude draft question papers from publish selection
      if (this.isPaperDraft(p)) {
        continue;
      }
      const key = `${(p.title || p.name || '').trim().toLowerCase()}_${p.institute_id || ''}`;
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key)!.push(p);
    }

    // 2. Prioritize master question papers ready to publish (exclude drafts and published)
    const masterPapers: any[] = [];
    for (const [, items] of groups) {
      const masterItem = items.find((x) => !this.isPaperPublished(x) && !this.isPaperDraft(x));
      if (masterItem) {
        masterPapers.push(masterItem);
      }
    }
    list = masterPapers;

    // 3. Filter by Department / Class
    if (this.filterPaperDept) {
      list = list.filter(p => !p.department_id || String(p.department_id) === String(this.filterPaperDept));
    }

    // 3b. Filter by Team / Section
    if (this.filterPaperTeam) {
      const wantTeam = String(this.filterPaperTeam);
      list = list.filter(p => {
        if (p.team_id) return String(p.team_id) === wantTeam;
        if (Array.isArray(p.teams) && p.teams.length > 0) {
          return p.teams.some((t: any) => String(typeof t === 'object' ? (t.id || t.team_id) : t) === wantTeam);
        }
        return true;
      });
    }

    // 4. Filter by Subject
    if (this.filterPaperSubj) {
      list = list.filter(p => !p.subject_id || String(p.subject_id) === String(this.filterPaperSubj));
    }

    // 5. Filter by Created Date Range
    if (this.filterPaperCreatedDateStart || this.filterPaperCreatedDateEnd || this.filterPaperCreatedDate) {
      list = list.filter(p => {
        const rawDate = p.created_date || p.created_at || p.created || '';
        if (!rawDate) return false;
        const normalizedRaw =
          typeof rawDate === 'string' &&
          /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?$/.test(rawDate.trim())
            ? `${rawDate.trim()}Z`
            : rawDate;
        const d = new Date(normalizedRaw);
        if (isNaN(d.getTime())) return false;

        if (this.filterPaperCreatedDateStart) {
          const s = new Date(this.filterPaperCreatedDateStart);
          s.setHours(0, 0, 0, 0);
          if (d.getTime() < s.getTime()) return false;
        }

        if (this.filterPaperCreatedDateEnd) {
          const e = new Date(this.filterPaperCreatedDateEnd);
          e.setHours(23, 59, 59, 999);
          if (d.getTime() > e.getTime()) return false;
        }

        if (!this.filterPaperCreatedDateStart && !this.filterPaperCreatedDateEnd && this.filterPaperCreatedDate) {
          const yyyy = d.getFullYear();
          const mm = String(d.getMonth() + 1).padStart(2, '0');
          const dd = String(d.getDate()).padStart(2, '0');
          const iso = `${yyyy}-${mm}-${dd}`;
          const dmy = `${dd}/${mm}/${yyyy}`;
          return iso === this.filterPaperCreatedDate || dmy === this.filterPaperCreatedDate;
        }

        return true;
      });
    }

    // 6. Filter by Created by me
    if (this.filterPaperCreatedByMe) {
      const currentUserId = this.getCurrentUserId();
      const identifiers = new Set<string>();
      if (currentUserId) identifiers.add(currentUserId.trim().toLowerCase());
      try {
        const raw = sessionStorage.getItem('user_profile') || sessionStorage.getItem('user');
        if (raw) {
          const u = JSON.parse(raw);
          [u?.user_id, u?.id, u?.userId, u?.username, u?.user_name, u?.email]
            .filter(Boolean)
            .forEach((v: any) => identifiers.add(String(v).trim().toLowerCase()));
        }
      } catch (_) {}

      if (identifiers.size > 0) {
        list = list.filter(p => {
          const creator = String(p.created_by ?? p.createdBy ?? '').trim().toLowerCase();
          return !!creator && identifiers.has(creator);
        });
      } else {
        list = [];
      }
    }

    // 7. Search query
    if (this.filterPaperSearchQuery.trim()) {
      const q = this.filterPaperSearchQuery.trim().toLowerCase();
      list = list.filter(p => (p.title || p.name || '').toLowerCase().includes(q));
    }
    return list;
  }

  onFilterPaperCountryChange(code: string): void {
    this.filterPaperCountry = code;
    this.filterPaperCity = '';
  }

  onFilterPaperCityChange(city: string): void {
    this.filterPaperCity = city;
  }

  onFilterPaperIndustryChange(ind: string): void {
    this.filterPaperIndustry = ind;
    this.filterPaperSector = '';
  }

  onFilterPaperSectorChange(sec: string): void {
    this.filterPaperSector = sec;
  }

  onFilterPaperInstituteChange(instId: string): void {
    this.filterPaperInstituteId = instId;
    this.tempSelectedPaperId = '';
    if (instId) {
      this.loadCreatedQuestionPapersForDropdown(instId);
      this.loadDepartments(instId);
      this.loadSubjects(instId);
    }
  }

  private explicitInstituteRequestOptions(): { headers?: { [name: string]: string } } {
    return this.isSuperAdmin ? { headers: { 'X-Skip-Institute-Context': 'true' } } : {};
  }

  loadCampusList(instituteId: string): void {
    this.userCampuses = [];
    if (!instituteId) return;
    const url = `${API_BASE}/get-campus-list?institute_id=${encodeURIComponent(instituteId)}`;
    this.http.get<any>(url, this.explicitInstituteRequestOptions()).subscribe({
      next: (res) => {
        const arr = Array.isArray(res?.data)
          ? res.data
          : Array.isArray(res?.campuses)
            ? res.campuses
            : Array.isArray(res)
              ? res
              : [];
        this.userCampuses = arr.map((c: any) => ({
          id: String(c.campus_id || c.id || ''),
          name: String(c.name || c.campus_name || c.campus || c || ''),
          country_id: String(c.country?.country_id || c.country_id || ''),
          country_name: String(c.country?.country_name || c.country_name || ''),
          city_id: String(c.city?.city_id || c.city_id || ''),
          city_name: String(c.city?.city_name || c.city_name || ''),
        }));
      },
      error: () => {
        this.userCampuses = [];
      },
    });
  }

  loadUserLocations(): void {
    const instId = this.institute;
    if (!instId) {
      this.superAdminUserCountries = [];
      this.superAdminUserCities = [];
      this.assignableUserCount = null;
      return;
    }
    const params: any = {
      pageSize: 10000,
      pageNumber: 1,
      institute_id: instId,
      active_status: 'true',
      _ts: Date.now(),
    };
    this.http
      .get<any>(`${API_BASE}/get-users`, {
        params,
        ...this.explicitInstituteRequestOptions(),
      })
      .subscribe({
      next: (res) => {
        try {
          const dataCandidate = res?.data?.users ?? res?.users ?? res?.data ?? res;
          const users = Array.isArray(dataCandidate) ? dataCandidate : [];
          this.assignableUserCount = users.length;
          const uniqueCountries = new Map<string, { code: string; name: string }>();
          const uniqueCities = new Map<
            string,
            { code: string; name: string; countryCode: string; campusId?: string }
          >();

          users.forEach((user: any) => {
            const countryCode = String(
              user?.country?.country_id ||
                user?.country_id ||
                user?.country?.country_name ||
                user?.country_name ||
                ''
            ).trim();
            const countryName = String(
              user?.country?.country_name ||
                user?.country_name ||
                user?.country?.country_id ||
                user?.country_id ||
                ''
            ).trim();
            const cityCode = String(
              user?.city?.city_id || user?.city_id || user?.city?.city_name || user?.city_name || ''
            ).trim();
            const cityName = String(
              user?.city?.city_name || user?.city_name || user?.city?.city_id || user?.city_id || ''
            ).trim();
            const campusId = String(user?.campus_id || user?.campus?.campus_id || '').trim();

            if (countryCode && countryName && !uniqueCountries.has(countryCode.toLowerCase())) {
              uniqueCountries.set(countryCode.toLowerCase(), {
                code: countryCode,
                name: countryName,
              });
            }

            if (countryCode && cityName) {
              const cityKey = `${countryCode.toLowerCase()}|${cityName.toLowerCase()}`;
              if (!uniqueCities.has(cityKey)) {
                uniqueCities.set(cityKey, {
                  code: cityCode || cityName,
                  name: cityName,
                  countryCode: countryCode,
                  campusId: campusId,
                });
              }
            }
          });

          (this.userCampuses || []).forEach((c) => {
            if (
              c.country_id &&
              c.country_name &&
              !uniqueCountries.has(c.country_id.toLowerCase())
            ) {
              uniqueCountries.set(c.country_id.toLowerCase(), {
                code: c.country_id,
                name: c.country_name,
              });
            }
            if (c.city_name && (c.country_id || c.country_name)) {
              const cCode = c.country_id || c.country_name || '';
              const cityKey = `${cCode.toLowerCase()}|${c.city_name.toLowerCase()}`;
              if (!uniqueCities.has(cityKey)) {
                uniqueCities.set(cityKey, {
                  code: c.city_id || c.city_name,
                  name: c.city_name,
                  countryCode: cCode,
                  campusId: c.id,
                });
              }
            }
          });

          this.superAdminUserCountries = Array.from(uniqueCountries.values()).sort((a, b) =>
            a.name.localeCompare(b.name)
          );
          this.superAdminUserCities = Array.from(uniqueCities.values()).sort((a, b) =>
            a.name.localeCompare(b.name)
          );
        } catch (e) {
          this.superAdminUserCountries = [];
          this.superAdminUserCities = [];
          this.assignableUserCount = null;
        }
      },
      error: () => {
        this.superAdminUserCountries = [];
        this.superAdminUserCities = [];
        this.assignableUserCount = null;
      },
      });
  }

  // ── Country Filter ──
  get filteredUserCountriesForFilter(): Array<{ code: string; name: string }> {
    const term = (this.userCountrySearch || '').trim().toLowerCase();
    let list = this.superAdminUserCountries || [];
    if (term) {
      list = list.filter((c) => (c.name || '').toLowerCase().includes(term));
    }
    return [...list].sort((a, b) => {
      const aSel = this.selectedUserCountries.includes(a.code);
      const bSel = this.selectedUserCountries.includes(b.code);
      if (aSel && !bSel) return -1;
      if (!aSel && bSel) return 1;
      return (a.name || '').localeCompare(b.name || '');
    });
  }

  isAllUserCountriesSelected(): boolean {
    const items = this.filteredUserCountriesForFilter || [];
    return items.length > 0 && items.every((c) => this.selectedUserCountries.includes(c.code));
  }

  toggleSelectAllUserCountries(): void {
    const items = this.filteredUserCountriesForFilter || [];
    if (this.isAllUserCountriesSelected()) {
      this.selectedUserCountries = [];
    } else {
      this.selectedUserCountries = items.map((c) => c.code);
    }
    this.onUserCountryChange();
  }

  onUserCountryChange(): void {
    this.markUserFiltersDirty();
    const validCityNames = new Set((this.filteredUserCitiesForFilter || []).map((c) => c.name));
    this.selectedUserCities = (this.selectedUserCities || []).filter((name) =>
      validCityNames.has(name)
    );
    this.pruneSelectedUserCampuses();
  }

  onUserCityChange(): void {
    this.markUserFiltersDirty();
    this.pruneSelectedUserCampuses();
  }

  // ── City Filter ──
  get filteredUserCitiesForFilter(): Array<{ code: string; name: string }> {
    const term = (this.userCitySearch || '').trim().toLowerCase();
    let list = this.superAdminUserCities || [];
    if (this.selectedUserCountries && this.selectedUserCountries.length > 0) {
      const selectedCodes = this.selectedUserCountries.map((c) => c.toLowerCase());
      list = list.filter((city) => selectedCodes.includes(String(city.countryCode).toLowerCase()));
    }
    if (term) {
      list = list.filter((c) => (c.name || '').toLowerCase().includes(term));
    }
    return [...list].sort((a, b) => {
      const aSel = this.selectedUserCities.includes(a.name);
      const bSel = this.selectedUserCities.includes(b.name);
      if (aSel && !bSel) return -1;
      if (!aSel && bSel) return 1;
      return (a.name || '').localeCompare(b.name || '');
    });
  }

  isAllUserCitiesSelected(): boolean {
    const items = this.filteredUserCitiesForFilter || [];
    return items.length > 0 && items.every((c) => this.selectedUserCities.includes(c.name));
  }

  toggleSelectAllUserCities(): void {
    const items = this.filteredUserCitiesForFilter || [];
    if (this.isAllUserCitiesSelected()) {
      this.selectedUserCities = [];
    } else {
      this.selectedUserCities = items.map((c) => c.name);
    }
    this.onUserCityChange();
  }

  // ── Department Filter ──
  get filteredUserDepartmentsForFilter(): Array<{ id: string; name: string }> {
    const term = (this.userDepartmentSearch || '').trim().toLowerCase();
    let list = this.departments || [];
    if (term) {
      list = list.filter((d) => (d.name || '').toLowerCase().includes(term));
    }
    return [...list].sort((a, b) => {
      const aSel = this.selectedUserDepartments.includes(String(a.id));
      const bSel = this.selectedUserDepartments.includes(String(b.id));
      if (aSel && !bSel) return -1;
      if (!aSel && bSel) return 1;
      return (a.name || '').localeCompare(b.name || '');
    });
  }

  isAllUserDepartmentsSelected(): boolean {
    const items = this.filteredUserDepartmentsForFilter || [];
    return (
      items.length > 0 && items.every((d) => this.selectedUserDepartments.includes(String(d.id)))
    );
  }

  toggleSelectAllUserDepartments(): void {
    const items = this.filteredUserDepartmentsForFilter || [];
    if (this.isAllUserDepartmentsSelected()) {
      this.selectedUserDepartments = [];
    } else {
      this.selectedUserDepartments = items.map((d) => String(d.id));
    }
    this.onUserDepartmentChange();
  }

  onUserDepartmentChange(): void {
    this.markUserFiltersDirty();
    const validTeamIds = new Set(
      (this.filteredUserTeamsForFilter || []).map((team) => String(team.id))
    );
    this.selectedUserTeams = (this.selectedUserTeams || []).filter((id) =>
      validTeamIds.has(String(id))
    );
  }

  // ── Team Filter ──
  get filteredUserTeamsForFilter(): Array<{
    id: string;
    name: string;
    department_id?: string | null;
  }> {
    const term = (this.userTeamSearch || '').trim().toLowerCase();
    let list = this.teams || [];

    if (this.selectedUserDepartments && this.selectedUserDepartments.length > 0) {
      const selDeptIds = this.selectedUserDepartments.map(String);
      const selDeptNames = (this.departments || [])
        .filter((d) => selDeptIds.includes(String(d.id)))
        .map((d) => (d.name || '').toLowerCase().trim());

      list = list.filter((t: any) => {
        const teamDeptId = t.department_id ? String(t.department_id) : '';
        const teamDeptName = t.department_name
          ? String(t.department_name).toLowerCase().trim()
          : '';
        if (teamDeptId && selDeptIds.includes(teamDeptId)) return true;
        if (teamDeptName && selDeptNames.includes(teamDeptName)) return true;
        return false;
      });
    }

    if (term) {
      list = list.filter((t) => (t.name || '').toLowerCase().includes(term));
    }
    return [...list].sort((a, b) => {
      const aSel = this.selectedUserTeams.includes(String(a.id));
      const bSel = this.selectedUserTeams.includes(String(b.id));
      if (aSel && !bSel) return -1;
      if (!aSel && bSel) return 1;
      return (a.name || '').localeCompare(b.name || '');
    });
  }

  isAllUserTeamsSelected(): boolean {
    const items = this.filteredUserTeamsForFilter || [];
    return items.length > 0 && items.every((t) => this.selectedUserTeams.includes(String(t.id)));
  }

  toggleSelectAllUserTeams(): void {
    const items = this.filteredUserTeamsForFilter || [];
    if (this.isAllUserTeamsSelected()) {
      this.selectedUserTeams = [];
    } else {
      this.selectedUserTeams = items.map((t) => String(t.id));
    }
    this.markUserFiltersDirty();
  }

  // ── Campus Filter ──
  get filteredUserCampusesForFilter(): Array<{ id: string; name: string }> {
    const term = (this.userCampusSearch || '').trim().toLowerCase();
    let list = this.userCampuses || [];
    if (this.selectedUserCountries && this.selectedUserCountries.length > 0) {
      const selectedCodes = this.selectedUserCountries.map((c) => c.toLowerCase());
      list = list.filter((c) =>
        selectedCodes.some(
          (sc) =>
            sc === String(c.country_id || '').toLowerCase() ||
            sc === String(c.country_name || '').toLowerCase()
        )
      );
    }
    if (this.selectedUserCities && this.selectedUserCities.length > 0) {
      const selectedCityNames = this.selectedUserCities.map((ct) => ct.toLowerCase());
      list = list.filter((c) =>
        selectedCityNames.some(
          (sc) =>
            sc === String(c.city_id || '').toLowerCase() ||
            sc === String(c.city_name || '').toLowerCase()
        )
      );
    }
    if (term) {
      list = list.filter((c) => (c.name || '').toLowerCase().includes(term));
    }
    return [...list].sort((a, b) => {
      const aSel = this.selectedUserCampuses.includes(String(a.id));
      const bSel = this.selectedUserCampuses.includes(String(b.id));
      if (aSel && !bSel) return -1;
      if (!aSel && bSel) return 1;
      return (a.name || '').localeCompare(b.name || '');
    });
  }

  isAllUserCampusesSelected(): boolean {
    const items = this.filteredUserCampusesForFilter || [];
    return items.length > 0 && items.every((c) => this.selectedUserCampuses.includes(String(c.id)));
  }

  toggleSelectAllUserCampuses(): void {
    const items = this.filteredUserCampusesForFilter || [];
    if (this.isAllUserCampusesSelected()) {
      this.selectedUserCampuses = [];
    } else {
      this.selectedUserCampuses = items.map((c) => String(c.id));
    }
    this.markUserFiltersDirty();
  }

  private pruneSelectedUserCampuses(): void {
    const validCampusIds = new Set(
      (this.filteredUserCampusesForFilter || []).map((campus) => String(campus.id))
    );
    this.selectedUserCampuses = (this.selectedUserCampuses || []).filter((id) =>
      validCampusIds.has(String(id))
    );
  }

  // ── Date Range Dialog ──
  openJoinedDateRangePicker(): void {
    const dialogRef = this.dialog.open(DateRangePickerDialogComponent, {
      width: '520px',
      data: {
        startDate: this.userFilters.joined_after,
        endDate: this.userFilters.joined_before,
      },
    });

    dialogRef.afterClosed().subscribe((res: DateRangeDialogResult | undefined) => {
      if (res) {
        this.userFilters.joined_after = res.startDate;
        this.userFilters.joined_before = res.endDate;
        this.markUserFiltersDirty();
      }
    });
  }

  getJoinedDateRangeDisplay(): string {
    const start = this.userFilters.joined_after;
    const end = this.userFilters.joined_before;
    if (!start && !end) return '';
    const format = (d: any) => {
      if (!d) return '';
      const dt = d instanceof Date ? d : new Date(d);
      if (isNaN(dt.getTime())) return '';
      const dd = String(dt.getDate()).padStart(2, '0');
      const mm = String(dt.getMonth() + 1).padStart(2, '0');
      const yyyy = dt.getFullYear();
      return `${dd}/${mm}/${yyyy}`;
    };
    const startStr = format(start);
    const endStr = format(end);
    if (startStr && endStr) return `${startStr} - ${endStr}`;
    if (startStr) return `From ${startStr}`;
    if (endStr) return `Until ${endStr}`;
    return '';
  }

  private formatFilterDate(date: Date | null): string {
    if (!date) return '';
    const d = new Date(date);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  // ── Filter Chips ──
  get hasUserFilterValues(): boolean {
    return (
      (this.selectedUserCountries && this.selectedUserCountries.length > 0) ||
      (this.selectedUserCities && this.selectedUserCities.length > 0) ||
      (this.selectedUserCampuses && this.selectedUserCampuses.length > 0) ||
      (this.selectedUserDepartments && this.selectedUserDepartments.length > 0) ||
      (this.selectedUserTeams && this.selectedUserTeams.length > 0) ||
      !!this.userFilters.joined_after ||
      !!this.userFilters.joined_before
    );
  }

  get hasAppliedUserFilters(): boolean {
    return this.userFiltersApplied && this.hasUserFilterValues;
  }

  get appliedUserFilterChips(): Array<{ key: string; label: string }> {
    if (!this.hasAppliedUserFilters) return [];
    const chips: Array<{ key: string; label: string }> = [];

    if (this.selectedUserCountries && this.selectedUserCountries.length) {
      const labels = this.selectedUserCountries
        .map(
          (code) =>
            this.superAdminUserCountries.find((c) => String(c.code) === String(code))?.name || code
        )
        .filter(Boolean);
      chips.push({ key: 'country', label: `Country: ${labels.join(', ')}` });
    }

    if (this.selectedUserCities && this.selectedUserCities.length) {
      chips.push({ key: 'city', label: `City: ${this.selectedUserCities.join(', ')}` });
    }

    if (this.selectedUserDepartments && this.selectedUserDepartments.length) {
      const labels = this.selectedUserDepartments
        .map((id) => this.departments.find((d) => String(d.id) === String(id))?.name || id)
        .filter(Boolean);
      chips.push({
        key: 'department',
        label: `${this.terminology.deptPluralLabel || this.terminology.deptPlural || 'Departments'}: ${labels.join(', ')}`,
      });
    }

    if (this.selectedUserTeams && this.selectedUserTeams.length) {
      const labels = this.selectedUserTeams
        .map((id) => this.teams.find((t) => String(t.id) === String(id))?.name || id)
        .filter(Boolean);
      chips.push({
        key: 'team',
        label: `${this.terminology.teamPluralLabel || this.terminology.teamPlural || 'Teams'}: ${labels.join(', ')}`,
      });
    }

    if (this.selectedUserCampuses && this.selectedUserCampuses.length) {
      const labels = this.selectedUserCampuses
        .map((id) => this.userCampuses.find((c) => String(c.id) === String(id))?.name || id)
        .filter(Boolean);
      chips.push({ key: 'campus', label: `Campus: ${labels.join(', ')}` });
    }

    const dateRangeDisplay = this.getJoinedDateRangeDisplay();
    if (dateRangeDisplay) {
      chips.push({ key: 'joined_date', label: `Joined: ${dateRangeDisplay}` });
    }
    return chips;
  }

  removeUserFilter(key: string): void {
    if (key === 'country') {
      this.selectedUserCountries = [];
      this.onUserCountryChange();
    }
    if (key === 'city') {
      this.selectedUserCities = [];
    }
    if (key === 'campus') {
      this.selectedUserCampuses = [];
    }
    if (key === 'department') {
      this.selectedUserDepartments = [];
    }
    if (key === 'team') {
      this.selectedUserTeams = [];
    }
    if (key === 'joined_date') {
      this.userFilters.joined_after = null;
      this.userFilters.joined_before = null;
    }
    if (this.hasUserFilterValues) {
      this.userFiltersApplied = true;
      this.loadUsers();
    } else {
      this.userFiltersApplied = false;
      this.userLoadSeq++;
      this.paperUsers = [];
      this.loadingPaperUsers = false;
    }
  }

  clearUserFilters(): void {
    this.userLoadSeq++;
    this.userFiltersApplied = false;
    this.selectedUserCountries = [];
    this.selectedUserCities = [];
    this.selectedUserCampuses = [];
    this.selectedUserDepartments = [];
    this.selectedUserTeams = [];
    this.userCountrySearch = '';
    this.userCitySearch = '';
    this.userCampusSearch = '';
    this.userDepartmentSearch = '';
    this.userTeamSearch = '';
    this.userFilters = {
      joined_after: null,
      joined_before: null,
    };
    this.paperUsers = [];
    this.paperUsersLoadError = '';
    this.loadingPaperUsers = false;
  }

  resetUserFilters(): void {
    this.clearUserFilters();
  }

  markUserFiltersDirty(): void {
    if (!this.userFiltersApplied && !this.loadingPaperUsers && this.paperUsers.length === 0) return;
    this.userLoadSeq++;
    this.userFiltersApplied = false;
    this.loadingPaperUsers = false;
    this.paperUsers = [];
    this.paperUsersLoadError = '';
    this.assignmentUserSearch = '';
  }

  applyUserFilters(): void {
    if (!this.institute || !this.hasUserFilterValues) return;
    this.userFiltersApplied = true;
    this.loadUsers();
    this.closeUserFiltersOverlay();
  }

  // ── Load Users from backend ──
  loadUsers(): void {
    if (!this.institute || !this.hasAppliedUserFilters) {
      this.userLoadSeq++;
      this.paperUsers = [];
      this.paperUsersLoadError = '';
      this.loadingPaperUsers = false;
      return;
    }
    const requestSeq = ++this.userLoadSeq;
    this.loadingPaperUsers = true;
    this.paperUsersLoadError = '';
    const url = `${API_BASE}/get-users`;
    const params: any = {
      pageSize: 10000,
      pageNumber: 1,
      institute_id: this.institute,
      active_status: 'true',
      _ts: Date.now(),
    };

    if (this.selectedUserDepartments && this.selectedUserDepartments.length) {
      params.department = this.selectedUserDepartments.join(',');
    }
    if (this.selectedUserTeams && this.selectedUserTeams.length) {
      params.team = this.selectedUserTeams.join(',');
    }
    if (this.selectedUserCountries && this.selectedUserCountries.length) {
      params.country = this.selectedUserCountries.join(',');
    }
    if (this.selectedUserCities && this.selectedUserCities.length) {
      params.city = this.selectedUserCities.join(',');
    }
    if (this.selectedUserCampuses && this.selectedUserCampuses.length) {
      params.campus = this.selectedUserCampuses.join(',');
    }
    if (this.userFilters.joined_after) {
      params.joined_after = this.formatFilterDate(this.userFilters.joined_after);
    }
    if (this.userFilters.joined_before) {
      params.joined_before = this.formatFilterDate(this.userFilters.joined_before);
    }

    this.http
      .get<any>(url, {
        params,
        ...this.explicitInstituteRequestOptions(),
      })
      .subscribe({
      next: (res) => {
        if (requestSeq !== this.userLoadSeq || !this.hasAppliedUserFilters) return;
        if (res?.status === false || res?.status === 'false') {
          this.paperUsers = [];
          this.paperUsersLoadError =
            res?.statusMessage || res?.message || 'Unable to load users for the selected filters.';
          this.loadingPaperUsers = false;
          return;
        }
        const dataCandidate = res?.data?.users ?? res?.users ?? res?.data ?? res;
        const data = Array.isArray(dataCandidate) ? dataCandidate : [];
        const fetched = data
          .map((u: any) => ({
            id: String(u.user_id || u.id || ''),
            name:
              u.full_name ||
              u.user_name ||
              u.name ||
              `${u.first_name || ''} ${u.last_name || ''}`.trim() ||
              u.email,
            email: u.email || '',
            department:
              (u.department && (u.department.department_name || u.department.name)) ||
              u.department_name ||
              '',
            team: (u.team && (u.team.team_name || u.team.name)) || u.team_name || '',
            campus: (u.campus && (u.campus.campus_name || u.campus.name)) || u.campus_name || '',
            departmentId: String(u.department?.department_id || u.department_id || ''),
            teamId: String(u.team?.team_id || u.team_id || ''),
          }))
          .filter((u: any) => !!u.id);

        const combined: CreateQuestionPaperComponent['paperUsers'] = [...fetched];
        if (this.selectedPaperUsers.length > 0) {
          for (const u of this.paperUsers) {
            if (this.selectedPaperUsers.includes(u.id) && !combined.some((x) => x.id === u.id)) {
              combined.unshift(u);
            }
          }
        }
        this.paperUsers = combined;
        if (this.assignableUserCount === null && fetched.length > 0) {
          this.assignableUserCount = fetched.length;
        }
        this.paperUsersLoadError = '';
        this.loadingPaperUsers = false;
      },
      error: (err) => {
        if (requestSeq !== this.userLoadSeq) return;
        console.warn('Failed to load users for assignment', err);
        this.paperUsers = [];
        this.paperUsersLoadError =
          err?.error?.statusMessage ||
          err?.error?.message ||
          err?.message ||
          'Unable to load users. Please check your connection and try again.';
        this.loadingPaperUsers = false;
      },
      });
  }

  get filteredPaperUsers() {
    const term = (this.assignmentUserSearch || '').trim().toLowerCase();
    if (!term) return this.paperUsers;
    return this.paperUsers.filter((user) => {
      return (
        (user.name || '').toLowerCase().includes(term) ||
        (user.email || '').toLowerCase().includes(term) ||
        (user.department || '').toLowerCase().includes(term) ||
        (user.team || '').toLowerCase().includes(term) ||
        (user.campus || '').toLowerCase().includes(term)
      );
    });
  }

  get areAllVisiblePaperUsersSelected(): boolean {
    return (
      this.filteredPaperUsers.length > 0 &&
      this.filteredPaperUsers.every((user) => this.selectedPaperUsers.includes(user.id))
    );
  }

  get areSomeVisiblePaperUsersSelected(): boolean {
    const selectedCount = this.filteredPaperUsers.filter((user) =>
      this.selectedPaperUsers.includes(user.id)
    ).length;
    return selectedCount > 0 && selectedCount < this.filteredPaperUsers.length;
  }

  togglePaperUser(userId: string, checked: boolean): void {
    const id = String(userId);
    if (checked && !this.selectedPaperUsers.includes(id)) {
      this.selectedPaperUsers = [...this.selectedPaperUsers, id];
      this.markDirty();
    } else if (!checked) {
      this.selectedPaperUsers = this.selectedPaperUsers.filter((selectedId) => selectedId !== id);
      this.markDirty();
    }
  }

  toggleAllVisiblePaperUsers(checked: boolean): void {
    const visibleIds = this.filteredPaperUsers.map((user) => user.id);
    if (checked) {
      this.selectedPaperUsers = Array.from(new Set([...this.selectedPaperUsers, ...visibleIds]));
    } else {
      const visibleSet = new Set(visibleIds);
      this.selectedPaperUsers = this.selectedPaperUsers.filter((id) => !visibleSet.has(id));
    }
    this.markDirty();
  }

  trackPaperUserById(_: number, user: { id: string }): string {
    return user.id;
  }

  onCategoryChange(catId: string) {
    const found = (this.categories || []).find((c) => String(c.category_id) === String(catId));
    if (found) this.loadQuestionBankDraft(found);
  }

  viewCategoryQuestions(category: any) {
    if (!category || !category.category_id) return;
    if (
      String(category.category_id) === String(this.activeQuestionCategoryId) &&
      this.questionsForCategory.length
    ) {
      this.activeQuestionCategoryId = '';
      this.activeQuestionCategoryName = '';
      this.questionsForCategory = [];
      this.selectedQuestionIds = [];
      this.selectAllQuestions = false;
      return;
    }
    this.activeQuestionCategoryId = category.category_id;
    this.activeQuestionCategoryName = category.name || 'Selected category';
    this.loadQuestionsForCategory(
      category.category_id,
      Array.isArray(category.question_ids) ? category.question_ids : []
    );
  }

  isCategoryQuestionsExpanded(category: any): boolean {
    return (
      !!category &&
      String(category.category_id) === String(this.activeQuestionCategoryId) &&
      this.questionsForCategory.length > 0
    );
  }

  loadQuestionsForCategory(
    catId: string,
    preselectedQuestionIds: any[] = [],
    populateQuestionCount = false
  ) {
    this.loader.show();
    const requestSeq = ++this.questionLoadSeq;
    this.questionsForCategory = [];
    this.selectedQuestionIds = (preselectedQuestionIds || []).map((id) => String(id));
    this.selectAllQuestions = false;
    if (!catId) {
      this.loader.hide();
      return;
    }
    const found = this.categories.find((c) => String(c.category_id) === String(catId));
    this.activeQuestionCategoryId = catId;
    this.activeQuestionCategoryName =
      found?.name || this.activeQuestionCategoryName || 'Selected category';
    const url = `${API_BASE}/get-questions-details?category_id=${encodeURIComponent(catId)}`;
    this.http.get<any>(url).subscribe({
      next: (res) => {
        if (requestSeq !== this.questionLoadSeq) return;
        const arr = Array.isArray(res) ? res : res?.data || [];
        this.questionsForCategory = arr.map((q: any, i: number) => ({
          id: q.id || q.question_id || q._id || String(i),
          question: q.question || q.text || q.title || '',
          raw: q,
        }));
        if (populateQuestionCount) {
          this.newCategory.questions = this.questionsForCategory.length;
          this.newCategory.randomize_questions = true;
          this.selectedQuestionIds = [];
          this.selectAllQuestions = false;
          this.validateNewCategoryQuestionCount(false);
          return;
        }
        this.selectAllQuestions =
          this.questionsForCategory.length > 0 &&
          this.questionsForCategory.every((q) => this.selectedQuestionIds.includes(String(q.id)));
        this.lastAddedQuestionSelectionByCategory[String(catId)] = this.getQuestionSelectionKey(
          this.selectedQuestionIds
        );
      },
      error: (err) => {
        if (requestSeq !== this.questionLoadSeq) return;
        console.warn('Failed to load questions for category', err);
        this.questionsForCategory = [];
        if (populateQuestionCount) {
          this.newCategory.questions = 0;
          this.selectedQuestionIds = [];
          this.questionCountError = 'Unable to load questions for the selected Question Bank.';
        }
      },
      complete: () => {
        if (requestSeq === this.questionLoadSeq) this.loader.hide();
      },
    });
  }

  onNewCategoryQuestionCountChange(value: any) {
    this.newCategory.questions = Number(value) || 0;
    this.validateNewCategoryQuestionCount(false);
  }

  stripLeadingZeros(event: Event) {
    const input = event.target as HTMLInputElement;
    const raw = input.value;
    if (raw.length > 1 && raw.startsWith('0')) {
      input.value = String(parseInt(raw, 10) || '');
    }
  }

  onNewCategoryRandomizeChange(checked: boolean) {
    this.newCategory.randomize_questions = !!checked;
    this.questionCountError = '';
    // When checking "Include Questions Randomly", deselect all manually selected questions
    // before random selection mode is activated
    if (checked) {
      this.selectedQuestionIds = [];
      this.selectAllQuestions = false;
    }
    // When unchecking "Include Questions Randomly", deselect all previously selected questions
    if (!checked) {
      this.selectedQuestionIds = [];
      this.selectAllQuestions = false;
    }
    this.validateNewCategoryQuestionCount(false);
  }

  get selectedQuestionBankQuestionCount(): number {
    if (!this.selectedCategory) return 0;
    return this.tempQuestionsForCategory.length;
  }

  get canAddSelectedQuestionBank(): boolean {
    const available = this.selectedQuestionBankQuestionCount;
    const requested = Number(this.newCategory.questions) || 0;
    return !!this.selectedCategory && available > 0 && requested >= 1 && requested <= available;
  }

  get canAddSelectedQuestionBankQuestions(): boolean {
    if (!this.activeQuestionCategoryId) return false;
    const isFocused = String(this.activeQuestionCategoryId) === String(this.selectedCategory);
    if (isFocused) {
      if (!this.canAddSelectedQuestionBank) return false;
      if (this.newCategory.randomize_questions)
        return !this.shouldBlockRandomAllQuestionSelection();
      // Fixed (non-randomized) mode: a valid count alone is enough — the system will
      // randomly pick that many questions once. Manual picks are still supported and,
      // when present, must differ from what was last added to re-enable the button.
      if (!this.selectedQuestionIds.length) return true;
      const categoryId = String(this.activeQuestionCategoryId);
      return (
        this.getQuestionSelectionKey(this.selectedQuestionIds) !==
        this.lastAddedQuestionSelectionByCategory[categoryId]
      );
    }
    if (!this.questionsForCategory.length || !this.selectedQuestionIds.length) return false;
    const categoryId = String(this.activeQuestionCategoryId);
    return (
      this.getQuestionSelectionKey(this.selectedQuestionIds) !==
      this.lastAddedQuestionSelectionByCategory[categoryId]
    );
  }

  private getQuestionSelectionKey(ids: any[]): string {
    return (ids || [])
      .map((id) => String(id))
      .sort()
      .join('|');
  }

  isNewCategoryQuestionCountValid(): boolean {
    return this.canAddSelectedQuestionBank;
  }

  private validateNewCategoryQuestionCount(
    showNotification: boolean,
    updateMessage = true
  ): boolean {
    const available = this.selectedQuestionBankQuestionCount;
    const requested = Number(this.newCategory.questions) || 0;
    const maxMessage = `The selected Question Bank contains only ${available} questions. Please enter a number between 1 and ${available}.`;
    const minMessage =
      available > 0
        ? `Please enter a number between 1 and ${available}.`
        : 'The selected Question Bank does not contain any questions.';
    const allRandomMessage = `You have selected all available questions. Random selection has no effect because every student will receive the same questions.`;
    let message = '';

    if (!this.selectedCategory) message = '';
    else if (available <= 0) message = minMessage;
    else if (requested < 1) message = minMessage;
    else if (requested > available) message = maxMessage;
    else if (this.newCategory.randomize_questions && requested === available)
      message = allRandomMessage;
    // Validate that manually selected questions match the specified count
    // (only when not randomized and the user has started selecting questions)
    else if (
      !this.newCategory.randomize_questions &&
      this.selectedQuestionIds.length > 0 &&
      this.selectedQuestionIds.length !== requested
    ) {
      const remaining = requested - this.selectedQuestionIds.length;
      if (remaining > 0) {
        message = `You have specified ${requested} questions to be included. Please select ${remaining} more question${remaining !== 1 ? 's' : ''} to continue.`;
      } else {
        const excess = this.selectedQuestionIds.length - requested;
        message = `You have specified ${requested} questions to be included, but selected ${this.selectedQuestionIds.length}. Please deselect ${excess} question${excess !== 1 ? 's' : ''} to continue.`;
      }
    }

    if (updateMessage) this.questionCountError = message;
    if (message && showNotification && message !== allRandomMessage) notify(message, 'error');
    return !message;
  }

  private shouldBlockRandomAllQuestionSelection(): boolean {
    return false;
  }

  private getDraftQuestionIds(): string[] {
    if (this.newCategory.randomize_questions) return [];
    const requested = Number(this.newCategory.questions) || 0;
    return this.tempQuestionsForCategory.slice(0, requested).map((q) => String(q.id));
  }

  private applyNewCategoryQuestionCountSelection(
    showNotification: boolean,
    updateMessage = true
  ): boolean {
    return this.validateNewCategoryQuestionCount(showNotification, updateMessage);
  }

  isActiveQuestionBankRandomized(): boolean {
    if (String(this.activeQuestionCategoryId || '') === String(this.selectedCategory || ''))
      return !!this.newCategory.randomize_questions;
    const activeCategory = (this.model.categories || []).find(
      (c: any) => String(c.category_id) === String(this.activeQuestionCategoryId)
    );
    return !!activeCategory?.randomize_questions;
  }
  toggleSelectAllQuestions(checked: boolean) {
    this.selectAllQuestions = !!checked;
    if (this.selectAllQuestions)
      this.selectedQuestionIds = this.questionsForCategory.map((q) => String(q.id));
    else this.selectedQuestionIds = [];
    this.syncActiveCategoryQuestionSelection();
    this.validateNewCategoryQuestionCount(false);
  }

  toggleQuestionSelection(id: string, checked: boolean) {
    const sid = String(id);
    if (checked) {
      if (this.selectedQuestionIds.indexOf(sid) === -1) this.selectedQuestionIds.push(sid);
    } else {
      this.selectedQuestionIds = this.selectedQuestionIds.filter((x) => x !== sid);
      this.selectAllQuestions = false;
    }
    if (checked)
      this.selectAllQuestions =
        this.questionsForCategory.length > 0 &&
        this.questionsForCategory.every((q) => this.selectedQuestionIds.includes(String(q.id)));
    this.syncActiveCategoryQuestionSelection();
    this.validateNewCategoryQuestionCount(false);
  }

  private syncActiveCategoryQuestionSelection() {
    if (!this.activeQuestionCategoryId || !Array.isArray(this.model.categories)) return;
    const idx = this.model.categories.findIndex(
      (c: any) => String(c.category_id) === String(this.activeQuestionCategoryId)
    );
    if (idx < 0) return;
    if ((this.model.categories[idx] as any).randomize_questions) return;
    const updated = {
      ...this.model.categories[idx],
      question_ids: [...this.selectedQuestionIds],
      questions: this.selectedQuestionIds.length,
      total_marks: this.calculateTotalMarks(
        this.selectedQuestionIds.length,
        this.getMarksPerQuestion(this.model.categories[idx])
      ),
    };
    this.model.categories = this.model.categories.map((c, i) => (i === idx ? updated : c));
  }

  // Returns true if any category in the model has randomize_questions truthy

  isQuestionBankOptionChecked(cat: any): boolean {
    const catId = String(cat?.category_id || '');
    if (!catId) return false;
    return (
      Array.isArray(this.model.categories) &&
      this.model.categories.some((c: any) => String(c?.category_id || '') === catId)
    );
  }
  anyCategoryRandomized(): boolean {
    try {
      if (!Array.isArray(this.model.categories)) return false;
      return this.model.categories.some((c: any) => !!c && !!c.randomize_questions);
    } catch (e) {
      return false;
    }
  }

  get totalQuestions(): number {
    if (!Array.isArray(this.model.categories)) return 0;
    return this.model.categories.reduce((sum, c) => {
      const byIds = Array.isArray((c as any).question_ids) ? (c as any).question_ids.length : 0;
      const byNum = typeof (c as any).questions === 'number' ? Number((c as any).questions) : 0;
      return sum + (byIds > 0 ? byIds : byNum);
    }, 0);
  }

  /** Return current user id from session storage if available */
  getCurrentUserId(): string | null {
    try {
      const raw = sessionStorage.getItem('user_profile') || sessionStorage.getItem('user');
      if (!raw) return null;
      const u = JSON.parse(raw);
      return u && (u.user_id || u.id || u.userId || u._id)
        ? String(u.user_id || u.id || u.userId || u._id)
        : null;
    } catch (e) {
      return null;
    }
  }

  private getExamSaveErrorMessage(err: any, fallback: string): string {
    const serverMessage = err?.error?.statusMessage || err?.error?.message || err?.message || '';
    const raw = typeof err?.error === 'string' ? err.error : JSON.stringify(err?.error || {});
    const combined = `${serverMessage} ${raw}`.toLowerCase();
    if (combined.includes('string or binary data would be truncated')) {
      return 'Could not save test. One of the fields is longer than the database allows. Please shorten the description and try again.';
    }
    return serverMessage || fallback;
  }

  onPassMarkInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input && input.value !== '') {
      let val = Number(input.value);
      if (val > 100) {
        input.value = '100';
        this.passMark = 100;
      } else if (val < 0) {
        input.value = '0';
        this.passMark = 0;
      }
    }
  }

  onPassMarkChange(value: any): void {
    if (value !== null && value !== undefined && value !== '') {
      const num = Number(value);
      if (num > 100) {
        this.passMark = 100;
      } else if (num < 0) {
        this.passMark = 0;
      }
    }
  }

  setAttempts(attempts: number): void {
    this.numberOfAttempts = attempts;
  }

  loadCreatedQuestionPapersForDropdown(instituteId?: string): void {
    const reqSeq = ++this.templateDropdownLoadSeq;
    const inst = instituteId || this.institute;
    let url = `${API_BASE}/get-exams-details?test_mode=paper&summary_only=true&is_draft=0`;
    if (inst) {
      url += `&institute_id=${encodeURIComponent(inst)}`;
    }
    this.loadingTemplates = true;
    this.http.get<any>(url).subscribe({
      next: (res) => {
        if (reqSeq !== this.templateDropdownLoadSeq) return;
        this.loadingTemplates = false;
        let list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        if (inst) {
          list = list.filter((p: any) => !p.institute_id || String(p.institute_id) === String(inst));
        }
        this.availableQuestionPaperTemplates = (list || []).filter(
          (p: any) => p && (p.title || p.name) && !p.template_id && !p.master_exam_id && !(/\s+-\s+\d{2}\/\d{2}\/\d{4}\s+\d{2}:\d{2}/.test(p.title || p.name || '')) && !this.isPaperDraft(p)
        );
        this.cdr.detectChanges();

        const wantTemplateId = this.selectedQuestionPaperTemplateId || this.editExamId;
        if (wantTemplateId) {
          const match = this.availableQuestionPaperTemplates.find((p: any) => String(p.test_id || p.exam_id || p.id) === String(wantTemplateId));
          if (match) {
            this.selectedQuestionPaperTemplateId = String(match.test_id || match.exam_id || match.id);
            this.selectedQuestionPaperTitle = match.title || match.name || '';
            if (!this.publishedScheduleName) {
              this.publishedScheduleName = this.generateDefaultScheduleName(this.selectedQuestionPaperTitle);
            }
          }
        }
      },
      error: () => {
        if (reqSeq !== this.templateDropdownLoadSeq) return;
        this.loadingTemplates = false;
        this.availableQuestionPaperTemplates = [];
        this.cdr.detectChanges();
      }
    });
  }

  onQuestionPaperTemplateChange(templateId: string): void {
    const reqSeq = ++this.templateDetailLoadSeq;
    this.selectedQuestionPaperTemplateId = templateId;
    if (!templateId) {
      this.loadingTemplateDetails = false;
      return;
    }

    const chosenPaper = (this.availableQuestionPaperTemplates || []).find(
      (p: any) => String(p.exam_id || p.test_id || p.id) === String(templateId)
    );
    const resolvedInst = chosenPaper?.institute_id || this.filterPaperInstituteId || this.institute;
    let url = `${API_BASE}/get-exams-details?exam_id=${encodeURIComponent(templateId)}&test_mode=paper`;
    if (resolvedInst) {
      url += `&institute_id=${encodeURIComponent(String(resolvedInst))}`;
    }

    this.loadingTemplateDetails = true;
    this.http.get<any>(url).subscribe({
      next: (res) => {
        if (reqSeq !== this.templateDetailLoadSeq) return;
        const item = Array.isArray(res?.data) && res.data.length ? res.data[0] : res?.data || res;
        if (!item) {
          this.loadingTemplateDetails = false;
          this.cdr.detectChanges();
          return;
        }

        this.title = item.title || item.name || '';
        if (!this.selectedQuestionPaperTitle && this.title) {
          this.selectedQuestionPaperTitle = this.title;
        }
        if (!this.editingScheduleId && !this.scheduleNameManuallyEdited) {
          const dateTime = this.formatSchedulerDateTime(new Date());
          const paperTitle = (this.title || '').trim();
          this.publishedScheduleName = paperTitle ? `${paperTitle} - ${dateTime}` : dateTime;
        }
        this.description = item.description || item.desc || '';
        const mins = Number(item.duration_mins || item.duration);
        if (mins && (!this.editingScheduleId || !this.durationMinutes)) {
          this.durationMinutes = mins;
          this.durationLabel = this.formatDurationLabel(mins);
        }
        if (!this.editingScheduleId || !this.startDateTime) {
          if (item.start_time || item.exam_date || item.start) {
            const rawDate = item.start_time || item.exam_date || item.start;
            this.examDate = String(rawDate).split('T')[0];
          }
        }
        const instRaw = item.institute;
        const itemInst = (instRaw && (instRaw.institute_id || instRaw.id)) || item.institute_id || (typeof instRaw === 'string' ? instRaw : '');
        if (itemInst) {
          this.institute = String(itemInst);
          this.filterPaperInstituteId = this.institute;
          const matchInst = this.institutes?.find((i) => String(i.id) === String(this.institute));
          const instName = matchInst?.name || this.instituteNameDisplay || (typeof instRaw === 'object' ? (instRaw.name || instRaw.institute_name) : '') || item.institute_name || '';
          if (instName) {
            this.selectedInstituteName = instName;
          }
          this.loadDepartments(this.institute);
          this.loadTeams(this.institute);
          this.loadSubjects(this.institute);
        }

        const deptIds = this.extractEntityIds(item.departments, item.department_id || item.department, ['id', 'department_id', 'dept_id', 'name']);
        if (deptIds.length && (!this.editingScheduleId || !this.selectedDepartments.length)) {
          this.selectedDepartments = [deptIds[0]];
          if (this.editingScheduleId && !this.initialScheduleDepartments.length) {
            this.initialScheduleDepartments = [...this.selectedDepartments];
          }
        }
        const teamIds = this.extractEntityIds(item.teams, item.team_id || item.team, ['id', 'team_id', 'teamId', 'name']);
        if (teamIds.length && (!this.editingScheduleId || !this.selectedTeams.length)) {
          this.selectedTeams = teamIds;
          if (this.teams.length) {
            this.syncAllTeamsMarker();
          }
          if (this.editingScheduleId && !this.initialScheduleTeams.length) {
            this.initialScheduleTeams = [...teamIds];
          }
        }
        if (item.total_marks !== undefined && item.total_marks !== null) {
          this.totalMarksOverride = Number(item.total_marks);
        } else if (item.totalMarks !== undefined && item.totalMarks !== null) {
          this.totalMarksOverride = Number(item.totalMarks);
        }
        if (item.pass_mark !== undefined || item.passMark !== undefined) {
          this.passMark = item.pass_mark ?? item.passMark;
        }
        if (item.subject_id) {
          this.subject_id = String(item.subject_id);
          this.subject_name = item.subject_name || '';
        }
        if (Array.isArray(item.sections) && item.sections.length > 0) {
          this.sections = item.sections.map((sec: any, idx: number) => ({
            section_id: sec.section_id || sec.id || null,
            name: sec.name || `Section ${idx + 1}`,
            sub_heading: sec.sub_heading || sec.instructions || '',
            instructions: sec.instructions || sec.sub_heading || '',
            question_type: sec.question_type || 'objective',
            targetCount: Number(sec.target_count ?? sec.targetCount) || null,
            maxQuestionsToAnswer: Number(sec.max_questions_to_answer ?? sec.maxQuestionsToAnswer) || null,
            order_number: sec.order_number || idx + 1,
            questions: Array.isArray(sec.questions)
              ? sec.questions.map((q: any) => {
                  const imgUrl = q.image_url || (Array.isArray(q.media) && q.media.length ? (q.media[0].file_url || q.media[0].url) : '') || (q.raw?.media?.[0]?.file_url || q.raw?.image_url) || '';
                  const mediaArr = Array.isArray(q.media) && q.media.length ? q.media : (imgUrl ? [{ media_type: 'image', file_url: imgUrl, url: imgUrl }] : (q.raw?.media || []));
                  return {
                    id: String(q.question_id || q.id),
                    question: q.question || q.question_text || q.text || 'Question',
                    type: q.type || q.question_type || sec.question_type || 'objective',
                    marks: Number(q.marks ?? q.mark ?? 1),
                    category_id: q.category_id ? String(q.category_id) : undefined,
                    category_name: q.category_name || undefined,
                    options: q.options || q.choices || (q.raw ? q.raw.options : []),
                    sub_questions: q.sub_questions || q.raw?.sub_questions || undefined,
                    answer: q.answer || '',
                    marking_scheme: q.marking_scheme || q.raw?.marking_scheme || null,
                    image_url: imgUrl,
                    media: mediaArr,
                    raw: q,
                  };
                })
              : [],
          }));
        } else {
          this.sections = [];
        }

        const srcCats = Array.isArray(item.categories)
          ? item.categories
          : Array.isArray(item.category_list)
            ? item.category_list
            : [];
        this.model.categories = srcCats.map((c: any) => this.normalizeEditCategory(c));
        this.hydrateMissingEditCategoryMarks();

        if (this.institute) {
          this.loadUsers();
        }
        this.loadingTemplateDetails = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        if (reqSeq === this.templateDetailLoadSeq) {
          this.loadingTemplateDetails = false;
          this.cdr.detectChanges();
        }
        notify(err?.error?.statusMessage || 'Failed to load question paper details', 'error');
      }
    });
  }

  get canCreatePaper(): boolean {
    if (this.readOnly) return false;
    if (!this.title || !this.title.trim()) return false;
    if (!this.institute) return false;
    if (!this.selectedDepartment) return false;
    if (!this.selectedTeam) return false;
    if (!this.subject_id) return false;
    if (this.durationMinutes === null || isNaN(Number(this.durationMinutes))) return false;
    if (!this.sections.length || this.totalPaperQuestionsCount === 0) return false;

    const targetMarks =
      this.totalMarksOverride !== null &&
      this.totalMarksOverride !== undefined &&
      Number(this.totalMarksOverride) > 0
        ? Number(this.totalMarksOverride)
        : 0;

    if (this.totalPaperMarks !== targetMarks) {
      return false;
    }

    if (!this.allQuestionsHaveAnswers) {
      return false;
    }

    return true;
  }

  get createDisabledReason(): string {
    if (this.readOnly) return 'Question paper is in read-only mode';
    if (!this.title || !this.title.trim()) return 'Title is required';
    if (!this.institute) return 'Institute is required';
    if (!this.selectedDepartment) return `${this.terminology.deptLabel || 'Department'} is required`;
    if (!this.selectedTeam) return `${this.terminology.teamLabel || 'Year'} is required`;
    if (!this.subject_id) return 'Subject is required';
    if (this.durationMinutes === null || isNaN(Number(this.durationMinutes))) return 'Duration is required';
    if (!this.sections.length || this.totalPaperQuestionsCount === 0) return 'Add at least one section with questions';

    const targetMarks =
      this.totalMarksOverride !== null &&
      this.totalMarksOverride !== undefined &&
      Number(this.totalMarksOverride) > 0
        ? Number(this.totalMarksOverride)
        : 0;

    if (this.totalPaperMarks !== targetMarks) {
      return `Section marks (${this.totalPaperMarks}) do not tally with Total Marks (${targetMarks})`;
    }

    if (!this.allQuestionsHaveAnswers) {
      return 'All questions must have an answer or answer key before creating the question paper';
    }

    return '';
  }

  get canPublish(): boolean {
    if (this.readOnly) return false;
    if (this.editingScheduleId) {
      if (!this.selectedPaperUsers.length) return false;
      if (this.durationMinutes === null || isNaN(Number(this.durationMinutes)) || Number(this.durationMinutes) <= 0) return false;
      if (!this.hasScheduleDetailsChanged) return false;
      return true;
    }
    if (this.isPublished) return false;
    if (this.formMode === 'publish') {
      if (!this.selectedQuestionPaperTemplateId) return false;
      if (!this.publishedScheduleName || !this.publishedScheduleName.trim()) return false;
    } else {
      if (!this.title || !this.title.trim()) return false;
    }
    if (!this.institute) return false;
    if (!this.selectedDepartment) return false;
    if (!this.selectedTeam) return false;
    if (!this.subject_id) return false;
    if (this.durationMinutes === null || isNaN(Number(this.durationMinutes)) || Number(this.durationMinutes) <= 0) return false;
    if (!this.sections.length || this.totalPaperQuestionsCount === 0) return false;
    if (!this.selectedPaperUsers.length) return false;

    // Target total marks (default is 50 if override not set)
    const targetMarks =
      this.totalMarksOverride !== null &&
      this.totalMarksOverride !== undefined &&
      Number(this.totalMarksOverride) > 0
        ? Number(this.totalMarksOverride)
        : 0;

    // Validate if marks tally exactly
    if (this.totalPaperMarks !== targetMarks) {
      return false;
    }

    if (!this.allQuestionsHaveAnswers) {
      return false;
    }

    return true;
  }

  get publishDisabledReason(): string {
    if (this.readOnly) return 'Question paper is in read-only mode';
    if (this.editingScheduleId) {
      if (!this.selectedPaperUsers.length) return 'Assign at least one user';
      if (this.durationMinutes === null || isNaN(Number(this.durationMinutes)) || Number(this.durationMinutes) <= 0) return 'Duration must be greater than 0 minutes';
      if (!this.hasScheduleDetailsChanged) return 'No changes made to schedule or assigned students';
      return '';
    }
    if (this.isPublished) return 'Question paper is in read-only mode';
    if (this.formMode === 'publish') {
      if (!this.selectedQuestionPaperTemplateId) return 'Please select a question paper to schedule test';
      if (!this.publishedScheduleName || !this.publishedScheduleName.trim()) return 'Schedule name is required to schedule test';
    } else {
      if (!this.title || !this.title.trim()) return 'Title is required to schedule test';
    }
    if (!this.institute) return 'Institute is required to schedule test';
    if (!this.selectedDepartment) return `${this.terminology.deptLabel || 'Department'} is required to schedule test`;
    if (!this.selectedTeam) return `${this.terminology.teamLabel || 'Year'} is required to schedule test`;
    if (!this.subject_id) return 'Subject is required to schedule test';
    if (this.durationMinutes === null || isNaN(Number(this.durationMinutes)) || Number(this.durationMinutes) <= 0) return 'Duration must be greater than 0 minutes';
    if (!this.sections.length || this.totalPaperQuestionsCount === 0) return 'Add at least one section with questions to schedule test';
    if (!this.selectedPaperUsers.length) return 'Assign at least one user to schedule test';

    const targetMarks =
      this.totalMarksOverride !== null &&
      this.totalMarksOverride !== undefined &&
      Number(this.totalMarksOverride) > 0
        ? Number(this.totalMarksOverride)
        : 0;

    if (this.totalPaperMarks !== targetMarks) {
      return `Section marks (${this.totalPaperMarks}) do not tally with Total Marks (${targetMarks})`;
    }

    if (!this.allQuestionsHaveAnswers) {
      return 'All questions must have an answer or answer key before creating the question paper';
    }

    return '';
  }

  save(publish: boolean = false, isDraft: boolean = false) {
    if (publish && !this.canPublish) {
      notify(this.publishDisabledReason || 'Cannot publish: section marks do not tally or required details are missing.', 'error');
      return;
    }

    if (!isDraft && this.formMode === 'create' && !publish && !this.canCreatePaper) {
      notify(this.createDisabledReason || 'Cannot create question paper: section marks do not tally or required details are missing.', 'error');
      return;
    }

    // basic validation
    if (this.formMode === 'publish') {
      if (!this.publishedScheduleName || !this.publishedScheduleName.trim()) {
        notify('Schedule name is required', 'error');
        return;
      }
    } else {
      if (!this.title || !this.title.trim()) {
        notify('Title is required', 'error');
        return;
      }
    }
    if (!this.institute) {
      notify('Institute is required', 'error');
      return;
    }
    if (!this.selectedDepartment) {
      notify(`${this.terminology.deptLabel || 'Department'} is required`, 'error');
      return;
    }
    if (!this.selectedTeam) {
      notify(`${this.terminology.teamLabel || 'Year'} is required`, 'error');
      return;
    }
    if (!this.subject_id) {
      notify('Subject is required', 'error');
      return;
    }
    if (this.durationMinutes === null || isNaN(Number(this.durationMinutes)) || Number(this.durationMinutes) <= 0) {
      notify('Duration must be greater than 0 minutes', 'error');
      return;
    }
    if (
      this.passMark !== null &&
      this.passMark !== undefined &&
      (Number(this.passMark) < 0 || Number(this.passMark) > 100)
    ) {
      notify('Pass Percentage must be between 0 and 100', 'error');
      return;
    }
    if (!this.sections.length || this.totalPaperQuestionsCount === 0) {
      notify('Please add at least one section with questions before saving', 'error');
      return;
    }
    if (publish && !this.selectedPaperUsers.length) {
      notify('Please select at least one user to assign this question paper.', 'error');
      return;
    }
    if (this.formMode === 'publish') {
      const rvErr = validatePaperReviewSettings(this.paperReviewSettings);
      if (rvErr) {
        notify(rvErr, 'error');
        return;
      }
    }

    this.syncModelCategoriesFromSections();

    const currentUser = this.getCurrentUserId();
    const calcMarks = this.totalPaperMarks > 0 ? this.totalPaperMarks : null;
    const finalTotalMarks =
      this.totalMarksOverride !== null &&
      this.totalMarksOverride !== undefined &&
      Number(this.totalMarksOverride) >= 0
        ? Number(this.totalMarksOverride)
        : calcMarks;

    const shouldPublish = publish || this.isPublished;

    const finalTitle = this.formMode === 'publish'
      ? (this.publishedScheduleName || '').trim() || String(this.title).trim()
      : String(this.title).trim();

    const payload: any = {
      test_mode: 'paper',
      title: finalTitle,
      qa_session_key: this.qaSessionKey,
      is_draft: isDraft ? 1 : 0,
      scheduler_name: this.formMode === 'publish' ? (this.publishedScheduleName || '').trim() : undefined,
      template_id: this.selectedQuestionPaperTemplateId || null,
      total_marks: finalTotalMarks,
      description: this.description || null,
      institute_id: this.institute || null,
      subject_id: this.subject_id || null,
      subject_name: this.subject_name || null,
      duration_minutes: Number(this.durationMinutes),
      pass_mark: this.passMark !== null ? Number(this.passMark) : null,
      number_of_attempts: this.numberOfAttempts !== null ? Number(this.numberOfAttempts) : null,
      start_time: this.startDateTime || null,
      exam_date: this.examDate || null,
      published: shouldPublish ? 1 : 0,
      departments: Array.isArray(this.selectedDepartments)
        ? this.selectedDepartments.filter((id) => id !== 'ALL')
        : [],
      teams: Array.isArray(this.selectedTeams)
        ? this.selectedTeams.filter((id) => id !== 'ALL')
        : [],
      assigned_user_ids: [...this.selectedPaperUsers],
      categories: Array.isArray(this.model.categories) ? this.model.categories : [],
      total_questions: this.totalPaperQuestionsCount,
      sections: this.sections.map((sec, idx) => ({
        section_id: sec.section_id || null,
        name: sec.name,
        sub_heading: sec.sub_heading || sec.instructions || '',
        instructions: sec.instructions || sec.sub_heading || '',
        question_type: sec.question_type,
        target_count: (sec as any).targetCount || null,
        max_questions_to_answer: (sec as any).maxQuestionsToAnswer || null,
        order_number: idx + 1,
        questions: (sec.questions || []).map((q, qIdx) => ({
          question_id: q.id,
          category_id: q.category_id || null,
          order_number: qIdx + 1,
          marks: q.marks !== null && q.marks !== undefined ? Number(q.marks) : 1,
          question: q.question,
          type: q.type,
          options: q.options || [],
          sub_questions: q.sub_questions || null,
          answer: q.answer || '',
          marking_scheme: q.marking_scheme || null,
          image_url: q.image_url || (q.media && q.media.length ? (q.media[0].file_url || q.media[0].url) : '') || '',
          media: q.media || (q.image_url ? [{ media_type: 'image', file_url: q.image_url, url: q.image_url }] : []),
        })),
      })),
    };

    // attach audit fields when available
    if (currentUser) {
      if (this.editMode && this.editExamId) payload.updated_by = currentUser;
      else payload.created_by = currentUser;
    }

    const targetTab = shouldPublish ? 'published' : 'drafts';

    // If editing an existing exam (in create/edit mode), call update endpoint
    if (this.editMode && this.editExamId && this.formMode !== 'publish') {
      payload.exam_id = this.editExamId;
      this.loader.show();
      const url = `${API_BASE}/update-exam`;
      console.log('Update Paper URL:', url);
      console.log('Update Paper Request Payload:', payload);
      console.log('Update Paper Raw JSON:', JSON.stringify(payload, null, 2));
      this.http.post<any>(url, payload).subscribe({
        next: (res) => {
          console.log('Update Paper Response:', res);
          try {
            const defaultMsg = isDraft
              ? 'Question paper draft updated successfully'
              : 'Question paper updated successfully';
            const msg = res?.statusMessage || res?.message || defaultMsg;
            const ok = typeof res?.status === 'undefined' ? true : !!res.status;
            notify(msg, ok ? 'success' : 'error');
          } catch (e) {}
          this.isSavedOrSubmitted = true;
          this.isDirty = false;
          this.savedExamId = this.editExamId;
          this.postSaveTab = targetTab;
          this.postSaveIsDraft = isDraft;
          this.postSaveIsPublished = false;
          this.postSaveTitle = isDraft
            ? 'Draft Updated Successfully'
            : 'Question Paper Updated Successfully';
          this.postSaveSubtitle = isDraft
            ? 'Your question paper draft has been updated. Please choose an action below:'
            : 'Your question paper has been successfully updated. Please choose an action below:';
          this.showPostSavePopup = true;
          this.loader.hide();
        },
        error: (err) => {
          console.error('Failed to update exam', err);
          try {
            notify(this.getExamSaveErrorMessage(err, 'Failed to update exam'), 'error');
          } catch (e) {}
          this.loader.hide();
        },
        complete: () => {
          this.loader.hide();
        },
      });
      return;
    }

    // In publish mode, register a fresh published instance in PaperSchedules or update existing
    if (this.formMode === 'publish') {
      Object.assign(payload, buildPaperReviewPayload(this.paperReviewSettings));
      const isEditing = !!this.editingScheduleId;
      const url = isEditing
        ? `${API_BASE}/update-paper-schedule`
        : `${API_BASE}/publish-paper-schedule`;
      if (isEditing) {
        payload.schedule_id = this.editingScheduleId;
      }
      this.loader.show();
      this.http.post<any>(url, payload).subscribe({
        next: (res) => {
          try {
            const defaultMsg = isEditing
              ? 'Schedule updated successfully'
              : 'Test scheduled successfully';
            const msg = res?.statusMessage || res?.message || defaultMsg;
            const ok = typeof res?.status === 'undefined' ? true : !!res.status;
            notify(msg, ok ? 'success' : 'error');
          } catch (e) {}
          this.isSavedOrSubmitted = true;
          this.isDirty = false;
          this.savedExamId = this.selectedQuestionPaperTemplateId || this.editExamId || null;
          this.postSaveTab = 'published';
          this.postSaveIsDraft = false;
          this.postSaveIsPublished = true;
          this.postSaveTitle = isEditing
            ? 'Schedule Updated Successfully'
            : 'Test Scheduled Successfully';
          this.postSaveSubtitle = isEditing
            ? 'The scheduled test has been successfully updated. Please choose an action below:'
            : 'Your test has been successfully scheduled. Please choose an action below:';
          this.showPostSavePopup = true;
          this.loader.hide();
        },
        error: (err) => {
          console.error('Failed to save paper schedule', err);
          try {
            const fallbackErr = isEditing
              ? 'Failed to update assigned students'
              : 'Failed to publish paper schedule';
            notify(this.getExamSaveErrorMessage(err, fallbackErr), 'error');
          } catch (e) {}
          this.loader.hide();
        },
        complete: () => {
          this.loader.hide();
        },
      });
      return;
    }

    const url = `${API_BASE}/register-exam`;
    console.log('Create Paper URL:', url);
    console.log('Create Paper Request Payload:', payload);
    console.log('Postman Raw JSON:', JSON.stringify(payload, null, 2));
    this.loader.show();
    this.http.post<any>(url, payload).subscribe({
      next: (res) => {
        console.log('Create Paper Response:', res);
        try {
          const defaultMsg = publish
            ? 'Question paper published successfully'
            : (isDraft
                ? 'Question paper draft saved successfully'
                : 'Question paper created successfully');
          const msg = res?.statusMessage || res?.message || defaultMsg;
          const ok = typeof res?.status === 'undefined' ? true : !!res.status;
          notify(msg, ok ? 'success' : 'error');
        } catch (e) {}
        this.isSavedOrSubmitted = true;
        this.isDirty = false;
        this.savedExamId = res?.exam_id || null;
        if (this.savedExamId) {
          this.editExamId = this.savedExamId;
          this.editMode = true;
        }
        this.postSaveTab = targetTab;
        this.postSaveIsDraft = isDraft;
        this.postSaveIsPublished = false;
        this.postSaveTitle = isDraft
          ? 'Draft Saved Successfully'
          : 'Question Paper Saved Successfully';
        this.postSaveSubtitle = isDraft
          ? 'Your question paper draft has been saved. Please choose an action below:'
          : 'Your question paper has been successfully saved. Please choose an action below:';
        this.showPostSavePopup = true;
        this.loader.hide();
      },
      error: (err) => {
        console.error('Failed to create exam', err);
        try {
          notify(this.getExamSaveErrorMessage(err, 'Failed to create exam'), 'error');
        } catch (e) {}
        this.loader.hide();
      },
      complete: () => {
        this.loader.hide();
      },
    });
  }

  // ── Post-Save Action Handlers ──
  onPostSavePrimaryAction(): void {
    this.showPostSavePopup = false;
    if (this.postSaveIsDraft) {
      // Continue editing draft
      this.isSavedOrSubmitted = false;
      this.isDirty = false;
    } else if (this.postSaveIsPublished) {
      // View published schedule list
      try {
        sessionStorage.setItem('question_papers_return_state', 'true');
        sessionStorage.removeItem('edit_exam');
      } catch (e) {}
      this.router.navigate(['/scheduled-paper-tests']);
    } else {
      // Transition directly to Publish Test mode with saved paper details
      try {
        sessionStorage.setItem('question_papers_return_state', 'true');
        sessionStorage.removeItem('edit_exam');
      } catch (e) {}
      const examId = this.savedExamId || this.editExamId;
      this.switchToPublishMode(examId);
    }
  }

  switchToPublishMode(examId?: string | null): void {
    const targetExamId = examId || this.savedExamId || this.editExamId;
    this.showPostSavePopup = false;
    this.formMode = 'publish';
    this.readOnly = false;
    this.isPublished = false;
    this.editingScheduleId = null;
    this.isSavedOrSubmitted = true;
    this.isDirty = false;

    this.pageMeta.setMeta(
      'Schedule Test',
      'Select a created question paper and assign candidates to schedule test.'
    );

    if (targetExamId) {
      this.selectedQuestionPaperTemplateId = String(targetExamId);
      if (this.title) {
        this.selectedQuestionPaperTitle = this.title;
        const dateTime = this.formatSchedulerDateTime(new Date());
        const paperTitle = (this.title || '').trim();
        this.publishedScheduleName = paperTitle ? `${paperTitle} - ${dateTime}` : dateTime;
        this.scheduleNameManuallyEdited = false;
      }
      this.onQuestionPaperTemplateChange(String(targetExamId));
    }

    if (!this.examDate) {
      const now = new Date();
      this.examDate = now.toISOString().split('T')[0];
    }

    if (this.institute) {
      this.filterPaperInstituteId = this.institute;
      const matchInst = this.institutes?.find((i) => String(i.id) === String(this.institute));
      const instName = matchInst?.name || this.instituteNameDisplay || '';
      if (instName) {
        this.selectedInstituteName = instName;
      }
      try {
        this.loadDepartments(this.institute);
        this.loadTeams(this.institute);
        this.loadSubjects(this.institute);
      } catch (e) {}
    }

    try {
      this.router.navigate([], {
        relativeTo: this.route,
        queryParams: {
          mode: 'publish',
          template_id: targetExamId ? String(targetExamId) : undefined,
          institute_id: this.institute || undefined,
        },
        queryParamsHandling: 'merge',
      });
    } catch (e) {}

    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {}

    this.cdr.detectChanges();
  }

  onPostSavePreview(): void {
    this.showPostSavePopup = false;
    this.previewPaper();
  }

  onClosePostSave(): void {
    this.showPostSavePopup = false;
    try {
      sessionStorage.setItem('question_papers_return_state', 'true');
      sessionStorage.removeItem('edit_exam');
    } catch (e) {}
    if (this.postSaveIsPublished || this.formMode === 'publish') {
      this.router.navigate(['/scheduled-paper-tests']);
    } else {
      this.router.navigate(['/question-papers'], {
        queryParams: { tab: this.postSaveTab },
      });
    }
  }

  reset() {
    this.loader.show();
    this.title = '';
    this.publishedScheduleName = '';
    this.scheduleNameManuallyEdited = false;
    this.description = '';
    this.institute = '';
    this.subject_id = '';
    this.subject_name = '';
    this.qaSessionKey = `qa_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    this.sections = [];
    this.durationMinutes = null;
    this.passMark = 35;
    this.startDateTime = '';
    // if not in edit mode, clear any leftover edit payload
    try {
      if (!this.editMode) sessionStorage.removeItem('edit_exam');
    } catch (e) {}
    this.loader.hide();
  }

  markDirty(): void {
    if (!this.readOnly && !this.isSavedOrSubmitted) {
      this.isDirty = true;
    }
  }

  hasUnsavedChanges(): boolean {
    if (this.readOnly || this.isSavedOrSubmitted) return false;
    // When editing a published schedule, unsaved changes exist if students, date, or title changed
    if (this.editingScheduleId) {
      return this.hasScheduleDetailsChanged;
    }
    return this.isDirty;
  }

  canDeactivate(): Observable<boolean> | boolean {
    if (this.readOnly || this.isSavedOrSubmitted || !this.hasUnsavedChanges()) {
      return true;
    }
    return new Observable<boolean>((observer) => {
      this.pendingDeactivateResolve = (allow: boolean) => {
        observer.next(allow);
        observer.complete();
      };
      this.showUnsavedChangesModal = true;
      this.cdr.detectChanges();
    });
  }

  confirmDiscardAndLeave(): void {
    this.showUnsavedChangesModal = false;
    this.isSavedOrSubmitted = true;
    if (this.pendingDeactivateResolve) {
      const resolve = this.pendingDeactivateResolve;
      this.pendingDeactivateResolve = null;
      resolve(true);
    } else {
      this.executeCancelNavigation();
    }
  }

  cancelDiscardModal(): void {
    this.showUnsavedChangesModal = false;
    if (this.pendingDeactivateResolve) {
      const resolve = this.pendingDeactivateResolve;
      this.pendingDeactivateResolve = null;
      resolve(false);
    }
  }

  goBack(): void {
    if (this.hasUnsavedChanges()) {
      this.showUnsavedChangesModal = true;
      this.cdr.detectChanges();
    } else {
      this.executeCancelNavigation();
    }
  }

  cancel(): void {
    this.goBack();
  }

  private executeCancelNavigation(): void {
    try {
      sessionStorage.removeItem('edit_exam');
      sessionStorage.setItem('question_papers_return_state', 'true');
    } catch (e) {}
    if (this.formMode === 'publish') {
      this.router.navigate(['/scheduled-paper-tests']);
    } else {
      this.router.navigate(['/question-papers']);
    }
  }

  @HostListener('window:keydown.escape')
  handleEscapeKey(): void {
    if (this.showPostSavePopup) {
      this.onClosePostSave();
    }
  }

  @HostListener('window:beforeunload', ['$event'])
  warnBeforeUnload(event: BeforeUnloadEvent): void {
    if (this.hasUnsavedChanges()) {
      event.preventDefault();
      event.returnValue = '';
    }
  }

  get isStep1Valid(): boolean {
    return !!(
      this.title &&
      this.title.trim() &&
      this.institute &&
      this.subject_id &&
      this.durationMinutes &&
      this.selectedDepartments.length > 0 &&
      this.selectedTeams.length > 0
    );
  }

  validateStep1AndProceed() {
    // No-op in single-page mode — save() handles validation
  }

  getSelectedDepartmentsDisplay(): string {
    if (!this.selectedDepartments || !this.selectedDepartments.length) return '—';
    if (this.selectedDepartments.includes('ALL')) return 'All Departments';
    const names = this.departments
      .filter((d) => this.selectedDepartments.includes(d.id))
      .map((d) => d.name);
    return names.length ? names.join(', ') : `${this.selectedDepartments.length} selected`;
  }

  getSelectedTeamsDisplay(): string {
    if (!this.selectedTeams || !this.selectedTeams.length) return '—';
    if (this.selectedTeams.includes('ALL')) return this.terminology?.allTeams || 'All Teams';
    const names = this.teams.filter((t) => this.selectedTeams.includes(t.id)).map((t) => t.name);
    return names.length ? names.join(', ') : `${this.selectedTeams.length} selected`;
  }

  get instituteNameDisplay(): string {
    // 1. If this.institute is selected, look up in loaded institutes list
    if (this.institute) {
      const want = String(this.institute).trim().toLowerCase();
      if (this.institutes && this.institutes.length) {
        const found = this.institutes.find(
          (i) =>
            String(i.id).toLowerCase() === want || (i.name && i.name.trim().toLowerCase() === want)
        );
        if (found && found.name) return found.name;
      }
      // If this.institute is non-numeric (e.g. an actual name string)
      if (isNaN(Number(this.institute)) && this.institute.trim().length > 1) {
        return this.institute.trim();
      }
    }

    // 2. Fallback to logged-in user profile from session storage
    try {
      const raw = sessionStorage.getItem('user') || sessionStorage.getItem('user_profile');
      if (raw) {
        const u = JSON.parse(raw);
        const name =
          u?.institute_name ||
          (u?.institute && (u.institute.institute_name || u.institute.name)) ||
          u?.institute_short_name;
        if (name && typeof name === 'string' && name.trim()) {
          return name.trim();
        }
      }
    } catch (e) {}

    // 3. Fallback to direct 'institute' key in session storage
    const sessionInst = sessionStorage.getItem('institute');
    if (sessionInst && sessionInst.trim()) {
      return sessionInst.trim();
    }

    // 4. If single institute in loaded list, use its name
    if (this.institutes && this.institutes.length === 1 && this.institutes[0]?.name) {
      return this.institutes[0].name;
    }

    return 'INSTITUTE NAME';
  }

  get isStep2Valid(): boolean {
    return (
      this.sections.length > 0 && this.sections.some((s) => s.questions && s.questions.length > 0)
    );
  }

  validateStep2AndProceed() {
    // No-op in single-page mode
  }
}
