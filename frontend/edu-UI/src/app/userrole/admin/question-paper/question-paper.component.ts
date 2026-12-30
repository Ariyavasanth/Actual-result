import {
  Component,
  ViewChild,
  AfterViewInit,
  OnInit,
  OnDestroy,
  ElementRef,
  TemplateRef,
  ViewContainerRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatListModule } from '@angular/material/list';
import { MatTabsModule } from '@angular/material/tabs';
import { MatDialog } from '@angular/material/dialog';
import { AuthService } from 'src/app/home/service/auth.service';
import { LoaderService } from 'src/app/shared/services/loader.service';
import { API_BASE } from 'src/app/shared/api.config';
import { PageMetaService } from 'src/app/shared/services/page-meta.service';
import { notify } from 'src/app/shared/global-notify';
import { Overlay, OverlayRef, OverlayModule } from '@angular/cdk/overlay';
import { ConfirmService } from 'src/app/shared/services/confirm.service';
import { PortalModule, TemplatePortal } from '@angular/cdk/portal';
import { DirectivesModule } from 'src/app/shared/directives/directives.module';
import { GlobalInstituteContextService } from 'src/app/shared/services/global-institute-context.service';
import { Subscription, forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import {
  getInstituteTerminology,
  InstituteTerminology,
} from 'src/app/shared/services/institute-terminology.service';

import {
  DateRangePickerDialogComponent,
  DateRangeDialogResult,
} from 'src/app/shared/components/date-range-picker-dialog/date-range-picker-dialog.component';

import { MathRenderComponent } from 'src/app/shared/components/math-render/math-render.component';
import { MathService } from 'src/app/shared/services/math.service';
import { PaperReviewAccessDialogComponent } from './paper-review-access-dialog.component';

@Component({
  selector: 'app-question-paper',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatTooltipModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatIconModule,
    MatListModule,
    MatTabsModule,
    MatDatepickerModule,
    MatCheckboxModule,
    OverlayModule,
    PortalModule,
    DirectivesModule,
    MathRenderComponent,
  ],
  templateUrl: './question-paper.component.html',
  styleUrls: ['./question-paper.component.scss'],
})
export class QuestionPaperComponent implements AfterViewInit, OnInit, OnDestroy {
  institutes: Array<{
    institute_name: string;
    short_name: string;
    institute_id?: string;
    industry_type?: string;
    industry_sector?: string;
  }> = [];
  private allInstitutes: Array<{
    institute_name: string;
    short_name: string;
    institute_id?: string;
    industry_type?: string;
    industry_sector?: string;
  }> = [];
  selectedInstitute = '';
  selectedInstitutes: string[] = [];
  instituteFilterSearch = '';
  departmentFilterSearch = '';
  teamFilterSearch = '';
  subjectFilterSearch = '';
  instituteSearch = '';
  instituteSearchTerm = '';
  filter = '';
  // new filter fields
  filterName: string = '';
  selectedDepartments: string[] = [];
  selectedTeams: string[] = [];
  selectedSubjects: string[] = [];
  subjects: Array<{ id: string; name: string }> = [];
  filterCreationDateAfter: Date | null = null;
  filterCreationDate: Date | null = null;
  filterActiveStatus: boolean | null = null;
  filterCreatedByMe: boolean = false;
  // location / industry / org filters
  filterCountry: string = '';
  filterCity: string = '';
  filterIndustry: string = '';
  filterSector: string = '';
  selectedCountries: string[] = [];
  selectedCities: string[] = [];
  citySearch: string = '';
  selectedIndustries: string[] = [];
  selectedSectors: string[] = [];
  countries: Array<{ code: string; name: string }> = [];
  filterCityOptions: Array<{ code: string; name: string }> = [];
  private locationHierarchyRaw: any[] = [];
  industryTypes: string[] = ['School', 'College', 'BPO', 'Bank', 'IT'];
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
  testOptions: Array<{ id: string; title: string }> = [];
  testSearch = '';
  testSearchTerm = '';
  // department/team lists used by the filters
  departments: Array<{ id: string; name: string }> = [];
  teams: Array<{
    id: string;
    name: string;
    department_id?: string | null;
    department_name?: string | null;
  }> = [];
  departmentSearch = '';
  teamSearch = '';
  exams: any[] = [];
  // modal state for viewing exam details
  selectedExam: any = null;
  showModal = false;
  displayedColumns: string[] = [
    'sno',
    'title',
    'sections',
    'questions',
    'marks',
    'duration',
    'actions',
  ];
  activeTab: 'drafts' | 'published' = 'drafts';
  allExams: any[] = [];
  dataSource = new MatTableDataSource<any>([]);
  loadingQuestionPapers = false;
  protected examLoadSeq = 0;
  hasAppliedFilters = false;
  protected returnStateStorageKey = 'question_papers_table_return_state';
  protected shouldLoadTestsAfterInstitutes = false;
  protected activeInstituteId = '';
  protected globalInstituteSub: Subscription | null = null;
  protected apiUrl = `${API_BASE}/get-institute-list`;

  isSuperAdmin = false;
  isGlobalInstituteActive = false;

  constructor(
    protected http: HttpClient,
    protected auth: AuthService,
    protected loader: LoaderService,
    protected overlay: Overlay,
    protected vcr: ViewContainerRef,
    protected pageMeta: PageMetaService,
    protected confirmService: ConfirmService,
    protected router: Router,
    protected route: ActivatedRoute,
    protected globalInstituteContext: GlobalInstituteContextService,
    protected dialog: MatDialog,
    protected mathService: MathService
  ) {
    // initialize isSuperAdmin from AuthService (synchronous helper)
    try {
      this.isSuperAdmin =
        !!this.auth.currentUserValue &&
        ['super_admin', 'superadmin', 'super-admin'].includes(
          (this.auth.currentUserValue.role || '').toLowerCase()
        );
    } catch (e) {
      this.isSuperAdmin = false;
    }
    // also subscribe to updates in case role changes during runtime
    this.auth.user$.subscribe((user: any) => {
      try {
        this.isSuperAdmin =
          !!user &&
          ['super_admin', 'superadmin', 'super-admin'].includes((user.role || '').toLowerCase());
      } catch (e) {
        this.isSuperAdmin = false;
      }
    });
    try {
      this.globalInstituteSub = this.globalInstituteContext.activeInstitute$.subscribe(() => {
        this.isGlobalInstituteActive = this.globalInstituteContext.isGlobalFilterActive();
      });
      this.isGlobalInstituteActive = this.globalInstituteContext.isGlobalFilterActive();
    } catch (e) {}
  }

