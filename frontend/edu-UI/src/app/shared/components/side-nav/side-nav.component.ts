import { Component, OnInit, OnDestroy, HostBinding } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { AuthService } from '../../../home/service/auth.service';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { DirectivesModule } from 'src/app/shared/directives/directives.module';
import { IconModule } from '../../icons/icon.module';
import { APP_VERSION } from '../../../../environments/version';
import { SidenavService } from '../../services/sidenav.service';

export interface NavMenuItem {
  label: string;
  path?: string;
  icon?: string;
  isGroup?: boolean;
  children?: NavMenuItem[];
}

@Component({
  selector: 'app-side-nav',
  standalone: true,
  imports: [CommonModule, RouterModule, MatIconModule, DirectivesModule, IconModule, MatButtonModule, MatTooltipModule],
  templateUrl: './side-nav.component.html',
  styleUrls: ['./side-nav.component.scss']
})
export class SideNavComponent implements OnInit, OnDestroy {
  public appVersion = APP_VERSION;
  @HostBinding('class.collapsed') get hostCollapsed() { return this.collapsed; }
  isLogin = false;
  userRole: string | null = null;
  userName = sessionStorage.getItem('username') || '';
  userInstitute: string | null = sessionStorage.getItem('userInstitute') || '';

  navItems: NavMenuItem[] = [];
  menus: Array<{ label: string, path: string, icon?: string }> = [];

  collapsed = false;
  isMobileOpen = false;
  selectedMenu: string | null = null;
  expandedGroup: string | null = null;

  private routerSubscription: Subscription;
  private authSubscription?: Subscription;
  private userSubscription?: Subscription;
  private mobileSub?: Subscription;
  private collapseSub?: Subscription;

