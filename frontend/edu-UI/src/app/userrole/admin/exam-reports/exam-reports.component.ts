import {
  Component,
  ViewChild,
  ElementRef,
  TemplateRef,
  ViewContainerRef,
  OnInit,
  OnDestroy,
  HostListener,
} from '@angular/core';
import { FormControl } from '@angular/forms';
import { Observable, of, Subscription, forkJoin } from 'rxjs';
import { startWith, map, catchError } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { ConfirmService } from 'src/app/shared/services/confirm.service';
import { API_BASE, resolveMediaUrl } from 'src/app/shared/api.config';
import { LoaderService } from 'src/app/shared/services/loader.service';
import { PageMetaService } from 'src/app/shared/services/page-meta.service';
import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialog } from '@angular/material/dialog';
import { TemplatePortal } from '@angular/cdk/portal';
import {
  DateRangePickerDialogComponent,
  DateRangeDialogResult,
} from 'src/app/shared/components/date-range-picker-dialog/date-range-picker-dialog.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { ActivatedRoute, Router } from '@angular/router';
import { GlobalInstituteContextService } from 'src/app/shared/services/global-institute-context.service';
import { AuthService } from 'src/app/home/service/auth.service';
import {
  getInstituteTerminology,
  InstituteTerminology,
} from 'src/app/shared/services/institute-terminology.service';

@Component({
  selector: 'app-exam-reports',
  templateUrl: './exam-reports.component.html',
  styleUrls: ['./exam-reports.component.scss'],
})
export class ExamReportsComponent implements OnInit, OnDestroy {
  @ViewChild('filtersBtn', { read: ElementRef }) filtersBtn!: ElementRef;
  @ViewChild('filtersPanel') filtersPanelTpl!: TemplateRef<any>;
  isSuperAdmin = false;
  private filtersOverlayRef: OverlayRef | null = null;
  private _subs: Subscription | null = null;
  resetFilters: any = {};
  testNameError = false;
  isUserReportRefreshing = false;
  private searchDebounceTimer: any = null;

  activeReportType: 'online' | 'paper' = 'online';
  allowOnlineTest = true;
  allowPaperTest = true;

  get showReportTypeToggle(): boolean {
    return this.allowOnlineTest && this.allowPaperTest;
  }

  // Paper Test state
  paperMasterExams: any[] = [];
  filteredPaperMastersList: any[] = [];
  paperSchedulesList: any[] = [];
  filteredPaperSchedulesList: any[] = [];
  paperSearchQuery = '';
  selectedPaperMaster: any = null;
  selectedPaperExamId = '';
  selectedPaperSchedule: any = null;
  selectedPaperQuestionTitle = '';
  paperSubjectName = '';
  paperScheduleDateDisplay = '';
  paperScheduleDisplayLabel = '';
  paperTotalMarks: number | null = null;
  paperTotalQuestions: number | null = null;
  loadingPaperSchedules = false;
  selectedPaperSubject = '';
  paperSubjectsList: string[] = [];
  private lastLoadedPaperSubjectInstId: string | null = null;

  onStudentSearchInput() {
    if (this.searchDebounceTimer) {
      clearTimeout(this.searchDebounceTimer);
    }
    this.searchDebounceTimer = setTimeout(() => {
      this.currentPage = 1;
      if (this.activeReportType === 'paper') {
        this.loadPaperUserReport(1);
      } else {
        this.loadUserReport(1, true);
      }
    }, 300);
  }

  refreshUserReportTable() {
    if (this.isUserReportRefreshing) return;
    this.isUserReportRefreshing = true;

    if (this.activeReportType === 'paper') {
      if (this.activeMainTabIndex === 0) {
        this.loadPaperAnalytics();
      } else {
        this.loadPaperUserReport(this.currentPage || 1);
      }
    } else {
      if (this.activeMainTabIndex === 0) {
        this.loadAnalytics();
      } else {
        this.loadUserReport(this.currentPage || 1);
      }
    }

    setTimeout(() => {
      this.isUserReportRefreshing = false;
    }, 600);
  }

  constructor(
    private http: HttpClient,
    private loading: LoaderService,
    private overlay: Overlay,
    private vcr: ViewContainerRef,
    private pageMeta: PageMetaService,
    private _snack: MatSnackBar,
    private confirm: ConfirmService,
    private globalContextService: GlobalInstituteContextService,
    private dialog: MatDialog,
    private auth: AuthService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    try {
      this.isSuperAdmin =
        !!this.auth.currentUserValue &&
        ['super_admin', 'superadmin', 'super-admin'].includes(
          (this.auth.currentUserValue.role || '').toLowerCase()
        );
    } catch (e) {
      this.isSuperAdmin = false;
    }
    this.auth.user$.subscribe((user: any) => {
      try {
        this.isSuperAdmin =
          !!user &&
          ['super_admin', 'superadmin', 'super-admin'].includes((user.role || '').toLowerCase());
      } catch (e) {
        this.isSuperAdmin = false;
      }
    });
  }



  reportsApplied = false;
  appliedFilters: any = null;
  categoryAnalytics: any[] = [];
  questionSummary: any[] = [];
  filteredQuestionSummary: any[] = [];
  wrongDistribution: any[] = [];
  loadingAnalytics = false;
  loadedAnalyticsCacheKey: string | null = null;
  loadedUserReportCacheKey: string | null = null;

  showAttemptBreakdown = false;

  toggleAttemptsBreakdown() {
    this.showAttemptBreakdown = !this.showAttemptBreakdown;
    if (this.showAttemptBreakdown) {
      this.closeSidebarAuto();
    }
  }

  closeSidebarAuto() {
    try {
      const sideNavBtn = document.querySelector('.collapse-toggle') as HTMLElement;
      const sideNavEl = document.querySelector('.app-side-nav') as HTMLElement;
      if (sideNavBtn && sideNavEl && !sideNavEl.classList.contains('collapsed')) {
        sideNavBtn.click();
      }
    } catch (e) {}
  }

  getCategoryDisplayedColumns(): string[] {
    if (this.activeReportType === 'paper') {
      return ['category', 'type', 'questions', 'users_attempted', 'total_attempts', 'mistakes', 'error_pct'];
    }
    if (this.showAttemptBreakdown) {
      return ['category', 'type', 'questions', 'users_attempted', 'first_attempt', 'second_attempt', 'total_attempts', 'mistakes', 'error_pct'];
    }
    return ['category', 'type', 'questions', 'users_attempted', 'total_attempts', 'mistakes', 'error_pct'];
  }

  getFilterCacheKey(): string {
    const inst = this.selectedInstituteId || this.userFilters.institute_id || '';
    const mode = this.selectionMode || 'schedule';
    let testKey = '';
    if (this.selectedExam?.isDateRange || mode === 'daterange') {
      const title = this.selectedExam?.title || this.selectedDateRangeTestTitle || this.selectedTestTitle || '';
      const start = this.selectedExam?.start_date || (this.dateRangeStart ? this.formatDateToYYYYMMDD(this.dateRangeStart) : '');
      const end = this.selectedExam?.end_date || (this.dateRangeEnd ? this.formatDateToYYYYMMDD(this.dateRangeEnd) : '');
      testKey = `range_${title}_${start}_${end}`;
    } else {
      const schedId = String(
        this.selectedExam?.schedule_id || this.selectedPaperSchedule?.schedule_id || this.selectedExam?.id || this.selectedExam?.scheduleId || this.selectedScheduleId || ''
      );
      const title = this.selectedExam?.title || this.selectedPaperSchedule?.title || this.selectedTestTitle || '';
      testKey = `sched_${schedId}_${title}`;
    }
    const country = this.userFilters.country_id || '';
    const city = this.userFilters.city_id || '';
    const campus = this.userFilters.campus_id || '';
    const depts = Array.isArray(this.userFilters.department_id) ? this.userFilters.department_id.join(',') : (this.userFilters.department_id || '');
    const teams = Array.isArray(this.userFilters.teams_id) ? this.userFilters.teams_id.join(',') : (this.userFilters.teams_id || '');
    const status = this.userFilters.active_status || '';
    return `${this.activeReportType}|${inst}|${testKey}|${country}|${city}|${campus}|${depts}|${teams}|${status}`;
  }

  // wrong answer modal state
  showWrongAnswerSummary = false;
  wrongAnswerSummaryLoading = false;
  selectedQuestionForWrongSummary: any = null;
  selectedWrongAnswers: Array<{ id: string; answer: string; count?: number; pct?: string } | any> =
    [];
  selectedWrongCombinations: any[] = [];
  aiInsights: { diagnostic_summary?: string; recommendations?: string } | null = null;
  aiClusters: any[] = [];
  descriptiveAnalysisData: any = null;
  expandedDescriptiveCategories: { [key: string]: boolean } = { 'relevant_but_incorrect': true, 'completely_irrelevant_and_incorrect': false };
  expandedDescriptiveClusters: { [key: string]: boolean } = {};
  expandedDescriptiveStudents: { [key: string]: boolean } = {};
  // resources modal state
  showResourcePanel = false;
  selectedResources: Array<{
    resource_id?: string;
    full_name?: string;
    email?: string;
    url?: string;
  }> = [];
  selectedResourceContext: any = null; // { question, wrongAnswer }
  // inline wrong answer details expansion state
  expandedWrongAnswer: any = null;
  expandedResources: any[] = [];
  wrongAnswerResourcesLoading = false;
  // user report state
  userReportData: any[] = [];
  userReportTotal = 0;
  userSortColumn: string = '';
  userSortDirection: 'asc' | 'desc' = 'asc';

  toggleUserReportSort(column: string) {
    if (this.userSortColumn === column) {
      this.userSortDirection = this.userSortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.userSortColumn = column;
      this.userSortDirection = 'asc';
    }
    this.currentPage = 1;
    if (this.activeReportType === 'paper') {
      this.loadPaperUserReport(1);
    } else {
      this.loadUserReport(1, true);
    }
  }

  // user review panel state & controls
  showUserReviewPanel = false;
  isStandaloneAnswerSheet = false;
  userReviewAttempts: any[] = [];
  userReviewLoading = false;
  selectedUserName: string | null = null;
  selectedUserScore: string | number | null = null;
  selectedUserResult: string | null = null;
  private currentReviewParams: any = null;
  private currentReviewRow: any = null;
  totalQuestions: number | null = null;
  totalMarks: string | number | null = null;
  pageSize = 25;
  currentPage = 1;
  questionPageSize = 20;
  questionCurrentPage = 1;
  searchQuery = '';
  commentEdit = false;
  updatedBy = '';

  // Answer sheet search & jump controls
  answerSheetSearchQuery = '';
  searchNotFound = false;
  searchNotFoundMessage = '';
  selectedJumpQuestion = '';