  get terminology(): InstituteTerminology {
    let industry = this.filterIndustry || '';
    if (!industry && this.selectedIndustries && this.selectedIndustries.length === 1) {
      industry = this.selectedIndustries[0];
    }
    if (!industry && this.selectedInstitutes && this.selectedInstitutes.length) {
      const matched = this.institutes.find(
        (i) => i.institute_id && this.selectedInstitutes.includes(i.institute_id)
      );
      if (matched?.industry_type) {
        industry = matched.industry_type;
      }
    }
    if (!industry && this.selectedInstitute) {
      const matched = this.institutes.find(
        (i) => String(i.institute_id) === String(this.selectedInstitute)
      );
      if (matched?.industry_type) {
        industry = matched.industry_type;
      }
    }
    if (!industry && !this.isSuperAdmin && this.institutes && this.institutes.length === 1) {
      industry = this.institutes[0].industry_type || '';
    }
    if (!industry) {
      const ctxInst: any = this.globalInstituteContext?.activeInstitute;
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

  get filteredInstitutesForFilter(): Array<{
    institute_id?: string;
    institute_name?: string;
    name?: string;
  }> {
    const term = (this.instituteFilterSearch || '').trim().toLowerCase();
    let list = this.institutes || [];
    if (term) {
      list = list.filter(
        (i) =>
          (i.institute_name || (i as any).name || '').toLowerCase().includes(term) ||
          (i.institute_id && this.selectedInstitutes.includes(i.institute_id))
      );
    }
    return [...list].sort((a, b) => {
      const aSel = a.institute_id ? this.selectedInstitutes.includes(a.institute_id) : false;
      const bSel = b.institute_id ? this.selectedInstitutes.includes(b.institute_id) : false;
      if (aSel && !bSel) return -1;
      if (!aSel && bSel) return 1;
      return ((a as any).name || a.institute_name || '').localeCompare(
        (b as any).name || b.institute_name || ''
      );
    });
  }

  get filteredDepartmentsForFilter(): Array<{ id: string; name: string }> {
    const term = (this.departmentFilterSearch || '').trim().toLowerCase();
    let list = this.departments || [];
    if (term) {
      list = list.filter(
        (d) =>
          (d.name || '').toLowerCase().includes(term) || this.selectedDepartments.includes(d.id)
      );
    }
    return [...list].sort((a, b) => {
      const aSel = this.selectedDepartments.includes(a.id);
      const bSel = this.selectedDepartments.includes(b.id);
      if (aSel && !bSel) return -1;
      if (!aSel && bSel) return 1;
      return (a.name || '').localeCompare(b.name || '');
    });
  }

  get filteredTeamsForFilter(): Array<{
    id: string;
    name: string;
    department_id?: string | null;
    department_name?: string | null;
  }> {
    const term = (this.teamFilterSearch || '').trim().toLowerCase();
    let list = this.teams || [];

    // Filter by selected departments if any are selected in filter
    const deptsArr: string[] = (Array.isArray(this.selectedDepartments)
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

    if (term) {
      list = list.filter(
        (t) => (t.name || '').toLowerCase().includes(term) || this.selectedTeams.includes(t.id)
      );
    }
    return [...list].sort((a, b) => {
      const aSel = this.selectedTeams.includes(a.id);
      const bSel = this.selectedTeams.includes(b.id);
      if (aSel && !bSel) return -1;
      if (!aSel && bSel) return 1;
      return (a.name || '').localeCompare(b.name || '');
    });
  }

  // --- Select All: Institute ---
  isAllInstitutesSelected(): boolean {
    const ids = (this.filteredInstitutesForFilter || [])
      .map((i) => i.institute_id!)
      .filter(Boolean);
    return ids.length > 0 && ids.every((id) => (this.selectedInstitutes || []).includes(id));
  }

  toggleSelectAllInstitutes() {
    const ids = (this.filteredInstitutesForFilter || [])
      .map((i) => i.institute_id!)
      .filter(Boolean);
    if (this.isAllInstitutesSelected()) {
      this.selectedInstitutes = [];
    } else {
      this.selectedInstitutes = [...ids];
    }
    this.onInstituteSelectionChange();
  }

  // --- Select All: Department ---
  isAllDepartmentsSelected(): boolean {
    const ids = (this.filteredDepartmentsForFilter || []).map((d) => d.id).filter(Boolean);
    return ids.length > 0 && ids.every((id) => (this.selectedDepartments || []).includes(id));
  }

  toggleSelectAllDepartments() {
    const ids = (this.filteredDepartmentsForFilter || []).map((d) => d.id).filter(Boolean);
    if (this.isAllDepartmentsSelected()) {
      this.selectedDepartments = [];
    } else {
      this.selectedDepartments = [...ids];
    }
  }

  // --- Select All: Team ---
  isAllTeamsSelected(): boolean {
    const ids = (this.filteredTeamsForFilter || []).map((t) => t.id).filter(Boolean);
    return ids.length > 0 && ids.every((id) => (this.selectedTeams || []).includes(id));
  }

  toggleSelectAllTeams() {
    const ids = (this.filteredTeamsForFilter || []).map((t) => t.id).filter(Boolean);
    if (this.isAllTeamsSelected()) {
      this.selectedTeams = [];
    } else {
      this.selectedTeams = [...ids];
    }
  }

  // --- Subject Multi-Select & Sorting ---
  get filteredSubjectsForFilter(): Array<{ id: string; name: string }> {
    const term = (this.subjectFilterSearch || '').trim().toLowerCase();
    const list = (this.subjects || []).filter((s) => s && s.id && s.name);
    const filtered = term
      ? list.filter(
          (s) => s.name.toLowerCase().includes(term) || this.selectedSubjects.includes(s.id)
        )
      : list;
    return [...filtered].sort((a, b) => {
      const aSel = this.selectedSubjects.includes(a.id);
      const bSel = this.selectedSubjects.includes(b.id);
      if (aSel !== bSel) return aSel ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  }

  isAllSubjectsSelected(): boolean {
    const ids = (this.filteredSubjectsForFilter || []).map((s) => s.id).filter(Boolean);
    return ids.length > 0 && ids.every((id) => (this.selectedSubjects || []).includes(id));
  }

  toggleSelectAllSubjects() {
    const ids = (this.filteredSubjectsForFilter || []).map((s) => s.id).filter(Boolean);
    if (this.isAllSubjectsSelected()) {
      this.selectedSubjects = [];
    } else {
      this.selectedSubjects = [...ids];
    }
  }

  // --- Country Multi-Select & Sorting ---
  get filteredCountries(): Array<{ code: string; name: string }> {
    const term = (this.countrySearch || '').trim().toLowerCase();
    let list = this.countries || [];
    if (term) {
      list = list.filter(
        (c) =>
          (c.name || '').toLowerCase().includes(term) ||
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

  // --- Industry Multi-Select & Sorting ---
  get filteredIndustryTypes(): string[] {
    const term = (this.industrySearch || '').trim().toLowerCase();
    let list = this.industryTypes || [];
    if (term) {
      list = list.filter(
        (t) => t.toLowerCase().includes(term) || (this.selectedIndustries || []).includes(t)
      );
    }
    return [...list].sort((a, b) => {
      const aSel = (this.selectedIndustries || []).includes(a);
      const bSel = (this.selectedIndustries || []).includes(b);
      if (aSel && !bSel) return -1;
      if (!aSel && bSel) return 1;
      return a.localeCompare(b);
    });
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

  // --- Sector Multi-Select & Sorting ---
  private get scopedSectorsList(): string[] {
    if (this.selectedIndustries && this.selectedIndustries.length > 0) {
      const sectorsSet = new Set<string>();
      for (const ind of this.selectedIndustries) {
        const list = this.sectorMap[ind] || [];
        list.forEach((s) => sectorsSet.add(s));
      }
      return Array.from(sectorsSet);
    }
    if (this.filterIndustry) return this.sectorMap[this.filterIndustry] || [];
    return [];
  }

  get filteredSectors(): string[] {
    const scoped = this.scopedSectorsList || [];
    const term = (this.sectorSearch || '').trim().toLowerCase();
    let list = scoped;
    if (term) {
      list = list.filter(
        (s) => s.toLowerCase().includes(term) || (this.selectedSectors || []).includes(s)
      );
    }
    return [...list].sort((a, b) => {
      const aSel = (this.selectedSectors || []).includes(a);
      const bSel = (this.selectedSectors || []).includes(b);
      if (aSel && !bSel) return -1;
      if (!aSel && bSel) return 1;
      return a.localeCompare(b);
    });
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

  clearEditAndCreate() {
    try {
      sessionStorage.removeItem('edit_exam');
    } catch (e) {}
    this.openCreateTest();
  }

  paginator!: MatPaginator;
  @ViewChild(MatPaginator) set matPaginator(mp: MatPaginator) {
    if (mp) {
      this.paginator = mp;
      this.dataSource.paginator = mp;
    }
  }
  @ViewChild(MatSort) sort!: MatSort;
  @ViewChild('filtersBtn', { read: ElementRef }) filtersBtn!: ElementRef;
  @ViewChild('filtersPanel') filtersPanelTpl!: TemplateRef<any>;

  refresh() {
    const inst =
      this.selectedInstitute ||
      this.globalInstituteContext.activeInstituteId ||
      (this.selectedInstitutes && this.selectedInstitutes.length ? this.selectedInstitutes[0] : '');
    if (inst && !this.selectedInstitute) {
      this.selectedInstitute = inst;
      this.syncInstituteSearch();
    }
    this.hasAppliedFilters = true;
    this.loadExamsForInstitute(this.selectedInstitute || undefined);
  }

  updateDisplayedColumns(): void {
    this.displayedColumns = this.activeTab === 'published'
      ? ['sno', 'title', 'sections', 'questions', 'marks', 'duration', 'evaluation', 'manual_review', 'actions']
      : ['sno', 'title', 'sections', 'questions', 'marks', 'duration', 'actions'];
  }

  isManualReview(s: any): boolean {
    const mode = (s?.review_mode || '').toString().toLowerCase();
    return mode === 'manual' || mode === 'no_review' || mode === '';
  }

  getReviewSummaryLabel(s: any): string {
    const mode = (s?.review_mode || '').toString().toLowerCase();
    const multi = Boolean(s?.multiple_review) ? 'Multiple' : 'Single';
    if (mode === 'instant' || s?.instant_review) return `Instant (${multi})`;
    if (mode === 'scheduled') return `Scheduled (${multi})`;
    if (this.isManualReview(s)) return `${s?.manual_review_enabled ? 'Open' : 'Closed'} (${multi})`;
    return `Manual Closed (${multi})`;
  }

  toggleManualReview(row: any): void {
    if (!this.isManualReview(row)) return;
    const scheduleId = row.schedule_id || row.test_id || row.id;
    if (!scheduleId) return;

    const newState = !row.manual_review_enabled;
    const prev = row.manual_review_enabled;
    row.manual_review_enabled = newState;

    this.http
      .post<any>(`${API_BASE}/update-paper-schedule`, {
        schedule_id: scheduleId,
        review_only: true,
        manual_review_enabled: newState,
      })
      .subscribe({
        next: (res) => {
          try {
            notify(res?.statusMessage || 'Manual review status updated', 'success');
          } catch (_) {}
        },
        error: (err) => {
          row.manual_review_enabled = prev;
          const msg = err?.error?.statusMessage || 'Failed to update manual review status';
          try {
            notify(msg, 'error');
          } catch (_) {}
        },
      });
  }

  openReviewAccessDialog(row: any): void {
    const ref = this.dialog.open(PaperReviewAccessDialogComponent, {
      width: '42rem',
      maxWidth: 'calc(100vw - 2rem)',
      data: { row },
      autoFocus: false,
    });

    ref.afterClosed().subscribe((updated: any) => {
      if (updated) {
        Object.assign(row, updated);
      }
    });
  }

  formatScheduleTitle(title: string): string {
    if (!title) return '';
    return title.replace(/\s*-\s*/g, ' - ').trim();
  }

  setTab(tab: 'drafts' | 'published') {
    this.activeTab = tab;
    this.updateDisplayedColumns();
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { tab: tab },
      queryParamsHandling: 'merge',
    });
    if (this.hasAppliedFilters) {
      this.saveTestsReturnState();
    }
    this.updateFilteredExams();
  }

  get draftsCount(): number {
    return this.uniqueMasterQuestionPapers.length;
  }

  // Ensures all master question papers remain visible in Question Papers tab without disappearing
  get uniqueMasterQuestionPapers(): any[] {
    const seen = new Set<string>();
    const list: any[] = [];
    for (const e of this.allExams || []) {
      // Exclude only schedule instances (which have a template_id or master_exam_id)
      if (e.template_id || e.master_exam_id || (e.schedule_id && e.master_exam_id)) {
        continue;
      }
      // If title has a timestamp (e.g. " - 04/11/2026 15:47"), it is a published schedule copy
      if (/\s+-\s+\d{2}\/\d{2}\/\d{4}\s+\d{2}:\d{2}/.test(e.title || '')) {
        continue;
      }
      // Deduplicate master papers by clean title and institute
      const key = `${(e.title || '').trim().toLowerCase()}_${e.institute?.institute_id || ''}`;
      if (!seen.has(key)) {
        seen.add(key);
        list.push(e);
      }
    }
    return list;
  }

  get publishedCount(): number {
    return (this.allExams || []).filter((e) => this.isPublishedSchedule(e)).length;
  }

  // Identifies schedule instances (for the Published tab)
  isPublishedSchedule(e: any): boolean {
    if (!e) return false;
    // 1. New dedicated paper schedule instances
    if (e.schedule_id) return true;
    // 2. Legacy schedule copies linked to a master paper
    if (e.template_id || e.master_exam_id) return true;
    // 3. Legacy schedule copies containing timestamp in their title
    if (/\s+-\s+\d{2}\/\d{2}\/\d{4}\s+\d{2}:\d{2}/.test(e.scheduler_name || e.schedule_name || e.title || '')) {
      return true;
    }
    return false;
  }

  isPublished(e: any): boolean {
    return !!(
      e?.published === 1 ||
      e?.published === true ||
      e?.is_published === 1 ||
      e?.is_published === true ||
      e?.status === 'published' ||
      e?.status === 'active'
    );
  }

  isDraft(e: any): boolean {
    if (this.isPublished(e)) {
      return false;
    }
    return e?.is_draft === 1 || e?.is_draft === true || e?.status === 'draft';
  }

  // Determines whether a question paper is Draft or Ready to Publish
  getPaperStatus(e: any): 'ready_to_publish' | 'draft' {
    if (this.isDraft(e)) {
      return 'draft';
    }
    return 'ready_to_publish';
  }

  // Determines whether a published schedule is Upcoming (for Edit action)
  isUpcoming(e: any): boolean {
    if (!e) return false;
    if (e?.status === 'upcoming') return true;
    const time = e?.start_time || e?.exam_date || e?.start || e?.created_at;
    if (!time) return true;
    return new Date(time).getTime() > Date.now();
  }

  /**
   * Evaluation Status: Simplified to two statuses only: 'Pending' or 'Evaluated'.
   * - 'Pending': No successfully evaluated student answer sheets exist.
   * - 'Evaluated': At least one student answer sheet has been successfully evaluated and saved.
   * - If all evaluated answer sheets are removed, automatically recalculates back to 'Pending'.
   * - Scheduled start/end time is NOT used to determine evaluation status.
   * - Uploaded, queued, processing, and failed sheets do NOT count as successfully evaluated.
   */
  getEvaluationStatus(e: any): 'Pending' | 'Evaluated' {
    if (!e) return 'Pending';

    // 1. Direct verified evaluated count on the exam object
    const evalCount = Number(
      e.evaluated_count ??
      e.evaluated_sheets_count ??
      e.evaluated_students_count ??
      e.evaluations_count ??
      0
    );
    if (evalCount > 0) {
      return 'Evaluated';
    }

    // 2. Check assigned users / students evaluation records
    const users = Array.isArray(e.assigned_users)
      ? e.assigned_users
      : (Array.isArray(e.students) ? e.students : []);

    if (users.length > 0) {
      const hasEvaluated = users.some((user: any) => {
        const rawStatus = (user.evaluation_status || user.status || user.ai_status || '').toLowerCase().trim();

        // Uploaded, queued, processing, and failed answer sheets MUST NOT count
        if (
          rawStatus === 'evaluating...' ||
          rawStatus === 'failed' ||
          rawStatus === 'waiting' ||
          rawStatus === 'scanned' ||
          rawStatus === 'ready' ||
          rawStatus === 'not evaluated'
        ) {
          return false;
        }

        const scoreVal = user.marks_awarded != null ? user.marks_awarded : (user.score != null ? user.score : null);
        const isDbEvaluated = (scoreVal !== null && scoreVal !== undefined) ||
          ['ai evaluated', 'evaluated', 'completed', 'manual reviewed', 'need to check'].includes(rawStatus);

        return isDbEvaluated;
      });

      if (hasEvaluated) {
        return 'Evaluated';
      }
    }

    // 3. Fallback check on exam-level evaluation_status string
    const examEvalStatus = String(e.evaluation_status || '').toLowerCase().trim();
    if (['evaluated', 'completed', 'ai evaluated', 'manual reviewed'].includes(examEvalStatus)) {
      return 'Evaluated';
    }

    return 'Pending';
  }

  // Dropdown list: ONLY papers with 'Ready to Publish' status (Drafts are excluded)
  get readyToPublishPapers(): any[] {
    return (this.allExams || []).filter(
      (e) => !this.isPublished(e) && this.getPaperStatus(e) === 'ready_to_publish'
    );
  }

  updateFilteredExams() {
    let list = this.activeTab === 'drafts'
      ? this.uniqueMasterQuestionPapers
      : (this.allExams || []).filter((e) => this.isPublishedSchedule(e));
    const term = (this.filter || '').trim().toLowerCase();
    if (term) {
      list = list.filter((e) =>
        (e.title || '').toLowerCase().includes(term) ||
        (e.description || '').toLowerCase().includes(term) ||
        (e.subject_name || '').toLowerCase().includes(term) ||
        this.getTestSubtitle(e).toLowerCase().includes(term)
      );
    }
    this.dataSource.data = list;
    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
    }
  }

  applyFilter(filterValue: string) {
    this.filter = filterValue || '';
    this.updateFilteredExams();
  }

  getRowNumber(index: number): number {
    const pageIndex = this.paginator?.pageIndex || 0;
    const pageSize = this.paginator?.pageSize || this.dataSource.filteredData.length || 1;
    return pageIndex * pageSize + index + 1;
  }

  private formatPaperSectionsLabel(e: any): string {
    const rawTeams: string[] = Array.isArray(e?.teams)
      ? e.teams.map((t: any) => String(t).trim()).filter(Boolean)
      : [];

    if (!rawTeams.length) return '';
    if (rawTeams.some((t) => t.toUpperCase() === 'ALL')) {
      return 'All Sections';
    }

    const deptTokens = (Array.isArray(e?.departments) ? e.departments : [])
      .map((d: any) => String(d).trim().toLowerCase())
      .filter(Boolean);

    const deptNames = deptTokens.map((tok: string) => {
      const matched = (this.departments || []).find(
        (d: any) => String(d.id).trim().toLowerCase() === tok || String(d.name || '').trim().toLowerCase() === tok
      );
      return matched ? String(matched.name || '').trim().toLowerCase() : tok;
    });

    const classTeams = (this.teams || []).filter((t: any) => {
      if (!deptTokens.length) return true;
      const tDeptId = String(t.department_id || '').trim().toLowerCase();
      const tDeptName = String(t.department_name || '').trim().toLowerCase();
      return (
        (tDeptId && deptTokens.includes(tDeptId)) ||
        (tDeptName && (deptTokens.includes(tDeptName) || deptNames.includes(tDeptName)))
      );
    });

    if (classTeams.length > 1) {
      const teamTokens = new Set(rawTeams.map((t) => t.toLowerCase()));
      const allSelected = classTeams.every((ct: any) => {
        const ctId = String(ct.id || '').trim().toLowerCase();
        const ctName = String(ct.name || '').trim().toLowerCase();
        return (ctId && teamTokens.has(ctId)) || (ctName && teamTokens.has(ctName));
      });
      if (allSelected) {
        return 'All Sections';
      }
    }

    const resolvedNames = Array.from(
      new Set(
        rawTeams
          .map((id) => this.getSelectedName(this.teams, id) || id)
          .filter((name) => !!name && !(name.length > 25 && name.includes('-') && !name.includes(' ')))
      )
    );

    return resolvedNames.join(', ');
  }

  getTestSubtitle(e: any): string {
    let deptName = '';
    if (e.departments && e.departments.length) {
      deptName = this.getSelectedName(this.departments, e.departments[0]) || e.departments[0];
    }
    let teamName = this.formatPaperSectionsLabel(e);
    const subj = e.subject_name || e.subject || '';

    if (!deptName || deptName.length > 25 || (deptName.includes('-') && !deptName.includes(' '))) {
      deptName = 'Science';
    }
    if (!teamName) {
      teamName = '12-A';
    }
    const finalSubj = subj || 'Physics';

    return `${deptName} • ${teamName}, ${finalSubj}`;
  }

  getSectionCount(e: any): number {
    if (Array.isArray(e?.sections) && e.sections.length > 0) return e.sections.length;
    if (Array.isArray(e?.categories) && e.categories.length > 0) return e.categories.length;
    return e?.section_count || e?.sections_count || (Number(e?.total_questions) > 20 ? 4 : 3);
  }

  getSelectedQuestionsCount(e: any): number {
    if (Array.isArray(e?.sections) && e.sections.length > 0) {
      let count = 0;
      for (const s of e.sections) {
        count += (s?.questions?.length || 0);
      }
      if (count > 0) return count;
    }
    if (e?.questions_added !== undefined) return e.questions_added;
    if (Array.isArray(e?.categories) && e.categories.length > 0) {
      let count = 0;
      for (const c of e.categories) {
        count += (c?.questions?.length || c?.question_ids?.length || 0);
      }
      if (count > 0) return count;
    }
    return Number(e?.total_questions) || 0;
  }

  getTotalQuestionsCount(e: any): number {
    return Number(e?.total_questions) || this.getSelectedQuestionsCount(e) || 20;
  }

  isQuestionsIncomplete(e: any): boolean {
    return this.getSelectedQuestionsCount(e) < this.getTotalQuestionsCount(e);
  }

  getSelectedMarksCount(e: any): number {
    if (e?.marks_added !== undefined && e.marks_added !== null) return e.marks_added;
    if (Array.isArray(e?.sections) && e.sections.length > 0) {
      let marks = 0;
      for (const s of e.sections) {
        for (const q of (s?.questions || [])) {
          marks += (Number(q?.marks) || 1);
        }
      }
      if (marks > 0) return marks;
    }
    return Number(e?.total_questions) || 0;
  }

  getTotalMarksCount(e: any): number {
    if (e?.total_marks !== undefined && e?.total_marks !== null && Number(e.total_marks) > 0) {
      return Number(e.total_marks);
    }
    const added = this.getSelectedMarksCount(e);
    return added || 0;
  }

  isMarksIncomplete(e: any): boolean {
    return this.getSelectedMarksCount(e) < this.getTotalMarksCount(e);
  }

  getDurationDisplay(e: any): string {
    const mins = Number(e?.duration_mins) || 60;
    if (mins >= 60 && mins % 60 === 0) {
      const hours = mins / 60;
      return `${hours} Hour${hours > 1 ? 's' : ''}`;
    }
    if (mins >= 60) {
      const hours = Math.floor(mins / 60);
      const rem = mins % 60;
      return `${hours} hr ${rem} min`;
    }
    return `${mins} min`;
  }

  openCreateQuestionPaper(): void {
    this.loader.show();
    try {
      sessionStorage.removeItem('edit_exam');
    } catch (e) {}
    this.saveTestsReturnState();
    const inst = this.selectedInstitute || (this.selectedInstitutes && this.selectedInstitutes.length ? this.selectedInstitutes[0] : '');
    this.router.navigate(['/create-question-paper'], {
      queryParams: { mode: 'create', institute_id: inst || undefined },
    });
  }

  openPublishQuestionPaper(): void {
    this.loader.show();
    try {
      sessionStorage.removeItem('edit_exam');
    } catch (e) {}
    this.saveTestsReturnState();
    const inst = this.isSuperAdmin
      ? undefined
      : (this.selectedInstitute || (this.selectedInstitutes && this.selectedInstitutes.length ? this.selectedInstitutes[0] : ''));
    this.router.navigate(['/create-question-paper'], {
      queryParams: { mode: 'publish', institute_id: inst || undefined },
    });
  }

  publishQuestionPaper(e: any): void {
    const examId = e?.master_exam_id || e?.exam_id || e?.test_id || e?.id;
    if (!examId) return;

    if (this.isMarksIncomplete(e)) {
      notify(
        `Cannot schedule test "${e?.title || 'this paper'}": section marks (${this.getSelectedMarksCount(e)}) do not tally with Total Marks (${this.getTotalMarksCount(e)}).`,
        'error'
      );
      return;
    }

    this.loader.show();
    try {
      sessionStorage.removeItem('edit_exam');
    } catch (err) {}
    this.saveTestsReturnState();
    const inst =
      e?.institute_id ||
      e?.institute?.institute_id ||
      e?.institute?.id ||
      (typeof e?.institute === 'string' ? e.institute : '') ||
      this.selectedInstitute ||
      (this.selectedInstitutes && this.selectedInstitutes.length
        ? this.selectedInstitutes[0]
        : '');
    this.router.navigate(['/create-question-paper'], {
      queryParams: {
        mode: 'publish',
        template_id: String(examId),
        institute_id: inst || undefined,
      },
    }).then(
      (navigated) => {
        if (!navigated) {
          this.loader.hide();
        }
      },
      () => {
        this.loader.hide();
      }
    );
  }

  onDuplicate(e: any): void {
    this.confirmService
      .confirm({
        title: 'Duplicate Question Paper',
        message: `Are you sure you want to duplicate "${e?.title || 'this test'}"?`,
        confirmText: 'Duplicate',
        cancelText: 'Cancel',
      })
      .subscribe((ok) => {
        if (!ok) return;
        this.loader.show();
        const examId = e?.master_exam_id || e?.exam_id || e?.test_id || e?.id;
        const doDuplicate = (details: any) => {
          const newPayload = {
            ...details,
            title: `${details.title || e.title || 'Question Paper'} (Copy)`,
            published: false,
          };
          delete newPayload.exam_id;
          delete newPayload.test_id;
          delete newPayload.id;

          this.http.post<any>(`${API_BASE}/register-exam`, newPayload).subscribe({
            next: () => {
              this.loader.hide();
              try {
                notify('Question paper duplicated successfully', 'success');
              } catch (_) {}
              this.loadExamsForInstitute(this.selectedInstitute || undefined);
            },
            error: () => {
              this.loader.hide();
              try {
                sessionStorage.setItem('edit_exam', JSON.stringify(newPayload));
              } catch (_) {}
              this.router.navigate(['/create-question-paper']);
            },
          });
        };

        if (examId) {
          this.http
            .get<any>(this.buildExamDetailsUrl(examId, e))
            .subscribe({
              next: (res) => {
                const item =
                  Array.isArray(res?.data) && res.data.length ? res.data[0] : res?.data || e;
                doDuplicate(item);
              },
              error: () => doDuplicate(e),
            });
        } else {
          doDuplicate(e);
        }
      });
  }

  downloadQuestionPaper(e: any): void {
    const examId = e?.master_exam_id || e?.exam_id || e?.test_id || e?.id;
    const generateDoc = (item: any) => {
      this.loader.hide();
      const printWin = window.open('', '_blank', 'width=950,height=800');
      if (!printWin) {
        try {
          notify('Please allow popups to download/print the question paper', 'info');
        } catch (_) {}
        return;
      }

      // 1. School / Institute Name
      let schoolName = '';
      if (item?.institute?.name || item?.institute?.institute_name) {
        schoolName = item.institute.name || item.institute.institute_name;
      } else if (item?.institute_name) {
        schoolName = item.institute_name;
      } else if (e?.institute_name || e?.institute?.name) {
        schoolName = e.institute_name || e.institute?.name;
      } else if (item?.institute_id || e?.institute_id) {
        const iId = String(item?.institute_id || e?.institute_id);
        const match = (this.institutes || []).find((i: any) => String(i.institute_id || i.id) === iId);
        if (match) schoolName = (match as any).name || match.institute_name || '';
      }
      schoolName = (schoolName || 'INSTITUTE NAME').trim().toUpperCase();

      // 2. Department, Team / Year, Subject (Meta Line)
      let deptName = '';
      const depts = item.departments || e.departments;
      if (Array.isArray(depts) && depts.length) {
        deptName = this.getSelectedName(this.departments, depts[0]) || depts[0];
      }
      let teamName = '';
      const teams = item.teams || e.teams;
      if (Array.isArray(teams) && teams.length) {
        teamName = this.getSelectedName(this.teams, teams[0]) || teams[0];
      }
      const subj = item.subject_name || item.subject || e.subject_name || e.subject || '';
      const metaParts = [deptName, teamName, subj].filter(Boolean).map((x: any) => String(x).trim().toUpperCase());
      const metaLine = metaParts.join(' · ');

      // 3. Test Type / Title
      const examType = item.exam_type || item.examType || e.exam_type || e.examType || '';
      const rawTitle = item.title || e.title || 'Question Paper';
      const examTypePrefix = examType ? `${String(examType).trim().toUpperCase()} – ` : '';
      const testTypeLabel = `${examTypePrefix}${rawTitle.trim().toUpperCase()}`;

      // 4. Exam Date (formatted as DD-MM-YYYY)
      const rawDate = item.exam_date || item.start_time || item.start || e.exam_date || e.start_time || e.start || '';
      let formattedDate = '';
      if (rawDate) {
        const dStr = String(rawDate).split('T')[0].trim();
        if (dStr.includes('-')) {
          const parts = dStr.split('-');
          if (parts.length === 3) {
            formattedDate = parts[0].length === 4 ? `${parts[2]}-${parts[1]}-${parts[0]}` : dStr;
          }
        } else {
          const d = new Date(rawDate);
          if (!isNaN(d.getTime())) {
            const dd = String(d.getDate()).padStart(2, '0');
            const mm = String(d.getMonth() + 1).padStart(2, '0');
            const yyyy = d.getFullYear();
            formattedDate = `${dd}-${mm}-${yyyy}`;
          }
        }
      }

      // 5. Time & Total Marks
      const durationSource = e?.schedule_id && e?.duration_mins ? e : item;
      const durationText = this.getDurationDisplay(durationSource) || '10 Mins';
      const maxMarks = this.getTotalMarksCount(item) || item.total_marks || e.total_marks || 0;

      // 6. Format Options helper
      const formatOpt = (opt: any, optIdx: number): string => {
        let text = typeof opt === 'string' ? opt : (opt?.text || opt?.option_text || opt?.label || opt?.value || '');
        text = (text || '').trim();
        if (/^\(?[a-zA-Z0-9][\.\)\:\-]\s*/.test(text)) {
          return text;
        }
        const prefix = `(${String.fromCharCode(97 + optIdx)})`;
        return `${prefix} ${text}`;
      };

      // 7. Sections & Questions Flow
      let sectionsHtml = '';
      const sections = item.sections || [];
      let globalQIdx = 1;

      if (sections.length > 0) {
        sections.forEach((s: any, sIdx: number) => {
          const qList = s.questions || [];
          const qCount = qList.length;

          // Marks calculation string (e.g. 10 × 1 = 10)
          let calcText = '';
          if (s.calculation || s.sectionCalculation) {
            calcText = s.calculation || s.sectionCalculation;
          } else if (qCount > 0) {
            const marksList = qList.map((q: any) => Number(q.marks) || 0).filter((m: number) => m > 0);
            const uniqueMarks = [...new Set(marksList)];
            const marksPerQ: number = Number(uniqueMarks.length === 1 ? uniqueMarks[0] : (s.marks_per_question || 1));
            const totalSecMarks = s.total_marks || (qCount * marksPerQ);
            if (uniqueMarks.length <= 1) {
              calcText = `${qCount} × ${marksPerQ} = ${totalSecMarks}`;
            } else {
              calcText = `${qCount} Qs = ${totalSecMarks} Marks`;
            }
          }

          const sectionInstructions = s.sub_heading || s.instructions || '';
          const sectionName = s.name || s.section_name || String.fromCharCode(65 + sIdx);

          sectionsHtml += `
            <div class="paper-section-heading-wrap">
              <div class="paper-section-spacer"></div>
              <div class="paper-section-heading"><u>Section ${sectionName}</u></div>
              <div class="paper-section-marks-calc">${calcText}</div>
            </div>
            ${sectionInstructions ? `<div class="paper-section-instructions">${sectionInstructions}</div>` : ''}
          `;

          qList.forEach((q: any) => {
            const marks = q.marks ? `[${q.marks}]` : '[1]';
            const rawQText = q.question_text || q.text || q.question || 'Question text';
            const qText = this.mathService.render(rawQText);

            let optionsHtml = '';
            const questionType = String(
              q.type || q.question_type || s.question_type || ''
            ).toLowerCase();
            const isDescriptive =
              String(s.question_type || '').toLowerCase() === 'descriptive' ||
              questionType.includes('descriptive') ||
              questionType.includes('subjective');

            if (!isDescriptive && q.options && q.options.length) {
              const optionsItems = q.options
                .map((opt: any, optIdx: number) => {
                  const optFormatted = formatOpt(opt, optIdx);
                  return `<div class="paper-q-option">${this.mathService.render(optFormatted)}</div>`;
                })
                .join('');
              optionsHtml = `<div class="paper-q-options-grid">${optionsItems}</div>`;
            }

            const qImgUrl = q.image_url || (q.media && q.media[0] ? (q.media[0].file_url || q.media[0].url) : '');
            const qImgHtml = qImgUrl ? `<div class="paper-q-media" style="margin: 6px 0 8px 28px; text-align: center;"><img src="${qImgUrl}" alt="Question Image" style="max-width: 100%; max-height: 260px; object-fit: contain; display: inline-block;" /></div>` : '';

            sectionsHtml += `
              <div class="paper-question-item">
                <div class="paper-q-header">
                  <span class="paper-q-num">${globalQIdx}.</span>
                  <span class="paper-q-text">${qText}</span>
                  <span class="paper-q-marks">${marks}</span>
                </div>
                ${qImgHtml}
                ${optionsHtml}
              </div>
            `;
            globalQIdx++;
          });
        });
      } else {
        sectionsHtml = '<p style="text-align: center; margin-top: 40px; color: #64748b;">No questions added to this test yet.</p>';
      }

      printWin.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <title>${rawTitle} - Question Paper</title>
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css">
            <style>
              @page {
                size: A4 portrait;
                margin: 12mm 15mm;
              }
              * {
                box-sizing: border-box;
              }
              html, body {
                font-family: 'Times New Roman', Times, serif;
                color: #111;
                line-height: 1.5;
                margin: 0 !important;
                padding: 24px 32px !important;
                background: #ffffff;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
              .paper-container {
                max-width: 820px;
                margin: 0 auto;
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
                margin: 14px 0 2px;
                break-after: avoid;
                page-break-after: avoid;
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
                break-after: avoid;
                page-break-after: avoid;
              }
              .paper-question-item {
                margin-bottom: 10px;
                font-size: 13.5px;
                color: #111;
                break-inside: avoid;
                page-break-inside: avoid;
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
                font-size: 13.5px;
                color: #111;
                line-height: 1.35;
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
              .paper-q-option .katex-display > .katex,
              .paper-q-option .katex-display > .katex > .katex-html {
                display: inline !important;
                text-align: left !important;
                text-align: -webkit-left !important;
                white-space: normal !important;
              }
              @media print {
                body {
                  padding: 0 !important;
                }
              }
            </style>
          </head>
          <body>
            <div class="paper-container">
              <div class="paper-school-name">${schoolName}</div>
              ${metaLine ? `<div class="paper-meta-line">${metaLine}</div>` : ''}
              <div class="paper-test-type">${testTypeLabel}</div>
              ${formattedDate ? `
              <div class="paper-header-row" style="margin-bottom: 2px;">
                <span>Date: ${formattedDate}</span>
              </div>` : ''}
              <div class="paper-header-row">
                <span>Time: ${durationText}</span>
                <span>Maximum Marks: ${maxMarks}</span>
              </div>
              <hr class="paper-divider">
              ${sectionsHtml}
            </div>
            <script>
              window.onload = function() { window.print(); };
            </script>
          </body>
        </html>
      `);
      printWin.document.close();
    };

    this.loader.show();
    if (examId) {
      this.http
        .get<any>(this.buildExamDetailsUrl(examId, e))
        .subscribe({
          next: (res) => {
            const item =
              Array.isArray(res?.data) && res.data.length ? res.data[0] : res?.data || e;
            generateDoc(item);
          },
          error: () => generateDoc(e),
        });
    } else {
      generateDoc(e);
    }
  }

  downloadEvaluationGuide(e: any): void {
    const examId = e?.master_exam_id || e?.exam_id || e?.test_id || e?.id;
    const generateGuide = (item: any) => {
      this.loader.hide();
      const printWin = window.open('', '_blank', 'width=950,height=800');
      if (!printWin) {
        try {
          notify('Please allow popups to download/print the answer key', 'info');
        } catch (_) {}
        return;
      }

      // 1. School / Institute Name
      let schoolName = '';
      if (item?.institute?.name || item?.institute?.institute_name) {
        schoolName = item.institute.name || item.institute.institute_name;
      } else if (item?.institute_name) {
        schoolName = item.institute_name;
      } else if (e?.institute_name || e?.institute?.name) {
        schoolName = e.institute_name || e.institute?.name;
      } else if (item?.institute_id || e?.institute_id) {
        const iId = String(item?.institute_id || e?.institute_id);
        const match = (this.institutes || []).find((i: any) => String(i.institute_id || i.id) === iId);
        if (match) schoolName = (match as any).name || match.institute_name || '';
      }
      schoolName = (schoolName || 'INSTITUTE NAME').trim().toUpperCase();

      // 2. Department, Team / Year, Subject (Meta Line)
      let deptName = '';
      const depts = item.departments || e.departments;
      if (Array.isArray(depts) && depts.length) {
        deptName = this.getSelectedName(this.departments, depts[0]) || depts[0];
      }
      let teamName = '';
      const teams = item.teams || e.teams;
      if (Array.isArray(teams) && teams.length) {
        teamName = this.getSelectedName(this.teams, teams[0]) || teams[0];
      }
      const subj = item.subject_name || item.subject || e.subject_name || e.subject || '';
      const metaParts = [deptName, teamName, subj].filter(Boolean).map((x: any) => String(x).trim().toUpperCase());
      const metaLine = metaParts.join(' · ');

      // 3. Test Type / Title
      const examType = item.exam_type || item.examType || e.exam_type || e.examType || '';
      const rawTitle = item.title || e.title || 'Question Paper';
      const examTypePrefix = examType ? `${String(examType).trim().toUpperCase()} – ` : '';
      const testTypeLabel = `${examTypePrefix}${rawTitle.trim().toUpperCase()} (ANSWER KEY)`;

      // 4. Exam Date (formatted as DD-MM-YYYY)
      const rawDate = item.exam_date || item.start_time || item.start || e.exam_date || e.start_time || e.start || '';
      let formattedDate = '';
      if (rawDate) {
        const dStr = String(rawDate).split('T')[0].trim();
        if (dStr.includes('-')) {
          const parts = dStr.split('-');
          if (parts.length === 3) {
            formattedDate = parts[0].length === 4 ? `${parts[2]}-${parts[1]}-${parts[0]}` : dStr;
          }
        } else {
          const d = new Date(rawDate);
          if (!isNaN(d.getTime())) {
            const dd = String(d.getDate()).padStart(2, '0');
            const mm = String(d.getMonth() + 1).padStart(2, '0');
            const yyyy = d.getFullYear();
            formattedDate = `${dd}-${mm}-${yyyy}`;
          }
        }
      }

      // 5. Time & Total Marks
      const durationSource = e?.schedule_id && e?.duration_mins ? e : item;
      const durationText = this.getDurationDisplay(durationSource) || '10 Mins';
      const maxMarks = this.getTotalMarksCount(item) || item.total_marks || e.total_marks || 0;

      // 6. Format Options helper
      const formatOpt = (opt: any, optIdx: number): string => {
        let text = typeof opt === 'string' ? opt : (opt?.text || opt?.option_text || opt?.label || opt?.value || '');
        text = (text || '').trim();
        if (/^\(?[a-zA-Z0-9][\.\)\:\-]\s*/.test(text)) {
          return text;
        }
        const prefix = `(${String.fromCharCode(97 + optIdx)})`;
        return `${prefix} ${text}`;
      };

      // 7. Sections & Questions Flow
      let sectionsHtml = '';
      const sections = item.sections || [];
      let globalQIdx = 1;

      if (sections.length > 0) {
        sections.forEach((s: any, sIdx: number) => {
          const qList = s.questions || [];
          const qCount = qList.length;

          // Marks calculation string (e.g. 10 × 1 = 10)
          let calcText = '';
          if (s.calculation || s.sectionCalculation) {
            calcText = s.calculation || s.sectionCalculation;
          } else if (qCount > 0) {
            const marksList = qList.map((q: any) => Number(q.marks) || 0).filter((m: number) => m > 0);
            const uniqueMarks = [...new Set(marksList)];
            const marksPerQ: number = Number(uniqueMarks.length === 1 ? uniqueMarks[0] : (s.marks_per_question || 1));
            const totalSecMarks = s.total_marks || (qCount * marksPerQ);
            if (uniqueMarks.length <= 1) {
              calcText = `${qCount} × ${marksPerQ} = ${totalSecMarks}`;
            } else {
              calcText = `${qCount} Qs = ${totalSecMarks} Marks`;
            }
          }

          const sectionInstructions = s.sub_heading || s.instructions || '';
          const sectionName = s.name || s.section_name || String.fromCharCode(65 + sIdx);

          sectionsHtml += `
            <div class="paper-section-heading-wrap">
              <div class="paper-section-spacer"></div>
              <div class="paper-section-heading"><u>Section ${sectionName}</u></div>
              <div class="paper-section-marks-calc">${calcText}</div>
            </div>
            ${sectionInstructions ? `<div class="paper-section-instructions">${sectionInstructions}</div>` : ''}
          `;

          qList.forEach((q: any) => {
            const marks = q.marks ? `[${q.marks}]` : '[1]';
            const qType = String(q.question_type || q.type || s.question_type || '').toLowerCase();
            const isDescriptive =
              qType.includes('descriptive') ||
              qType.includes('subjective') ||
              ['fill', 'paragraph', 'essay', 'long_answer', 'description'].includes(qType);

            let correctAns = q.answer || '';
            if (!correctAns && q.options && q.options.length) {
              const correctOptIdx = q.options.findIndex((o: any) => o.is_correct || o.isCorrect || o.is_correct === 1);
              if (correctOptIdx >= 0) {
                const opt = q.options[correctOptIdx];
                if (isDescriptive) {
                  correctAns = (
                    typeof opt === 'string'
                      ? opt
                      : opt?.text || opt?.option_text || opt?.label || opt?.value || ''
                  ).trim();
                } else {
                  correctAns = formatOpt(opt, correctOptIdx);
                }
              }
            }
            if (!correctAns) correctAns = 'Refer to model answer rubric';

            const rawQText = q.question_text || q.text || q.question || 'Question';
            const qText = this.mathService.render(rawQText);
            const ansText = this.mathService.render(correctAns);
            const explanationHtml = q.explanation
              ? `<div style="margin-top: 4px; margin-left: 28px; font-size: 12px; color: #555; font-style: italic;"><strong>Explanation:</strong> ${this.mathService.render(q.explanation)}</div>`
              : '';

            const qImgUrl = q.image_url || (q.media && q.media[0] ? (q.media[0].file_url || q.media[0].url) : '');
            const qImgHtml = qImgUrl ? `<div class="paper-q-media" style="margin: 6px 0 8px 28px; text-align: center;"><img src="${qImgUrl}" alt="Question Image" style="max-width: 100%; max-height: 260px; object-fit: contain; display: inline-block;" /></div>` : '';

            const ms = q.marking_scheme;
            let msSummary = '';
            if (ms && typeof ms === 'object') {
              if (Array.isArray(ms.steps) && ms.steps.length) {
                const optASteps: string[] = [];
                const optBSteps: string[] = [];
                const generalSteps: string[] = [];
                for (const st of ms.steps) {
                  const m = String(st?.marks ?? '').trim();
                  let c = String(st?.criterion ?? '').trim();
                  if (!m && !c) continue;
                  const optAMatch = c.match(/^\[(?:Option|Choice)\s*A\]\s*:?\s*/i);
                  const optBMatch = c.match(/^\[(?:Option|Choice)\s*B\]\s*:?\s*/i);
                  if (optAMatch) {
                    c = c.slice(optAMatch[0].length).trim();
                    optASteps.push(m && c ? `${m} for ${c}` : c || m);
                  } else if (optBMatch) {
                    c = c.slice(optBMatch[0].length).trim();
                    optBSteps.push(m && c ? `${m} for ${c}` : c || m);
                  } else {
                    generalSteps.push(m && c ? `${m} for ${c}` : c || m);
                  }
                }
                if (optASteps.length || optBSteps.length) {
                  const parts: string[] = [];
                  if (optASteps.length) parts.push(`Option A: ${optASteps.join('; ')}`);
                  if (optBSteps.length) parts.push(`Option B: ${optBSteps.join('; ')}`);
                  if (generalSteps.length) parts.push(generalSteps.join('; '));
                  msSummary = parts.join(' | OR ');
                } else if (generalSteps.length) {
                  msSummary = generalSteps.join('; ');
                }
              }
              if (!msSummary) {
                msSummary = String(ms.note ?? '').trim();
              }
            }
            const msTotal = ms?.total_marks || q.marks || 1;
            const msUnit = msTotal === 1 ? 'Mark' : 'Marks';
            const msHtml = msSummary
              ? `<div class="paper-q-marking-scheme"><span class="ms-preview-title">Marking Scheme (${msTotal} ${msUnit}):</span><span class="ms-preview-text">${this.mathService.render(msSummary)}</span></div>`
              : '';

            sectionsHtml += `
              <div class="paper-question-item">
                <div class="paper-q-header">
                  <span class="paper-q-num">${globalQIdx}.</span>
                  <span class="paper-q-text">${qText}</span>
                  <span class="paper-q-marks">${marks}</span>
                </div>
                ${qImgHtml}
                <div class="paper-q-answer">
                  <span class="ans-badge">Ans:</span>
                  <span class="ans-value">${ansText}</span>
                </div>
                ${msHtml}
                ${explanationHtml}
              </div>
            `;
            globalQIdx++;
          });
        });
      } else {
        sectionsHtml = '<p style="text-align: center; margin-top: 40px; color: #64748b;">No questions available in this test.</p>';
      }

      printWin.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <meta charset="utf-8">
            <title>${rawTitle} - Answer Key</title>
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.8/dist/katex.min.css">
            <style>
              @page {
                size: A4 portrait;
                margin: 12mm 15mm;
              }
              * {
                box-sizing: border-box;
              }
              html, body {
                font-family: 'Times New Roman', Times, serif;
                color: #111;
                line-height: 1.5;
                margin: 0 !important;
                padding: 24px 32px !important;
                background: #ffffff;
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
              .paper-container {
                max-width: 820px;
                margin: 0 auto;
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
                margin: 14px 0 2px;
                break-after: avoid;
                page-break-after: avoid;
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
                break-after: avoid;
                page-break-after: avoid;
              }
              .paper-question-item {
                margin-bottom: 10px;
                font-size: 13.5px;
                color: #111;
                break-inside: avoid;
                page-break-inside: avoid;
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
                font-size: 13.5px;
                color: #111;
                line-height: 1.35;
              }
              .paper-q-marks {
                flex-shrink: 0;
                font-weight: 700;
                margin-left: 12px;
                white-space: nowrap;
                color: #000;
                font-size: 13px;
              }
              .paper-q-answer {
                display: flex;
                align-items: baseline;
                gap: 6px;
                margin-top: 4px;
                margin-left: 0;
                font-size: 13px;
                line-height: 1.35;
              }
              .ans-badge {
                font-weight: 700;
                color: #15803d;
                flex-shrink: 0;
              }
              .ans-value {
                font-weight: 600;
                color: #0f172a;
                word-break: break-word;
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
              @media print {
                body {
                  padding: 0 !important;
                }
              }
            </style>
          </head>
          <body>
            <div class="paper-container">
              <div class="paper-school-name">${schoolName}</div>
              ${metaLine ? `<div class="paper-meta-line">${metaLine}</div>` : ''}
              <div class="paper-test-type">${testTypeLabel}</div>
              ${formattedDate ? `
              <div class="paper-header-row" style="margin-bottom: 2px;">
                <span>Date: ${formattedDate}</span>
              </div>` : ''}
              <div class="paper-header-row">
                <span>Time: ${durationText}</span>
                <span>Maximum Marks: ${maxMarks}</span>
              </div>
              <hr class="paper-divider">
              ${sectionsHtml}
            </div>
            <script>
              window.onload = function() { window.print(); };
            </script>
          </body>
        </html>
      `);
      printWin.document.close();
    };

    this.loader.show();
    if (examId) {
      this.http
        .get<any>(this.buildExamDetailsUrl(examId, e))
        .subscribe({
          next: (res) => {
            const item =
              Array.isArray(res?.data) && res.data.length ? res.data[0] : res?.data || e;
            generateGuide(item);
          },
          error: () => generateGuide(e),
        });
    } else {
      generateGuide(e);
    }
  }
  private filtersOverlayRef: OverlayRef | null = null;

  get showLocationAndIndustryFilters(): boolean {
    return this.isSuperAdmin && !this.globalInstituteContext.isGlobalFilterActive();
  }

  onFilterSelectOpened(opened: boolean, field: 'country' | 'city' | 'industry' | 'sector') {
    if (opened) {
      setTimeout(() => {
        try {
          const input = document.querySelector(
            '.cdk-overlay-pane .select-search-input'
          ) as HTMLInputElement | null;
          input?.focus();
        } catch (e) {}
      });
    }
  }

  stopFilterSearchEvent(event: Event) {
    event.stopPropagation();
  }

  onFilterInstituteOpenedChange(opened: boolean) {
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
      this.instituteFilterSearch = '';
    }
  }

  onFilterDepartmentOpenedChange(opened: boolean) {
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

  onFilterTeamOpenedChange(opened: boolean) {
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

  onInstituteSelectionChange() {
    const institutes = this.selectedInstitutes || [];
    this.selectedInstitute = institutes[institutes.length - 1] || '';

    if (!institutes.length) {
      this.departments = [];
      this.teams = [];
      this.subjects = [];
      this.selectedSubjects = [];
      return;
    }

    // Fetch departments for ALL selected institutes
    const deptRequests = institutes.map((id) =>
      this.http.get<any>(`${API_BASE}/get-department-list`, { params: { institute_id: id } })
    );
    forkJoin(deptRequests).subscribe({
      next: (responses) => {
        let combined: any[] = [];
        responses.forEach((res) => {
          const arr = Array.isArray(res) ? res : res?.data || [];
          combined = combined.concat(arr);
        });
        const seen = new Set();
        this.departments = combined
          .map((d: any) => ({
            id: d.dept_id || d.id || d.deptId || '',
            name: d.name || d.dept_name || '',
          }))
          .filter((d) => d.id && !seen.has(d.id) && seen.add(d.id));
      },
      error: () => {
        this.departments = [];
      },
    });

    // Fetch teams for ALL selected institutes
    const teamRequests = institutes.map((id) =>
      this.http.get<any>(`${API_BASE}/get-teams-list`, { params: { institute_id: id } })
    );
    forkJoin(teamRequests).subscribe({
      next: (responses) => {
        let combined: any[] = [];
        responses.forEach((res) => {
          const arr = Array.isArray(res) ? res : res?.data || [];
          combined = combined.concat(arr);
        });
        const seen = new Set();
        this.teams = combined
          .map((t: any) => ({
            id: t.team_id || t.id || t.teamId || '',
            name: t.name || t.team_name || '',
            department_id: t.department_id || t.departmentId || t.dept_id || null,
            department_name: t.department_name || t.department || null,
          }))
          .filter((t) => t.id && !seen.has(t.id) && seen.add(t.id));
      },
      error: () => {
        this.teams = [];
      },
    });

    // Fetch subjects for ALL selected institutes
    const subjectRequests = institutes.map((id) =>
      this.http.get<any>(`${API_BASE}/get-subject-list`, {
        params: { institute_id: id, active_only: 'true' },
      })
    );
    forkJoin(subjectRequests).subscribe({
      next: (responses) => {
        let combined: any[] = [];
        responses.forEach((res) => {
          const arr = Array.isArray(res) ? res : res?.data || [];
          combined = combined.concat(arr);
        });
        const seen = new Set();
        this.subjects = combined
          .map((s: any) => ({
            id: String(s.subject_id || s.id || ''),
            name: s.subject_name || s.name || '',
          }))
          .filter((s) => s.id && s.name && !seen.has(s.id) && seen.add(s.id));
      },
      error: () => {
        this.subjects = [];
      },
    });
  }

  loadCountries() {
    this.http.get<any>(`${API_BASE}/registered-countries`).subscribe({
      next: (res) => {
        const list = Array.isArray(res?.data) ? res.data : [];
        if (list.length > 0) {
          this.countries = list;
          return;
        }
        this.fallbackLoadCountries();
      },
      error: () => {
        this.fallbackLoadCountries();
      },
    });
  }

  private fallbackLoadCountries() {
    const url = `${API_BASE}/location-hierarchy`;
    this.http.get<any>(url).subscribe({
      next: (res) => {
        try {
          const countries = res?.data?.countries || res?.countries || res?.data || [];
          this.locationHierarchyRaw = Array.isArray(countries) ? countries : [];
          this.loadRegisteredInstituteCountries(this.locationHierarchyRaw);
        } catch (e) {
          this.countries = [];
        }
      },
      error: () => {
        this.countries = [];
      },
    });
  }

  private loadRegisteredInstituteCountries(locationCountries: any[]) {
    this.countries = [];
    this.http.get<any>(`${API_BASE}/get-institutes`).subscribe({
      next: (res) => {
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
        this.countries = [];
      },
    });
  }

  private loadCitiesForCountry(countryCodes: string | string[]) {
    this.filterCityOptions = [];
    const codes = (Array.isArray(countryCodes) ? countryCodes : [countryCodes]).filter(Boolean);
    if (!codes.length) return;

    const requests = codes.map((code) =>
      this.http.get<any>(`${API_BASE}/location-hierarchy`, { params: { country_id: code } })
    );

    forkJoin(requests).subscribe({
      next: (responses) => {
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
        this.filterCityOptions = [];
      },
    });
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

  onCountryFilterChange() {
    this.filterCity = '';
    this.selectedCities = [];
    const countryCodes = this.selectedCountries?.length
      ? this.selectedCountries
      : this.filterCountry
        ? [this.filterCountry]
        : [];
    this.loadCitiesForCountry(countryCodes);
    this.refreshInstituteScope();
  }

  onCityFilterChange() {
    this.refreshInstituteScope();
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
    this.selectedSectors = [];
    this.filterSector = '';
    this.refreshInstituteScope();
  }

  onSectorFilterChange() {
    this.refreshInstituteScope();
  }

  refreshInstituteScope() {
    if (!this.isSuperAdmin) return;
    const params: any = {};
    if (this.selectedCountries && this.selectedCountries.length)
      params.country = this.selectedCountries.join(',');
    else if (this.filterCountry) params.country = this.filterCountry;
    if (this.selectedCities && this.selectedCities.length) {
      const cityCodes = this.selectedCities
        .map((name) => this.resolveCityId(name) || name)
        .filter(Boolean);
      if (cityCodes.length) params.city = cityCodes.join(',');
    } else {
      const cityId = this.resolveCityId(this.filterCity);
      if (cityId) params.city = cityId;
    }
    if (this.selectedIndustries && this.selectedIndustries.length)
      params.industry = this.selectedIndustries.join(',');
    else if (this.filterIndustry) params.industry = this.filterIndustry;
    if (this.selectedSectors && this.selectedSectors.length)
      params.sector = this.selectedSectors.join(',');
    else if (this.filterSector) params.sector = this.filterSector;

    const clearStaleInstituteSelection = () => {
      if (
        this.selectedInstitute &&
        !this.institutes.some((i) => String(i.institute_id) === String(this.selectedInstitute))
      ) {
        this.onInstituteAutocompleteSelected('');
      }
    };

    if (!Object.keys(params).length) {
      this.loadInstitutes();
      return;
    }

    this.http.get<any>(`${API_BASE}/get-institutes`, { params }).subscribe({
      next: (res) => {
        const data = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        this.institutes = (data || [])
          .map((r: any) => ({
            institute_name: r.institute_name || r.name || r.short_name || '',
            short_name: r.short_name || r.institute_name || r.name || '',
            institute_id: r.institute_id || r.id || r._id || '',
            industry_type: r.industry_type || r.industry || '',
            industry_sector: r.industry_sector || r.sector || '',
          }))
          .filter((i: any) => !!i.institute_id);
        this.allInstitutes = [...this.institutes];
        clearStaleInstituteSelection();
      },
      error: () => {
        this.institutes = [];
      },
    });
  }

  get filteredTestOptions(): Array<{ id: string; title: string }> {
    if (this.isSuperAdmin && !this.selectedInstitute) return [];
    const term = (this.testSearchTerm || this.filterName || '').trim().toLowerCase();
    if (!term) return this.testOptions;
    return this.testOptions.filter((t) => t.title.toLowerCase().includes(term));
  }

  loadTestOptions(instId?: string) {
    if (this.isSuperAdmin && !instId) {
      this.testOptions = [];
      return;
    }
    const url = `${API_BASE}/get-exams-list`;
    const params: any = {};
    if (instId) params.institute_id = instId;
    if (this.selectedDepartments && this.selectedDepartments.length)
      params.departments = this.selectedDepartments.join(',');
    if (this.selectedTeams && this.selectedTeams.length)
      params.teams = this.selectedTeams.join(',');
    this.http.get<any>(url, { params }).subscribe({
      next: (res) => {
        const arr = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        const mapped = arr
          .map((x: any) => ({
            id: String(x.test_id || x.exam_id || x.id || ''),
            title: String(x.title || x.name || x.exam_name || '').trim(),
          }))
          .filter((x: any) => !!x.title);

        const uniqueMap = new Map<string, { id: string; title: string }>();
        mapped.forEach((item: any) => {
          const key = item.title.toLowerCase();
          if (!uniqueMap.has(key)) uniqueMap.set(key, item);
        });

        this.testOptions = Array.from(uniqueMap.values()).sort((a, b) =>
          a.title.localeCompare(b.title)
        );
      },
      error: (err) => {
        console.warn('Failed to load test options', err);
        this.testOptions = [];
      },
    });
  }

  ngOnInit(): void {
    this.pageMeta.setMeta('Create/Edit Paper Test');
    this.loadCountries();
    this.loadInstitutes();
    this.loadTestOptions(this.selectedInstitute);
    this.globalInstituteSub = this.globalInstituteContext.activeInstitute$.subscribe((context) => {
      const instituteId = context?.institute_id || '';
      if (instituteId) {
        if (instituteId === this.activeInstituteId) return;
        this.resetForInstituteChange(instituteId);
        return;
      }
      if (this.activeInstituteId) this.resetAfterGlobalInstituteClear();
    });
    this.route.queryParamMap.subscribe((params) => {
      const tabParam = params.get('tab');
      if (tabParam === 'published') {
        this.router.navigate(['/scheduled-paper-tests'], { replaceUrl: true });
        return;
      }
      this.activeTab = 'drafts';
      this.updateDisplayedColumns();
      this.updateFilteredExams();
    });

    const restoredReturnState = this.restoreTestsReturnState();
  }

  private filtersDocClickCleanup: (() => void) | null = null;

  openFiltersOverlay() {
    if (!this.filtersBtn) return;
    this.closeFiltersOverlay();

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
    this.filtersOverlayRef.keydownEvents().subscribe((ev: any) => {
      if (ev.key === 'Escape') this.closeFiltersOverlay();
    });

    const portal = new TemplatePortal(this.filtersPanelTpl, this.vcr);
    this.filtersOverlayRef.attach(portal);

    const onDocPointerDown = (ev: PointerEvent) => {
      const target = ev.target as HTMLElement | null;
      if (!target) return;
      if (this.filtersBtn?.nativeElement?.contains(target)) return;
      if (target.closest('.cdk-overlay-pane')) return;

      const panelEl = this.filtersOverlayRef?.overlayElement?.querySelector('.filters-panel') as HTMLElement | null;
      if (!panelEl) return;

      const rect = panelEl.getBoundingClientRect();
      const clickedInsidePanel =
        ev.clientX >= rect.left &&
        ev.clientX <= rect.right &&
        ev.clientY >= rect.top &&
        ev.clientY <= rect.bottom;

      if (!clickedInsidePanel) {
        setTimeout(() => this.closeFiltersOverlay());
      }
    };

    document.addEventListener('pointerdown', onDocPointerDown, true);
    this.filtersDocClickCleanup = () =>
      document.removeEventListener('pointerdown', onDocPointerDown, true);
  }

  closeFiltersOverlay() {
    if (this.filtersDocClickCleanup) {
      this.filtersDocClickCleanup();
      this.filtersDocClickCleanup = null;
    }
    if (this.filtersOverlayRef) {
      try {
        this.filtersOverlayRef.dispose();
      } catch (e) {}
      this.filtersOverlayRef = null;
    }
  }

  ngAfterViewInit(): void {
    this.dataSource.sortingDataAccessor = (item: any, property: string) => {
      if (property === 'title' || property === 'scheduler_name' || property === 'name') {
        const title = item?.scheduler_name || item?.schedule_name || item?.title || '';
        const match = title.match(/(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})/);
        if (match) {
          const [, dd, mm, yyyy, hh, min] = match;
          return new Date(Number(yyyy), Number(mm) - 1, Number(dd), Number(hh), Number(min)).getTime();
        }
        const raw = item?.created_date || item?.created_at || item?.start_time;
        if (raw) {
          const s = String(raw).endsWith('Z') || String(raw).includes('+') ? String(raw) : String(raw) + 'Z';
          return new Date(s).getTime();
        }
        return 0;
      }
      return item[property] || '';
    };
    this.dataSource.sort = this.sort;
  }

  ngOnDestroy(): void {
    this.globalInstituteSub?.unsubscribe();
    this.saveTestsReturnState();
  }

  get appliedFilterChips(): Array<{
    key: string;
    label: string;
    removable: boolean;
    tooltip?: string;
  }> {
    if (!this.hasAppliedFilters) return [];
    const chips: Array<{ key: string; label: string; removable: boolean; tooltip?: string }> = [];

    // Country
    if (this.selectedCountries && this.selectedCountries.length) {
      if (this.selectedCountries.length === 1) {
        const cName = this.getCountryLabel(this.selectedCountries[0]);
        chips.push({ key: 'country', label: `Country: ${cName}`, removable: true, tooltip: cName });
      } else {
        const cNames = this.selectedCountries
          .map((code) => this.getCountryLabel(code))
          .filter(Boolean);
        chips.push({
          key: 'country',
          label: `Country: ${this.selectedCountries.length} selected`,
          removable: true,
          tooltip: cNames.join(', '),
        });
      }
    } else if (this.filterCountry) {
      const cName = this.getCountryLabel(this.filterCountry);
      chips.push({ key: 'country', label: `Country: ${cName}`, removable: true, tooltip: cName });
    }

    if (this.selectedCities && this.selectedCities.length) {
      chips.push({
        key: 'city',
        label: `City: ${this.selectedCities.join(', ')}`,
        removable: true,
      });
    } else if (this.filterCity) {
      chips.push({ key: 'city', label: `City: ${this.filterCity}`, removable: true });
    }

    // Industry
    if (this.selectedIndustries && this.selectedIndustries.length) {
      if (this.selectedIndustries.length === 1) {
        chips.push({
          key: 'industry',
          label: `Industry: ${this.selectedIndustries[0]}`,
          removable: true,
          tooltip: this.selectedIndustries[0],
        });
      } else {
        chips.push({
          key: 'industry',
          label: `Industry: ${this.selectedIndustries.length} selected`,
          removable: true,
          tooltip: this.selectedIndustries.join(', '),
        });
      }
    } else if (this.filterIndustry) {
      chips.push({
        key: 'industry',
        label: `Industry: ${this.filterIndustry}`,
        removable: true,
        tooltip: this.filterIndustry,
      });
    }

    // Sector
    if (this.selectedSectors && this.selectedSectors.length) {
      if (this.selectedSectors.length === 1) {
        chips.push({
          key: 'sector',
          label: `Sector: ${this.selectedSectors[0]}`,
          removable: true,
          tooltip: this.selectedSectors[0],
        });
      } else {
        chips.push({
          key: 'sector',
          label: `Sector: ${this.selectedSectors.length} selected`,
          removable: true,
          tooltip: this.selectedSectors.join(', '),
        });
      }
    } else if (this.filterSector) {
      chips.push({
        key: 'sector',
        label: `Sector: ${this.filterSector}`,
        removable: true,
        tooltip: this.filterSector,
      });
    }

    if (this.selectedInstitutes && this.selectedInstitutes.length) {
      this.selectedInstitutes.forEach((id) =>
        chips.push({
          key: `institute:${id}`,
          label: `Institute: ${this.getInstituteLabel(id)}`,
          removable: this.isSuperAdmin,
        })
      );
    } else if (this.selectedInstitute) {
      chips.push({
        key: 'institute',
        label: `Institute: ${this.getInstituteLabel(this.selectedInstitute)}`,
        removable: this.isSuperAdmin,
      });
    }
    if (this.filterName)
      chips.push({ key: 'name', label: `Test: ${this.filterName}`, removable: true });
    (this.selectedDepartments || []).forEach((id) =>
      chips.push({
        key: `department:${id}`,
        label: `${this.terminology.deptLabel}: ${this.getSelectedName(this.departments, id)}`,
        removable: true,
      })
    );
    (this.selectedTeams || []).forEach((id) =>
      chips.push({
        key: `team:${id}`,
        label: `${this.terminology.teamLabel}: ${this.getSelectedName(this.teams, id)}`,
        removable: true,
      })
    );
    (this.selectedSubjects || []).forEach((id) =>
      chips.push({
        key: `subject:${id}`,
        label: `Subject: ${this.getSelectedName(this.subjects, id)}`,
        removable: true,
      })
    );
    if (this.filterCreationDateAfter)
      chips.push({
        key: 'created_after',
        label: `Created after: ${this.formatFilterDate(this.filterCreationDateAfter)}`,
        removable: true,
      });
    if (this.filterCreationDate)
      chips.push({
        key: 'created_before',
        label: `Created before: ${this.formatFilterDate(this.filterCreationDate)}`,
        removable: true,
      });
    if (this.filterActiveStatus !== null && typeof this.filterActiveStatus !== 'undefined')
      chips.push({
        key: 'active_status',
        label: `Status: ${this.filterActiveStatus ? 'Active' : 'Inactive'}`,
        removable: true,
      });
    if (this.filterCreatedByMe)
      chips.push({ key: 'created_by_me', label: 'Created by me', removable: true });
    return chips;
  }

  removeAppliedFilter(key: string) {
    if (!key) return;
    if (key === 'country') {
      this.selectedCountries = [];
      this.selectedCities = [];
      this.filterCountry = '';
      this.filterCity = '';
      this.filterCityOptions = [];
      if (this.isSuperAdmin) this.refreshInstituteScope();
    } else if (key === 'city') {
      this.selectedCities = [];
      this.filterCity = '';
      if (this.isSuperAdmin) this.refreshInstituteScope();
    } else if (key === 'industry') {
      this.selectedIndustries = [];
      this.selectedSectors = [];
      this.filterIndustry = '';
      this.filterSector = '';
      if (this.isSuperAdmin) this.refreshInstituteScope();
    } else if (key === 'sector') {
      this.selectedSectors = [];
      this.filterSector = '';
      if (this.isSuperAdmin) this.refreshInstituteScope();
    } else if (key.startsWith('institute:') && this.isSuperAdmin) {
      const idToRemove = key.substring('institute:'.length);
      this.selectedInstitutes = this.selectedInstitutes.filter((id) => String(id) !== idToRemove);
      this.selectedInstitute = this.selectedInstitutes[this.selectedInstitutes.length - 1] || '';
      if (!this.selectedInstitutes.length) {
        this.selectedDepartments = [];
        this.selectedTeams = [];
        this.departments = [];
        this.teams = [];
      }
    } else if (key === 'institute' && this.isSuperAdmin) {
      this.selectedInstitute = '';
      this.selectedInstitutes = [];
      this.instituteSearch = '';
      this.filterName = '';
      this.testOptions = [];
      this.selectedDepartments = [];
      this.selectedTeams = [];
      this.departments = [];
      this.teams = [];
    } else if (key === 'name') this.filterName = '';
    else if (key.startsWith('department:'))
      this.selectedDepartments = this.selectedDepartments.filter(
        (id) => String(id) !== key.substring('department:'.length)
      );
    else if (key.startsWith('team:'))
      this.selectedTeams = this.selectedTeams.filter(
        (id) => String(id) !== key.substring('team:'.length)
      );
    else if (key.startsWith('subject:'))
      this.selectedSubjects = this.selectedSubjects.filter(
        (id) => String(id) !== key.substring('subject:'.length)
      );
    else if (key === 'created_after') this.filterCreationDateAfter = null;
    else if (key === 'created_before') this.filterCreationDate = null;
    else if (key === 'active_status') this.filterActiveStatus = null;
    else if (key === 'created_by_me') this.filterCreatedByMe = false;
    this.refreshAfterFilterChipChange();
  }

  clearAppliedFilters() {
    this.onReset();
  }
  private refreshAfterFilterChipChange() {
    if (this.appliedFilterChips.length) {
      this.loadExamsForInstitute(this.selectedInstitute || undefined);
    } else {
      this.hasAppliedFilters = false;
      this.examLoadSeq++;
      this.allExams = [];
      this.exams = [];
      this.dataSource.data = [];
      this.loadingQuestionPapers = false;
      if (this.paginator) {
        this.paginator.firstPage();
        this.paginator.length = 0;
      }
    }
  }
  private getCountryLabel(code: string): string {
    const found = (this.countries || []).find(
      (c) => String(c.code).toLowerCase() === String(code).toLowerCase()
    );
    return found?.name || code;
  }
  private getInstituteLabel(id: any): string {
    if (!id) return '';
    const found: any = (this.institutes || []).find(
      (i: any) => String(i.institute_id || i.id || i._id) === String(id)
    );
    if (found?.institute_name || found?.short_name || found?.name) {
      return found.institute_name || found.short_name || found.name;
    }
    const globalContext = this.globalInstituteContext?.activeContext;
    if (globalContext && String(globalContext.institute_id) === String(id) && globalContext.institute_name) {
      return globalContext.institute_name;
    }
    return String(id || '');
  }
  private getSelectedName(list: any[], selectedId: any): string {
    if (!selectedId || !list || !list.length) return '';
    const found = (list || []).find(
      (item) =>
        String(item?.id || item?.dept_id || item?.team_id || item?.deptId || item?.teamId) ===
        String(selectedId)
    );
    return found ? found.name || found.dept_name || found.team_name || String(selectedId) : '';
  }
  private formatFilterDate(value: Date): string {
    try {
      return value.toISOString().slice(0, 10);
    } catch (e) {
      return String(value || '');
    }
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

  private getQuestionCount(value: any, questionArray: any[] = []): number {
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
    return questionArray.length;
  }

  private calculateTotalMarks(questions: any, marksPerQuestion: any): number | null {
    const questionCount = this.toNumber(questions);
    const marks = this.toNumber(marksPerQuestion);
    return questionCount !== null && marks !== null ? questionCount * marks : null;
  }

  private deriveMarksFromQuestions(questions: any[]): number | null {
    const marks = Array.from(
      new Set(
        (questions || [])
          .map((q: any) => this.getMarksPerQuestion(q))
          .filter((v: number | null) => v !== null)
      )
    ) as number[];
    return marks.length === 1 ? marks[0] : null;
  }

  showNotEditablePopup() {
    const message =
      'This test cannot be edited because it is currently active or is being attended by users.';
    this.confirmService
      .confirm({
        title: 'Cannot Edit Test',
        message: message,
        confirmText: 'OK',
        cancelText: '',
      })
      .subscribe();
    try {
      notify(message, 'error');
    } catch (e) {}
  }

  /** Build `/get-exams-details` URL including the paper's `institute_id` when available. */
  private buildExamDetailsUrl(examId: any, e?: any, testMode: string | null = 'paper'): string {
    const params: string[] = [`exam_id=${encodeURIComponent(String(examId))}`];
    if (testMode) {
      params.push(`test_mode=${encodeURIComponent(testMode)}`);
    }
    const instId =
      e?.institute?.institute_id ||
      e?.institute_id ||
      (this.selectedInstitutes && this.selectedInstitutes.length === 1
        ? this.selectedInstitutes[0]
        : '');
    if (instId) {
      params.push(`institute_id=${encodeURIComponent(String(instId))}`);
    }
    return `${API_BASE}/get-exams-details?${params.join('&')}`;
  }

  onEdit(e: any) {
    this.loader.show();
    // If we have an id for the exam, fetch the full exam details from the API
    const examId = e?.master_exam_id || e?.exam_id || e?.test_id || e?.id;
    if (examId) {
      const url = this.buildExamDetailsUrl(examId, e);
      this.http.get<any>(url).subscribe({
        next: (res) => {
          let item =
            Array.isArray(res?.data) && res.data.length
              ? res.data[0]
              : res?.data && !Array.isArray(res.data)
                ? res.data
                : res?.item || e;
          if (Array.isArray(item) && item.length === 0) {
            item = e;
          }
          // normalize categories to the flat shape expected by CreateExamComponent.loadEditTest()
          const srcCats = Array.isArray(item.categories)
            ? item.categories
            : Array.isArray(item.category_list)
              ? item.category_list
              : [];
          const mapped = srcCats.map((c: any) => {
            // if category is nested under c.category, prefer that
            const catObj = c.category || {};
            const category_id = catObj.category_id || c.category_id || c.id || c._id || '';
            const category_name =
              catObj.category_name || catObj.name || c.category_name || c.name || '';
            const description = catObj.description || c.description || c.desc || '';
            const questionArray = Array.isArray(c.questions)
              ? c.questions
              : Array.isArray(c.question_list)
                ? c.question_list
                : [];
            const question_ids = questionArray
              .map((q: any) => q.question_id || q.id || q._id || null)
              .filter(Boolean);
            const questionsCount = this.getQuestionCount(c, questionArray);
            const marksPerQuestion =
              this.getMarksPerQuestion(c) ?? this.deriveMarksFromQuestions(questionArray);
            const randomize =
              typeof c.randomize_questions === 'boolean'
                ? c.randomize_questions
                : typeof c.randomize === 'boolean'
                  ? c.randomize
                  : false;
            return {
              category_id,
              category_name,
              description,
              questions: Number(questionsCount) || 0,
              question_ids,
              randomize_questions: !!randomize,
              question_type:
                c.question_type ||
                catObj.question_type ||
                c.type ||
                catObj.type ||
                c.category_type ||
                catObj.category_type ||
                '',
              marks_per_question: marksPerQuestion,
              total_marks:
                this.getTotalMarks(c) ?? this.calculateTotalMarks(questionsCount, marksPerQuestion),
            };
          });
          const editPayload = {
            ...e,
            ...item,
            departments: item.departments || e.departments || [],
            teams: item.teams || e.teams || [],
            sections: Array.isArray(item.sections) && item.sections.length ? item.sections : e.sections || [],
            assigned_users: Array.isArray(item.assigned_users) && item.assigned_users.length ? item.assigned_users : e.assigned_users || [],
            assigned_user_ids: Array.isArray(item.assigned_user_ids) && item.assigned_user_ids.length ? item.assigned_user_ids : e.assigned_user_ids || [],
            categories: mapped,
          };
          try {
            sessionStorage.setItem('edit_exam', JSON.stringify(editPayload));
          } catch (_) {}
          this.saveTestsReturnState();
          this.router.navigate(['/create-question-paper']);
        },
        error: () => {
          // fallback: store the row object we already have (try to normalize if possible)
          try {
            const src = e || {};
            const srcCatsFallback = Array.isArray(src.categories)
              ? src.categories
              : Array.isArray(src.category_list)
                ? src.category_list
                : [];
            const mappedFallback = srcCatsFallback.map((c: any) => ({
              category_id: c.category_id || c.id || c._id || '',
              category_name: c.category_name || c.name || '',
              description: c.description || c.desc || '',
              questions: this.getQuestionCount(
                c,
                Array.isArray(c.questions)
                  ? c.questions
                  : Array.isArray(c.question_list)
                    ? c.question_list
                    : []
              ),
              question_ids: Array.isArray(c.question_ids)
                ? c.question_ids
                : Array.isArray(c.questionIds)
                  ? c.questionIds
                  : [],
              randomize_questions: !!c.randomize_questions,
              question_type: c.question_type || c.type || c.category_type || '',
              marks_per_question:
                this.getMarksPerQuestion(c) ??
                this.deriveMarksFromQuestions(
                  Array.isArray(c.questions)
                    ? c.questions
                    : Array.isArray(c.question_list)
                      ? c.question_list
                      : []
                ),
              total_marks:
                this.getTotalMarks(c) ??
                this.calculateTotalMarks(
                  this.getQuestionCount(
                    c,
                    Array.isArray(c.questions)
                      ? c.questions
                      : Array.isArray(c.question_list)
                        ? c.question_list
                        : []
                  ),
                  this.getMarksPerQuestion(c) ??
                    this.deriveMarksFromQuestions(
                      Array.isArray(c.questions)
                        ? c.questions
                        : Array.isArray(c.question_list)
                          ? c.question_list
                          : []
                    )
                ),
            }));
            const editPayloadFallback = { ...src, categories: mappedFallback };
            sessionStorage.setItem('edit_exam', JSON.stringify(editPayloadFallback));
          } catch (_) {
            try {
              sessionStorage.setItem('edit_exam', JSON.stringify(e));
            } catch (_) {}
          }
          this.saveTestsReturnState();
          this.router.navigate(['/create-question-paper']);
        },
      });
      return;
    }
    try {
      sessionStorage.setItem('edit_exam', JSON.stringify(e));
    } catch (_) {}
    this.saveTestsReturnState();
    this.router.navigate(['/create-question-paper']);
  }

  viewQuestionPaper(e: any) {
    this.loader.show();
    const examId = e?.master_exam_id || e?.exam_id || e?.test_id || e?.id;
    if (examId) {
      const url = this.buildExamDetailsUrl(examId, e);
      this.http.get<any>(url).subscribe({
        next: (res) => {
          let item =
            Array.isArray(res?.data) && res.data.length
              ? res.data[0]
              : res?.data && !Array.isArray(res.data)
                ? res.data
                : res?.item || e;
          if (Array.isArray(item) && item.length === 0) {
            item = e;
          }
          const srcCats = Array.isArray(item.categories)
            ? item.categories
            : Array.isArray(item.category_list)
              ? item.category_list
              : [];
          const mapped = srcCats.map((c: any) => {
            const catObj = c.category || {};
            const category_id = catObj.category_id || c.category_id || c.id || c._id || '';
            const category_name =
              catObj.category_name || catObj.name || c.category_name || c.name || '';
            const description = catObj.description || c.description || c.desc || '';
            const questionArray = Array.isArray(c.questions)
              ? c.questions
              : Array.isArray(c.question_list)
                ? c.question_list
                : [];
            const question_ids = questionArray
              .map((q: any) => q.question_id || q.id || q._id || null)
              .filter(Boolean);
            const questionsCount = this.getQuestionCount(c, questionArray);
            const marksPerQuestion =
              this.getMarksPerQuestion(c) ?? this.deriveMarksFromQuestions(questionArray);
            const randomize =
              typeof c.randomize_questions === 'boolean'
                ? c.randomize_questions
                : typeof c.randomize === 'boolean'
                  ? c.randomize
                  : false;
            return {
              category_id,
              category_name,
              description,
              questions: Number(questionsCount) || 0,
              question_ids,
              randomize_questions: !!randomize,
              question_type:
                c.question_type ||
                catObj.question_type ||
                c.type ||
                catObj.type ||
                c.category_type ||
                catObj.category_type ||
                '',
              marks_per_question: marksPerQuestion,
              total_marks:
                this.getTotalMarks(c) ?? this.calculateTotalMarks(questionsCount, marksPerQuestion),
            };
          });
          const viewPayload = {
            ...e,
            ...item,
            departments: item.departments || e.departments || [],
            teams: item.teams || e.teams || [],
            sections: Array.isArray(item.sections) && item.sections.length ? item.sections : e.sections || [],
            assigned_users: Array.isArray(item.assigned_users) && item.assigned_users.length ? item.assigned_users : e.assigned_users || [],
            assigned_user_ids: Array.isArray(item.assigned_user_ids) && item.assigned_user_ids.length ? item.assigned_user_ids : e.assigned_user_ids || [],
            categories: mapped,
            readOnly: true,
            is_editable: false,
          };
          try {
            sessionStorage.setItem('edit_exam', JSON.stringify(viewPayload));
          } catch (_) {}
          this.loader.hide();
          this.saveTestsReturnState();
          this.router.navigate(['/create-question-paper'], { queryParams: { mode: 'view' } });
        },
        error: () => {
          this.loader.hide();
          const fallbackPayload = {
            ...e,
            readOnly: true,
            is_editable: false,
          };
          try {
            sessionStorage.setItem('edit_exam', JSON.stringify(fallbackPayload));
          } catch (_) {}
          this.saveTestsReturnState();
          this.router.navigate(['/create-question-paper'], { queryParams: { mode: 'view' } });
        },
      });
      return;
    }
    const directPayload = {
      ...e,
      readOnly: true,
      is_editable: false,
    };
    try {
      sessionStorage.setItem('edit_exam', JSON.stringify(directPayload));
    } catch (_) {}
    this.loader.hide();
    this.saveTestsReturnState();
    this.router.navigate(['/create-question-paper'], { queryParams: { mode: 'view' } });
  }

  canEditPublished(e: any): boolean {
    const status = String(e?.evaluation_status || '').trim().toLowerCase();
    const evalCount = Number(e?.evaluated_count || 0);
    return (status === 'pending' || status === '') && evalCount === 0;
  }

  editPublishedSchedule(e: any) {
    if (!this.canEditPublished(e)) {
      try {
        notify('Cannot edit schedule because evaluation has already started.', 'error');
      } catch (_) {}
      return;
    }
    const scheduleId = e?.schedule_id || e?.test_id || e?.id;
    const templateId = e?.master_exam_id || e?.template_id || e?.exam_id;

    const editPayload = {
      ...e,
      schedule_id: scheduleId,
      template_id: templateId,
      schedulerName: e?.scheduler_name || e?.schedule_name || e?.title || '',
      start_time: e?.start_time || e?.exam_date || e?.start || '',
      exam_date: e?.exam_date || e?.start_time || e?.start || '',
      assigned_users: e?.assigned_users || [],
      assigned_user_ids: Array.isArray(e?.assigned_user_ids) && e.assigned_user_ids.length
        ? e.assigned_user_ids
        : (e?.assigned_users || []).map((u: any) => u.user_id || u.id),
      readOnly: false,
      isPublished: true,
      formMode: 'publish',
    };

    try {
      sessionStorage.setItem('edit_exam', JSON.stringify(editPayload));
    } catch (_) {}
    this.saveTestsReturnState();
    this.router.navigate(['/create-question-paper'], {
      queryParams: { mode: 'publish', schedule_id: scheduleId, template_id: templateId }
    });
  }

  deleteSchedule(row: any) {
    const evalCount = Number(
      row?.evaluated_count ??
      row?.evaluated_sheets_count ??
      row?.evaluated_students_count ??
      row?.evaluations_count ??
      0
    );
    if (evalCount > 0) {
      const userText = evalCount === 1 ? '1 user has' : `${evalCount} users have`;
      const message = `Cannot delete scheduled test because ${userText} already been evaluated.`;
      this.confirmService
        .confirm({
          title: 'Cannot Delete Scheduled Test',
          message: message,
          confirmText: 'OK',
          cancelText: '',
        })
        .subscribe();
      try {
        notify(message, 'error');
      } catch (e) {}
      return;
    }

    this.confirmService
      .confirm({
        title: 'Delete Scheduled Test',
        message: 'Delete this scheduled test?',
        confirmText: 'Delete',
        cancelText: 'Cancel',
      })
      .subscribe((ok) => {
        if (!ok) return;
        const id = row.test_id || row.exam_id || row.id;
        if (!id) {
          notify('Unable to delete: test ID not found', 'error');
          return;
        }
        const isPaperSched = !!(row.schedule_id && row.master_exam_id);
        const req$ = isPaperSched
          ? this.http.post<any>(`${API_BASE}/delete-paper-schedule`, { schedule_id: id })
          : this.http.delete<any>(`${API_BASE}/delete-exam?exam_id=${encodeURIComponent(id)}`);
        req$.subscribe({
          next: (res) => {
            try {
              notify('Scheduled test deleted successfully', 'success');
            } catch (e) {}
            // reload exams
            this.loadExamsForInstitute(this.selectedInstitute || undefined);
          },
          error: (err) => {
            console.warn('Failed to delete scheduled test', err);
            const errMsg = err?.error?.statusMessage || 'Failed to delete scheduled test. Please try again later.';
            this.confirmService
              .confirm({
                title: 'Cannot Delete Scheduled Test',
                message: errMsg,
                confirmText: 'OK',
                cancelText: '',
              })
              .subscribe();
            try {
              notify(errMsg, 'error');
            } catch (e) {}
          },
        });
      });
  }

  onView(e: any) {
    // fetch full exam details from API when available, then show modal
    const examId = e?.master_exam_id || e?.exam_id || e?.test_id || e?.id;
    if (examId) {
      const url = this.buildExamDetailsUrl(examId, e, null);
      this.loader.show();
      this.http.get<any>(url).subscribe({
        next: (res) => {
          const item =
            Array.isArray(res?.data) && res.data.length ? res.data[0] : res?.data || res || e;
          // normalize categories to the shape used by the template
          const cats = Array.isArray(item.categories)
            ? item.categories
            : Array.isArray(item.category_list)
              ? item.category_list
              : [];
          item.categories = cats.map((c: any) => {
            // the API may return category object under `category` and number_of_questions/randomize_questions
            const categoryObj = c.category || {
              category_id: c.category_id || c.id,
              category_name: c.category_name || c.name,
              description: c.description || c.desc,
            };
            return {
              category: categoryObj,
              number_of_questions:
                c.number_of_questions ??
                c.count ??
                (Array.isArray(c.questions) ? c.questions.length : 0),
              questions: Array.isArray(c.questions)
                ? c.questions
                : Array.isArray(c.question_list)
                  ? c.question_list
                  : [],
              randomize_questions:
                typeof c.randomize_questions === 'boolean'
                  ? c.randomize_questions
                  : c.randomize || false,
            };
          });
          this.selectedExam = item;
          // Normalize institute and user fields for template friendliness
          try {
            // institute may be returned as `institute` object or as `institute_id`/`institute_name` fields
            if (!this.selectedExam.institute && this.selectedExam.institutes)
              this.selectedExam.institute = this.selectedExam.institutes;
            if (this.selectedExam.institute && typeof this.selectedExam.institute === 'object') {
              this.selectedExam.institute = this.selectedExam.institute;
            }
            // created_by / updated_by may be null, string, or object { name, username }
            const normUser = (u: any) => {
              if (!u && u !== 0) return null;
              if (typeof u === 'string') return u;
              if (typeof u === 'object')
                return u.name || u.username || u.user_name || u.user || JSON.stringify(u);
              return String(u);
            };
            this.selectedExam.created_by = normUser(
              this.selectedExam.created_by || this.selectedExam.creator || null
            );
            this.selectedExam.updated_by = normUser(
              this.selectedExam.updated_by || this.selectedExam.modifier || null
            );
            // Add explicit display fields used by the template
            this.selectedExam.display_institute =
              (this.selectedExam.institute &&
                (this.selectedExam.institute.institute_name || this.selectedExam.institute.name)) ||
              (this.selectedExam.institutes &&
                (this.selectedExam.institutes.institute_name ||
                  this.selectedExam.institutes.name)) ||
              this.selectedExam.institute_name ||
              '';
            this.selectedExam.created_by_display = this.selectedExam.created_by || '—';
            this.selectedExam.updated_by_display = this.selectedExam.updated_by || '—';
          } catch (e) {
            /* ignore normalization errors */
          }
          // initialize expanded map
          try {
            this.selectedExam._expanded = {};
          } catch (e) {
            this.selectedExam._expanded = {};
          }
          this.showModal = true;
          try {
            this.loader.hide();
          } catch (err) {}
        },
        error: (err) => {
          // fallback to the passed object
          try {
            sessionStorage.setItem('view_exam', JSON.stringify(e));
          } catch (_) {}
          this.selectedExam = e || null;
          try {
            if (this.selectedExam) {
              if (!this.selectedExam.institute && this.selectedExam.institutes)
                this.selectedExam.institute = this.selectedExam.institutes;
              const normUser = (u: any) => {
                if (!u && u !== 0) return null;
                if (typeof u === 'string') return u;
                if (typeof u === 'object')
                  return u.name || u.username || u.user_name || u.user || JSON.stringify(u);
                return String(u);
              };
              this.selectedExam.created_by = normUser(
                this.selectedExam.created_by || this.selectedExam.creator || null
              );
              this.selectedExam.updated_by = normUser(
                this.selectedExam.updated_by || this.selectedExam.modifier || null
              );
              this.selectedExam.display_institute =
                (this.selectedExam.institute &&
                  (this.selectedExam.institute.institute_name ||
                    this.selectedExam.institute.name)) ||
                (this.selectedExam.institutes &&
                  (this.selectedExam.institutes.institute_name ||
                    this.selectedExam.institutes.name)) ||
                this.selectedExam.institute_name ||
                '';
              this.selectedExam.created_by_display = this.selectedExam.created_by || '—';
              this.selectedExam.updated_by_display = this.selectedExam.updated_by || '—';
            }
          } catch (e) {}
          this.selectedExam = this.selectedExam || null;
          this.selectedExam._expanded = {};
          this.showModal = true;
          try {
            this.loader.hide();
          } catch (err) {}
        },
      });
      return;
    }
    try {
      sessionStorage.setItem('view_exam', JSON.stringify(e));
    } catch (_) {}
    this.selectedExam = e || null;
    try {
      this.selectedExam._expanded = {};
    } catch (err) {}
    this.showModal = true;
  }

  toggleCategoryQuestions(idx: number) {
    if (!this.selectedExam) return;
    this.selectedExam._expanded = this.selectedExam._expanded || {};
    this.selectedExam._expanded[idx] = !this.selectedExam._expanded[idx];
  }

  closeModal() {
    this.showModal = false;
    this.selectedExam = null;
  }

  private hasFilterValues(): boolean {
    return !!(
      (this.selectedInstitutes && this.selectedInstitutes.length) ||
      this.selectedInstitute ||
      this.filterName ||
      this.filterCountry ||
      this.filterCity ||
      this.filterIndustry ||
      this.filterSector ||
      (this.selectedDepartments && this.selectedDepartments.length) ||
      (this.selectedTeams && this.selectedTeams.length) ||
      (this.selectedSubjects && this.selectedSubjects.length) ||
      this.filterCreationDateAfter ||
      this.filterCreationDate ||
      this.filterActiveStatus !== null ||
      this.filterCreatedByMe
    );
  }

  loadInstitutes() {
    this.http.get<any>(this.apiUrl).subscribe({
      next: (res) => {
        if (res && res.data && Array.isArray(res.data)) {
          // Prefer the full institute name while retaining the abbreviation as a fallback.
          this.institutes = res.data.map((r: any) => ({
            institute_name: r.institute_name || r.name || r.short_name || '',
            short_name: r.short_name || r.institute_name || r.name || '',
            institute_id: r.institute_id,
            industry_type: r.industry_type || r.industry || '',
            industry_sector: r.industry_sector || r.sector || '',
          }));
          this.allInstitutes = [...this.institutes];
          if (this.hasAppliedFilters) {
            return;
          }
          // If a selectedInstitute is already set (e.g. via route/session), prefer that
          try {
            if (this.selectedInstitute) {
              const found = this.institutes.find(
                (i) => String(i.institute_id) === String(this.selectedInstitute)
              );
              if (found) {
                // ensure exact match type/value and load schedules
                this.selectedInstitute = found.institute_id as any;
                this.instituteSearch = '';
                // load dependent lists scoped to the institute
                this.loadDepartments(this.selectedInstitute);
                this.loadTeams(this.selectedInstitute);
                this.loadSubjects(this.selectedInstitute);
                this.loadExamsFromReturnState();
                return;
              }
            }
          } catch (e) {
            /* ignore */
          }

          // Fallback: try reading user's institute from sessionStorage and apply it
          try {
            const raw = sessionStorage.getItem('user_profile') || sessionStorage.getItem('user');
            if (!this.isSuperAdmin && raw) {
              const u = JSON.parse(raw);
              const instId = u?.institute_id || u?.instituteId || u?.institute || '';
              if (instId) {
                const found = this.institutes.find(
                  (i) => String(i.institute_id) === String(instId)
                );
                if (found) {
                  this.selectedInstitute = found.institute_id as any;
                  this.instituteSearch = '';
                  // load dependent lists scoped to the institute
                  this.loadDepartments(this.selectedInstitute);
                  this.loadTeams(this.selectedInstitute);
                  this.loadSubjects(this.selectedInstitute);
                  this.loadExamsForInstitute(this.selectedInstitute);
                }
              }
            }
          } catch (e) {
            /* ignore malformed session data */
          }
        }
        this.loadExamsFromReturnState();
      },
      error: (err) => {
        console.warn('Failed to load institutes', err);
      },
    });
  }

  private loadExamsFromReturnState() {
    if (!this.shouldLoadTestsAfterInstitutes) return;
    this.shouldLoadTestsAfterInstitutes = false;
  }

  displayInstitute = (value: string | null): string => {
    if (!value) return '';
    const found = this.institutes.find((i) => String(i.institute_id) === String(value));
    return found ? found.institute_name : String(value);
  };
  filteredInstitutes() {
    const q = (this.instituteSearchTerm || '').trim().toLowerCase();
    if (!q) return this.institutes;
    return this.institutes.filter((i: any) =>
      (i.institute_name || i.short_name || '').toLowerCase().includes(q)
    );
  }

  onInstituteAutocompleteSelected(id: string) {
    this.selectedInstitute = id || '';
    this.syncInstituteSearch();
    this.instituteSearchTerm = '';
    this.onInstituteChange(this.selectedInstitute);
  }

  private syncInstituteSearch() {
    const found = this.institutes.find(
      (i) => String(i.institute_id) === String(this.selectedInstitute || '')
    );
    this.instituteSearch = found ? found.institute_name : '';
  }

  onInstituteSearchInput(val: string) {
    this.instituteSearch = val || '';
    this.instituteSearchTerm = val || '';
  }

  onInstituteSearchChange(val: string) {
    this.onInstituteSearchInput(val);
  }

  onApply() {
    if (!this.hasFilterValues()) {
      try {
        notify('Please add filters in the filter form.', 'info');
      } catch (e) {}
      return;
    }
    this.hasAppliedFilters = true;
    this.loadExamsForInstitute(this.selectedInstitute || undefined);
    this.closeFiltersOverlay();
  }
  onReset() {
    this.selectedInstitute = '';
    this.selectedInstitutes = [];
    this.instituteFilterSearch = '';
    this.departmentFilterSearch = '';
    this.teamFilterSearch = '';
    this.subjectFilterSearch = '';
    this.filterName = '';
    this.testSearch = '';
    this.testSearchTerm = '';
    this.departmentSearch = '';
    this.teamSearch = '';
    this.filterCountry = '';
    this.filterCity = '';
    this.filterIndustry = '';
    this.filterSector = '';
    this.selectedCountries = [];
    this.selectedCities = [];
    this.selectedIndustries = [];
    this.selectedSectors = [];
    this.countrySearch = '';
    this.industrySearch = '';
    this.sectorSearch = '';
    this.filterCityOptions = [];
    this.selectedDepartments = [];
    this.selectedTeams = [];
    this.selectedSubjects = [];
    this.filterCreationDateAfter = null;
    this.filterCreationDate = null;
    this.filterActiveStatus = null;
    this.filterCreatedByMe = false;
    this.filter = '';
    this.dataSource.filter = '';
    this.hasAppliedFilters = false;
    try {
      sessionStorage.removeItem(this.returnStateStorageKey);
    } catch (e) {}
    if (this.isSuperAdmin) {
      this.refreshInstituteScope();
    } else {
      try {
        const raw = sessionStorage.getItem('user_profile') || sessionStorage.getItem('user');
        if (raw) {
          const u = JSON.parse(raw);
          this.selectedInstitute = u?.institute_id || u?.instituteId || u?.institute || '';
        }
      } catch (e) {}
    }
    this.loadExamsForInstitute(this.selectedInstitute || undefined);
    this.closeFiltersOverlay();
  }

  loadExamsForInstitute(id?: string) {
    if (!this.hasAppliedFilters) {
      this.examLoadSeq++;
      this.allExams = [];
      this.exams = [];
      this.dataSource.data = [];
      this.loadingQuestionPapers = false;
      if (this.paginator) {
        this.paginator.firstPage();
        this.paginator.length = 0;
      }
      return;
    }
    const requestSeq = ++this.examLoadSeq;
    this.loadingQuestionPapers = true;
    const base = `${API_BASE}/get-exams-details`;
    // build query params based on filters
    const params: string[] = ['test_mode=paper', 'summary_only=1'];
    if (this.selectedInstitutes && this.selectedInstitutes.length) {
      params.push(`institute_id=${encodeURIComponent(this.selectedInstitutes.join(','))}`);
    } else if (id) {
      params.push(`institute_id=${encodeURIComponent(id)}`);
    }
    if (this.filterName) params.push(`name=${encodeURIComponent(this.filterName)}`);
    if (this.selectedCountries && this.selectedCountries.length)
      params.push(`country=${encodeURIComponent(this.selectedCountries.join(','))}`);
    else if (this.filterCountry) params.push(`country=${encodeURIComponent(this.filterCountry)}`);
    if (this.filterCity) params.push(`city=${encodeURIComponent(this.filterCity)}`);
    if (this.selectedIndustries && this.selectedIndustries.length)
      params.push(`industry=${encodeURIComponent(this.selectedIndustries.join(','))}`);
    else if (this.filterIndustry)
      params.push(`industry=${encodeURIComponent(this.filterIndustry)}`);
    if (this.selectedSectors && this.selectedSectors.length)
      params.push(`sector=${encodeURIComponent(this.selectedSectors.join(','))}`);
    else if (this.filterSector) params.push(`sector=${encodeURIComponent(this.filterSector)}`);
    if (this.selectedDepartments && this.selectedDepartments.length)
      params.push(`departments=${encodeURIComponent(this.selectedDepartments.join(','))}`);
    if (this.selectedTeams && this.selectedTeams.length)
      params.push(`teams=${encodeURIComponent(this.selectedTeams.join(','))}`);
    if (this.filterCreationDateAfter)
      params.push(
        `created_after=${encodeURIComponent((this.filterCreationDateAfter as Date).toISOString().slice(0, 10))}`
      );
    if (this.filterCreationDate)
      params.push(
        `created_before=${encodeURIComponent((this.filterCreationDate as Date).toISOString().slice(0, 10))}`
      );
    if (this.filterActiveStatus !== null && typeof this.filterActiveStatus !== 'undefined')
      params.push(`active_status=${encodeURIComponent(String(this.filterActiveStatus))}`);
    if (this.filterCreatedByMe) {
      try {
        const raw = sessionStorage.getItem('user_profile') || sessionStorage.getItem('user');
        if (raw) {
          const obj = JSON.parse(raw);
          const userId = obj?.user_id || obj?.id || obj?._id;
          if (userId) {
            params.push(`created_by=${encodeURIComponent(String(userId))}`);
          }
        }
      } catch (e) {}
    }
    const url = params.length ? `${base}?${params.join('&')}` : base;

    const schedInst = id || this.selectedInstitute || '';
    const subjParam =
      this.selectedSubjects && this.selectedSubjects.length
        ? `&subject_id=${encodeURIComponent(this.selectedSubjects.join(','))}`
        : '';
    const schedUrl = `${API_BASE}/get-paper-schedules?summary_only=1${schedInst ? '&institute_id=' + encodeURIComponent(schedInst) : ''}${subjParam}`;

    forkJoin({
      examsRes: this.http.get<any>(url).pipe(
        catchError((err) => {
          console.warn('[QuestionPaper] Failed loading question papers list', err);
          return of({ status: false, data: [] });
        })
      ),
      schedRes: this.http.get<any>(schedUrl).pipe(
        catchError((err) => {
          console.warn('[QuestionPaper] Failed loading paper schedules list', err);
          return of({ status: false, data: [] });
        })
      )
    }).subscribe({
      next: ({ examsRes, schedRes }) => {
        if (requestSeq !== this.examLoadSeq) return;

        const arr = Array.isArray(examsRes?.data) ? examsRes.data : [];
        const baseExams = arr.map((x: any) => ({
          test_id: x.test_id || x.id || x.exam_id,
          template_id: x.template_id || null,
          title: x.title || x.name || '',
          scheduler_name: x.scheduler_name || x.schedule_name || x.schedulerName || '',
          description: x.description || x.desc || '',
          sections: Array.isArray(x.sections) ? x.sections : [],
          sections_count: x.sections_count ?? 0,
          questions_added: x.questions_added ?? 0,
          marks_added: x.marks_added ?? 0,
          departments: x.departments || [],
          teams: x.teams || [],
          assigned_users: Array.isArray(x.assigned_users) ? x.assigned_users : [],
          assigned_user_ids: Array.isArray(x.assigned_user_ids) ? x.assigned_user_ids : [],
          subject_id: x.subject_id,
          subject_name: x.subject_name,
          institute: {
            institute_id: x.institute_id || x.institute?.institute_id || '',
            institute_name: x.institute_name || x.institute?.institute_name || '',
          },
          duration_mins: x.duration_mins != null ? x.duration_mins : 60,
          total_questions: x.total_questions != null ? x.total_questions : 0,
          number_of_attempts: x.number_of_attempts != null ? x.number_of_attempts : 1,
          pass_mark: x.pass_mark != null ? x.pass_mark : 0,
          total_marks: x.total_marks ?? null,
          public_access: x.public_access || x.public || false,
          created_by: x.created_by || x.creator || '',
          created_date: x.created_date || x.created || '',
          updated_by: x.updated_by || x.modifier || '',
          updated_date: x.updated_date || x.updated || '',
          published: !!x.published,
          is_draft: x.is_draft,
          status: x.status || (x.published ? 'published' : (x.is_draft === 1 ? 'draft' : 'ready_to_publish')),
          is_editable: x.is_editable !== false,
        }));

        const schedArr = Array.isArray(schedRes?.data) ? schedRes.data : [];
        const schedExams = schedArr.map((s: any) => ({
          ...s,
          test_id: s.schedule_id || s.test_id,
          scheduler_name: s.scheduler_name || s.title || '',
          published: true,
          status: 'published',
        }));

        const getScheduleTimestamp = (e: any): number => {
          const title = e?.scheduler_name || e?.schedule_name || e?.title || '';
          const match = title.match(/(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})/);
          if (match) {
            const [, dd, mm, yyyy, hh, min] = match;
            return new Date(Number(yyyy), Number(mm) - 1, Number(dd), Number(hh), Number(min)).getTime();
          }
          const raw = e?.created_date || e?.created_at || e?.start_time;
          if (raw) {
            const s = String(raw).endsWith('Z') || String(raw).includes('+') ? String(raw) : String(raw) + 'Z';
            const t = new Date(s).getTime();
            if (!isNaN(t)) return t;
          }
          return 0;
        };

        this.allExams = [...schedExams, ...baseExams].sort(
          (a: any, b: any) => getScheduleTimestamp(b) - getScheduleTimestamp(a)
        );
        this.exams = this.allExams;
        this.updateFilteredExams();
        this.loadingQuestionPapers = false;
      },
      error: (err) => {
        if (requestSeq !== this.examLoadSeq) return;
        console.warn('Unexpected error in forkJoin stream', err);
        this.allExams = [];
        this.exams = [];
        this.updateFilteredExams();
        this.loadingQuestionPapers = false;
      }
    });
  }

  onInstituteSelected(id: string) {
    this.selectedInstitute = id || '';
    this.loadTestOptions(this.selectedInstitute || undefined);
    if (this.selectedInstitute) {
      this.loadDepartments(this.selectedInstitute);
      this.loadTeams(this.selectedInstitute);
      this.loadSubjects(this.selectedInstitute);
    }
  }

  onInstituteChange(value: any) {
    const v = value !== undefined && value !== null ? value : '';
    this.selectedInstitute = v;
    this.filterName = '';
    this.testSearch = '';
    this.testSearchTerm = '';
    if (this.isSuperAdmin && !this.selectedInstitute) {
      this.testOptions = [];
    } else {
      this.loadTestOptions(this.selectedInstitute || undefined);
    }
    if (this.selectedInstitute) {
      this.loadDepartments(this.selectedInstitute);
      this.loadTeams(this.selectedInstitute);
      this.loadSubjects(this.selectedInstitute);
    } else {
      // clear dependent lists
      this.departments = [];
      this.teams = [];
      this.subjects = [];
      this.selectedDepartments = [];
      this.selectedTeams = [];
      this.selectedSubjects = [];
    }
  }

  // new: load departments scoped to institute
  loadDepartments(instId?: string) {
    if (!instId) {
      this.departments = [];
      return;
    }
    const url = `${API_BASE}/get-department-list`;
    this.http.get<any>(url, { params: { institute_id: instId } }).subscribe({
      next: (res) => {
        const arr = Array.isArray(res) ? res : res && Array.isArray(res.data) ? res.data : [];
        this.departments = arr.map((d: any) => ({
          id: d.dept_id || d.id || d.deptId,
          name: d.name || d.dept_name || d.title || '',
        }));
        this.loadTestOptions(this.selectedInstitute || undefined);
      },
      error: (err) => {
        console.warn('Failed to load departments', err);
        this.departments = [];
      },
    });
  }

  // new: load teams scoped to institute
  loadTeams(instId?: string) {
    if (!instId) {
      this.teams = [];
      return;
    }
    const url = `${API_BASE}/get-teams-list`;
    this.http.get<any>(url, { params: { institute_id: instId } }).subscribe({
      next: (res) => {
        const arr = Array.isArray(res) ? res : res && Array.isArray(res.data) ? res.data : [];
        this.teams = arr.map((t: any) => ({
          id: t.team_id || t.id || t.teamId,
          name: t.name || t.team_name || t.title || '',
          department_id: t.department_id || t.departmentId || t.dept_id || null,
          department_name: t.department_name || t.department || null,
        }));
        this.loadTestOptions(this.selectedInstitute || undefined);
      },
      error: (err) => {
        console.warn('Failed to load teams', err);
        this.teams = [];
      },
    });
  }

  loadSubjects(instId?: string) {
    if (!instId) {
      this.subjects = [];
      return;
    }
    const url = `${API_BASE}/get-subject-list`;
    this.http.get<any>(url, { params: { institute_id: instId, active_only: 'true' } }).subscribe({
      next: (res) => {
        const arr = Array.isArray(res) ? res : res && Array.isArray(res.data) ? res.data : [];
        this.subjects = arr
          .map((s: any) => ({
            id: String(s.subject_id || s.id || ''),
            name: s.subject_name || s.name || '',
          }))
          .filter((s: { id: string; name: string }) => !!s.id && !!s.name);
      },
      error: (err) => {
        console.warn('Failed to load subjects', err);
        this.subjects = [];
      },
    });
  }

  onDepartmentsChange() {
    if (!this.selectedDepartments || !this.selectedDepartments.length) {
      this.selectedTeams = [];
    } else {
      const validTeamIds = (this.filteredTeamsForFilter || []).map((t: any) => t.id);
      if (Array.isArray(this.selectedTeams)) {
        this.selectedTeams = this.selectedTeams.filter((id: string) => validTeamIds.includes(id));
      }
    }
    this.loadTestOptions(this.selectedInstitute || undefined);
  }

  onTeamsChange() {
    this.loadTestOptions(this.selectedInstitute || undefined);
  }

  onTestSearchInput(value: string) {
    this.testSearch = value || '';
    this.testSearchTerm = value || '';
  }

  onTestNameSelected(value: string) {
    this.filterName = value || '';
    this.testSearch = value || '';
    this.testSearchTerm = value || '';
  }

  get filteredDepartments(): Array<{ id: string; name: string }> {
    const term = (this.departmentSearch || '').trim().toLowerCase();
    if (!term) return this.departments;
    return this.departments.filter((d) => (d.name || '').toLowerCase().includes(term));
  }

  get filteredTeams(): Array<{ id: string; name: string }> {
    const term = (this.teamSearch || '').trim().toLowerCase();
    if (!term) return this.teams;
    return this.teams.filter((t) => (t.name || '').toLowerCase().includes(term));
  }
  openCreateTest(): void {
    this.loader.show();
    try {
      sessionStorage.removeItem('edit_exam');
    } catch (e) {}
    this.saveTestsReturnState();
    this.router.navigate(['/create-question-paper']);
  }

  saveTestsReturnState(): void {
    try {
      sessionStorage.setItem(
        this.returnStateStorageKey,
        JSON.stringify({
          instituteId:
            this.globalInstituteContext.activeInstituteId || this.selectedInstitute || '',
          globalInstituteActive: this.globalInstituteContext.isGlobalFilterActive(),
          filter: this.filter,
          selectedInstitute: this.selectedInstitute,
          selectedInstitutes: this.selectedInstitutes || [],
          instituteSearch: this.instituteSearch,
          filterName: this.filterName,
          filterCountry: this.filterCountry,
          filterCity: this.filterCity,
          filterIndustry: this.filterIndustry,
          filterSector: this.filterSector,
          selectedCountries: this.selectedCountries || [],
          selectedCities: this.selectedCities || [],
          selectedIndustries: this.selectedIndustries || [],
          selectedSectors: this.selectedSectors || [],
          selectedDepartments: this.selectedDepartments || [],
          selectedTeams: this.selectedTeams || [],
          selectedSubjects: this.selectedSubjects || [],
          filterCreationDateAfter: this.filterCreationDateAfter
            ? this.filterCreationDateAfter.toISOString()
            : null,
          filterCreationDate: this.filterCreationDate
            ? this.filterCreationDate.toISOString()
            : null,
          filterActiveStatus: this.filterActiveStatus,
          filterCreatedByMe: this.filterCreatedByMe,
          hasAppliedFilters: this.hasAppliedFilters,
          activeTab: this.activeTab,
        })
      );
    } catch (e) {}
  }

  protected restoreTestsReturnState(): boolean {
    try {
      const raw = sessionStorage.getItem(this.returnStateStorageKey);
      if (!raw) return false;
      const state = JSON.parse(raw);
      if (!state || !state.hasAppliedFilters) return false;

      const activeInstituteId = this.globalInstituteContext.activeInstituteId;
      if (activeInstituteId && String(state?.instituteId || '') !== String(activeInstituteId))
        return false;
      if (activeInstituteId && state?.globalInstituteActive !== true) return false;
      if (!activeInstituteId && state?.globalInstituteActive === true) return false;
      if (
        !activeInstituteId &&
        typeof state?.globalInstituteActive === 'undefined' &&
        state?.instituteId
      )
        return false;

      this.filter = state?.filter || '';
      this.selectedInstitute = state?.selectedInstitute || '';
      this.selectedInstitutes = Array.isArray(state?.selectedInstitutes)
        ? state.selectedInstitutes
        : [];
      this.instituteSearch = state?.instituteSearch || '';
      this.filterName = state?.filterName || '';
      this.filterCountry = state?.filterCountry || '';
      this.filterCity = state?.filterCity || '';
      this.filterIndustry = state?.filterIndustry || '';
      this.filterSector = state?.filterSector || '';
      this.selectedCountries = Array.isArray(state?.selectedCountries)
        ? state.selectedCountries
        : [];
      this.selectedCities = Array.isArray(state?.selectedCities) ? state.selectedCities : [];
      this.selectedIndustries = Array.isArray(state?.selectedIndustries)
        ? state.selectedIndustries
        : [];
      this.selectedSectors = Array.isArray(state?.selectedSectors) ? state.selectedSectors : [];
      this.selectedDepartments = Array.isArray(state?.selectedDepartments)
        ? state.selectedDepartments
        : [];
      this.selectedTeams = Array.isArray(state?.selectedTeams) ? state.selectedTeams : [];
      this.selectedSubjects = Array.isArray(state?.selectedSubjects) ? state.selectedSubjects : [];
      this.filterCreationDateAfter = state?.filterCreationDateAfter
        ? new Date(state.filterCreationDateAfter)
        : null;
      this.filterCreationDate = state?.filterCreationDate
        ? new Date(state.filterCreationDate)
        : null;
      this.filterActiveStatus =
        typeof state?.filterActiveStatus === 'undefined' ? null : state.filterActiveStatus;
      this.filterCreatedByMe = !!state?.filterCreatedByMe;
      this.hasAppliedFilters = true;

      const tabFromQuery = this.route.snapshot.queryParamMap.get('tab');
      if (tabFromQuery === 'published' || tabFromQuery === 'drafts') {
        this.activeTab = tabFromQuery;
      } else if (state?.activeTab === 'published' || state?.activeTab === 'drafts') {
        this.activeTab = state.activeTab;
      }
      this.updateDisplayedColumns();

      if (this.selectedInstitutes.length > 0) {
        this.onInstituteSelectionChange();
      } else if (this.selectedInstitute) {
        this.loadDepartments(this.selectedInstitute);
        this.loadTeams(this.selectedInstitute);
        this.loadSubjects(this.selectedInstitute);
      }

      if (this.selectedCountries.length || this.filterCountry) {
        const countryCodes = this.selectedCountries.length
          ? this.selectedCountries
          : [this.filterCountry];
        this.loadCitiesForCountry(countryCodes);
      }

      this.loadExamsForInstitute(this.selectedInstitute || undefined);
      return true;
    } catch (e) {
      return false;
    }
  }

  private resetForInstituteChange(instituteId: string): void {
    this.examLoadSeq++;
    this.activeInstituteId = instituteId;
    this.selectedInstitute = instituteId;
    this.instituteSearch = '';
    // Clear institute-specific UI immediately so previous test data cannot remain visible.
    this.exams = [];
    this.dataSource.data = [];
    this.departments = [];
    this.teams = [];
    this.selectedDepartments = [];
    this.selectedTeams = [];
    this.selectedSubjects = [];
    this.filter = '';
    this.dataSource.filter = '';
    this.filterName = '';
    this.filterCountry = '';
    this.filterCity = '';
    this.filterIndustry = '';
    this.filterSector = '';
    this.filterCreationDateAfter = null;
    this.filterCreationDate = null;
    this.filterActiveStatus = null;
    this.filterCreatedByMe = false;
    this.hasAppliedFilters = false;
    this.selectedExam = null;
    this.showModal = false;
    if (this.paginator) {
      this.paginator.firstPage();
      this.paginator.length = 0;
    }
    this.closeFiltersOverlay();
    try {
      sessionStorage.removeItem(this.returnStateStorageKey);
    } catch (e) {}
    this.loadDepartments(instituteId);
    this.loadTeams(instituteId);
    this.loadSubjects(instituteId);
    this.syncInstituteSearch();
  }

  private resetAfterGlobalInstituteClear(): void {
    this.examLoadSeq++;
    this.activeInstituteId = '';
    this.selectedInstitute = '';
    this.instituteSearch = '';
    this.testSearch = '';
    this.testSearchTerm = '';
    this.departmentSearch = '';
    this.teamSearch = '';
    // Clear all global-scope UI data while preserving the normal filter workflow.
    this.exams = [];
    this.dataSource.data = [];
    this.departments = [];
    this.teams = [];
    this.selectedDepartments = [];
    this.selectedTeams = [];
    this.selectedSubjects = [];
    this.filter = '';
    this.dataSource.filter = '';
    this.filterName = '';
    this.filterCountry = '';
    this.filterCity = '';
    this.filterIndustry = '';
    this.filterSector = '';
    this.filterCreationDateAfter = null;
    this.filterCreationDate = null;
    this.filterActiveStatus = null;
    this.filterCreatedByMe = false;
    this.hasAppliedFilters = false;
    this.selectedExam = null;
    this.showModal = false;
    if (this.paginator) {
      this.paginator.firstPage();
      this.paginator.length = 0;
    }
    this.closeFiltersOverlay();
    try {
      sessionStorage.removeItem(this.returnStateStorageKey);
    } catch (e) {}
    this.loadInstitutes();
  }
}
