import {
  Component,
  ViewChild,
  ElementRef,
  OnInit,
  AfterViewInit,
  TemplateRef,
  ViewContainerRef,
  HostListener,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatRadioModule } from '@angular/material/radio';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatExpansionModule } from '@angular/material/expansion';
import { HttpClient } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Overlay, OverlayRef, OverlayModule } from '@angular/cdk/overlay';
import { TemplatePortal } from '@angular/cdk/portal';
import { Router } from '@angular/router';
import { API_BASE, resolveMediaUrl } from 'src/app/shared/api.config';
import { notify } from 'src/app/shared/global-notify';
import { PageMetaService } from 'src/app/shared/services/page-meta.service';
import { LoaderService } from 'src/app/shared/services/loader.service';
import { ConfirmService } from 'src/app/shared/services/confirm.service';
import { AiCreditAlertService } from 'src/app/shared/services/ai-credit-alert.service';
import { forkJoin, Subscription } from 'rxjs';
import {
  getInstituteTerminology,
  InstituteTerminology,
} from 'src/app/shared/services/institute-terminology.service';
import {
  DateRangePickerDialogComponent,
  DateRangeDialogResult,
} from 'src/app/shared/components/date-range-picker-dialog/date-range-picker-dialog.component';

import { MathRenderComponent } from 'src/app/shared/components/math-render/math-render.component';
import { MathQuickToolsComponent } from 'src/app/shared/components/math-quick-tools/math-quick-tools.component';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-admin-questions',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatRadioModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatInputModule,
    MatExpansionModule,
    RouterModule,
    MatIconModule,
    MatButtonModule,
    MatSelectModule,
    MatAutocompleteModule,
    MatDatepickerModule,
    MatButtonToggleModule,
    MatDialogModule,
    MatTooltipModule,
    OverlayModule,
    MathRenderComponent,
    MathQuickToolsComponent,
  ],
  templateUrl: './questions.component.html',
  styleUrls: ['./questions.component.scss'],
})
export class AdminQuestionsComponent {
  // implement AfterViewInit to trigger initial resize
  // UI mode: whether currently editing an existing question batch
  isEditing = false;
  plaintextEditor: boolean = false;
  editId: string | number | undefined;
  pendingDeletedQuestionId: string | number | undefined;
  questionTypes = [
    { value: 'choose', label: 'Single choice' },
    { value: 'multi', label: 'Multiple choice' },
    { value: 'fill', label: 'Fill in the blank' },
    { value: 'descriptive', label: 'Descriptive' },
  ];

  // allow multiple question blocks; institute and exam are global for the batch
  questions: Array<any> = [
    {
      type: '',
      text: '',
      marks: 1,
      options: ['', ''],
      media: [] as Array<any>,
      correct: null as number | null | number[],
      answerText: '',
      _expanded: true,
      showFineTune: false,
    },
  ];

  // UI mode: 'manual' (default) or 'bulk'
  mode: 'manual' | 'bulk' = 'manual';

  // explicit manual mode boolean (binds to checkbox)
  manualMode: boolean = true;
  // active mode for toggle group (manual|bulk|ai)
  activeMode: string = 'manual';

  // AI mode controls (template bindings added)
  aiMode: boolean = false;
  isGenerating: boolean = false;
  hasGeneratedQuestionsWithoutAnswers: boolean = false;
  aiQuestionType: string = '';
  aiQuestionNumber: number = 5;
  aiMarksPerQuestion: number = 5;
  aiQuestionComplexity: string = '';
  // optional AI UI fields used by template
  aiQuestionLanguage: string = 'English';
  languages: Array<{ value: string; label: string }> = [
    { value: 'en', label: 'English' },
    { value: 'fr', label: 'French' },
    { value: 'de', label: 'German' },
    { value: 'es', label: 'Spanish' },
    { value: 'ta', label: 'Tamil' },
    { value: 'hi', label: 'Hindi' },
  ];
  complexityLevels = [
    { value: 'easy', label: 'Easy' },
    { value: 'medium', label: 'Medium' },
    { value: 'hard', label: 'Hard' },
  ];
  aiIndustry: string = '';
  aiUserRole: string = '';
  aiTargetUsers: string = '';
  topic: string = '';
  targetUsersSubmitted: boolean = false;
  complexitySubmitted: boolean = false;
  questionTypeSubmitted: boolean = false;

  get targetUsers(): string {
    return this.aiTargetUsers;
  }
  set targetUsers(v: string) {
    this.aiTargetUsers = v;
  }

  onTargetUsersInput() {
    if (this.aiTargetUsers && this.aiTargetUsers.trim()) {
      this.targetUsersSubmitted = false;
    }
  }
  selectedSourceMode: 'file' | 'text' = 'file';
  uploadedFiles: File[] = [];
  selectedSourceFile: File | null = null;
  isSourceDragging: boolean = false;
  sourceText: string = '';
  aiPrompt: string = '';
  // live preview / generated content
  generatedQuestions: Array<any> = [];
  isAiGeneratedFlow: boolean = false;
  showPostSavePopup: boolean = false;
  savedQuestionTexts: Set<string> = new Set<string>();
  private aiAnswerGenerationPending = false;
  showPreview: boolean = true;
  isQuestionsLoading: boolean = false;

  // convenience boolean binding for a compact checkbox UI in the template
  get bulkMode(): boolean {
    return this.mode === 'bulk';
  }
  set bulkMode(v: boolean) {
    this.mode = v ? 'bulk' : 'manual';
  }

  onManualModeToggle() {
    // when manualMode checkbox changes, ensure bulkMode is false and mode sync
    try {
      this.mode = this.manualMode ? 'manual' : 'bulk';
    } catch (e) {}
  }

  onModeChange(val: string) {
    try {
      this.activeMode = val;
      this.mode = val === 'bulk' ? 'bulk' : 'manual';
      this.aiMode = val === 'ai';
      this.manualMode = val === 'manual';
    } catch (e) {}
  }

  // bulk upload state
  selectedBulkFile: File | null = null;
  isBulkUploadedFlow: boolean = false;
  isParsingBulkFile: boolean = false;
  // visual state for drag-over highlight
  dragActive = false;
  private bulkUploadUrl = `${API_BASE}/upload-questions`;

  // convenience getters targeting the first question for legacy bindings if needed
  get model() {
    return this.questions[0];
  }

  institutes: Array<{
    name: string;
    institute_id?: string;
    industry_type?: string;
    industry_sector?: string;
    country?: string;
    city?: string;
  }> = [];
  private allInstitutes: Array<{
    name: string;
    institute_id?: string;
    industry_type?: string;
    industry_sector?: string;
    country?: string;
    city?: string;
  }> = [];
  isSuperAdmin: boolean = false;
  private loginInstituteId: string | null = null;
  categories: Array<{
    name: string;
    category_id?: string;
    description?: string;
    type?: string;
    mark_each_question?: any;
    mark_for_each_question?: any;
  }> = [];
  private allCategories: Array<{
    name: string;
    category_id?: string;
    description?: string;
    type?: string;
    mark_each_question?: any;
    mark_for_each_question?: any;
  }> = [];
  // reactive control + filtered observable for autocomplete
  categoryCtrl: FormControl = new FormControl('');
  categorySearchText = '';
  filterInstituteId = '';
  filterQuestionBankId = '';
  // currently selected category object (for showing description)
  selectedCategory: {
    name?: string;
    category_id?: string;
    description?: string;
    type?: string;
    mark_each_question?: any;
    mark_for_each_question?: any;
  } | null = null;
  exams: Array<{ title: string; exam_id?: string }> = [];
  questionBankFiltersApplied = false;
  showQuestionBankFilterError = false;
  departments: Array<{ id: string; name: string }> = [];
  teams: Array<{ id: string; name: string }> = [];
  selectedDepartments: string[] = [];
  selectedTeams: string[] = [];
  selectedCountries: string[] = [];
  selectedIndustries: string[] = [];
  selectedSectors: string[] = [];
  selectedCategoryTypes: string[] = [];
  filterCreationDateAfter: Date | null = null;
  filterCreationDate: Date | null = null;
  filterCreatedByMe = false;
  filterPublicAccess = false;
  institutesLoading = false;
  countriesLoading = false;
  citiesLoading = false;
  departmentsLoading = false;
  teamsLoading = false;
  categoriesLoading = false;
  private filtersOverlayRef: OverlayRef | null = null;
  @ViewChild('filtersBtn', { read: ElementRef }) filtersBtn!: ElementRef;
  @ViewChild('filtersPanel') filtersPanelTpl!: TemplateRef<unknown>;
  // location / industry filters that scope the Institute list (mirrors view-institutes.component.ts cascade)
  filterCountry: string = '';
  filterCity: string = '';
  filterIndustry: string = '';
  filterSector: string = '';
  selectedCities: string[] = [];
  citySearch: string = '';
  countries: Array<{ code: string; name: string }> = [];
  filterCityOptions: Array<{ code: string; name: string }> = [];
  private locationHierarchyRaw: any[] = [];
  industryTypes = ['School', 'College', 'BPO', 'Bank', 'IT'];
  industrySectors = ['School', 'Engineering', 'Arts', 'Healthcare', 'Finance', 'Banking', 'IT'];
  // Industry -> Sector dependency map (mirrors institute-register.component.ts / view-institutes.component.ts)
  private sectorMap: Record<string, string[]> = {
    School: ['School'],
    College: ['Engineering', 'Arts'],
    BPO: ['Healthcare', 'Finance'],
    Bank: ['Bank'],
    IT: ['IT'],
  };
  countrySearch = '';
  industrySearch = '';
  sectorSearch = '';
  instituteSearch = '';
  departmentFilterSearch = '';
  teamFilterSearch = '';
  get globalInstituteId(): string {
    try {
      return String(sessionStorage.getItem('global_institute_id') || '');
    } catch (e) {
      return '';
    }
  }

  get isGlobalInstituteActive(): boolean {
    return !!this.globalInstituteId;
  }

  get showLocationAndIndustryFilters(): boolean {
    return this.isSuperAdmin && !this.isGlobalInstituteActive;
  }

  get terminology(): InstituteTerminology {
    let industry = this.filterIndustry || '';
    if (!industry && this.selectedIndustries && this.selectedIndustries.length === 1) {
      industry = this.selectedIndustries[0];
    }
    const instId =
      this.filterInstituteId ||
      (this.questions && this.questions[0] && this.questions[0].institute_id);
    if (!industry && instId) {
      const matched = (this.institutes || []).find(
        (i: any) => String(i.institute_id) === String(instId)
      );
      if (matched?.industry_type) {
        industry = matched.industry_type;
      }
    }
    if (!industry && !this.isSuperAdmin && this.institutes && this.institutes.length === 1) {
      industry = (this.institutes[0] as any)?.industry_type || '';
    }
    if (!industry) {
      try {
        const u = JSON.parse(
          sessionStorage.getItem('user') ||
            sessionStorage.getItem('user_profile') ||
            sessionStorage.getItem('currentUser') ||
            '{}'
        );
        industry = u?.industry_type || u?.industry || '';
        if (!industry && (u?.institute_name || u?.institute)) {
          const instName = String(u.institute_name || u.institute).toLowerCase();
          if (instName.includes('college')) industry = 'College';
          else if (instName.includes('school')) industry = 'School';
        }
      } catch (e) {
        /* ignore */
      }
    }
    if (!industry) {
      const storedInst = (sessionStorage.getItem('institute') || '').toLowerCase();
      if (storedInst.includes('college')) industry = 'College';
      else if (storedInst.includes('school')) industry = 'School';
    }
    return getInstituteTerminology(industry);
  }

  get isSchoolOrCollege(): boolean {
    return !!(this.terminology.isSchool || this.terminology.isCollege);
  }

  get topicLabel(): string {
    return this.isSchoolOrCollege ? 'Subject or Chapter title' : 'Topic or Subtopic';
  }

  get topicPlaceholder(): string {
    return this.isSchoolOrCollege
      ? 'Enter the Subject or Chapter title'
      : 'Enter the Topic or Subtopic';
  }

  private apiUrl = `${API_BASE}/add-question`;
  // Use the rich institute endpoint so industry/sector/country/city filters can scope the dropdown.
  private institutesUrl = `${API_BASE}/get-institutes`;
  private examsUrl = `${API_BASE}/get-exams-list`;
  private categoriesUrl = `${API_BASE}/get-categories-list`;
  private categoryDetailsUrl = `${API_BASE}/category-details`;
  constructor(
    private http: HttpClient,
    private pageMeta: PageMetaService,
    private loader: LoaderService,
    private router: Router,
    private dialog: MatDialog,
    private overlay: Overlay,
    private vcr: ViewContainerRef,
    private confirmService: ConfirmService,
    private aiCreditAlert: AiCreditAlertService
  ) {
    // infer super-admin role and default institute from session data when available
    try {
      const raw = sessionStorage.getItem('user_profile') || sessionStorage.getItem('user');
      if (raw) {
        const u = JSON.parse(raw);
        this.isSuperAdmin = !!(
          u &&
          (u.is_super_admin === true ||
            u.isSuperAdmin ||
            u.role === 'super_admin' ||
            u.user_role === 'super_admin')
        );
        const instId =
          sessionStorage.getItem('global_institute_id') ||
          u?.institute_id ||
          u?.instituteId ||
          u?.institute?.institute_id ||
          u?.institute?.id ||
          (typeof u?.institute === 'string' ? u.institute : '');
        if (instId) {
          this.loginInstituteId = String(instId);
          // prefill the first question's institute selection so the template select shows the user's institute
          try {
            this.questions[0].institute_id = String(instId);
          } catch (e) {}
        }
      }
    } catch (e) {
      /* ignore */
    }

    // call to populate institutes dropdown; loadCategories will be triggered after institutes load if an institute is prefilled
    this.loadInstitutes();
    this.loadCountries();
  }

  goBackToQuestions(): void {
    this.router.navigate(['/view-questions']);
  }