  matchesAnswerSheetSearch(q: any, qi: number, query: string): boolean {
    if (!query) return true;
    const qClean = query.trim().toLowerCase();
    if (!qClean) return true;

    // 1. Question Number / sno / qno matching (e.g. "5", "Q5", "q5", "#5", "Question 5")
    const qNo = q.sno || q.qno || (qi + 1);
    const qNoStr = String(qNo).trim().toLowerCase();
    if (
      qNoStr === qClean ||
      `q${qNoStr}` === qClean ||
      `#${qNoStr}` === qClean ||
      `q.${qNoStr}` === qClean ||
      `question ${qNoStr}` === qClean ||
      `question #${qNoStr}` === qClean
    ) {
      return true;
    }
    const numOnlyMatch = qClean.match(/^q?#?\s*(\d+)$/);
    if (numOnlyMatch && numOnlyMatch[1] === qNoStr) {
      return true;
    }

    // 2. Question Text / Title / Description
    const qText = String(q.question_text || q.text || q.title || q.question || '').toLowerCase();
    if (qText.includes(qClean)) {
      return true;
    }

    // 3. Question Type (e.g. "descriptive", "choose", "multi", "fill")
    const qType = String(q.question_type || q.type || '').toLowerCase();
    if (qType.includes(qClean) || (qClean.includes('desc') && qType.includes('desc'))) {
      return true;
    }

    // 4. Options Text
    if (Array.isArray(q.options)) {
      const hasMatchingOption = q.options.some((opt: any) => {
        const optText = String(typeof opt === 'string' ? opt : (opt?.option_text || opt?.text || opt?.title || '')).toLowerCase();
        return optText.includes(qClean);
      });
      if (hasMatchingOption) return true;
    }

    // 5. Student Selected Answer(s)
    if (q.selected_option) {
      const selStr = (Array.isArray(q.selected_option) ? q.selected_option.join(' ') : String(q.selected_option)).toLowerCase();
      if (selStr.includes(qClean)) return true;
    }

    // 6. Correct Option / Model Answer
    const correctStr = String(
      q.correct_option ||
      q.correct_answer ||
      (q.options && q.options[0] && (q.options[0].option_text || q.options[0])) ||
      ''
    ).toLowerCase();
    if (correctStr.includes(qClean)) return true;

    // 7. AI Feedback
    const feedbackStr = String(q.feedback || '').toLowerCase();
    if (feedbackStr.includes(qClean)) return true;

    return false;
  }

  getFilteredQuestions(att: any): any[] {
    const questions = att?.review || att?.questions || [];
    const query = (this.answerSheetSearchQuery || '').trim();
    if (!query) {
      return questions;
    }
    return questions.filter((q: any, qi: number) => this.matchesAnswerSheetSearch(q, qi, query));
  }

  hasAnyAnswerSheetMatches(): boolean {
    if (!this.answerSheetSearchQuery?.trim()) return true;
    if (!this.userReviewAttempts || !this.userReviewAttempts.length) return false;
    return this.userReviewAttempts.some((att) => this.getFilteredQuestions(att).length > 0);
  }

  onAnswerSheetSearchInput(): void {
    this.searchNotFound = false;
    this.searchNotFoundMessage = '';
  }

  onAnswerSheetSearch(): void {
    this.searchNotFound = false;
    this.searchNotFoundMessage = '';
    const query = (this.answerSheetSearchQuery || '').trim();
    if (!query) return;

    // If matching questions exist, scroll to the first matching question
    if (this.userReviewAttempts && this.userReviewAttempts.length) {
      for (let attIdx = 0; attIdx < this.userReviewAttempts.length; attIdx++) {
        const att = this.userReviewAttempts[attIdx];
        const filtered = this.getFilteredQuestions(att);
        if (filtered.length > 0) {
          const firstMatch = filtered[0];
          const foundQNo = firstMatch.sno || firstMatch.qno || 1;
          this.scrollToQuestion(attIdx, foundQNo);
          return;
        }
      }
    }

    if (!this.hasAnyAnswerSheetMatches()) {
      this.searchNotFound = true;
      this.searchNotFoundMessage = `No questions found matching "${query}"`;
      setTimeout(() => {
        this.searchNotFound = false;
        this.searchNotFoundMessage = '';
      }, 4000);
    }
  }

  clearAnswerSheetSearch(): void {
    this.answerSheetSearchQuery = '';
    this.searchNotFound = false;
    this.searchNotFoundMessage = '';
  }

  jumpQuestionsCache: Array<{ displayLabel: string; value: string; attIdx: number; qNo: number | string; qi: number }> = [];
  private lastAttemptsRef: any = null;

  getAllQuestionsForJump(): Array<{ displayLabel: string; value: string; attIdx: number; qNo: number | string; qi: number }> {
    if (!this.userReviewAttempts || !this.userReviewAttempts.length) {
      this.jumpQuestionsCache = [];
      this.lastAttemptsRef = null;
      return [];
    }
    if (this.lastAttemptsRef === this.userReviewAttempts && this.jumpQuestionsCache.length > 0) {
      return this.jumpQuestionsCache;
    }
    const list: Array<{ displayLabel: string; value: string; attIdx: number; qNo: number | string; qi: number }> = [];
    this.userReviewAttempts.forEach((att, attIdx) => {
      const questions = att.review || att.questions || [];
      const attemptPrefix =
        this.userReviewAttempts.length > 1
          ? `Attempt ${att.attempt_number || attIdx + 1} - `
          : '';
      questions.forEach((q: any, qi: number) => {
        const qNo = q.sno || q.qno || qi + 1;
        list.push({
          displayLabel: `${attemptPrefix}Q${qNo}`,
          value: `${attIdx}_${qNo}`,
          attIdx,
          qNo,
          qi,
        });
      });
    });
    this.lastAttemptsRef = this.userReviewAttempts;
    this.jumpQuestionsCache = list;
    return list;
  }

  trackByJumpValue(index: number, item: any): string {
    return item ? item.value : index.toString();
  }

  onJumpToQuestionChange(targetValue: string): void {
    if (!targetValue) return;
    this.selectedJumpQuestion = targetValue;
    const parts = targetValue.split('_');
    if (parts.length === 2) {
      const attIdx = parseInt(parts[0], 10);
      const qNo = parts[1];
      if (this.answerSheetSearchQuery) {
        const att = this.userReviewAttempts[attIdx];
        const filtered = this.getFilteredQuestions(att);
        const isVisible = filtered.some((q: any, qi: number) => String(q.sno || q.qno || qi + 1) === String(qNo));
        if (!isVisible) {
          this.answerSheetSearchQuery = '';
        }
      }
      setTimeout(() => {
        this.scrollToQuestion(attIdx, qNo);
      }, 50);
    }
  }

  scrollToQuestion(attIdx: number, qNo: number | string): void {
    const elementId = `q-card-${attIdx}-${qNo}`;
    const el = document.getElementById(elementId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      el.classList.remove('highlighted-question');
      void el.offsetWidth;
      el.classList.add('highlighted-question');
      setTimeout(() => {
        el.classList.remove('highlighted-question');
      }, 2500);
    }
  }

  openAnswerSheetInNewTab(row?: any): void {
    const targetRow = row || this.currentReviewRow;
    if (this.activeReportType === 'paper') {
      this.openPaperStudentEvaluation(targetRow);
      return;
    }
    const userId =
      targetRow?.user_id ||
      targetRow?.student_id ||
      targetRow?.id ||
      targetRow?.userId ||
      this.currentReviewParams?.user_id ||
      '';
    const scheduleId = String(
      targetRow?.schedule_id ||
      targetRow?.scheduleId ||
      targetRow?.scheduler_id ||
      this.currentReviewParams?.scheduler_id ||
      this.currentReviewParams?.schedule_id ||
      this.selectedExam?.schedule_id ||
      this.selectedExam?.id ||
      this.selectedExam?.scheduleId ||
      ''
    );
    const userName =
      targetRow?.student_name ||
      targetRow?.name ||
      targetRow?.user_name ||
      targetRow?.full_name ||
      this.selectedUserName ||
      '';

    if (!userId) return;

    const resVal = String(targetRow?.result || targetRow?.status || '').trim().toLowerCase();
    if (resVal === 'no attempt' || resVal === 'no_attempt' || resVal === 'unattempted') {
      this._snack.open('This student has not attempted the test yet.', 'Close', { duration: 4000 });
      return;
    }

    const baseUrl = window.location.origin + window.location.pathname;
    const newUrl = `${baseUrl}?open_sheet=true&user_id=${encodeURIComponent(String(userId))}&scheduler_id=${encodeURIComponent(String(scheduleId))}&user_name=${encodeURIComponent(userName)}`;
    window.open(newUrl, '_blank');
  }

  // placeholders for template bindings
  examCtrl = new FormControl('');
  instituteCtrl = new FormControl<any>('');
  filteredInstitutes$: Observable<any[]> = of([]);
  filteredTests$: Observable<any[]> = of([]);

  allTests: any[] = [];
  selectedExam: any = null;
  activeMainTabIndex = 0;
  innerAnalyticsTabIndex = 0;
  userFilterOpen = false;
  isGlobalInstituteActive = false;
  get showLocationAndIndustryFilters(): boolean {
    return this.isSuperAdmin && !this.isGlobalInstituteActive;
  }
  hasAppliedFilters: boolean = false;

  get appliedFilterChips(): Array<{ key: string; label: string; removable: boolean }> {
    if (!this.hasAppliedFilters) return [];
    const chips: Array<{ key: string; label: string; removable: boolean }> = [];

    if (this.selectedInstituteName && this.isSuperAdmin && !this.isGlobalInstituteActive) {
      chips.push({ key: 'institute', label: `Institute: ${this.selectedInstituteName}`, removable: true });
    }
    if (this.userFilters.country_id || (this.selectedCountries && this.selectedCountries.length)) {
      const countryVal = this.selectedCountries?.length ? this.selectedCountries.join(', ') : this.userFilters.country_id;
      chips.push({ key: 'country', label: `Country: ${countryVal}`, removable: true });
    }
    if (this.selectedCities && this.selectedCities.length) {
      chips.push({ key: 'city', label: `City: ${this.selectedCities.join(', ')}`, removable: true });
    }
    if (this.userFilters.industry) {
      chips.push({ key: 'industry', label: `Industry: ${this.userFilters.industry}`, removable: true });
    }
    if (this.userFilters.sector) {
      chips.push({ key: 'sector', label: `Sector: ${this.userFilters.sector}`, removable: true });
    }
    if (this.displayTestName) {
      chips.push({ key: 'test', label: `Test: ${this.displayTestName}`, removable: true });
    }
    if (this.userFilters.campus_id) {
      chips.push({ key: 'campus', label: `Campus: ${this.userFilters.campus_id}`, removable: true });
    }
    (this.userFilters.department_id || []).forEach((dept: string) => {
      chips.push({
        key: `department:${dept}`,
        label: `${this.terminology.deptLabel}: ${this.getDepartmentDisplayName(dept)}`,
        removable: true,
      });
    });
    (this.userFilters.teams_id || []).forEach((team: string) => {
      chips.push({
        key: `team:${team}`,
        label: `${this.terminology.teamLabel}: ${this.getTeamDisplayName(team)}`,
        removable: true,
      });
    });
    if (this.userFilters.active_status) {
      chips.push({ key: 'active_status', label: `Status: ${this.userFilters.active_status}`, removable: true });
    }
    if (this.userFilters.created_by_me) {
      chips.push({ key: 'created_by_me', label: 'Created by me', removable: true });
    }
    return chips;
  }

  removeAppliedFilter(key: string) {
    if (!key) return;
    if (key === 'institute' && this.isSuperAdmin) {
      this.selectedInstituteId = null;
      this.userFilters.institute_id = '';
      this.selectedInstitutes = [];
      try {
        this.instituteCtrl.setValue(null);
      } catch (e) {}
    } else if (key === 'country') {
      this.selectedCountries = [];
      this.cities = [];
      this.selectedCities = [];
      this.userFilters.country_id = '';
      this.userFilters.city_id = '';
    } else if (key === 'city') {
      this.selectedCities = [];
      this.userFilters.city_id = '';
    } else if (key === 'industry') {
      this.userFilters.industry = '';
      this.userFilters.sector = '';
    } else if (key === 'sector') {
      this.userFilters.sector = '';
    } else if (key === 'test') {
      this.selectedExam = null;
      this.selectedTestTitle = '';
      this.selectedDateRangeTestTitle = '';
      this.userFilters.schedule_id = '';
    } else if (key === 'campus') {
      this.userFilters.campus_id = '';
    } else if (key.startsWith('department:')) {
      const id = key.substring('department:'.length);
      this.userFilters.department_id = (this.userFilters.department_id || []).filter((d: string) => d !== id);
    } else if (key.startsWith('team:')) {
      const id = key.substring('team:'.length);
      this.userFilters.teams_id = (this.userFilters.teams_id || []).filter((t: string) => t !== id);
    } else if (key === 'active_status') {
      this.userFilters.active_status = '';
    } else if (key === 'created_by_me') {
      this.userFilters.created_by_me = false;
    }

    if (this.appliedFilterChips.length === 0) {
      this.hasAppliedFilters = false;
    }

    if (this.activeReportType === 'paper') {
      if (this.activeMainTabIndex === 0) {
        this.loadPaperAnalytics();
      } else {
        this.loadPaperUserReport(1);
      }
    } else {
      if (this.activeMainTabIndex === 0) {
        this.loadAnalytics();
      } else {
        this.loadUserReport(1);
      }
    }
  }

  userFilters: any = {
    country_id: '',
    city_id: '',
    industry: '',
    sector: '',
    institute_id: '',
    campus_id: '',
    department_id: [] as string[],
    teams_id: [] as string[],
    schedule_id: '',
    active_status: '',
    created_after: null as Date | string | null,
    created_before: null as Date | string | null,
    created_by_me: false,
    joined_after: null as Date | string | null,
    joined_before: null as Date | string | null,
  };
  selectedCountries: string[] = [];
  selectedCities: string[] = [];
  citySearch = '';
  searchQueries: any = {
    country: '',
    city: '',
    industry: '',
    sector: '',
    institute: '',
    campus: '',
    department: '',
    team: '',
    schedule: '',
    active_status: '',
  };
  countries: any[] = [];
  cities: any[] = [];
  campusList: any[] = [];
  departmentList: any[] = [];
  departmentRawList: Array<{ id: string; name: string }> = [];
  teamList: any[] = [];
  industryList: string[] = ['School', 'College', 'BPO', 'Bank', 'IT'];
  private sectorMap: Record<string, string[]> = {
    School: ['School'],
    College: ['Engineering', 'Arts'],
    BPO: ['Healthcare', 'Finance'],
    Bank: ['Bank'],
    IT: ['IT'],
  };
  activeStatusList: Array<{ value: string; label: string }> = [
    { value: '', label: 'All' },
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
  ];
  institutes: Array<{
    id: string;
    name: string;
    industry_type?: string;
    industry_sector?: string;
  }> = [];
  selectedInstituteId: string | null = null;
  selectedInstitutes: string[] = [];

  get terminology(): InstituteTerminology {
    let industry = this.userFilters?.industry || '';
    const instId = this.selectedInstituteId || this.userFilters?.institute_id || '';
    if (!industry && instId) {
      const matched = (this.institutes || []).find(
        (i: any) => String(i.id) === String(instId)
      );
      if (matched?.industry_type) {
        industry = matched.industry_type;
      }
    }
    if (!industry && !this.isSuperAdmin && this.institutes && this.institutes.length === 1) {
      industry = (this.institutes[0] as any)?.industry_type || '';
    }
    if (!industry) {
      const ctxInst: any = this.globalContextService?.activeInstitute;
      if (ctxInst?.industry_type || ctxInst?.industry) {
        industry = ctxInst.industry_type || ctxInst.industry;
      }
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

  instituteFilterSearch = '';
  departmentFilterSearch = '';
  teamFilterSearch = '';
  institutesLoading = false;
  countriesLoading = false;
  citiesLoading = false;
  departmentsLoading = false;
  teamsLoading = false;
  campusLoading = false;
  scheduledTestsLoading = false;
  scheduledTestsMessage = '';
  private scheduledTestsRequestId = 0;

  // --- 3-Step Test Selection & Date Range Selection State ---
  selectionMode: 'schedule' | 'daterange' = 'schedule';
  allSchedules: any[] = [];
  uniqueTestNames: string[] = [];
  selectedTestTitle: string = '';
  selectedScheduleDate: Date | null = null;
  highlightedDatesSet: Set<string> = new Set<string>();
  availableSchedulesOnDate: any[] = [];
  selectedScheduleId: string = '';
  selectedDateRangeTestTitle: string = '';
  dateRangeStart: Date | null = null;
  dateRangeEnd: Date | null = null;

  stopFilterSearchEvent(event: Event) {
    event.stopPropagation();
  }

    get displayTestName(): string {
    if (this.activeReportType === 'paper') {
      return this.selectedPaperQuestionTitle || '';
    }
    if (this.selectedExam) {
      return this.getTestTitle(this.selectedExam);
    }
    if (this.selectedTestTitle) {
      return this.selectedTestTitle;
    }
    if (this.selectedDateRangeTestTitle) {
      return this.selectedDateRangeTestTitle;
    }
    if (this.userFilters.schedule_id) {
      const found = (this.allTests || []).find(
        (t) =>
          String(t.schedule_id || t.id || t.scheduleId || t.exam_id) === String(this.userFilters.schedule_id) ||
          this.getTestTitle(t).toLowerCase() === String(this.userFilters.schedule_id).toLowerCase()
      ) || (this.allSchedules || []).find(
        (s) => String(s.schedule_id || s.id || s.scheduleId || s.exam_id) === String(this.userFilters.schedule_id)
      );
      if (found) {
        return this.getTestTitle(found);
      }
    }
    return '';
  }

  formatPercentage(val: any): string {
    if (val === null || val === undefined || val === '') {
      return '0%';
    }
    const str = String(val).trim();
    if (str.endsWith('%')) {
      return str;
    }
    return `${str}%`;
  }

  formatResult(val: any): string {
    if (!val) return '-';
    const str = String(val).trim().toLowerCase();
    if (str === 'failed' || str === 'fail') return 'FAIL';
    if (str === 'passed' || str === 'pass') return 'PASS';
    if (str.includes('pending')) return 'PENDING';
    return String(val).toUpperCase();
  }

  formatCategoryType(typeVal: any): string {
    if (!typeVal) return '-';
    const raw = String(typeVal).trim();
    if (!raw) return '-';
    const key = raw.toLowerCase().replace(/[\s-]+/g, '_');
    const typeMap: { [key: string]: string } = {
      single_choice: 'Single Choice',
      singlechoice: 'Single Choice',
      single: 'Single Choice',
      choose: 'Single Choice',
      multiple_choice: 'Multiple Choice',
      multiplechoice: 'Multiple Choice',
      multi: 'Multiple Choice',
      mcq: 'Multiple Choice',
      descriptive: 'Descriptive',
      subjective: 'Descriptive',
      fill_in_blanks: 'Fill in the Blanks',
      fill_in_the_blanks: 'Fill in the Blanks',
      fill_in_blank: 'Fill in the Blanks',
      coding: 'Coding',
      objective: 'Objective',
    };
    if (typeMap[key]) return typeMap[key];
    return raw
      .split('_')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');
  }

  get selectedInstituteName(): string {
    if (!this.selectedInstituteId) return '';
    const found = this.institutes.find((i) => String(i.id) === String(this.selectedInstituteId));
    if (found) return found.name;
    if (this.isGlobalInstituteActive)
      return this.globalContextService.activeInstitute?.institute_name || '';
    return '';
  }

  get filteredInstitutesForFilter() {
    const q = (this.instituteFilterSearch || '').toLowerCase().trim();
    let list = this.institutes || [];

    if (this.userFilters.industry) {
      const targetInd = this.userFilters.industry.toLowerCase().trim();
      list = list.filter((i: any) => {
        const ind = (i.industry_type || '').toLowerCase().trim();
        return !ind || ind === targetInd || ind.includes(targetInd) || targetInd.includes(ind);
      });
    }

    if (this.userFilters.sector) {
      const targetSec = this.userFilters.sector.toLowerCase().trim();
      list = list.filter((i: any) => {
        const sec = (i.industry_sector || '').toLowerCase().trim();
        return !sec || sec === targetSec || sec.includes(targetSec) || targetSec.includes(sec);
      });
    }

    if (q) {
      list = list.filter(
        (i: any) =>
          (i.name || '').toLowerCase().includes(q) ||
          (!!i.id && this.selectedInstitutes.includes(i.id))
      );
    }
    return [...list].sort((a, b) => {
      const aSel = !!a.id && this.selectedInstitutes.includes(a.id);
      const bSel = !!b.id && this.selectedInstitutes.includes(b.id);
      if (aSel && !bSel) return -1;
      if (!aSel && bSel) return 1;
      return (a.name || '').localeCompare(b.name || '');
    });
  }

  isAllInstitutesSelected(): boolean {
    const ids: string[] = (this.filteredInstitutesForFilter || [])
      .map((i) => i.id || '')
      .filter((id): id is string => !!id);
    return ids.length > 0 && ids.every((id) => (this.selectedInstitutes || []).includes(id));
  }

  toggleSelectAllInstitutes() {
    const ids: string[] = (this.filteredInstitutesForFilter || [])
      .map((i) => i.id || '')
      .filter((id): id is string => !!id);
    if (this.isAllInstitutesSelected()) {
      this.selectedInstitutes = [];
    } else {
      this.selectedInstitutes = [...ids];
    }
    this.onInstituteSelectionChange();
  }

  onInstituteSelectionChange() {
    const iid =
      typeof this.userFilters.institute_id === 'string'
        ? this.userFilters.institute_id
        : this.selectedInstitutes[0] || '';
    this.selectedInstituteId = iid || null;
    this.selectedInstitutes = iid ? [iid] : [];
    this.userFilters.institute_id = iid;
    this.onInstituteChange(iid);
  }

  get filteredDepartmentsForFilter(): string[] {
    const q = (this.departmentFilterSearch || '').toLowerCase().trim();
    let list = this.departmentList || [];
    const selected = Array.isArray(this.userFilters.department_id)
      ? this.userFilters.department_id
      : [];
    if (q) {
      list = list.filter((d) => d.toLowerCase().includes(q) || selected.includes(d));
    }
    return [...list].sort((a, b) => {
      const aSel = selected.includes(a);
      const bSel = selected.includes(b);
      if (aSel && !bSel) return -1;
      if (!aSel && bSel) return 1;
      return a.localeCompare(b);
    });
  }

  isAllDepartmentsSelected(): boolean {
    const list = this.filteredDepartmentsForFilter || [];
    const selected = Array.isArray(this.userFilters.department_id)
      ? this.userFilters.department_id
      : [];
    return list.length > 0 && list.every((d: any) => {
      const val = (typeof d === 'object' && d !== null) ? (d as any).id || (d as any).name : d;
      return selected.includes(val);
    });
  }

  toggleSelectAllDepartments() {
    const list = this.filteredDepartmentsForFilter || [];
    if (this.isAllDepartmentsSelected()) {
      this.userFilters.department_id = [];
    } else {
      this.userFilters.department_id = list.map((d: any) => ((typeof d === 'object' && d !== null) ? (d as any).id || (d as any).name : d));
    }
    this.onFilterSelectionChange();
  }

  get filteredTeamsForFilter(): any[] {
    const q = (this.teamFilterSearch || '').toLowerCase().trim();
    let list = this.teamList || [];
    const selected = Array.isArray(this.userFilters.teams_id) ? this.userFilters.teams_id : [];

    const deptsArr: string[] = (Array.isArray(this.userFilters.department_id)
      ? this.userFilters.department_id
      : [this.userFilters.department_id]
    )
      .filter(Boolean)
      .map((v: any) => String(v));

    if (deptsArr.length > 0) {
      const selectedDeptObjs = (this.departmentList || []).filter(
        (d: any) =>
          deptsArr.includes(String(typeof d === 'object' ? d.id || d.name : d)) ||
          deptsArr.includes(typeof d === 'object' ? d.name : d)
      );
      const deptNames = selectedDeptObjs.map((d: any) =>
        (typeof d === 'object' ? d.name || '' : d).toLowerCase().trim()
      );
      deptsArr.forEach((val) => {
        if (typeof val === 'string' && val.trim()) deptNames.push(val.toLowerCase().trim());
      });

      list = list.filter((t: any) => {
        const teamVal = typeof t === 'object' ? t.id || t.name : t;
        if (selected.includes(teamVal)) return true;

        const teamDeptId = typeof t === 'object' && t.department_id ? String(t.department_id) : '';
        const teamDeptName =
          typeof t === 'object' && t.department_name
            ? (t.department_name || '').toLowerCase().trim()
            : '';

        if (teamDeptId && deptsArr.includes(teamDeptId)) return true;
        if (teamDeptName && deptNames.includes(teamDeptName)) return true;

        return false;
      });
    }

    if (q) {
      list = list.filter((t: any) => {
        const name = typeof t === 'object' ? t.name : t;
        const val = typeof t === 'object' ? t.id || t.name : t;
        return (name || '').toLowerCase().includes(q) || selected.includes(val);
      });
    }

    return [...list].sort((a: any, b: any) => {
      const aVal = typeof a === 'object' ? a.id || a.name : a;
      const bVal = typeof b === 'object' ? b.id || b.name : b;
      const aName = typeof a === 'object' ? a.name : a;
      const bName = typeof b === 'object' ? b.name : b;
      const aSel = selected.includes(aVal);
      const bSel = selected.includes(bVal);
      if (aSel && !bSel) return -1;
      if (!aSel && bSel) return 1;
      return (aName || '').localeCompare(bName || '');
    });
  }

  isAllTeamsSelected(): boolean {
    const list = this.filteredTeamsForFilter || [];
    const selected = Array.isArray(this.userFilters.teams_id) ? this.userFilters.teams_id : [];
    return list.length > 0 && list.every((t) => {
      const val = typeof t === 'object' ? t.id || t.name : t;
      return selected.includes(val);
    });
  }

  toggleSelectAllTeams() {
    const list = this.filteredTeamsForFilter || [];
    if (this.isAllTeamsSelected()) {
      this.userFilters.teams_id = [];
    } else {
      this.userFilters.teams_id = list.map((t) => (typeof t === 'object' ? t.id || t.name : t));
    }
    this.onFilterSelectionChange();
  }

  getTeamDisplayName(teamVal: any): string {
    if (!teamVal) return '';
    const valStr = String(typeof teamVal === 'object' ? teamVal.id || teamVal.name : teamVal);
    const found = (this.teamList || []).find((t: any) => {
      const tId = String(typeof t === 'object' ? t.id || t.name : t);
      const tName = String(typeof t === 'object' ? t.name || t.id : t);
      return tId === valStr || tName === valStr;
    });
    if (found && typeof found === 'object') {
      return found.name || found.id || valStr;
    }
    return valStr;
  }

  getSelectedTeamsDisplay(): string {
    if (!Array.isArray(this.userFilters.teams_id) || !this.userFilters.teams_id.length) return '';
    return this.userFilters.teams_id.map((t: any) => this.getTeamDisplayName(t)).join(', ');
  }

  getDepartmentDisplayName(deptVal: any): string {
    if (!deptVal) return '';
    const valStr = String(typeof deptVal === 'object' ? deptVal.id || deptVal.name : deptVal);
    const found = (this.departmentList || []).find((d: any) => {
      const dId = String(typeof d === 'object' ? d.id || d.name : d);
      const dName = String(typeof d === 'object' ? d.name || d.id : d);
      return dId === valStr || dName === valStr;
    });
    if (found && typeof found === 'object') {
      return found.name || found.id || valStr;
    }
    return valStr;
  }

  getSelectedDepartmentsDisplay(): string {
    if (!Array.isArray(this.userFilters.department_id) || !this.userFilters.department_id.length) return '';
    return this.userFilters.department_id.map((d: any) => this.getDepartmentDisplayName(d)).join(', ');
  }

  get filteredCountriesList(): any[] {
    const q = (this.searchQueries.country || '').toLowerCase().trim();
    let list = this.countries || [];
    if (q) {
      list = list.filter(
        (c) =>
          (c.name || '').toLowerCase().includes(q) ||
          (this.selectedCountries || []).includes(c.code)
      );
    }
    return [...list].sort((a, b) => {
      const aSel = (this.selectedCountries || []).includes(a.code);
      const bSel = (this.selectedCountries || []).includes(b.code);
      if (aSel && !bSel) return -1;
      if (!aSel && bSel) return 1;
      return (a.name || '').localeCompare(b.name || '');
    });
  }

  isAllCountriesSelected(): boolean {
    const items = this.filteredCountriesList || [];
    return items.length > 0 && items.every((c) => (this.selectedCountries || []).includes(c.code));
  }

  toggleSelectAllCountries(): void {
    const items = this.filteredCountriesList || [];
    if (this.isAllCountriesSelected()) {
      this.selectedCountries = [];
    } else {
      this.selectedCountries = items.map((c) => c.code);
    }
    this.onCountryChange();
  }

  get filteredCitiesList(): any[] {
    const q = (this.searchQueries.city || '').toLowerCase().trim();
    if (!q) return this.cities;
    return (this.cities || []).filter((c) => (c.name || '').toLowerCase().includes(q));
  }

  get filteredIndustryList(): string[] {
    const q = (this.searchQueries.industry || '').toLowerCase().trim();
    if (!q) return this.industryList;
    return (this.industryList || []).filter((i) => i.toLowerCase().includes(q));
  }

  get filteredSectorList(): string[] {
    if (!this.userFilters.industry) return [];
    const sectors = this.sectorMap[this.userFilters.industry] || [];
    const q = (this.searchQueries.sector || '').toLowerCase().trim();
    if (!q) return sectors;
    return sectors.filter((s) => s.toLowerCase().includes(q));
  }

  onIndustryChange(): void {
    const validSectors = this.userFilters.industry
      ? this.sectorMap[this.userFilters.industry] || []
      : [];
    if (!validSectors.includes(this.userFilters.sector)) {
      this.userFilters.sector = '';
    }
    this.loadInstitutes();
    this.onFilterSelectionChange();
  }

  onSectorChange(): void {
    this.loadInstitutes();
    this.onFilterSelectionChange();
  }

  onCampusChange(): void {
    if (!this.userFilters.institute_id && !this.userFilters.campus_id) {
      this.userFilters.department_id = [];
      this.userFilters.teams_id = [];
    }
    this.onFilterSelectionChange();
  }

  get filteredInstitutesList(): Array<{
    id: string;
    name: string;
    industry_type?: string;
    industry_sector?: string;
  }> {
    const q = (this.searchQueries.institute || '').toLowerCase().trim();
    let list = this.institutes || [];

    if (this.userFilters.industry) {
      const targetInd = this.userFilters.industry.toLowerCase().trim();
      list = list.filter((i: any) => {
        const ind = (i.industry_type || '').toLowerCase().trim();
        return !ind || ind === targetInd || ind.includes(targetInd) || targetInd.includes(ind);
      });
    }

    if (this.userFilters.sector) {
      const targetSec = this.userFilters.sector.toLowerCase().trim();
      list = list.filter((i: any) => {
        const sec = (i.industry_sector || '').toLowerCase().trim();
        return !sec || sec === targetSec || sec.includes(targetSec) || targetSec.includes(sec);
      });
    }

    if (!q) return list;
    return list.filter((i: any) => (i.name || '').toLowerCase().includes(q));
  }

  displayInstituteName = (value: string | null): string => {
    if (!value) return '';
    const found = this.institutes.find((i) => String(i.id) === String(value));
    return found ? found.name : String(value);
  };

  onInstituteAutocompleteSelected(id: string) {
    this.userFilters.institute_id = id || '';
    this.selectedInstituteId = id || this.selectedInstituteId;
    this.onInstituteChange(id || '');
  }

  get filteredCampusList(): string[] {
    const q = (this.searchQueries.campus || '').toLowerCase().trim();
    if (!q) return this.campusList;
    return (this.campusList || []).filter((c) => c.toLowerCase().includes(q));
  }

  get filteredDepartmentList(): string[] {
    const q = (this.searchQueries.department || '').toLowerCase().trim();
    if (!q) return this.departmentList;
    return (this.departmentList || []).filter((d) => d.toLowerCase().includes(q));
  }

  get filteredTeamList(): string[] {
    const q = (this.searchQueries.team || '').toLowerCase().trim();
    if (!q) return this.teamList;
    return (this.teamList || []).filter((t) => t.toLowerCase().includes(q));
  }

  getTestTitle = (exam: any): string => {
    if (!exam) return '';
    if (typeof exam === 'string') {
      return exam.replace(/^\d{2}\/\d{2}\/\d{4}\s+\d{2}:\d{2}\s*-\s*/, '').trim();
    }
    const rawTitle =
      exam.exam?.title || exam.exam_title || exam.test_name || exam.title || exam.name || '';
    return String(rawTitle)
      .replace(/^\d{2}\/\d{2}\/\d{4}\s+\d{2}:\d{2}\s*-\s*/, '')
      .trim();
  };

  get filteredScheduleList(): any[] {
    const q = (typeof this.searchQueries.schedule === 'string' ? this.searchQueries.schedule : '')
      .toLowerCase()
      .trim();
    let list = this.allTests || [];

    // Filter by campus if selected
    if (this.userFilters.campus_id) {
      const selectedCampus = String(this.userFilters.campus_id).toLowerCase().trim();
      list = list.filter((t) => {
        const itemCampus = String(t.campus_id || t.campus || t.campus_name || '')
          .toLowerCase()
          .trim();
        return !itemCampus || itemCampus.includes(selectedCampus);
      });
    }

    // Filter by department if specific departments selected (skip filtering if Select All is active)
    if (
      Array.isArray(this.userFilters.department_id) &&
      this.userFilters.department_id.length &&
      !this.isAllDepartmentsSelected()
    ) {
      const selectedDepts: string[] = this.userFilters.department_id.map((d: any) =>
        String(d).toLowerCase().trim()
      );
      list = list.filter((t) => {
        const itemDeptId = String(t.department_id || '').toLowerCase().trim();
        const itemDeptName = String(
          t.department_name || t.department || t.departments || ''
        )
          .toLowerCase()
          .trim();
        if (!itemDeptId && !itemDeptName) return true;
        return selectedDepts.some(
          (sd: string) =>
            (itemDeptId && itemDeptId.includes(sd)) ||
            (itemDeptName && itemDeptName.includes(sd)) ||
            (sd && itemDeptName && sd.includes(itemDeptName))
        );
      });
    }

    // Filter by team if specific teams selected (skip filtering if Select All is active)
    if (
      Array.isArray(this.userFilters.teams_id) &&
      this.userFilters.teams_id.length &&
      !this.isAllTeamsSelected()
    ) {
      const selectedTeams: string[] = this.userFilters.teams_id.map((tm: any) =>
        String(tm).toLowerCase().trim()
      );
      list = list.filter((t) => {
        const itemTeamId = String(t.team_id || '').toLowerCase().trim();
        const itemTeamName = String(t.team_name || t.team || t.teams || '')
          .toLowerCase()
          .trim();
        if (!itemTeamId && !itemTeamName) return true;
        return selectedTeams.some(
          (st: string) =>
            (itemTeamId && itemTeamId.includes(st)) ||
            (itemTeamName && itemTeamName.includes(st)) ||
            (st && itemTeamName && st.includes(itemTeamName))
        );
      });
    }

    if (!q) return list;
    return list.filter((t) => this.getTestTitle(t).toLowerCase().includes(q));
  }

  get filteredActiveStatusList(): Array<{ value: string; label: string }> {
    const q = (this.searchQueries.active_status || '').toLowerCase().trim();
    if (!q) return this.activeStatusList;
    return (this.activeStatusList || []).filter((a) => (a.label || '').toLowerCase().includes(q));
  }

  // --- 3-Step Test Selection Logic ---
  updateUniqueTestNames() {
    const namesSet = new Set<string>();
    (this.allTests || []).forEach((it) => {
      const title = this.getTestTitle(it);
      if (title) namesSet.add(title);
    });
    this.uniqueTestNames = Array.from(namesSet).sort((a, b) => a.localeCompare(b));

    const activeTitle = (this.selectedTestTitle || this.displayTestName || '').trim();
    const matchingTitle = activeTitle
      ? this.uniqueTestNames.find((t) => t.toLowerCase() === activeTitle.toLowerCase())
      : null;

    if (matchingTitle) {
      this.selectedTestTitle = matchingTitle;
      this.updateHighlightedDates();
      this.updateAvailableSchedulesOnDate();
    } else if (activeTitle) {
      this.selectedTestTitle = activeTitle;
      this.updateHighlightedDates();
      this.updateAvailableSchedulesOnDate();
    } else {
      this.selectedTestTitle = '';
      this.selectedScheduleDate = null;
      this.highlightedDatesSet.clear();
      this.availableSchedulesOnDate = [];
      this.selectedScheduleId = '';
    }
  }

  onTestTitleSelect(title: string) {
    this.selectedTestTitle = title;
    this.updateHighlightedDates();
    this.selectedScheduleDate = null;
    this.availableSchedulesOnDate = [];
    this.selectedScheduleId = '';
    this.resetDescriptiveAiState();
  }

  updateHighlightedDates() {
    this.highlightedDatesSet.clear();
    if (this.activeReportType === 'paper') {
      const selectedPaperId = String(
        this.selectedPaperExamId ||
        this.selectedPaperMaster?.exam_id ||
        this.selectedPaperMaster?.id ||
        ''
      ).trim();
      if (!selectedPaperId) return;
      (this.paperSchedulesList || []).forEach((sched: any) => {
        const schedExamId = String(sched.exam_id || sched.master_exam_id || '').trim();
        if (schedExamId && schedExamId === selectedPaperId) {
          const dateStr = this.getScheduleDateString(sched);
          if (dateStr) {
            this.highlightedDatesSet.add(dateStr);
          }
        }
      });
      return;
    }

    const targetTitle = (this.selectedTestTitle || this.displayTestName || '').trim();
    if (!targetTitle) return;
    if (!this.selectedTestTitle) {
      this.selectedTestTitle = targetTitle;
    }
    const items = (this.allSchedules && this.allSchedules.length) ? this.allSchedules : (this.allTests || []);
    items.forEach((it) => {
      const itTitle = this.getTestTitle(it).toLowerCase();
      const itVal = String(this.getScheduleValue(it) || '').toLowerCase();
      const target = targetTitle.toLowerCase();
      const schedId = String(this.userFilters.schedule_id || '').toLowerCase();
      if (
        itTitle === target ||
        (itVal && itVal === target) ||
        (schedId && itVal === schedId)
      ) {
        const dateStr = this.getScheduleDateString(it);
        if (dateStr) {
          this.highlightedDatesSet.add(dateStr);
        }
      }
    });
  }

  onScheduleDateSelect(date: Date | null) {
    this.selectedScheduleDate = date;
    this.updateAvailableSchedulesOnDate();
  }

  updateAvailableSchedulesOnDate() {
    if (this.activeReportType === 'paper') {
      const selectedPaperId = String(
        this.selectedPaperExamId ||
        this.selectedPaperMaster?.exam_id ||
        this.selectedPaperMaster?.id ||
        ''
      ).trim();
      if (!selectedPaperId || !this.selectedScheduleDate) {
        this.availableSchedulesOnDate = [];
        this.selectedScheduleId = '';
        return;
      }
      const targetDateStr = this.formatDateToYYYYMMDD(this.selectedScheduleDate);
      this.availableSchedulesOnDate = (this.paperSchedulesList || []).filter((sched: any) => {
        const schedExamId = String(sched.exam_id || sched.master_exam_id || '').trim();
        return (
          schedExamId === selectedPaperId &&
          this.getScheduleDateString(sched) === targetDateStr
        );
      });

      if (this.availableSchedulesOnDate.length > 0) {
        const exists = this.availableSchedulesOnDate.find((s) => {
          const sid = this.getScheduleId(s);
          return sid === String(this.selectedPaperSchedule?.schedule_id || this.selectedScheduleId || '');
        });
        if (exists) {
          this.selectedScheduleId = this.getScheduleId(exists);
        } else {
          this.selectedScheduleId = '';
        }
      } else {
        this.selectedScheduleId = '';
      }
      return;
    }

    const targetTitle = (this.selectedTestTitle || this.displayTestName || '').trim();
    if (!targetTitle || !this.selectedScheduleDate) {
      this.availableSchedulesOnDate = [];
      this.selectedScheduleId = '';
      return;
    }
    if (!this.selectedTestTitle) {
      this.selectedTestTitle = targetTitle;
    }
    const targetDateStr = this.formatDateToYYYYMMDD(this.selectedScheduleDate);
    const items = (this.allSchedules && this.allSchedules.length) ? this.allSchedules : (this.allTests || []);
    this.availableSchedulesOnDate = items.filter((it) => {
      const itTitle = this.getTestTitle(it).toLowerCase();
      const itVal = String(this.getScheduleValue(it) || '').toLowerCase();
      const target = targetTitle.toLowerCase();
      const schedId = String(this.userFilters.schedule_id || '').toLowerCase();
      const matchesTest =
        itTitle === target ||
        (itVal && itVal === target) ||
        (schedId && itVal === schedId);
      return (
        matchesTest &&
        this.getScheduleDateString(it) === targetDateStr
      );
    });

    if (this.availableSchedulesOnDate.length > 0) {
      const exists = this.availableSchedulesOnDate.find((s) => {
        const sid = this.getScheduleId(s);
        return sid === String(this.selectedExam?.schedule_id || this.selectedExam?.id || this.selectedExam?.scheduleId || '');
      });
      if (exists) {
        this.selectedScheduleId = this.getScheduleId(exists);
      } else {
        this.selectedScheduleId = '';
      }
    } else {
      this.selectedScheduleId = '';
    }
  }

  onScheduleSelectFromId(schedId: string) {
    const sched = (this.availableSchedulesOnDate || []).find(
      (s) => this.getScheduleId(s) === String(schedId)
    );
    if (sched) {
      this.onScheduleSelect(sched);
    }
  }

  onScheduleSelect(schedule: any) {
    if (!schedule) return;
    this.selectedExam = schedule;
    this.selectedScheduleId = this.getScheduleId(schedule);
    this.userFilters.schedule_id = this.selectedScheduleId;
    try {
      this.examCtrl.setValue(schedule);
    } catch (e) {}

    this.resetDescriptiveAiState();
    this.questionCurrentPage = 1;
    this.currentPage = 1;
    this.reportsApplied = true;

    if (this.activeReportType === 'paper') {
      this.selectedPaperSchedule = schedule;
      this.paperScheduleDateDisplay = this.formatPaperScheduleDate(schedule.start_time || schedule.exam_date || schedule.created_date);
      this.paperScheduleDisplayLabel = schedule.title || schedule.schedule_name || this.selectedScheduleId;
      this.paperTotalMarks = schedule.total_marks || null;
      this.paperTotalQuestions = schedule.total_questions || null;
      if (this.activeMainTabIndex === 0) {
        this.loadPaperAnalytics();
      } else {
        this.loadPaperUserReport(1);
      }
      return;
    }

    if (this.activeMainTabIndex === 0) {
      this.loadAnalytics();
    } else {
      this.loadUserReport(1);
    }
  }

  setSelectionMode(mode: 'schedule' | 'daterange') {
    if (this.selectionMode === mode) return;
    this.selectionMode = mode;
    this.selectedExam = null;
    this.reportsApplied = false;
    this.userReportData = [];
    this.userReportTotal = 0;
    this.categoryAnalytics = [];
    this.questionSummary = [];
    this.wrongDistribution = [];
    this.userFilters.schedule_id = '';
    this.resetDescriptiveAiState();

    const activeTitle =
      (this.activeReportType === 'paper' ? this.selectedPaperQuestionTitle : null) ||
      this.selectedTestTitle ||
      this.selectedDateRangeTestTitle ||
      '';

    if (activeTitle) {
      this.selectedTestTitle = activeTitle;
      this.selectedDateRangeTestTitle = activeTitle;
    }

    if (mode === 'daterange') {
      this.selectedScheduleId = '';
      this.selectedScheduleDate = null;
      this.availableSchedulesOnDate = [];
      if (this.activeReportType === 'paper') {
        this.selectedPaperSchedule = null;
      }
    } else {
      this.dateRangeStart = null;
      this.dateRangeEnd = null;
      if (this.activeReportType === 'paper') {
        if (this.selectedPaperQuestionTitle || this.selectedPaperExamId) {
          this.updateHighlightedDates();
          this.updateAvailableSchedulesOnDate();
        }
      } else if (this.selectedTestTitle) {
        this.updateHighlightedDates();
        this.updateAvailableSchedulesOnDate();
      }
    }
  }

  onDateRangeTestTitleSelect(title: string) {
    this.selectedTestTitle = title;
    this.selectedDateRangeTestTitle = title;
    this.resetDescriptiveAiState();
  }

  onDateRangeApply() {
    const title = this.displayTestName;
    if (!title || !this.dateRangeStart || !this.dateRangeEnd) {
      return;
    }
    const startStr = this.formatDateToYYYYMMDD(this.dateRangeStart);
    const endStr = this.formatDateToYYYYMMDD(this.dateRangeEnd);
    this.userFilters.start_date = startStr;
    this.userFilters.end_date = endStr;
    this.userFilters.created_after = startStr;
    this.userFilters.created_before = endStr;
    this.userFilters.schedule_id = '';
    this.selectedScheduleId = '';
    this.selectedTestTitle = title;
    this.selectedDateRangeTestTitle = title;
    this.selectedExam = {
      isDateRange: true,
      title: title,
      start_date: startStr,
      end_date: endStr,
    };
    if (this.activeReportType === 'paper') {
      this.selectedExam.exam_id = this.selectedPaperExamId;
      this.selectedExam.test_mode = 'paper';
      this.selectedExam.total_marks = this.paperTotalMarks;
      this.selectedExam.total_questions = this.paperTotalQuestions;
      this.selectedExam.subject_name = this.paperSubjectName;
      this.selectedPaperSchedule = null;
    }
    this.resetDescriptiveAiState();
    this.questionCurrentPage = 1;
    this.currentPage = 1;
    this.reportsApplied = true;
    this.hasAppliedFilters = true;
    if (this.activeReportType === 'paper') {
      if (this.activeMainTabIndex === 0) {
        this.loadPaperAnalytics();
      } else {
        this.loadPaperUserReport(1);
      }
    } else {
      if (this.activeMainTabIndex === 0) {
        this.loadAnalytics();
      } else {
        this.loadUserReport(1);
      }
    }
  }

  openDateRangeSelectionPicker(): void {
    if (this.dialog.openDialogs.length > 0) return;
    const title = this.displayTestName;
    if (!title) return;
    this.selectedDateRangeTestTitle = title;
    const dialogRef = this.dialog.open(DateRangePickerDialogComponent, {
      width: '520px',
      data: {
        startDate: this.dateRangeStart,
        endDate: this.dateRangeEnd,
      },
    });

    dialogRef.afterClosed().subscribe((res: DateRangeDialogResult | undefined) => {
      if (res) {
        if (res.startDate === null && res.endDate === null) {
          // User pressed "Clear" inside date dialog
          this.dateRangeStart = null;
          this.dateRangeEnd = null;
        } else if (res.startDate && res.endDate) {
          // User pressed "Apply" with valid dates inside date dialog
          this.dateRangeStart = res.startDate;
          this.dateRangeEnd = res.endDate;
        }
      }
      // If res is undefined (User pressed "Cancel" or backdrop click): state remains unchanged.
    });
  }

  getDateRangeSelectionDisplay(): string {
    if (!this.dateRangeStart && !this.dateRangeEnd) return '';
    const format = (d: any) => {
      if (!d) return '';
      const dt = d instanceof Date ? d : new Date(d);
      if (isNaN(dt.getTime())) return '';
      const dd = String(dt.getDate()).padStart(2, '0');
      const mm = String(dt.getMonth() + 1).padStart(2, '0');
      const yyyy = dt.getFullYear();
      return `${dd}/${mm}/${yyyy}`;
    };
    const startStr = format(this.dateRangeStart);
    const endStr = format(this.dateRangeEnd);
    if (startStr && endStr) return `${startStr} - ${endStr}`;
    if (startStr) return `${startStr} - `;
    return '';
  }


  dateClass = (cellDate: Date, view: string) => {
    if (view === 'month') {
      const dateStr = this.formatDateToYYYYMMDD(cellDate);
      return this.highlightedDatesSet.has(dateStr) ? 'highlighted-schedule-date' : '';
    }
    return '';
  };

  parseScheduleDate(raw: any): Date | null {
    if (!raw) return null;
    if (raw instanceof Date) return isNaN(raw.getTime()) ? null : raw;
    let str = String(raw).trim();
    if (!str) return null;

    // 1) DD/MM/YYYY or DD-MM-YYYY
    const ddMmYyyy = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})(?:\s+(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
    if (ddMmYyyy) {
      const day = Number(ddMmYyyy[1]);
      const month = Number(ddMmYyyy[2]) - 1;
      const year = Number(ddMmYyyy[3]);
      const hour = ddMmYyyy[4] ? Number(ddMmYyyy[4]) : 0;
      const min = ddMmYyyy[5] ? Number(ddMmYyyy[5]) : 0;
      const sec = ddMmYyyy[6] ? Number(ddMmYyyy[6]) : 0;
      const dt = new Date(year, month, day, hour, min, sec);
      if (!isNaN(dt.getTime())) return dt;
    }

    // 2) YYYY-MM-DD or YYYY/MM/DD
    const yyyyMmDd = str.match(/^(\d{4})[\/\-](\d{1,2})[\/\-](\d{1,2})(?:[T\s](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
    if (yyyyMmDd) {
      const year = Number(yyyyMmDd[1]);
      const month = Number(yyyyMmDd[2]) - 1;
      const day = Number(yyyyMmDd[3]);
      const hour = yyyyMmDd[4] ? Number(yyyyMmDd[4]) : 0;
      const min = yyyyMmDd[5] ? Number(yyyyMmDd[5]) : 0;
      const sec = yyyyMmDd[6] ? Number(yyyyMmDd[6]) : 0;
      const dt = new Date(year, month, day, hour, min, sec);
      if (!isNaN(dt.getTime())) return dt;
    }

    // 3) Standard fallback
    const dt = new Date(str);
    if (!isNaN(dt.getTime())) {
      return new Date(dt.getFullYear(), dt.getMonth(), dt.getDate());
    }

    return null;
  }

  getScheduleId(item: any): string {
    if (!item) return '';
    return String(item.schedule_id || item.id || item.scheduleId || '');
  }

  getScheduleDateString(item: any): string {
    if (!item) return '';
    const raw = item.start_time || item.start_date || item.created_date || item.date || item.schedule_date || item.exam_date;
    const dt = this.parseScheduleDate(raw);
    if (!dt) return '';
    return this.formatDateToYYYYMMDD(dt);
  }

  formatDateToYYYYMMDD(dt: Date | null | undefined): string {
    if (!dt) return '';
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }


  getScheduleTimeString(item: any): string {
    if (!item) return '';
    const raw = item.start_time || item.start_date || item.created_date || item.date || item.schedule_date;
    const dt = this.parseScheduleDate(raw);
    if (!dt) return '';
    const hh = String(dt.getHours()).padStart(2, '0');
    const mm = String(dt.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }

  getScheduleDisplayLabel(item: any): string {
    if (!item) return '';
    const name = item.title || item.schedule_name || item.name || this.getTestTitle(item);
    return `${name}`;
  }

  onSelectOpened(opened: boolean, field: string) {
    if (opened && field && this.searchQueries.hasOwnProperty(field)) {
      this.searchQueries[field] = '';
    }
  }

  onFilterSelectionChange() {
    // Draft filter state in panel; filters applied on click of Apply button
    if (this.activeReportType === 'paper') {
      this.filterPaperSchedules(this.paperSearchQuery);
    }
  }

  // simple pagination controls without MatPaginator binding
  loadingUserReport = false;

  isAttemptedRow(row: any): boolean {
    if (!row) return false;
    const res = String(row.result || row.status || '').trim().toLowerCase();
    const hasDate = Boolean(row.test_taken_date && row.test_taken_date !== '-');
    const isCompleted = Boolean(row.attempted || row.completed || hasDate);
    if (res === 'no attempt' || res === 'no_attempt' || res === 'unattempted') {
      return false;
    }
    return isCompleted || (!!row.result && res !== '-');
  }

  isPaperEvaluatedRow(row: any): boolean {
    if (!row) return false;
    const res = String(row.result || '').trim().toLowerCase();
    const stat = String(row.status || '').trim().toLowerCase();
    if (res === 'no attempt' || res === 'no_attempt' || res === 'unattempted' || res === 'pending' || res === 'pending evaluation' || stat === 'pending' || stat === 'pending evaluation') {
      return false;
    }
    const isEvaluated = stat === 'evaluated' || stat === 'completed' || res === 'evaluated' || res === 'pass' || res === 'fail' || res === 'passed' || res === 'failed';
    const hasScore = row.marks_obtained !== null && row.marks_obtained !== undefined && row.marks_obtained !== '';
    return isEvaluated || hasScore;
  }

  getUserReportDisplayedColumns(): string[] {
    if (this.activeReportType === 'paper') {
      return ['student_name', 'test_taken_date', 'percentage', 'result', 'manual_review'];
    }
    return [
      'student_name',
      'test_taken_date',
      'percentage',
      'result',
      'retest_date',
      'retest_percentage',
      'retest_result',
      'manual_review'
    ];
  }

  get displayedUserReportData(): any[] {
    if (!this.userReportData) return [];
    let list: any[];
    if (this.activeReportType === 'paper') {
      list = [...this.userReportData];
    } else {
      list = this.userReportData.filter(row => this.isAttemptedRow(row));
    }
    if (this.userSortColumn) {
      list = [...list].sort((a: any, b: any) => {
        if (this.userSortColumn === 'student_name') {
          const valA = (a.student_name || a.name || a.user_name || '').toString().toLowerCase().trim();
          const valB = (b.student_name || b.name || b.user_name || '').toString().toLowerCase().trim();
          const cmp = valA.localeCompare(valB);
          return this.userSortDirection === 'asc' ? cmp : -cmp;
        } else if (this.userSortColumn === 'test_taken_date') {
          const timeA = a.test_taken_date ? new Date(this.parseDateUTC(a.test_taken_date)).getTime() : 0;
          const timeB = b.test_taken_date ? new Date(this.parseDateUTC(b.test_taken_date)).getTime() : 0;
          return this.userSortDirection === 'asc' ? timeA - timeB : timeB - timeA;
        } else if (this.userSortColumn === 'retest_date') {
          const timeA = a.retest_date && a.retest_date !== '-' ? new Date(this.parseDateUTC(a.retest_date)).getTime() : 0;
          const timeB = b.retest_date && b.retest_date !== '-' ? new Date(this.parseDateUTC(b.retest_date)).getTime() : 0;
          return this.userSortDirection === 'asc' ? timeA - timeB : timeB - timeA;
        } else if (this.userSortColumn === 'percentage') {
          const pctA = a.percentage !== null && a.percentage !== undefined && a.percentage !== '' ? Number(a.percentage) : -1;
          const pctB = b.percentage !== null && b.percentage !== undefined && b.percentage !== '' ? Number(b.percentage) : -1;
          return this.userSortDirection === 'asc' ? pctA - pctB : pctB - pctA;
        } else if (this.userSortColumn === 'retest_percentage') {
          const pctA = a.retest_percentage !== null && a.retest_percentage !== undefined && a.retest_percentage !== '' ? Number(a.retest_percentage) : -1;
          const pctB = b.retest_percentage !== null && b.retest_percentage !== undefined && b.retest_percentage !== '' ? Number(b.retest_percentage) : -1;
          return this.userSortDirection === 'asc' ? pctA - pctB : pctB - pctA;
        }
        return 0;
      });
    }
    return list;
  }

  get hasAttemptedUsers(): boolean {
    return this.displayedUserReportData.length > 0;
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil((this.displayedUserReportData.length || 0) / this.pageSize));
  }

  get userAverageScore(): number {
    const scores = (this.displayedUserReportData || [])
      .map((row: any) => this.toMetricNumber(row.marks_obtained ?? row.score ?? row.marks))
      .filter((value: number) => value > 0);
    return scores.length
      ? scores.reduce((sum: number, value: number) => sum + value, 0) / scores.length
      : 0;
  }

  get userPassRate(): number {
    const rows = this.displayedUserReportData || [];
    const evaluated = rows.filter((row: any) => {
      const res = String(row.result || row.status || '').toLowerCase();
      return res === 'pass' || res === 'passed' || res === 'fail' || res === 'failed';
    });
    const passed = evaluated.filter(
      (row: any) => {
        const res = String(row.result || row.status || '').toLowerCase();
        return res === 'pass' || res === 'passed';
      }
    ).length;
    return evaluated.length ? (passed / evaluated.length) * 100 : 0;
  }

  get analyticsTotalAttempts(): number {
    return (this.categoryAnalytics || []).reduce(
      (sum: number, item: any) => sum + this.toMetricNumber(item.total_attempts ?? item.attempts),
      0
    );
  }

  get analyticsMistakeCount(): number {
    return (this.categoryAnalytics || []).reduce(
      (sum: number, item: any) =>
        sum + this.toMetricNumber(item.wrong_answers ?? item.mistakes ?? item.wrong_count),
      0
    );
  }

  get activeQuestionCount(): number {
    return (
      this.filteredQuestionSummary && this.filteredQuestionSummary.length
        ? this.filteredQuestionSummary
        : this.questionSummary || []
    ).length;
  }

  selectedCategoryFilterName: string = '';
  selectedCategoryType: string = '';
  descriptiveAiLoading: boolean = false;
  descriptiveQualitySummary: any = null;
  subtopicPerformanceList: any[] = [];
  descriptiveAiAccessDenied: boolean = false;
  descriptiveAiCreditError: string = '';

  get isDescriptiveCategoryActive(): boolean {
    const descTypes = ['descriptive', 'subjective', 'essay', 'paragraph', 'long_answer', 'description'];
    const rawType = (this.selectedCategoryType || '').toLowerCase();
    const rawName = (this.selectedCategoryFilterName || '').toLowerCase();

    // If a specific category filter is active, check its type
    if (this._activeCategoryId || this.selectedCategoryFilterName) {
      return descTypes.includes(rawType) || descTypes.some(t => rawName.includes(t));
    }

    // If viewing overall summary or default view, check if current exam has any descriptive category
    return (this.categoryAnalytics || []).some((c: any) => {
      const cType = String(c.category_type || c.type || c.question_type || '').toLowerCase();
      const cName = String(c.category_name || c.name || '').toLowerCase();
      return descTypes.includes(cType) || descTypes.some(t => cName.includes(t));
    });
  }

  resetDescriptiveAiState() {
    this.descriptiveAiLoading = false;
    this.descriptiveQualitySummary = null;
    this.subtopicPerformanceList = [];
    this.descriptiveAiAccessDenied = false;
    this.descriptiveAiCreditError = '';
    this._activeCategoryId = null;
    this.selectedCategoryFilterName = '';
    this.selectedCategoryType = '';
    this._pendingCategoryFilter = null;
  }

  _activeCategoryId: string | null = null;

  private readonly descriptiveQuestionTypes = [
    'descriptive',
    'subjective',
    'essay',
    'paragraph',
    'long_answer',
    'description',
  ];

  private _isQuestionDescriptiveType(q: any): boolean {
    const qType = String(q?.question_type || q?.type || '').trim().toLowerCase();
    return this.descriptiveQuestionTypes.includes(qType);
  }

  private _filterQuestionsForCategory(cid: string, categoryType?: string): any[] {
    const normalizedType = String(categoryType || '').trim().toLowerCase();
    const shouldSplitByType =
      this.activeReportType === 'paper' &&
      (normalizedType === 'objective' ||
        normalizedType === 'descriptive' ||
        this.descriptiveQuestionTypes.includes(normalizedType));

    return (this.questionSummary || [])
      .filter((q: any) => {
        if (this._getQuestionCategoryId(q) !== cid) return false;
        if (!shouldSplitByType) return true;
        const isDesc = this._isQuestionDescriptiveType(q);
        return normalizedType === 'objective' ? !isDesc : isDesc;
      })
      .map((q: any, idx: number) => ({ ...q, sno: idx + 1 }));
  }

  private _findCategoryRow(cid: string, preferredType?: string): any {
    const list = this.categoryAnalytics || [];
    const normPref = String(preferredType || '').trim().toLowerCase();
    if (normPref) {
      const exact = list.find((c: any) => {
        const cCid = String(c.category_id || c.id || c._id || '');
        const cType = String(c.category_type || c.type || c.question_type || '').trim().toLowerCase();
        return cCid === cid && cType === normPref;
      });
      if (exact) return exact;
    }
    return list.find((c: any) => String(c.category_id || c.id || c._id || '') === cid);
  }

  private _applyLoadedCategoryFilter(): void {
    if (this._pendingCategoryFilter) {
      const cid = String(this._pendingCategoryFilter);
      const matchedCat = this._findCategoryRow(cid, this.selectedCategoryType);
      if (matchedCat) {
        this._activeCategoryId = cid;
        this.selectedCategoryType = String(
          matchedCat.category_type || matchedCat.type || matchedCat.question_type || ''
        ).toLowerCase();
        this.selectedCategoryFilterName = matchedCat.category_name || matchedCat.name || 'Selected Category';
        this.filteredQuestionSummary = this._filterQuestionsForCategory(cid, this.selectedCategoryType);
      } else {
        this._activeCategoryId = null;
        this.selectedCategoryType = '';
        this.selectedCategoryFilterName = '';
        this.filteredQuestionSummary = (this.questionSummary || []).map((q: any, idx: number) => ({ ...q, sno: idx + 1 }));
      }

      this._pendingCategoryFilter = null;
      try {
        this.activeMainTabIndex = 0;
        this.innerAnalyticsTabIndex = 1;
      } catch (e) {}
    } else if (this._activeCategoryId) {
      const cid = String(this._activeCategoryId);
      const matchedCat = this._findCategoryRow(cid, this.selectedCategoryType);
      if (matchedCat) {
        this.selectedCategoryType = String(
          matchedCat.category_type || matchedCat.type || matchedCat.question_type || ''
        ).toLowerCase();
        this.selectedCategoryFilterName = matchedCat.category_name || matchedCat.name || 'Selected Category';
        this.filteredQuestionSummary = this._filterQuestionsForCategory(cid, this.selectedCategoryType);
      } else {
        this._activeCategoryId = null;
        this.selectedCategoryType = '';
        this.selectedCategoryFilterName = '';
        this.filteredQuestionSummary = (this.questionSummary || []).map((q: any, idx: number) => ({ ...q, sno: idx + 1 }));
      }
    } else {
      this.filteredQuestionSummary = (this.questionSummary || []).map((q: any, idx: number) => ({ ...q, sno: idx + 1 }));
    }
  }

  openCategoryQuestionSummary(category: any) {
    if (!category) return;
    const cid = String(
      category.category_id || category.id || category._id || category.categoryId || ''
    );
    if (!cid) return;
    this._activeCategoryId = cid;
    this.selectedCategoryFilterName =
      category.category_name || category.name || 'Selected Category';

    const rawType = String(category.category_type || category.type || category.question_type || '').toLowerCase();
    this.selectedCategoryType = rawType;

    this.activeMainTabIndex = 0;
    this.questionCurrentPage = 1;

    // Trigger AI analysis ONLY if the clicked question bank is Descriptive
    if (this.isDescriptiveCategoryActive) {
      this.loadDescriptiveAiAnalysis(cid);
    } else {
      this.descriptiveQualitySummary = null;
      this.subtopicPerformanceList = [];
    }

    const currentKey = this.getFilterCacheKey();
    if (this.loadedAnalyticsCacheKey === currentKey && this.questionSummary && this.questionSummary.length) {
      this.filteredQuestionSummary = this._filterQuestionsForCategory(cid, rawType);
      this.innerAnalyticsTabIndex = 1;
      return;
    }
    this._pendingCategoryFilter = cid;
    if (this.activeReportType === 'paper') {
      this.loadPaperAnalytics();
    } else {
      this.loadAnalytics();
    }
  }

  loadDescriptiveAiAnalysis(categoryId: string) {
    this.descriptiveAiLoading = true;
    this.descriptiveQualitySummary = null;
    this.subtopicPerformanceList = [];
    this.descriptiveAiAccessDenied = false;
    this.descriptiveAiCreditError = '';

    const params: any = { category_id: categoryId };
    if (this.activeReportType === 'paper') {
      params.test_mode = 'paper';
    }
    if (this.selectedInstituteId || this.userFilters.institute_id) {
      params.institute_id = this.selectedInstituteId || this.userFilters.institute_id;
    }
    if (this.selectedExam?.isDateRange || this.selectionMode === 'daterange') {
      params.test_title = this.selectedExam?.title || this.selectedDateRangeTestTitle || this.selectedTestTitle;
      if (this.selectedExam?.start_date || this.dateRangeStart) {
        params.start_date = this.selectedExam?.start_date || this.formatDateToYYYYMMDD(this.dateRangeStart);
      }
      if (this.selectedExam?.end_date || this.dateRangeEnd) {
        params.end_date = this.selectedExam?.end_date || this.formatDateToYYYYMMDD(this.dateRangeEnd);
      }
    } else {
      const schedId = String(
        this.selectedExam?.schedule_id || this.selectedPaperSchedule?.schedule_id || this.selectedExam?.id || this.selectedExam?.scheduleId || this.selectedScheduleId || ''
      );
      if (schedId) params.schedule_id = schedId;
      if (this.selectedTestTitle || this.selectedExam?.title || this.selectedPaperSchedule?.title) {
        params.test_title = this.selectedExam?.title || this.selectedPaperSchedule?.title || this.selectedTestTitle;
      }
    }

    this.http.get<any>(`${API_BASE}/get-descriptive-ai-analysis`, { params }).subscribe({
      next: (res: any) => {
        this.descriptiveAiLoading = false;
        if (res?.data?.has_ai_access === false || res?.has_ai_access === false) {
          this.descriptiveAiAccessDenied = true;
          this.descriptiveAiCreditError = res?.data?.credit_error_message || res?.statusMessage || 'AI credit quota exhausted. Please contact your Super Admin to allocate more credits.';
          this.descriptiveQualitySummary = null;
          this.subtopicPerformanceList = [];
          return;
        }

        this.descriptiveAiAccessDenied = false;
        this.descriptiveAiCreditError = '';
        if (res && res.status && res.data) {
          this.descriptiveQualitySummary = res.data.answer_quality_analysis || null;
          this.subtopicPerformanceList = (res.data.subtopic_performance || []).slice(0, 6).map((item: any) => ({
            ...item,
            fullSubtopic: item.full_subtopic || item.fullSubtopic || item.subtopic,
            subtopic: item.subtopic
          }));
        }
      },
      error: (err: any) => {
        this.descriptiveAiLoading = false;
        this.descriptiveAiAccessDenied = false;
        this.descriptiveAiCreditError = '';
        console.warn('Failed to load descriptive AI analysis', err);
        this.descriptiveQualitySummary = null;
        this.subtopicPerformanceList = [];
      }
    });
  }

  clearCategoryFilter() {
    this.filteredQuestionSummary = [];
    this.selectedCategoryFilterName = '';
    this.selectedCategoryType = '';
    this.descriptiveQualitySummary = null;
    this.subtopicPerformanceList = [];
    this.descriptiveAiAccessDenied = false;
    this.descriptiveAiCreditError = '';
    this._pendingCategoryFilter = null;
    this._activeCategoryId = null;
    this.questionCurrentPage = 1;
  }

  getDotArray(pct: number): Array<{ filled: boolean }> {
    const dotsCount = 10;
    const filledCount = Math.min(10, Math.max(0, Math.round((pct || 0) / 10)));
    const arr = [];
    for (let i = 0; i < dotsCount; i++) {
      arr.push({ filled: i < filledCount });
    }
    return arr;
  }

  getQualityMetricClass(pct: number): string {
    const val = pct || 0;
    if (val === 0) return 'fill-pending';
    if (val >= 75) return 'fill-strong';
    if (val >= 60) return 'fill-good';
    if (val >= 40) return 'fill-average';
    return 'fill-weak';
  }

  openCreatedDateRangePicker(): void {
    const dialogRef = this.dialog.open(DateRangePickerDialogComponent, {
      width: '520px',
      data: {
        startDate: this.userFilters.created_after,
        endDate: this.userFilters.created_before,
      },
    });

    dialogRef.afterClosed().subscribe((res: DateRangeDialogResult | undefined) => {
      if (res) {
        this.userFilters.created_after = res.startDate;
        this.userFilters.created_before = res.endDate;
        if (this.activeReportType === 'paper') {
          this.filterPaperSchedules(this.paperSearchQuery);
        }
      }
    });
  }

  getCreatedDateRangeDisplay(): string {
    const start = this.userFilters.created_after;
    const end = this.userFilters.created_before;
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

  private _pendingCategoryFilter: string | null = null;

  // Robustly extract a category id from different question shapes.
  private _getQuestionCategoryId(q: any): string {
    if (!q) return '';
    const cat = q.category;
    if (cat && typeof cat === 'object') {
      return String(
        cat.id || cat._id || cat.category_id || cat.categoryId || cat.cat_id || ''
      ).trim();
    }
    if (Array.isArray(q.category_id) && q.category_id.length)
      return String(q.category_id[0]).trim();
    return String(q.category_id ?? q.category ?? q.categoryId ?? q.cat_id ?? q.catId ?? '').trim();
  }

  private toMetricNumber(value: any): number {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  private _normalizeSelectedOption(selected: any): string[] {
    if (!selected && selected !== 0) return [];
    try {
      if (Array.isArray(selected)) {
        return selected
          .map((s) => (s !== null && s !== undefined ? String(s).trim() : ''))
          .filter(Boolean);
      }
      if (typeof selected === 'string') {
        try {
          const parsed = JSON.parse(selected);
          if (Array.isArray(parsed)) {
            return parsed
              .map((s) => (s !== null && s !== undefined ? String(s).trim() : ''))
              .filter(Boolean);
          }
        } catch (e) {}
        return selected
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      }
      return [String(selected)];
    } catch (e) {
      return [];
    }
  }

  reviewComments(q: any, categories: string | string[]): any[] {
    try {
      const comments =
        q && q.review_comment && Array.isArray(q.review_comment.comments)
          ? q.review_comment.comments
          : [];
      if (!comments || !comments.length) return [];
      const cats = Array.isArray(categories) ? categories.map(String) : [String(categories)];
      const normalized = cats.map((c) => (c || '').toString().toLowerCase());
      return (comments || []).filter((c: any) =>
        normalized.includes(((c && c.category) || '').toString().toLowerCase())
      );
    } catch (e) {
      return [];
    }
  }

  hasComments(q: any, categories: string | string[]): boolean {
    return this.reviewComments(q, categories).length > 0;
  }

  getNonEmptyCategoryCount(q: any): number {
    let count = 0;
    if (this.hasComments(q, 'missing')) count++;
    if (this.hasComments(q, ['incorrct', 'incorrect', 'incor'])) count++;
    if (this.hasComments(q, 'incomplete')) count++;
    return count;
  }

  openUserReview(row: any) {
    if (!row) return;
    if (this.activeReportType === 'paper') {
      this.openPaperStudentEvaluation(row);
      return;
    }
    const resVal = String(row.result || row.status || '').trim().toLowerCase();
    if (resVal === 'no attempt' || resVal === 'no_attempt' || resVal === 'unattempted') {
      this._snack.open('This student has not attempted the test yet.', 'Close', { duration: 4000 });
      return;
    }
    this.currentReviewRow = row;
    try {
      this.selectedUserName =
        row.student_name || row.name || row.user_name || row.full_name || null;
      if (this.selectedUserName) {
        try {
          document.title = `${this.selectedUserName} - Answer Sheet`;
        } catch (e) {}
      }
      this.selectedUserScore = row.marks_obtained ?? row.score ?? row.marks ?? null;
      this.selectedUserResult = row.result ?? row.status ?? null;
      this.totalQuestions = row.total_questions || row.total || null;
      this.totalMarks = row.total_marks || row.totalMarks || null;
    } catch (e) {
      this.selectedUserName = null;
      this.selectedUserScore = null;
      this.selectedUserResult = null;
      this.totalQuestions = null;
      this.totalMarks = null;
    }
    const userId = row.user_id || row.student_id || row.id || row.userId || null;
    const scheduleId = String(
      row.schedule_id || row.scheduleId || row.scheduler_id || this.selectedExam?.schedule_id || this.selectedExam?.id || this.selectedExam?.scheduleId || ''
    );
    if (!userId) return;
    const params: any = { user_id: String(userId) };
    if (scheduleId) {
      params.scheduler_id = scheduleId;
    }
    this.currentReviewParams = params;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const snack = this._snack.open('You appear to be offline. Retry?', 'Retry', {
        duration: 10000,
      });
      snack.onAction().subscribe(() => this.fetchUserReview(params));
      return;
    }
    this.fetchUserReview(params);
  }


  retryEvaluation(q: any, attempt: any): void {
    const attemptId = attempt?.attempt_id;
    if (!attemptId || q?._retryingEvaluation || attempt?._retryingEvaluation) return;
    attempt._retryingEvaluation = true;
    if (q) q._retryingEvaluation = true;
    this.http.post<any>(`${API_BASE}/validate-answers/${attemptId}`, {}).subscribe({
      next: (res: any) => {
        attempt._retryingEvaluation = false;
        if (q) q._retryingEvaluation = false;
        const message =
          res?.status === false
            ? res?.statusMessage || 'AI evaluation could not be completed.'
            : 'AI evaluation completed.';
        this._snack.open(message, 'Close', { duration: res?.status === false ? 5000 : 3000 });
        if (this.currentReviewParams) this.fetchUserReview(this.currentReviewParams);
      },
      error: (err: any) => {
        attempt._retryingEvaluation = false;
        if (q) q._retryingEvaluation = false;
        const message = err?.error?.statusMessage || 'AI evaluation could not be completed.';
        this._snack.open(message, 'Close', { duration: 5000 });
      },
    });
  }

  hasPendingEvaluation(attempt: any): boolean {
    const questions = attempt?.review || attempt?.questions || [];
    return questions.some(
      (q: any) =>
        (q.question_type || q.type) === 'descriptive' &&
        (q.evaluation_status === 'pending' || q.evaluation_status === 'failed')
    );
  }

  private fetchUserReview(params: any, silent: boolean = false) {
    console.log('[fetchUserReview] Re-fetching review with params:', params, 'silent:', silent);
    if (!silent) {
      this.userReviewLoading = true;
      this.loading.show();
    }
    this.http.get<any>(`${API_BASE}/review-user-exam`, { params }).subscribe({
      next: (res: any) => {
        console.log('[fetchUserReview] Received review data response:', res);
        try {
          const body = res || {};
          let attempts: any[] = [];
          if (Array.isArray(body.data)) {
            attempts = body.data;
          } else if (Array.isArray(body)) {
            attempts = body as any[];
          } else if (Array.isArray(body?.data?.data)) {
            attempts = body.data.data;
          } else if (Array.isArray(body?.attempts)) {
            attempts = body.attempts;
          }

          this.userReviewAttempts = (attempts || []).map((a) => {
            const reviewList = a.review || a.items || a.questions || a.attempt_review || [];
            const normalizedReview = (Array.isArray(reviewList) ? reviewList : []).map((q: any, qi: number) => {
              try {
                if (q.sno == null && q.qno == null) {
                  q.sno = qi + 1;
                }
                q.selected_option = this._normalizeSelectedOption(
                  q.selected_option || q.selected_options || q.selected || []
                );
                if (!Array.isArray(q.options) && q.options && typeof q.options === 'object') {
                  q.options = Object.keys(q.options).map((k) => q.options[k]);
                }
                const qType = (q.question_type || q.type || '').toString().toLowerCase();
                if (qType === 'choose' || qType === 'multi' || qType === 'single' || qType === 'multiple') {
                  const opts = q.options || [];
                  const correctOpts = opts.filter((o: any) => this.isCorrectOption(o));
                  const selectedOpts = opts.filter((o: any) => this.isOptionSelected(q, o));
                  const wrongSelected = selectedOpts.filter((o: any) => !this.isCorrectOption(o));
                  const missedCorrect = correctOpts.filter((o: any) => !this.isOptionSelected(q, o));
                  if (correctOpts.length > 0 && wrongSelected.length === 0 && missedCorrect.length === 0) {
                    q.marks_awarded = q.question_marks || q.marks || 1;
                    q.is_correct = true;
                  }
                }
              } catch (e) {}
              return q;
            });
            return { ...a, review: normalizedReview };
          });

          if (this.userReviewAttempts && this.userReviewAttempts.length) {
            const first = this.userReviewAttempts[0] || {};
            const fetchedScore = first.score ?? first.marks ?? first.marks_obtained;
            if (fetchedScore !== undefined && fetchedScore !== null) {
              this.selectedUserScore = fetchedScore;
              if (this.currentReviewRow) {
                this.currentReviewRow.marks_obtained = fetchedScore;
                this.currentReviewRow.score = fetchedScore;
                this.currentReviewRow.marks = fetchedScore;
              }
            }
            const fetchedResult = first.result ?? first.status ?? first.feedback;
            if (fetchedResult !== undefined && fetchedResult !== null && fetchedResult !== '') {
              this.selectedUserResult = fetchedResult;
              if (this.currentReviewRow) {
                this.currentReviewRow.result = fetchedResult;
                this.currentReviewRow.status = fetchedResult;
              }
            }
            const fetchedPct = first.percentage ?? first.score_percentage;
            if (fetchedPct !== undefined && fetchedPct !== null && this.currentReviewRow) {
              const numPct = typeof fetchedPct === 'number' ? fetchedPct : parseFloat(fetchedPct);
              if (!isNaN(numPct)) {
                this.currentReviewRow.percentage = numPct;
              }
            }
            if (
              first.total_marks !== undefined ||
              first.totalMarks !== undefined ||
              first.total !== undefined
            ) {
              this.totalMarks =
                first.total_marks ?? first.totalMarks ?? first.total ?? this.totalMarks;
            }
            if (first.total_questions !== undefined || first.totalQuestions !== undefined) {
              this.totalQuestions =
                first.total_questions ?? first.totalQuestions ?? this.totalQuestions;
            }
          }
        } catch (e) {
          console.warn('Failed to parse review-user-exam response', e);
          if (!silent) {
            this.userReviewAttempts = [];
          }
        }
        this.userReviewLoading = false;
        if (!silent) {
          this.loading.hide();
        }
        if (!this.userReviewAttempts || !this.userReviewAttempts.length) {
          if (!silent) {
            this._snack.open('No review data available for this user.', 'Close', { duration: 4000 });
            this.showUserReviewPanel = false;
          }
        } else {
          this.showUserReviewPanel = true;
        }
      },
      error: (err: any) => {
        console.error('[TestReports] review-user-exam failed', err);
        if (!silent) {
          this.userReviewLoading = false;
          this.userReviewAttempts = [];
          this.loading.hide();
        }
        if (err && err.status === 0 && !silent) {
          const snack = this._snack.open(
            'Network or server unreachable — check backend and network.',
            'Retry',
            { duration: 8000 }
          );
          snack.onAction().subscribe(() => {
            this.fetchUserReview(params);
          });
        } else if (!silent) {
          const msg =
            err && err.error && err.error.statusMessage
              ? err.error.statusMessage
              : err && err.message
                ? err.message
                : 'Failed to load review data.';
          this._snack.open(msg, 'Close', { duration: 5000 });
        }
        this.showUserReviewPanel = false;
      },
    });
  }

  closeUserReview() {
    this.showUserReviewPanel = false;
    this.userReviewAttempts = [];
    this.jumpQuestionsCache = [];
    this.lastAttemptsRef = null;
    this.selectedJumpQuestion = '';
    this.answerSheetSearchQuery = '';
    this.searchNotFound = false;
    this.searchNotFoundMessage = '';
    this.selectedUserName = null;
    this.selectedUserScore = null;
    this.selectedUserResult = null;
    this.totalQuestions = null;
    this.totalMarks = null;
    this.currentReviewRow = null;
    try {
      document.title = 'Test Reports';
    } catch (e) {}
    if (this.isStandaloneAnswerSheet) {
      try {
        window.close();
      } catch (e) {}
    } else {
      this.refreshUserReportTable();
    }
  }

  startEditMarks(q: any) {
    if (!q) return;
    q._editingMarks = true;
    q._editedMarks = q.marks_awarded ?? 0;
    q._marksEditReason = '';
    q._marksReasonTouched = false;
    q._marksReasonError = false;
  }

  cancelEditMarks(q: any) {
    if (!q) return;
    q._editingMarks = false;
    q._editedMarks = undefined;
    q._marksEditReason = undefined;
    q._marksReasonTouched = undefined;
    q._marksReasonError = false;
  }

  saveMarks(q: any, row?: any) {
    if (!q) return;
    const newMarks = parseFloat(q._editedMarks);
    if (isNaN(newMarks) || newMarks < 0) {
      this._snack.open('Please enter a valid mark value', 'Close', { duration: 3000 });
      return;
    }
    const maxMarks = q.question_marks || q.marks || 0;
    if (newMarks > maxMarks) {
      this._snack.open(`Marks cannot exceed ${maxMarks}`, 'Close', { duration: 3000 });
      return;
    }
    const editReason = String(q._marksEditReason || '').trim();
    if (!editReason) {
      q._marksReasonError = true;
      this._snack.open('Description is required when changing marks', 'Close', { duration: 3000 });
      return;
    }
    q._marksReasonError = false;

    const answerID = q.answer_id || null;
    const attemptId =
      row?.attempt_id ||
      this.currentReviewRow?.attempt_id ||
      this.currentReviewParams?.attempt_id ||
      null;
    const scheduleId =
      row?.schedule_id ||
      this.selectedExam?.schedule_id ||
      this.currentReviewRow?.schedule_id ||
      this.currentReviewParams?.schedule_id ||
      null;
    const userId =
      row?.user_id ||
      this.currentReviewRow?.user_id ||
      this.currentReviewParams?.user_id ||
      null;

    const raw =
      sessionStorage.getItem('user_profile') ||
      sessionStorage.getItem('user') ||
      sessionStorage.getItem('user_info') ||
      localStorage.getItem('user_profile') ||
      localStorage.getItem('user') ||
      localStorage.getItem('user_info');
    let updatedBy = '';
    let updatedByName = 'Admin User';
    if (raw) {
      try {
        const u = JSON.parse(raw);
        updatedBy = u.user_id || u.id || u.userId || u._id || '';
        updatedByName =
          u.full_name || u.fullName || u.name || u.user_name || updatedBy || 'Admin User';
      } catch (e) {}
    }

    if (!answerID && (!attemptId || !q.question_id)) {
      console.warn('[saveMarks] Missing question or attempt ID:', { answerID, attemptId, qid: q.question_id });
      this._snack.open('Missing question or attempt details', 'Close', { duration: 3000 });
      return;
    }

    console.log('[saveMarks] Triggered with item:', {
      question_id: q.question_id,
      answer_id: answerID,
      attempt_id: attemptId,
      editedMarks: newMarks,
      reason: editReason,
    });

    const payload: any = {
      marks_awarded: newMarks,
      updated_by: updatedBy,
      edit_reason: editReason,
    };
    if (answerID) payload.answer_id = String(answerID);
    if (q.question_id) payload.question_id = String(q.question_id);
    if (attemptId) payload.attempt_id = String(attemptId);
    if (scheduleId) payload.schedule_id = String(scheduleId);
    if (userId) payload.user_id = String(userId);

    console.log('[saveMarks] Sending payload to /update-descriptive-marks:', payload);

    q._savingMarks = true;
    this.http.post<any>(`${API_BASE}/update-descriptive-marks`, payload).subscribe({
      next: (res: any) => {
        console.log('[saveMarks] Backend responded SUCCESS:', res);
        q._savingMarks = false;
        if (res?.data?.answer_id) {
          q.answer_id = res.data.answer_id;
        }
        const oldMarks = q.marks_awarded || 0;
        const oldReason = q.edit_reason || '';
        q.marks_history = Array.isArray(q.marks_history) ? q.marks_history : [];
        q.marks_history.unshift({
          marks_awarded: oldMarks,
          updated_by: q.updated_by || 'System',
          updated_date: q.updated_date,
          edit_reason: oldReason,
        });
        q.marks_awarded = newMarks;
        q.updated_by = updatedByName;
        q.updated_date = new Date().toISOString();
        q.edit_reason = editReason;
        q._editingMarks = false;
        q._editedMarks = undefined;
        q._marksEditReason = undefined;
        q._marksReasonTouched = undefined;

        // O(1) instant local update on the corresponding report row
        const diff = newMarks - oldMarks;
        let targetRow = this.currentReviewRow;
        if (!targetRow && Array.isArray(this.userReportData)) {
          targetRow = this.userReportData.find((r: any) =>
            (attemptId && r.attempt_id && String(r.attempt_id) === String(attemptId)) ||
            (userId && r.user_id && String(r.user_id) === String(userId))
          );
        }

        if (targetRow) {
          targetRow.manual_review = 'Manual Review';
          targetRow.has_manual_review = true;
          const prevScore = Number(targetRow.marks_obtained ?? targetRow.score ?? this.selectedUserScore ?? 0);
          const updatedScore = Math.max(0, prevScore + diff);
          targetRow.marks_obtained = updatedScore;
          targetRow.score = updatedScore;
          targetRow.marks = updatedScore;

          const totalM = Number(targetRow.total_marks || this.totalMarks || row?.total_marks || 0);
          if (totalM > 0) {
            const updatedPct = Math.round((updatedScore / totalM) * 10000) / 100;
            targetRow.percentage = updatedPct;
            const passThreshold = Number(this.selectedExam?.pass_mark ?? 50);
            const updatedResult = updatedPct >= passThreshold ? 'Pass' : 'Fail';
            targetRow.result = updatedResult;
            targetRow.status = updatedResult;
          }
        }

        if (this.selectedUserScore !== null && typeof this.selectedUserScore === 'number') {
          this.selectedUserScore = this.selectedUserScore - oldMarks + newMarks;
        }

        this._snack.open('Marks updated successfully', 'Close', { duration: 3000 });

        if (this.currentReviewParams) {
          this.fetchUserReview(this.currentReviewParams, true);
        }

        // Notify other open tabs (e.g. main Test Reports table) to refresh
        try {
          localStorage.setItem('exam_report_marks_updated', String(Date.now()));
        } catch (e) {}

        // Silently reload report dataset in background to keep metrics in sync
        if (this.activeReportType === 'paper') {
          this.loadPaperUserReport(this.currentPage || 1);
        } else {
          this.loadUserReport(this.currentPage || 1, true);
        }
      },
      error: (err: any) => {
        q._savingMarks = false;
        console.error('Failed to update marks', err);
        const msg = err?.error?.statusMessage || err?.message || 'Failed to update marks.';
        this._snack.open(msg, 'Close', { duration: 5000 });
      },
    });
  }

  startEditComment(rc: any) {
    if (!rc) return;
    rc._editing = true;
    rc._editedText = rc.comment_text || rc.comment || '';
    rc._editReason = '';
    this.commentEdit = true;
  }

  cancelEditComment(rc: any) {
    if (!rc) return;
    rc._editing = false;
    rc._editedText = undefined;
    rc._editReason = undefined;
    this.commentEdit = !!this.userReviewAttempts?.some((att: any) =>
      (att.review || []).some((q: any) =>
        (q.review_comment?.comments || []).some((c: any) => c._editing)
      )
    );
  }

  isCommentEdited(c: any): boolean {
    if (!c) return false;
    if (c._isEdited) return true;
    if (c.action === 'edit') return true;
    if (c.edited_by && (c.edited_at || c.updated_date)) return true;
    return false;
  }

  saveReviewComment(rc: any) {
    if (!rc) return;
    const newText = (rc._editedText || '').toString().trim();
    if (newText.length === 0) {
      this._snack.open('Comment cannot be empty', 'Close', { duration: 3000 });
      return;
    }

    const raw =
      sessionStorage.getItem('user_profile') ||
      sessionStorage.getItem('user') ||
      sessionStorage.getItem('user_info');
    let userName = 'Admin User';
    if (raw) {
      try {
        const u = JSON.parse(raw);
        userName = u.full_name || u.fullName || u.name || u.user_name || 'Admin User';
      } catch (e) {}
    }

    rc.comment_text = newText;
    rc.updated_by = userName;
    rc.edited_by = userName;
    rc.updated_date = new Date().toISOString();
    rc.edited_at = new Date().toISOString();
    rc.action = 'edit';
    rc._isEdited = true;
    rc._editing = false;

    this.updateReviewComment('edit', rc, newText, '');
  }

  requiresEditReason(rc: any): boolean {
    return false;
  }

  confirmDeleteComment(rc: any) {
    if (!rc) return;
    this.confirm
      .confirm({
        title: 'Delete comment',
        message: 'Are you sure you want to delete this review comment?',
      })
      .subscribe((confirmed: any) => {
        if (confirmed)
          this.updateReviewComment(
            'delete',
            rc,
            rc._editedText || rc.comment_text || rc.comment || ''
          );
      });
  }

  private updateReviewComment(
    action: 'edit' | 'delete',
    rc: any,
    text: string,
    editReason: string = ''
  ) {
    if (!rc) return;
    const commentId = rc.comment_id || rc.id || rc._id || rc.commentId || rc.cid || null;
    if (!commentId) {
      this._snack.open('Comment id not found', 'Close', { duration: 3000 });
      return;
    }
    const raw =
      sessionStorage.getItem('user_profile') ||
      sessionStorage.getItem('user') ||
      sessionStorage.getItem('user_info');
    const historyId = rc.history_id || rc.hid || rc._hid || null;
    let userId = '';
    let userName = 'Instructor';
    if (raw) {
      const u = JSON.parse(raw);
      userId = u.user_id || u.id || u.userId || u._id || '';
      userName = u.full_name || u.fullName || u.name || u.user_name || userId || 'Instructor';
    }
    this.updatedBy = userId;
    const payload: any = {
      comment_id: String(commentId),
      history_id: historyId ? String(historyId) : '',
      text: text || '',
      updated_by: this.updatedBy,
      edit_reason: editReason,
    };
    rc._saving = true;
    this.http.post<any>(`${API_BASE}/update-review-comments/${action}`, payload).subscribe({
      next: (res: any) => {
        rc._saving = false;
        if (this.currentReviewRow) {
          this.currentReviewRow.manual_review = 'Manual Review';
          this.currentReviewRow.has_manual_review = true;
        }
        this._snack.open(action === 'edit' ? 'Comment updated' : 'Comment deleted', 'Close', {
          duration: 3000,
        });
        if (this.currentReviewParams) {
          this.fetchUserReview(this.currentReviewParams, true);
        }
      },
      error: (err: any) => {
        rc._saving = false;
        console.error('Failed to update review comment', err);
        const msg =
          err && err.error && err.error.statusMessage
            ? err.error.statusMessage
            : err && err.message
              ? err.message
              : 'Failed to update comment.';
        this._snack.open(msg, 'Close', { duration: 5000 });
      },
    });
  }

  toggleManualReview(q: any): void {
    if (!q?.answer_id) return;
    const previous = !!q.manual_review_required;
    q.manual_review_required = !previous;
    this.http
      .put<any>(`${API_BASE}/update-manual-review-status`, {
        answer_id: q.answer_id,
        manual_review_required: q.manual_review_required,
      })
      .subscribe({
        error: (err: any) => {
          q.manual_review_required = previous;
          this._snack.open(err?.error?.statusMessage || 'Failed to update manual check', 'Close', {
            duration: 4000,
          });
        },
      });
  }

  onApply(payload: any) {
    this.appliedFilters = payload;
    this.reportsApplied = true;
  }

  onReset() {
    this.appliedFilters = null;
    this.reportsApplied = false;
    this.categoryAnalytics = [];
    this.questionSummary = [];
    this.wrongDistribution = [];
  }

  onReportTypeChange(type: 'online' | 'paper') {
    if (this.activeReportType === type) return;
    this.activeReportType = type;
    this.showAttemptBreakdown = false;

    // Reset report results and analytics state
    this.selectedExam = null;
    this.reportsApplied = false;
    this.hasAppliedFilters = false;
    this.userReportData = [];
    this.userReportTotal = 0;
    this.categoryAnalytics = [];
    this.questionSummary = [];
    this.filteredQuestionSummary = [];
    this.wrongDistribution = [];
    this.testNameError = false;
    this.resetDescriptiveAiState();

    // Reset shared and Online Test selection state
    this.selectionMode = 'schedule';
    this.selectedTestTitle = '';
    this.selectedDateRangeTestTitle = '';
    this.selectedScheduleDate = null;
    this.selectedScheduleId = '';
    this.availableSchedulesOnDate = [];
    this.highlightedDatesSet.clear();
    this.scheduledTestsMessage = '';
    this.userFilters.schedule_id = '';
    this.searchQueries.schedule = '';
    try {
      this.examCtrl.setValue(null);
    } catch (e) {}

    // Reset Paper Test selection state
    this.selectedPaperMaster = null;
    this.selectedPaperExamId = '';
    this.selectedPaperSchedule = null;
    this.selectedPaperQuestionTitle = '';
    this.selectedPaperSubject = '';
    this.paperSubjectName = '';
    this.paperScheduleDateDisplay = '';
    this.paperScheduleDisplayLabel = '';
    this.paperTotalMarks = null;
    this.paperTotalQuestions = null;
    this.paperSearchQuery = '';

    // Load test list for newly selected mode
    if (type === 'paper') {
      this.loadPaperScheduledTests();
    } else {
      this.loadScheduledTest();
    }
  }

  loadPaperSubjects(instituteId?: string, forceReload: boolean = false): void {
    const instId = String(
      instituteId || this.selectedInstituteId || this.userFilters.institute_id || this.getLoggedInInstituteId() || ''
    ).trim();
    if (!instId && this.isSuperAdmin) {
      this.paperSubjectsList = [];
      this.lastLoadedPaperSubjectInstId = null;
      return;
    }
    if (!forceReload && this.lastLoadedPaperSubjectInstId === instId && this.paperSubjectsList && this.paperSubjectsList.length > 0) {
      return;
    }

    const params: any = { active_only: 'true' };
    if (instId) {
      params.institute_id = instId;
    }

    this.http
      .get<any>(`${API_BASE}/get-subject-list`, { params })
      .pipe(catchError(() => of({ data: [] })))
      .subscribe({
        next: (res: any) => {
          const data = res?.data || res || [];
          const seen = new Set<string>();
          const uniqueSubjects: string[] = [];
          (Array.isArray(data) ? data : []).forEach((s: any) => {
            const name = String(s.subject_name || s.name || '').trim();
            const lower = name.toLowerCase();
            if (name && !seen.has(lower)) {
              seen.add(lower);
              uniqueSubjects.push(name);
            }
          });
          this.paperSubjectsList = uniqueSubjects.sort((a, b) => a.localeCompare(b));
          this.lastLoadedPaperSubjectInstId = instId;
        },
        error: () => {
          this.paperSubjectsList = [];
          this.lastLoadedPaperSubjectInstId = null;
        },
      });
  }

  loadPaperScheduledTests() {
    const instituteId = this.selectedInstituteId || this.userFilters.institute_id || this.getLoggedInInstituteId();
    if (!instituteId && this.isSuperAdmin) {
      this.paperMasterExams = [];
      this.filteredPaperMastersList = [];
      this.paperSchedulesList = [];
      this.paperSubjectsList = [];
      return;
    }
    this.loadingPaperSchedules = true;

    // Load active subjects directly from Subject Master API (GET /get-subject-list)
    this.loadPaperSubjects(instituteId);

    const paperSchedParams: any = { summary_only: 'true' };
    if (instituteId) paperSchedParams.institute_id = instituteId;
    if (this.userFilters.country_id) paperSchedParams.country_id = this.userFilters.country_id;
    if (this.userFilters.city_id) paperSchedParams.city_id = this.userFilters.city_id;

    const masterExamParams: any = { test_mode: 'paper', summary_only: '1' };
    if (instituteId) masterExamParams.institute_id = instituteId;
    if (this.userFilters.country_id) masterExamParams.country = this.userFilters.country_id;
    if (this.userFilters.city_id) masterExamParams.city = this.userFilters.city_id;

    forkJoin({
      schedulesRes: this.http.get<any>(`${API_BASE}/get-paper-schedules`, { params: paperSchedParams }).pipe(catchError(() => of([]))),
      mastersRes: this.http.get<any>(`${API_BASE}/get-exams-details`, { params: masterExamParams }).pipe(catchError(() => of([])))
    }).subscribe({
      next: ({ schedulesRes, mastersRes }: { schedulesRes: any; mastersRes: any }) => {
        this.loadingPaperSchedules = false;
        const rawSched = Array.isArray(schedulesRes?.data) ? schedulesRes.data : (Array.isArray(schedulesRes) ? schedulesRes : []);
        const rawMasters = Array.isArray(mastersRes?.data) ? mastersRes.data : (Array.isArray(mastersRes) ? mastersRes : []);

        // 1. Separate master question papers (Exams where test_mode = 'paper')
        const masters: any[] = [];
        const seenMasterIds = new Set<string>();
        rawMasters.forEach((m: any) => {
          const mid = String(m.exam_id || m.test_id || m.id || '').trim();
          const mTitle = String(m.title || m.name || m.exam_name || '').trim();
          if (mid && !seenMasterIds.has(mid)) {
            seenMasterIds.add(mid);
            masters.push({
              ...m,
              exam_id: mid,
              id: mid,
              title: mTitle || 'Paper Question',
              name: mTitle || 'Paper Question',
              subject_name: (m.subject_name || '').trim(),
              total_marks: m.total_marks || null,
              total_questions: m.total_questions || null,
              created_date: m.created_date || null
            });
          }
        });
        this.paperMasterExams = masters;

        // 2. Separate published schedules (PaperSchedules)
        const schedules: any[] = [];
        const seenSchedIds = new Set<string>();
        rawSched.forEach((s: any) => {
          const sid = String(s.schedule_id || s.test_id || s.id || '').trim();
          const title = String(s.title || s.paper_title || s.schedule_name || s.name || '').trim();
          if (sid && !seenSchedIds.has(sid)) {
            seenSchedIds.add(sid);
            schedules.push({
              ...s,
              schedule_id: sid,
              id: sid,
              exam_id: String(s.exam_id || s.master_exam_id || '').trim(),
              title: title || 'Paper Schedule',
              subject_name: (s.subject_name || '').trim(),
              total_marks: s.total_marks || null,
              total_questions: s.total_questions || null,
              start_time: s.start_time || s.created_date || null
            });
          }
        });
        this.paperSchedulesList = schedules;

        this.filterPaperSchedules(this.paperSearchQuery);
      },
      error: () => {
        this.loadingPaperSchedules = false;
        this.paperMasterExams = [];
        this.filteredPaperMastersList = [];
        this.paperSchedulesList = [];
      }
    });
  }

  onPaperSubjectChange(subj?: string): void {
    if (subj !== undefined) {
      this.selectedPaperSubject = subj;
    }
    if (this.selectedPaperSubject && this.userFilters.schedule_id) {
      const curr = (this.paperMasterExams || []).find(
        (p: any) => String(p.exam_id) === String(this.userFilters.schedule_id)
      );
      if (curr && curr.subject_name && curr.subject_name.toLowerCase() !== this.selectedPaperSubject.toLowerCase()) {
        this.userFilters.schedule_id = '';
        this.selectedPaperMaster = null;
        this.selectedPaperExamId = '';
        this.selectedPaperQuestionTitle = '';
        this.selectedPaperSchedule = null;
      }
    }
    this.filterPaperSchedules(this.paperSearchQuery);
  }

  filterPaperSchedules(search: string) {
    this.paperSearchQuery = search || '';
    const q = (search || '').toLowerCase().trim();
    const subj = (this.selectedPaperSubject || '').toLowerCase().trim();

    // 1. Prepare selected department/class keys (IDs and names)
    const selDepts = (
      Array.isArray(this.userFilters.department_id)
        ? this.userFilters.department_id
        : [this.userFilters.department_id]
    )
      .filter(Boolean)
      .map((v: any) => String(v).toLowerCase().trim());

    const hasDeptFilter = selDepts.length > 0 && !this.isAllDepartmentsSelected();
    const matchingDeptKeys = new Set<string>();
    if (hasDeptFilter) {
      selDepts.forEach((val: string) => matchingDeptKeys.add(val));
      (this.departmentRawList || []).forEach((d: { id: string; name: string }) => {
        const dId = d.id.toLowerCase();
        const dName = d.name.toLowerCase();
        if (selDepts.includes(dId) || selDepts.includes(dName)) {
          matchingDeptKeys.add(dId);
          matchingDeptKeys.add(dName);
        }
      });
      (this.teamList || []).forEach((t: any) => {
        const dId = String(t.department_id || '').toLowerCase();
        const dName = String(t.department_name || '').toLowerCase();
        if (selDepts.includes(dId) || selDepts.includes(dName)) {
          matchingDeptKeys.add(dId);
          matchingDeptKeys.add(dName);
        }
      });
    }

    // 2. Prepare selected team/section keys (IDs and names)
    const selTeams: string[] = (
      Array.isArray(this.userFilters.teams_id)
        ? this.userFilters.teams_id
        : [this.userFilters.teams_id]
    )
      .filter(Boolean)
      .map((v: any) => String(v).toLowerCase().trim());

    const hasTeamFilter = selTeams.length > 0 && !this.isAllTeamsSelected();
    const matchingTeamKeys = new Set<string>();
    if (hasTeamFilter) {
      selTeams.forEach((val: string) => matchingTeamKeys.add(val));
      (this.teamList || []).forEach((t: any) => {
        const tId = String(t.id || t.team_id || '').toLowerCase();
        const tName = String(t.name || t.team_name || '').toLowerCase();
        if (selTeams.includes(tId) || selTeams.includes(tName)) {
          matchingTeamKeys.add(tId);
          matchingTeamKeys.add(tName);
        }
      });
    }

    // 3. Prepare date boundaries
    const createdAfterStr = this.userFilters.created_after ? String(this.userFilters.created_after).slice(0, 10) : '';
    const createdBeforeStr = this.userFilters.created_before ? String(this.userFilters.created_before).slice(0, 10) : '';

    this.filteredPaperMastersList = (this.paperMasterExams || []).filter((m) => {
      // Subject check
      if (subj && (m.subject_name || '').toLowerCase().trim() !== subj) {
        return false;
      }

      const schedulesForExam = (this.paperSchedulesList || []).filter(
        (s: any) => String(s.exam_id) === String(m.exam_id)
      );

      // Class / Department check
      if (hasDeptFilter) {
        const examDepts = Array.isArray(m.departments) ? m.departments.map((d: any) => String(d).toLowerCase().trim()) : [];
        if (m.department_id) examDepts.push(String(m.department_id).toLowerCase().trim());
        const masterMatchesDept = examDepts.some((d: string) => matchingDeptKeys.has(d));

        const schedMatchesDept = schedulesForExam.some((s: any) => {
          const sDepts = Array.isArray(s.departments) ? s.departments.map((d: any) => String(d).toLowerCase().trim()) : [];
          if (s.department_id) sDepts.push(String(s.department_id).toLowerCase().trim());
          return sDepts.some((d: string) => matchingDeptKeys.has(d));
        });

        if (!masterMatchesDept && !schedMatchesDept) {
          return false;
        }
      }

      // Section / Team check
      if (hasTeamFilter) {
        const examTeams = Array.isArray(m.teams) ? m.teams.map((t: any) => String(t).toLowerCase().trim()) : [];
        if (m.team_id) examTeams.push(String(m.team_id).toLowerCase().trim());
        const masterMatchesTeam = examTeams.some((t: string) => matchingTeamKeys.has(t));

        const schedMatchesTeam = schedulesForExam.some((s: any) => {
          const sTeams = Array.isArray(s.teams) ? s.teams.map((t: any) => String(t).toLowerCase().trim()) : [];
          if (s.team_id) sTeams.push(String(s.team_id).toLowerCase().trim());
          return sTeams.some((t: string) => matchingTeamKeys.has(t));
        });

        if (!masterMatchesTeam && !schedMatchesTeam) {
          return false;
        }
      }

      // Date check
      if (createdAfterStr || createdBeforeStr) {
        const mDate = m.created_date ? String(m.created_date).slice(0, 10) : '';
        let dateMatches = true;
        if (createdAfterStr && mDate && mDate < createdAfterStr) dateMatches = false;
        if (createdBeforeStr && mDate && mDate > createdBeforeStr) dateMatches = false;

        const schedMatchesDate = schedulesForExam.some((s: any) => {
          const sDate = (s.start_time || s.exam_date || s.created_date || '').slice(0, 10);
          if (!sDate) return false;
          if (createdAfterStr && sDate < createdAfterStr) return false;
          if (createdBeforeStr && sDate > createdBeforeStr) return false;
          return true;
        });

        if (!dateMatches && !schedMatchesDate) {
          return false;
        }
      }

      // Search text check
      if (!q) return true;
      return (
        (m.title || '').toLowerCase().includes(q) ||
        (m.subject_name || '').toLowerCase().includes(q) ||
        (m.name || '').toLowerCase().includes(q)
      );
    });

    // If currently selected test is excluded by the new filters, clear it
    if (this.userFilters.schedule_id) {
      const isStillPresent = this.filteredPaperMastersList.some(
        (pm: any) => String(pm.exam_id) === String(this.userFilters.schedule_id)
      );
      if (!isStillPresent) {
        this.userFilters.schedule_id = '';
      }
    }
  }

  formatPaperScheduleDate(dateStr: any): string {
    if (!dateStr) return '—';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return String(dateStr);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric'
      }) + ', ' + d.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return String(dateStr);
    }
  }

  applyPaperFiltersPanel() {
    if (!this.selectedInstituteId && !this.userFilters.institute_id) {
      this._snack.open('Please select an Institute first', 'Close', { duration: 3000 });
      return;
    }

    if (!this.isGlobalInstituteActive && this.userFilters.institute_id) {
      if (this.selectedInstituteId !== this.userFilters.institute_id) {
        this.selectedInstituteId = this.userFilters.institute_id;
        const found = this.institutes.find((i) => i.id === this.selectedInstituteId);
        if (found) {
          try {
            this.instituteCtrl.setValue(found as any);
          } catch (e) {}
        }
        try {
          this.loadDepartmentList(this.selectedInstituteId);
          this.loadTeamsList(this.selectedInstituteId);
          this.loadCampusList(this.selectedInstituteId);
        } catch (e) {}
      }
    }

    const selectedVal = String(this.userFilters.schedule_id || '').trim();

    if (!selectedVal) {
      this.testNameError = true;
      this._snack.open('Paper Test is mandatory. Please select a Paper Test.', 'Close', { duration: 4000 });
      return;
    }
    this.testNameError = false;

    const pm = (this.paperMasterExams || []).find(
      (m: any) =>
        String(m.exam_id || m.id) === selectedVal ||
        String(m.title || '').toLowerCase() === selectedVal.toLowerCase()
    );

    if (pm) {
      this.selectedPaperMaster = pm;
      this.selectedPaperExamId = String(pm.exam_id || pm.id);
      this.selectedPaperQuestionTitle = pm.title || 'Paper Test';
      this.selectedTestTitle = pm.title || '';
      this.selectedDateRangeTestTitle = pm.title || '';
      this.paperSubjectName = pm.subject_name || '';
      this.paperTotalMarks = pm.total_marks || null;
      this.paperTotalQuestions = pm.total_questions || null;
    } else {
      this.selectedPaperQuestionTitle = selectedVal;
      this.selectedTestTitle = selectedVal;
      this.selectedDateRangeTestTitle = selectedVal;
      this.selectedPaperExamId = selectedVal;
      this.paperSubjectName = '';
    }

    this.selectedExam = null;
    this.selectedScheduleDate = null;
    this.selectedScheduleId = '';
    this.availableSchedulesOnDate = [];
    this.selectedPaperSchedule = null;

    this.updateHighlightedDates();

    this.questionCurrentPage = 1;
    this.currentPage = 1;
    this.reportsApplied = false;
    this.hasAppliedFilters = true;

    this.closeFiltersOverlay();
  }

  loadPaperAnalytics() {
    if (!this.selectedPaperSchedule && !this.selectedExam) return;
    const isDateRange = this.selectionMode === 'daterange' || !!this.selectedExam?.isDateRange;
    const schedId = String(this.selectedPaperSchedule?.schedule_id || this.selectedExam?.schedule_id || '');
    if (!isDateRange && !schedId) return;

    const currentKey = this.getFilterCacheKey();
    this.loadingAnalytics = true;
    const params: any = {
      test_mode: 'paper'
    };
    if (!isDateRange && schedId) {
      params.schedule_id = schedId;
    }
    if (isDateRange) {
      delete params.schedule_id;
      const title = this.selectedExam?.title || this.selectedPaperQuestionTitle || this.selectedTestTitle || '';
      if (title) params.test_title = title;
      const exId = this.selectedPaperExamId || this.selectedExam?.exam_id;
      if (exId) params.exam_id = exId;
      if (this.selectedExam?.start_date || this.dateRangeStart) {
        params.start_date = this.selectedExam?.start_date || this.formatDateToYYYYMMDD(this.dateRangeStart);
      }
      if (this.selectedExam?.end_date || this.dateRangeEnd) {
        params.end_date = this.selectedExam?.end_date || this.formatDateToYYYYMMDD(this.dateRangeEnd);
      }
    }
    const instId = this.selectedInstituteId || this.userFilters.institute_id;
    if (instId) params.institute_id = instId;

    this.http.get<any>(`${API_BASE}/get-exam-analytics`, { params }).subscribe({
      next: (res: any) => {
        this.loadingAnalytics = false;
        const body = res || {};
        const payload = body.data || body;
        this.categoryAnalytics = Array.isArray(payload.category_report) ? payload.category_report : [];
        this.questionSummary = Array.isArray(payload.question_summary) ? payload.question_summary : [];
        this.wrongDistribution = Array.isArray(payload.wrong_answer_distribution) ? payload.wrong_answer_distribution : [];
        this.loadedAnalyticsCacheKey = currentKey;
        this.questionCurrentPage = 1;
        this._applyLoadedCategoryFilter();
      },
      error: (err: any) => {
        this.loadingAnalytics = false;
        console.error('Failed to load paper analytics', err);
        this.categoryAnalytics = [];
        this.questionSummary = [];
        this.filteredQuestionSummary = [];
        this.wrongDistribution = [];
      }
    });
  }

  loadPaperUserReport(page: number = 1) {
    if (!this.selectedPaperSchedule && !this.selectedExam) return;
    const isDateRange = this.selectionMode === 'daterange' || !!this.selectedExam?.isDateRange;
    const schedId = String(this.selectedPaperSchedule?.schedule_id || this.selectedExam?.schedule_id || '');
    if (!isDateRange && !schedId) return;

    this.currentPage = page || 1;
    this.loadingUserReport = true;

    const params: any = {
      test_mode: 'paper',
      page: String(this.currentPage),
      page_size: String(this.pageSize)
    };
    if (!isDateRange && schedId) {
      params.schedule_id = schedId;
    }
    if (isDateRange) {
      delete params.schedule_id;
      const title = this.selectedExam?.title || this.selectedPaperQuestionTitle || this.selectedTestTitle || '';
      if (title) params.test_title = title;
      const exId = this.selectedPaperExamId || this.selectedExam?.exam_id;
      if (exId) params.exam_id = exId;
      if (this.selectedExam?.start_date || this.dateRangeStart) {
        params.start_date = this.selectedExam?.start_date || this.formatDateToYYYYMMDD(this.dateRangeStart);
      }
      if (this.selectedExam?.end_date || this.dateRangeEnd) {
        params.end_date = this.selectedExam?.end_date || this.formatDateToYYYYMMDD(this.dateRangeEnd);
      }
    }
    const instId = this.selectedInstituteId || this.userFilters.institute_id;
    if (instId) params.institute_id = instId;
    if (this.searchQuery) params.q = this.searchQuery;
    if (this.userFilters.country_id) params.country_id = this.userFilters.country_id;
    if (this.userFilters.city_id) params.city_id = this.userFilters.city_id;
    if (this.userFilters.campus_id) params.campus_id = this.userFilters.campus_id;
    if (Array.isArray(this.userFilters.department_id) && this.userFilters.department_id.length) {
      params.department_id = this.userFilters.department_id.join(',');
    } else if (typeof this.userFilters.department_id === 'string' && this.userFilters.department_id) {
      params.department_id = this.userFilters.department_id;
    }
    if (Array.isArray(this.userFilters.teams_id) && this.userFilters.teams_id.length) {
      params.team_id = this.userFilters.teams_id.join(',');
    } else if (typeof this.userFilters.teams_id === 'string' && this.userFilters.teams_id) {
      params.team_id = this.userFilters.teams_id;
    }
    if (this.userFilters.active_status) params.active_status = this.userFilters.active_status;
    if (this.userSortColumn) {
      params.sort_by = this.userSortColumn;
      params.order = this.userSortDirection;
    }

    this.http.get<any>(`${API_BASE}/get-exam-user-report`, { params }).subscribe({
      next: (res: any) => {
        this.loadingUserReport = false;
        const body = res || {};
        const payload = body.data || body;
        if (payload && Array.isArray(payload.items)) {
          this.userReportData = payload.items;
          this.userReportTotal = Number(payload.total ?? payload.items.length);
        } else if (Array.isArray(payload)) {
          this.userReportData = payload;
          this.userReportTotal = payload.length;
        } else {
          this.userReportData = [];
          this.userReportTotal = 0;
        }
      },
      error: (err: any) => {
        this.loadingUserReport = false;
        console.error('Failed to load paper user report', err);
        this.userReportData = [];
        this.userReportTotal = 0;
      }
    });
  }

  openPaperStudentEvaluation(row: any) {
    if (!row) return;
    const scheduleId = String(row.schedule_id || this.selectedPaperSchedule?.schedule_id || this.selectedExam?.schedule_id || '');
    const userId = String(row.user_id || row.student_id || '');
    if (!scheduleId || !userId) return;

    sessionStorage.setItem('test_eval_exam_id', scheduleId);
    sessionStorage.setItem('test_eval_user_id', userId);
    sessionStorage.setItem('test_eval_student', JSON.stringify({
      user_id: userId,
      attempt_id: row.attempt_id || '',
      name: row.student_name || 'Student',
      rollNo: row.roll_no || '',
      marks: row.marks_obtained != null ? row.marks_obtained : '',
      status: 'Evaluated'
    }));
    sessionStorage.setItem('test_eval_meta', JSON.stringify({
      subject: this.paperSubjectName || '',
      title: this.selectedPaperQuestionTitle || '',
      totalMarks: row.total_marks || this.paperTotalMarks || 0,
      totalQuestions: this.paperTotalQuestions || 0
    }));

    const queryParams: any = {
      exam_id: scheduleId,
      user_id: userId,
      from_report: 'true',
      open_sheet: 'true'
    };
    if (row.attempt_id) {
      queryParams.attempt_id = String(row.attempt_id);
      sessionStorage.setItem('test_eval_attempt_id', String(row.attempt_id));
    }

    const urlTree = this.router.createUrlTree(['/test-evaluation'], { queryParams });
    const fullUrl = window.location.origin + this.router.serializeUrl(urlTree);
    window.open(fullUrl, '_blank');
  }

  applyFiltersPanel() {
    if (this.activeReportType === 'paper') {
      this.applyPaperFiltersPanel();
      return;
    }
    if (!this.selectedInstituteId && !this.userFilters.institute_id) {
      this._snack.open('Please select an Institute first', 'Close', { duration: 3000 });
      return;
    }

    if (!this.isGlobalInstituteActive && this.userFilters.institute_id) {
      if (this.selectedInstituteId !== this.userFilters.institute_id) {
        this.selectedInstituteId = this.userFilters.institute_id;
        const found = this.institutes.find((i) => i.id === this.selectedInstituteId);
        if (found) {
          try {
            this.instituteCtrl.setValue(found as any);
          } catch (e) {}
        }
        try {
          this.loadDepartmentList(this.selectedInstituteId);
        } catch (e) {}
        try {
          this.loadTeamsList(this.selectedInstituteId);
        } catch (e) {}
        try {
          this.loadCampusList(this.selectedInstituteId);
        } catch (e) {}
      }
    }

    const selectedVal = String(this.userFilters.schedule_id || '').trim();

    if (!selectedVal) {
      this.testNameError = true;
      this._snack.open('Test Name is mandatory. Please select a Test Name.', 'Close', { duration: 4000 });
      return;
    }
    this.testNameError = false;

    const selectedTest = (this.allTests || []).find(
        (t: any) =>
          String(this.getScheduleValue(t)) === selectedVal ||
          String(t.schedule_id || t.id || t.scheduleId || t.exam_id) === selectedVal ||
          this.getTestTitle(t).toLowerCase() === selectedVal.toLowerCase()
      ) || (this.allSchedules || []).find(
        (s: any) =>
          String(this.getScheduleValue(s)) === selectedVal ||
          String(s.schedule_id || s.id || s.scheduleId || s.exam_id) === selectedVal ||
          this.getTestTitle(s).toLowerCase() === selectedVal.toLowerCase()
      );

    const title = selectedTest ? this.getTestTitle(selectedTest) : selectedVal;
    this.selectedTestTitle = title;
    this.selectedDateRangeTestTitle = title;
    this.selectedExam = null;
    this.selectedScheduleDate = null;
    this.selectedScheduleId = '';
    this.availableSchedulesOnDate = [];

    this.onTestTitleSelect(title);

    this.questionCurrentPage = 1;
    this.currentPage = 1;

    if (this.selectedExam || this.selectedTestTitle) {
      this.reportsApplied = true;
      this.hasAppliedFilters = true;
      if (this.activeMainTabIndex === 0) {
        this.loadAnalytics();
      } else {
        this.loadUserReport(1);
      }
    }

    this.closeFiltersOverlay();
  }

  refreshTestReports() {
    this.hasAppliedFilters = false;
    this.selectedExam = null;
    this.selectedInstitutes = []; // <-- Clear selected institute dropdown array
    this.instituteFilterSearch = '';
    this.departmentFilterSearch = '';
    this.teamFilterSearch = '';

    if (!this.isSuperAdmin) {
      const userInstId = this.getLoggedInInstituteId();
      this.selectedInstituteId = userInstId ? String(userInstId) : null;
      this.userFilters.institute_id = userInstId ? String(userInstId) : '';
      if (userInstId) {
        this.selectedInstitutes = [String(userInstId)];
      }
      try {
        if (this.selectedInstituteId) {
          const found = this.institutes.find((i) => String(i.id) === String(this.selectedInstituteId));
          this.instituteCtrl.setValue(found || null);
        }
      } catch (e) {}
      try {
        this.loadDepartmentList(this.selectedInstituteId);
        this.loadTeamsList(this.selectedInstituteId);
        this.loadCampusList(this.selectedInstituteId);
      } catch (e) {}
    } else if (this.isGlobalInstituteActive && this.globalContextService.activeInstituteId) {
      this.selectedInstituteId = this.globalContextService.activeInstituteId;
      this.userFilters.institute_id = this.globalContextService.activeInstituteId;
      this.selectedInstitutes = [this.globalContextService.activeInstituteId];
      try {
        const found = this.institutes.find((i) => String(i.id) === String(this.selectedInstituteId));
        this.instituteCtrl.setValue(found || null);
      } catch (e) {}
      try {
        this.loadDepartmentList(this.selectedInstituteId);
        this.loadTeamsList(this.selectedInstituteId);
        this.loadCampusList(this.selectedInstituteId);
      } catch (e) {}
    } else {
      this.selectedInstituteId = null;
      this.userFilters.institute_id = '';
      try {
        this.instituteCtrl.setValue(null);
      } catch (e) {}
    }

    // Reset all filter controls
    this.userFilters.country_id = '';
    this.userFilters.city_id = '';
    this.userFilters.industry = '';
    this.userFilters.sector = '';
    this.userFilters.campus_id = '';
    this.userFilters.department_id = [];
    this.userFilters.teams_id = [];
    this.userFilters.schedule_id = '';
    this.userFilters.active_status = '';
    this.userFilters.created_after = null;
    this.userFilters.created_before = null;
    this.userFilters.created_by_me = false;
    this.userFilters.joined_after = null;
    this.userFilters.joined_before = null;
    this.selectedCountries = [];
    this.cities = [];
    this.selectedCities = [];
    this.citySearch = '';
    this.testNameError = false;

    Object.keys(this.searchQueries).forEach((k) => (this.searchQueries[k] = ''));

    try {
      this.examCtrl.setValue(null);
    } catch (e) {}

    // Reset scheduled tests list and report tables
    this.allTests = [];
    this.uniqueTestNames = [];
    this.selectedTestTitle = '';
    this.selectedScheduleDate = null;
    this.highlightedDatesSet.clear();
    this.availableSchedulesOnDate = [];
    this.selectedScheduleId = '';
    this.selectionMode = 'schedule';
    this.selectedDateRangeTestTitle = '';
    this.dateRangeStart = null;
    this.dateRangeEnd = null;
    this.scheduledTestsMessage = '';
    this.reportsApplied = false;
    this.appliedFilters = null;
    this.userReportData = [];
    this.userReportTotal = 0;
    this.categoryAnalytics = [];
    this.questionSummary = [];
    this.wrongDistribution = [];
    this.resetDescriptiveAiState();

    // Reset paper reports state
    this.selectedPaperMaster = null;
    this.selectedPaperExamId = '';
    this.selectedPaperSchedule = null;
    this.selectedPaperQuestionTitle = '';
    this.selectedPaperSubject = '';
    this.lastLoadedPaperSubjectInstId = null;
    this.paperSubjectName = '';
    this.paperScheduleDateDisplay = '';
    this.paperScheduleDisplayLabel = '';
    this.paperTotalMarks = null;
    this.paperTotalQuestions = null;
    this.paperSearchQuery = '';

    // Reload tests for the active institute / context
    if (this.activeReportType === 'paper') {
      this.loadPaperScheduledTests();
    } else {
      this.loadScheduledTest();
    }
  }

  resetFiltersAndReload() {
    this.refreshTestReports();
    this.closeFiltersOverlay();
  }

  displayTest = (exam: any): string => {
    return this.getTestTitle(exam);
  };

  compareExamIds = (o1: any, o2: any): boolean => {
    if (o1 === o2) return true;
    if (!o1 || !o2) return false;
    const v1 = typeof o1 === 'object' ? (o1.exam_id || o1.schedule_id || o1.id || '') : o1;
    const v2 = typeof o2 === 'object' ? (o2.exam_id || o2.schedule_id || o2.id || '') : o2;
    return String(v1).trim().toLowerCase() === String(v2).trim().toLowerCase();
  };

  onTestFilterSelected(val: any) {
    this.searchQueries.schedule = '';
    const rawVal = typeof val === 'object' && val !== null ? (val.schedule_id || val.id || val.scheduleId || val.exam_id || val.title || '') : val;
    const valStr = String(rawVal || '').trim();

    if (!valStr) {
      this.selectedTestTitle = '';
      this.selectedDateRangeTestTitle = '';
      this.selectedExam = null;
      this.userFilters.schedule_id = '';
      this.selectedScheduleDate = null;
      this.highlightedDatesSet.clear();
      this.availableSchedulesOnDate = [];
      this.selectedScheduleId = '';
      this.resetDescriptiveAiState();
      return;
    }

    if (this.activeReportType === 'paper') {
      const pm = (this.paperMasterExams || []).find(
        (m: any) =>
          String(m.exam_id || m.id) === valStr ||
          String(m.title || '').toLowerCase() === valStr.toLowerCase()
      );
      if (pm) {
        this.selectedPaperMaster = pm;
        this.selectedPaperExamId = String(pm.exam_id || pm.id);
        this.selectedPaperQuestionTitle = pm.title || 'Paper Test';
        this.selectedTestTitle = pm.title || '';
        this.selectedDateRangeTestTitle = pm.title || '';
        this.paperSubjectName = pm.subject_name || '';
        this.paperTotalMarks = pm.total_marks || null;
        this.paperTotalQuestions = pm.total_questions || null;
        this.selectedExam = null;
        this.selectedScheduleDate = null;
        this.selectedScheduleId = '';
        this.availableSchedulesOnDate = [];
        this.selectedPaperSchedule = null;
        this.userFilters.schedule_id = this.selectedPaperExamId;
        this.updateHighlightedDates();
        return;
      }
    }

    const found = (this.allTests || []).find(
      (t: any) =>
        String(this.getScheduleValue(t)) === valStr ||
        String(t.schedule_id || t.id || t.scheduleId || t.exam_id) === valStr ||
        this.getTestTitle(t).toLowerCase() === valStr.toLowerCase()
    ) || (this.allSchedules || []).find(
      (s: any) =>
        String(this.getScheduleValue(s)) === valStr ||
        String(s.schedule_id || s.id || s.scheduleId || s.exam_id) === valStr ||
        this.getTestTitle(s).toLowerCase() === valStr.toLowerCase()
    );

    const title = found ? this.getTestTitle(found) : valStr;
    this.selectedTestTitle = title;
    this.selectedDateRangeTestTitle = title;
    this.userFilters.schedule_id = valStr;
    this.onTestTitleSelect(title);
  }

  onTestAutocompleteSelected(exam: any) {
    this.selectedExam = exam;
    this.resetDescriptiveAiState();
    if (exam) {
      this.userFilters.schedule_id = String(exam.schedule_id || exam.id || exam.scheduleId || '');
    }
    this.questionCurrentPage = 1;
    if (this.activeMainTabIndex === 0) {
      this.loadAnalytics();
    } else if (this.activeMainTabIndex === 1) {
      this.loadUserReport(1);
    }
  }
  closeUserFilter() {
    this.userFilterOpen = false;
  }

  private loadInstitutes() {
    const url = this.isSuperAdmin ? `${API_BASE}/get-institutes` : `${API_BASE}/get-institute-list`;
    const params: any = {};
    if (this.selectedCountries && this.selectedCountries.length) {
      params.country = this.selectedCountries.join(',');
    } else if (this.userFilters.country_id) {
      params.country = this.userFilters.country_id;
    }
    if (this.selectedCities && this.selectedCities.length) {
      params.city = this.selectedCities.join(',');
    } else if (this.userFilters.city_id) {
      params.city = this.userFilters.city_id;
    }
    if (this.userFilters.industry) params.industry = this.userFilters.industry;
    if (this.userFilters.sector) params.sector = this.userFilters.sector;

    this.institutesLoading = true;
    this.http.get<any>(url, { params: Object.keys(params).length ? params : undefined }).subscribe({
      next: (res: any) => {
        this.institutesLoading = false;
        const list = Array.isArray(res) ? res : res?.data || res?.institutes || [];
        this.institutes = (list || [])
          .map((i: any) => ({
            id: String(i.institute_id || i.id || i._id || ''),
            institute_id: String(i.institute_id || i.id || i._id || ''),
            name: i.name || i.institute_name || i.institute || i.short_name || 'Institute',
            short_name: i.short_name || '',
            industry_type: i.industry_type || i.industry || i.industry_name || '',
            industry_sector: i.industry_sector || i.sector || i.sector_name || '',
            country: i.country || i.country_name || i.country_code || '',
            city: i.city || i.city_name || i.city_code || '',
          }))
          .filter((i: any) => !!i.id);

        const available = this.filteredInstitutesList;
        if (
          this.userFilters.institute_id &&
          !available.some((i: any) => String(i.id) === String(this.userFilters.institute_id))
        ) {
          this.onInstituteChange('');
        }

        try {
          this.filteredInstitutes$ = this.instituteCtrl.valueChanges.pipe(
            startWith(''),
            map((val: any) => {
              const q = (typeof val === 'string' ? val : val?.name || '').toLowerCase();
              return (this.filteredInstitutesList || []).filter((it: any) =>
                (it.name || '').toLowerCase().includes(q)
              );
            })
          );
        } catch (e) {
          this.filteredInstitutes$ = of(this.filteredInstitutesList || []);
        }

        const globalInstId = this.globalContextService.activeInstituteId;
        const userInstId =
          this.auth.currentUserValue?.institute_id ||
          sessionStorage.getItem('global_institute_id') ||
          sessionStorage.getItem('institute_id') ||
          sessionStorage.getItem('instituteId') ||
          localStorage.getItem('institute_id');

        if (globalInstId) {
          this.isGlobalInstituteActive = true;
          this.selectedInstituteId = String(globalInstId);
          this.userFilters.institute_id = String(globalInstId);
          this.onInstituteChange(String(globalInstId));
        } else if (!this.isSuperAdmin) {
          const defaultInstId = userInstId
            ? String(userInstId)
            : this.institutes && this.institutes.length > 0
              ? this.institutes[0].id
              : '';
          if (defaultInstId) {
            this.selectedInstituteId = defaultInstId;
            this.userFilters.institute_id = defaultInstId;
            this.onInstituteChange(defaultInstId);
          }
        } else if (this.userFilters.institute_id) {
          this.selectedInstituteId = this.userFilters.institute_id;
          this.onInstituteChange(this.userFilters.institute_id);
        } else if (!this.userFilters.institute_id) {
          this.isGlobalInstituteActive = false;
          this.selectedInstituteId = null;
        }

        if (this.selectedInstituteId) {
          const selected = this.institutes.find((i) => i.id === this.selectedInstituteId);
          if (selected) {
            try {
              this.instituteCtrl.setValue(selected as any);
            } catch (e) {}
          }
        }
      },
      error: (err: any) => {
        this.institutesLoading = false;
        console.warn('Failed to load institutes for exam reports', err);
      },
    });
  }

  onInstituteSelected(inst: any) {
    if (!inst) return;
    this.selectedInstituteId = inst.id;
    this.userFilters.institute_id = inst.id;
    this.resetSelectedExam();
    try {
      this.loadDepartmentList(this.selectedInstituteId);
    } catch (e) {}
    try {
      this.loadTeamsList(this.selectedInstituteId);
    } catch (e) {}
    try {
      this.loadCampusList(this.selectedInstituteId);
    } catch (e) {}
    try {
      this.loadCountries();
    } catch (e) {}
    if (this.activeReportType === 'paper') {
      this.loadPaperScheduledTests();
    } else {
      this.loadScheduledTest();
    }
  }

  displayInstitute(i: any) {
    return i ? i.name : '';
  }
  onInstituteChange(id: string | null) {
    this.selectedInstituteId = id;
    if (this.isSuperAdmin && id && this.institutes && this.institutes.length) {
      const selectedInst: any = this.institutes.find((inst: any) => String(inst.id || inst.institute_id) === String(id));
      if (selectedInst) {
        if (selectedInst.allow_online_test !== undefined && selectedInst.allow_online_test !== null) {
          this.allowOnlineTest = !!selectedInst.allow_online_test;
        }
        if (selectedInst.allow_paper_test !== undefined && selectedInst.allow_paper_test !== null) {
          this.allowPaperTest = !!selectedInst.allow_paper_test;
        }
        if (!this.allowOnlineTest && this.allowPaperTest) {
          this.activeReportType = 'paper';
        } else if (this.allowOnlineTest && !this.allowPaperTest) {
          this.activeReportType = 'online';
        }
      }
    }
    if (id) {
      this.userFilters.institute_id = id;
    } else {
      this.userFilters.institute_id = '';
      if (!this.userFilters.campus_id) {
        this.userFilters.department_id = [];
        this.userFilters.teams_id = [];
      }
    }
    this.resetSelectedExam();
    try {
      this.loadDepartmentList(this.selectedInstituteId);
    } catch (e) {}
    try {
      this.loadTeamsList(this.selectedInstituteId);
    } catch (e) {}
    try {
      this.loadCampusList(this.selectedInstituteId);
    } catch (e) {}
    try {
      this.loadCountries();
    } catch (e) {}
    if (this.activeReportType === 'paper') {
      this.loadPaperScheduledTests();
    } else {
      this.loadScheduledTest();
    }
  }

  loadCountries() {
    const url = this.isSuperAdmin ? `${API_BASE}/get-institutes` : `${API_BASE}/get-institute-list`;
    this.countriesLoading = true;
    this.http.get<any>(url).subscribe({
      next: (instRes: any) => {
        try {
          const institutes = Array.isArray(instRes?.data)
            ? instRes.data
            : Array.isArray(instRes)
              ? instRes
              : [];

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

              if (countryName && String(countryName).trim()) {
                const cleanName = String(countryName).trim();
                const cleanCode = String(countryCode || cleanName).trim();
                registeredCountries.push({
                  code: cleanCode,
                  name: cleanName,
                });
              }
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
        } finally {
          this.countriesLoading = false;
        }
      },
      error: () => {
        this.countriesLoading = false;
        this.countries = [];
      },
    });
  }

  onCountryChange() {
    this.cities = [];
    this.selectedCities = [];
    this.userFilters.city_id = '';
    const selectedCountryCodes =
      this.selectedCountries && this.selectedCountries.length
        ? this.selectedCountries
        : this.userFilters.country_id
          ? [this.userFilters.country_id]
          : [];

    if (!selectedCountryCodes.length) {
      this.loadInstitutes();
      return;
    }

    const toTitleCase = (str: string) =>
      str
        ? str
            .trim()
            .replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.slice(1).toLowerCase())
        : '';

    const selectedCountryKeys = selectedCountryCodes.map((c) =>
      String(c).trim().toLowerCase()
    );

    const url = this.isSuperAdmin ? `${API_BASE}/get-institutes` : `${API_BASE}/get-institute-list`;
    this.citiesLoading = true;
    this.http.get<any>(url).subscribe({
      next: (res: any) => {
        try {
          const institutes = Array.isArray(res?.data)
            ? res.data
            : Array.isArray(res)
              ? res
              : [];
          const uniqueSet = new Map<string, { code: string; name: string }>();

          institutes.forEach((inst: any) => {
            const locations = [
              inst,
              ...(Array.isArray(inst?.campuses) ? inst.campuses : []),
            ];

            locations.forEach((loc: any) => {
              if (!loc) return;
              const rawCountry = loc?.country;
              const cId = String(
                loc?.country_id ||
                  loc?.country_code ||
                  (typeof rawCountry === 'object'
                    ? rawCountry?.country_id ||
                      rawCountry?.id ||
                      rawCountry?.country_code ||
                      rawCountry?.code
                    : rawCountry) ||
                  ''
              )
                .trim()
                .toLowerCase();

              const cName = String(
                loc?.country_name ||
                  (typeof rawCountry === 'object'
                    ? rawCountry?.country_name || rawCountry?.name || rawCountry?.country
                    : rawCountry) ||
                  ''
              )
                .trim()
                .toLowerCase();

              const matchesCountry = selectedCountryKeys.some(
                (key) =>
                  key === cId ||
                  key === cName ||
                  (cName && cName.includes(key)) ||
                  (cId && key.includes(cId))
              );

              if (matchesCountry) {
                const cityName =
                  loc?.city_name ||
                  loc?.city?.city_name ||
                  loc?.city?.name ||
                  (typeof loc?.city === 'string' ? loc.city : '');
                if (cityName && String(cityName).trim()) {
                  const formatted = toTitleCase(String(cityName).trim());
                  if (formatted && !uniqueSet.has(formatted.toLowerCase())) {
                    uniqueSet.set(formatted.toLowerCase(), {
                      code: formatted,
                      name: formatted,
                    });
                  }
                }
              }
            });
          });

          this.cities = Array.from(uniqueSet.values()).sort((a, b) =>
            a.name.localeCompare(b.name)
          );
        } catch (e) {
          this.cities = [];
        } finally {
          this.citiesLoading = false;
          this.loadInstitutes();
        }
      },
      error: () => {
        this.citiesLoading = false;
        this.cities = [];
        this.loadInstitutes();
      },
    });
  }

  get filteredCities(): Array<{ code: string; name: string }> {
    const term = (this.citySearch || '').trim().toLowerCase();
    let list = this.cities || [];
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

  onCityFilterChange() {
    this.loadInstitutes();
  }

  loadDepartmentList(instituteId: string | null) {
    this.departmentList = [];
    if (!instituteId) {
      this.departmentsLoading = false;
      return;
    }
    this.departmentsLoading = true;
    const url = `${API_BASE}/get-department-list?institute_id=${encodeURIComponent(instituteId)}`;
    this.http.get<any>(url).subscribe({
      next: (res: any) => {
        this.departmentsLoading = false;
        const arr = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        this.departmentRawList = arr.map((d: any) => ({
          id: String(d.department_id || d.id || d.name || '').trim(),
          name: String(d.name || d.department_name || d.department || '').trim()
        }));
        this.departmentList = arr
          .map((d: any) => (d.name || d.department_name || d.department || d).toString())
          .filter((s: any) => !!s);
      },
      error: (err: any) => {
        this.departmentsLoading = false;
        console.warn('Failed to load department list', err);
        this.departmentList = [];
        this.departmentRawList = [];
      },
    });
  }

  loadTeamsList(instituteId: string | null) {
    this.teamList = [];
    if (!instituteId) {
      this.teamsLoading = false;
      return;
    }
    this.teamsLoading = true;
    const url = `${API_BASE}/get-teams-list?institute_id=${encodeURIComponent(instituteId)}`;
    this.http.get<any>(url).subscribe({
      next: (res: any) => {
        this.teamsLoading = false;
        const arr = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        this.teamList = arr
          .map((t: any) => ({
            id: t.team_id || t.id || t.teamId || (t.name || t.team_name || t.team || t).toString(),
            name: (t.name || t.team_name || t.team || t).toString(),
            department_id: t.department_id || t.departmentId || t.dept_id || null,
            department_name: t.department_name || t.department || null,
          }))
          .filter((s: any) => !!s.name);
      },
      error: (err: any) => {
        this.teamsLoading = false;
        console.warn('Failed to load teams list', err);
        this.teamList = [];
      },
    });
  }

  loadCampusList(instituteId: string | null) {
    this.campusList = [];
    if (!instituteId) {
      this.campusLoading = false;
      return;
    }
    this.campusLoading = true;
    const url = `${API_BASE}/get-campus-list?institute_id=${encodeURIComponent(instituteId)}`;
    this.http.get<any>(url).subscribe({
      next: (res: any) => {
        this.campusLoading = false;
        console.debug('[TestReports] get-campus-list response for', instituteId, res);
        const arr = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        this.campusList = arr
          .map((c: any) => (c.name || c.campus_name || c.campus || c).toString())
          .filter((s: any) => !!s);
      },
      error: (err: any) => {
        this.campusLoading = false;
        console.warn('Failed to load campus list', err);
        this.campusList = [];
      },
    });
  }

  private resetSelectedExam(): void {
    this.selectedExam = null;
    this.examCtrl.setValue('');
    this.selectedTestTitle = '';
    this.selectedScheduleDate = null;
    this.highlightedDatesSet.clear();
    this.availableSchedulesOnDate = [];
    this.selectedScheduleId = '';
    this.allTests = [];
    this.filteredTests$ = of([]);
    this.userReportData = [];
    this.userReportTotal = 0;
    this.categoryAnalytics = [];
    this.questionSummary = [];
    this.wrongDistribution = [];
  }

  getLoggedInInstituteId(): string {
    if (this.selectedInstituteId) return this.selectedInstituteId;
    if (this.userFilters.institute_id) return this.userFilters.institute_id;
    if (this.globalContextService.activeInstituteId) return this.globalContextService.activeInstituteId;
    if (this.auth.currentUserValue?.institute_id) return String(this.auth.currentUserValue.institute_id);

    const keys = ['user_profile', 'user', 'user_info', 'currentUser'];
    for (const key of keys) {
      const raw = sessionStorage.getItem(key) || localStorage.getItem(key);
      if (raw) {
        try {
          const u = JSON.parse(raw);
          const iid = u?.institute_id || u?.instituteId || u?.inst_id || u?.institute?.id || u?.institute?.institute_id;
          if (iid) return String(iid);
        } catch (e) {}
      }
    }
    return (
      sessionStorage.getItem('global_institute_id') ||
      sessionStorage.getItem('institute_id') ||
      sessionStorage.getItem('instituteId') ||
      localStorage.getItem('institute_id') ||
      ''
    );
  }

  loadScheduledTest() {
    const instituteId = this.getLoggedInInstituteId();
    if (!instituteId && this.isSuperAdmin) {
      this.resetSelectedExam();
      this.scheduledTestsMessage = 'Select an institute to load tests.';
      return;
    }
    if (instituteId && !this.selectedInstituteId) {
      this.selectedInstituteId = instituteId;
      this.userFilters.institute_id = instituteId;
    }

    const requestId = ++this.scheduledTestsRequestId;
    this.scheduledTestsLoading = true;
    this.scheduledTestsMessage = '';

    const params: any = {};
    if (instituteId) params.institute_id = instituteId;
    if (this.userFilters.country_id) params.country_id = this.userFilters.country_id;
    if (this.userFilters.city_id) params.city_id = this.userFilters.city_id;
    if (this.userFilters.industry) params.industry = this.userFilters.industry;
    if (this.userFilters.sector) params.sector = this.userFilters.sector;

    const examsListUrl = `${API_BASE}/get-exams-list`;
    const schedulesUrl = `${API_BASE}/get-exam-schedule-details`;

    forkJoin({
      manageTests: this.http.get<any>(examsListUrl, { params }).pipe(catchError(() => of([]))),
      schedules: this.http.get<any>(schedulesUrl, { params }).pipe(catchError(() => of([]))),
    }).subscribe({
      next: (res: { manageTests: any; schedules: any }) => {
        if (requestId !== this.scheduledTestsRequestId) return;
        try {
          const rawExams = Array.isArray(res.manageTests?.data)
            ? res.manageTests.data
            : Array.isArray(res.manageTests)
            ? res.manageTests
            : [];
          const rawSchedules = Array.isArray(res.schedules?.data)
            ? res.schedules.data
            : Array.isArray(res.schedules?.schedules)
            ? res.schedules.schedules
            : Array.isArray(res.schedules)
            ? res.schedules
            : [];

          // Save schedules for date & slot selection
          this.allSchedules = rawSchedules || [];

          // Save master tests for Test Name dropdown (Step 1)
          const uniqueMap = new Map<string, any>();
          rawExams.forEach((x: any) => {
            const title = this.getTestTitle(x);
            if (title && !uniqueMap.has(title.toLowerCase())) {
              uniqueMap.set(title.toLowerCase(), {
                id: x.exam_id || x.test_id || x.id,
                schedule_id: x.exam_id || x.test_id || x.id,
                exam_id: x.exam_id || x.test_id || x.id,
                title: title,
                name: title,
                raw: x,
              });
            }
          });

          // Master exams list (excluding schedules)
          this.allTests = Array.from(uniqueMap.values());
          this.updateUniqueTestNames();
          this.scheduledTestsMessage = this.allTests.length ? '' : 'No tests found for this institute.';

          try {
            this.filteredTests$ = this.examCtrl.valueChanges.pipe(
              startWith(''),
              map((val: any) => {
                const q = (typeof val === 'string' ? val : this.getTestTitle(val)).toLowerCase();
                return (this.allTests || []).filter((it: any) =>
                  this.getTestTitle(it).toLowerCase().includes(q)
                );
              })
            );
          } catch (e) {
            this.filteredTests$ = of(this.allTests || []);
          }
        } catch (e) {
          this.allTests = [];
          this.filteredTests$ = of([]);
          this.scheduledTestsMessage = 'Unable to parse tests.';
        }
        this.scheduledTestsLoading = false;
      },
      error: (err: any) => {
        if (requestId !== this.scheduledTestsRequestId) return;
        this.allTests = [];
        this.filteredTests$ = of([]);
        this.scheduledTestsLoading = false;
        this.scheduledTestsMessage = 'Tests could not be loaded. Use Refresh to try again.';
      },
    });
  }

  ngOnInit(): void {
    try {
      this.pageMeta.setMeta('Test Reports', 'Reports for scheduled tests');
    } catch (e) {}

    try {
      const u = JSON.parse(sessionStorage.getItem('user') || sessionStorage.getItem('user_profile') || '{}');
      if (u) {
        if (u.allow_online_test !== undefined && u.allow_online_test !== null) {
          this.allowOnlineTest = !!u.allow_online_test;
        }
        if (u.allow_paper_test !== undefined && u.allow_paper_test !== null) {
          this.allowPaperTest = !!u.allow_paper_test;
        }
      }
      if (!this.allowOnlineTest && this.allowPaperTest) {
        this.activeReportType = 'paper';
      } else if (this.allowOnlineTest && !this.allowPaperTest) {
        this.activeReportType = 'online';
      }
    } catch (e) {}

    try {
      this.route.queryParams.subscribe((params) => {
        if (
          params['open_sheet'] === 'true' ||
          params['answer_sheet'] === 'true' ||
          (params['user_id'] && params['auto_open'] === 'true')
        ) {
          const userId = params['user_id'];
          const scheduleId = params['scheduler_id'] || params['schedule_id'];
          const userName = params['student_name'] || params['user_name'] || null;
          if (userId) {
            this.isStandaloneAnswerSheet = true;
            if (userName) {
              try {
                document.title = `${userName} - Answer Sheet`;
              } catch (e) {}
            }
            const fakeRow = {
              user_id: userId,
              student_id: userId,
              schedule_id: scheduleId,
              student_name: userName,
            };
            this.openUserReview(fakeRow);
          }
        }
      });
    } catch (e) {}

    try {
      // Listen for mark updates saved in other tabs (Answer Sheet tab)
      window.addEventListener('storage', (ev: StorageEvent) => {
        if (ev.key === 'exam_report_marks_updated' && !this.isStandaloneAnswerSheet) {
          this.refreshUserReportTable();
        }
      });
      window.addEventListener('focus', () => {
        if (!this.isStandaloneAnswerSheet) {
          const lastUpdated = Number(localStorage.getItem('exam_report_marks_updated') || 0);
          if (lastUpdated > 0 && Date.now() - lastUpdated < 120000) {
            localStorage.removeItem('exam_report_marks_updated');
            this.refreshUserReportTable();
          }
        }
      });
    } catch (e) {}

    const userInstId = this.getLoggedInInstituteId();
    if (!this.isSuperAdmin && userInstId) {
      this.selectedInstituteId = String(userInstId);
      this.userFilters.institute_id = String(userInstId);
      try {
        this.loadDepartmentList(this.selectedInstituteId);
        this.loadTeamsList(this.selectedInstituteId);
        this.loadCampusList(this.selectedInstituteId);
      } catch (e) {}
    }

    this.loadInstitutes();
    try {
      this.loadCountries();
    } catch (e) {}
    this.loadScheduledTest();

    try {
      const sub = this.globalContextService.activeInstitute$.subscribe((context: any) => {
        if (context && context.institute_id) {
          this.isGlobalInstituteActive = true;
          this.selectedInstituteId = context.institute_id;
          this.userFilters.institute_id = context.institute_id;
          const found = this.institutes.find((i) => i.id === context.institute_id) || {
            id: context.institute_id,
            name: context.institute_name,
          };
          try {
            this.instituteCtrl.setValue(found as any);
          } catch (e) {}
          this.onInstituteChange(context.institute_id);
        } else {
          this.isGlobalInstituteActive = false;
        }
      });
      if (!this._subs) {
        this._subs = sub;
      } else {
        this._subs.add(sub);
      }
    } catch (e) {}
  }

  getOptionLetter(i: number): string {
    try {
      return String.fromCharCode(65 + (Number(i) || 0));
    } catch (e) {
      return '' + i;
    }
  }

  getScheduleValue(exam: any): string {
    if (!exam) return '';
    return String(exam.schedule_id || exam.id || exam.scheduleId || exam.exam_id || exam.title || '');
  }

  openFiltersOverlay() {
    if (!this.filtersBtn) return;
    if (this.filtersOverlayRef) {
      try {
        this.filtersOverlayRef.dispose();
      } catch (e) {}
      this.filtersOverlayRef = null;
    }

    this.userFilters.institute_id = this.selectedInstituteId || '';
    if (this.activeReportType === 'paper') {
      if (!this.paperSchedulesList || !this.paperSchedulesList.length) {
        this.loadPaperScheduledTests();
      }
      if (!this.paperSubjectsList || !this.paperSubjectsList.length) {
        this.loadPaperSubjects();
      }
      const masterExamId = String(
        this.selectedPaperExamId ||
        this.selectedPaperMaster?.exam_id ||
        this.selectedPaperMaster?.id ||
        this.selectedPaperSchedule?.exam_id ||
        ''
      ).trim();
      this.userFilters.schedule_id = masterExamId;

      if (!this.selectedPaperSubject && (this.paperSubjectName || this.selectedPaperMaster?.subject_name)) {
        this.selectedPaperSubject = (this.paperSubjectName || this.selectedPaperMaster?.subject_name || '').trim();
      }
      this.filterPaperSchedules(this.paperSearchQuery);
    } else if (this.selectedExam) {
      const examTitle = this.getTestTitle(this.selectedExam);
      const examId = String(
        this.selectedExam.schedule_id || this.selectedExam.id || this.selectedExam.scheduleId || this.selectedExam.exam_id || ''
      );
      const matched = (this.allTests || []).find(
        (t) =>
          (examId && String(t.schedule_id || t.id || t.scheduleId || t.exam_id) === examId) ||
          (examTitle && this.getTestTitle(t).toLowerCase() === examTitle.toLowerCase())
      );
      if (matched) {
        this.userFilters.schedule_id = this.getScheduleValue(matched);
      } else {
        this.userFilters.schedule_id = examId || examTitle || '';
      }
    } else if (this.selectedTestTitle) {
      const matched = (this.allTests || []).find(
        (t) => this.getTestTitle(t).toLowerCase() === this.selectedTestTitle.toLowerCase()
      );
      if (matched) {
        this.userFilters.schedule_id = this.getScheduleValue(matched);
      } else {
        this.userFilters.schedule_id = this.selectedTestTitle;
      }
    } else {
      this.userFilters.schedule_id = '';
    }
    Object.keys(this.searchQueries).forEach((k) => {
      this.searchQueries[k] = '';
    });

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

  closeFiltersOverlay() {
    if (this.filtersOverlayRef) {
      try {
        this.filtersOverlayRef.dispose();
      } catch (e) {}
      this.filtersOverlayRef = null;
    }
  }

  ngOnDestroy(): void {
    try {
      this._subs?.unsubscribe();
    } catch (e) {}
    try {
      this.closeFiltersOverlay();
    } catch (e) {}
    try {
      this.loading.hide();
    } catch (e) {}
  }

  onTabChange(event: any) {
    const idx = event.index;
    if (this.activeReportType === 'paper') {
      if (!this.selectedPaperSchedule && !this.selectedExam) {
        return;
      }
      if (idx === 0) {
        this.loadPaperAnalytics();
      } else if (idx === 1) {
        this.loadPaperUserReport(1);
      }
      return;
    }
    if (!this.selectedExam && !this.selectedTestTitle) {
      return;
    }
    const currentKey = this.getFilterCacheKey();
    if (idx === 0) {
      if (this.loadedAnalyticsCacheKey === currentKey && this.categoryAnalytics && this.categoryAnalytics.length) {
        return;
      }
      this.loadAnalytics();
    } else if (idx === 1) {
      if (this.loadedUserReportCacheKey === currentKey && this.userReportData && this.userReportData.length) {
        return;
      }
      this.loadUserReport(1);
    }
  }

  loadUserReport(page: number = 1, isSilent: boolean = false) {
    if (!this.selectedExam && !this.selectedTestTitle) return;
    this.currentPage = page || 1;
    const currentKey = this.getFilterCacheKey();
    const params: any = {
      page: String(this.currentPage),
      page_size: String(this.pageSize),
    };
    if (this.selectedInstituteId || this.userFilters.institute_id) {
      params.institute_id = this.selectedInstituteId || this.userFilters.institute_id;
    }
    if (this.selectedExam?.isDateRange || this.selectionMode === 'daterange') {
      params.test_title = this.selectedExam?.title || this.selectedDateRangeTestTitle || this.selectedTestTitle;
      if (this.selectedExam?.start_date || this.dateRangeStart) {
        params.start_date = this.selectedExam?.start_date || this.formatDateToYYYYMMDD(this.dateRangeStart);
      }
      if (this.selectedExam?.end_date || this.dateRangeEnd) {
        params.end_date = this.selectedExam?.end_date || this.formatDateToYYYYMMDD(this.dateRangeEnd);
      }
    } else {
      const schedId = String(
        this.selectedExam?.schedule_id || this.selectedExam?.id || this.selectedExam?.scheduleId || this.selectedScheduleId || ''
      );
      if (schedId) {
        params.schedule_id = schedId;
      }
      if (this.selectedTestTitle || this.selectedExam?.title) {
        params.test_title = this.selectedExam?.title || this.selectedTestTitle;
      }
    }
    if (this.searchQuery) params.q = this.searchQuery;
    if (this.userFilters.country_id) params.country_id = this.userFilters.country_id;
    if (this.userFilters.city_id) params.city_id = this.userFilters.city_id;
    if (this.userFilters.campus_id) params.campus_id = this.userFilters.campus_id;
    if (Array.isArray(this.userFilters.department_id) && this.userFilters.department_id.length) {
      params.department_id = this.userFilters.department_id.join(',');
    } else if (
      typeof this.userFilters.department_id === 'string' &&
      this.userFilters.department_id
    ) {
      params.department_id = this.userFilters.department_id;
    }
    if (Array.isArray(this.userFilters.teams_id) && this.userFilters.teams_id.length) {
      params.team_id = this.userFilters.teams_id.join(',');
    } else if (typeof this.userFilters.teams_id === 'string' && this.userFilters.teams_id) {
      params.team_id = this.userFilters.teams_id;
    }
    if (this.userFilters.active_status) params.active_status = this.userFilters.active_status;
    if (this.userSortColumn) {
      params.sort_by = this.userSortColumn;
      params.order = this.userSortDirection;
    }
    const afterDate = this.userFilters.created_after || this.userFilters.joined_after;
    if (afterDate)
      params.created_after = afterDate instanceof Date ? afterDate.toISOString() : afterDate;
    const beforeDate = this.userFilters.created_before || this.userFilters.joined_before;
    if (beforeDate)
      params.created_before = beforeDate instanceof Date ? beforeDate.toISOString() : beforeDate;
    if (this.userFilters.created_by_me) params.created_by_me = 'true';

    if (!isSilent) {
      this.loadingUserReport = true;
    }

    this.http.get<any>(`${API_BASE}/get-exam-user-report`, { params }).subscribe({
      next: (res: any) => {
        console.debug('[TestReports] get-exam-user-report response:', res);
        try {
          const body = res || {};
          const payload = body.data || body;
          if (payload && Array.isArray(payload.items)) {
            this.userReportData = payload.items;
            this.userReportTotal = Number(
              payload.total ?? payload.count ?? (payload.items || []).length
            );
          } else if (Array.isArray(payload)) {
            this.userReportData = payload;
            this.userReportTotal = this.userReportData.length;
          } else {
            this.userReportData = [];
            this.userReportTotal = 0;
          }
          this.loadedUserReportCacheKey = currentKey;
        } catch (e) {
          console.warn('Error parsing user report response', e);
          this.userReportData = [];
          this.userReportTotal = 0;
        } finally {
          this.loadingUserReport = false;
        }
      },
      error: (err: any) => {
        console.error('[TestReports] Failed to load user report', err);
        this.userReportData = [];
        this.userReportTotal = 0;
        this.loadingUserReport = false;
      },
      complete: () => {
        this.loadingUserReport = false;
      },
    });
  }

  prevPage() {
    if (this.currentPage > 1) {
      if (this.activeReportType === 'paper') {
        this.loadPaperUserReport(this.currentPage - 1);
      } else {
        this.loadUserReport(this.currentPage - 1);
      }
    }
  }
  nextPage() {
    const totalPages = Math.ceil((this.userReportTotal || 0) / this.pageSize);
    if (this.currentPage < totalPages) {
      if (this.activeReportType === 'paper') {
        this.loadPaperUserReport(this.currentPage + 1);
      } else {
        this.loadUserReport(this.currentPage + 1);
      }
    }
  }

  get questionTotalPages(): number {
    return Math.ceil(this.activeQuestionCount / this.questionPageSize) || 1;
  }

  get paginatedQuestionSummary(): any[] {
    const list =
      this.filteredQuestionSummary && this.filteredQuestionSummary.length
        ? this.filteredQuestionSummary
        : this.questionSummary || [];
    const startIndex = (this.questionCurrentPage - 1) * this.questionPageSize;
    return list.slice(startIndex, startIndex + this.questionPageSize);
  }

  prevQuestionPage() {
    if (this.questionCurrentPage > 1) this.questionCurrentPage--;
  }
  nextQuestionPage() {
    if (this.questionCurrentPage < this.questionTotalPages) this.questionCurrentPage++;
  }

  private parseDateUTC(dateLike: any): Date {
    if (!dateLike) return new Date(NaN);
    if (dateLike instanceof Date) return dateLike;
    if (typeof dateLike === 'number') return new Date(dateLike > 1e12 ? dateLike : dateLike * 1000);
    const s = String(dateLike).trim();
    if (/^\d+$/.test(s)) {
      const n = Number(s);
      return new Date(n > 1e12 ? n : n * 1000);
    }
    if (/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(s)) {
      return new Date(s.replace(' ', 'T') + 'Z');
    }
    return new Date(s);
  }

  formatDateShort(dateLike: any): string {
    if (!dateLike) return '-';
    try {
      const d = this.parseDateUTC(dateLike);
      if (isNaN(d.getTime())) return String(dateLike);
      const formatter = new Intl.DateTimeFormat('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        timeZone: 'Asia/Kolkata',
      });
      const parts = formatter.formatToParts(d);
      const getPart = (t: string) => parts.find((p) => p.type === t)?.value || '';
      return `${getPart('day')}-${getPart('month')}-${getPart('year')}`;
    } catch (e) {
      return String(dateLike);
    }
  }

  formatAttemptDateTime(v: any): string {
    if (!v) return '—';
    try {
      const d = this.parseDateUTC(v);
      if (isNaN(d.getTime())) return String(v);

      const formatter = new Intl.DateTimeFormat('en-IN', {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: 'Asia/Kolkata',
      });
      const parts = formatter.formatToParts(d);
      const getPart = (t: string) => parts.find((p) => p.type === t)?.value || '';
      return `${getPart('weekday')}, ${getPart('day')} ${getPart('month')} ${getPart('year')} ${getPart('hour')}:${getPart('minute')}`;
    } catch (e) {
      return String(v);
    }
  }

  formatAttemptDuration(att: any): string {
    if (!att) return '0:00:00';
    if (att.time_taken) return String(att.time_taken).split('.')[0];
    if (att.timeTaken) return String(att.timeTaken).split('.')[0];
    if (att.duration) return String(att.duration);
    const start = att.started_date || att.started_at || att.start_time;
    const end = att.submitted_date || att.submitted_at || att.end_time;
    if (start && end) {
      const s = new Date(start).getTime();
      const e = new Date(end).getTime();
      if (!isNaN(s) && !isNaN(e) && e >= s) {
        const totalSecs = Math.floor((e - s) / 1000);
        const hrs = Math.floor(totalSecs / 3600);
        const mins = Math.floor((totalSecs % 3600) / 60);
        const secs = totalSecs % 60;
        return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
      }
    }
    return '0:00:00';
  }

  exportUserCSV() {
    if (!this.displayedUserReportData || !this.displayedUserReportData.length) return;
    const isPaper = this.activeReportType === 'paper';
    const headers = isPaper
      ? ['Student Name', 'TEST DATE', 'PERCENTAGE', 'RESULT', 'MANUAL REVIEW']
      : [
          'Student Name',
          'TEST DATE',
          'PERCENTAGE',
          'RESULT',
          'RETEST DATE',
          'RETEST %',
          'RETEST RESULT',
          'MANUAL REVIEW',
        ];
    const rows = this.displayedUserReportData.map((r: any) => {
      if (isPaper) {
        return [
          r.student_name,
          this.formatDateShort(r.test_taken_date),
          r.percentage !== null && r.percentage !== undefined ? `${r.percentage}%` : '',
          this.formatResult(r.result),
          r.manual_review || '-',
        ];
      }
      return [
        r.student_name,
        this.formatDateShort(r.test_taken_date),
        r.percentage !== null && r.percentage !== undefined ? `${r.percentage}%` : '',
        this.formatResult(r.result),
        r.retest_date ? this.formatDateShort(r.retest_date) : '-',
        r.retest_percentage !== null && r.retest_percentage !== undefined ? `${r.retest_percentage}%` : '-',
        r.retest_result || '-',
        r.manual_review || '-',
      ];
    });
    const csv = [
      headers.join(','),
      ...rows.map((r) => r.map((v: any) => `"${String(v || '').replace(/"/g, '""')}"`).join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `exam_user_report_${this.selectedExam ? this.selectedExam.schedule_id || this.selectedExam.id || 'report' : 'report'}.csv`;
    document.body.appendChild(a);
    a.click();
    URL.revokeObjectURL(url);
  }

  analyticsSearchQuery = '';

  onAnalyticsSearchInput() {
    // Trigger UI updates for filtered analytics search
  }

  get filteredCategoryAnalytics(): any[] {
    if (!this.categoryAnalytics) return [];
    if (!this.analyticsSearchQuery || !this.analyticsSearchQuery.trim()) {
      return this.categoryAnalytics;
    }
    const q = this.analyticsSearchQuery.trim().toLowerCase();
    return this.categoryAnalytics.filter((c: any) => {
      const name = (c.category_name || c.name || '').toLowerCase();
      const type = (c.category_type || c.type || '').toLowerCase();
      return name.includes(q) || type.includes(q);
    });
  }

  exportAnalyticsCSV() {
    const dataToExport = this.filteredCategoryAnalytics;
    if (!dataToExport || !dataToExport.length) return;
    const isPaper = this.activeReportType === 'paper';
    const headers = isPaper
      ? [
          'Question Bank',
          'Type',
          'Questions',
          'Users Attempted',
          'Total Attempts',
          'Mistakes',
          'Error %'
        ]
      : [
          'Question Bank',
          'Type',
          'Questions',
          'Users Attempted',
          'First Attempt',
          'Second Attempt',
          'Total Attempts',
          'Mistakes',
          'Error %'
        ];
    const rows = dataToExport.map((c: any) =>
      isPaper
        ? [
            c.category_name || c.name || '',
            this.formatCategoryType(c.category_type || c.type),
            c.total_questions || c.questions_count || 0,
            c.no_of_students || c.users_attempted || 0,
            c.total_attempts || 0,
            c.wrong_answers || c.mistakes || c.wrong_count || 0,
            `${c.error_percentage || c.error_pct || 0}%`
          ]
        : [
            c.category_name || c.name || '',
            this.formatCategoryType(c.category_type || c.type),
            c.total_questions || c.questions_count || 0,
            c.no_of_students || c.users_attempted || 0,
            c.first_attempt_count || 0,
            c.second_attempt_count || 0,
            c.total_attempts || 0,
            c.wrong_answers || c.mistakes || c.wrong_count || 0,
            `${c.error_percentage || c.error_pct || 0}%`
          ]
    );
    const csv = [
      headers.join(','),
      ...rows.map((r) => r.map((v: any) => `"${String(v || '').replace(/"/g, '""')}"`).join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics_report_${this.selectedExam ? this.selectedExam.schedule_id || this.selectedExam.id || 'report' : 'report'}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  loadAnalytics() {
    if (!this.selectedExam && !this.selectedTestTitle) return;
    const currentKey = this.getFilterCacheKey();
    const params: any = {};
    if (this.selectedInstituteId || this.userFilters.institute_id) {
      params.institute_id = this.selectedInstituteId || this.userFilters.institute_id;
    }
    if (this.selectedExam?.isDateRange || this.selectionMode === 'daterange') {
      params.test_title = this.selectedExam?.title || this.selectedDateRangeTestTitle || this.selectedTestTitle;
      if (this.selectedExam?.start_date || this.dateRangeStart) {
        params.start_date = this.selectedExam?.start_date || this.formatDateToYYYYMMDD(this.dateRangeStart);
      }
      if (this.selectedExam?.end_date || this.dateRangeEnd) {
        params.end_date = this.selectedExam?.end_date || this.formatDateToYYYYMMDD(this.dateRangeEnd);
      }
    } else {
      const schedId = String(
        this.selectedExam?.schedule_id || this.selectedExam?.id || this.selectedExam?.scheduleId || this.selectedScheduleId || ''
      );
      if (schedId) {
        params.schedule_id = schedId;
      }
      if (this.selectedTestTitle || this.selectedExam?.title) {
        params.test_title = this.selectedExam?.title || this.selectedTestTitle;
      }
    }

    this.loadingAnalytics = true;
    this.http.get<any>(`${API_BASE}/get-exam-analytics`, { params }).subscribe({
      next: (res: any) => {
        console.debug('[TestReports] get-exam-analytics response:', res);
        try {
          const body = res || {};
          const payload = body.data || body;
          this.categoryAnalytics = Array.isArray(payload.category_report)
            ? payload.category_report
            : payload.category_report || payload.categories || [];
          this.questionSummary = Array.isArray(payload.question_summary)
            ? payload.question_summary
            : payload.question_summary || payload.questions || [];
          this.wrongDistribution = Array.isArray(payload.wrong_answer_distribution)
            ? payload.wrong_answer_distribution
            : payload.wrong_answer_distribution || payload.distribution || [];
          this.loadedAnalyticsCacheKey = currentKey;
          this.questionCurrentPage = 1;
          const descTypes = this.descriptiveQuestionTypes;
          this._applyLoadedCategoryFilter();

          // Trigger descriptive AI analysis if a descriptive category is active or present in this test
          let targetDescCatId: string | null = null;
          if (this._activeCategoryId) {
            const activeCat = (this.categoryAnalytics || []).find((c: any) => String(c.category_id || c.id || c._id || '') === String(this._activeCategoryId));
            if (activeCat) {
              const aType = String(activeCat.category_type || activeCat.type || activeCat.question_type || '').toLowerCase();
              const aName = String(activeCat.category_name || activeCat.name || '').toLowerCase();
              if (descTypes.includes(aType) || descTypes.some(t => aName.includes(t))) {
                targetDescCatId = String(this._activeCategoryId);
              }
            }
          }

          if (!targetDescCatId) {
            const foundDescCat = (this.categoryAnalytics || []).find((c: any) => {
              const cType = String(c.category_type || c.type || c.question_type || '').toLowerCase();
              const cName = String(c.category_name || c.name || '').toLowerCase();
              return descTypes.includes(cType) || descTypes.some(t => cName.includes(t));
            });
            if (foundDescCat) {
              targetDescCatId = String(foundDescCat.category_id || foundDescCat.id || foundDescCat._id || '');
            }
          }

          if (targetDescCatId) {
            this.loadDescriptiveAiAnalysis(targetDescCatId);
          } else {
            this.descriptiveQualitySummary = null;
            this.subtopicPerformanceList = [];
            this.descriptiveAiLoading = false;
          }
        } catch (e) {
          console.error('[TestReports] Error parsing analytics response', e);
          this.categoryAnalytics = [];
          this.questionSummary = [];
          this.wrongDistribution = [];
        } finally {
          this.loadingAnalytics = false;
        }
      },
      error: (err: any) => {
        console.error('[TestReports] Failed to load analytics', err);
        this.categoryAnalytics = [];
        this.questionSummary = [];
        this.wrongDistribution = [];
        this.loadingAnalytics = false;
      },
      complete: () => {
        this.loadingAnalytics = false;
      },
    });
  }

  isTextQuestion(question?: any): boolean {
    const q = question || this.selectedQuestionForWrongSummary;
    if (!q) return false;
    const qType = String(
      q.question_type ||
      q.answer_type ||
      q.type ||
      ''
    ).trim().toLowerCase();

    if (
      qType === 'choose' ||
      qType === 'single' ||
      qType === 'multi' ||
      qType === 'multiple' ||
      qType === 'choice' ||
      qType.includes('choice') ||
      qType.includes('choose') ||
      qType.includes('single') ||
      qType.includes('multi')
    ) {
      return false;
    }

    return (
      qType === 'fill' ||
      qType === 'descriptive' ||
      qType === 'description' ||
      qType === 'subjective' ||
      qType === 'essay' ||
      qType === 'paragraph' ||
      qType.includes('fill') ||
      qType.includes('descript') ||
      qType.includes('subjective') ||
      qType.includes('essay')
    );
  }

  openWrongAnswerSummary(question: any) {
    if (!question) return;
    this.selectedQuestionForWrongSummary = question;
    this.showWrongAnswerSummary = true;
    this.wrongAnswerSummaryLoading = true;
    this.aiInsights = null;
    this.aiClusters = [];
    this.expandedWrongAnswer = null;
    this.expandedResources = [];
    const qid = question.id || question.question_id || question.sno || question.qid || null;
    let entries: any[] = [];
    try {
      if (Array.isArray(this.wrongDistribution) && this.wrongDistribution.length) {
        const byQ = this.wrongDistribution.find(
          (d: any) => String(d.question_id || d.qid || d.id || d.sno || '') === String(qid)
        );
        if (byQ) {
          entries = byQ.wrong_answers || byQ.wrong || byQ.answers || byQ.distribution || [];
        } else {
          entries = (this.wrongDistribution || []).filter(
            (d: any) =>
              String(d.question_id || d.qid || d.schedule_question_id || '') === String(qid)
          );
        }
      }
    } catch (e) {
      entries = [];
    }

    this.selectedWrongAnswers = (entries || []).map((en: any, idx: number) => {
      if (typeof en === 'string') return { answer: en, count: null, pct: null };
      return {
        id: en.id || en._id || null,
        answer:
          en.option_text ||
          en.text ||
          en.wrong_answer ||
          en.name ||
          en.label ||
          en.option ||
          'Answer ' + (idx + 1),
        option_id: en.option_id || en.options_id || en.optionId || en.optionId || null,
        answer_id: en.answer_id || en.answerId || null,
        count: en.count || en.times || en.selected_count || en.selected || en.num || null,
        pct:
          en.pct ||
          en.percentage ||
          en.percent ||
          en.pct_str ||
          (en.count &&
          this.selectedQuestionForWrongSummary &&
          this.selectedQuestionForWrongSummary.attempts
            ? (
                (Number(en.count) / Number(this.selectedQuestionForWrongSummary.attempts || 1)) *
                100
              ).toFixed(0) + '%'
            : null),
      };
    });

    const targetQid = String(question.question_id || question.id || question.qid || '');
    const params: any = {
      question_id: targetQid,
    };
    const isPaper = this.activeReportType === 'paper' ||
                    this.selectedExam?.test_mode === 'paper' ||
                    !!this.selectedPaperSchedule;
    if (isPaper) {
      params.test_mode = 'paper';
    }
    const instId = this.selectedInstituteId || this.userFilters?.institute_id || this.selectedExam?.institute_id;
    if (instId) {
      params.institute_id = String(instId);
    }

    if (this.selectedExam?.isDateRange || this.selectionMode === 'daterange') {
      params.test_title = this.selectedExam?.title || this.selectedDateRangeTestTitle || this.selectedTestTitle;
      if (this.selectedExam?.start_date || this.dateRangeStart) {
        params.start_date = this.selectedExam?.start_date || this.formatDateToYYYYMMDD(this.dateRangeStart);
      }
      if (this.selectedExam?.end_date || this.dateRangeEnd) {
        params.end_date = this.selectedExam?.end_date || this.formatDateToYYYYMMDD(this.dateRangeEnd);
      }
    } else {
      params.schedule_id = String(this.selectedExam?.schedule_id || this.selectedExam?.id || '');
    }

    if (params.question_id) {
      this.http.get<any>(`${API_BASE}/get-question-wrong-answers`, { params }).subscribe({
        next: (res: any) => {
          this.wrongAnswerSummaryLoading = false;
          const body = res || {};
          const payload = body.data || body;
          if (payload?.question_details) {
            this.selectedQuestionForWrongSummary = {
              ...(this.selectedQuestionForWrongSummary || {}),
              ...payload.question_details
            };
          }
          if (payload?.ai_insights) {
            this.aiInsights = payload.ai_insights;
          }
          if (Array.isArray(payload?.ai_clusters)) {
            this.aiClusters = payload.ai_clusters;
          } else {
            this.aiClusters = [];
          }
          if (payload?.descriptive_analysis) {
            this.descriptiveAnalysisData = payload.descriptive_analysis;
            this.expandedDescriptiveCategories = {
              'relevant_but_incorrect': true,
              'completely_irrelevant_and_incorrect': false
            };
            const relCat = (this.descriptiveAnalysisData.categories || []).find((c: any) => c.key === 'relevant_but_incorrect');
            if (relCat && relCat.clusters && relCat.clusters.length > 0) {
              this.expandedDescriptiveClusters = {
                [relCat.clusters[0].cluster_id]: true
              };
            } else {
              this.expandedDescriptiveClusters = {};
            }
          } else {
            this.descriptiveAnalysisData = null;
          }
          if (Array.isArray(payload?.combinations)) {
            this.selectedWrongCombinations = payload.combinations;
          } else {
            this.selectedWrongCombinations = [];
          }
          const qType = String(
            this.selectedQuestionForWrongSummary?.question_type ||
            this.selectedQuestionForWrongSummary?.answer_type ||
            ''
          ).toLowerCase();
          const isMultiple = qType.includes('multiple') || qType.includes('multi') || qType.includes('select all');
          const isText = this.isTextQuestion(this.selectedQuestionForWrongSummary);

          if (isText && this.aiClusters && this.aiClusters.length) {
            this.selectedWrongAnswers = this.aiClusters.map((c: any) => ({
              ...c,
              answer: c.theme_name || 'Misconception Theme',
              count: c.count || 0,
              pct: c.pct || (c.percentage !== undefined ? c.percentage + '%' : null),
            }));
          } else if (isMultiple && payload?.combinations && payload.combinations.length) {
            this.selectedWrongAnswers = (payload.combinations || []).map((c: any) => ({
              answer: c.combination || c.text || 'Answer',
              count: c.count || 0,
              pct: c.pct || (c.percentage !== undefined ? c.percentage + '%' : null),
            }));
          } else {
            const dist = payload?.distribution || [];
            if (dist && dist.length) {
              this.selectedWrongAnswers = (dist || []).map((d: any) => ({
                answer: d.option_number ? String(d.option_number) : (d.option_text || d.option || d.answer || d.text || 'Answer'),
                option_id: d.option_id || d.options_id || d.optionId || null,
                answer_id: d.answer_id || d.answerId || null,
                option_number: d.option_number || null,
                count: d.count || d.selected_count || 0,
                pct: d.percentage !== undefined ? String(d.percentage) + '%' : d.pct || null,
              }));
            } else if (payload?.raw && payload.raw.length) {
              const raw = payload.raw;
              this.selectedWrongAnswers = (raw || []).map((r: any) => ({
                answer: r.text || r.option_text || 'Answer',
                count: r.count || 0,
                pct: r.pct || null,
              }));
            }
          }
        },
        error: (err: any) => {
          console.warn('Failed to load question wrong answers', err);
          this.wrongAnswerSummaryLoading = false;
        },
      });
      return;
    }

    this.wrongAnswerSummaryLoading = false;
  }

  closeWrongAnswerSummary() {
    this.showWrongAnswerSummary = false;
    this.wrongAnswerSummaryLoading = false;
    this.selectedQuestionForWrongSummary = null;
    this.selectedWrongAnswers = [];
    this.selectedWrongCombinations = [];
    this.aiInsights = null;
    this.aiClusters = [];
    this.descriptiveAnalysisData = null;
    this.expandedDescriptiveCategories = {};
    this.expandedDescriptiveClusters = {};
    this.expandedDescriptiveStudents = {};
    this.expandedWrongAnswer = null;
    this.expandedResources = [];
    this.wrongAnswerResourcesLoading = false;
  }

  toggleDescriptiveCategory(catKey: string) {
    this.expandedDescriptiveCategories[catKey] = !this.expandedDescriptiveCategories[catKey];
  }

  isDescriptiveCategoryExpanded(catKey: string): boolean {
    return !!this.expandedDescriptiveCategories[catKey];
  }

  toggleDescriptiveCluster(clusterId: string) {
    this.expandedDescriptiveClusters[clusterId] = !this.expandedDescriptiveClusters[clusterId];
  }

  isDescriptiveClusterExpanded(clusterId: string): boolean {
    return !!this.expandedDescriptiveClusters[clusterId];
  }

  toggleDescriptiveStudents(idKey: string) {
    this.expandedDescriptiveStudents[idKey] = !this.expandedDescriptiveStudents[idKey];
  }

  isDescriptiveStudentsExpanded(idKey: string): boolean {
    return !!this.expandedDescriptiveStudents[idKey];
  }

  formatThemeName(name: string): string {
    if (!name) return 'Student Understanding & Misconception';
    let clean = String(name).trim();
    clean = clean.replace(/^(Theme\s*\d*\s*:\s*)+/i, '');
    clean = clean.replace(/^(Response Pattern\s*\d*\s*:\s*)+/i, '');
    return clean || 'Student Understanding & Misconception';
  }

  isDescriptiveQuestion(question?: any): boolean {
    const q = question || this.selectedQuestionForWrongSummary;
    if (!q) return false;
    const qType = String(
      q.question_type ||
      q.questionType ||
      q.answer_type ||
      q.type ||
      ''
    ).trim().toLowerCase();

    return (
      qType === 'descriptive' ||
      qType === 'description' ||
      qType === 'subjective' ||
      qType === 'essay' ||
      qType === 'paragraph' ||
      qType === 'fill' ||
      qType.includes('descript') ||
      qType.includes('subjective') ||
      qType.includes('essay') ||
      qType.includes('fill')
    );
  }

  getQuestionTypeLabel(question?: any): string {
    const q = question || this.selectedQuestionForWrongSummary;
    if (!q) return 'descriptive';
    const qType = String(
      q.question_type ||
      q.questionType ||
      q.answer_type ||
      q.type ||
      ''
    ).trim().toLowerCase();

    if (qType === 'fill' || qType.includes('fill')) {
      return 'Fill in the blanks';
    }
    if (qType === 'descriptive' || qType.includes('descript') || qType === 'subjective' || qType === 'essay' || qType === 'paragraph') {
      return 'Descriptive';
    }
    if (qType === 'multi' || qType.includes('multi')) {
      return 'Multiple';
    }
    if (qType === 'single' || qType === 'choose' || qType.includes('choice')) {
      return 'Single';
    }
    return q.question_type || q.answer_type || q.type || 'descriptive';
  }

  getDescriptiveModalTitle(question?: any): string {
    const q = question || this.selectedQuestionForWrongSummary;
    const qType = String(
      q?.question_type ||
      q?.questionType ||
      q?.answer_type ||
      q?.type ||
      ''
    ).trim().toLowerCase();

    if (qType === 'fill' || qType.includes('fill')) {
      return 'Fill in the Blanks Answer Analysis & Occurrence Breakdown';
    }
    return 'Descriptive Answer Analysis & Occurrence Breakdown';
  }

  isCorrectOption(opt: any): boolean {
    if (!opt) return false;
    const val = opt.is_correct;
    return val === 1 || val === '1' || val === true || String(val).toLowerCase() === 'true';
  }

  isOptionSelected(q: any, opt: any): boolean {
    if (!q || !opt) return false;
    const selected = q.selected_option || q.student_answer || q.user_answer || [];
    const optText = (typeof opt === 'object' ? (opt.option_text || opt.text || opt.answer || '') : opt).toString().trim();
    const optId = (typeof opt === 'object' ? (opt.option_id || opt.id || '') : '').toString().trim();

    if (Array.isArray(selected)) {
      return selected.some((s: any) => {
        const sStr = (typeof s === 'object' ? (s.option_text || s.text || s.id || s.answer || '') : s).toString().trim();
        return (optText && sStr === optText) || (optId && sStr === optId);
      });
    } else if (typeof selected === 'string' || typeof selected === 'number') {
      const sStr = selected.toString().trim();
      if (sStr.includes(',')) {
        return sStr.split(',').some(p => {
          const part = p.trim();
          return (optText && part === optText) || (optId && part === optId);
        });
      }
      return (optText && sStr === optText) || (optId && sStr === optId);
    }
    return false;
  }


  getCorrectAnswerText(): string {
    if (!this.selectedQuestionForWrongSummary) return '';
    const opts = this.selectedQuestionForWrongSummary.options || [];
    const correctOpt = opts.find((o: any) => this.isCorrectOption(o));
    if (correctOpt) {
      return (correctOpt.option_text || correctOpt.text || correctOpt.answer || '').trim();
    }
    if (opts.length > 0) {
      return (opts[0].option_text || opts[0].text || opts[0].answer || '').trim();
    }
    return (
      this.selectedQuestionForWrongSummary.expected_answer ||
      this.selectedQuestionForWrongSummary.expected_answer_text ||
      this.selectedQuestionForWrongSummary.correct_answer ||
      this.selectedQuestionForWrongSummary.answer ||
      ''
    ).trim();
  }

  get filteredWrongAnswers(): any[] {
    if (!this.selectedWrongAnswers || !this.selectedWrongAnswers.length) return [];
    if (this.isTextQuestion(this.selectedQuestionForWrongSummary)) {
      return this.selectedWrongAnswers;
    }
    const options = this.selectedQuestionForWrongSummary?.options || [];
    const correctOptionIds = options
      .filter((o: any) => this.isCorrectOption(o))
      .map((o: any) => String(o.option_id || o.id || '').toLowerCase());
    const correctOptionTexts = options
      .filter((o: any) => this.isCorrectOption(o))
      .map((o: any) => String(o.option_text || o.text || o.answer || '').trim().toLowerCase());

    return this.selectedWrongAnswers.filter((wa: any) => {
      const waId = String(wa.option_id || wa.optionId || '').toLowerCase();
      const waText = String(wa.answer || wa.option_text || wa.text || '').trim().toLowerCase();
      if (waId && correctOptionIds.includes(waId)) return false;
      if (waText && correctOptionTexts.includes(waText)) return false;
      if (this.isCorrectOption(wa)) return false;
      return true;
    });
  }

  isOptionSelectedWrong(opt: any): boolean {
    if (!opt || this.isCorrectOption(opt)) return false;
    const optId = String(opt.option_id || opt.id || '').toLowerCase();
    const optText = String(opt.option_text || opt.text || opt.answer || '').trim().toLowerCase();
    return (this.filteredWrongAnswers || []).some((wa: any) => {
      const waId = String(wa.option_id || wa.optionId || '').toLowerCase();
      const waText = String(wa.answer || wa.option_text || wa.text || '').trim().toLowerCase();
      const isMatch = (optId && waId && optId === waId) || (optText && waText && optText === waText);
      return isMatch && (wa.count === undefined || wa.count === null || Number(wa.count) > 0);
    });
  }

  toggleWrongAnswerResources(question: any, wa: any) {
    if (!question || !wa) return;
    if (this.expandedWrongAnswer === wa) {
      this.expandedWrongAnswer = null;
      this.expandedResources = [];
      this.wrongAnswerResourcesLoading = false;
      return;
    }

    this.expandedWrongAnswer = wa;

    // Instant client-side cache check
    const cached = wa.students || wa.resources;
    if (cached && Array.isArray(cached) && cached.length) {
      this.expandedResources = cached;
      this.wrongAnswerResourcesLoading = false;
      return;
    }

    this.expandedResources = [];
    this.wrongAnswerResourcesLoading = true;

    const params: any = {};
    if (this.selectedExam?.isDateRange || this.selectionMode === 'daterange') {
      params.test_title = this.selectedExam?.title || this.selectedDateRangeTestTitle || this.selectedTestTitle;
      if (this.selectedExam?.start_date || this.dateRangeStart) {
        params.start_date = this.selectedExam?.start_date || this.formatDateToYYYYMMDD(this.dateRangeStart);
      }
      if (this.selectedExam?.end_date || this.dateRangeEnd) {
        params.end_date = this.selectedExam?.end_date || this.formatDateToYYYYMMDD(this.dateRangeEnd);
      }
    } else {
      params.schedule_id = String(this.selectedExam?.schedule_id || this.selectedExam?.id || '');
    }

    if (wa.answer_ids && Array.isArray(wa.answer_ids) && wa.answer_ids.length) {
      params.answer_ids = wa.answer_ids.join(',');
    } else if (wa.option_id) params.option_id = wa.option_id;
    else if (wa.optionId) params.option_id = wa.optionId;
    else if (wa.answer_id) params.answer_id = wa.answer_id;
    else if (wa.answerId) params.answer_id = wa.answerId;
    if (wa.answer && typeof wa.answer === 'string' && !params.option_id && !params.answer_id && !params.answer_ids) {
      params.answer_value = wa.answer;
    }
    if (!params.question_id)
      params.question_id = String(question.question_id || question.id || question.qid || '');

    this.http.get<any>(`${API_BASE}/get-answer-resources`, { params }).subscribe({
      next: (res: any) => {
        this.wrongAnswerResourcesLoading = false;
        const body = res || {};
        const payload = body.data || body;
        let list: any[] = [];
        if (Array.isArray(payload)) list = payload;
        else if (Array.isArray(body.data)) list = body.data;
        else if (Array.isArray(payload.resources)) list = payload.resources;
        else if (Array.isArray(body.data?.data)) list = body.data.data;
        else list = payload || [];

        wa.resources = list;
        wa.students = list;
        this.expandedResources = list;
      },
      error: (err: any) => {
        console.warn('Failed to fetch resources', err);
        this.wrongAnswerResourcesLoading = false;
        this.expandedResources = [];
      },
    });
  }

  openResourcesForWrongAnswer(question: any, wa: any) {
    this.toggleWrongAnswerResources(question, wa);
  }

  closeResourcePanel() {
    this.showResourcePanel = false;
    this.selectedResources = [];
    this.selectedResourceContext = null;
  }

  formatDate(dateLike: any): string {
    if (!dateLike) return '';
    try {
      const dateStr = String(dateLike)
        .replace(/^On\s+/i, '')
        .trim();

      if (typeof dateLike === 'string' && (dateLike.includes('GMT') || dateLike.includes('UTC'))) {
        return dateLike
          .replace(/^On\s+/i, '')
          .replace(/GMT[+-]?\d*(:\d+)?|\bGMT\b|\bUTC\b/gi, 'IST')
          .trim();
      }

      const d = dateLike instanceof Date ? dateLike : new Date(dateLike);
      if (isNaN(d.getTime())) {
        return dateStr
          .replace(/^On\s+/i, '')
          .replace(/GMT[+-]?\d*(:\d+)?|\bGMT\b|\bUTC\b/gi, 'IST')
          .trim();
      }

      const formatter = new Intl.DateTimeFormat('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: 'Asia/Kolkata',
      });
      const parts = formatter.formatToParts(d);
      const getPart = (type: string) => parts.find((p) => p.type === type)?.value || '';

      const day = getPart('day');
      const month = getPart('month');
      const year = getPart('year');
      const hour = getPart('hour');
      const min = getPart('minute');

      return `${day}-${month}-${year} ${hour}:${min} IST`;
    } catch (e) {
      return String(dateLike || '')
        .replace(/^On\s+/i, '')
        .replace(/GMT[+-]?\d*(:\d+)?|\bGMT\b|\bUTC\b/gi, 'IST')
        .trim();
    }
  }

  resolveMediaUrl = resolveMediaUrl;

  // Image Preview Lightbox Modal
  previewModalImage: { url: string; title: string } | null = null;
  imageZoom: number = 1;

  openImageModal(url: string | null | undefined, title?: string) {
    if (!url) return;
    const resolved = this.resolveMediaUrl(url);
    if (!resolved) return;
    this.imageZoom = 1;
    this.previewModalImage = {
      url: resolved,
      title: title || 'Image Preview'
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
  }

  onAnswerImageError(event: any, img: any) {
    if (img) {
      img._loadError = true;
    }
  }

  getQuestionMediaList(q: any): any[] {
    if (!q) return [];
    if (Array.isArray(q.media) && q.media.length) return q.media;
    if (Array.isArray(q.question_media) && q.question_media.length) return q.question_media;
    if (this.descriptiveAnalysisData?.question?.media && Array.isArray(this.descriptiveAnalysisData.question.media)) {
      return this.descriptiveAnalysisData.question.media;
    }
    if (q.media_url || q.image_url || q.file_url || q.image) {
      return [{
        media_type: 'image',
        file_url: q.media_url || q.image_url || q.file_url || q.image,
        original_filename: 'Question Image'
      }];
    }
    return [];
  }

  isImageMedia(m: any): boolean {
    if (!m) return false;
    const type = (m.media_type || '').toLowerCase();
    if (type === 'image' || type === 'img') return true;
    const url = (m.file_url || m.url || '').toLowerCase();
    return /\.(png|jpe?g|webp|gif|svg|bmp|avif)(\?.*)?$/i.test(url);
  }

  toTitleCase(str: string | null | undefined): string {
    if (!str) return '';
    return str.replace(
      /\w\S*/g,
      (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
    );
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
}