  constructor(
    public router: Router,
    private authService: AuthService,
    private sidenavService: SidenavService
  ) {
    this.mobileSub = this.sidenavService.isMobileOpen$.subscribe(open => {
      this.isMobileOpen = open;
    });

    this.collapseSub = this.sidenavService.isCollapsed$.subscribe(collapsed => {
      this.collapsed = collapsed;
    });

    this.authSubscription = this.authService.isLoggedIn$.subscribe(v => {
      this.isLogin = !!v;
      this.setupMenus();
    });

    this.userSubscription = this.authService.user$.subscribe(u => {
      if (u) {
        this.userRole = u.role || u.user_role || this.userRole;
        this.userName = u.name || this.userName;
        this.userInstitute = u.institute_name || u.institute || this.userInstitute || '';
      } else {
        this.userRole = sessionStorage.getItem('userRole');
        this.userName = sessionStorage.getItem('username') || '';
      }
      this.setupMenus();
    });

    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.setupMenus();
        this.updateSelectedMenuFromUrl((event as NavigationEnd).urlAfterRedirects || this.router.url);
        this.sidenavService.closeMobile();
      });
  }

  ngOnInit(): void {
    // Set initial selected menu and expanded group based on current URL
    this.updateSelectedMenuFromUrl(this.router.url);
  }

  /** Route-to-menu mapping for related routes */
  private readonly routeToMenuMap: Record<string, string> = {
    '/admin-dashboard': 'Admin Dashboard',
    '/super-admin-dashboard': 'Super Admin Dashboard',
    '/view-institutes': 'Institutes',
    '/institute-register': 'Institutes',
    '/user-register': 'Users',
    '/view-users': 'Users',
    '/category': 'Question Banks',
    '/category-create': 'Question Banks',
    '/view-questions': 'Questions',
    '/questions': 'Questions',
    '/exams': 'Create/Edit Test',
    '/create-exam': 'Create/Edit Test',
    '/view-schedule-exam': 'Schedule Test',
    '/schedule-exam': 'Schedule Test',
    '/admin/exam-reports': 'Test Reports',
    '/user/exam': 'Test Inbox',
    '/user/exam/run': 'Test Inbox',
    '/question-papers': 'Create/Edit Paper Test',
    '/create-question-paper': 'Create/Edit Paper Test',
    '/scheduled-paper-tests': 'Scheduled Paper Test',
    '/test-evaluation': 'Paper Evaluation',
    '/user/paper-test-results': 'Paper Test Results',
    '/user/paper-review': 'Paper Test Results',
    '/admin/ai-credits': 'AI Credits',
  };

  /** Updates selectedMenu and ensures the correct accordion group is expanded */
  private updateSelectedMenuFromUrl(url: string): void {
    if (!url || !this.navItems.length) return;

    const cleanPath = url.split('?')[0].split('#')[0];
    let queryMode: string | null = null;
    try {
      const parsedTree = this.router.parseUrl(url);
      queryMode = parsedTree?.queryParams?.['mode'] || null;
    } catch (e) {
      /* ignore malformed URLs */
    }

    if (cleanPath.startsWith('/create-question-paper') && queryMode === 'publish') {
      this.selectedMenu = 'Scheduled Paper Test';
      this.autoExpandGroupForMenu('Scheduled Paper Test');
      return;
    }

    // Check the route mapping first
    for (const [route, menuLabel] of Object.entries(this.routeToMenuMap)) {
      if (cleanPath.startsWith(route)) {
        this.selectedMenu = menuLabel;
        this.autoExpandGroupForMenu(menuLabel);
        return;
      }
    }

    // Fallback: find menu whose path is a prefix of the current URL
    for (const item of this.navItems) {
      if (item.path && cleanPath.startsWith(item.path)) {
        this.selectedMenu = item.label;
        return;
      }
      if (item.children) {
        const childMatch = item.children.find(c => c.path && cleanPath.startsWith(c.path));
        if (childMatch) {
          this.selectedMenu = childMatch.label;
          this.expandedGroup = item.label;
          return;
        }
      }
    }
  }

  /** Automatically expands the accordion group that contains the given child menu */
  private autoExpandGroupForMenu(menuLabel: string): void {
    for (const item of this.navItems) {
      if (item.isGroup && item.children?.some(c => c.label === menuLabel)) {
        this.expandedGroup = item.label;
        return;
      }
    }
  }

  /** Accordion group toggle handler: collapses previous group when expanding a new one */
  toggleGroup(group: NavMenuItem): void {
    if (this.collapsed && !this.isMobileOpen) {
      this.sidenavService.setCollapsed(false);
      this.expandedGroup = group.label;
      this.updateParentSidenavClass();
      return;
    }

    if (this.expandedGroup === group.label) {
      // Click an expanded group -> collapse it
      this.expandedGroup = null;
    } else {
      // Click a collapsed group -> expand it and collapse previous group
      this.expandedGroup = group.label;
    }
  }

  isGroupExpanded(groupLabel: string): boolean {
    return this.expandedGroup === groupLabel;
  }

  isGroupActive(group: NavMenuItem): boolean {
    return !!group.children?.some(c => c.label === this.selectedMenu);
  }

  onGroupClick(group: NavMenuItem): void {
    this.toggleGroup(group);
  }

  onMenuClick(menu: NavMenuItem): void {
    try { this.selectedMenu = menu?.label || null; } catch(e) { this.selectedMenu = null; }
    this.closeMobile();
  }

  onSubmenuClick(child: NavMenuItem, parent: NavMenuItem): void {
    try { this.selectedMenu = child?.label || null; } catch(e) { this.selectedMenu = null; }
    this.expandedGroup = parent.label;
    this.closeMobile();
  }

  closeMobile(): void {
    this.isSwiping = false;
    this.touchDeltaX = 0;
    this.sidenavService.closeMobile();
  }

  // ── Swipe-left gesture handler for mobile drawer ──
  private touchStartX = 0;
  private touchStartY = 0;
  private currentTouchX = 0;
  public touchDeltaX = 0;
  public isSwiping = false;

  get drawerTransform(): string | null {
    if (this.isMobileOpen && this.isSwiping && this.touchDeltaX < 0) {
      return `translateX(${this.touchDeltaX}px)`;
    }
    return null;
  }

  onTouchStart(event: TouchEvent): void {
    if (!this.isMobileOpen) return;
    const touch = event.touches[0];
    this.touchStartX = touch.clientX;
    this.touchStartY = touch.clientY;
    this.currentTouchX = touch.clientX;
    this.touchDeltaX = 0;
    this.isSwiping = false;
  }

  onTouchMove(event: TouchEvent): void {
    if (!this.isMobileOpen) return;
    const touch = event.touches[0];
    this.currentTouchX = touch.clientX;
    const deltaX = this.currentTouchX - this.touchStartX;
    const deltaY = touch.clientY - this.touchStartY;

    if (Math.abs(deltaX) > Math.abs(deltaY) && deltaX < 0) {
      this.isSwiping = true;
      this.touchDeltaX = deltaX;
    }
  }

  onTouchEnd(event: TouchEvent): void {
    if (!this.isMobileOpen) return;
    if (this.isSwiping && this.touchDeltaX < -40) {
      this.closeMobile();
    } else {
      this.isSwiping = false;
      this.touchDeltaX = 0;
    }
  }

  permissionNameForMenu(label: string): string {
    return label;
  }

  toggleCollapse(): void {
    this.sidenavService.toggleCollapse();
    this.updateParentSidenavClass();
  }
  
  private updateParentSidenavClass() {
    try {
      const parent = document.querySelector('.app-sidenav');
      if (parent) {
        if (this.collapsed) parent.classList.add('sidenav-collapsed'); else parent.classList.remove('sidenav-collapsed');
      }
    } catch (e) { /* no-op */ }
  }

  // Method to update login status from sessionStorage
  private updateLoginStatus(): void {
    const loginStatus = sessionStorage.getItem('isLogin');
    this.isLogin = loginStatus === 'true';
    const raw = sessionStorage.getItem('user');
    if (raw) {
      try { this.userRole = JSON.parse(raw).role; } catch (e) { this.userRole = sessionStorage.getItem('userRole'); }
    } else {
      this.userRole = sessionStorage.getItem('userRole');
    }
    try {
      const parsed = raw ? JSON.parse(raw) : null;
      this.userInstitute = parsed?.institute_name || parsed?.institute || sessionStorage.getItem('userInstitute') || '';
    } catch(e) { this.userInstitute = sessionStorage.getItem('userInstitute') || ''; }
    this.setupMenus();
  }

  private setupMenus() {
    this.navItems = [];
    this.menus = [];
    if (!this.isLogin) return;

    const role = (this.userRole || '').toLowerCase();
    const isSuper = role === 'super_admin' || role === 'super-admin' || role === 'superadmin';
    const isAdmin = role === 'admin';
    const isStudent = ['user', 'candidate', 'student', 'learner'].includes(role);

    let allowOnline = true;
    let allowPaper = true;
    try {
      const u = JSON.parse(sessionStorage.getItem('user') || sessionStorage.getItem('user_profile') || '{}');
      if (u) {
        if (u.allow_online_test !== undefined && u.allow_online_test !== null) {
          allowOnline = !!u.allow_online_test;
        }
        if (u.allow_paper_test !== undefined && u.allow_paper_test !== null) {
          allowPaper = !!u.allow_paper_test;
        }
      }
    } catch (e) {}

    if (isSuper) {
      this.navItems.push({ label: 'Super Admin Dashboard', path: '/super-admin-dashboard', icon: 'dashboard' });
      this.navItems.push({ label: 'Institutes', path: '/view-institutes', icon: 'institute' });
    }

    if (isAdmin || isSuper) {
      this.navItems.push({ label: 'Admin Dashboard', path: '/admin-dashboard', icon: 'admin' });
      this.navItems.push({ label: 'Users', path: '/view-users', icon: 'users' });
      this.navItems.push({ label: 'Question Banks', path: '/category', icon: 'category' });
      this.navItems.push({ label: 'Questions', path: '/view-questions', icon: 'quiz' });

      // Online Test Group
      if (isSuper || allowOnline) {
        const onlineChildren: NavMenuItem[] = [
          { label: 'Create/Edit Test', path: '/exams', icon: 'exam' },
          { label: 'Schedule Test', path: '/view-schedule-exam', icon: 'calendar' },
          { label: 'Test Inbox', path: '/user/exam', icon: 'assignment' }
        ];
        this.navItems.push({
          label: 'Online Test',
          icon: 'exam',
          isGroup: true,
          children: onlineChildren
        });
      }

      // Paper Test Group
      if (isSuper || allowPaper) {
        const paperChildren: NavMenuItem[] = [
          { label: 'Create/Edit Paper Test', path: '/question-papers', icon: 'exam' },
          { label: 'Scheduled Paper Test', path: '/scheduled-paper-tests', icon: 'calendar' },
          { label: 'Paper Evaluation', path: '/test-evaluation', icon: 'assignment' },
          { label: 'Paper Test Results', path: '/user/paper-test-results', icon: 'report' }
        ];
        this.navItems.push({
          label: 'Paper Test',
          icon: 'assignment',
          isGroup: true,
          children: paperChildren
        });
      }

      this.navItems.push({ label: 'Test Reports', path: '/admin/exam-reports', icon: 'report' });
      this.navItems.push({ label: 'AI Credits', path: '/admin/ai-credits', icon: 'brain' });
    } else if (isStudent) {
      const studentOnlineItems: NavMenuItem[] = [];
      if (allowOnline) {
        studentOnlineItems.push({ label: 'Test Inbox', path: '/user/exam', icon: 'assignment' });
      }
      const studentPaperItems: NavMenuItem[] = [];
      if (allowPaper) {
        studentPaperItems.push({ label: 'Paper Test Results', path: '/user/paper-test-results', icon: 'report' });
      }

      if (studentOnlineItems.length > 0) {
        this.navItems.push({
          label: 'Online Test',
          icon: 'exam',
          isGroup: true,
          children: studentOnlineItems
        });
      }
      if (studentPaperItems.length > 0) {
        this.navItems.push({
          label: 'Paper Test',
          icon: 'assignment',
          isGroup: true,
          children: studentPaperItems
        });
      }
    }

    // Populate flat menus array for backward compatibility
    for (const item of this.navItems) {
      if (item.path) {
        this.menus.push({ label: item.label, path: item.path, icon: item.icon });
      }
      if (item.children) {
        for (const child of item.children) {
          if (child.path) {
            this.menus.push({ label: child.label, path: child.path, icon: child.icon });
          }
        }
      }
    }

    // Update selected menu and expanded group based on current URL
    this.updateSelectedMenuFromUrl(this.router.url);
  }

  ngOnDestroy(): void {
    if (this.routerSubscription) this.routerSubscription.unsubscribe();
    if (this.authSubscription) this.authSubscription.unsubscribe();
    if (this.userSubscription) this.userSubscription.unsubscribe();
    if (this.mobileSub) this.mobileSub.unsubscribe();
    if (this.collapseSub) this.collapseSub.unsubscribe();
  }
}