  ngOnInit(): void {
    this.pageMeta.setMeta(
      this.isEditing ? 'Edit question' : 'Add question',
      this.isEditing ? 'Edit and update the question' : 'Add a new question to question bank '
    );
    // if arrived here from the questions list edit flow, prefill the form
    try {
      const raw = sessionStorage.getItem('edit_question');
      if (raw) {
        const q = JSON.parse(raw);
        // normalize options to array of strings or option objects
        const opts: any[] = [];
        if (Array.isArray(q.options)) {
          for (const o of q.options) {
            if (typeof o === 'string') {
              opts.push({ text: o, image_url: '', gcs_path: '' });
            } else if (o && typeof o === 'object') {
              opts.push({
                text: o.text || o.option || o.value || o.label || '',
                image_url: o.image_url || '',
                gcs_path: o.gcs_path || '',
              });
            } else {
              opts.push({ text: String(o || ''), image_url: '', gcs_path: '' });
            }
          }
        }

        // determine correct index/indices
        let correct: number | number[] | null = null;
        if (q.correct !== undefined && q.correct !== null) {
          if (Array.isArray(q.correct)) correct = q.correct;
          else if (typeof q.correct === 'number') correct = q.correct;
        } else if (
          Array.isArray(q.options) &&
          q.options.length &&
          typeof q.options[0] === 'object'
        ) {
          // options may have is_correct flags
          const correctIdxs: number[] = [];
          for (let i = 0; i < q.options.length; i++) {
            const o = q.options[i];
            if (
              o &&
              (o.is_correct === 1 ||
                o.is_correct === true ||
                o.is_correct === '1' ||
                o.is_correct === 'true')
            ) {
              correctIdxs.push(i);
            }
          }
          if (correctIdxs.length === 1) correct = correctIdxs[0];
          else if (correctIdxs.length > 1) correct = correctIdxs;
        }

        const rawQuestionType = q.type || q.originalType || q.question_type || q.questionType || '';
        const questionType = this.normalizeQuestionType(rawQuestionType, q);
        let optionAnswer = '';
        if (
          (questionType === 'fill' || questionType === 'descriptive') &&
          Array.isArray(q.options)
        ) {
          const answerOption =
            q.options.find(
              (o: any) =>
                o &&
                typeof o === 'object' &&
                (o.is_correct === 1 ||
                  o.is_correct === true ||
                  o.is_correct === '1' ||
                  o.is_correct === 'true')
            ) || q.options[0];
          if (typeof answerOption === 'string') optionAnswer = answerOption;
          else if (answerOption && typeof answerOption === 'object')
            optionAnswer =
              answerOption.text ||
              answerOption.option_text ||
              answerOption.option ||
              answerOption.value ||
              answerOption.label ||
              '';
        }

        const first: any = {
          type: questionType,
          text: q.question || q.text || q.title || '',
          marks: q.marks || q.points || this.getCategoryQuestionMark() || 1,
          options: opts.length ? opts : ['', ''],
          media: Array.isArray(q.media) ? q.media : [],
          correct: correct,
          answerText:
            q.answer ||
            q.answerText ||
            optionAnswer ||
            (typeof q.correct === 'string' ? q.correct : ''),
          // copy global selections if provided
          institute_id:
            q.institute_id ||
            q.instituteId ||
            q.instituteID ||
            (q.institute && (q.institute.institute_id || q.institute.id || q.institute._id)) ||
            '',
          exam_id:
            q.exam_id ||
            q.examId ||
            q.examID ||
            (q.exam && (q.exam.exam_id || q.exam.id || q.exam._id)) ||
            '',
          category_id:
            q.category_id ||
            q.categoryId ||
            q.categoryID ||
            (q.category && (q.category.category_id || q.category.id || q.category._id)) ||
            '',
          // keep original id for reference if backend uses it
          id: q.id || q.question_id || q._id || undefined,
        };

        // replace the first question block with the prefilled data
        this.questions = [first];
        // mark editing mode and preserve original id
        this.isEditing = true;
        this.editId = first.id;

        // clear the storage key so repeated visits don't keep prefilling
        sessionStorage.removeItem('edit_question');
      }
    } catch (e) {
      console.warn('Failed to prefill question from edit_question', e);
    }

    // ensure at least the first panel is expanded on initial load
    try {
      if (this.questions && this.questions.length) {
        this.questions.forEach((qq, idx) => (qq._expanded = idx === 0));
      }
    } catch (e) {
      /* ignore */
    }
    // ensure any programmatically set textarea content is measured after init
    setTimeout(() => {
      try {
        this.resizeAll();
      } catch (e) {}
    }, 50);
    // if a category was prefilled, set selectedCategory and control value for description display
    try {
      const cid = this.questions && this.questions[0] && (this.questions[0].category_id || '');
      if (cid) {
        // will populate when categories are loaded
      }
    } catch (e) {}
    // Ensure languages array has unique entries to prevent duplicates in dropdown
    this.languages = this.languages.filter(
      (lang, index, self) => self.findIndex((l) => l.label === lang.label) === index
    );
  }

  @ViewChild('hiddenFileInput') hiddenFileInput?: ElementRef<HTMLInputElement>;
  @ViewChild('hiddenSourceFileInput') hiddenSourceFileInput?: ElementRef<HTMLInputElement>;
  @ViewChild('sourceTextArea') sourceTextArea?: ElementRef<HTMLTextAreaElement>;

  // Auto-resize textarea to fit content (used by template via (input))
  autoResize(el: HTMLTextAreaElement | any) {
    try {
      if (!el) return;
      // if passed event target, ensure it's a textarea
      const ta: HTMLTextAreaElement = el as HTMLTextAreaElement;
      ta.style.height = 'auto';
      const newHeight = ta.scrollHeight;
      if (newHeight) ta.style.height = newHeight + 'px';
    } catch (e) {
      /* ignore */
    }
  }

  // Resize all textareas currently in the component DOM (use after data is loaded)
  resizeAll() {
    try {
      // select textareas within component root
      const els = Array.from(document.querySelectorAll('textarea')) as HTMLTextAreaElement[];
      els.forEach((ta) => this.autoResize(ta));
    } catch (e) {}
  }

  ngAfterViewInit(): void {
    // ensure initial resize once the view is ready
    setTimeout(() => {
      try {
        this.resizeAll();
      } catch (e) {}
    }, 50);
  }

  downloadTemplate(templateType: 'objective' | 'descriptive') {
    const headers = [
      'Question',
      'Type',
      'Correct_answer',
      'marks',
      'option_1',
      'option_2',
      'option_3',
      'option_4',
    ];
    const sample =
      templateType === 'objective'
        ? [
            ['What is 2+2?', 'choose', '3', '1', '2', '3', '4', '5'],
            ['Select prime numbers', 'multi', '1,2', '1', '2', '3', '4', '5'],
            ['The capital of France is ___.', 'fill', 'Paris', '1', '', '', '', ''],
          ]
        : [
            [
              'Describe the water cycle.',
              'descriptive',
              'Evaporation, condensation, and precipitation move water through the environment.',
              '5',
              '',
              '',
              '',
              '',
            ],
            [
              'Explain the importance of photosynthesis.',
              'descriptive',
              'Photosynthesis helps plants make food and releases oxygen.',
              '5',
              '',
              '',
              '',
              '',
            ],
          ];
    const rows = [headers, ...sample]
      .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([rows], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${templateType === 'objective' ? 'Objective' : 'Descriptive'}-questions-template.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  }

  triggerFileSelect() {
    try {
      this.hiddenFileInput?.nativeElement.click();
    } catch (e) {
      console.warn('triggerFileSelect failed', e);
    }
  }

  triggerSourceFileSelect() {
    try {
      this.hiddenSourceFileInput?.nativeElement.click();
    } catch (e) {
      console.warn('triggerSourceFileSelect failed', e);
    }
  }

  setSourceMode(mode: 'file' | 'text') {
    this.selectedSourceMode = mode;
    if (mode === 'text') {
      this.plaintextEditor = true;
      setTimeout(() => {
        try {
          this.sourceTextArea?.nativeElement.focus();
        } catch (e) {}
      }, 50);
    }
  }

  focusSourceTextArea() {
    try {
      this.plaintextEditor = true;
      // small timeout to ensure DOM focus if called from keyboard activation
      setTimeout(() => {
        this.sourceTextArea?.nativeElement.focus();
      }, 30);
    } catch (e) {
      console.warn('focusSourceTextArea failed', e);
    }
  }

  onSourceFileSelected(ev: Event) {
    const input = ev.target as HTMLInputElement;
    if (input && input.files && input.files.length) {
      const incoming = Array.from(input.files);
      for (const f of incoming) {
        if (!this.uploadedFiles.some((existing) => existing.name === f.name && existing.size === f.size)) {
          this.uploadedFiles.push(f);
        }
      }
      this.selectedSourceFile = this.uploadedFiles[0] || null;
      input.value = '';
    }
  }

  onSourceDragOver(ev: DragEvent) {
    ev.preventDefault();
    ev.stopPropagation();
    this.isSourceDragging = true;
  }

  onSourceDragLeave(ev: DragEvent) {
    ev.preventDefault();
    ev.stopPropagation();
    this.isSourceDragging = false;
  }

  onSourceDrop(ev: DragEvent) {
    ev.preventDefault();
    ev.stopPropagation();
    this.isSourceDragging = false;
    if (ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files.length) {
      const allowedExts = ['.pdf', '.docx'];
      const incoming = Array.from(ev.dataTransfer.files).filter((f) => {
        const lower = f.name.toLowerCase();
        return allowedExts.some((ext) => lower.endsWith(ext));
      });
      for (const f of incoming) {
        if (!this.uploadedFiles.some((existing) => existing.name === f.name && existing.size === f.size)) {
          this.uploadedFiles.push(f);
        }
      }
      this.selectedSourceFile = this.uploadedFiles[0] || null;
    }
  }

  removeSourceFile(index?: number) {
    if (typeof index === 'number' && index >= 0 && index < this.uploadedFiles.length) {
      this.uploadedFiles.splice(index, 1);
    } else {
      this.uploadedFiles = [];
    }
    this.selectedSourceFile = this.uploadedFiles[0] || null;
    if (!this.uploadedFiles.length && this.hiddenSourceFileInput?.nativeElement) {
      this.hiddenSourceFileInput.nativeElement.value = '';
    }
  }

  applyGeneratedToEditor() {
    if (!this.generatedQuestions || !this.generatedQuestions.length) return;
    // Simple behaviour: insert first generated question into editor sourceText for editing
    try {
      this.sourceText = (this.generatedQuestions[0].text || '') + '\n\n' + this.sourceText;
    } catch (e) {}
    // resize textarea after programmatic content change
    setTimeout(() => {
      try {
        this.resizeAll();
      } catch (e) {}
    }, 0);
  }

  insertGeneratedToQuestions() {
    if (!this.generatedQuestions || !this.generatedQuestions.length) return;
    // Insert generated items into questions array and switch to manual mode for editing
    try {
      this.questions = this.generatedQuestions
        .map((g: any) => ({
          type: g.type || 'descriptive',
          text: g.text || '',
          marks: this.getCategoryQuestionMark() || g.marks || 1,
          options: g.options || [''],
          correct: null,
          answerText: '',
          _expanded: true,
        }))
        .concat(this.questions || []);
      this.mode = 'manual';
      setTimeout(() => {
        try {
          this.resizeAll();
        } catch (e) {}
      }, 0);
    } catch (e) {}
  }

  private getCorrectFromGeneratedOptions(options: any): any {
    if (!Array.isArray(options)) return null;
    const correctIndexes: number[] = [];
    options.forEach((option: any, index: number) => {
      if (
        option &&
        (option.is_correct === 1 ||
          option.is_correct === true ||
          option.is_correct === '1' ||
          option.is_correct === 'true')
      ) {
        correctIndexes.push(index);
      }
    });
    if (correctIndexes.length === 1) return correctIndexes[0];
    if (correctIndexes.length > 1) return correctIndexes;
    return null;
  }

  private extractGeneratedQuestions(value: any, depth = 0): any[] {
    if (value == null || depth > 6) return [];
    if (typeof value === 'string') {
      const cleaned = value
        .trim()
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/\s*```$/, '');
      if (!cleaned.startsWith('{') && !cleaned.startsWith('[')) return [];
      try {
        return this.extractGeneratedQuestions(JSON.parse(cleaned), depth + 1);
      } catch {
        return [];
      }
    }
    if (Array.isArray(value)) {
      const questionItems = value.filter(
        (item: any) =>
          item &&
          typeof item === 'object' &&
          (typeof item.question_text === 'string' ||
            typeof item.questionText === 'string' ||
            typeof item.question === 'string' ||
            typeof item.text === 'string')
      );
      if (questionItems.length) return questionItems;
      return value.flatMap((item: any) => this.extractGeneratedQuestions(item, depth + 1));
    }
    if (typeof value !== 'object') return [];
    if (
      typeof value.question_text === 'string' ||
      typeof value.questionText === 'string' ||
      typeof value.question === 'string' ||
      typeof value.text === 'string'
    )
      return [value];
    for (const key of [
      'questions',
      'data',
      'result',
      'results',
      'output',
      'question',
      'content',
      'message',
      'choices',
    ]) {
      const found = this.extractGeneratedQuestions(value[key], depth + 1);
      if (found.length) return found;
    }
    return [];
  }

  private resolveGeneratedCorrectValue(
    qtype: string,
    options: any[],
    correctValue: any
  ): number | number[] | null {
    const normType = this.normalizeQuestionType(qtype);
    const cleanOptions = (options || []).map((o: any) =>
      typeof o === 'string' ? o.trim() : String(o?.option_text || o?.text || o || '').trim()
    );

    const parseLetterOrTextIndex = (valStr: string): number => {
      if (!valStr || typeof valStr !== 'string') return -1;
      const trimmed = valStr.trim();
      const exactIdx = cleanOptions.findIndex((opt) => opt.toLowerCase() === trimmed.toLowerCase());
      if (exactIdx >= 0) return exactIdx;

      const clean = trimmed.replace(/^(correct\s*answer\s*:?\s*|option\s*)/i, '').trim();
      if (/^[A-E]$/i.test(clean)) {
        const idx = clean.toUpperCase().charCodeAt(0) - 65;
        if (idx >= 0 && idx < cleanOptions.length) return idx;
      }

      if (/^\d+$/.test(clean)) {
        const num = Number(clean);
        if (num >= 0 && num < cleanOptions.length) return num;
        if (num >= 1 && num <= cleanOptions.length) return num - 1;
      }
      return -1;
    };

    if (normType === 'choose') {
      if (
        typeof correctValue === 'number' &&
        correctValue >= 0 &&
        correctValue < cleanOptions.length
      ) {
        return correctValue;
      }
      if (typeof correctValue === 'string') {
        const parsed = parseLetterOrTextIndex(correctValue);
        if (parsed >= 0) return parsed;
      }
      if (Array.isArray(correctValue) && correctValue.length > 0) {
        return this.resolveGeneratedCorrectValue(normType, cleanOptions, correctValue[0]) as
          number | null;
      }
      return null;
    }

    if (normType === 'multi') {
      const results: number[] = [];

      const addIdx = (val: any): boolean => {
        if (typeof val === 'number' && val >= 0 && val < cleanOptions.length) {
          if (!results.includes(val)) results.push(val);
          return true;
        }
        if (typeof val === 'string') {
          const parsed = parseLetterOrTextIndex(val);
          if (parsed >= 0) {
            if (!results.includes(parsed)) results.push(parsed);
            return true;
          }
        }
        return false;
      };

      if (typeof correctValue === 'number' || typeof correctValue === 'string') {
        if (typeof correctValue === 'number') {
          addIdx(correctValue);
        } else {
          const trimmed = correctValue.trim();
          if (!addIdx(trimmed)) {
            const parts = trimmed
              .split(/[,|\n]/)
              .map((s) => s.trim())
              .filter(Boolean);
            parts.forEach((p) => addIdx(p));
          }
        }
      } else if (Array.isArray(correctValue)) {
        correctValue.forEach((item) => addIdx(item));
      }

      return results.length ? results : null;
    }

    return null;
  }

  private applyGeneratedAnswersToQuestions(): boolean {
    if (
      !this.aiAnswerGenerationPending ||
      !this.generatedQuestions?.length ||
      !this.questions?.length
    )
      return false;
    this.questions.forEach((question: any, index: number) => {
      const generated = this.generatedQuestions[index];
      if (!generated) return;
      const qtype = this.normalizeQuestionType(
        question.type || generated.type || 'descriptive',
        question
      );
      question.type = qtype;
            const generatedAnswer =
        generated.answerText || generated.answer || generated.explanation || '';
      const correctValue = generated.correct ?? generated.correct_answer ?? generatedAnswer;
      if (qtype === 'fill') {
        const fillVal = (typeof correctValue === 'string' && correctValue.trim())
          ? correctValue.trim()
          : (typeof generatedAnswer === 'string' ? generatedAnswer.trim() : '');
        question.answerText = fillVal;
      } else if (qtype === 'descriptive') {
        question.answerText =
          generatedAnswer || (typeof correctValue === 'string' ? correctValue : '');
      } else {
        question.correct = this.resolveGeneratedCorrectValue(
          qtype,
          question.options || [],
          correctValue
        );
      }
    });
    this.aiAnswerGenerationPending = false;
    this.hasGeneratedQuestionsWithoutAnswers = false;
    setTimeout(() => {
      try {
        this.resizeAll();
      } catch (e) {}
    }, 0);
    try {
      notify('Answers generated for the current questions', 'success');
    } catch (e) {}
    return true;

  }

  clearAIPrompts() {
    this.sourceText = '';
    this.aiPrompt = '';
    this.topic = '';
    this.targetUsersSubmitted = false;
    this.complexitySubmitted = false;
    this.questionTypeSubmitted = false;
    this.activeMode = 'ai';
    this.plaintextEditor = false;
    this.selectedSourceFile = null;
    this.uploadedFiles = [];
    if (this.hiddenSourceFileInput?.nativeElement) {
      this.hiddenSourceFileInput.nativeElement.value = '';
    }
    this.hasGeneratedQuestionsWithoutAnswers = false;
  }

  handlePrimaryAIGenerateClick() {
    if (this.hasGeneratedQuestionsWithoutAnswers) {
      this.generateAnswersForQuestions();
    } else {
      this.generateAIQuestions();
    }
  }

  generateAnswersForQuestions() {
    if (!this.questions || !this.questions.length) {
      try {
        notify('No questions available to generate answers for', 'error');
      } catch (e) {}
      return;
    }
    this.aiAnswerGenerationPending = true;
    if (this.generatedQuestions && this.generatedQuestions.length) {
      this.applyGeneratedAnswersToQuestions();
      this.hasGeneratedQuestionsWithoutAnswers = false;
    } else {
      this.generateAIQuestions();
    }
  }

  // Generate simple placeholder questions from AI inputs (stub implementation)
  generateAIQuestions() {
    if (!this.hasCategorySettings()) {
      try {
        notify('Please select a Question Bank first', 'error');
      } catch (e) {}
      return;
    }

    if (!this.aiQuestionType || !this.aiQuestionType.trim()) {
      this.questionTypeSubmitted = true;
      try {
        notify('Please select a Question Type', 'error');
      } catch (e) {}
      return;
    }

    if (!this.aiTargetUsers || !this.aiTargetUsers.trim()) {
      this.targetUsersSubmitted = true;
      try {
        notify('Target Users is required', 'error');
      } catch (e) {}
      return;
    }

    if (!this.aiQuestionComplexity || !this.aiQuestionComplexity.trim()) {
      this.complexitySubmitted = true;
      try {
          notify('Please select a Complexity level', 'error');
      } catch (e) {}
      return;
    }

    if (!this.aiQuestionNumber || this.aiQuestionNumber < 1) {
      this.aiQuestionNumber = 5;
    }

    const effectiveSourceText =
      (this.sourceText || '').trim() ||
      (this.topic || '').trim() ||
      (this.aiPrompt || '').trim();
    if (!effectiveSourceText && !this.selectedSourceFile && !this.uploadedFiles.length && !(this.topic || '').trim()) {
      try {
        notify('Topic or content is required', 'error');
      } catch (e) {}
      return;
    }

    this.isGenerating = true;
    this.loader.show();

    // Build FormData to support file upload and parameters
    const fd = new FormData();
    if (this.uploadedFiles && this.uploadedFiles.length) {
      this.uploadedFiles.forEach((file) => {
        fd.append('file', file as Blob, file.name);
        fd.append('files', file as Blob, file.name);
      });
    } else if (this.selectedSourceFile) {
      fd.append('file', this.selectedSourceFile as Blob, (this.selectedSourceFile as File).name);
    }
    const raw = sessionStorage.getItem('user');
    if (raw) {
      const u = JSON.parse(raw);
      const instId =
        sessionStorage.getItem('global_institute_id') ||
        u?.institute_id ||
        u?.instituteId ||
        u?.institute?.institute_id ||
        u?.institute?.id ||
        (typeof u?.institute === 'string' ? u.institute : '');
      if (instId) {
        fd.append('institute_id', String(instId));
      }
      const userId = u?.user_id || u?.id || u?.userId || '';
      if (userId) {
        fd.append('user_id', String(userId));
      }
    }
    fd.append('language', this.aiQuestionLanguage || 'English');
    fd.append('topic', this.topic || '');
    if ((this.topic || '').trim()) {
      fd.append('paper_title', this.topic.trim());
    }
    const aiSubjectName = (this.selectedCategory?.name || '').trim() || (this.topic || '').trim();
    if (aiSubjectName) {
      fd.append('subject_name', aiSubjectName);
    }
    fd.append('type', this.aiQuestionType);
    fd.append('number_of_questions', String(this.aiQuestionNumber || 1));
    const categoryQuestionMark = this.getCategoryQuestionMark() || this.aiMarksPerQuestion || 5;
    fd.append('marks_per_question', String(categoryQuestionMark));
    fd.append('industry', this.aiIndustry || '');
    fd.append('user_role', this.aiUserRole || '');
    fd.append('target_users', this.aiTargetUsers || '');
    fd.append('complexity', this.aiQuestionComplexity || 'medium');
    fd.append('source_text', effectiveSourceText);
    fd.append('additional_instructions', this.aiPrompt || '');
    fd.append('question_mark', String(categoryQuestionMark));

    const url = `${API_BASE}/create-question-using-ai`;
    this.http.post<any>(url, fd).subscribe({
      next: (res) => {
        try {
          const rawQuestions = this.extractGeneratedQuestions(res);
          if (rawQuestions.length) {
            // backend returns a single question object or an array — normalize
            // if response includes question_text/options etc, map to our internal shape
            const normalized = rawQuestions.map((r: any) => {
              const normType = this.normalizeQuestionType(r.type || r.question_type || r.questionType || this.aiQuestionType,r);
              const cleanOpts = Array.isArray(r.options)
                ? r.options.map((o: any) =>
                    typeof o === 'string' ? o : o.option_text || o.text || String(o)
                  )
                : r.options && typeof r.options === 'string'
                  ? r.options.split('|').map((s: string) => s.trim())
                  : [];
              return {
                type: normType,
                text: (r.question_text || r.questionText || r.question || r.text || '')
                  .replace(/\s*[\(\[]\s*\d+\s*(?:marks?|pts?|points?)\s*[\)\]]\s*$/i, '')
                  .trim(),
                marks: this.getCategoryQuestionMark() || r.mark || r.marks || 1,
                options: cleanOpts,
                                correct:
                  r.correct_answer ??
                  r.correctAnswer ??
                  r.correct ??
                  this.getCorrectFromGeneratedOptions(r.options),
                answerText:
                  normType === 'fill'
                    ? ((r.correct_answer ?? r.correctAnswer ?? r.correct ?? r.answer_text ?? r.answerText ?? r.answer ?? '').toString().trim())
                    : (r.explanation ||
                       r.answer_text ||
                       r.answerText ||
                       r.answer ||
                       r.correct_answer ||
                       r.correctAnswer ||
                       r.model_answer ||
                       r.sample_answer ||
                       ''),
              };
            });
            this.generatedQuestions = normalized;
            this.isAiGeneratedFlow = true;
            // Also immediately load generated questions into the editable questions list so they appear in the questions-list
            try {
              const selectedInstituteId = this.questions?.[0]?.institute_id || '';
              const selectedCategoryId = this.questions?.[0]?.category_id || '';
              this.questions = normalized.map((g: any) => {
                const qtype = this.normalizeQuestionType(g.type || this.aiQuestionType, g);
                const opts = Array.isArray(g.options) ? g.options.slice() : [];
                // ensure at least two option placeholders for choice types
                if ((qtype === 'choose' || qtype === 'multi') && opts.length < 2) {
                  while (opts.length < 2) opts.push('');
                }
                return {
                  type: qtype,
                  text: g.text || '',
                  marks: this.getCategoryQuestionMark() || g.marks || 1,
                  options: opts.length ? opts : ['', ''],
                  correct: null,
                  answerText: '',
                  institute_id: selectedInstituteId,
                  category_id: selectedCategoryId,
                  _expanded: true,
                };
              });
              this.aiAnswerGenerationPending = true;
              this.hasGeneratedQuestionsWithoutAnswers = true;
              this.mode = 'manual';
              this.aiMode = true;
              this.activeMode = 'ai';
              // ensure new question textareas resize to fit generated content
              setTimeout(() => {
                try {
                  this.resizeAll();
                } catch (e) {}
              }, 0);
            } catch (e) {
              console.warn('Failed to apply generated questions to editor', e);
            }

            this.showPreview = true;
            notify('AI generated questions received', 'success');
          } else {
            notify(
              res?.error || res?.statusMessage || res?.message || 'Failed to generate questions',
              'error'
            );
          }
        } catch (e) {
          console.error('Failed to process AI response', e);
          notify('Failed to generate questions', 'error');
        }
        this.isGenerating = false;
        this.loader.hide();
      },
      complete: () => {
        this.isGenerating = false;
        this.loader.hide();
      },
      error: (err) => {
        this.isGenerating = false;
        console.error('AI generation failed', err);
        const errMsg =
          err?.error?.statusMessage ||
          err?.error?.error ||
          err?.error?.message ||
          'AI generation failed';
        if (!this.aiCreditAlert.handleAiError(err, 'Question Generation')) {
          try {
            notify(errMsg, 'error');
          } catch (e) {}
        }
        this.loader.hide();
      },
    });
  }

  addQuestion() {
    // collapse other panels and expand newly added one
    if (this.questions && this.questions.length)
      this.questions.forEach((q) => (q._expanded = false));
    const defaultType = this.filteredQuestionTypes?.[0]?.value || 'choose';
    this.questions.push({
      type: defaultType,
      text: '',
      marks: this.getCategoryQuestionMark() || 1,
      options: ['', ''],
      media: [],
      correct: null,
      answerText: '',
      _expanded: true,
      _isEditingText: true,
      showFineTune: false,
    });
    const newQi = this.questions.length - 1;
    setTimeout(() => {
      const el = document.getElementById(`q-textarea-${newQi}`) as HTMLTextAreaElement;
      if (el) {
        el.focus();
        this.autoResize(el);
        this.setActiveTarget(el, `Question ${newQi + 1}`, newQi, 'question');
      }
    }, 100);
  }

  removeQuestion(index: number) {
    const q = this.questions && this.questions[index];
    if (!q) return;
    if (this.isEditing) {
      this.pendingDeletedQuestionId = q.id || q.question_id || q._id || this.editId;
      this.questions.splice(index, 1);
      return;
    }
    if (this.questions.length <= 1) return; // keep at least one while adding new questions
    this.questions.splice(index, 1);
  }

  resetAll() {
    // clear institute/exam selection stored on first block and reset to single empty block
    if (this.questions && this.questions.length) {
      this.questions[0].institute_id = sessionStorage.getItem('global_institute_id') || '';
      this.questions[0].exam_id = '';
    }
    const defaultType = this.filteredQuestionTypes?.[0]?.value || 'choose';
    this.questions = [
      {
        type: defaultType,
        text: '',
        marks: this.getCategoryQuestionMark() || 1,
        options: ['', ''],
        correct: null,
        answerText: '',
        showFineTune: false,
      },
    ];
    setTimeout(() => {
      try {
        this.resizeAll();
      } catch (e) {}
    }, 0);
  }

  onBulkFileSelected(ev: Event) {
    const input = ev.target as HTMLInputElement;
    if (input && input.files && input.files.length) {
      this.selectedBulkFile = input.files[0];
      this.isBulkUploadedFlow = false;
      this.importBulkQuestions();
    } else {
      this.selectedBulkFile = null;
      this.isBulkUploadedFlow = false;
    }
  }

  clearSelectedBulkFile() {
    this.selectedBulkFile = null;
    this.isBulkUploadedFlow = false;
    try {
      if (this.hiddenFileInput && this.hiddenFileInput.nativeElement) {
        this.hiddenFileInput.nativeElement.value = '';
      }
    } catch (e) {}
    if (this.mode === 'bulk') {
      this.resetAll();
    }
  }
  // improved drag handling to allow visual feedback
  onDragOver(ev: DragEvent, markActive = true) {
    ev.preventDefault();
    ev.stopPropagation();
    if (markActive) this.dragActive = true;
  }
  onDragLeave(ev: DragEvent) {
    ev.preventDefault();
    ev.stopPropagation();
    this.dragActive = false;
  }
  onDrop(ev: DragEvent) {
    ev.preventDefault();
    ev.stopPropagation();
    this.dragActive = false;
    const files = ev.dataTransfer && ev.dataTransfer.files;
    if (files && files.length) {
      this.selectedBulkFile = files[0];
      this.isBulkUploadedFlow = false;
      this.importBulkQuestions();
    }
  }

  importBulkQuestions() {
    if (!this.selectedBulkFile) {
      try {
        notify('Please select a CSV or Excel file to upload', 'error');
      } catch (e) {}
      return;
    }

    const file = this.selectedBulkFile;
    const fileName = file.name.toLowerCase();
    if (!fileName.endsWith('.csv') && !fileName.endsWith('.xlsx')) {
      try {
        notify('Only .csv and .xlsx files are supported', 'error');
      } catch (e) {}
      return;
    }

    this.isParsingBulkFile = true;
    this.loader.show();

    const reader = new FileReader();
    reader.onload = (e: any) => {
      try {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        if (!firstSheetName) {
          throw new Error('No sheets found in the uploaded file');
        }
        const worksheet = workbook.Sheets[firstSheetName];
        const rawRows: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: '', raw: false });

        if (!rawRows || !rawRows.length) {
          throw new Error('The uploaded file contains no data rows');
        }

        const selectedInstituteId =
          this.filterInstituteId ||
          this.loginInstituteId ||
          this.questions?.[0]?.institute_id ||
          sessionStorage.getItem('global_institute_id') ||
          '';
        const selectedCategoryId =
          this.selectedCategory?.category_id ||
          this.questions?.[0]?.category_id ||
          '';

        const parsedQuestions = this.mapBulkRowsToQuestions(
          rawRows,
          selectedInstituteId,
          selectedCategoryId
        );

        if (!parsedQuestions.length) {
          throw new Error(
            'No valid questions found in file. Please ensure column headers match the template.'
          );
        }

        setTimeout(() => {
          this.questions = parsedQuestions;
          this.isBulkUploadedFlow = true;
          this.isParsingBulkFile = false;
          this.loader.hide();
          try {
            this.resizeAll();
          } catch (err) {}
        }, 0);

        notify(
          `Successfully imported ${parsedQuestions.length} question${parsedQuestions.length > 1 ? 's' : ''}`,
          'success'
        );
      } catch (err: any) {
        console.error('Failed to parse bulk questions file', err);
        try {
          notify(err?.message || 'Failed to parse file. Please verify format.', 'error');
        } catch (e) {}
      } finally {
        this.isParsingBulkFile = false;
        this.loader.hide();
      }
    };

    reader.onerror = (err) => {
      console.error('File reading error', err);
      this.isParsingBulkFile = false;
      this.loader.hide();
      try {
        notify('Failed to read file', 'error');
      } catch (e) {}
    };

    reader.readAsArrayBuffer(file);
  }

  private getRowField(row: any, ...fieldAliases: string[]): any {
    const keys = Object.keys(row);
    for (const alias of fieldAliases) {
      const cleanAlias = alias.toLowerCase().replace(/[\s_-]+/g, '');
      const foundKey = keys.find(
        (k) => k.toLowerCase().replace(/[\s_-]+/g, '') === cleanAlias
      );
      if (foundKey !== undefined && row[foundKey] !== undefined && row[foundKey] !== null) {
        return row[foundKey];
      }
    }
    return '';
  }

  private extractOptionsFromRow(row: any): string[] {
    const keys = Object.keys(row);
    const optionEntries: Array<{ index: number; text: string }> = [];
    keys.forEach((k) => {
      const match = k.match(/^opt(?:ion)?[_\s-]?([0-9]+|[a-z])$/i);
      if (match) {
        const id = match[1];
        let idx = 0;
        if (/^[0-9]+$/.test(id)) {
          idx = parseInt(id, 10);
        } else {
          idx = id.toUpperCase().charCodeAt(0) - 64;
        }
        const val = String(row[k] ?? '').trim();
        if (val) {
          optionEntries.push({ index: idx, text: val });
        }
      }
    });

    optionEntries.sort((a, b) => a.index - b.index);
    return optionEntries.map((o) => o.text);
  }

  private parseCorrectAnswerFromRow(
    type: string,
    rawCorrect: any,
    options: string[]
  ): { correct: any; answerText: string } {
    const rawStr = String(rawCorrect ?? '').trim();
    if (type === 'fill' || type === 'descriptive') {
      return {
        correct: null,
        answerText: rawStr,
      };
    }

    if (type === 'choose') {
      if (!rawStr) return { correct: null, answerText: '' };
      const optIdx = options.findIndex(
        (o) => o.toLowerCase().trim() === rawStr.toLowerCase()
      );
      if (optIdx !== -1) {
        return { correct: optIdx, answerText: '' };
      }
      if (/^[a-zA-Z]$/.test(rawStr)) {
        const letterIdx = rawStr.toUpperCase().charCodeAt(0) - 65;
        if (letterIdx >= 0 && letterIdx < options.length) {
          return { correct: letterIdx, answerText: '' };
        }
      }
      const num = parseInt(rawStr, 10);
      if (!isNaN(num)) {
        if (num >= 1 && num <= options.length) {
          return { correct: num - 1, answerText: '' };
        }
        if (num === 0 && options.length > 0) {
          return { correct: 0, answerText: '' };
        }
      }
      return { correct: null, answerText: '' };
    }

    if (type === 'multi') {
      if (!rawStr) return { correct: [], answerText: '' };
      const tokens = rawStr.split(/[,;\s]+/).map((t) => t.trim()).filter(Boolean);
      const correctIndices: number[] = [];

      for (const token of tokens) {
        const optIdx = options.findIndex(
          (o) => o.toLowerCase().trim() === token.toLowerCase()
        );
        if (optIdx !== -1 && !correctIndices.includes(optIdx)) {
          correctIndices.push(optIdx);
          continue;
        }
        if (/^[a-zA-Z]$/.test(token)) {
          const letterIdx = token.toUpperCase().charCodeAt(0) - 65;
          if (letterIdx >= 0 && letterIdx < options.length && !correctIndices.includes(letterIdx)) {
            correctIndices.push(letterIdx);
            continue;
          }
        }
        const num = parseInt(token, 10);
        if (!isNaN(num)) {
          const target = num >= 1 && num <= options.length ? num - 1 : num;
          if (target >= 0 && target < options.length && !correctIndices.includes(target)) {
            correctIndices.push(target);
          }
        }
      }
      return { correct: correctIndices, answerText: '' };
    }

    return { correct: null, answerText: rawStr };
  }

  private mapBulkRowsToQuestions(
    rawRows: any[],
    instituteId: string,
    categoryId: string
  ): any[] {
    const results: any[] = [];
    const catMark = this.getCategoryQuestionMark();

    for (const row of rawRows) {
      const qText = String(
        this.getRowField(row, 'question', 'question_text', 'text') || ''
      ).trim();
      if (!qText) continue;

      const rawType = String(
        this.getRowField(row, 'type', 'question_type') || ''
      ).trim();
      const extractedOpts = this.extractOptionsFromRow(row);
      const qType = this.normalizeQuestionType(
        rawType || (extractedOpts.length ? 'choose' : 'descriptive')
      );

      const rawMarks = this.getRowField(row, 'marks', 'mark');
      const marksVal = Number(rawMarks);
      const marks = !isNaN(marksVal) && marksVal > 0 ? marksVal : catMark || 1;

      const opts = extractedOpts.slice();
      if ((qType === 'choose' || qType === 'multi') && opts.length < 2) {
        while (opts.length < 2) opts.push('');
      }

      const rawCorrect = this.getRowField(
        row,
        'correct_answer',
        'correct',
        'answer',
        'model_answer'
      );
      const { correct, answerText } = this.parseCorrectAnswerFromRow(
        qType,
        rawCorrect,
        opts
      );

      results.push({
        type: qType,
        text: qText,
        marks: marks,
        options: opts.length ? opts : ['', ''],
        media: [],
        correct: correct,
        answerText: answerText,
        institute_id: instituteId,
        category_id: categoryId,
        _expanded: true,
        showFineTune: false,
      });
    }

    return results;
  }

  private getScopedInstituteId(instId?: string): string {
    if (!this.isSuperAdmin && this.loginInstituteId) return String(this.loginInstituteId);
    return String(instId || this.questions?.[0]?.institute_id || '');
  }

  private getCategoryInstituteId(item: any): string {
    return String(
      item?.institute_id ??
        item?.instituteId ??
        item?.institute?.institute_id ??
        item?.institute?.id ??
        item?.institutes?.institute_id ??
        item?.institutes?.id ??
        ''
    );
  }

  private isAllowedCategoryForInstitute(item: any, scopedInstitute: string): boolean {
    if (!scopedInstitute) return true;
    const itemInst = this.getCategoryInstituteId(item);
    if (!itemInst) return false;
    return String(itemInst) === String(scopedInstitute);
  }
  private resolveCityId(cityName: string): string {
    const name = String(cityName || '')
      .trim()
      .toLowerCase();
    if (!name) return '';
    const found = this.filterCityOptions.find(
      (c) =>
        String(c.name || '')
          .trim()
          .toLowerCase() === name
    );
    return found ? String(found.code) : cityName;
  }

  loadInstitutes(onLoaded?: () => void) {
    this.institutesLoading = true;
    const params: any = { _ts: Date.now() };
    if (this.selectedCountries.length) {
      params.country = this.selectedCountries.join(',');
    } else if (this.filterCountry) {
      params.country = this.filterCountry;
    }
    if (this.selectedCities && this.selectedCities.length) {
      const cityCodes = this.selectedCities
        .map((name) => this.resolveCityId(name) || name)
        .filter(Boolean);
      if (cityCodes.length) params.city = cityCodes.join(',');
    } else if (this.filterCity) {
      const cityCode = this.resolveCityId(this.filterCity);
      if (cityCode) params.city = cityCode;
    }
    if (this.selectedIndustries.length) {
      params.industry = this.selectedIndustries.join(',');
    } else if (this.filterIndustry) {
      params.industry = this.filterIndustry;
    }
    if (this.selectedSectors.length) {
      params.sector = this.selectedSectors.join(',');
    } else if (this.filterSector) {
      params.sector = this.filterSector;
    }

    this.http
      .get<any>(this.institutesUrl, { params: Object.keys(params).length ? params : undefined })
      .subscribe({
        next: (res) => {
          this.institutesLoading = false;
          const arr = Array.isArray(res) ? res : res && Array.isArray(res.data) ? res.data : [];
          const mappedInstitutes = arr
            .map((r: any) => ({
              name: r.name || r.institute_name || r.short_name || '',
              institute_id: r.institute_id || r.id,
              industry_type: r.industry_type || r.industry || '',
              industry_sector: r.industry_sector || r.sector || '',
              country: r.country || r.country_name || r.country_code || '',
              city: r.city || r.city_name || r.city_code || '',
            }))
            .filter((item: any) => !!item.institute_id);
          this.allInstitutes = mappedInstitutes;
          this.institutes = mappedInstitutes;
          this.syncInstituteSearch();
          // If an institute was prefilled (from session), ensure categories load for it
          try {
            const pre =
              this.questions && this.questions[0] && (this.questions[0].institute_id || '');
            if (pre) {
              this.loadDepartments(pre);
              this.loadTeams(pre);
              this.loadCategories(pre, false);
            }
          } catch (e) {}
          if (onLoaded) onLoaded();
        },
        complete: () => {
          this.institutesLoading = false;
        },
        error: (err) => {
          this.institutesLoading = false;
          console.warn('Failed to load institutes', err);
        },
      });
  }

  // ---- Country / City / Industry / Sector cascade (mirrors view-institutes.component.ts / category.component.ts) ----

  get filteredCountries(): Array<{ code: string; name: string }> {
    const term = (this.countrySearch || '').trim().toLowerCase();
    if (!term) return this.countries;
    return this.countries.filter((c) => (c.name || '').toLowerCase().includes(term));
  }

  isAllCountriesSelected(): boolean {
    const items = this.filteredCountries || [];
    return items.length > 0 && items.every((c) => (this.selectedCountries || []).includes(c.code));
  }

  toggleSelectAllCountries(): void {
    const items = this.filteredCountries || [];
    if (this.isAllCountriesSelected()) {
      this.selectedCountries = [];
    } else {
      this.selectedCountries = items.map((c) => c.code);
    }
    this.onCountryFilterChange();
  }

  get filteredIndustryTypes(): string[] {
    const term = (this.industrySearch || '').trim().toLowerCase();
    if (!term) return this.industryTypes;
    return this.industryTypes.filter((t) => t.toLowerCase().includes(term));
  }

  isAllIndustriesSelected(): boolean {
    const items = this.filteredIndustryTypes || [];
    return items.length > 0 && items.every((t) => (this.selectedIndustries || []).includes(t));
  }

  toggleSelectAllIndustries(): void {
    const items = this.filteredIndustryTypes || [];
    if (this.isAllIndustriesSelected()) {
      this.selectedIndustries = [];
    } else {
      this.selectedIndustries = [...items];
    }
    this.onIndustryFilterChange();
  }

  // Sectors scoped to the selected industry or multi-selected industries
  private get scopedSectors(): string[] {
    if (this.selectedIndustries && this.selectedIndustries.length > 0) {
      const set = new Set<string>();
      for (const ind of this.selectedIndustries) {
        (this.sectorMap[ind] || []).forEach((s) => set.add(s));
      }
      return Array.from(set);
    }
    if (!this.filterIndustry) return [];
    return this.sectorMap[this.filterIndustry] || [];
  }

  get filteredSectors(): string[] {
    const scoped = this.scopedSectors;
    const term = (this.sectorSearch || '').trim().toLowerCase();
    if (!term) return scoped;
    return scoped.filter((s) => s.toLowerCase().includes(term));
  }

  isAllSectorsSelected(): boolean {
    const items = this.filteredSectors || [];
    return items.length > 0 && items.every((s) => (this.selectedSectors || []).includes(s));
  }

  toggleSelectAllSectors(): void {
    const items = this.filteredSectors || [];
    if (this.isAllSectorsSelected()) {
      this.selectedSectors = [];
    } else {
      this.selectedSectors = [...items];
    }
    this.onSectorFilterChange();
  }

  // --- Department Select All & Filter ---
  get filteredDepartmentsForFilter(): Array<{ id: string; name: string }> {
    const term = (this.departmentFilterSearch || '').trim().toLowerCase();
    if (!term) return this.departments || [];
    return (this.departments || []).filter((d) => (d.name || '').toLowerCase().includes(term));
  }

  isAllDepartmentsSelected(): boolean {
    const items = this.filteredDepartmentsForFilter || [];
    return items.length > 0 && items.every((d) => (this.selectedDepartments || []).includes(d.id));
  }

  toggleSelectAllDepartments(): void {
    const items = this.filteredDepartmentsForFilter || [];
    if (this.isAllDepartmentsSelected()) {
      this.selectedDepartments = [];
    } else {
      this.selectedDepartments = items.map((d) => d.id);
    }
    this.onDepartmentFilterChange();
  }

  // --- Team Select All & Filter ---
  get filteredTeamsForFilter(): Array<{
    id: string;
    name: string;
    department_id?: string | null;
    department_name?: string | null;
  }> {
    const term = (this.teamFilterSearch || '').trim().toLowerCase();
    let list = this.teams || [];

    // Filter by selected departments if any are selected in filter
    const deptsArr: string[] = (
      Array.isArray(this.selectedDepartments)
        ? this.selectedDepartments
        : [this.selectedDepartments]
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
        if (Array.isArray(this.selectedTeams) && this.selectedTeams.includes(t.id)) return true;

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
    return list.filter(
      (t) =>
        (t.name || '').toLowerCase().includes(term) || (this.selectedTeams || []).includes(t.id)
    );
  }

  isAllTeamsSelected(): boolean {
    const items = this.filteredTeamsForFilter || [];
    return items.length > 0 && items.every((t) => (this.selectedTeams || []).includes(t.id));
  }

  toggleSelectAllTeams(): void {
    const items = this.filteredTeamsForFilter || [];
    if (this.isAllTeamsSelected()) {
      this.selectedTeams = [];
    } else {
      this.selectedTeams = items.map((t) => t.id);
    }
    this.onQuestionBankFilterChange();
  }

  onFilterSelectOpened(opened: boolean, field: 'country' | 'city' | 'industry' | 'sector') {
    if (opened) {
      setTimeout(() => {
        try {
          const input = document.querySelector(
            '.cdk-overlay-pane .select-search-input'
          ) as HTMLInputElement | null;
          input?.focus();
        } catch (e) {
          /* ignore non-browser environments */
        }
      });
      return;
    }
    if (field === 'country') this.countrySearch = '';
    else if (field === 'city') this.citySearch = '';
    else if (field === 'industry') this.industrySearch = '';
    else if (field === 'sector') this.sectorSearch = '';
  }

  stopFilterSearchEvent(event: Event) {
    event.stopPropagation();
  }

  // Only show countries that have at least one registered institute (mirrors
  // view-institutes.component.ts loadRegisteredInstituteCountries), not the full world hierarchy.
  loadCountries() {
    this.countriesLoading = true;
    const url = `${API_BASE}/location-hierarchy`;
    this.http.get<any>(url).subscribe({
      next: (res) => {
        try {
          const countries = res?.data?.countries || res?.countries || res?.data || [];
          this.locationHierarchyRaw = Array.isArray(countries) ? countries : [];
          this.loadRegisteredInstituteCountries(this.locationHierarchyRaw);
        } catch (e) {
          this.countriesLoading = false;
          this.countries = [];
        }
      },
      error: () => {
        this.countriesLoading = false;
        this.countries = [];
      },
    });
  }

  private loadRegisteredInstituteCountries(locationCountries: any[]) {
    this.countries = [];
    this.countriesLoading = true;
    this.http.get<any>(`${API_BASE}/get-institutes`).subscribe({
      next: (res) => {
        this.countriesLoading = false;
        try {
          const institutes = Array.isArray(res?.data) ? res.data : [];
          const hierarchyCountries = (locationCountries || [])
            .map((country: any) => ({
              code: country.country_code || country.code || country.id,
              name: country.country_name || country.name || country.country,
            }))
            .filter((country: any) => country.code && country.name);
          const registeredCountries: Array<{ code: string; name: string }> = [];
          institutes.forEach((institute: any) => {
            const locations = [
              institute,
              ...(Array.isArray(institute?.campuses) ? institute.campuses : []),
            ];
            locations.forEach((location: any) => {
              const rawCountry = location?.country;
              const countryCode =
                location?.country_id ||
                location?.country_code ||
                (typeof rawCountry === 'object'
                  ? rawCountry?.country_id ||
                    rawCountry?.id ||
                    rawCountry?.country_code ||
                    rawCountry?.code
                  : rawCountry);
              const countryName =
                location?.country_name ||
                (typeof rawCountry === 'object'
                  ? rawCountry?.country_name || rawCountry?.name || rawCountry?.country
                  : rawCountry);
              const hierarchyMatch = hierarchyCountries.find(
                (country: any) =>
                  (countryCode &&
                    String(country.code).toLowerCase() === String(countryCode).toLowerCase()) ||
                  (countryName &&
                    String(country.name).trim().toLowerCase() ===
                      String(countryName).trim().toLowerCase())
              );
              const resolved =
                hierarchyMatch ||
                (countryCode && countryName ? { code: countryCode, name: countryName } : null);
              if (resolved)
                registeredCountries.push({
                  code: String(resolved.code),
                  name: String(resolved.name).trim(),
                });
            });
          });
          const uniqueByName = new Map<string, { code: string; name: string }>();
          registeredCountries.forEach((country) => {
            const key = country.name.toLowerCase();
            if (!uniqueByName.has(key)) uniqueByName.set(key, country);
          });
          this.countries = Array.from(uniqueByName.values()).sort((a, b) =>
            a.name.localeCompare(b.name)
          );
        } catch (e) {
          this.countries = [];
        }
      },
      error: () => {
        this.countriesLoading = false;
        this.countries = [];
      },
    });
  }

  private loadCitiesForCountry(countryCodes: string | string[]) {
    this.filterCityOptions = [];
    const codes = (Array.isArray(countryCodes) ? countryCodes : [countryCodes]).filter(Boolean);
    if (!codes.length) return;

    this.citiesLoading = true;
    const requests = codes.map((code) =>
      this.http.get<any>(`${API_BASE}/location-hierarchy`, { params: { country_id: code } })
    );

    forkJoin(requests).subscribe({
      next: (responses) => {
        this.citiesLoading = false;
        try {
          const uniqueSet = new Map<string, { code: string; name: string }>();
          responses.forEach((res, idx) => {
            const countryCode = codes[idx];
            let citiesRaw = res?.data?.cities || res?.cities || res?.data || [];
            if (!Array.isArray(citiesRaw) || !citiesRaw.length) {
              const countries = res?.data?.countries || res?.countries || [];
              if (Array.isArray(countries) && countries.length > 0) {
                const foundCountry = countries.find(
                  (ct: any) =>
                    String(ct.id || ct.country_id || ct.country_code || ct.code) ===
                    String(countryCode)
                );
                if (foundCountry && Array.isArray(foundCountry.cities)) {
                  citiesRaw = foundCountry.cities;
                }
              }
            }
            (Array.isArray(citiesRaw) ? citiesRaw : []).forEach((c: any) => {
              const rawName = c.city_name || c.name || c.city || '';
              if (rawName) {
                const formattedName = rawName
                  .trim()
                  .replace(
                    /\w\S*/g,
                    (txt: string) => txt.charAt(0).toUpperCase() + txt.slice(1).toLowerCase()
                  );
                if (!uniqueSet.has(formattedName.toLowerCase())) {
                  uniqueSet.set(formattedName.toLowerCase(), {
                    code: String(c.city_code || c.code || c.id || formattedName),
                    name: formattedName,
                  });
                }
              }
            });
          });
          this.filterCityOptions = Array.from(uniqueSet.values()).sort((a, b) =>
            a.name.localeCompare(b.name)
          );
        } catch (e) {
          this.filterCityOptions = [];
        }
      },
      error: () => {
        this.citiesLoading = false;
        this.filterCityOptions = [];
      },
    });
  }

  onCountryFilterChange() {
    this.filterCity = '';
    this.selectedCities = [];
    const countryCodes = this.selectedCountries?.length
      ? this.selectedCountries
      : this.filterCountry
        ? [this.filterCountry]
        : [];
    this.loadCitiesForCountry(countryCodes);
    this.reloadFilteredInstitutes();
  }

  onCountryAutocompleteSelected(countryCode: string) {
    const found = this.filteredCountries.find((c) => String(c.code) === String(countryCode));
    this.filterCountry = countryCode || '';
    this.countrySearch = found ? found.name : '';
    this.onCountryFilterChange();
  }

  onCityFilterChange() {
    this.reloadFilteredInstitutes();
  }

  get filteredCities(): Array<{ code: string; name: string }> {
    const term = (this.citySearch || '').trim().toLowerCase();
    let list = this.filterCityOptions || [];
    if (term) {
      list = list.filter(
        (c) =>
          (c.name || '').toLowerCase().includes(term) ||
          (this.selectedCities || []).includes(c.name)
      );
    }
    return [...list].sort((a, b) => {
      const aSel = (this.selectedCities || []).includes(a.name);
      const bSel = (this.selectedCities || []).includes(b.name);
      if (aSel && !bSel) return -1;
      if (!aSel && bSel) return 1;
      return (a.name || '').localeCompare(b.name || '');
    });
  }

  isAllCitiesSelected(): boolean {
    const items = this.filteredCities || [];
    return items.length > 0 && items.every((c) => (this.selectedCities || []).includes(c.name));
  }

  toggleSelectAllCities(): void {
    const items = this.filteredCities || [];
    if (this.isAllCitiesSelected()) {
      this.selectedCities = [];
    } else {
      this.selectedCities = items.map((c) => c.name);
    }
    this.onCityFilterChange();
  }

  onIndustryFilterChange() {
    this.filterSector = '';
    this.selectedSectors = [];
    this.sectorSearch = '';
    this.reloadFilteredInstitutes();
  }

  onIndustryAutocompleteSelected(industry: string) {
    this.filterIndustry = industry || '';
    this.industrySearch = industry || '';
    this.onIndustryFilterChange();
  }

  onSectorFilterChange() {
    this.reloadFilteredInstitutes();
  }

  onSectorAutocompleteSelected(sector: string) {
    this.filterSector = sector || '';
    this.sectorSearch = sector || '';
    this.onSectorFilterChange();
  }

  // Reload the Institute options scoped to the currently selected Country/City/Industry/Sector.
  // Question Banks keeps the full institute list visible, like Users, and only uses
  // the current selection for dependent data such as categories, departments, and teams.
  private refreshInstituteScope() {
    this.loadInstitutes(() => {
      const current = this.questions?.[0]?.institute_id;
      if (current && !this.institutes.some((i) => String(i.institute_id) === String(current))) {
        this.onQuestionInstituteChange('');
      }
      this.syncInstituteSearch();
    });
  }

  private filterInstitutesByScope() {
    return this.institutes || [];
  }

  displayInstitute = (value: string | null): string => {
    if (!value) return '';
    const found = this.allInstitutes.find((i) => String(i.institute_id) === String(value));
    return found ? found.name : String(value);
  };

  filteredInstitutes() {
    const q = (this.instituteSearch || '').trim().toLowerCase();
    const scoped = this.filterInstitutesByScope();
    if (!q) return scoped;
    return scoped.filter((i: any) => (i.name || '').toLowerCase().includes(q));
  }

  onInstituteAutocompleteSelected(id: string) {
    if (this.globalInstituteId) return;
    this.instituteSearch = '';
    this.onQuestionInstituteChange(id || '');
  }

  onInstituteSearchChange(val: string) {
    if (this.globalInstituteId) return;
    this.instituteSearch = val || '';
  }

  private syncInstituteSearch() {
    const current = this.questions?.[0]?.institute_id || '';
    const found = this.institutes.find((i) => String(i.institute_id) === String(current));
    if (!this.instituteSearch || !current) {
      this.instituteSearch = found ? found.name : '';
      return;
    }
    if (found && this.instituteSearch !== found.name) {
      this.instituteSearch = found.name;
    }
  }
  onQuestionInstituteChange(instId?: string) {
    try {
      instId = this.getScopedInstituteId(instId);
      if (this.questions && this.questions[0]) this.questions[0].institute_id = instId || '';
      if (this.questions && this.questions[0]) this.questions[0].category_id = '';
      this.selectedCategory = null;
      this.categoryCtrl.setValue('');
      this.categories = [];
      this.resetQuestionBankFilters(false, false);
      this.loadDepartments(instId);
      this.loadTeams(instId);
      this.clearQuestionTypes();
    } catch (e) {}
    this.loadCategories(instId);
  }

  loadCategories(
    instId?: string,
    showLoader: boolean = false,
    preserveActiveCategory: boolean = true
  ) {
    if (showLoader) this.loader.show();
    this.categoriesLoading = true;
    instId = this.getScopedInstituteId(instId);
    if (!instId) {
      this.categories = [];
      this.allCategories = [];
      this.selectedCategory = null;
      this.categoriesLoading = false;
      try {
        if (this.questions && this.questions[0]) this.questions[0].category_id = '';
      } catch (e) {}
      try {
        this.categoryCtrl.setValue('');
      } catch (e) {}
      if (showLoader) this.loader.hide();
      return;
    }
    const params = this.buildCategoryFilterParams(instId);
    const url = `${this.categoryDetailsUrl}?${params.join('&')}&_ts=${Date.now()}`;
    this.http.get<any>(url).subscribe({
      next: (res) => {
        this.categoriesLoading = false;
        const arr = Array.isArray(res) ? res : res && Array.isArray(res.data) ? res.data : [];
        const scopedInstitute = this.getScopedInstituteId(instId);
        const mapped = arr
          .filter((r: any) => this.isAllowedCategoryForInstitute(r, scopedInstitute))
          .filter((r: any) => {
            const activeVal = r.active_status ?? r.active;
            return activeVal === true || activeVal === 1 || activeVal === 'true';
          })
          .map((r: any) => ({
            name: r.name || r.category_name || '',
            category_id: r.category_id || r.id,
            description: r.description || r.desc || '',
            type: r.type || r.category_type || '',
            mark_each_question:
              typeof r.mark_each_question !== 'undefined'
                ? r.mark_each_question
                : (r.mark_for_each_question ?? r.question_mark ?? r.marks ?? null),
            mark_for_each_question:
              r.mark_for_each_question ??
              r.mark_each_question ??
              r.question_mark ??
              r.marks ??
              null,
            institute: r.institute || { institute_id: r.institute_id || r.instituteId || null },
          }));
        const cid =
          preserveActiveCategory && this.questions && this.questions[0]
            ? this.questions[0].category_id || ''
            : '';
        const currentCategory = cid
          ? this.selectedCategory ||
            this.categories.find((c) => String(c.category_id) === String(cid)) ||
            null
          : null;
        // Keep the active question bank visible in the dropdown even if a filter refresh
        // returns a list that doesn't include it.
        if (
          preserveActiveCategory &&
          currentCategory &&
          !mapped.some((c: any) => String(c.category_id) === String(currentCategory?.category_id))
        ) {
          mapped.unshift({
            name: currentCategory.name || '',
            category_id: currentCategory.category_id || '',
            description: currentCategory.description || '',
            type: currentCategory.type || '',
            mark_each_question:
              currentCategory.mark_each_question ?? currentCategory.mark_for_each_question ?? null,
            mark_for_each_question:
              currentCategory.mark_for_each_question ?? currentCategory.mark_each_question ?? null,
            institute: { institute_id: scopedInstitute || null },
          });
        }
        this.allCategories = mapped.slice();
        this.categories = mapped;
        // if a category was prefilled on the first question, set control to that object so autocomplete shows it
        try {
          if (cid) {
            const found = this.allCategories.find((c) => String(c.category_id) === String(cid));
            if (found) {
              this.selectedCategory = found as any;
              try {
                this.categoryCtrl.setValue(found);
              } catch (e) {}
              this.enforceQuestionTypeForSelectedCategory();
              this.syncQuestionMarksToCategory();
              // Don't re-trigger if this category's settings are already loaded or in progress
              if (
                String(this.selectedCategory?.category_id) !== String(found.category_id) ||
                !this.selectedCategory?.type
              ) {
                this.loadCategorySettings(found.category_id);
              }
            }
          }
        } catch (e) {}
      },
      complete: () => {
        this.categoriesLoading = false;
        if (showLoader) this.loader.hide();
      },
      error: (err) => {
        this.categoriesLoading = false;
        if (showLoader) this.loader.hide();
        console.warn('Failed to load categories', err);
      },
    });
  }

  private formatFilterDate(value: Date | null): string {
    if (!value) return '';
    const date = value instanceof Date ? value : new Date(value as any);
    if (isNaN(date.getTime())) return '';
    return date.toISOString().slice(0, 10);
  }

  private getCurrentUserId(): string {
    try {
      const raw = sessionStorage.getItem('user_profile') || sessionStorage.getItem('user');
      const user = raw ? JSON.parse(raw) : null;
      return String(
        user?.user_id ||
          user?.id ||
          user?.userId ||
          user?._id ||
          sessionStorage.getItem('user_id') ||
          ''
      );
    } catch (e) {
      return String(sessionStorage.getItem('user_id') || '');
    }
  }

  private buildCategoryFilterParams(instId?: string): string[] {
    const params: string[] = [];
    if (instId) params.push(`institute_id=${encodeURIComponent(instId)}`);
    params.push('active_status=true');
    if (this.selectedDepartments.length)
      params.push(`departments=${encodeURIComponent(this.selectedDepartments.join(','))}`);
    if (this.selectedTeams.length)
      params.push(`teams=${encodeURIComponent(this.selectedTeams.join(','))}`);
    if (this.selectedCategoryTypes && this.selectedCategoryTypes.length) {
      params.push(`type=${encodeURIComponent(this.selectedCategoryTypes.join(','))}`);
    }
    const createdAfter = this.formatFilterDate(this.filterCreationDateAfter);
    const createdBefore = this.formatFilterDate(this.filterCreationDate);
    if (createdAfter) params.push(`created_after=${encodeURIComponent(createdAfter)}`);
    if (createdBefore) params.push(`created_before=${encodeURIComponent(createdBefore)}`);
    const userId = this.getCurrentUserId();
    if (this.filterCreatedByMe && this.filterPublicAccess) {
      params.push('access_scope=owned_or_public');
      if (userId) params.push(`current_user_id=${encodeURIComponent(userId)}`);
    } else if (this.filterCreatedByMe) {
      if (userId) params.push(`created_by=${encodeURIComponent(userId)}`);
    } else if (this.filterPublicAccess) {
      params.push('public_access=true');
    }
    return params;
  }

  loadDepartments(instId?: string) {
    if (!instId) {
      this.departments = [];
      return;
    }
    this.departmentsLoading = true;
    const url = `${API_BASE}/get-department-list`;
    this.http.get<any>(url, { params: { institute_id: instId } }).subscribe({
      next: (res) => {
        this.departmentsLoading = false;
        const arr = Array.isArray(res) ? res : res && Array.isArray(res.data) ? res.data : [];
        this.departments = arr
          .map((d: any) => ({
            id: String(d.department_id || d.dept_id || d.id || d.deptId || ''),
            name: d.name || d.department_name || d.dept_name || d.title || '',
          }))
          .filter((d: any) => d.id);
      },
      error: (err) => {
        this.departmentsLoading = false;
        console.warn('Failed to load departments', err);
        this.departments = [];
      },
    });
  }

  loadTeams(instId?: string) {
    if (!instId) {
      this.teams = [];
      return;
    }
    this.teamsLoading = true;
    const url = `${API_BASE}/get-teams-list`;
    this.http.get<any>(url, { params: { institute_id: instId } }).subscribe({
      next: (res) => {
        this.teamsLoading = false;
        const arr = Array.isArray(res) ? res : res && Array.isArray(res.data) ? res.data : [];
        this.teams = arr
          .map((t: any) => ({
            id: String(t.team_id || t.teams_id || t.id || t.teamId || ''),
            name: t.name || t.team_name || t.title || '',
            department_id: t.department_id || t.departmentId || t.dept_id || null,
            department_name: t.department_name || t.department || null,
          }))
          .filter((t: any) => t.id);
      },
      error: (err) => {
        this.teamsLoading = false;
        console.warn('Failed to load teams', err);
        this.teams = [];
      },
    });
  }

  openFiltersOverlay() {
    if (!this.filtersBtn || !this.filtersPanelTpl) return;
    this.closeFiltersOverlay();
    const instId = this.getScopedInstituteId(this.questions?.[0]?.institute_id || '');
    this.filterInstituteId = instId;
    this.filterQuestionBankId = this.questions?.[0]?.category_id || '';
    this.instituteSearch = '';
    this.categorySearchText = '';
    if (instId) {
      this.loadDepartments(instId);
      this.loadTeams(instId);
      this.loadCategories(instId, false, false);
    }
    const positionStrategy = this.overlay
      .position()
      .flexibleConnectedTo(this.filtersBtn)
      .withPositions([
        { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 8 },
        { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 8 },
      ])
      .withPush(true);
    this.filtersOverlayRef = this.overlay.create({
      positionStrategy,
      hasBackdrop: true,
      backdropClass: 'cdk-overlay-transparent-backdrop',
      scrollStrategy: this.overlay.scrollStrategies.reposition(),
    });
    this.filtersOverlayRef.backdropClick().subscribe(() => this.closeFiltersOverlay());
    this.filtersOverlayRef.keydownEvents().subscribe((event) => {
      if (event.key === 'Escape') this.closeFiltersOverlay();
    });
    this.filtersOverlayRef.attach(new TemplatePortal(this.filtersPanelTpl, this.vcr));
  }

  closeFiltersOverlay() {
    this.filtersOverlayRef?.dispose();
    this.filtersOverlayRef = null;
  }

  // Apply filters to scope Question Banks dropdown & dismiss popup
  applyQuestionBankFilters() {
    if (!this.filterQuestionBankId) {
      try {
        notify('Please select a Question Bank Name before applying filters.', 'info');
      } catch (e) {}
      return;
    }

    this.showQuestionBankFilterError = false;
    this.questionBankFiltersApplied = true;
    const selectedQuestionBank =
      this.allCategories.find(
        (category) => String(category.category_id) === String(this.filterQuestionBankId)
      ) || null;

    this.selectedCategory = selectedQuestionBank;
    this.categoryCtrl.setValue(selectedQuestionBank || '');

    // Clear all details below (AI Generation, Bulk Upload, and Questions list)
    this.clearAllDetailsOnQuestionBankChange(selectedQuestionBank);

    if (selectedQuestionBank) {
      this.enforceQuestionTypeForSelectedCategory();
      this.syncQuestionMarksToCategory();
      this.loadCategorySettings(selectedQuestionBank.category_id);
    }

    // Close the popup after applying
    this.closeFiltersOverlay();
  }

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

  get appliedFilterChips(): Array<{
    key: string;
    label: string;
    removable: boolean;
    tooltip?: string;
  }> {
    if (!this.questionBankFiltersApplied) return [];
    const chips: Array<{ key: string; label: string; removable: boolean; tooltip?: string }> = [];

    const appliedInstituteName = this.getAppliedInstituteName();
    if (appliedInstituteName) {
      chips.push({
        key: 'institute',
        label: `Institute: ${appliedInstituteName}`,
        removable: false,
      });
    }
    if (this.selectedCategory?.name) {
      chips.push({
        key: 'question_bank',
        label: `Question Bank: ${this.selectedCategory.name}`,
        removable: false,
      });
    }

    if (this.selectedCountries && this.selectedCountries.length) {
      if (this.selectedCountries.length === 1) {
        const countryName =
          this.countries.find((c) => String(c.code) === String(this.selectedCountries[0]))?.name ||
          this.selectedCountries[0];
        chips.push({
          key: 'country',
          label: `Country: ${countryName}`,
          removable: true,
          tooltip: countryName,
        });
      } else {
        chips.push({
          key: 'country',
          label: `Countries: ${this.selectedCountries.length} selected`,
          removable: true,
        });
      }
    }
    if (this.selectedCities.length) {
      chips.push({
        key: 'city',
        label:
          this.selectedCities.length === 1
            ? `City: ${this.selectedCities[0]}`
            : `Cities: ${this.selectedCities.length} selected`,
        removable: true,
      });
    } else if (this.filterCity) {
      chips.push({ key: 'city', label: `City: ${this.filterCity}`, removable: true });
    }
    if (this.selectedIndustries && this.selectedIndustries.length) {
      if (this.selectedIndustries.length === 1) {
        chips.push({
          key: 'industry',
          label: `Industry: ${this.selectedIndustries[0]}`,
          removable: true,
        });
      } else {
        chips.push({
          key: 'industry',
          label: `Industries: ${this.selectedIndustries.length} selected`,
          removable: true,
        });
      }
    }
    if (this.selectedSectors && this.selectedSectors.length) {
      if (this.selectedSectors.length === 1) {
        chips.push({ key: 'sector', label: `Sector: ${this.selectedSectors[0]}`, removable: true });
      } else {
        chips.push({
          key: 'sector',
          label: `Sectors: ${this.selectedSectors.length} selected`,
          removable: true,
        });
      }
    }
    if (this.selectedCategoryTypes && this.selectedCategoryTypes.length) {
      const typeLabels = this.selectedCategoryTypes.map((t) =>
        t === 'choose'
          ? 'Objective'
          : t === 'multi'
            ? 'Multiple Choice'
            : t === 'descriptive'
              ? 'Descriptive'
              : t
      );
      chips.push({ key: 'type', label: `Type: ${typeLabels.join(', ')}`, removable: true });
    }
    if (this.selectedDepartments.length) {
      const names = this.selectedDepartments.map(
        (id) =>
          this.departments.find((department) => String(department.id) === String(id))?.name || id
      );
      chips.push({
        key: 'department',
        label: `${this.terminology.deptLabel}: ${names.join(', ')}`,
        removable: true,
      });
    }
    if (this.selectedTeams.length) {
      const names = this.selectedTeams.map(
        (id) => this.teams.find((team) => String(team.id) === String(id))?.name || id
      );
      chips.push({
        key: 'team',
        label: `${this.terminology.teamLabel}: ${names.join(', ')}`,
        removable: true,
      });
    }
    const createdAfter = this.formatFilterDate(this.filterCreationDateAfter);
    const createdBefore = this.formatFilterDate(this.filterCreationDate);
    if (createdAfter && createdBefore) {
      chips.push({
        key: 'created_date',
        label: `Created: ${createdAfter} - ${createdBefore}`,
        removable: true,
      });
    } else if (createdAfter) {
      chips.push({
        key: 'created_after',
        label: `Created after: ${createdAfter}`,
        removable: true,
      });
    } else if (createdBefore) {
      chips.push({
        key: 'created_before',
        label: `Created before: ${createdBefore}`,
        removable: true,
      });
    }
    if (this.filterCreatedByMe) {
      chips.push({ key: 'created_by_me', label: 'Created by me', removable: true });
    }
    if (this.filterPublicAccess) {
      chips.push({ key: 'public_access', label: 'Public access', removable: true });
    }
    return chips;
  }

  removeAppliedFilter(key: string) {
    if (!key) return;
    if (key === 'country') {
      this.selectedCountries = [];
      this.filterCountry = '';
      this.countrySearch = '';
    } else if (key === 'city') {
      this.filterCity = '';
      this.selectedCities = [];
    } else if (key === 'industry') {
      this.selectedIndustries = [];
      this.industrySearch = '';
      this.selectedSectors = [];
      this.sectorSearch = '';
    } else if (key === 'sector') {
      this.selectedSectors = [];
      this.sectorSearch = '';
    } else if (key === 'type') {
      this.selectedCategoryTypes = [];
    } else if (key === 'department') {
      this.selectedDepartments = [];
      this.selectedTeams = [];
    } else if (key === 'team') {
      this.selectedTeams = [];
    } else if (key === 'created_date' || key === 'created_after' || key === 'created_before') {
      this.filterCreationDateAfter = null;
      this.filterCreationDate = null;
    } else if (key === 'created_by_me') {
      this.filterCreatedByMe = false;
    } else if (key === 'public_access') {
      this.filterPublicAccess = false;
    }
    this.applyQuestionBankFilters();
  }

  clearAppliedFilters() {
    this.resetQuestionBankFilters(true);
  }

  // Reset filters & dismiss popup
  resetQuestionBankFilters(reload: boolean = true, closePanel: boolean = true) {
    this.showQuestionBankFilterError = false;
    this.selectedDepartments = [];
    this.selectedTeams = [];
    this.selectedCountries = [];
    this.selectedIndustries = [];
    this.selectedSectors = [];
    this.selectedCategoryTypes = [];
    this.filterCreationDateAfter = null;
    this.filterCreationDate = null;
    this.filterCreatedByMe = false;
    this.filterPublicAccess = false;
    this.questionBankFiltersApplied = false;
    if (reload) {
      this.filterCountry = '';
      this.filterCity = '';
      this.filterIndustry = '';
      this.filterSector = '';
      this.filterCityOptions = [];
      this.countrySearch = '';
      this.industrySearch = '';
      this.sectorSearch = '';
      if (!this.globalInstituteId) this.loadInstitutes();
      this.selectedCategory = null;
      this.clearAllDetailsOnQuestionBankChange(null);
      try {
        this.categoryCtrl.setValue('');
      } catch (e) {}
      this.loadCategories(this.questions?.[0]?.institute_id || '', false);
    }
    // Keep the popup open while an institute selection resets dependent filters.
    if (closePanel) this.closeFiltersOverlay();
  }
  refreshCategoriesOnCategoryOpen(opened: boolean) {
    if (!opened) return;
    if (!this.questionBankFiltersApplied && !this.isEditing) {
      this.showQuestionBankFilterError = true;
      this.categories = [];
      return;
    }
    this.showQuestionBankFilterError = false;
    const instId = this.questions && this.questions[0] && this.questions[0].institute_id;
    if (!instId) return;
    this.categorySearchText = '';
    this.loadCategories(instId, false);
  }

  private reloadFilteredInstitutes(): void {
    this.loadInstitutes(() => {
      const instituteStillAvailable = this.institutes.some(
        (institute) => String(institute.institute_id) === String(this.filterInstituteId)
      );
      if (this.filterInstituteId && !instituteStillAvailable) {
        this.filterInstituteId = '';
        this.filterQuestionBankId = '';
        this.selectedDepartments = [];
        this.selectedTeams = [];
        this.categories = [];
        this.allCategories = [];
      }
    });
  }

  openFilterQuestionBankSearch(): void {
    const instId =
      this.filterInstituteId || this.getScopedInstituteId(this.questions?.[0]?.institute_id || '');
    this.categorySearchText = '';
    if (!instId) {
      this.categories = [];
      this.allCategories = [];
      return;
    }
    this.loadCategories(instId, false, false);
  }

  onFilterInstituteChange(instId: string): void {
    this.filterInstituteId = instId;
    this.filterQuestionBankId = '';
    this.categorySearchText = '';
    this.categories = [];
    this.allCategories = [];
    if (this.filterInstituteId) {
      this.loadDepartments(this.filterInstituteId);
      this.loadTeams(this.filterInstituteId);
      this.loadCategories(this.filterInstituteId, false, false);
    }
  }

  onFilterQuestionBankChange(categoryId: string): void {
    this.filterQuestionBankId = categoryId || '';
  }

  onDepartmentFilterChange(): void {
    this.selectedTeams = [];
    this.filterQuestionBankId = '';
    if (!this.filterInstituteId) {
      this.teams = [];
      this.categories = [];
      this.allCategories = [];
      return;
    }
    this.loadTeams(this.filterInstituteId);
    this.loadCategories(this.filterInstituteId, false, false);
  }

  onQuestionBankFilterChange(): void {
    this.filterQuestionBankId = '';
    if (this.filterInstituteId) {
      this.loadCategories(this.filterInstituteId, false, false);
    }
  }

  getAppliedInstituteName(): string {
    const instituteId =
      this.filterInstituteId ||
      this.questions?.[0]?.institute_id ||
      this.loginInstituteId ||
      this.globalInstituteId;
    if (!instituteId) return '';
    const institute = (this.allInstitutes.length ? this.allInstitutes : this.institutes).find(
      (item) => String(item.institute_id) === String(instituteId)
    );
    return institute?.name || '';
  }

  onCategorySearchChange(value: string | { name?: string; category_id?: string } | null) {
    if (value && typeof value === 'object') return;
    this.categorySearchText = String(value || '');
    if (!value) {
      this.selectedCategory = null;
      this.clearAllDetailsOnQuestionBankChange(null);
    }
  }
  onCategoryAutocompleteSelected(cat: any) {
    if (!cat) {
      this.selectedCategory = null;
      this.clearAllDetailsOnQuestionBankChange(null);
      return;
    }
    this.selectedCategory = cat;
    this.categorySearchText = '';
    this.clearAllDetailsOnQuestionBankChange(cat);
    this.enforceQuestionTypeForSelectedCategory();
    this.syncQuestionMarksToCategory();
    this.loadCategorySettings(cat.category_id);
  }

  get filteredCategories() {
    const q = String(this.categorySearchText || '')
      .trim()
      .toLowerCase();
    const source = this.allCategories.length ? this.allCategories : this.categories;
    if (!q) return source.slice();
    return source.filter((c) => (c.name || '').toLowerCase().includes(q));
  }

  displayCategory(cat: any) {
    return cat && cat.name ? cat.name : '';
  }

  onCategorySelected(categoryId: string) {
    const found = (this.allCategories || this.categories || []).find(
      (c) => String(c.category_id) === String(categoryId)
    );
    this.selectedCategory = found || null;
    try {
      this.categoryCtrl.setValue(found || '');
    } catch (e) {}
    this.clearAllDetailsOnQuestionBankChange(found);
    this.enforceQuestionTypeForSelectedCategory();
    this.syncQuestionMarksToCategory();
    if (categoryId) this.loadCategorySettings(categoryId);
  }

  clearAllDetailsOnQuestionBankChange(selectedCat?: any) {
    // 1. Reset AI Question Generation Details
    this.sourceText = '';
    this.aiPrompt = '';
    this.selectedSourceFile = null;
    this.uploadedFiles = [];
    this.aiQuestionLanguage = 'English';
    this.aiQuestionComplexity = '';
    this.aiIndustry = '';
    this.aiUserRole = '';
    this.aiTargetUsers = '';
    this.aiQuestionNumber = 5;
    const catType = this.normalizeCategoryType(selectedCat?.type);
    this.aiQuestionType = catType === 'descriptive' ? 'descriptive' : '';
    this.isGenerating = false;
    this.hasGeneratedQuestionsWithoutAnswers = false;
    this.generatedQuestions = [];
    this.isAiGeneratedFlow = false;
    this.plaintextEditor = false;

    // 2. Reset Bulk Upload Details
    this.selectedBulkFile = null;
    this.isBulkUploadedFlow = false;
    this.dragActive = false;

    // 3. Reset Manual Questions List to a fresh single question matching the category
    const defaultMark = this.getCategoryQuestionMark(selectedCat) ?? 1;
    const defaultType: string =
      catType === 'objective' ? 'choose' : catType === 'descriptive' ? 'descriptive' : '';

    this.questions = [
      {
        institute_id:
          this.filterInstituteId ||
          this.loginInstituteId ||
          this.questions?.[0]?.institute_id ||
          '',
        category_id: selectedCat?.category_id || '',
        type: defaultType,
        text: '',
        marks: defaultMark,
        options: defaultType === 'descriptive' || defaultType === 'fill' ? [''] : ['', ''],
        correct: null,
        answerText: '',
        _expanded: true,
        showFineTune: false,
      },
    ];

    setTimeout(() => {
      try {
        this.resizeAll();
      } catch (e) {}
    }, 0);
  }

  private loadingCategoryId: string | null = null;
  private categorySettingsSub?: Subscription;
  private questionTypeOptionsCache = new Map<string, Array<{ label: string; value: string }>>();

  private loadCategorySettings(categoryId: any) {
    if (!categoryId) return;
    const catIdStr = String(categoryId);
    // Guard against duplicate in-flight requests for the same category
    if (this.loadingCategoryId === catIdStr && this.isQuestionsLoading) {
      return;
    }

    if (this.categorySettingsSub) {
      this.categorySettingsSub.unsubscribe();
      this.categorySettingsSub = undefined;
    }

    this.loadingCategoryId = catIdStr;
    this.isQuestionsLoading = true;
    const url = `${this.categoryDetailsUrl}?category_id=${encodeURIComponent(catIdStr)}&_ts=${Date.now()}`;
    this.categorySettingsSub = this.http.get<any>(url).subscribe({
      next: (res) => {
        const items = Array.isArray(res) ? res : res?.data || [];
        const detail =
          Array.isArray(items) && items.length
            ? items[0]
            : res?.data && !Array.isArray(res.data)
              ? res.data
              : res;
        if (!detail) return;
        const current: any = this.selectedCategory || {};
        this.selectedCategory = {
          ...current,
          name: detail.name || detail.category_name || current.name,
          category_id: detail.category_id || detail.id || detail._id || current.category_id,
          description: detail.description || detail.desc || current.description,
          type: detail.type || detail.category_type || current.type,
          mark_each_question:
            typeof detail.mark_each_question !== 'undefined'
              ? detail.mark_each_question
              : (detail.mark_for_each_question ??
                detail.question_mark ??
                detail.marks ??
                current.mark_each_question),
          mark_for_each_question:
            detail.mark_for_each_question ??
            detail.mark_each_question ??
            detail.question_mark ??
            detail.marks ??
            current.mark_for_each_question,
        };
        this.enforceQuestionTypeForSelectedCategory();
        this.syncQuestionMarksToCategory();
      },
      error: (err) => {
        if (this.loadingCategoryId === catIdStr) {
          this.loadingCategoryId = null;
          this.isQuestionsLoading = false;
        }
        console.warn('Failed to load category settings', err);
      },
      complete: () => {
        if (this.loadingCategoryId === catIdStr) {
          this.loadingCategoryId = null;
          this.isQuestionsLoading = false;
        }
      },
    });
  }
  get filteredQuestionTypes() {
    const type = this.normalizeCategoryType(this.selectedCategory?.type);
    if (type === 'descriptive') return this.questionTypes.filter((t) => t.value === 'descriptive');
    if (type === 'objective') return this.questionTypes.filter((t) => t.value !== 'descriptive');
    return this.questionTypes;
  }

  getQuestionTypeOptions(q: any): Array<{ label: string; value: string }> {
    const isEdit = this.isEditing ? '1' : '0';
    const catType = this.normalizeCategoryType(this.selectedCategory?.type);
    const qType = q?.type ? this.normalizeQuestionType(q.type, q) : '';
    const key = `${isEdit}_${catType}_${qType}`;

    const cached = this.questionTypeOptionsCache.get(key);
    if (cached) return cached;

    const options = [...this.filteredQuestionTypes];
    if (qType && !options.some((t) => t.value === qType)) {
      const found = (this.questionTypes || []).find((t) => t.value === qType);
      if (found) options.unshift(found);
    }
    this.questionTypeOptionsCache.set(key, options);
    return options;
  }

  private normalizeCategoryType(type: any): string {
    const normalized = String(type || '')
      .trim()
      .toLowerCase();
    if (normalized === 'descriptive') return 'descriptive';
    if (normalized === 'objective') return 'objective';
    return normalized;
  }

  private normalizeQuestionType(type: any, question?: any): string {
    const normalized = String(type || '')
      .trim()
      .toLowerCase()
      .replace(/[\s-]+/g, '_');
    if (
      ['choose', 'single', 'single_choice', 'singlechoice', 'mcq', 'objective'].includes(normalized)
    )
      return 'choose';
    if (
      ['multi', 'multiple', 'multiple_choice', 'multiplechoice', 'multi_choice'].includes(
        normalized
      )
    )
      return 'multi';
    if (['fill', 'fill_blank', 'fill_in_the_blank', 'fillintheblank', 'blank'].includes(normalized))
      return 'fill';
    if (['descriptive', 'description', 'subjective', 'essay', 'long_answer'].includes(normalized))
      return 'descriptive';
    if (question && Array.isArray(question.options) && question.options.length) return 'choose';
    return normalized;
  }

  hasCategorySettings(): boolean {
    return this.isEditing || !!this.selectedCategory;
  }
  getCategoryQuestionMark(catOverride?: any): number | null {
    const cat: any = catOverride !== undefined ? catOverride : this.selectedCategory;
    const raw =
      cat?.mark_each_question ??
      cat?.mark_for_each_question ??
      cat?.question_mark ??
      cat?.marks ??
      null;
    if (raw === null || raw === undefined || raw === '') return null;
    const mark = Number(raw);
    return isNaN(mark) ? null : mark;
  }

  private syncQuestionMarksToCategory() {
    const mark = this.getCategoryQuestionMark();
    if (mark === null) return;
    try {
      this.aiMarksPerQuestion = mark;
      (this.questions || []).forEach((q: any) => (q.marks = mark));
    } catch (e) {}
  }
  private enforceQuestionTypeForSelectedCategory() {
    const catType = this.normalizeCategoryType(this.selectedCategory?.type);
    const allowed = new Set(this.filteredQuestionTypes.map((t) => t.value));
    try {
      if (catType === 'descriptive') {
        this.aiQuestionType = 'descriptive';
      } else if (this.aiQuestionType && !allowed.has(this.aiQuestionType)) {
        this.aiQuestionType = '';
      }
      (this.questions || []).forEach((q: any) => {
        if (!this.isEditing) {
          if (catType === 'descriptive') {
            q.type = 'descriptive';
          } else if (q?.type && !allowed.has(q.type)) {
            q.type = '';
          }
        }
      });
    } catch (e) {}
  }

  private clearQuestionTypes() {
    try {
      this.aiQuestionType = '';
      (this.questions || []).forEach((q: any) => (q.type = ''));
    } catch (e) {}
  }

  getQuestionTypeLabel(value: string | undefined | null) {
    try {
      if (!value) return '—';
      const found = (this.questionTypes || []).find((t) => t.value === value);
      return found && found.label ? found.label : value || '—';
    } catch (e) {
      return value || '—';
    }
  }

  getComplexityLabel(value: string | undefined | null) {
    try {
      if (!value) return '';
      const found = (this.complexityLevels || []).find((c) => c.value === value);
      return found && found.label ? found.label : value || '';
    } catch (e) {
      return value || '';
    }
  }

  openFineTuningDialog(index: number) {
    try {
      const q = this.questions && this.questions[index];
      if (!q) return;
      q.showFineTune = !q.showFineTune;
    } catch (e) {
      /* ignore */
    }
  }

  countWords(text: string | null | undefined) {
    if (!text) return 0;
    return String(text).trim().split(/\s+/).filter(Boolean).length;
  }

  loadExams(instituteId: string) {
    this.loader.show();
    if (!instituteId) {
      this.exams = [];
      return;
    }
    const url = `${this.examsUrl}?institute_id=${encodeURIComponent(instituteId)}`;
    this.http.get<any>(url).subscribe({
      next: (res) => {
        const arr = Array.isArray(res) ? res : res && Array.isArray(res.data) ? res.data : [];
        this.exams = arr.map((e: any) => ({
          title: e.title || e.name || '',
          exam_id: e.exam_id || e.id || e.examId,
        }));
      },
      complete: () => {
        this.loader.hide();
      },
      error: (err) => {
        this.loader.hide();
        console.warn('Failed to load tests', err);
        this.exams = [];
      },
    });
  }

  onQuestionTypeSelected(q: any, newType: string) {
    if (!q) return;
    q.type = newType;
    if (newType === 'choose' || newType === 'multi') {
      if (!Array.isArray(q.options) || q.options.length < 2) {
        const existingTexts = (q.options || [])
          .map((o: any) => this.getOptText(o))
          .filter((t: string) => t && t.trim());
        if (existingTexts.length === 0 && q.answerText && String(q.answerText).trim()) {
          existingTexts.push(String(q.answerText).trim());
        }
        while (existingTexts.length < 4) {
          existingTexts.push('');
        }
        q.options = existingTexts.map((txt: string) => ({
          text: txt,
          image_url: '',
          gcs_path: '',
        }));
      }
      if (newType === 'choose' && Array.isArray(q.correct)) {
        q.correct = q.correct.length ? q.correct[0] : null;
      } else if (newType === 'multi' && typeof q.correct === 'number') {
        q.correct = [q.correct];
      }
    } else if (newType === 'descriptive' || newType === 'fill') {
      if (!q.answerText && Array.isArray(q.options) && q.options.length > 0) {
        q.answerText = this.getOptText(q.options[0]);
      }
      q.options = [{ text: '', image_url: '', gcs_path: '' }];
    }
  }

  addOption(qIndex: number) {
    this.questions[qIndex].options.push('');
  }

  getOptText(opt: any): string {
    if (typeof opt === 'string') return opt;
    if (opt && typeof opt === 'object') return opt.text || '';
    return '';
  }

  setOptText(qIndex: number, optIndex: number, val: string) {
    const q = this.questions[qIndex];
    if (!q || !Array.isArray(q.options)) return;
    const existing = q.options[optIndex];
    if (typeof existing === 'object' && existing !== null) {
      existing.text = val;
    } else {
      q.options[optIndex] = val;
    }
  }

  resolveMediaUrl = resolveMediaUrl;

  getOptImage(opt: any): string {
    if (opt && typeof opt === 'object')
      return resolveMediaUrl(opt.image_url || opt.url || opt.image);
    return '';
  }

  onQuestionMediaSelected(qIndex: number, event: any, explicitType?: 'image' | 'audio' | 'document') {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const q = this.questions[qIndex];
    if (!q) return;
    if (!Array.isArray(q.media)) q.media = [];

    const ext = (file.name || '').split('.').pop()?.toLowerCase();
    let detectedType: 'image' | 'audio' | 'document' = explicitType || 'document';

    if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg'].includes(ext || '')) {
      detectedType = 'image';
    } else if (['mp3', 'wav', 'ogg', 'm4a'].includes(ext || '')) {
      detectedType = 'audio';
    } else if (['doc', 'docx', 'xls', 'xlsx', 'pdf'].includes(ext || '')) {
      detectedType = 'document';
    }

    const folder = detectedType === 'audio' ? 'audio' : (detectedType === 'image' ? 'images' : 'documents');

    const fd = new FormData();
    fd.append('file', file);
    fd.append('media_type', detectedType);
    fd.append('expected_type', detectedType);
    fd.append('folder', folder);
    if (q.id || q.question_id) {
      fd.append('question_id', String(q.id || q.question_id));
    }

    q._uploadingMedia = true;
    this.http.post<any>(`${API_BASE}/questions/upload-media`, fd).subscribe({
      next: (res) => {
        q._uploadingMedia = false;
        if (res && res.status && res.data) {
          const mediaItem = {
            ...res.data,
            media_type: res.data.media_type || detectedType,
            play_limit: res.data.play_limit != null ? Number(res.data.play_limit) : 0,
          };
          q.media.push(mediaItem);
          try {
            notify('File attached successfully', 'success');
          } catch (e) {}
        } else {
          notify(res?.statusMessage || res?.message || 'Upload failed', 'error');
        }
        event.target.value = '';
      },
      error: (err) => {
        q._uploadingMedia = false;
        console.error('Question media upload failed', err);
        notify(err?.error?.statusMessage || err?.error?.message || 'Upload failed', 'error');
        event.target.value = '';
      },
    });
  }

  removeQuestionMedia(qIndex: number, mediaIndex: number) {
    const q = this.questions[qIndex];
    if (!q || !Array.isArray(q.media) || mediaIndex < 0 || mediaIndex >= q.media.length) return;
    const mediaItem = q.media[mediaIndex];
    if (mediaItem && (mediaItem.media_id || mediaItem.gcs_path)) {
      const payload: any = {
        media_id: mediaItem.media_id,
        gcs_path: mediaItem.gcs_path,
      };
      this.http.post<any>(`${API_BASE}/questions/delete-media`, payload).subscribe({
        next: () => {},
        error: (err) => console.warn('Could not delete media from backend', err),
      });
    }
    q.media.splice(mediaIndex, 1);
  }

  onOptionImageSelected(qIndex: number, optIndex: number, event: any) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const q = this.questions[qIndex];
    if (!q || !Array.isArray(q.options)) return;

    const fd = new FormData();
    fd.append('file', file);
    fd.append('media_type', 'image');
    fd.append('expected_type', 'image');
    fd.append('category', 'option');
    fd.append('folder', 'options');
    if (q.id || q.question_id) {
      fd.append('question_id', String(q.id || q.question_id));
    }

    this.loader.show();
    this.http.post<any>(`${API_BASE}/questions/upload-media`, fd).subscribe({
      next: (res) => {
        this.loader.hide();
        if (res && res.status && res.data) {
          const currentOpt = q.options[optIndex];
          const currentText = typeof currentOpt === 'string' ? currentOpt : currentOpt?.text || '';
          q.options[optIndex] = {
            text: currentText,
            image_url: res.data.file_url,
            gcs_path: res.data.gcs_path,
          };
          try {
            notify('Option image uploaded', 'success');
          } catch (e) {}
        } else {
          notify(res?.statusMessage || res?.message || 'Failed to upload option image', 'error');
        }
        event.target.value = '';
      },
      error: (err) => {
        this.loader.hide();
        console.error('Option image upload error', err);
        notify(
          err?.error?.statusMessage || err?.error?.message || 'Failed to upload option image',
          'error'
        );
        event.target.value = '';
      },
    });
  }

  removeOptionImage(qIndex: number, optIndex: number) {
    const q = this.questions[qIndex];
    if (!q || !Array.isArray(q.options)) return;
    const opt = q.options[optIndex];
    if (typeof opt === 'object' && opt !== null) {
      if (opt.gcs_path) {
        this.http
          .post<any>(`${API_BASE}/questions/delete-media`, { gcs_path: opt.gcs_path })
          .subscribe({
            next: () => {},
            error: (e) => console.warn('Could not clean option media', e),
          });
      }
      opt.image_url = '';
      opt.gcs_path = '';
    }
  }

  // trackBy function to keep option input DOM stable when option values change
  trackByIndex(index: number, item: any) {
    return index;
  }

  removeOption(qIndex: number, i: number) {
    const q = this.questions[qIndex];
    if (!q || !Array.isArray(q.options) || i < 0 || i >= q.options.length) return;
    q.options.splice(i, 1);
    // Keep selected correct indexes aligned with the remaining option rows.
    if (q.type === 'choose') {
      if (q.correct === i) q.correct = null;
      else if (typeof q.correct === 'number' && q.correct > i) q.correct = q.correct - 1;
    }
    if (q.type === 'multi' && Array.isArray(q.correct)) {
      q.correct = q.correct
        .filter((idx: number) => idx !== i)
        .map((idx: number) => (idx > i ? idx - 1 : idx));
    }
  }

  onPanelOpened(q: any, index: number) {
    // mark opened, collapse others
    try {
      this.questions.forEach((qq, idx) => (qq._expanded = idx === index));
    } catch (e) {}
  }

  onPanelClosed(q: any, index: number) {
    // mark closed; keep at least one expanded (if all closed, re-open first)
    try {
      q._expanded = false;
      const anyOpen = this.questions.some((qq: any) => qq._expanded);
      if (!anyOpen && this.questions.length) this.questions[0]._expanded = true;
    } catch (e) {}
  }

  setSingleCorrect(qIndex: number, i: number) {
    this.questions[qIndex].correct = i;
  }

  toggleMultiCorrect(qIndex: number, i: number, checked: boolean) {
    const q = this.questions[qIndex];
    if (!Array.isArray(q.correct)) q.correct = [];
    const arr: number[] = q.correct as number[];
    const idx = arr.indexOf(i);
    if (checked && idx === -1) arr.push(i);
    if (!checked && idx > -1) arr.splice(idx, 1);
  }

  isOptionCorrect(qIndex: number, i: number) {
    const q = this.questions[qIndex];
    if (!q) return false;
    const type = this.normalizeQuestionType(q.type, q);
    if (type === 'choose') return q.correct === i || String(q.correct) === String(i);
    if (type === 'multi') {
      if (!Array.isArray(q.correct)) return false;
      return q.correct.includes(i) || q.correct.includes(String(i));
    }
    return false;
  }

  private isValidQuestion(q: any): boolean {
    return !!q && !!String(q.type || '').trim() && !!String(q.text || '').trim();
  }

  private hasRequiredAnswer(q: any): boolean {
    if (!q) return false;
    const type = this.normalizeQuestionType(q.type, q);
    if (type === 'fill' || type === 'descriptive') {
      return !!String(q.answerText || q.answer || '').trim();
    }
    const isOptFilled = (opt: any) => {
      if (typeof opt === 'string') return !!opt.trim();
      if (opt && typeof opt === 'object') return !!(opt.text?.trim() || opt.image_url);
      return false;
    };
    if (type === 'choose') {
      if (typeof q.correct !== 'number') return false;
      return isOptFilled((q.options || [])[q.correct]);
    }
    if (type === 'multi') {
      if (!Array.isArray(q.correct) || !q.correct.length) return false;
      return q.correct.every((idx: number) => isOptFilled((q.options || [])[idx]));
    }
    return true;
  }

  // Call backend fine-tune endpoint to improve question/answer pair
  generateModelAnswer(
    qIndex: number,
    qText: string,
    answerText: string,
    finetuneInstructions?: string
  ) {
    const q = this.questions && this.questions[qIndex];
    if (q) {
      q.isFineTuning = true;
    }
    try {
      const payload: any = {
        question_text: qText || '',
        answer_text: answerText || '',
      };
      if ((this.topic || '').trim()) payload.paper_title = this.topic.trim();
      if ((this.selectedCategory?.name || '').trim()) payload.subject_name = this.selectedCategory?.name?.trim();
      if (finetuneInstructions) payload.additional_instructions = finetuneInstructions;
      // include question id if available so backend can map
      try {
        if (q && (q.id || q.question_id)) payload.question_id = q.id || q.question_id;
      } catch (e) {}

      const url = `${API_BASE}/fine-tune-question`;
      this.http.post<any>(url, payload).subscribe({
        next: (res) => {
          try {
            if (res && (res.status === true || typeof res.status === 'undefined')) {
              const data = res.data || res;
              // Replace question text and answer for the target block if present in response
              if (data && (data.question_text || data.answer_text)) {
                if (q) {
                  if (data.question_text) q.text = data.question_text;
                  if (data.answer_text) q.answerText = data.answer_text;
                }
                try {
                  notify('Fine-tuned question applied', 'success');
                } catch (e) {}
                return;
              }
            }
            notify(
              res?.statusMessage || res?.message || 'Fine-tune did not return improved content',
              'error'
            );
          } catch (e) {
            console.error('Failed to process fine-tune response', e);
            try {
              notify('Failed to apply fine-tune', 'error');
            } catch (_) {}
          }
        },
        complete: () => {
          if (q) q.isFineTuning = false;
        },
        error: (err) => {
          if (q) q.isFineTuning = false;
          console.error('Fine-tune request failed', err);
          const errMsg =
            err?.error?.statusMessage ||
            err?.error?.error ||
            err?.error?.message ||
            'Fine-tune failed';
          if (!this.aiCreditAlert.handleAiError(err, 'AI Fine-Tuning')) {
            try {
              notify(errMsg, 'error');
            } catch (e) {}
          }
        },
      });
    } catch (e) {
      if (q) q.isFineTuning = false;
      console.error('generateModelAnswer failed', e);
      try {
        notify('Fine-tune request failed', 'error');
      } catch (_) {}
    }
  }

  submit() {
    // get user_id for created_by and updated_by fields if needed
    const raw = sessionStorage.getItem('user');
    let userId = '';
    try {
      if (raw) {
        const u = JSON.parse(raw);
        userId = u?.user_id || u?.id || u?.userId || '';
      }
    } catch (e) {
      /* ignore */
    }
    if (this.mode === 'bulk' && !this.isBulkUploadedFlow) {
      if (!this.selectedBulkFile) {
        try {
          notify('Please select a CSV or Excel file to upload', 'error');
        } catch (e) {}
        return;
      }
      this.importBulkQuestions();
      return;
    }

    if (
      this.isEditing &&
      this.pendingDeletedQuestionId &&
      (!this.questions || this.questions.length === 0)
    ) {
      const deleteId = this.pendingDeletedQuestionId;
      this.confirmService
        .confirm({
          title: 'Confirm Delete',
          message: 'Are you sure you want to delete this question?',
          confirmText: 'Delete',
          cancelText: 'Cancel',
        })
        .subscribe((confirmed) => {
          if (!confirmed) return;
          this.loader.show();
          const url = `${API_BASE}/delete/question/${encodeURIComponent(String(deleteId))}`;
          this.http.delete<any>(url).subscribe({
            next: (res) => {
              try {
                const ok = typeof res?.status === 'undefined' ? true : !!res.status;
                const msg = ok
                  ? 'Question deleted successfully.'
                  : res?.statusMessage || res?.message || 'Failed to delete question.';
                notify(msg, ok ? 'success' : 'error');
                if (ok) {
                  this.pendingDeletedQuestionId = undefined;
                  this.editId = undefined;
                  this.isEditing = false;
                }
              } catch (e) {}
            },
            error: (err) => {
              console.error('Failed to delete question', err);
              try {
                notify(
                  err?.error?.statusMessage || err?.error?.message || 'Failed to delete question.',
                  'error'
                );
              } catch (e) {}
              this.loader.hide();
            },
            complete: () => {
              this.loader.hide();
            },
          });
        });
      return;
    }
    const selectedInstituteId =
      this.questions && this.questions[0] && (this.questions[0] as any).institute_id;
    const selectedCategoryId =
      this.questions && this.questions[0] && (this.questions[0] as any).category_id;
    if (!this.isEditing && (!selectedInstituteId || !selectedCategoryId)) {
      try {
        notify('Please select an Institution and Question Bank before saving.', 'error');
      } catch (e) {}
      return;
    }

    this.syncQuestionMarksToCategory();

    const validQuestions = (this.questions || []).filter((q: any) => this.isValidQuestion(q));
    if (!validQuestions.length) {
      try {
        notify('Please add at least one question before saving.', 'error');
      } catch (e) {}
      return;
    }

    // Submit all questions as a batch; basic validation per question
    for (let q of validQuestions) {
      const validOptionList = (Array.isArray(q.options) ? q.options : []).filter((o: any) => {
        if (typeof o === 'object' && o !== null) {
          return !!(o.text?.trim() || o.image_url || o.url || o.image);
        }
        return !!String(o || '').trim();
      });

      if (q.type === 'choose' || q.type === 'multi') {
        if (validOptionList.length < 2) {
          try {
            notify(
              'Choice questions (Single/Multiple choice) must have at least 2 options filled in.',
              'error'
            );
          } catch (e) {}
          return;
        }
      }

      if (q.type === 'choose' && (q.correct === null || q.correct === undefined)) {
        try {
          notify(
            'Please select the correct option for single choice in all question blocks',
            'error'
          );
        } catch (e) {}
        return;
      }
      if (
        q.type === 'multi' &&
        (!Array.isArray(q.correct) || (q.correct as number[]).length === 0)
      ) {
        try {
          notify(
            'Please select one or more correct options for multiple choice in all question blocks',
            'error'
          );
        } catch (e) {}
        return;
      }
      if (!this.hasRequiredAnswer(q)) {
        try {
          notify('Answer is required for all question blocks', 'error');
        } catch (e) {}
        return;
      }
    }

    if (!this.isEditing) {
      if (!this.savedQuestionTexts) {
        this.savedQuestionTexts = new Set<string>();
      }
      const seenBatch = new Set<string>();
      for (let q of validQuestions) {
        const normText = (q.text || '').trim().toLowerCase();
        if (!normText) continue;
        if (seenBatch.has(normText)) {
          this.confirmService.confirm({
            title: 'Duplicate Question Warning',
            message: `Duplicate question detected: "${q.text.trim()}". Duplicate questions cannot be added a second time.`,
            confirmText: 'OK',
            cancelText: 'Close',
          });
          return;
        }
        seenBatch.add(normText);

        if (this.savedQuestionTexts.has(normText)) {
          this.confirmService.confirm({
            title: 'Duplicate Question Warning',
            message: `Question "${q.text.trim()}" has already been saved. Duplicate questions cannot be added a second time.`,
            confirmText: 'OK',
            cancelText: 'Close',
          });
          return;
        }
      }
    }

    const payload = validQuestions.map((q: any) => {
      const p = JSON.parse(JSON.stringify(q));
      p.media = Array.isArray(q.media) ? q.media : [];
      if (q.type === 'fill' || q.type === 'descriptive') {
        p.options = [{ text: q.answerText || '', image_url: null, gcs_path: null }];
        p.answerText = q.answerText || '';
        p.correct_indices = [0];
        p.correct_values = [q.answerText || ''];
      } else {
        p.options = (Array.isArray(q.options) ? q.options : []).map((o: any) => {
          if (typeof o === 'string') return { text: o, image_url: null, gcs_path: null };
          return {
            text: o.text || '',
            image_url: o.image_url || null,
            gcs_path: o.gcs_path || null,
          };
        });
      }
      if (
        q.type === 'choose' &&
        typeof q.correct === 'number' &&
        p.options[q.correct] !== undefined
      ) {
        p.correct_indices = [q.correct];
        const opt = p.options[q.correct];
        p.correct_values = [typeof opt === 'string' ? opt : opt.text || opt.image_url || ''];
      } else if (q.type === 'choose') {
        p.correct_indices = [];
        p.correct_values = [];
      }
      if (q.type === 'multi' && Array.isArray(q.correct)) {
        const validCorrect = q.correct.filter((i: number) => p.options[i] !== undefined);
        p.correct_indices = validCorrect;
        p.correct_values = validCorrect.map((i: number) => {
          const opt = p.options[i];
          return typeof opt === 'string' ? opt : opt.text || opt.image_url || '';
        });
      } else if (q.type === 'multi') {
        p.correct_indices = [];
        p.correct_values = [];
      }
      return p;
    });

    // include institute, exam and category selection if present on the first question (global fields on the page)
    const body: any = {
      institute_id: (this.questions[0] as any).institute_id || undefined,
      exam_id: (this.questions[0] as any).exam_id || undefined,
      category_id: (this.questions[0] as any).category_id || undefined,
      created_by: userId || undefined,
      questions: payload,
    };

    const questionCount = payload.length;

    this.confirmService
      .confirm({
        title: this.isEditing ? 'Confirm Update' : 'Confirm Save',
        message: this.isEditing
          ? 'Are you sure you want to update this question?'
          : questionCount === 1
          ? 'Are you sure you want to save 1 question?'
          : `Are you sure you want to save all ${questionCount} questions?`,
        confirmText: this.isEditing ? 'Update' : 'Save All',
        cancelText: 'Cancel',
      })
      .subscribe((confirmed) => {
        if (!confirmed) return;

        this.loader.show();

        if (this.isEditing && this.editId) {
          // update single question
          const q = payload[0];
          if (!q.institute_id && (this.questions[0] as any).institute_id)
            q.institute_id = (this.questions[0] as any).institute_id;
          if (!q.category_id && (this.questions[0] as any).category_id)
            q.category_id = (this.questions[0] as any).category_id;
          q.updated_by = userId || undefined;
          const url = `${API_BASE}/update-question/${encodeURIComponent(String(this.editId))}`;
          this.http.put<any>(url, q).subscribe({
            next: (res) => {
              try {
                const msg = res?.statusMessage || res?.message || 'Question updated';
                const ok = typeof res?.status === 'undefined' ? true : !!res.status;
                notify(msg, ok ? 'success' : 'error');
              } catch (e) {}
            },
            error: (err) => {
              console.error('Failed to update question', err);
              try {
                notify(
                  err?.error?.statusMessage || err?.error?.message || 'Failed to update question',
                  'error'
                );
              } catch (e) {}
              this.loader.hide();
            },
            complete: () => {
              this.loader.hide();
            },
          });
        } else {
          this.http.post<any>(this.apiUrl, body).subscribe({
            next: (res) => {
              try {
                const msg = res?.statusMessage || res?.message || 'Questions saved successfully';
                const ok = typeof res?.status === 'undefined' ? true : !!res.status;
                notify(msg, ok ? 'success' : 'error');
                if (ok) {
                  validQuestions.forEach((q: any) => {
                    const normText = (q.text || '').trim().toLowerCase();
                    if (normText) this.savedQuestionTexts.add(normText);
                  });
                  this.showPostSavePopup = true;
                }
              } catch (e) {}
              // Keep questions intact on screen after saving
            },
            error: (err) => {
              console.error('Failed to save questions', err);
              const errMsg =
                err?.error?.statusMessage ||
                err?.error?.message ||
                'Failed to save questions. See console for details.';
              if (
                errMsg.toLowerCase().includes('duplicate') ||
                errMsg.toLowerCase().includes('already been saved')
              ) {
                this.confirmService.confirm({
                  title: 'Duplicate Question Warning',
                  message: errMsg,
                  confirmText: 'OK',
                  cancelText: 'Close',
                });
              } else {
                try {
                  notify(errMsg, 'error');
                } catch (e) {}
              }
              this.loader.hide();
            },
            complete: () => {
              this.loader.hide();
            },
          });
        }
      });
  }

  // Image Preview Modal
  previewModalImage: { url: string; title: string } | null = null;
  imageZoom: number = 1;

  openImageModal(url: string | null | undefined, title?: string) {
    if (!url) return;
    const resolved = this.resolveMediaUrl(url);
    if (!resolved) return;
    this.imageZoom = 1;
    this.previewModalImage = {
      url: resolved,
      title: title || 'Image Preview',
    };
  }

  closeImageModal() {
    this.previewModalImage = null;
    this.imageZoom = 1;
  }

  zoomIn() {
    if (this.imageZoom < 3) {
      this.imageZoom = Math.min(3, +(this.imageZoom + 0.25).toFixed(2));
    }
  }

  zoomOut() {
    if (this.imageZoom > 0.5) {
      this.imageZoom = Math.max(0.5, +(this.imageZoom - 0.25).toFixed(2));
    }
  }

  resetZoom() {
    this.imageZoom = 1;
  }

  @HostListener('document:keydown.escape')
  onEscapeKey() {
    if (this.previewModalImage) {
      this.closeImageModal();
    }
    if (this.showPostSavePopup) {
      this.showPostSavePopup = false;
    }
  }

  // ══════════════════════════════════════════════════════
  // Post-Save Action Handlers (Create Test, Preview, Close)
  // ══════════════════════════════════════════════════════
  onCreateTest(): void {
    this.showPostSavePopup = false;
    this.router.navigate(['/create-exam']);
  }

  onPreviewSavedQuestions(): void {
    this.showPostSavePopup = false;
  }

  onCloseSavedQuestions(): void {
    this.showPostSavePopup = false;
    this.goBackToQuestions();
  }

  // ══════════════════════════════════════════════════════
  // Math / LaTeX Quick Tools Handler Methods
  // ══════════════════════════════════════════════════════
  activeMathTargetElement: HTMLInputElement | HTMLTextAreaElement | null = null;
  activeMathTargetLabel: string = '';
  activeMathCurrentValue: string = '';
  activeMathQuestionIndex: number | null = null;
  activeMathOptionIndex: number | null = null;
  activeMathFieldType: 'question' | 'option' | 'answer' | null = null;

  setActiveTarget(
    targetInput: any,
    label: string,
    qIndex?: number,
    fieldType?: 'question' | 'option' | 'answer',
    optIndex?: number
  ) {
    this.activeMathTargetElement = targetInput || null;
    this.activeMathTargetLabel = label || '';
    this.activeMathCurrentValue = targetInput ? targetInput.value : '';
    this.activeMathQuestionIndex = qIndex !== undefined ? qIndex : null;
    this.activeMathOptionIndex = optIndex !== undefined ? optIndex : null;
    this.activeMathFieldType = fieldType || null;
  }

  onMathToolInserted(event: {
    latex: string;
    targetElement: HTMLInputElement | HTMLTextAreaElement | null;
  }) {
    if (event.targetElement) {
      this.activeMathCurrentValue = event.targetElement.value;
    }
    // Sync model bindings if needed
    if (this.activeMathQuestionIndex !== null && this.questions[this.activeMathQuestionIndex]) {
      const q = this.questions[this.activeMathQuestionIndex];
      if (this.activeMathFieldType === 'question' && event.targetElement) {
        q.text = event.targetElement.value;
        this.autoResize(event.targetElement);
      } else if (
        this.activeMathFieldType === 'option' &&
        this.activeMathOptionIndex !== null &&
        event.targetElement
      ) {
        this.setOptText(
          this.activeMathQuestionIndex,
          this.activeMathOptionIndex,
          event.targetElement.value
        );
      } else if (this.activeMathFieldType === 'answer' && event.targetElement) {
        q.answerText = event.targetElement.value;
        if (
          event.targetElement.tagName &&
          event.targetElement.tagName.toLowerCase() === 'textarea'
        ) {
          this.autoResize(event.targetElement);
        }
      }
    }
  }

  // ══════════════════════════════════════════════════════
  // Question Preview & In-Place Edit Methods
  // ══════════════════════════════════════════════════════
  isQuestionTextEditing(q: any, qi: number): boolean {
    if (q._isEditingText === undefined) {
      // Store initial state once so typing does not flip back to preview
      q._isEditingText = !q.text || !q.text.trim();
    }
    return !!q._isEditingText;
  }

  startEditingQuestionText(q: any, qi: number): void {
    q._prevText = q.text || '';
    q._isEditingText = true;
    q._expanded = true;
    setTimeout(() => {
      const el = document.getElementById(`q-textarea-${qi}`) as HTMLTextAreaElement;
      if (el) {
        el.focus();
        this.autoResize(el);
        this.setActiveTarget(el, `Question ${qi + 1}`, qi, 'question');
      }
    }, 50);
  }

  saveEditingQuestionText(q: any, qi: number): void {
    q._isEditingText = false;
    delete q._prevText;
  }

  cancelEditingQuestionText(q: any, qi: number): void {
    if (q._prevText !== undefined) {
      q.text = q._prevText;
      delete q._prevText;
    }
    q._isEditingText = false;
  }

  onQuestionTextareaKeydown(event: KeyboardEvent, q: any, qi: number): void {
    event.stopPropagation();
    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
      event.preventDefault();
      this.saveEditingQuestionText(q, qi);
    }
  }

  hasMathSyntax(text: string | null | undefined): boolean {
    if (!text) return false;
    const str = String(text);
    return (
      str.includes('$') ||
      str.includes('\\') ||
      str.includes('{') ||
      str.includes('^') ||
      str.includes('_')
    );
  }
}
