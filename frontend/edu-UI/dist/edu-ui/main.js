"use strict";
(self["webpackChunkedu_UI"] = self["webpackChunkedu_UI"] || []).push([["main"],{

/***/ 4114:
/*!***************************************!*\
  !*** ./src/app/app-routing.module.ts ***!
  \***************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AppRoutingModule: () => (/* binding */ AppRoutingModule)
/* harmony export */ });
/* harmony import */ var _angular_router__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @angular/router */ 5072);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @angular/core */ 7580);



const routes = [{
  path: '',
  loadChildren: () => __webpack_require__.e(/*! import() */ "src_app_home_home_module_ts").then(__webpack_require__.bind(__webpack_require__, /*! ./home/home.module */ 5055)).then(m => m.HomeModule)
}, {
  path: '**',
  redirectTo: ''
}];
class AppRoutingModule {
  static {
    this.ɵfac = function AppRoutingModule_Factory(t) {
      return new (t || AppRoutingModule)();
    };
  }
  static {
    this.ɵmod = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵdefineNgModule"]({
      type: AppRoutingModule
    });
  }
  static {
    this.ɵinj = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵdefineInjector"]({
      imports: [_angular_router__WEBPACK_IMPORTED_MODULE_1__.RouterModule.forRoot(routes), _angular_router__WEBPACK_IMPORTED_MODULE_1__.RouterModule]
    });
  }
}
(function () {
  (typeof ngJitMode === "undefined" || ngJitMode) && _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵsetNgModuleScope"](AppRoutingModule, {
    imports: [_angular_router__WEBPACK_IMPORTED_MODULE_1__.RouterModule],
    exports: [_angular_router__WEBPACK_IMPORTED_MODULE_1__.RouterModule]
  });
})();

/***/ }),

/***/ 92:
/*!**********************************!*\
  !*** ./src/app/app.component.ts ***!
  \**********************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AppComponent: () => (/* binding */ AppComponent)
/* harmony export */ });
/* harmony import */ var _angular_common__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @angular/common */ 316);
/* harmony import */ var _shared_shared_module__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./shared/shared.module */ 3887);
/* harmony import */ var _angular_router__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @angular/router */ 5072);
/* harmony import */ var rxjs_operators__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! rxjs/operators */ 1567);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @angular/core */ 7580);
/* harmony import */ var _home_service_auth_service__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./home/service/auth.service */ 2241);
/* harmony import */ var _shared_services_session_service__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./shared/services/session.service */ 3202);
/* harmony import */ var _shared_services_global_institute_context_service__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./shared/services/global-institute-context.service */ 4769);
/* harmony import */ var _shared_services_loader_service__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./shared/services/loader.service */ 3657);
/* harmony import */ var _shared_components_loader_loader_component__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./shared/components/loader/loader.component */ 765);
/* harmony import */ var _shared_components_navbar_main_navbar_main_component__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./shared/components/navbar-main/navbar-main.component */ 4481);
/* harmony import */ var _shared_components_side_nav_side_nav_component__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./shared/components/side-nav/side-nav.component */ 8277);














function AppComponent_ng_container_0_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵelementContainerStart"](0);
    _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵelementStart"](1, "a", 2);
    _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵtext"](2, "Skip to main content");
    _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵelementStart"](3, "div", 3)(4, "aside", 4);
    _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵelement"](5, "app-side-nav");
    _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵelementStart"](6, "div", 5)(7, "header", 6);
    _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵelement"](8, "app-navbar-main");
    _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵelementStart"](9, "main", 7);
    _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵelement"](10, "router-outlet");
    _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵelementEnd"]()();
    _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵelement"](11, "app-loader", 8);
    _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵelementContainerEnd"]();
  }
  if (rf & 2) {
    const ctx_r0 = _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵnextContext"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵadvance"](3);
    _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵclassProp"]("global-institute-active", ctx_r0.globalInstituteContext.isGlobalFilterActive());
  }
}
function AppComponent_ng_template_2_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵelementStart"](0, "div", 9)(1, "main", 10);
    _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵelement"](2, "router-outlet");
    _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵelement"](3, "app-loader", 11);
    _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵelementEnd"]();
  }
}
class AppComponent {
  constructor(auth, sessionService, globalInstituteContext, loaderService, router, document) {
    this.auth = auth;
    this.sessionService = sessionService;
    this.globalInstituteContext = globalInstituteContext;
    this.loaderService = loaderService;
    this.router = router;
    this.document = document;
    this.title = 'edu-UI';
    this.isAuthRoute = false;
    this.isExamRunningRoute = false;
    this.isLoggedIn$ = this.auth.isLoggedIn$;
    this.sessionService.startListening();
    this.syncGlobalInstituteBodyClass(this.globalInstituteContext.isGlobalFilterActive());
    this.globalInstituteSub = this.globalInstituteContext.selectedInstitute$.subscribe(() => {
      this.syncGlobalInstituteBodyClass(this.globalInstituteContext.isGlobalFilterActive());
    });
    this.checkIsAuthRoute(this.router.url);
    this.routerSub = this.router.events.pipe((0,rxjs_operators__WEBPACK_IMPORTED_MODULE_9__.filter)(event => event instanceof _angular_router__WEBPACK_IMPORTED_MODULE_10__.NavigationEnd)).subscribe(event => {
      this.checkIsAuthRoute(event.urlAfterRedirects || event.url);
      try {
        this.loaderService.hide();
      } catch (e) {}
    });
  }
  checkIsAuthRoute(url) {
    const urlString = url || '';
    const cleanUrl = urlString.split('?')[0].split('#')[0];
    const isOpenSheetRoute = urlString.includes('open_sheet=true') || urlString.includes('answer_sheet=true') || cleanUrl === '/user/paper-review' || cleanUrl === '/test-evaluation' && (urlString.includes('from_report=true') || urlString.includes('open_sheet=true'));
    this.isAuthRoute = cleanUrl === '/' || cleanUrl.endsWith('/login') || cleanUrl === '/login' || cleanUrl === '/home/login' || cleanUrl === '/register';
    this.isExamRunningRoute = cleanUrl === '/user/exam/run' || cleanUrl === '/user-exam' || cleanUrl.startsWith('/user/exam/run') || isOpenSheetRoute;
  }
  ngOnDestroy() {
    try {
      this.globalInstituteSub?.unsubscribe();
    } catch (e) {}
    try {
      this.routerSub?.unsubscribe();
    } catch (e) {}
    this.syncGlobalInstituteBodyClass(false);
  }
  syncGlobalInstituteBodyClass(isActive) {
    try {
      this.document.body.classList.toggle('global-institute-active', isActive);
    } catch (e) {}
  }
  static {
    this.ɵfac = function AppComponent_Factory(t) {
      return new (t || AppComponent)(_angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵdirectiveInject"](_home_service_auth_service__WEBPACK_IMPORTED_MODULE_1__.AuthService), _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵdirectiveInject"](_shared_services_session_service__WEBPACK_IMPORTED_MODULE_2__.SessionService), _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵdirectiveInject"](_shared_services_global_institute_context_service__WEBPACK_IMPORTED_MODULE_3__.GlobalInstituteContextService), _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵdirectiveInject"](_shared_services_loader_service__WEBPACK_IMPORTED_MODULE_4__.LoaderService), _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵdirectiveInject"](_angular_router__WEBPACK_IMPORTED_MODULE_10__.Router), _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵdirectiveInject"](_angular_common__WEBPACK_IMPORTED_MODULE_11__.DOCUMENT));
    };
  }
  static {
    this.ɵcmp = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵdefineComponent"]({
      type: AppComponent,
      selectors: [["app-root"]],
      standalone: true,
      features: [_angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵStandaloneFeature"]],
      decls: 4,
      vars: 4,
      consts: [[4, "ngIf", "ngIfElse"], ["fullScreenView", ""], ["href", "#main-content", 1, "skip-link"], [1, "app-layout"], ["role", "navigation", "aria-label", "Main navigation", 1, "app-sidenav"], [1, "app-main"], ["role", "banner", 1, "app-topbar"], ["id", "main-content", "role", "main", 1, "app-content"], ["aria-live", "polite", "aria-busy", "true"], [1, "public-layout", "exam-runner-fullscreen"], ["role", "main"], ["aria-live", "polite"]],
      template: function AppComponent_Template(rf, ctx) {
        if (rf & 1) {
          _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵtemplate"](0, AppComponent_ng_container_0_Template, 12, 2, "ng-container", 0);
          _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵpipe"](1, "async");
          _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵtemplate"](2, AppComponent_ng_template_2_Template, 4, 0, "ng-template", null, 1, _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵtemplateRefExtractor"]);
        }
        if (rf & 2) {
          const _r1 = _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵreference"](3);
          _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵproperty"]("ngIf", _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵpipeBind1"](1, 2, ctx.isLoggedIn$) && !ctx.isAuthRoute && !ctx.isExamRunningRoute)("ngIfElse", _r1);
        }
      },
      dependencies: [_angular_common__WEBPACK_IMPORTED_MODULE_11__.CommonModule, _angular_common__WEBPACK_IMPORTED_MODULE_11__.NgIf, _angular_common__WEBPACK_IMPORTED_MODULE_11__.AsyncPipe, _shared_shared_module__WEBPACK_IMPORTED_MODULE_0__.SharedModule, _shared_components_loader_loader_component__WEBPACK_IMPORTED_MODULE_5__.LoaderComponent, _shared_components_navbar_main_navbar_main_component__WEBPACK_IMPORTED_MODULE_6__.NavbarMainComponent, _shared_components_side_nav_side_nav_component__WEBPACK_IMPORTED_MODULE_7__.SideNavComponent, _angular_router__WEBPACK_IMPORTED_MODULE_10__.RouterModule, _angular_router__WEBPACK_IMPORTED_MODULE_10__.RouterOutlet],
      styles: ["@charset \"UTF-8\";\n[_ngcontent-%COMP%]:root {\n  --topbar-height: max(3.5rem, calc(var(--font-size-base) * 5)); \n\n  --sidenav-width: 16.25rem; \n\n  --sidenav-collapsed: 4.5rem; \n\n}\n\n\n\n@media (min-width: 993px) and (max-width: 1366px) {\n  [_ngcontent-%COMP%]:root {\n    --sidenav-width: 13rem;\n  }\n}\n\n\n*[_ngcontent-%COMP%] {\n  box-sizing: border-box;\n}\n\n\n\nhtml[_ngcontent-%COMP%], body[_ngcontent-%COMP%] {\n  width: 100%;\n  margin: 0;\n  padding: 0;\n  min-height: 100%;\n  background-color: var(--theme-3);\n  overflow: auto;\n  position: relative;\n}\n\n\n\n\n\n.skip-link[_ngcontent-%COMP%] {\n  position: fixed;\n  top: -3rem;\n  left: 1rem;\n  z-index: 99999;\n  padding: 0.75rem 1.25rem;\n  background: var(--button-1, #4f46e5);\n  color: #fff;\n  font-weight: 600;\n  font-size: 0.875rem;\n  border-radius: 0 0 0.5rem 0.5rem;\n  text-decoration: none;\n  box-shadow: 0 0.25rem 0.75rem rgba(0, 0, 0, 0.15);\n  transition: top 0.2s ease-in-out;\n}\n.skip-link[_ngcontent-%COMP%]:focus {\n  top: 0;\n  outline: 0.1875rem solid var(--button-1, #4f46e5);\n  outline-offset: 0.125rem;\n}\n\n\n\n\n\n.public-layout[_ngcontent-%COMP%] {\n  min-height: 100vh;\n  height: 100vh;\n  display: flex;\n  flex-direction: column;\n  overflow-y: auto;\n  overflow-x: hidden;\n  -webkit-overflow-scrolling: touch;\n}\n\n.exam-runner-fullscreen[_ngcontent-%COMP%] {\n  height: 100vh;\n  max-height: 100vh;\n  overflow-y: auto !important;\n  overflow-x: hidden;\n}\n.exam-runner-fullscreen[_ngcontent-%COMP%]    > main[_ngcontent-%COMP%] {\n  flex: 1 0 auto;\n  min-height: 100%;\n  display: flex;\n  flex-direction: column;\n}\n\n\n\n.app-layout[_ngcontent-%COMP%] {\n  overflow: hidden;\n  display: flex;\n  flex-direction: row;\n  min-height: 100vh; \n\n  height: 100vh; \n\n  background: var(--theme-3);\n  gap: 0;\n  min-width: 0;\n  position: relative;\n}\n\n\n\n.app-main[_ngcontent-%COMP%] {\n  position: relative;\n  background-color: var(--theme-1);\n  \n\n  display: flex;\n  flex-direction: column;\n  flex: 1 1 auto;\n  min-width: 0;\n  height: 100vh; \n\n  \n\n  width: calc(100% - var(--sidenav-width));\n  overflow: visible; \n\n}\n\n\n\n.app-topbar[_ngcontent-%COMP%] {\n  flex: 0 0 var(--topbar-height);\n  min-height: var(--topbar-height);\n  width: 100%;\n  background: var(--theme-2-bg-1);\n  display: grid;\n  align-items: center;\n  box-shadow: 0 0.125rem 0.625rem rgba(20, 30, 60, 0.06);\n  padding: 0.5rem 1.5rem;\n  border-bottom: 1px solid var(--theme-2-border);\n  font-size: var(--font-size-base);\n  line-height: var(--line-height-base);\n  position: relative;\n  z-index: 100; \n\n}\n\n\n\n.app-content[_ngcontent-%COMP%] {\n  flex: 1 1 auto;\n  display: block;\n  min-height: 0;\n  width: 100%;\n  background: var(--theme-2);\n  padding: 1rem 1rem;\n  overflow-y: auto;\n  -ms-overflow-style: none;\n  height: auto;\n  position: relative;\n  \n\n}\n@media (min-width: 993px) and (max-width: 1366px) {\n  .app-content[_ngcontent-%COMP%] {\n    padding: 0.75rem 0.75rem;\n  }\n}\n\n\n\n\n\n@media (max-width: 992px) {\n  [_ngcontent-%COMP%]:root {\n    --topbar-height: 3.5rem;\n  }\n  .app-layout[_ngcontent-%COMP%] {\n    display: flex;\n    flex-direction: column;\n    min-height: 100vh;\n    min-height: 100dvh;\n    height: 100vh;\n    height: 100dvh;\n    width: 100%;\n    background: var(--theme-3);\n    overflow: hidden;\n  }\n  .app-main[_ngcontent-%COMP%] {\n    flex: 1 1 auto;\n    display: flex;\n    flex-direction: column;\n    min-height: 0;\n    height: 100%;\n    max-height: 100dvh;\n    width: 100% !important;\n    margin-left: 0 !important;\n    overflow: hidden;\n    background: var(--theme-1);\n  }\n  .app-topbar[_ngcontent-%COMP%] {\n    flex: 0 0 var(--topbar-height);\n    min-height: var(--topbar-height);\n    max-height: var(--topbar-height);\n    width: 100%;\n    position: relative;\n    z-index: 100;\n  }\n  .app-sidenav[_ngcontent-%COMP%], .app-side-nav[_ngcontent-%COMP%] {\n    position: fixed;\n    left: 0;\n    top: 0;\n    bottom: 0;\n    height: 100vh;\n    height: 100dvh;\n    z-index: 1050;\n  }\n}\n@media (max-width: 768px) {\n  .app-topbar[_ngcontent-%COMP%] {\n    padding: 0.375rem 0.75rem;\n  }\n  .app-content[_ngcontent-%COMP%] {\n    padding: 0 0.5rem 0.5rem;\n    overflow-y: auto;\n    -webkit-overflow-scrolling: touch;\n  }\n}\n@media (max-width: 480px) {\n  .app-topbar[_ngcontent-%COMP%] {\n    padding: 0.25rem 0.375rem;\n  }\n  .app-content[_ngcontent-%COMP%] {\n    padding: 0 0.25rem 0.25rem;\n    overflow-y: auto;\n    -webkit-overflow-scrolling: touch;\n  }\n}\n\n\n.app-sidenav[_ngcontent-%COMP%]::-webkit-scrollbar, .app-content[_ngcontent-%COMP%]::-webkit-scrollbar, .public-layout[_ngcontent-%COMP%]::-webkit-scrollbar, .exam-runner-fullscreen[_ngcontent-%COMP%]::-webkit-scrollbar {\n  width: 0.5rem;\n  background: rgba(86, 91, 102, 0.09);\n}\n\n.app-sidenav[_ngcontent-%COMP%]::-webkit-scrollbar-thumb, .app-content[_ngcontent-%COMP%]::-webkit-scrollbar-thumb, .public-layout[_ngcontent-%COMP%]::-webkit-scrollbar-thumb, .exam-runner-fullscreen[_ngcontent-%COMP%]::-webkit-scrollbar-thumb {\n  background: #b2bacb;\n  border-radius: 0.4375rem;\n}\n\n.global-institute-active[_ngcontent-%COMP%]   .local-institute-field[_ngcontent-%COMP%] {\n  display: none !important;\n}\n\n\n\n\n.filters-panel[_ngcontent-%COMP%]   .mat-mdc-form-field[_ngcontent-%COMP%], .question-bank-filter-panel[_ngcontent-%COMP%]   .mat-mdc-form-field[_ngcontent-%COMP%], .category-filters-panel[_ngcontent-%COMP%]   .mat-mdc-form-field[_ngcontent-%COMP%], .global-filter-section[_ngcontent-%COMP%]   .mat-mdc-form-field[_ngcontent-%COMP%] {\n  width: 100%;\n}\n\n.filters-panel[_ngcontent-%COMP%]   .mat-mdc-text-field-wrapper[_ngcontent-%COMP%], .question-bank-filter-panel[_ngcontent-%COMP%]   .mat-mdc-text-field-wrapper[_ngcontent-%COMP%], .category-filters-panel[_ngcontent-%COMP%]   .mat-mdc-text-field-wrapper[_ngcontent-%COMP%], .global-filter-section[_ngcontent-%COMP%]   .mat-mdc-text-field-wrapper[_ngcontent-%COMP%] {\n  border-radius: 0.625rem;\n}\n\n.filters-panel[_ngcontent-%COMP%]   .mat-mdc-form-field-infix[_ngcontent-%COMP%], .question-bank-filter-panel[_ngcontent-%COMP%]   .mat-mdc-form-field-infix[_ngcontent-%COMP%], .category-filters-panel[_ngcontent-%COMP%]   .mat-mdc-form-field-infix[_ngcontent-%COMP%], .global-filter-section[_ngcontent-%COMP%]   .mat-mdc-form-field-infix[_ngcontent-%COMP%] {\n  min-height: unset;\n  padding: 0;\n}\n\n.filters-panel[_ngcontent-%COMP%]   .mat-mdc-select-trigger[_ngcontent-%COMP%], .question-bank-filter-panel[_ngcontent-%COMP%]   .mat-mdc-select-trigger[_ngcontent-%COMP%], .category-filters-panel[_ngcontent-%COMP%]   .mat-mdc-select-trigger[_ngcontent-%COMP%], .global-filter-section[_ngcontent-%COMP%]   .mat-mdc-select-trigger[_ngcontent-%COMP%] {\n  min-height: unset;\n  display: inline-flex;\n  align-items: center;\n}\n\n.filters-panel[_ngcontent-%COMP%]   .mat-mdc-select-value[_ngcontent-%COMP%], .question-bank-filter-panel[_ngcontent-%COMP%]   .mat-mdc-select-value[_ngcontent-%COMP%], .category-filters-panel[_ngcontent-%COMP%]   .mat-mdc-select-value[_ngcontent-%COMP%], .global-filter-section[_ngcontent-%COMP%]   .mat-mdc-select-value[_ngcontent-%COMP%] {\n  font-size: 0.875rem;\n}\n/*# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIndlYnBhY2s6Ly8uL3NyYy9hcHAvYXBwLmNvbXBvbmVudC5zY3NzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUFBLGdCQUFnQjtBQUFoQjtFQUNFLDZEQUFBLEVBQUEscUNBQUE7RUFDQSx5QkFBQSxFQUFBLDJCQUFBO0VBQ0EsMkJBQUEsRUFBQSwrQ0FBQTtBQUVGOztBQUNBLG1JQUFBO0FBQ0E7RUFDRTtJQUNFLHNCQUFBO0VBRUY7QUFDRjtBQUNBLGVBQUE7QUFDQTtFQUFJLHNCQUFBO0FBRUo7O0FBQUEsd0JBQUE7QUFDQTtFQUFhLFdBQUE7RUFBWSxTQUFBO0VBQVUsVUFBQTtFQUFXLGdCQUFBO0VBQWlCLGdDQUFBO0VBQWlDLGNBQUE7RUFBZSxrQkFBQTtBQVUvRzs7QUFSQTs7b0VBQUE7QUFHQTtFQUNFLGVBQUE7RUFDQSxVQUFBO0VBQ0EsVUFBQTtFQUNBLGNBQUE7RUFDQSx3QkFBQTtFQUNBLG9DQUFBO0VBQ0EsV0FBQTtFQUNBLGdCQUFBO0VBQ0EsbUJBQUE7RUFDQSxnQ0FBQTtFQUNBLHFCQUFBO0VBQ0EsaURBQUE7RUFDQSxnQ0FBQTtBQVdGO0FBVEU7RUFDRSxNQUFBO0VBQ0EsaURBQUE7RUFDQSx3QkFBQTtBQVdKOztBQVBBOztvRUFBQTtBQUdBO0VBQ0UsaUJBQUE7RUFDQSxhQUFBO0VBQ0EsYUFBQTtFQUNBLHNCQUFBO0VBQ0EsZ0JBQUE7RUFDQSxrQkFBQTtFQUNBLGlDQUFBO0FBVUY7O0FBUEE7RUFDRSxhQUFBO0VBQ0EsaUJBQUE7RUFDQSwyQkFBQTtFQUNBLGtCQUFBO0FBVUY7QUFSRTtFQUNFLGNBQUE7RUFDQSxnQkFBQTtFQUNBLGFBQUE7RUFDQSxzQkFBQTtBQVVKOztBQU5BLDJDQUFBO0FBQ0E7RUFDRSxnQkFBQTtFQUNBLGFBQUE7RUFDQSxtQkFBQTtFQUNBLGlCQUFBLEVBQUEsZ0RBQUE7RUFDQSxhQUFBLEVBQUEsd0RBQUE7RUFDQSwwQkFBQTtFQUNBLE1BQUE7RUFDQSxZQUFBO0VBQ0Esa0JBQUE7QUFTRjs7QUFTQSwrRUFBQTtBQUNBO0VBQ0Usa0JBQUE7RUFDQSxnQ0FBQTtFQUNBLG1FQUFBO0VBQ0EsYUFBQTtFQUNBLHNCQUFBO0VBQ0EsY0FBQTtFQUNBLFlBQUE7RUFDQSxhQUFBLEVBQUEsZ0RBQUE7RUFDQSwyREFBQTtFQUNBLHdDQUFBO0VBQ0EsaUJBQUEsRUFBQSw0Q0FBQTtBQU5GOztBQVVBLDRCQUFBO0FBQ0E7RUFDRSw4QkFBQTtFQUNBLGdDQUFBO0VBQ0EsV0FBQTtFQUNBLCtCQUFBO0VBQ0EsYUFBQTtFQUNBLG1CQUFBO0VBQ0Esc0RBQUE7RUFDQSxzQkFBQTtFQUNBLDhDQUFBO0VBQ0EsZ0NBQUE7RUFDQSxvQ0FBQTtFQUNBLGtCQUFBO0VBQ0EsWUFBQSxFQUFBLG9EQUFBO0FBUEY7O0FBV0EscUNBQUE7QUFDQTtFQUNFLGNBQUE7RUFDQSxjQUFBO0VBQ0EsYUFBQTtFQUNBLFdBQUE7RUFDQSwwQkFBQTtFQUNBLGtCQUFBO0VBQ0EsZ0JBQUE7RUFDQSx3QkFBQTtFQUNBLFlBQUE7RUFDQSxrQkFBQTtFQUNBLGdEQUFBO0FBUkY7QUFVRTtFQWJGO0lBY0ksd0JBQUE7RUFQRjtBQUNGOztBQVlBOztvRUFBQTtBQUdBO0VBQ0U7SUFDRSx1QkFBQTtFQVRGO0VBWUE7SUFDRSxhQUFBO0lBQ0Esc0JBQUE7SUFDQSxpQkFBQTtJQUNBLGtCQUFBO0lBQ0EsYUFBQTtJQUNBLGNBQUE7SUFDQSxXQUFBO0lBQ0EsMEJBQUE7SUFDQSxnQkFBQTtFQVZGO0VBYUE7SUFDRSxjQUFBO0lBQ0EsYUFBQTtJQUNBLHNCQUFBO0lBQ0EsYUFBQTtJQUNBLFlBQUE7SUFDQSxrQkFBQTtJQUNBLHNCQUFBO0lBQ0EseUJBQUE7SUFDQSxnQkFBQTtJQUNBLDBCQUFBO0VBWEY7RUFjQTtJQUNFLDhCQUFBO0lBQ0EsZ0NBQUE7SUFDQSxnQ0FBQTtJQUNBLFdBQUE7SUFDQSxrQkFBQTtJQUNBLFlBQUE7RUFaRjtFQWVBOztJQUVFLGVBQUE7SUFDQSxPQUFBO0lBQ0EsTUFBQTtJQUNBLFNBQUE7SUFDQSxhQUFBO0lBQ0EsY0FBQTtJQUNBLGFBQUE7RUFiRjtBQUNGO0FBZ0JBO0VBQ0U7SUFDRSx5QkFBQTtFQWRGO0VBaUJBO0lBQ0Usd0JBQUE7SUFDQSxnQkFBQTtJQUNBLGlDQUFBO0VBZkY7QUFDRjtBQWtCQTtFQUNFO0lBQ0UseUJBQUE7RUFoQkY7RUFtQkE7SUFDRSwwQkFBQTtJQUNBLGdCQUFBO0lBQ0EsaUNBQUE7RUFqQkY7QUFDRjtBQW9CQSx1REFBQTtBQUNFOzs7O0VBSUUsYUFBQTtFQUNBLG1DQUFBO0FBbEJKOztBQW9CRTs7OztFQUlFLG1CQUFBO0VBQ0Esd0JBQUE7QUFqQko7O0FBb0JBO0VBQ0Usd0JBQUE7QUFqQkY7O0FBb0JBOzhHQUFBO0FBRUE7Ozs7RUFJRSxXQUFBO0FBakJGOztBQW9CQTs7OztFQUlFLHVCQUFBO0FBakJGOztBQW9CQTs7OztFQUlFLGlCQUFBO0VBQ0EsVUFBQTtBQWpCRjs7QUFvQkE7Ozs7RUFJRSxpQkFBQTtFQUNBLG9CQUFBO0VBQ0EsbUJBQUE7QUFqQkY7O0FBb0JBOzs7O0VBSUUsbUJBQUE7QUFqQkYiLCJzb3VyY2VzQ29udGVudCI6WyI6cm9vdCB7XG4gIC0tdG9wYmFyLWhlaWdodDogbWF4KDMuNXJlbSwgY2FsYyh2YXIoLS1mb250LXNpemUtYmFzZSkgKiA1KSk7IC8qIHJlc3BvbnNpdmUgbm9taW5hbCB0b3BiYXIgaGVpZ2h0ICovXG4gIC0tc2lkZW5hdi13aWR0aDogMTYuMjVyZW07IC8qIFNpZGUgbmF2IG5vbWluYWwgd2lkdGggKi9cbiAgLS1zaWRlbmF2LWNvbGxhcHNlZDogNC41cmVtOyAvKiBjb2xsYXBzZWQgd2lkdGggKGFwcHJveCA3MnB4IGF0IDE2cHggcm9vdCkgKi9cbn1cblxuLyogT24gc21hbGxlciBsYXB0b3BzIGFuZCBkaXNwbGF5cyAoOTkzcHggLSAxMzY2cHgpLCBzbGlnaHRseSByZWR1Y2Ugc2lkZWJhciB3aWR0aCBzbyB0YWJsZSBjb2x1bW5zIGZpdCB3aXRob3V0IGhvcml6b250YWwgc2Nyb2xsICovXG5AbWVkaWEgKG1pbi13aWR0aDogOTkzcHgpIGFuZCAobWF4LXdpZHRoOiAxMzY2cHgpIHtcbiAgOnJvb3Qge1xuICAgIC0tc2lkZW5hdi13aWR0aDogMTNyZW07XG4gIH1cbn1cblxuLyogYm94IHNpemluZyAqL1xuKiB7IGJveC1zaXppbmc6IGJvcmRlci1ib3g7IH1cblxuLyogUHJldmVudCByb290IHNjcm9sbCAqL1xuaHRtbCwgYm9keSB7IHdpZHRoOjEwMCU7IG1hcmdpbjowOyBwYWRkaW5nOjA7IG1pbi1oZWlnaHQ6MTAwJTsgYmFja2dyb3VuZC1jb2xvcjp2YXIoLS10aGVtZS0zKTsgb3ZlcmZsb3c6YXV0bzsgcG9zaXRpb246cmVsYXRpdmUgfVxuXG4vKiDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpBcbiAgIEFDQ0VTU0lCSUxJVFkgw6LCgMKUIFNraXAgbGluayBmb3Iga2V5Ym9hcmQgbmF2aWdhdGlvblxuICAgw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQICovXG4uc2tpcC1saW5rIHtcbiAgcG9zaXRpb246IGZpeGVkO1xuICB0b3A6IC0zcmVtO1xuICBsZWZ0OiAxcmVtO1xuICB6LWluZGV4OiA5OTk5OTtcbiAgcGFkZGluZzogMC43NXJlbSAxLjI1cmVtO1xuICBiYWNrZ3JvdW5kOiB2YXIoLS1idXR0b24tMSwgIzRmNDZlNSk7XG4gIGNvbG9yOiAjZmZmO1xuICBmb250LXdlaWdodDogNjAwO1xuICBmb250LXNpemU6IDAuODc1cmVtO1xuICBib3JkZXItcmFkaXVzOiAwIDAgMC41cmVtIDAuNXJlbTtcbiAgdGV4dC1kZWNvcmF0aW9uOiBub25lO1xuICBib3gtc2hhZG93OiAwIDAuMjVyZW0gMC43NXJlbSByZ2JhKDAsIDAsIDAsIDAuMTUpO1xuICB0cmFuc2l0aW9uOiB0b3AgMC4ycyBlYXNlLWluLW91dDtcbiAgXG4gICY6Zm9jdXMge1xuICAgIHRvcDogMDtcbiAgICBvdXRsaW5lOiAwLjE4NzVyZW0gc29saWQgdmFyKC0tYnV0dG9uLTEsICM0ZjQ2ZTUpO1xuICAgIG91dGxpbmUtb2Zmc2V0OiAwLjEyNXJlbTtcbiAgfVxufVxuXG4vKiDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpBcbiAgIFBVQkxJQyBWSUVXIMOiwoDClCBMYW5kaW5nL0xvZ2luL0V4YW0gUnVubmVyIHBhZ2VzIGxheW91dFxuICAgw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQICovXG4ucHVibGljLWxheW91dCB7XG4gIG1pbi1oZWlnaHQ6IDEwMHZoO1xuICBoZWlnaHQ6IDEwMHZoO1xuICBkaXNwbGF5OiBmbGV4O1xuICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xuICBvdmVyZmxvdy15OiBhdXRvO1xuICBvdmVyZmxvdy14OiBoaWRkZW47XG4gIC13ZWJraXQtb3ZlcmZsb3ctc2Nyb2xsaW5nOiB0b3VjaDtcbn1cblxuLmV4YW0tcnVubmVyLWZ1bGxzY3JlZW4ge1xuICBoZWlnaHQ6IDEwMHZoO1xuICBtYXgtaGVpZ2h0OiAxMDB2aDtcbiAgb3ZlcmZsb3cteTogYXV0byAhaW1wb3J0YW50O1xuICBvdmVyZmxvdy14OiBoaWRkZW47XG5cbiAgPiBtYWluIHtcbiAgICBmbGV4OiAxIDAgYXV0bztcbiAgICBtaW4taGVpZ2h0OiAxMDAlO1xuICAgIGRpc3BsYXk6IGZsZXg7XG4gICAgZmxleC1kaXJlY3Rpb246IGNvbHVtbjtcbiAgfVxufVxuXG4vKiBGdWxsIGhlaWdodCBhcHAgbGF5b3V0OiBob3Jpem9udGFsIHJvdyAqL1xuLmFwcC1sYXlvdXQge1xuICBvdmVyZmxvdzogaGlkZGVuO1xuICBkaXNwbGF5OiBmbGV4O1xuICBmbGV4LWRpcmVjdGlvbjogcm93O1xuICBtaW4taGVpZ2h0OiAxMDB2aDsgLyogcHJlZmVyIG1pbi1oZWlnaHQgc28gem9vbWVkIFVJIGRvZXNuJ3QgY2xpcCAqL1xuICBoZWlnaHQ6IDEwMHZoOyAvKiBmYWxsYmFjayBmb3IgYnJvd3NlcnMgdGhhdCBkb24ndCBzdXBwb3J0IG1pbi1oZWlnaHQgKi9cbiAgYmFja2dyb3VuZDogdmFyKC0tdGhlbWUtMyk7XG4gIGdhcDogMDtcbiAgbWluLXdpZHRoOiAwO1xuICBwb3NpdGlvbjogcmVsYXRpdmU7XG59XG5cbi8vIC5hcHAtc2lkZW5hdiB7XG4vLyAgIHBvc2l0aW9uOiByZWxhdGl2ZTtcbi8vICAgZmxleDogMCAwIGF1dG87XG4vLyAgIHdpZHRoOiBhdXRvO1xuLy8gICBoZWlnaHQ6IDEwMCU7XG4vLyAgIGJhY2tncm91bmQtY29sb3I6IHZhcigtLXRoZW1lLTEpO1xuLy8gICBvdmVyZmxvdzogaW5oZXJpdDtcbi8vICAgYmFja2dyb3VuZDogdHJhbnNwYXJlbnQ7XG4vLyAgIC8vIGJvcmRlci10b3AtbGVmdC1yYWRpdXM6IDMwcHg7XG4vLyAgIC8vIGJvcmRlci1ib3R0b20tbGVmdC1yYWRpdXM6IDMwcHg7XG4vLyAgIG1pbi13aWR0aDogMDsgLyogYWxsb3cgc2hyaW5raW5nIG9mIHRoZSBjb2x1bW4gKi9cbi8vIH1cblxuXG5cbi8qIE1haW4gYXJlYTogc2lkZSBuYXYgKyBjb250ZW50IC0tIGFwcC1tYWluIHNpdHMgdG8gdGhlIHJpZ2h0IG9mIGFwcC1zaWRlbmF2ICovXG4uYXBwLW1haW4ge1xuICBwb3NpdGlvbjogcmVsYXRpdmU7XG4gIGJhY2tncm91bmQtY29sb3I6IHZhcigtLXRoZW1lLTEpO1xuICAvKiB6LWluZGV4IHJlbW92ZWQgdG8gcHJldmVudCBzdGFja2luZyBjb250ZXh0IGlzc3VlcyB3aXRoIG1vZGFscyAqL1xuICBkaXNwbGF5OiBmbGV4O1xuICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xuICBmbGV4OiAxIDEgYXV0bzsgLy8gVGFrZSByZW1haW5pbmcgd2lkdGhcbiAgbWluLXdpZHRoOiAwO1xuICBoZWlnaHQ6IDEwMHZoOyAvKiBwcmVmZXIgbWluLWhlaWdodCBzbyB6b29tZWQgVUkgZG9lc24ndCBjbGlwICovXG4gIC8qIE1ha2UgbWFpbiB3aWR0aCB0aGUgcmVtYWluaW5nIHNwYWNlIGFmdGVyIHRoZSBzaWRlLW5hdiAqL1xuICB3aWR0aDogY2FsYygxMDAlIC0gdmFyKC0tc2lkZW5hdi13aWR0aCkpO1xuICBvdmVyZmxvdzogdmlzaWJsZTsgLyogQWxsb3cgbW9kYWxzIHRvIGVzY2FwZSBzdGFja2luZyBjb250ZXh0ICovXG59XG5cblxuLyogVG9wIGJhciBpbnNpZGUgYXBwLW1haW4gKi9cbi5hcHAtdG9wYmFyIHtcbiAgZmxleDogMCAwIHZhcigtLXRvcGJhci1oZWlnaHQpO1xuICBtaW4taGVpZ2h0OiB2YXIoLS10b3BiYXItaGVpZ2h0KTtcbiAgd2lkdGg6IDEwMCU7XG4gIGJhY2tncm91bmQ6IHZhcigtLXRoZW1lLTItYmctMSk7XG4gIGRpc3BsYXk6IGdyaWQ7XG4gIGFsaWduLWl0ZW1zOiBjZW50ZXI7XG4gIGJveC1zaGFkb3c6IDAgMC4xMjVyZW0gMC42MjVyZW0gcmdiYSgyMCwgMzAsIDYwLCAwLjA2KTtcbiAgcGFkZGluZzogMC41cmVtIDEuNXJlbTtcbiAgYm9yZGVyLWJvdHRvbTogMXB4IHNvbGlkIHZhcigtLXRoZW1lLTItYm9yZGVyKTtcbiAgZm9udC1zaXplOiB2YXIoLS1mb250LXNpemUtYmFzZSk7XG4gIGxpbmUtaGVpZ2h0OiB2YXIoLS1saW5lLWhlaWdodC1iYXNlKTtcbiAgcG9zaXRpb246IHJlbGF0aXZlO1xuICB6LWluZGV4OiAxMDA7IC8qIEJlbG93IG1vZGFsIGJhY2tkcm9wcyAoMTAwNTApIGJ1dCBhYm92ZSBjb250ZW50ICovXG59XG5cblxuLyogQ29udGVudDogc2Nyb2xscyBpbnRlcm5hbGx5IG9ubHkgKi9cbi5hcHAtY29udGVudCB7XG4gIGZsZXg6IDEgMSBhdXRvO1xuICBkaXNwbGF5OiBibG9jaztcbiAgbWluLWhlaWdodDogMDtcbiAgd2lkdGg6IDEwMCU7XG4gIGJhY2tncm91bmQ6IHZhcigtLXRoZW1lLTIpO1xuICBwYWRkaW5nOiAxcmVtIDFyZW07XG4gIG92ZXJmbG93LXk6IGF1dG87XG4gIC1tcy1vdmVyZmxvdy1zdHlsZTogbm9uZTtcbiAgaGVpZ2h0OiBhdXRvO1xuICBwb3NpdGlvbjogcmVsYXRpdmU7XG4gIC8qIE5vIHotaW5kZXggdG8gYXZvaWQgc3RhY2tpbmcgY29udGV4dCBpc3N1ZXMgKi9cblxuICBAbWVkaWEgKG1pbi13aWR0aDogOTkzcHgpIGFuZCAobWF4LXdpZHRoOiAxMzY2cHgpIHtcbiAgICBwYWRkaW5nOiAwLjc1cmVtIDAuNzVyZW07XG4gIH1cbn1cblxuLy8gXG5cbi8qIMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkFxuICAgUkVTUE9OU0lWRSBMQVlPVVQgw6LCgMKUIE1vYmlsZSAmIFRhYmxldFxuICAgw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQICovXG5AbWVkaWEgKG1heC13aWR0aDogOTkycHgpIHtcbiAgOnJvb3Qge1xuICAgIC0tdG9wYmFyLWhlaWdodDogMy41cmVtO1xuICB9XG5cbiAgLmFwcC1sYXlvdXQge1xuICAgIGRpc3BsYXk6IGZsZXg7XG4gICAgZmxleC1kaXJlY3Rpb246IGNvbHVtbjtcbiAgICBtaW4taGVpZ2h0OiAxMDB2aDtcbiAgICBtaW4taGVpZ2h0OiAxMDBkdmg7XG4gICAgaGVpZ2h0OiAxMDB2aDtcbiAgICBoZWlnaHQ6IDEwMGR2aDtcbiAgICB3aWR0aDogMTAwJTtcbiAgICBiYWNrZ3JvdW5kOiB2YXIoLS10aGVtZS0zKTtcbiAgICBvdmVyZmxvdzogaGlkZGVuO1xuICB9XG5cbiAgLmFwcC1tYWluIHtcbiAgICBmbGV4OiAxIDEgYXV0bztcbiAgICBkaXNwbGF5OiBmbGV4O1xuICAgIGZsZXgtZGlyZWN0aW9uOiBjb2x1bW47XG4gICAgbWluLWhlaWdodDogMDtcbiAgICBoZWlnaHQ6IDEwMCU7XG4gICAgbWF4LWhlaWdodDogMTAwZHZoO1xuICAgIHdpZHRoOiAxMDAlICFpbXBvcnRhbnQ7XG4gICAgbWFyZ2luLWxlZnQ6IDAgIWltcG9ydGFudDtcbiAgICBvdmVyZmxvdzogaGlkZGVuO1xuICAgIGJhY2tncm91bmQ6IHZhcigtLXRoZW1lLTEpO1xuICB9XG5cbiAgLmFwcC10b3BiYXIge1xuICAgIGZsZXg6IDAgMCB2YXIoLS10b3BiYXItaGVpZ2h0KTtcbiAgICBtaW4taGVpZ2h0OiB2YXIoLS10b3BiYXItaGVpZ2h0KTtcbiAgICBtYXgtaGVpZ2h0OiB2YXIoLS10b3BiYXItaGVpZ2h0KTtcbiAgICB3aWR0aDogMTAwJTtcbiAgICBwb3NpdGlvbjogcmVsYXRpdmU7XG4gICAgei1pbmRleDogMTAwO1xuICB9XG5cbiAgLmFwcC1zaWRlbmF2LFxuICAuYXBwLXNpZGUtbmF2IHtcbiAgICBwb3NpdGlvbjogZml4ZWQ7XG4gICAgbGVmdDogMDtcbiAgICB0b3A6IDA7XG4gICAgYm90dG9tOiAwO1xuICAgIGhlaWdodDogMTAwdmg7XG4gICAgaGVpZ2h0OiAxMDBkdmg7XG4gICAgei1pbmRleDogMTA1MDtcbiAgfVxufVxuXG5AbWVkaWEgKG1heC13aWR0aDogNzY4cHgpIHtcbiAgLmFwcC10b3BiYXIge1xuICAgIHBhZGRpbmc6IDAuMzc1cmVtIDAuNzVyZW07XG4gIH1cblxuICAuYXBwLWNvbnRlbnQge1xuICAgIHBhZGRpbmc6IDAgMC41cmVtIDAuNXJlbTtcbiAgICBvdmVyZmxvdy15OiBhdXRvO1xuICAgIC13ZWJraXQtb3ZlcmZsb3ctc2Nyb2xsaW5nOiB0b3VjaDtcbiAgfVxufVxuXG5AbWVkaWEgKG1heC13aWR0aDogNDgwcHgpIHtcbiAgLmFwcC10b3BiYXIge1xuICAgIHBhZGRpbmc6IDAuMjVyZW0gMC4zNzVyZW07XG4gIH1cblxuICAuYXBwLWNvbnRlbnQge1xuICAgIHBhZGRpbmc6IDAgMC4yNXJlbSAwLjI1cmVtO1xuICAgIG92ZXJmbG93LXk6IGF1dG87XG4gICAgLXdlYmtpdC1vdmVyZmxvdy1zY3JvbGxpbmc6IHRvdWNoO1xuICB9XG59XG5cbi8qIEN1c3RvbSBTY3JvbGxiYXIgZm9yIHNpZGViYXIvY29udGVudC9wdWJsaWMtbGF5b3V0ICovXG4gIC5hcHAtc2lkZW5hdjo6LXdlYmtpdC1zY3JvbGxiYXIsXG4gIC5hcHAtY29udGVudDo6LXdlYmtpdC1zY3JvbGxiYXIsXG4gIC5wdWJsaWMtbGF5b3V0Ojotd2Via2l0LXNjcm9sbGJhcixcbiAgLmV4YW0tcnVubmVyLWZ1bGxzY3JlZW46Oi13ZWJraXQtc2Nyb2xsYmFyIHtcbiAgICB3aWR0aDogMC41cmVtO1xuICAgIGJhY2tncm91bmQ6IHJnYmEoODYsOTEsMTAyLDAuMDkpO1xuICB9XG4gIC5hcHAtc2lkZW5hdjo6LXdlYmtpdC1zY3JvbGxiYXItdGh1bWIsXG4gIC5hcHAtY29udGVudDo6LXdlYmtpdC1zY3JvbGxiYXItdGh1bWIsXG4gIC5wdWJsaWMtbGF5b3V0Ojotd2Via2l0LXNjcm9sbGJhci10aHVtYixcbiAgLmV4YW0tcnVubmVyLWZ1bGxzY3JlZW46Oi13ZWJraXQtc2Nyb2xsYmFyLXRodW1iIHtcbiAgICBiYWNrZ3JvdW5kOiAjYjJiYWNiO1xuICAgIGJvcmRlci1yYWRpdXM6IDAuNDM3NXJlbTtcbiAgfVxuXG4uZ2xvYmFsLWluc3RpdHV0ZS1hY3RpdmUgLmxvY2FsLWluc3RpdHV0ZS1maWVsZCB7XG4gIGRpc3BsYXk6IG5vbmUgIWltcG9ydGFudDtcbn1cblxuLyogU2hhcmVkIGZpbHRlciBmaWVsZCBjaHJvbWUgYWNyb3NzIGZpbHRlciBwYW5lbHMuXG4gICBUaGlzIG1ha2VzIHBsYWluIG1hdC1zZWxlY3QgZmllbGRzIHZpc3VhbGx5IGFsaWduIHdpdGggdGhlIHR5cGFibGUgYXV0b2NvbXBsZXRlIGZpZWxkcyB1c2VkIGluIFF1ZXN0aW9ucy4gKi9cbi5maWx0ZXJzLXBhbmVsIC5tYXQtbWRjLWZvcm0tZmllbGQsXG4ucXVlc3Rpb24tYmFuay1maWx0ZXItcGFuZWwgLm1hdC1tZGMtZm9ybS1maWVsZCxcbi5jYXRlZ29yeS1maWx0ZXJzLXBhbmVsIC5tYXQtbWRjLWZvcm0tZmllbGQsXG4uZ2xvYmFsLWZpbHRlci1zZWN0aW9uIC5tYXQtbWRjLWZvcm0tZmllbGQge1xuICB3aWR0aDogMTAwJTtcbn1cblxuLmZpbHRlcnMtcGFuZWwgLm1hdC1tZGMtdGV4dC1maWVsZC13cmFwcGVyLFxuLnF1ZXN0aW9uLWJhbmstZmlsdGVyLXBhbmVsIC5tYXQtbWRjLXRleHQtZmllbGQtd3JhcHBlcixcbi5jYXRlZ29yeS1maWx0ZXJzLXBhbmVsIC5tYXQtbWRjLXRleHQtZmllbGQtd3JhcHBlcixcbi5nbG9iYWwtZmlsdGVyLXNlY3Rpb24gLm1hdC1tZGMtdGV4dC1maWVsZC13cmFwcGVyIHtcbiAgYm9yZGVyLXJhZGl1czogMC42MjVyZW07XG59XG5cbi5maWx0ZXJzLXBhbmVsIC5tYXQtbWRjLWZvcm0tZmllbGQtaW5maXgsXG4ucXVlc3Rpb24tYmFuay1maWx0ZXItcGFuZWwgLm1hdC1tZGMtZm9ybS1maWVsZC1pbmZpeCxcbi5jYXRlZ29yeS1maWx0ZXJzLXBhbmVsIC5tYXQtbWRjLWZvcm0tZmllbGQtaW5maXgsXG4uZ2xvYmFsLWZpbHRlci1zZWN0aW9uIC5tYXQtbWRjLWZvcm0tZmllbGQtaW5maXgge1xuICBtaW4taGVpZ2h0OiB1bnNldDtcbiAgcGFkZGluZzogMDtcbn1cblxuLmZpbHRlcnMtcGFuZWwgLm1hdC1tZGMtc2VsZWN0LXRyaWdnZXIsXG4ucXVlc3Rpb24tYmFuay1maWx0ZXItcGFuZWwgLm1hdC1tZGMtc2VsZWN0LXRyaWdnZXIsXG4uY2F0ZWdvcnktZmlsdGVycy1wYW5lbCAubWF0LW1kYy1zZWxlY3QtdHJpZ2dlcixcbi5nbG9iYWwtZmlsdGVyLXNlY3Rpb24gLm1hdC1tZGMtc2VsZWN0LXRyaWdnZXIge1xuICBtaW4taGVpZ2h0OiB1bnNldDtcbiAgZGlzcGxheTogaW5saW5lLWZsZXg7XG4gIGFsaWduLWl0ZW1zOiBjZW50ZXI7XG59XG5cbi5maWx0ZXJzLXBhbmVsIC5tYXQtbWRjLXNlbGVjdC12YWx1ZSxcbi5xdWVzdGlvbi1iYW5rLWZpbHRlci1wYW5lbCAubWF0LW1kYy1zZWxlY3QtdmFsdWUsXG4uY2F0ZWdvcnktZmlsdGVycy1wYW5lbCAubWF0LW1kYy1zZWxlY3QtdmFsdWUsXG4uZ2xvYmFsLWZpbHRlci1zZWN0aW9uIC5tYXQtbWRjLXNlbGVjdC12YWx1ZSB7XG4gIGZvbnQtc2l6ZTogMC44NzVyZW07XG59XG5cbiJdLCJzb3VyY2VSb290IjoiIn0= */"]
    });
  }
}

/***/ }),

/***/ 635:
/*!*******************************!*\
  !*** ./src/app/app.module.ts ***!
  \*******************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AppModule: () => (/* binding */ AppModule)
/* harmony export */ });
/* harmony import */ var _angular_platform_browser__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @angular/platform-browser */ 436);
/* harmony import */ var _angular_common_http__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @angular/common/http */ 6443);
/* harmony import */ var _shared_interceptors_auth_interceptor__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./shared/interceptors/auth.interceptor */ 492);
/* harmony import */ var _app_routing_module__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./app-routing.module */ 4114);
/* harmony import */ var _shared_shared_module__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./shared/shared.module */ 3887);
/* harmony import */ var _angular_platform_browser_animations__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @angular/platform-browser/animations */ 3835);
/* harmony import */ var _angular_material_core__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @angular/material/core */ 4646);
/* harmony import */ var _shared_date_localized_date_adapter__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./shared/date/localized-date-adapter */ 4297);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @angular/core */ 7580);










class AppModule {
  static {
    this.ɵfac = function AppModule_Factory(t) {
      return new (t || AppModule)();
    };
  }
  static {
    this.ɵmod = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_4__["ɵɵdefineNgModule"]({
      type: AppModule
    });
  }
  static {
    this.ɵinj = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_4__["ɵɵdefineInjector"]({
      providers: [{
        provide: _angular_common_http__WEBPACK_IMPORTED_MODULE_5__.HTTP_INTERCEPTORS,
        useClass: _shared_interceptors_auth_interceptor__WEBPACK_IMPORTED_MODULE_0__.AuthInterceptor,
        multi: true
      }, {
        provide: _angular_material_core__WEBPACK_IMPORTED_MODULE_6__.DateAdapter,
        useClass: _shared_date_localized_date_adapter__WEBPACK_IMPORTED_MODULE_3__.LocalizedDateAdapter
      }, {
        provide: _angular_material_core__WEBPACK_IMPORTED_MODULE_6__.MAT_DATE_FORMATS,
        useValue: _shared_date_localized_date_adapter__WEBPACK_IMPORTED_MODULE_3__.LOCALIZED_DATE_FORMATS
      }],
      imports: [_angular_platform_browser__WEBPACK_IMPORTED_MODULE_7__.BrowserModule, _app_routing_module__WEBPACK_IMPORTED_MODULE_1__.AppRoutingModule, _angular_platform_browser_animations__WEBPACK_IMPORTED_MODULE_8__.BrowserAnimationsModule, _shared_shared_module__WEBPACK_IMPORTED_MODULE_2__.SharedModule, _angular_common_http__WEBPACK_IMPORTED_MODULE_5__.HttpClientModule]
    });
  }
}
(function () {
  (typeof ngJitMode === "undefined" || ngJitMode) && _angular_core__WEBPACK_IMPORTED_MODULE_4__["ɵɵsetNgModuleScope"](AppModule, {
    imports: [_angular_platform_browser__WEBPACK_IMPORTED_MODULE_7__.BrowserModule, _app_routing_module__WEBPACK_IMPORTED_MODULE_1__.AppRoutingModule, _angular_platform_browser_animations__WEBPACK_IMPORTED_MODULE_8__.BrowserAnimationsModule, _shared_shared_module__WEBPACK_IMPORTED_MODULE_2__.SharedModule, _angular_common_http__WEBPACK_IMPORTED_MODULE_5__.HttpClientModule]
  });
})();

/***/ }),

/***/ 2241:
/*!**********************************************!*\
  !*** ./src/app/home/service/auth.service.ts ***!
  \**********************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AuthService: () => (/* binding */ AuthService)
/* harmony export */ });
/* harmony import */ var D_Actula_result_production_Actual_result_frontend_edu_UI_node_modules_babel_runtime_helpers_esm_asyncToGenerator_js__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./node_modules/@babel/runtime/helpers/esm/asyncToGenerator.js */ 9204);
/* harmony import */ var rxjs__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! rxjs */ 6196);
/* harmony import */ var rxjs__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! rxjs */ 5797);
/* harmony import */ var src_app_shared_api_config__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! src/app/shared/api.config */ 1892);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @angular/core */ 7580);
/* harmony import */ var _angular_common_http__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @angular/common/http */ 6443);
/* harmony import */ var src_app_shared_services_page_access_service__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! src/app/shared/services/page-access.service */ 626);
/* harmony import */ var src_app_shared_services_global_institute_context_service__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! src/app/shared/services/global-institute-context.service */ 4769);








class AuthService {
  get isLoggedIn() {
    return this._logged.value;
  }
  // synchronous accessor for current user value
  get currentUserValue() {
    return this._user.value;
  }
  constructor(http, pageAccess, instituteContext) {
    this.http = http;
    this.pageAccess = pageAccess;
    this.instituteContext = instituteContext;
    this._logged = new rxjs__WEBPACK_IMPORTED_MODULE_4__.BehaviorSubject(false);
    this.isLoggedIn$ = this._logged.asObservable();
    this._authReady = new rxjs__WEBPACK_IMPORTED_MODULE_4__.BehaviorSubject(false);
    this.authReady$ = this._authReady.asObservable();
    this._user = new rxjs__WEBPACK_IMPORTED_MODULE_4__.BehaviorSubject(null);
    this.user$ = this._user.asObservable();
    this.heartbeatTimer = null;
    this.visibilityListener = null;
    this.restoreSession();
  }
  sendHeartbeatPing() {
    let token = null;
    try {
      token = sessionStorage.getItem('token');
    } catch (e) {}
    if (!token) {
      console.debug('[HEARTBEAT] No token');
      this.stopHeartbeat();
      return;
    }
    console.debug('[HEARTBEAT] Sending token:', token.substring(0, 12));
    this.http.post(`${src_app_shared_api_config__WEBPACK_IMPORTED_MODULE_1__.API_BASE}/session/heartbeat`, {}).subscribe({
      next: resp => {
        console.debug('[HEARTBEAT] SUCCESS:', resp);
      },
      error: err => {
        console.error('[HEARTBEAT] FAILED', {
          status: err?.status,
          error: err?.error,
          token: token?.substring(0, 12)
        });
        if (err?.status === 401) {
          console.error('[HEARTBEAT] SERVER SAYS THIS SESSION IS INVALID');
          this.clearLocalSession();
        }
      }
    });
  }
  startHeartbeat() {
    this.stopHeartbeat();
    this.sendHeartbeatPing();
    this.heartbeatTimer = setInterval(() => {
      this.sendHeartbeatPing();
    }, 25000);
    if (!this.visibilityListener && typeof document !== 'undefined') {
      this.visibilityListener = () => {
        if (document.visibilityState === 'visible') {
          this.sendHeartbeatPing();
        }
      };
      document.addEventListener('visibilitychange', this.visibilityListener);
    }
  }
  stopHeartbeat() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    if (this.visibilityListener && typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.visibilityListener);
      this.visibilityListener = null;
    }
  }
  restoreSession() {
    let token = null;
    try {
      token = sessionStorage.getItem('token');
    } catch (e) {}
    if (!token) {
      this.clearLocalSession();
      this._authReady.next(true);
      return;
    }
    this.http.get(`${src_app_shared_api_config__WEBPACK_IMPORTED_MODULE_1__.API_BASE}/session/validate`).subscribe({
      next: resp => {
        if (resp?.status === true && resp.user) {
          const user = {
            ...resp.user
          };
          if (!user.id && (user.user_id || user.userId)) user.id = user.user_id || user.userId;
          this._user.next(user);
          this._logged.next(true);
          sessionStorage.setItem('user', JSON.stringify(user));
          sessionStorage.setItem('isLogin', 'true');
          if (user.role) sessionStorage.setItem('userRole', user.role);
          if (user.locale) sessionStorage.setItem('locale', user.locale);
          if (user.country_code) sessionStorage.setItem('country_code', user.country_code);
          if (user.country_name) sessionStorage.setItem('country_name', user.country_name);
          if (user.country_id) sessionStorage.setItem('country_id', user.country_id);
          if (user.industry_type) sessionStorage.setItem('industry_type', user.industry_type);else if (user.industry) sessionStorage.setItem('industry_type', user.industry);
          const uid = user.id || user.user_id || user.userId;
          if (uid) this.pageAccess.fetchForUser(uid.toString()).subscribe();
          this.startHeartbeat();
        } else {
          this.clearLocalSession();
        }
        this._authReady.next(true);
      },
      error: () => {
        this.clearLocalSession();
        this._authReady.next(true);
      }
    });
  }
  login(identifier, password) {
    var _this = this;
    return (0,D_Actula_result_production_Actual_result_frontend_edu_UI_node_modules_babel_runtime_helpers_esm_asyncToGenerator_js__WEBPACK_IMPORTED_MODULE_0__["default"])(function* () {
      const url = `${src_app_shared_api_config__WEBPACK_IMPORTED_MODULE_1__.API_BASE}/login`;
      try {
        const resp = yield (0,rxjs__WEBPACK_IMPORTED_MODULE_5__.firstValueFrom)(_this.http.post(url, {
          identifier,
          email: identifier,
          password
        }));
        const ok = resp?.status === true && typeof resp.token === 'string' && resp.token.length > 0 && !!resp.user;
        if (ok) {
          try {
            _this._logged.next(true);
            if (resp.token) sessionStorage.setItem('token', resp.token);
            sessionStorage.setItem('isLogin', 'true');
            if (resp.user) {
              try {
                const u = {
                  ...resp.user
                };
                if (!u.id && (u.user_id || u.userId)) u.id = u.user_id || u.userId;
                sessionStorage.setItem('user', JSON.stringify(u));
                _this._user.next(u);
                if (u.name) sessionStorage.setItem('username', u.name);
                if (u.user_id) sessionStorage.setItem('user_id', u.user_id);
                if (u.role) sessionStorage.setItem('userRole', u.role);
                if (u.institute) sessionStorage.setItem('institute', u.institute);
                if (u.institute_id) sessionStorage.setItem('institute_id', u.institute_id.toString());
                if (u.locale) sessionStorage.setItem('locale', u.locale);
                if (u.country_code) sessionStorage.setItem('country_code', u.country_code);
                if (u.country_name) sessionStorage.setItem('country_name', u.country_name);
                if (u.country_id) sessionStorage.setItem('country_id', u.country_id);
                if (u.industry_type) sessionStorage.setItem('industry_type', u.industry_type);else if (u.industry) sessionStorage.setItem('industry_type', u.industry);
              } catch (e) {
                sessionStorage.setItem('user', JSON.stringify(resp.user));
                _this._user.next(resp.user);
              }
            }
            try {
              const current = _this._user.value;
              const uid = current && (current.id || current.user_id || current.userId);
              if (uid) {
                _this.pageAccess.fetchForUser(uid.toString()).subscribe();
              }
            } catch (e) {}
            _this.startHeartbeat();
          } catch (e) {}
          return {
            ok: true
          };
        } else {
          _this._logged.next(false);
          return {
            ok: false,
            remainingSeconds: resp?.remaining_seconds,
            isLocked: resp?.is_locked,
            lockType: resp?.lock_type,
            statusMessage: resp?.statusMessage
          };
        }
      } catch (err) {
        let errResp = err?.error || err;
        if (typeof errResp === 'string') {
          try {
            errResp = JSON.parse(errResp);
          } catch (e) {}
        }
        const lockType = errResp?.lock_type || errResp?.lockType || (errResp?.is_locked ? 'active_session' : undefined);
        const isLocked = errResp?.is_locked ?? errResp?.isLocked ?? (lockType ? true : false);
        const remainingSeconds = errResp?.remaining_seconds ?? errResp?.remainingSeconds ?? 0;
        const statusMessage = errResp?.statusMessage || errResp?.message || (typeof errResp === 'string' ? errResp : 'Login failed. Please check your credentials.');
        // 409 means another session is active. Do NOT clear an existing local session.
        if (err?.status === 409 && isLocked) {
          return {
            ok: false,
            remainingSeconds: remainingSeconds,
            isLocked: true,
            lockType: lockType,
            statusMessage: statusMessage
          };
        }
        _this._logged.next(false);
        _this._user.next(null);
        return {
          ok: false,
          remainingSeconds: remainingSeconds,
          isLocked: isLocked,
          lockType: lockType,
          statusMessage: statusMessage
        };
      }
    })();
  }
  logout() {
    const currentUser = this._user.value;
    try {
      this.http.post(`${src_app_shared_api_config__WEBPACK_IMPORTED_MODULE_1__.API_BASE}/logout`, {}).subscribe({
        error: () => {}
      });
    } catch (e) {}
    this.clearLocalSession(currentUser);
  }
  clearLocalSession(currentUser = this._user.value) {
    this.stopHeartbeat();
    this._logged.next(false);
    this._user.next(null);
    try {
      if (this.instituteContext) {
        this.instituteContext.clearContext();
      }
      sessionStorage.removeItem('token');
      sessionStorage.removeItem('user');
      sessionStorage.removeItem('isLogin');
      sessionStorage.removeItem('username');
      sessionStorage.removeItem('userRole');
      sessionStorage.removeItem('institute');
      sessionStorage.removeItem('user_id');
      sessionStorage.removeItem('institute_id');
      sessionStorage.removeItem('locale');
      sessionStorage.removeItem('country_code');
      sessionStorage.removeItem('country_name');
      sessionStorage.removeItem('country_id');
      sessionStorage.removeItem('launched_exam');
      sessionStorage.removeItem('test_result');
      sessionStorage.removeItem('last_submission');
      sessionStorage.removeItem('review_questions');
      sessionStorage.removeItem('edit_exam');
      sessionStorage.removeItem('view_exam');
      sessionStorage.removeItem('edit_category');
      sessionStorage.removeItem('view_user');
      sessionStorage.removeItem('edit_user');
      sessionStorage.removeItem('edit_question');
      sessionStorage.removeItem('view_question');
      sessionStorage.removeItem('super_admin_institute_context');
      sessionStorage.removeItem('global_institute_id');
      sessionStorage.removeItem('global_institute_name');
      try {
        const uid = currentUser && (currentUser.id || currentUser.user_id || currentUser.userId);
        if (uid) this.pageAccess.clearCache(uid.toString());
      } catch (e) {}
    } catch (e) {}
  }
  static {
    this.ɵfac = function AuthService_Factory(t) {
      return new (t || AuthService)(_angular_core__WEBPACK_IMPORTED_MODULE_6__["ɵɵinject"](_angular_common_http__WEBPACK_IMPORTED_MODULE_7__.HttpClient), _angular_core__WEBPACK_IMPORTED_MODULE_6__["ɵɵinject"](src_app_shared_services_page_access_service__WEBPACK_IMPORTED_MODULE_2__.PageAccessService), _angular_core__WEBPACK_IMPORTED_MODULE_6__["ɵɵinject"](src_app_shared_services_global_institute_context_service__WEBPACK_IMPORTED_MODULE_3__.GlobalInstituteContextService));
    };
  }
  static {
    this.ɵprov = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_6__["ɵɵdefineInjectable"]({
      token: AuthService,
      factory: AuthService.ɵfac,
      providedIn: 'root'
    });
  }
}

/***/ }),

/***/ 1892:
/*!**************************************!*\
  !*** ./src/app/shared/api.config.ts ***!
  \**************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   API_BASE: () => (/* binding */ API_BASE),
/* harmony export */   resolveMediaUrl: () => (/* binding */ resolveMediaUrl)
/* harmony export */ });
const hostname = window.location.hostname;
// Detect local environment (localhost, 127.0.0.1, or local Wi-Fi/LAN IP address)
const frontendIsLocal = hostname === 'localhost' || hostname === '127.0.0.1' || hostname.startsWith('192.168.') || hostname.startsWith('10.') || hostname.startsWith('172.');
const LOCAL_API_BASE = `http://${hostname}:5001/edu/api`;
const LIVE_API_BASE = 'http://34.100.213.250:5001/edu/api';
// Change only this value while developing:
// true  = frontend uses the local backend
// false = frontend uses the live backend
const USE_LOCAL_BACKEND = false;
const API_BASE = frontendIsLocal ? LOCAL_API_BASE : LIVE_API_BASE;
function resolveMediaUrl(url) {
  if (!url) return '';
  const str = String(url).trim();
  if (str.startsWith('http://') || str.startsWith('https://') || str.startsWith('data:') || str.startsWith('blob:')) {
    return str;
  }
  if (str.startsWith('/edu/api/')) {
    const base = API_BASE.replace(/\/edu\/api\/?$/, '');
    return `${base}${str}`;
  }
  if (str.startsWith('/')) {
    return `${API_BASE}${str}`;
  }
  return `${API_BASE}/${str}`;
}

/***/ }),

/***/ 32:
/*!*********************************************************************************!*\
  !*** ./src/app/shared/components/ai-credits-alert/ai-credit-alert.component.ts ***!
  \*********************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AiCreditAlertComponent: () => (/* binding */ AiCreditAlertComponent)
/* harmony export */ });
/* harmony import */ var _angular_common__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @angular/common */ 316);
/* harmony import */ var _angular_material_button__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @angular/material/button */ 4175);
/* harmony import */ var _angular_material_dialog__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @angular/material/dialog */ 2587);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @angular/core */ 7580);







function AiCreditAlertComponent__svg_svg_2_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵnamespaceSVG"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](0, "svg", 5);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelement"](1, "circle", 6)(2, "path", 7);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
  }
}
function AiCreditAlertComponent__svg_svg_3_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵnamespaceSVG"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](0, "svg", 5);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelement"](1, "path", 8);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
  }
}
function AiCreditAlertComponent_ng_container_6_p_2_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](0, "p", 14);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](1, " You do not have enough AI credits to perform ");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](2, "strong");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](3);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](4, ". ");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
  }
  if (rf & 2) {
    const ctx_r4 = _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵnextContext"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](3);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtextInterpolate"](ctx_r4.data.actionName);
  }
}
function AiCreditAlertComponent_ng_container_6_Template(rf, ctx) {
  if (rf & 1) {
    const _r6 = _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementContainerStart"](0);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](1, "div", 9);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtemplate"](2, AiCreditAlertComponent_ng_container_6_p_2_Template, 5, 1, "p", 10);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](3, "p", 11);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](4);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]()();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](5, "div", 12)(6, "button", 13);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵlistener"]("click", function AiCreditAlertComponent_ng_container_6_Template_button_click_6_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵrestoreView"](_r6);
      const ctx_r5 = _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵresetView"](ctx_r5.closeAlert());
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](7);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]()();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementContainerEnd"]();
  }
  if (rf & 2) {
    const ctx_r2 = _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵnextContext"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵproperty"]("ngIf", ctx_r2.data.actionName);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtextInterpolate1"](" ", ctx_r2.displayMessage, " ");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](3);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtextInterpolate1"](" ", ctx_r2.data.confirmText || "Understood", " ");
  }
}
function AiCreditAlertComponent_ng_container_7_span_63_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](0, "span");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
  }
  if (rf & 2) {
    const ctx_r7 = _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵnextContext"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtextInterpolate2"](" Continue (", ctx_r7.data.feasibleCount, " Student", (ctx_r7.data.feasibleCount || 0) === 1 ? "" : "s", ") ");
  }
}
function AiCreditAlertComponent_ng_container_7_span_64_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](0, "span");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](1, " Insufficient Credits to Start ");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
  }
}
function AiCreditAlertComponent_ng_container_7_Template(rf, ctx) {
  if (rf & 1) {
    const _r10 = _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementContainerStart"](0);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](1, "div", 15)(2, "p", 16);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](3, " Evaluating all ");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](4, "strong");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](5);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](6, " requires more AI credits than currently available. You can continue by evaluating only the students that fit within your usable credit balance, or cancel. ");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](7, "div", 17)(8, "div", 18)(9, "span", 19);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](10, "Total Students / Pages");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](11, "span", 20);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](12);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](13, "small");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](14);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]()()();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](15, "div", 18)(16, "span", 19);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](17, "Required Credits (8k/page)");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](18, "span", 21);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](19);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵpipe"](20, "number");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]()();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](21, "div", 18)(22, "span", 19);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](23, "Available Balance");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](24, "span", 20);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](25);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵpipe"](26, "number");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]()();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](27, "div", 18)(28, "span", 19);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](29, "1,000 Reserve Balance");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](30, "span", 22);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](31, "1,000 (Preserved)");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]()()();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](32, "div", 23)(33, "span");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](34, "Usable Evaluation Credits: ");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](35, "strong");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](36);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵpipe"](37, "number");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]()()();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](38, "div", 24)(39, "div", 25)(40, "span", 26);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](41, "Can Evaluate Now");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](42, "span", 27);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](43);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]()();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](44, "div", 28);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](45, "\u2192");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](46, "div", 29)(47, "span", 26);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](48, "Remaining Pending");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](49, "span", 27);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](50);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]()()();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](51, "p", 30);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](52, " \uD83D\uDEE1\uFE0F ");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](53, "strong");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](54, "Safety Guarantee:");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](55, " A mandatory ");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](56, "strong");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](57, "1,000 credit reserve");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](58, " is strictly maintained. Completed student marks are permanently saved. After your credits are recharged, pending students can be resumed without re-evaluating completed ones. ");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]()();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](59, "div", 31)(60, "button", 32);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵlistener"]("click", function AiCreditAlertComponent_ng_container_7_Template_button_click_60_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵrestoreView"](_r10);
      const ctx_r9 = _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵresetView"](ctx_r9.onCancel());
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](61);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](62, "button", 33);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵlistener"]("click", function AiCreditAlertComponent_ng_container_7_Template_button_click_62_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵrestoreView"](_r10);
      const ctx_r11 = _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵresetView"](ctx_r11.onContinue());
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtemplate"](63, AiCreditAlertComponent_ng_container_7_span_63_Template, 2, 2, "span", 4);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtemplate"](64, AiCreditAlertComponent_ng_container_7_span_64_Template, 2, 0, "span", 4);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]()();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementContainerEnd"]();
  }
  if (rf & 2) {
    const ctx_r3 = _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵnextContext"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](5);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtextInterpolate1"]("", ctx_r3.data.totalStudents || 0, " students");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](7);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtextInterpolate1"]("", ctx_r3.data.totalStudents || 0, " students ");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtextInterpolate1"]("(", ctx_r3.data.totalPages || 0, " pages)");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](5);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtextInterpolate"](_angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵpipeBind1"](20, 14, ctx_r3.data.estimatedTokens || 0));
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](6);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtextInterpolate"](_angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵpipeBind1"](26, 16, ctx_r3.data.availableCredits || 0));
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](11);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtextInterpolate"](_angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵpipeBind1"](37, 18, ctx_r3.data.usableCredits || 0));
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](7);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtextInterpolate2"]("", ctx_r3.data.feasibleCount || 0, " Student", (ctx_r3.data.feasibleCount || 0) === 1 ? "" : "s", "");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](7);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtextInterpolate2"]("", ctx_r3.data.pendingCount || 0, " Student", (ctx_r3.data.pendingCount || 0) === 1 ? "" : "s", "");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](11);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtextInterpolate1"](" ", ctx_r3.data.cancelText || "Cancel", " ");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵproperty"]("disabled", (ctx_r3.data.feasibleCount || 0) <= 0);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵproperty"]("ngIf", (ctx_r3.data.feasibleCount || 0) > 0);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵproperty"]("ngIf", (ctx_r3.data.feasibleCount || 0) <= 0);
  }
}
const _c0 = function (a0) {
  return {
    "is-estimation": a0
  };
};
const _c1 = function (a0) {
  return {
    "is-warning": a0
  };
};
class AiCreditAlertComponent {
  constructor(dialogRef, data) {
    this.dialogRef = dialogRef;
    this.data = data;
  }
  get isEstimationMode() {
    return this.data.mode === 'estimation';
  }
  get displayMessage() {
    if (this.data.message) {
      return this.data.message;
    }
    if (this.data.quotaUsed != null && this.data.quotaAllocated != null) {
      return `AI credit quota exhausted (${this.data.quotaUsed.toLocaleString()} / ${this.data.quotaAllocated.toLocaleString()} credits used). Please contact your Super Admin to allocate more credits.`;
    }
    return 'Your allocated AI credits are insufficient for this operation. Please contact your Super Admin to allocate more credits.';
  }
  closeAlert() {
    this.dialogRef.close(true);
  }
  onCancel() {
    this.dialogRef.close({
      action: 'cancel'
    });
  }
  onContinue() {
    this.dialogRef.close({
      action: 'continue',
      allowedCount: this.data.feasibleCount || 0,
      allowedUserIds: this.data.feasibleUserIds || []
    });
  }
  static {
    this.ɵfac = function AiCreditAlertComponent_Factory(t) {
      return new (t || AiCreditAlertComponent)(_angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵdirectiveInject"](_angular_material_dialog__WEBPACK_IMPORTED_MODULE_1__.MatDialogRef), _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵdirectiveInject"](_angular_material_dialog__WEBPACK_IMPORTED_MODULE_1__.MAT_DIALOG_DATA));
    };
  }
  static {
    this.ɵcmp = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵdefineComponent"]({
      type: AiCreditAlertComponent,
      selectors: [["app-ai-credit-alert"]],
      standalone: true,
      features: [_angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵStandaloneFeature"]],
      decls: 8,
      vars: 11,
      consts: [[1, "ai-credit-dialog", 3, "ngClass"], [1, "dialog-icon-wrapper", 3, "ngClass"], ["class", "dialog-icon", "viewBox", "0 0 24 24", "fill", "none", "xmlns", "http://www.w3.org/2000/svg", 4, "ngIf"], [1, "dialog-title"], [4, "ngIf"], ["viewBox", "0 0 24 24", "fill", "none", "xmlns", "http://www.w3.org/2000/svg", 1, "dialog-icon"], ["cx", "12", "cy", "12", "r", "10", "stroke", "#3b82f6", "stroke-width", "2"], ["d", "M12 8v5M12 16h.01", "stroke", "#3b82f6", "stroke-width", "2", "stroke-linecap", "round"], ["d", "M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5", "stroke", "#f59e0b", "stroke-width", "2", "stroke-linecap", "round", "stroke-linejoin", "round"], [1, "dialog-content"], ["class", "action-notice", 4, "ngIf"], [1, "dialog-message"], [1, "dialog-actions"], ["mat-flat-button", "", 1, "btn-understood", 3, "click"], [1, "action-notice"], [1, "estimation-content"], [1, "estimation-intro"], [1, "metrics-grid"], [1, "metric-card"], [1, "m-label"], [1, "m-val"], [1, "m-val", "highlight"], [1, "m-val", "reserve-preserved"], [1, "usable-balance-pill"], [1, "capacity-banner"], [1, "cap-item", "feasible"], [1, "cap-badge"], [1, "cap-count"], [1, "cap-divider"], [1, "cap-item", "pending"], [1, "reserve-note"], [1, "dialog-actions-dual"], ["mat-stroked-button", "", 1, "btn-cancel", 3, "click"], ["mat-flat-button", "", 1, "btn-continue", 3, "disabled", "click"]],
      template: function AiCreditAlertComponent_Template(rf, ctx) {
        if (rf & 1) {
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](0, "div", 0)(1, "div", 1);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtemplate"](2, AiCreditAlertComponent__svg_svg_2_Template, 3, 0, "svg", 2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtemplate"](3, AiCreditAlertComponent__svg_svg_3_Template, 2, 0, "svg", 2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](4, "h2", 3);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](5);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtemplate"](6, AiCreditAlertComponent_ng_container_6_Template, 8, 3, "ng-container", 4);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtemplate"](7, AiCreditAlertComponent_ng_container_7_Template, 65, 20, "ng-container", 4);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
        }
        if (rf & 2) {
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵproperty"]("ngClass", _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵpureFunction1"](7, _c0, ctx.isEstimationMode));
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵproperty"]("ngClass", _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵpureFunction1"](9, _c1, ctx.isEstimationMode));
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵproperty"]("ngIf", !ctx.isEstimationMode);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵproperty"]("ngIf", ctx.isEstimationMode);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtextInterpolate"](ctx.data.title || (ctx.isEstimationMode ? "Insufficient Credits for Full Evaluation" : "AI Access Restricted"));
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵproperty"]("ngIf", !ctx.isEstimationMode);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵproperty"]("ngIf", ctx.isEstimationMode);
        }
      },
      dependencies: [_angular_common__WEBPACK_IMPORTED_MODULE_2__.CommonModule, _angular_common__WEBPACK_IMPORTED_MODULE_2__.NgClass, _angular_common__WEBPACK_IMPORTED_MODULE_2__.NgIf, _angular_common__WEBPACK_IMPORTED_MODULE_2__.DecimalPipe, _angular_material_button__WEBPACK_IMPORTED_MODULE_3__.MatButtonModule, _angular_material_button__WEBPACK_IMPORTED_MODULE_3__.MatButton],
      styles: ["[_nghost-%COMP%] {\n  display: block;\n}\n\n.ai-credit-dialog[_ngcontent-%COMP%] {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  text-align: center;\n  padding: 1.75rem 1.5rem;\n  background: #ffffff;\n  border-radius: 1.25rem;\n  box-shadow: 0 25px 60px rgba(15, 23, 42, 0.25);\n  border: 1px solid #e2e8f0;\n  width: 100%;\n  box-sizing: border-box;\n  font-family: inherit;\n}\n\n.ai-credit-dialog.is-estimation[_ngcontent-%COMP%] {\n  max-width: 520px;\n  padding: 1.5rem;\n}\n\n.dialog-icon-wrapper[_ngcontent-%COMP%] {\n  width: 3.5rem;\n  height: 3.5rem;\n  border-radius: 50%;\n  background: #eff6ff;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  margin-bottom: 1rem;\n}\n\n.dialog-icon-wrapper.is-warning[_ngcontent-%COMP%] {\n  background: #fef3c7;\n}\n\n.dialog-icon[_ngcontent-%COMP%] {\n  width: 1.75rem;\n  height: 1.75rem;\n}\n\n.dialog-title[_ngcontent-%COMP%] {\n  font-size: 1.25rem;\n  font-weight: 700;\n  color: #0f172a;\n  margin: 0 0 0.5rem 0;\n  letter-spacing: -0.01em;\n}\n\n.dialog-content[_ngcontent-%COMP%] {\n  margin-bottom: 1.5rem;\n  max-width: 380px;\n}\n\n.action-notice[_ngcontent-%COMP%] {\n  font-size: 0.95rem;\n  color: #334155;\n  margin: 0 0 0.5rem 0;\n  line-height: 1.45;\n}\n\n.action-notice[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%] {\n  color: #2563eb;\n}\n\n.dialog-message[_ngcontent-%COMP%] {\n  font-size: 0.925rem;\n  color: #64748b;\n  line-height: 1.5;\n  margin: 0;\n  word-break: break-word;\n}\n\n.dialog-actions[_ngcontent-%COMP%] {\n  width: 100%;\n}\n\n.btn-understood[_ngcontent-%COMP%] {\n  width: 100%;\n  background: #2563eb !important;\n  color: #ffffff !important;\n  border-radius: 0.75rem;\n  padding: 0.75rem 1.5rem;\n  font-size: 0.975rem;\n  font-weight: 600;\n  border: none;\n  cursor: pointer;\n  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);\n}\n\n.btn-understood[_ngcontent-%COMP%]:hover {\n  background: #1d4ed8 !important;\n}\n\n\n\n.estimation-content[_ngcontent-%COMP%] {\n  width: 100%;\n  text-align: left;\n  margin-bottom: 1.25rem;\n}\n\n.estimation-intro[_ngcontent-%COMP%] {\n  font-size: 0.9rem;\n  color: #334155;\n  line-height: 1.45;\n  margin: 0 0 1rem 0;\n  text-align: center;\n}\n\n.metrics-grid[_ngcontent-%COMP%] {\n  display: grid;\n  grid-template-columns: repeat(2, 1fr);\n  gap: 0.625rem;\n  margin-bottom: 0.75rem;\n}\n\n.metric-card[_ngcontent-%COMP%] {\n  background: #f8fafc;\n  border: 1px solid #e2e8f0;\n  border-radius: 0.625rem;\n  padding: 0.625rem 0.75rem;\n  display: flex;\n  flex-direction: column;\n}\n\n.m-label[_ngcontent-%COMP%] {\n  font-size: 0.725rem;\n  text-transform: uppercase;\n  font-weight: 600;\n  color: #64748b;\n  letter-spacing: 0.03em;\n  margin-bottom: 0.25rem;\n}\n\n.m-val[_ngcontent-%COMP%] {\n  font-size: 0.95rem;\n  font-weight: 700;\n  color: #0f172a;\n}\n\n.m-val[_ngcontent-%COMP%]   small[_ngcontent-%COMP%] {\n  font-size: 0.75rem;\n  color: #64748b;\n  font-weight: 400;\n}\n\n.m-val.highlight[_ngcontent-%COMP%] {\n  color: #dc2626;\n}\n\n.m-val.reserve-preserved[_ngcontent-%COMP%] {\n  color: #059669;\n}\n\n.usable-balance-pill[_ngcontent-%COMP%] {\n  background: #f0fdf4;\n  border: 1px dashed #86efac;\n  border-radius: 0.5rem;\n  padding: 0.4rem 0.75rem;\n  text-align: center;\n  font-size: 0.85rem;\n  color: #166534;\n  margin-bottom: 0.875rem;\n}\n\n.capacity-banner[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  background: #f8fafc;\n  border: 1px solid #cbd5e1;\n  border-radius: 0.75rem;\n  padding: 0.75rem 1rem;\n  margin-bottom: 0.875rem;\n}\n\n.cap-item[_ngcontent-%COMP%] {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  flex: 1;\n}\n\n.cap-badge[_ngcontent-%COMP%] {\n  font-size: 0.7rem;\n  font-weight: 600;\n  text-transform: uppercase;\n  padding: 0.15rem 0.5rem;\n  border-radius: 9999px;\n  margin-bottom: 0.25rem;\n}\n\n.cap-item.feasible[_ngcontent-%COMP%]   .cap-badge[_ngcontent-%COMP%] {\n  background: #dcfce7;\n  color: #15803d;\n}\n\n.cap-item.pending[_ngcontent-%COMP%]   .cap-badge[_ngcontent-%COMP%] {\n  background: #fef3c7;\n  color: #b45309;\n}\n\n.cap-count[_ngcontent-%COMP%] {\n  font-size: 1.15rem;\n  font-weight: 800;\n  color: #0f172a;\n}\n\n.cap-divider[_ngcontent-%COMP%] {\n  font-size: 1.25rem;\n  color: #94a3b8;\n  font-weight: 600;\n  padding: 0 0.5rem;\n}\n\n.reserve-note[_ngcontent-%COMP%] {\n  font-size: 0.775rem;\n  color: #475569;\n  background: #eff6ff;\n  border-radius: 0.5rem;\n  padding: 0.5rem 0.75rem;\n  margin: 0;\n  line-height: 1.4;\n  text-align: left;\n}\n\n\n\n.dialog-actions-dual[_ngcontent-%COMP%] {\n  display: flex;\n  gap: 0.75rem;\n  width: 100%;\n}\n\n.btn-cancel[_ngcontent-%COMP%] {\n  flex: 1;\n  border: 1px solid #cbd5e1 !important;\n  color: #475569 !important;\n  border-radius: 0.625rem;\n  padding: 0.65rem 1rem;\n  font-weight: 600;\n  cursor: pointer;\n}\n\n.btn-continue[_ngcontent-%COMP%] {\n  flex: 2;\n  background: #2563eb !important;\n  color: #ffffff !important;\n  border-radius: 0.625rem;\n  padding: 0.65rem 1rem;\n  font-weight: 600;\n  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);\n  cursor: pointer;\n}\n\n.btn-continue[_ngcontent-%COMP%]:disabled {\n  background: #94a3b8 !important;\n  box-shadow: none;\n  cursor: not-allowed;\n}\n/*# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIndlYnBhY2s6Ly8uL3NyYy9hcHAvc2hhcmVkL2NvbXBvbmVudHMvYWktY3JlZGl0cy1hbGVydC9haS1jcmVkaXQtYWxlcnQuY29tcG9uZW50LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUNJO0VBQ0UsY0FBQTtBQUFOOztBQUVJO0VBQ0UsYUFBQTtFQUNBLHNCQUFBO0VBQ0EsbUJBQUE7RUFDQSxrQkFBQTtFQUNBLHVCQUFBO0VBQ0EsbUJBQUE7RUFDQSxzQkFBQTtFQUNBLDhDQUFBO0VBQ0EseUJBQUE7RUFDQSxXQUFBO0VBQ0Esc0JBQUE7RUFDQSxvQkFBQTtBQUNOOztBQUNJO0VBQ0UsZ0JBQUE7RUFDQSxlQUFBO0FBRU47O0FBQUk7RUFDRSxhQUFBO0VBQ0EsY0FBQTtFQUNBLGtCQUFBO0VBQ0EsbUJBQUE7RUFDQSxhQUFBO0VBQ0EsbUJBQUE7RUFDQSx1QkFBQTtFQUNBLG1CQUFBO0FBR047O0FBREk7RUFDRSxtQkFBQTtBQUlOOztBQUZJO0VBQ0UsY0FBQTtFQUNBLGVBQUE7QUFLTjs7QUFISTtFQUNFLGtCQUFBO0VBQ0EsZ0JBQUE7RUFDQSxjQUFBO0VBQ0Esb0JBQUE7RUFDQSx1QkFBQTtBQU1OOztBQUpJO0VBQ0UscUJBQUE7RUFDQSxnQkFBQTtBQU9OOztBQUxJO0VBQ0Usa0JBQUE7RUFDQSxjQUFBO0VBQ0Esb0JBQUE7RUFDQSxpQkFBQTtBQVFOOztBQU5JO0VBQ0UsY0FBQTtBQVNOOztBQVBJO0VBQ0UsbUJBQUE7RUFDQSxjQUFBO0VBQ0EsZ0JBQUE7RUFDQSxTQUFBO0VBQ0Esc0JBQUE7QUFVTjs7QUFSSTtFQUNFLFdBQUE7QUFXTjs7QUFUSTtFQUNFLFdBQUE7RUFDQSw4QkFBQTtFQUNBLHlCQUFBO0VBQ0Esc0JBQUE7RUFDQSx1QkFBQTtFQUNBLG1CQUFBO0VBQ0EsZ0JBQUE7RUFDQSxZQUFBO0VBQ0EsZUFBQTtFQUNBLDZDQUFBO0FBWU47O0FBVkk7RUFDRSw4QkFBQTtBQWFOOztBQVZJLDJCQUFBO0FBQ0E7RUFDRSxXQUFBO0VBQ0EsZ0JBQUE7RUFDQSxzQkFBQTtBQWFOOztBQVhJO0VBQ0UsaUJBQUE7RUFDQSxjQUFBO0VBQ0EsaUJBQUE7RUFDQSxrQkFBQTtFQUNBLGtCQUFBO0FBY047O0FBWkk7RUFDRSxhQUFBO0VBQ0EscUNBQUE7RUFDQSxhQUFBO0VBQ0Esc0JBQUE7QUFlTjs7QUFiSTtFQUNFLG1CQUFBO0VBQ0EseUJBQUE7RUFDQSx1QkFBQTtFQUNBLHlCQUFBO0VBQ0EsYUFBQTtFQUNBLHNCQUFBO0FBZ0JOOztBQWRJO0VBQ0UsbUJBQUE7RUFDQSx5QkFBQTtFQUNBLGdCQUFBO0VBQ0EsY0FBQTtFQUNBLHNCQUFBO0VBQ0Esc0JBQUE7QUFpQk47O0FBZkk7RUFDRSxrQkFBQTtFQUNBLGdCQUFBO0VBQ0EsY0FBQTtBQWtCTjs7QUFoQkk7RUFDRSxrQkFBQTtFQUNBLGNBQUE7RUFDQSxnQkFBQTtBQW1CTjs7QUFqQkk7RUFDRSxjQUFBO0FBb0JOOztBQWxCSTtFQUNFLGNBQUE7QUFxQk47O0FBbkJJO0VBQ0UsbUJBQUE7RUFDQSwwQkFBQTtFQUNBLHFCQUFBO0VBQ0EsdUJBQUE7RUFDQSxrQkFBQTtFQUNBLGtCQUFBO0VBQ0EsY0FBQTtFQUNBLHVCQUFBO0FBc0JOOztBQXBCSTtFQUNFLGFBQUE7RUFDQSxtQkFBQTtFQUNBLDhCQUFBO0VBQ0EsbUJBQUE7RUFDQSx5QkFBQTtFQUNBLHNCQUFBO0VBQ0EscUJBQUE7RUFDQSx1QkFBQTtBQXVCTjs7QUFyQkk7RUFDRSxhQUFBO0VBQ0Esc0JBQUE7RUFDQSxtQkFBQTtFQUNBLE9BQUE7QUF3Qk47O0FBdEJJO0VBQ0UsaUJBQUE7RUFDQSxnQkFBQTtFQUNBLHlCQUFBO0VBQ0EsdUJBQUE7RUFDQSxxQkFBQTtFQUNBLHNCQUFBO0FBeUJOOztBQXZCSTtFQUNFLG1CQUFBO0VBQ0EsY0FBQTtBQTBCTjs7QUF4Qkk7RUFDRSxtQkFBQTtFQUNBLGNBQUE7QUEyQk47O0FBekJJO0VBQ0Usa0JBQUE7RUFDQSxnQkFBQTtFQUNBLGNBQUE7QUE0Qk47O0FBMUJJO0VBQ0Usa0JBQUE7RUFDQSxjQUFBO0VBQ0EsZ0JBQUE7RUFDQSxpQkFBQTtBQTZCTjs7QUEzQkk7RUFDRSxtQkFBQTtFQUNBLGNBQUE7RUFDQSxtQkFBQTtFQUNBLHFCQUFBO0VBQ0EsdUJBQUE7RUFDQSxTQUFBO0VBQ0EsZ0JBQUE7RUFDQSxnQkFBQTtBQThCTjs7QUEzQkksd0JBQUE7QUFDQTtFQUNFLGFBQUE7RUFDQSxZQUFBO0VBQ0EsV0FBQTtBQThCTjs7QUE1Qkk7RUFDRSxPQUFBO0VBQ0Esb0NBQUE7RUFDQSx5QkFBQTtFQUNBLHVCQUFBO0VBQ0EscUJBQUE7RUFDQSxnQkFBQTtFQUNBLGVBQUE7QUErQk47O0FBN0JJO0VBQ0UsT0FBQTtFQUNBLDhCQUFBO0VBQ0EseUJBQUE7RUFDQSx1QkFBQTtFQUNBLHFCQUFBO0VBQ0EsZ0JBQUE7RUFDQSw2Q0FBQTtFQUNBLGVBQUE7QUFnQ047O0FBOUJJO0VBQ0UsOEJBQUE7RUFDQSxnQkFBQTtFQUNBLG1CQUFBO0FBaUNOIiwic291cmNlc0NvbnRlbnQiOlsiXG4gICAgOmhvc3Qge1xuICAgICAgZGlzcGxheTogYmxvY2s7XG4gICAgfVxuICAgIC5haS1jcmVkaXQtZGlhbG9nIHtcbiAgICAgIGRpc3BsYXk6IGZsZXg7XG4gICAgICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xuICAgICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAgICAgIHRleHQtYWxpZ246IGNlbnRlcjtcbiAgICAgIHBhZGRpbmc6IDEuNzVyZW0gMS41cmVtO1xuICAgICAgYmFja2dyb3VuZDogI2ZmZmZmZjtcbiAgICAgIGJvcmRlci1yYWRpdXM6IDEuMjVyZW07XG4gICAgICBib3gtc2hhZG93OiAwIDI1cHggNjBweCByZ2JhKDE1LCAyMywgNDIsIDAuMjUpO1xuICAgICAgYm9yZGVyOiAxcHggc29saWQgI2UyZThmMDtcbiAgICAgIHdpZHRoOiAxMDAlO1xuICAgICAgYm94LXNpemluZzogYm9yZGVyLWJveDtcbiAgICAgIGZvbnQtZmFtaWx5OiBpbmhlcml0O1xuICAgIH1cbiAgICAuYWktY3JlZGl0LWRpYWxvZy5pcy1lc3RpbWF0aW9uIHtcbiAgICAgIG1heC13aWR0aDogNTIwcHg7XG4gICAgICBwYWRkaW5nOiAxLjVyZW07XG4gICAgfVxuICAgIC5kaWFsb2ctaWNvbi13cmFwcGVyIHtcbiAgICAgIHdpZHRoOiAzLjVyZW07XG4gICAgICBoZWlnaHQ6IDMuNXJlbTtcbiAgICAgIGJvcmRlci1yYWRpdXM6IDUwJTtcbiAgICAgIGJhY2tncm91bmQ6ICNlZmY2ZmY7XG4gICAgICBkaXNwbGF5OiBmbGV4O1xuICAgICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAgICAgIGp1c3RpZnktY29udGVudDogY2VudGVyO1xuICAgICAgbWFyZ2luLWJvdHRvbTogMXJlbTtcbiAgICB9XG4gICAgLmRpYWxvZy1pY29uLXdyYXBwZXIuaXMtd2FybmluZyB7XG4gICAgICBiYWNrZ3JvdW5kOiAjZmVmM2M3O1xuICAgIH1cbiAgICAuZGlhbG9nLWljb24ge1xuICAgICAgd2lkdGg6IDEuNzVyZW07XG4gICAgICBoZWlnaHQ6IDEuNzVyZW07XG4gICAgfVxuICAgIC5kaWFsb2ctdGl0bGUge1xuICAgICAgZm9udC1zaXplOiAxLjI1cmVtO1xuICAgICAgZm9udC13ZWlnaHQ6IDcwMDtcbiAgICAgIGNvbG9yOiAjMGYxNzJhO1xuICAgICAgbWFyZ2luOiAwIDAgMC41cmVtIDA7XG4gICAgICBsZXR0ZXItc3BhY2luZzogLTAuMDFlbTtcbiAgICB9XG4gICAgLmRpYWxvZy1jb250ZW50IHtcbiAgICAgIG1hcmdpbi1ib3R0b206IDEuNXJlbTtcbiAgICAgIG1heC13aWR0aDogMzgwcHg7XG4gICAgfVxuICAgIC5hY3Rpb24tbm90aWNlIHtcbiAgICAgIGZvbnQtc2l6ZTogMC45NXJlbTtcbiAgICAgIGNvbG9yOiAjMzM0MTU1O1xuICAgICAgbWFyZ2luOiAwIDAgMC41cmVtIDA7XG4gICAgICBsaW5lLWhlaWdodDogMS40NTtcbiAgICB9XG4gICAgLmFjdGlvbi1ub3RpY2Ugc3Ryb25nIHtcbiAgICAgIGNvbG9yOiAjMjU2M2ViO1xuICAgIH1cbiAgICAuZGlhbG9nLW1lc3NhZ2Uge1xuICAgICAgZm9udC1zaXplOiAwLjkyNXJlbTtcbiAgICAgIGNvbG9yOiAjNjQ3NDhiO1xuICAgICAgbGluZS1oZWlnaHQ6IDEuNTtcbiAgICAgIG1hcmdpbjogMDtcbiAgICAgIHdvcmQtYnJlYWs6IGJyZWFrLXdvcmQ7XG4gICAgfVxuICAgIC5kaWFsb2ctYWN0aW9ucyB7XG4gICAgICB3aWR0aDogMTAwJTtcbiAgICB9XG4gICAgLmJ0bi11bmRlcnN0b29kIHtcbiAgICAgIHdpZHRoOiAxMDAlO1xuICAgICAgYmFja2dyb3VuZDogIzI1NjNlYiAhaW1wb3J0YW50O1xuICAgICAgY29sb3I6ICNmZmZmZmYgIWltcG9ydGFudDtcbiAgICAgIGJvcmRlci1yYWRpdXM6IDAuNzVyZW07XG4gICAgICBwYWRkaW5nOiAwLjc1cmVtIDEuNXJlbTtcbiAgICAgIGZvbnQtc2l6ZTogMC45NzVyZW07XG4gICAgICBmb250LXdlaWdodDogNjAwO1xuICAgICAgYm9yZGVyOiBub25lO1xuICAgICAgY3Vyc29yOiBwb2ludGVyO1xuICAgICAgYm94LXNoYWRvdzogMCA0cHggMTJweCByZ2JhKDM3LCA5OSwgMjM1LCAwLjMpO1xuICAgIH1cbiAgICAuYnRuLXVuZGVyc3Rvb2Q6aG92ZXIge1xuICAgICAgYmFja2dyb3VuZDogIzFkNGVkOCAhaW1wb3J0YW50O1xuICAgIH1cblxuICAgIC8qIEVzdGltYXRpb24gTW9kZSBTdHlsZXMgKi9cbiAgICAuZXN0aW1hdGlvbi1jb250ZW50IHtcbiAgICAgIHdpZHRoOiAxMDAlO1xuICAgICAgdGV4dC1hbGlnbjogbGVmdDtcbiAgICAgIG1hcmdpbi1ib3R0b206IDEuMjVyZW07XG4gICAgfVxuICAgIC5lc3RpbWF0aW9uLWludHJvIHtcbiAgICAgIGZvbnQtc2l6ZTogMC45cmVtO1xuICAgICAgY29sb3I6ICMzMzQxNTU7XG4gICAgICBsaW5lLWhlaWdodDogMS40NTtcbiAgICAgIG1hcmdpbjogMCAwIDFyZW0gMDtcbiAgICAgIHRleHQtYWxpZ246IGNlbnRlcjtcbiAgICB9XG4gICAgLm1ldHJpY3MtZ3JpZCB7XG4gICAgICBkaXNwbGF5OiBncmlkO1xuICAgICAgZ3JpZC10ZW1wbGF0ZS1jb2x1bW5zOiByZXBlYXQoMiwgMWZyKTtcbiAgICAgIGdhcDogMC42MjVyZW07XG4gICAgICBtYXJnaW4tYm90dG9tOiAwLjc1cmVtO1xuICAgIH1cbiAgICAubWV0cmljLWNhcmQge1xuICAgICAgYmFja2dyb3VuZDogI2Y4ZmFmYztcbiAgICAgIGJvcmRlcjogMXB4IHNvbGlkICNlMmU4ZjA7XG4gICAgICBib3JkZXItcmFkaXVzOiAwLjYyNXJlbTtcbiAgICAgIHBhZGRpbmc6IDAuNjI1cmVtIDAuNzVyZW07XG4gICAgICBkaXNwbGF5OiBmbGV4O1xuICAgICAgZmxleC1kaXJlY3Rpb246IGNvbHVtbjtcbiAgICB9XG4gICAgLm0tbGFiZWwge1xuICAgICAgZm9udC1zaXplOiAwLjcyNXJlbTtcbiAgICAgIHRleHQtdHJhbnNmb3JtOiB1cHBlcmNhc2U7XG4gICAgICBmb250LXdlaWdodDogNjAwO1xuICAgICAgY29sb3I6ICM2NDc0OGI7XG4gICAgICBsZXR0ZXItc3BhY2luZzogMC4wM2VtO1xuICAgICAgbWFyZ2luLWJvdHRvbTogMC4yNXJlbTtcbiAgICB9XG4gICAgLm0tdmFsIHtcbiAgICAgIGZvbnQtc2l6ZTogMC45NXJlbTtcbiAgICAgIGZvbnQtd2VpZ2h0OiA3MDA7XG4gICAgICBjb2xvcjogIzBmMTcyYTtcbiAgICB9XG4gICAgLm0tdmFsIHNtYWxsIHtcbiAgICAgIGZvbnQtc2l6ZTogMC43NXJlbTtcbiAgICAgIGNvbG9yOiAjNjQ3NDhiO1xuICAgICAgZm9udC13ZWlnaHQ6IDQwMDtcbiAgICB9XG4gICAgLm0tdmFsLmhpZ2hsaWdodCB7XG4gICAgICBjb2xvcjogI2RjMjYyNjtcbiAgICB9XG4gICAgLm0tdmFsLnJlc2VydmUtcHJlc2VydmVkIHtcbiAgICAgIGNvbG9yOiAjMDU5NjY5O1xuICAgIH1cbiAgICAudXNhYmxlLWJhbGFuY2UtcGlsbCB7XG4gICAgICBiYWNrZ3JvdW5kOiAjZjBmZGY0O1xuICAgICAgYm9yZGVyOiAxcHggZGFzaGVkICM4NmVmYWM7XG4gICAgICBib3JkZXItcmFkaXVzOiAwLjVyZW07XG4gICAgICBwYWRkaW5nOiAwLjRyZW0gMC43NXJlbTtcbiAgICAgIHRleHQtYWxpZ246IGNlbnRlcjtcbiAgICAgIGZvbnQtc2l6ZTogMC44NXJlbTtcbiAgICAgIGNvbG9yOiAjMTY2NTM0O1xuICAgICAgbWFyZ2luLWJvdHRvbTogMC44NzVyZW07XG4gICAgfVxuICAgIC5jYXBhY2l0eS1iYW5uZXIge1xuICAgICAgZGlzcGxheTogZmxleDtcbiAgICAgIGFsaWduLWl0ZW1zOiBjZW50ZXI7XG4gICAgICBqdXN0aWZ5LWNvbnRlbnQ6IHNwYWNlLWJldHdlZW47XG4gICAgICBiYWNrZ3JvdW5kOiAjZjhmYWZjO1xuICAgICAgYm9yZGVyOiAxcHggc29saWQgI2NiZDVlMTtcbiAgICAgIGJvcmRlci1yYWRpdXM6IDAuNzVyZW07XG4gICAgICBwYWRkaW5nOiAwLjc1cmVtIDFyZW07XG4gICAgICBtYXJnaW4tYm90dG9tOiAwLjg3NXJlbTtcbiAgICB9XG4gICAgLmNhcC1pdGVtIHtcbiAgICAgIGRpc3BsYXk6IGZsZXg7XG4gICAgICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xuICAgICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAgICAgIGZsZXg6IDE7XG4gICAgfVxuICAgIC5jYXAtYmFkZ2Uge1xuICAgICAgZm9udC1zaXplOiAwLjdyZW07XG4gICAgICBmb250LXdlaWdodDogNjAwO1xuICAgICAgdGV4dC10cmFuc2Zvcm06IHVwcGVyY2FzZTtcbiAgICAgIHBhZGRpbmc6IDAuMTVyZW0gMC41cmVtO1xuICAgICAgYm9yZGVyLXJhZGl1czogOTk5OXB4O1xuICAgICAgbWFyZ2luLWJvdHRvbTogMC4yNXJlbTtcbiAgICB9XG4gICAgLmNhcC1pdGVtLmZlYXNpYmxlIC5jYXAtYmFkZ2Uge1xuICAgICAgYmFja2dyb3VuZDogI2RjZmNlNztcbiAgICAgIGNvbG9yOiAjMTU4MDNkO1xuICAgIH1cbiAgICAuY2FwLWl0ZW0ucGVuZGluZyAuY2FwLWJhZGdlIHtcbiAgICAgIGJhY2tncm91bmQ6ICNmZWYzYzc7XG4gICAgICBjb2xvcjogI2I0NTMwOTtcbiAgICB9XG4gICAgLmNhcC1jb3VudCB7XG4gICAgICBmb250LXNpemU6IDEuMTVyZW07XG4gICAgICBmb250LXdlaWdodDogODAwO1xuICAgICAgY29sb3I6ICMwZjE3MmE7XG4gICAgfVxuICAgIC5jYXAtZGl2aWRlciB7XG4gICAgICBmb250LXNpemU6IDEuMjVyZW07XG4gICAgICBjb2xvcjogIzk0YTNiODtcbiAgICAgIGZvbnQtd2VpZ2h0OiA2MDA7XG4gICAgICBwYWRkaW5nOiAwIDAuNXJlbTtcbiAgICB9XG4gICAgLnJlc2VydmUtbm90ZSB7XG4gICAgICBmb250LXNpemU6IDAuNzc1cmVtO1xuICAgICAgY29sb3I6ICM0NzU1Njk7XG4gICAgICBiYWNrZ3JvdW5kOiAjZWZmNmZmO1xuICAgICAgYm9yZGVyLXJhZGl1czogMC41cmVtO1xuICAgICAgcGFkZGluZzogMC41cmVtIDAuNzVyZW07XG4gICAgICBtYXJnaW46IDA7XG4gICAgICBsaW5lLWhlaWdodDogMS40O1xuICAgICAgdGV4dC1hbGlnbjogbGVmdDtcbiAgICB9XG5cbiAgICAvKiBEdWFsIEFjdGlvbiBCdXR0b25zICovXG4gICAgLmRpYWxvZy1hY3Rpb25zLWR1YWwge1xuICAgICAgZGlzcGxheTogZmxleDtcbiAgICAgIGdhcDogMC43NXJlbTtcbiAgICAgIHdpZHRoOiAxMDAlO1xuICAgIH1cbiAgICAuYnRuLWNhbmNlbCB7XG4gICAgICBmbGV4OiAxO1xuICAgICAgYm9yZGVyOiAxcHggc29saWQgI2NiZDVlMSAhaW1wb3J0YW50O1xuICAgICAgY29sb3I6ICM0NzU1NjkgIWltcG9ydGFudDtcbiAgICAgIGJvcmRlci1yYWRpdXM6IDAuNjI1cmVtO1xuICAgICAgcGFkZGluZzogMC42NXJlbSAxcmVtO1xuICAgICAgZm9udC13ZWlnaHQ6IDYwMDtcbiAgICAgIGN1cnNvcjogcG9pbnRlcjtcbiAgICB9XG4gICAgLmJ0bi1jb250aW51ZSB7XG4gICAgICBmbGV4OiAyO1xuICAgICAgYmFja2dyb3VuZDogIzI1NjNlYiAhaW1wb3J0YW50O1xuICAgICAgY29sb3I6ICNmZmZmZmYgIWltcG9ydGFudDtcbiAgICAgIGJvcmRlci1yYWRpdXM6IDAuNjI1cmVtO1xuICAgICAgcGFkZGluZzogMC42NXJlbSAxcmVtO1xuICAgICAgZm9udC13ZWlnaHQ6IDYwMDtcbiAgICAgIGJveC1zaGFkb3c6IDAgNHB4IDEycHggcmdiYSgzNywgOTksIDIzNSwgMC4zKTtcbiAgICAgIGN1cnNvcjogcG9pbnRlcjtcbiAgICB9XG4gICAgLmJ0bi1jb250aW51ZTpkaXNhYmxlZCB7XG4gICAgICBiYWNrZ3JvdW5kOiAjOTRhM2I4ICFpbXBvcnRhbnQ7XG4gICAgICBib3gtc2hhZG93OiBub25lO1xuICAgICAgY3Vyc29yOiBub3QtYWxsb3dlZDtcbiAgICB9XG4gICJdLCJzb3VyY2VSb290IjoiIn0= */"]
    });
  }
}

/***/ }),

/***/ 8709:
/*!******************************************************************************!*\
  !*** ./src/app/shared/components/confirm-dialog/confirm-dialog.component.ts ***!
  \******************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ConfirmDialogComponent: () => (/* binding */ ConfirmDialogComponent)
/* harmony export */ });
/* harmony import */ var _angular_material_dialog__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @angular/material/dialog */ 2587);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @angular/core */ 7580);
/* harmony import */ var _angular_common__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @angular/common */ 316);
/* harmony import */ var _angular_material_button__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @angular/material/button */ 4175);





function ConfirmDialogComponent_div_9_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](0, "div", 11)(1, "span", 12);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]()();
  }
  if (rf & 2) {
    const ctx_r0 = _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵnextContext"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtextInterpolate"](ctx_r0.data.countdown);
  }
}
function ConfirmDialogComponent_button_11_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](0, "button", 13);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
  }
  if (rf & 2) {
    const ctx_r1 = _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵnextContext"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵproperty"]("mat-dialog-close", false);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtextInterpolate1"](" ", ctx_r1.data.cancelText || "Cancel", " ");
  }
}
function ConfirmDialogComponent_button_12_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](0, "button", 14);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
  }
  if (rf & 2) {
    const ctx_r2 = _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵnextContext"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵproperty"]("mat-dialog-close", true);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtextInterpolate1"](" ", ctx_r2.data.confirmText || "Confirm", " ");
  }
}
class ConfirmDialogComponent {
  constructor(dialogRef, data) {
    this.dialogRef = dialogRef;
    this.data = data;
  }
  static {
    this.ɵfac = function ConfirmDialogComponent_Factory(t) {
      return new (t || ConfirmDialogComponent)(_angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵdirectiveInject"](_angular_material_dialog__WEBPACK_IMPORTED_MODULE_1__.MatDialogRef), _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵdirectiveInject"](_angular_material_dialog__WEBPACK_IMPORTED_MODULE_1__.MAT_DIALOG_DATA));
    };
  }
  static {
    this.ɵcmp = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵdefineComponent"]({
      type: ConfirmDialogComponent,
      selectors: [["app-confirm-dialog"]],
      decls: 13,
      vars: 7,
      consts: [[1, "dialog-container"], [1, "dialog-icon"], ["viewBox", "0 0 24 24", "fill", "none", "xmlns", "http://www.w3.org/2000/svg"], ["cx", "12", "cy", "12", "r", "10", "stroke", "currentColor", "stroke-width", "2"], ["d", "M12 8v4M12 16h.01", "stroke", "currentColor", "stroke-width", "2", "stroke-linecap", "round"], [1, "dialog-title"], [1, "dialog-message"], ["class", "countdown-badge", 4, "ngIf"], [1, "dialog-actions"], ["mat-stroked-button", "", "class", "cancel-btn", 3, "mat-dialog-close", 4, "ngIf"], ["mat-flat-button", "", "class", "confirm-btn", 3, "mat-dialog-close", 4, "ngIf"], [1, "countdown-badge"], [1, "countdown-time"], ["mat-stroked-button", "", 1, "cancel-btn", 3, "mat-dialog-close"], ["mat-flat-button", "", 1, "confirm-btn", 3, "mat-dialog-close"]],
      template: function ConfirmDialogComponent_Template(rf, ctx) {
        if (rf & 1) {
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](0, "div", 0)(1, "div", 1);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵnamespaceSVG"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](2, "svg", 2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelement"](3, "circle", 3)(4, "path", 4);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]()();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵnamespaceHTML"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](5, "h2", 5);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](6);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](7, "p", 6);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](8);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtemplate"](9, ConfirmDialogComponent_div_9_Template, 3, 1, "div", 7);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](10, "div", 8);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtemplate"](11, ConfirmDialogComponent_button_11_Template, 2, 2, "button", 9);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtemplate"](12, ConfirmDialogComponent_button_12_Template, 2, 2, "button", 10);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]()();
        }
        if (rf & 2) {
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵclassProp"]("warning-icon", !!ctx.data.countdown);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](5);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtextInterpolate"](ctx.data.title || "Confirm");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtextInterpolate"](ctx.data.message);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵproperty"]("ngIf", ctx.data.countdown);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵproperty"]("ngIf", ctx.data.cancelText !== "");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵproperty"]("ngIf", ctx.data.confirmText !== "");
        }
      },
      dependencies: [_angular_common__WEBPACK_IMPORTED_MODULE_2__.NgIf, _angular_material_dialog__WEBPACK_IMPORTED_MODULE_1__.MatDialogClose, _angular_material_button__WEBPACK_IMPORTED_MODULE_3__.MatButton],
      styles: ["[_nghost-%COMP%] {\n  display: block;\n}\n\n.dialog-container[_ngcontent-%COMP%] {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  text-align: center;\n  padding: 1.75rem 1.25rem 1.25rem;\n  background: var(--bg-1, #ffffff);\n  border-radius: 1.25rem;\n  box-shadow: 0 20px 50px rgba(15, 23, 42, 0.25);\n  border: 1px solid var(--theme-3-border, #e2e8f0);\n  width: 100%;\n  box-sizing: border-box;\n}\n\n.dialog-icon[_ngcontent-%COMP%] {\n  width: 3.5rem;\n  height: 3.5rem;\n  border-radius: 50%;\n  background: linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  margin-bottom: 1rem;\n}\n\n.dialog-icon[_ngcontent-%COMP%]   svg[_ngcontent-%COMP%] {\n  width: 1.75rem;\n  height: 1.75rem;\n  color: var(--button-1, #6366f1);\n}\n\n.warning-icon[_ngcontent-%COMP%] {\n  background: linear-gradient(135deg, rgba(239, 68, 68, 0.12) 0%, rgba(245, 158, 11, 0.12) 100%) !important;\n}\n\n.warning-icon[_ngcontent-%COMP%]   svg[_ngcontent-%COMP%] {\n  color: #dc2626 !important;\n}\n\n.dialog-title[_ngcontent-%COMP%] {\n  font-size: 1.25rem;\n  font-weight: 700;\n  color: var(--theme-3-text-1, #1e293b);\n  letter-spacing: -0.01em;\n  margin: 0 0 0.5rem 0;\n}\n\n.dialog-message[_ngcontent-%COMP%] {\n  color: var(--theme-3-text-3, #64748b);\n  line-height: 1.5;\n  white-space: pre-line;\n  margin: 0 0 1rem 0;\n  font-size: 0.9375rem;\n}\n\n.countdown-badge[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  margin: 0.25rem 0 1.25rem 0;\n  padding: 0.5rem 1.5rem;\n  background: #fef2f2;\n  border: 1.5px dashed #fca5a5;\n  border-radius: 0.75rem;\n}\n\n.countdown-time[_ngcontent-%COMP%] {\n  font-size: 2rem;\n  font-weight: 800;\n  color: #dc2626;\n  font-family: monospace, monospace;\n  letter-spacing: 0.1em;\n}\n\n.dialog-actions[_ngcontent-%COMP%] {\n  display: flex;\n  gap: 0.75rem;\n  width: 100%;\n}\n\n.cancel-btn[_ngcontent-%COMP%] {\n  flex: 1;\n  border-radius: 0.625rem;\n  padding: 0.625rem 1rem;\n  font-weight: 600;\n  border-color: var(--theme-3-border, #e2e8f0);\n  color: var(--theme-3-text-2, #475569);\n  transition: all 0.2s ease;\n}\n\n.cancel-btn[_ngcontent-%COMP%]:hover {\n  background: var(--bg-2, #f8fafc);\n  border-color: var(--theme-3-text-3, #94a3b8);\n}\n\n.confirm-btn[_ngcontent-%COMP%] {\n  flex: 1;\n  background: var(--button-1) !important;\n  color: var(--button-text-1) !important;\n  border-radius: 0.625rem;\n  padding: 0.625rem 1rem;\n  font-weight: 600;\n  border: none;\n  transition: all 0.2s ease;\n  box-shadow: 0 2px 8px rgba(99, 102, 241, 0.25);\n}\n\n.confirm-btn[_ngcontent-%COMP%]:hover {\n  box-shadow: 0 4px 16px rgba(99, 102, 241, 0.35);\n  transform: translateY(-1px);\n}\n\n@media (max-width: 480px) {\n  .dialog-actions[_ngcontent-%COMP%] {\n    flex-direction: column-reverse;\n    gap: 0.625rem;\n  }\n  .cancel-btn[_ngcontent-%COMP%], .confirm-btn[_ngcontent-%COMP%] {\n    width: 100%;\n    min-height: 44px;\n  }\n}\n/*# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIndlYnBhY2s6Ly8uL3NyYy9hcHAvc2hhcmVkL2NvbXBvbmVudHMvY29uZmlybS1kaWFsb2cvY29uZmlybS1kaWFsb2cuY29tcG9uZW50LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUNVO0VBQ0ssY0FBQTtBQUFmOztBQUVVO0VBQ0ssYUFBQTtFQUNBLHNCQUFBO0VBQ0EsbUJBQUE7RUFDQSxrQkFBQTtFQUNBLGdDQUFBO0VBQ0EsZ0NBQUE7RUFDQSxzQkFBQTtFQUNBLDhDQUFBO0VBQ0EsZ0RBQUE7RUFDQSxXQUFBO0VBQ0Esc0JBQUE7QUFDZjs7QUFDVTtFQUNLLGFBQUE7RUFDQSxjQUFBO0VBQ0Esa0JBQUE7RUFDQSw2RkFBQTtFQUNBLGFBQUE7RUFDQSxtQkFBQTtFQUNBLHVCQUFBO0VBQ0EsbUJBQUE7QUFFZjs7QUFBVTtFQUNLLGNBQUE7RUFDQSxlQUFBO0VBQ0EsK0JBQUE7QUFHZjs7QUFEVTtFQUNLLHlHQUFBO0FBSWY7O0FBRlU7RUFDSyx5QkFBQTtBQUtmOztBQUhVO0VBQ0ssa0JBQUE7RUFDQSxnQkFBQTtFQUNBLHFDQUFBO0VBQ0EsdUJBQUE7RUFDQSxvQkFBQTtBQU1mOztBQUpVO0VBQ0sscUNBQUE7RUFDQSxnQkFBQTtFQUNBLHFCQUFBO0VBQ0Esa0JBQUE7RUFDQSxvQkFBQTtBQU9mOztBQUxVO0VBQ0ssYUFBQTtFQUNBLG1CQUFBO0VBQ0EsdUJBQUE7RUFDQSwyQkFBQTtFQUNBLHNCQUFBO0VBQ0EsbUJBQUE7RUFDQSw0QkFBQTtFQUNBLHNCQUFBO0FBUWY7O0FBTlU7RUFDSyxlQUFBO0VBQ0EsZ0JBQUE7RUFDQSxjQUFBO0VBQ0EsaUNBQUE7RUFDQSxxQkFBQTtBQVNmOztBQVBVO0VBQ0ssYUFBQTtFQUNBLFlBQUE7RUFDQSxXQUFBO0FBVWY7O0FBUlU7RUFDSyxPQUFBO0VBQ0EsdUJBQUE7RUFDQSxzQkFBQTtFQUNBLGdCQUFBO0VBQ0EsNENBQUE7RUFDQSxxQ0FBQTtFQUNBLHlCQUFBO0FBV2Y7O0FBVFU7RUFDSyxnQ0FBQTtFQUNBLDRDQUFBO0FBWWY7O0FBVlU7RUFDSyxPQUFBO0VBQ0Esc0NBQUE7RUFDQSxzQ0FBQTtFQUNBLHVCQUFBO0VBQ0Esc0JBQUE7RUFDQSxnQkFBQTtFQUNBLFlBQUE7RUFDQSx5QkFBQTtFQUNBLDhDQUFBO0FBYWY7O0FBWFU7RUFDSywrQ0FBQTtFQUNBLDJCQUFBO0FBY2Y7O0FBWlU7RUFDSztJQUNLLDhCQUFBO0lBQ0EsYUFBQTtFQWVsQjtFQWJhO0lBQ0ssV0FBQTtJQUNBLGdCQUFBO0VBZWxCO0FBQ0YiLCJzb3VyY2VzQ29udGVudCI6WyJcbiAgICAgICAgICA6aG9zdCB7XG4gICAgICAgICAgICAgICBkaXNwbGF5OiBibG9jaztcbiAgICAgICAgICB9XG4gICAgICAgICAgLmRpYWxvZy1jb250YWluZXIge1xuICAgICAgICAgICAgICAgZGlzcGxheTogZmxleDtcbiAgICAgICAgICAgICAgIGZsZXgtZGlyZWN0aW9uOiBjb2x1bW47XG4gICAgICAgICAgICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xuICAgICAgICAgICAgICAgdGV4dC1hbGlnbjogY2VudGVyO1xuICAgICAgICAgICAgICAgcGFkZGluZzogMS43NXJlbSAxLjI1cmVtIDEuMjVyZW07XG4gICAgICAgICAgICAgICBiYWNrZ3JvdW5kOiB2YXIoLS1iZy0xLCAjZmZmZmZmKTtcbiAgICAgICAgICAgICAgIGJvcmRlci1yYWRpdXM6IDEuMjVyZW07XG4gICAgICAgICAgICAgICBib3gtc2hhZG93OiAwIDIwcHggNTBweCByZ2JhKDE1LCAyMywgNDIsIDAuMjUpO1xuICAgICAgICAgICAgICAgYm9yZGVyOiAxcHggc29saWQgdmFyKC0tdGhlbWUtMy1ib3JkZXIsICNlMmU4ZjApO1xuICAgICAgICAgICAgICAgd2lkdGg6IDEwMCU7XG4gICAgICAgICAgICAgICBib3gtc2l6aW5nOiBib3JkZXItYm94O1xuICAgICAgICAgIH1cbiAgICAgICAgICAuZGlhbG9nLWljb24ge1xuICAgICAgICAgICAgICAgd2lkdGg6IDMuNXJlbTtcbiAgICAgICAgICAgICAgIGhlaWdodDogMy41cmVtO1xuICAgICAgICAgICAgICAgYm9yZGVyLXJhZGl1czogNTAlO1xuICAgICAgICAgICAgICAgYmFja2dyb3VuZDogbGluZWFyLWdyYWRpZW50KDEzNWRlZywgcmdiYSg5OSwxMDIsMjQxLDAuMSkgMCUsIHJnYmEoMTM5LDkyLDI0NiwwLjEpIDEwMCUpO1xuICAgICAgICAgICAgICAgZGlzcGxheTogZmxleDtcbiAgICAgICAgICAgICAgIGFsaWduLWl0ZW1zOiBjZW50ZXI7XG4gICAgICAgICAgICAgICBqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcbiAgICAgICAgICAgICAgIG1hcmdpbi1ib3R0b206IDFyZW07XG4gICAgICAgICAgfVxuICAgICAgICAgIC5kaWFsb2ctaWNvbiBzdmcge1xuICAgICAgICAgICAgICAgd2lkdGg6IDEuNzVyZW07XG4gICAgICAgICAgICAgICBoZWlnaHQ6IDEuNzVyZW07XG4gICAgICAgICAgICAgICBjb2xvcjogdmFyKC0tYnV0dG9uLTEsICM2MzY2ZjEpO1xuICAgICAgICAgIH1cbiAgICAgICAgICAud2FybmluZy1pY29uIHtcbiAgICAgICAgICAgICAgIGJhY2tncm91bmQ6IGxpbmVhci1ncmFkaWVudCgxMzVkZWcsIHJnYmEoMjM5LDY4LDY4LDAuMTIpIDAlLCByZ2JhKDI0NSwxNTgsMTEsMC4xMikgMTAwJSkgIWltcG9ydGFudDtcbiAgICAgICAgICB9XG4gICAgICAgICAgLndhcm5pbmctaWNvbiBzdmcge1xuICAgICAgICAgICAgICAgY29sb3I6ICNkYzI2MjYgIWltcG9ydGFudDtcbiAgICAgICAgICB9XG4gICAgICAgICAgLmRpYWxvZy10aXRsZSB7XG4gICAgICAgICAgICAgICBmb250LXNpemU6IDEuMjVyZW07XG4gICAgICAgICAgICAgICBmb250LXdlaWdodDogNzAwO1xuICAgICAgICAgICAgICAgY29sb3I6IHZhcigtLXRoZW1lLTMtdGV4dC0xLCAjMWUyOTNiKTtcbiAgICAgICAgICAgICAgIGxldHRlci1zcGFjaW5nOiAtMC4wMWVtO1xuICAgICAgICAgICAgICAgbWFyZ2luOiAwIDAgMC41cmVtIDA7XG4gICAgICAgICAgfVxuICAgICAgICAgIC5kaWFsb2ctbWVzc2FnZSB7XG4gICAgICAgICAgICAgICBjb2xvcjogdmFyKC0tdGhlbWUtMy10ZXh0LTMsICM2NDc0OGIpO1xuICAgICAgICAgICAgICAgbGluZS1oZWlnaHQ6IDEuNTtcbiAgICAgICAgICAgICAgIHdoaXRlLXNwYWNlOiBwcmUtbGluZTtcbiAgICAgICAgICAgICAgIG1hcmdpbjogMCAwIDFyZW0gMDtcbiAgICAgICAgICAgICAgIGZvbnQtc2l6ZTogMC45Mzc1cmVtO1xuICAgICAgICAgIH1cbiAgICAgICAgICAuY291bnRkb3duLWJhZGdlIHtcbiAgICAgICAgICAgICAgIGRpc3BsYXk6IGZsZXg7XG4gICAgICAgICAgICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xuICAgICAgICAgICAgICAganVzdGlmeS1jb250ZW50OiBjZW50ZXI7XG4gICAgICAgICAgICAgICBtYXJnaW46IDAuMjVyZW0gMCAxLjI1cmVtIDA7XG4gICAgICAgICAgICAgICBwYWRkaW5nOiAwLjVyZW0gMS41cmVtO1xuICAgICAgICAgICAgICAgYmFja2dyb3VuZDogI2ZlZjJmMjtcbiAgICAgICAgICAgICAgIGJvcmRlcjogMS41cHggZGFzaGVkICNmY2E1YTU7XG4gICAgICAgICAgICAgICBib3JkZXItcmFkaXVzOiAwLjc1cmVtO1xuICAgICAgICAgIH1cbiAgICAgICAgICAuY291bnRkb3duLXRpbWUge1xuICAgICAgICAgICAgICAgZm9udC1zaXplOiAycmVtO1xuICAgICAgICAgICAgICAgZm9udC13ZWlnaHQ6IDgwMDtcbiAgICAgICAgICAgICAgIGNvbG9yOiAjZGMyNjI2O1xuICAgICAgICAgICAgICAgZm9udC1mYW1pbHk6IG1vbm9zcGFjZSwgbW9ub3NwYWNlO1xuICAgICAgICAgICAgICAgbGV0dGVyLXNwYWNpbmc6IDAuMWVtO1xuICAgICAgICAgIH1cbiAgICAgICAgICAuZGlhbG9nLWFjdGlvbnMge1xuICAgICAgICAgICAgICAgZGlzcGxheTogZmxleDtcbiAgICAgICAgICAgICAgIGdhcDogMC43NXJlbTtcbiAgICAgICAgICAgICAgIHdpZHRoOiAxMDAlO1xuICAgICAgICAgIH1cbiAgICAgICAgICAuY2FuY2VsLWJ0biB7XG4gICAgICAgICAgICAgICBmbGV4OiAxO1xuICAgICAgICAgICAgICAgYm9yZGVyLXJhZGl1czogMC42MjVyZW07XG4gICAgICAgICAgICAgICBwYWRkaW5nOiAwLjYyNXJlbSAxcmVtO1xuICAgICAgICAgICAgICAgZm9udC13ZWlnaHQ6IDYwMDtcbiAgICAgICAgICAgICAgIGJvcmRlci1jb2xvcjogdmFyKC0tdGhlbWUtMy1ib3JkZXIsICNlMmU4ZjApO1xuICAgICAgICAgICAgICAgY29sb3I6IHZhcigtLXRoZW1lLTMtdGV4dC0yLCAjNDc1NTY5KTtcbiAgICAgICAgICAgICAgIHRyYW5zaXRpb246IGFsbCAwLjJzIGVhc2U7XG4gICAgICAgICAgfVxuICAgICAgICAgIC5jYW5jZWwtYnRuOmhvdmVyIHtcbiAgICAgICAgICAgICAgIGJhY2tncm91bmQ6IHZhcigtLWJnLTIsICNmOGZhZmMpO1xuICAgICAgICAgICAgICAgYm9yZGVyLWNvbG9yOiB2YXIoLS10aGVtZS0zLXRleHQtMywgIzk0YTNiOCk7XG4gICAgICAgICAgfVxuICAgICAgICAgIC5jb25maXJtLWJ0biB7XG4gICAgICAgICAgICAgICBmbGV4OiAxO1xuICAgICAgICAgICAgICAgYmFja2dyb3VuZDogdmFyKC0tYnV0dG9uLTEpICFpbXBvcnRhbnQ7XG4gICAgICAgICAgICAgICBjb2xvcjogdmFyKC0tYnV0dG9uLXRleHQtMSkgIWltcG9ydGFudDtcbiAgICAgICAgICAgICAgIGJvcmRlci1yYWRpdXM6IDAuNjI1cmVtO1xuICAgICAgICAgICAgICAgcGFkZGluZzogMC42MjVyZW0gMXJlbTtcbiAgICAgICAgICAgICAgIGZvbnQtd2VpZ2h0OiA2MDA7XG4gICAgICAgICAgICAgICBib3JkZXI6IG5vbmU7XG4gICAgICAgICAgICAgICB0cmFuc2l0aW9uOiBhbGwgMC4ycyBlYXNlO1xuICAgICAgICAgICAgICAgYm94LXNoYWRvdzogMCAycHggOHB4IHJnYmEoOTksMTAyLDI0MSwwLjI1KTtcbiAgICAgICAgICB9XG4gICAgICAgICAgLmNvbmZpcm0tYnRuOmhvdmVyIHtcbiAgICAgICAgICAgICAgIGJveC1zaGFkb3c6IDAgNHB4IDE2cHggcmdiYSg5OSwxMDIsMjQxLDAuMzUpO1xuICAgICAgICAgICAgICAgdHJhbnNmb3JtOiB0cmFuc2xhdGVZKC0xcHgpO1xuICAgICAgICAgIH1cbiAgICAgICAgICBAbWVkaWEgKG1heC13aWR0aDogNDgwcHgpIHtcbiAgICAgICAgICAgICAgIC5kaWFsb2ctYWN0aW9ucyB7XG4gICAgICAgICAgICAgICAgICAgIGZsZXgtZGlyZWN0aW9uOiBjb2x1bW4tcmV2ZXJzZTtcbiAgICAgICAgICAgICAgICAgICAgZ2FwOiAwLjYyNXJlbTtcbiAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgIC5jYW5jZWwtYnRuLCAuY29uZmlybS1idG4ge1xuICAgICAgICAgICAgICAgICAgICB3aWR0aDogMTAwJTtcbiAgICAgICAgICAgICAgICAgICAgbWluLWhlaWdodDogNDRweDtcbiAgICAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICJdLCJzb3VyY2VSb290IjoiIn0= */"]
    });
  }
}

/***/ }),

/***/ 7235:
/*!**************************************************************************************************!*\
  !*** ./src/app/shared/components/date-range-picker-dialog/date-range-picker-dialog.component.ts ***!
  \**************************************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   DateRangePickerDialogComponent: () => (/* binding */ DateRangePickerDialogComponent)
/* harmony export */ });
/* harmony import */ var _angular_material_dialog__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @angular/material/dialog */ 2587);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @angular/core */ 7580);
/* harmony import */ var _angular_common__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @angular/common */ 316);
/* harmony import */ var _angular_material_icon__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @angular/material/icon */ 3840);





function DateRangePickerDialogComponent_span_33_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](0, "span", 21);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
  }
  if (rf & 2) {
    const day_r4 = ctx.$implicit;
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtextInterpolate"](day_r4);
  }
}
function DateRangePickerDialogComponent_button_35_Template(rf, ctx) {
  if (rf & 1) {
    const _r7 = _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](0, "button", 22);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵlistener"]("click", function DateRangePickerDialogComponent_button_35_Template_button_click_0_listener() {
      const restoredCtx = _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵrestoreView"](_r7);
      const cell_r5 = restoredCtx.$implicit;
      const ctx_r6 = _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵresetView"](ctx_r6.onDayClick(cell_r5.date));
    })("mouseenter", function DateRangePickerDialogComponent_button_35_Template_button_mouseenter_0_listener() {
      const restoredCtx = _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵrestoreView"](_r7);
      const cell_r5 = restoredCtx.$implicit;
      const ctx_r8 = _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵresetView"](ctx_r8.onDayHover(cell_r5.date));
    })("mouseleave", function DateRangePickerDialogComponent_button_35_Template_button_mouseleave_0_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵrestoreView"](_r7);
      const ctx_r9 = _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵresetView"](ctx_r9.onDayHover(null));
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](1, "span", 23);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]()();
  }
  if (rf & 2) {
    const cell_r5 = ctx.$implicit;
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵclassProp"]("other-month", !cell_r5.isCurrentMonth)("range-start", cell_r5.isStart)("range-end", cell_r5.isEnd)("has-end", cell_r5.hasEnd)("in-range", cell_r5.isInRange)("range-preview", cell_r5.isPreview);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtextInterpolate"](cell_r5.dayNumber);
  }
}
function DateRangePickerDialogComponent_span_42_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](0, "span", 24);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](1, "Range : ");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](2, "strong");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](3);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]()();
  }
  if (rf & 2) {
    const ctx_r2 = _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵnextContext"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](3);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtextInterpolate1"]("", ctx_r2.rangeDaysCount, " days");
  }
}
function DateRangePickerDialogComponent_button_44_Template(rf, ctx) {
  if (rf & 1) {
    const _r11 = _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](0, "button", 25);
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵlistener"]("click", function DateRangePickerDialogComponent_button_44_Template_button_click_0_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵrestoreView"](_r11);
      const ctx_r10 = _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵresetView"](ctx_r10.onClear());
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](1, "Clear");
    _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
  }
}
class DateRangePickerDialogComponent {
  constructor(dialogRef, data) {
    this.dialogRef = dialogRef;
    this.data = data;
    this.activePreset = null;
    this.selectedStart = null;
    this.selectedEnd = null;
    this.hoverDate = null;
    this.startDateInput = '';
    this.endDateInput = '';
    this.currentMonth = new Date();
    this.weekDays = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
    this.calendarGrid = [];
  }
  ngOnInit() {
    if (this.dialogRef && typeof this.dialogRef.addPanelClass === 'function') {
      this.dialogRef.addPanelClass('date-range-dialog-panel');
    }
    if (this.data) {
      if (this.data.startDate) {
        this.selectedStart = this.parseDate(this.data.startDate);
      }
      if (this.data.endDate) {
        this.selectedEnd = this.parseDate(this.data.endDate);
      }
    }
    if (this.selectedStart) {
      this.currentMonth = new Date(this.selectedStart.getFullYear(), this.selectedStart.getMonth(), 1);
    } else {
      const now = new Date();
      this.currentMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    }
    this.syncInputStrings();
    this.updateGrid();
  }
  trackByDate(index, cell) {
    return cell.date.getTime();
  }
  syncInputStrings() {
    this.startDateInput = this.formatDateStr(this.selectedStart);
    this.endDateInput = this.formatDateStr(this.selectedEnd);
  }
  parseDate(val) {
    if (!val) return null;
    if (val instanceof Date) return isNaN(val.getTime()) ? null : new Date(val.getFullYear(), val.getMonth(), val.getDate());
    const d = new Date(val);
    return isNaN(d.getTime()) ? null : new Date(d.getFullYear(), d.getMonth(), d.getDate());
  }
  get currentMonthTitle() {
    return this.currentMonth.toLocaleString('en-US', {
      month: 'long',
      year: 'numeric'
    });
  }
  prevMonth() {
    this.currentMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() - 1, 1);
    this.updateGrid();
  }
  nextMonth() {
    this.currentMonth = new Date(this.currentMonth.getFullYear(), this.currentMonth.getMonth() + 1, 1);
    this.updateGrid();
  }
  selectPreset(preset) {
    this.activePreset = preset;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    switch (preset) {
      case 'today':
        this.selectedStart = today;
        this.selectedEnd = today;
        break;
      case 'yesterday':
        {
          const y = new Date(today);
          y.setDate(today.getDate() - 1);
          this.selectedStart = y;
          this.selectedEnd = y;
          break;
        }
      case 'this_week':
        {
          const dayOfWeek = today.getDay(); // 0 is Sun, 1 is Mon
          const diffToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
          const mon = new Date(today);
          mon.setDate(today.getDate() + diffToMon);
          const sun = new Date(mon);
          sun.setDate(mon.getDate() + 6);
          this.selectedStart = mon;
          this.selectedEnd = sun;
          break;
        }
      case 'last_week':
        {
          const dayOfWeek = today.getDay();
          const diffToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
          const thisMon = new Date(today);
          thisMon.setDate(today.getDate() + diffToMon);
          const lastMon = new Date(thisMon);
          lastMon.setDate(thisMon.getDate() - 7);
          const lastSun = new Date(lastMon);
          lastSun.setDate(lastMon.getDate() + 6);
          this.selectedStart = lastMon;
          this.selectedEnd = lastSun;
          break;
        }
      case 'this_month':
        {
          const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
          const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
          this.selectedStart = firstDay;
          this.selectedEnd = lastDay;
          break;
        }
      case 'last_month':
        {
          const firstDay = new Date(today.getFullYear(), today.getMonth() - 1, 1);
          const lastDay = new Date(today.getFullYear(), today.getMonth(), 0);
          this.selectedStart = firstDay;
          this.selectedEnd = lastDay;
          break;
        }
      case 'last_3_months':
        {
          const start = new Date(today);
          start.setMonth(today.getMonth() - 3);
          this.selectedStart = start;
          this.selectedEnd = today;
          break;
        }
      case 'last_6_months':
        {
          const start = new Date(today);
          start.setMonth(today.getMonth() - 6);
          this.selectedStart = start;
          this.selectedEnd = today;
          break;
        }
      case 'this_year':
        {
          const firstDay = new Date(today.getFullYear(), 0, 1);
          const lastDay = new Date(today.getFullYear(), 11, 31);
          this.selectedStart = firstDay;
          this.selectedEnd = lastDay;
          break;
        }
      case 'last_year':
        {
          const firstDay = new Date(today.getFullYear() - 1, 0, 1);
          const lastDay = new Date(today.getFullYear() - 1, 11, 31);
          this.selectedStart = firstDay;
          this.selectedEnd = lastDay;
          break;
        }
    }
    if (this.selectedStart) {
      this.currentMonth = new Date(this.selectedStart.getFullYear(), this.selectedStart.getMonth(), 1);
    }
    this.syncInputStrings();
    this.updateGrid();
  }
  onDayClick(date) {
    if (!date) return;
    this.activePreset = 'custom';
    const clickDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    if (!this.selectedStart) {
      // 1. No start date set -> set start date
      this.selectedStart = clickDate;
      this.selectedEnd = null;
    } else if (!this.selectedEnd) {
      // 2. Start date set, no end date set
      if (clickDate.getTime() < this.selectedStart.getTime()) {
        // Clicked date is before start date -> update start date
        this.selectedStart = clickDate;
        this.selectedEnd = null;
      } else {
        // Clicked date is on or after start date -> set end date
        this.selectedEnd = clickDate;
      }
    } else {
      // 3. Both start and end dates are currently set
      if (clickDate.getTime() >= this.selectedStart.getTime()) {
        // Clicked date is on or after start date -> update/select end date!
        this.selectedEnd = clickDate;
      } else {
        // Clicked date is before start date -> set new start date and clear end date
        this.selectedStart = clickDate;
        this.selectedEnd = null;
      }
    }
    if (clickDate.getMonth() !== this.currentMonth.getMonth() || clickDate.getFullYear() !== this.currentMonth.getFullYear()) {
      this.currentMonth = new Date(clickDate.getFullYear(), clickDate.getMonth(), 1);
    }
    this.syncInputStrings();
    this.updateGrid();
  }
  onDayHover(date) {
    if (date) {
      this.hoverDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    } else {
      this.hoverDate = null;
    }
    if (this.selectedStart && !this.selectedEnd) {
      const startTime = this.selectedStart.getTime();
      const hoverTime = this.hoverDate ? this.hoverDate.getTime() : null;
      for (const cell of this.calendarGrid) {
        const time = cell.date.getTime();
        if (startTime !== null && hoverTime !== null) {
          const min = Math.min(startTime, hoverTime);
          const max = Math.max(startTime, hoverTime);
          cell.isPreview = time >= min && time <= max;
        } else {
          cell.isPreview = false;
        }
      }
    }
  }
  onStartDateInput(val) {
    this.startDateInput = val;
    const parsed = this.parseInputDateStr(val);
    if (parsed) {
      this.selectedStart = parsed;
      this.activePreset = 'custom';
      this.currentMonth = new Date(parsed.getFullYear(), parsed.getMonth(), 1);
      this.updateGrid();
    }
  }
  onEndDateInput(val) {
    this.endDateInput = val;
    const parsed = this.parseInputDateStr(val);
    if (parsed) {
      this.selectedEnd = parsed;
      this.activePreset = 'custom';
      this.updateGrid();
    }
  }
  onStartDateBlur() {
    const parsed = this.parseInputDateStr(this.startDateInput);
    if (parsed) {
      this.selectedStart = parsed;
      this.startDateInput = this.formatDateStr(parsed);
    } else if (!this.startDateInput.trim()) {
      this.selectedStart = null;
      this.startDateInput = '';
    } else {
      this.startDateInput = this.formatDateStr(this.selectedStart);
    }
    this.updateGrid();
  }
  onEndDateBlur() {
    const parsed = this.parseInputDateStr(this.endDateInput);
    if (parsed) {
      this.selectedEnd = parsed;
      this.endDateInput = this.formatDateStr(parsed);
    } else if (!this.endDateInput.trim()) {
      this.selectedEnd = null;
      this.endDateInput = '';
    } else {
      this.endDateInput = this.formatDateStr(this.selectedEnd);
    }
    this.updateGrid();
  }
  parseInputDateStr(val) {
    if (!val) return null;
    const clean = val.trim();
    // DD/MM/YYYY or DD-MM-YYYY or DD.MM.YYYY
    const ddmmyyyy = clean.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})$/);
    if (ddmmyyyy) {
      const d = parseInt(ddmmyyyy[1], 10);
      const m = parseInt(ddmmyyyy[2], 10) - 1;
      const y = parseInt(ddmmyyyy[3], 10);
      const dateObj = new Date(y, m, d);
      if (dateObj.getFullYear() === y && dateObj.getMonth() === m && dateObj.getDate() === d) {
        return dateObj;
      }
    }
    // YYYY-MM-DD
    const yyyymmdd = clean.match(/^(\d{4})[\/\-\.](\d{1,2})[\/\-\.](\d{1,2})$/);
    if (yyyymmdd) {
      const y = parseInt(yyyymmdd[1], 10);
      const m = parseInt(yyyymmdd[2], 10) - 1;
      const d = parseInt(yyyymmdd[3], 10);
      const dateObj = new Date(y, m, d);
      if (dateObj.getFullYear() === y && dateObj.getMonth() === m && dateObj.getDate() === d) {
        return dateObj;
      }
    }
    return null;
  }
  updateGrid() {
    const grid = [];
    const year = this.currentMonth.getFullYear();
    const month = this.currentMonth.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    const lastOfMonth = new Date(year, month + 1, 0);
    // Monday-based indexing (0 = Mon, ..., 6 = Sun)
    let firstDayIndex = firstOfMonth.getDay() - 1;
    if (firstDayIndex === -1) firstDayIndex = 6;
    // Previous month padding
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const pDate = new Date(year, month - 1, prevMonthLastDay - i);
      grid.push(this.createCell(pDate, false));
    }
    // Current month days
    for (let i = 1; i <= lastOfMonth.getDate(); i++) {
      const cDate = new Date(year, month, i);
      grid.push(this.createCell(cDate, true));
    }
    // Next month padding to complete 42 cells (6 rows)
    const remaining = 42 - grid.length;
    for (let i = 1; i <= remaining; i++) {
      const nDate = new Date(year, month + 1, i);
      grid.push(this.createCell(nDate, false));
    }
    this.calendarGrid = grid;
  }
  createCell(date, isCurrentMonth) {
    const time = date.getTime();
    const startTime = this.selectedStart ? this.selectedStart.getTime() : null;
    const endTime = this.selectedEnd ? this.selectedEnd.getTime() : null;
    const hoverTime = this.hoverDate ? this.hoverDate.getTime() : null;
    const isStart = startTime !== null && time === startTime;
    const isEnd = endTime !== null && time === endTime;
    let isInRange = false;
    if (startTime !== null && endTime !== null) {
      isInRange = time >= startTime && time <= endTime;
    }
    let isPreview = false;
    if (startTime !== null && endTime === null && hoverTime !== null) {
      const min = Math.min(startTime, hoverTime);
      const max = Math.max(startTime, hoverTime);
      isPreview = time >= min && time <= max;
    }
    return {
      date,
      dayNumber: date.getDate(),
      isCurrentMonth,
      isStart,
      isEnd,
      hasEnd: endTime !== null,
      isInRange,
      isPreview
    };
  }
  get formattedStartDate() {
    return this.formatDateStr(this.selectedStart);
  }
  get formattedEndDate() {
    return this.formatDateStr(this.selectedEnd);
  }
  get rangeDaysCount() {
    if (!this.selectedStart || !this.selectedEnd) return 0;
    const diff = Math.abs(this.selectedEnd.getTime() - this.selectedStart.getTime());
    return Math.ceil(diff / (1000 * 3600 * 24)) + 1;
  }
  formatDateStr(date) {
    if (!date) return '';
    const dd = String(date.getDate()).padStart(2, '0');
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const yyyy = date.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }
  onCancel() {
    this.dialogRef.close();
  }
  onClear() {
    this.selectedStart = null;
    this.selectedEnd = null;
    this.activePreset = null;
    this.startDateInput = '';
    this.endDateInput = '';
    this.updateGrid();
    this.dialogRef.close({
      startDate: null,
      endDate: null
    });
  }
  onApply() {
    this.dialogRef.close({
      startDate: this.selectedStart,
      endDate: this.selectedEnd
    });
  }
  static {
    this.ɵfac = function DateRangePickerDialogComponent_Factory(t) {
      return new (t || DateRangePickerDialogComponent)(_angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵdirectiveInject"](_angular_material_dialog__WEBPACK_IMPORTED_MODULE_1__.MatDialogRef), _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵdirectiveInject"](_angular_material_dialog__WEBPACK_IMPORTED_MODULE_1__.MAT_DIALOG_DATA));
    };
  }
  static {
    this.ɵcmp = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵdefineComponent"]({
      type: DateRangePickerDialogComponent,
      selectors: [["app-date-range-picker-dialog"]],
      decls: 49,
      vars: 28,
      consts: [[1, "date-range-modal-container", 3, "click"], [1, "presets-sidebar"], ["type", "button", 1, "preset-item", 3, "click"], [1, "calendar-main-panel"], [1, "month-nav-header"], ["type", "button", "aria-label", "Previous Month", 1, "nav-arrow-btn", 3, "click"], [1, "month-title-text"], ["type", "button", "aria-label", "Next Month", 1, "nav-arrow-btn", 3, "click"], [1, "weekdays-row"], ["class", "weekday-cell", 4, "ngFor", "ngForOf"], [1, "days-grid-container"], ["type", "button", "class", "day-grid-cell", 3, "other-month", "range-start", "range-end", "has-end", "in-range", "range-preview", "click", "mouseenter", "mouseleave", 4, "ngFor", "ngForOf", "ngForTrackBy"], [1, "picker-footer-bar"], [1, "footer-inputs-group"], ["type", "text", "placeholder", "DD/MM/YYYY", 1, "date-input-pill", 3, "value", "input", "blur"], [1, "range-dash"], ["class", "range-days-label", 4, "ngIf"], [1, "footer-action-buttons"], ["type", "button", "class", "btn-picker-clear", 3, "click", 4, "ngIf"], ["type", "button", 1, "btn-picker-cancel", 3, "click"], ["type", "button", 1, "btn-picker-apply", 3, "click"], [1, "weekday-cell"], ["type", "button", 1, "day-grid-cell", 3, "click", "mouseenter", "mouseleave"], [1, "day-number-label"], [1, "range-days-label"], ["type", "button", 1, "btn-picker-clear", 3, "click"]],
      template: function DateRangePickerDialogComponent_Template(rf, ctx) {
        if (rf & 1) {
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](0, "div", 0);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵlistener"]("click", function DateRangePickerDialogComponent_Template_div_click_0_listener($event) {
            return $event.stopPropagation();
          });
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](1, "div", 1)(2, "button", 2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵlistener"]("click", function DateRangePickerDialogComponent_Template_button_click_2_listener() {
            return ctx.selectPreset("today");
          });
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](3, "Today");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](4, "button", 2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵlistener"]("click", function DateRangePickerDialogComponent_Template_button_click_4_listener() {
            return ctx.selectPreset("yesterday");
          });
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](5, "Yesterday");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](6, "button", 2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵlistener"]("click", function DateRangePickerDialogComponent_Template_button_click_6_listener() {
            return ctx.selectPreset("this_week");
          });
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](7, "This week");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](8, "button", 2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵlistener"]("click", function DateRangePickerDialogComponent_Template_button_click_8_listener() {
            return ctx.selectPreset("last_week");
          });
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](9, "Last week");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](10, "button", 2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵlistener"]("click", function DateRangePickerDialogComponent_Template_button_click_10_listener() {
            return ctx.selectPreset("this_month");
          });
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](11, "This month");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](12, "button", 2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵlistener"]("click", function DateRangePickerDialogComponent_Template_button_click_12_listener() {
            return ctx.selectPreset("last_month");
          });
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](13, "Last month");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](14, "button", 2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵlistener"]("click", function DateRangePickerDialogComponent_Template_button_click_14_listener() {
            return ctx.selectPreset("last_3_months");
          });
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](15, "Last 3 months");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](16, "button", 2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵlistener"]("click", function DateRangePickerDialogComponent_Template_button_click_16_listener() {
            return ctx.selectPreset("last_6_months");
          });
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](17, "Last 6 months");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](18, "button", 2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵlistener"]("click", function DateRangePickerDialogComponent_Template_button_click_18_listener() {
            return ctx.selectPreset("this_year");
          });
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](19, "This year");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](20, "button", 2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵlistener"]("click", function DateRangePickerDialogComponent_Template_button_click_20_listener() {
            return ctx.selectPreset("last_year");
          });
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](21, "Last year");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]()();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](22, "div", 3)(23, "div", 4)(24, "button", 5);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵlistener"]("click", function DateRangePickerDialogComponent_Template_button_click_24_listener() {
            return ctx.prevMonth();
          });
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](25, "mat-icon");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](26, "chevron_left");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]()();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](27, "span", 6);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](28);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](29, "button", 7);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵlistener"]("click", function DateRangePickerDialogComponent_Template_button_click_29_listener() {
            return ctx.nextMonth();
          });
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](30, "mat-icon");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](31, "chevron_right");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]()()();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](32, "div", 8);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtemplate"](33, DateRangePickerDialogComponent_span_33_Template, 2, 1, "span", 9);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](34, "div", 10);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtemplate"](35, DateRangePickerDialogComponent_button_35_Template, 3, 13, "button", 11);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](36, "div", 12)(37, "div", 13)(38, "input", 14);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵlistener"]("input", function DateRangePickerDialogComponent_Template_input_input_38_listener($event) {
            return ctx.onStartDateInput($event.target.value);
          })("blur", function DateRangePickerDialogComponent_Template_input_blur_38_listener() {
            return ctx.onStartDateBlur();
          });
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](39, "span", 15);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](40, "-");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](41, "input", 14);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵlistener"]("input", function DateRangePickerDialogComponent_Template_input_input_41_listener($event) {
            return ctx.onEndDateInput($event.target.value);
          })("blur", function DateRangePickerDialogComponent_Template_input_blur_41_listener() {
            return ctx.onEndDateBlur();
          });
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtemplate"](42, DateRangePickerDialogComponent_span_42_Template, 4, 1, "span", 16);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](43, "div", 17);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtemplate"](44, DateRangePickerDialogComponent_button_44_Template, 2, 0, "button", 18);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](45, "button", 19);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵlistener"]("click", function DateRangePickerDialogComponent_Template_button_click_45_listener() {
            return ctx.onCancel();
          });
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](46, "Cancel");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](47, "button", 20);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵlistener"]("click", function DateRangePickerDialogComponent_Template_button_click_47_listener() {
            return ctx.onApply();
          });
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtext"](48, "Apply");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]()()()()();
        }
        if (rf & 2) {
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵclassProp"]("active", ctx.activePreset === "today");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵclassProp"]("active", ctx.activePreset === "yesterday");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵclassProp"]("active", ctx.activePreset === "this_week");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵclassProp"]("active", ctx.activePreset === "last_week");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵclassProp"]("active", ctx.activePreset === "this_month");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵclassProp"]("active", ctx.activePreset === "last_month");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵclassProp"]("active", ctx.activePreset === "last_3_months");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵclassProp"]("active", ctx.activePreset === "last_6_months");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵclassProp"]("active", ctx.activePreset === "this_year");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵclassProp"]("active", ctx.activePreset === "last_year");
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](8);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵtextInterpolate"](ctx.currentMonthTitle);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](5);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵproperty"]("ngForOf", ctx.weekDays);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵproperty"]("ngForOf", ctx.calendarGrid)("ngForTrackBy", ctx.trackByDate);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](3);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵproperty"]("value", ctx.startDateInput);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](3);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵproperty"]("value", ctx.endDateInput);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵproperty"]("ngIf", ctx.rangeDaysCount > 0);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵadvance"](2);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵproperty"]("ngIf", ctx.selectedStart || ctx.selectedEnd);
        }
      },
      dependencies: [_angular_common__WEBPACK_IMPORTED_MODULE_2__.NgForOf, _angular_common__WEBPACK_IMPORTED_MODULE_2__.NgIf, _angular_material_icon__WEBPACK_IMPORTED_MODULE_3__.MatIcon],
      styles: ["@charset \"UTF-8\";\n[_nghost-%COMP%] {\n  display: block;\n  width: 100%;\n  max-width: 100%;\n}\n\n.date-range-modal-container[_ngcontent-%COMP%] {\n  display: flex;\n  background: #ffffff;\n  border-radius: 12px;\n  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.12);\n  overflow: hidden;\n  font-family: Roboto, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif;\n  color: #334155;\n  -webkit-user-select: none;\n          user-select: none;\n  max-width: 100%;\n  box-sizing: border-box;\n}\n\n\n\n.presets-sidebar[_ngcontent-%COMP%] {\n  width: 140px;\n  padding: 16px 8px;\n  border-right: 1px solid #e2e8f0;\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  background: #fafafa;\n  flex-shrink: 0;\n  min-width: 0;\n  box-sizing: border-box;\n}\n\nbutton.preset-item[_ngcontent-%COMP%] {\n  border: none;\n  background: transparent;\n  outline: none;\n  text-align: left;\n  font-family: inherit;\n  width: 100%;\n  font-size: 13px;\n  font-weight: 500;\n  color: #475569;\n  padding: 8px 12px;\n  border-radius: 6px;\n  cursor: pointer;\n  transition: all 0.15s ease-in-out;\n  white-space: nowrap;\n}\nbutton.preset-item[_ngcontent-%COMP%]:hover {\n  background: #f1f5f9;\n  color: #1e293b;\n}\nbutton.preset-item.active[_ngcontent-%COMP%] {\n  background: #e0f2fe;\n  color: #0284c7;\n  font-weight: 600;\n}\n\n\n\n.calendar-main-panel[_ngcontent-%COMP%] {\n  padding: 16px 20px;\n  display: flex;\n  flex-direction: column;\n  min-width: 320px;\n  flex: 1;\n  box-sizing: border-box;\n}\n\n\n\n.month-nav-header[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  gap: 16px;\n  margin-bottom: 12px;\n}\n\n.month-title-text[_ngcontent-%COMP%] {\n  font-size: 15px;\n  font-weight: 700;\n  color: #1e293b;\n  min-width: 120px;\n  text-align: center;\n}\n\n.nav-arrow-btn[_ngcontent-%COMP%] {\n  background: transparent;\n  border: none;\n  color: #0284c7;\n  cursor: pointer;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 4px;\n  border-radius: 50%;\n  transition: background 0.15s ease;\n}\n.nav-arrow-btn[_ngcontent-%COMP%]:hover {\n  background: #e0f2fe;\n}\n.nav-arrow-btn[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%] {\n  font-size: 22px;\n  width: 22px;\n  height: 22px;\n}\n\n\n\n.weekdays-row[_ngcontent-%COMP%] {\n  display: grid;\n  grid-template-columns: repeat(7, 1fr);\n  text-align: center;\n  margin-bottom: 8px;\n}\n\n.weekday-cell[_ngcontent-%COMP%] {\n  font-size: 12px;\n  font-weight: 600;\n  color: #94a3b8;\n  padding: 4px 0;\n}\n\n\n\n.days-grid-container[_ngcontent-%COMP%] {\n  display: grid;\n  grid-template-columns: repeat(7, 1fr);\n  gap: 2px 0;\n}\n\nbutton.day-grid-cell[_ngcontent-%COMP%] {\n  background: transparent;\n  border: none;\n  padding: 0;\n  margin: 0;\n  outline: none;\n  font-family: inherit;\n  width: 100%;\n  height: 34px;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  cursor: pointer;\n  position: relative;\n  font-size: 13px;\n  font-weight: 500;\n  color: #334155;\n  box-sizing: border-box;\n  \n\n}\nbutton.day-grid-cell.other-month[_ngcontent-%COMP%] {\n  color: #cbd5e1;\n}\nbutton.day-grid-cell[_ngcontent-%COMP%]:hover:not(.range-start):not(.range-end)   .day-number-label[_ngcontent-%COMP%] {\n  background: #f1f5f9;\n  border-radius: 50%;\n}\nbutton.day-grid-cell[_ngcontent-%COMP%]   .day-number-label[_ngcontent-%COMP%] {\n  width: 30px;\n  height: 30px;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  border-radius: 50%;\n  z-index: 2;\n  pointer-events: none;\n  transition: background 0.15s ease, color 0.15s ease;\n}\nbutton.day-grid-cell.in-range[_ngcontent-%COMP%], button.day-grid-cell.range-preview[_ngcontent-%COMP%] {\n  background: #e0f2fe;\n  color: #0369a1;\n}\nbutton.day-grid-cell.in-range[_ngcontent-%COMP%]   .day-number-label[_ngcontent-%COMP%], button.day-grid-cell.range-preview[_ngcontent-%COMP%]   .day-number-label[_ngcontent-%COMP%] {\n  border-radius: 0;\n}\nbutton.day-grid-cell.range-start[_ngcontent-%COMP%]   .day-number-label[_ngcontent-%COMP%] {\n  background: #0284c7;\n  color: #ffffff;\n  font-weight: 700;\n  box-shadow: 0 2px 4px rgba(2, 132, 199, 0.4);\n}\nbutton.day-grid-cell.range-start.has-end[_ngcontent-%COMP%], button.day-grid-cell.range-start.range-preview[_ngcontent-%COMP%] {\n  background: linear-gradient(to right, transparent 50%, #e0f2fe 50%);\n}\nbutton.day-grid-cell.range-end[_ngcontent-%COMP%] {\n  background: linear-gradient(to left, transparent 50%, #e0f2fe 50%);\n}\nbutton.day-grid-cell.range-end[_ngcontent-%COMP%]   .day-number-label[_ngcontent-%COMP%] {\n  background: #0284c7;\n  color: #ffffff;\n  font-weight: 700;\n  box-shadow: 0 2px 4px rgba(2, 132, 199, 0.4);\n}\nbutton.day-grid-cell.range-start.range-end[_ngcontent-%COMP%] {\n  background: transparent !important;\n}\n\n\n\n.picker-footer-bar[_ngcontent-%COMP%] {\n  margin-top: 16px;\n  padding-top: 14px;\n  border-top: 1px solid #f1f5f9;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  flex-wrap: wrap;\n  min-width: 0;\n  box-sizing: border-box;\n}\n\n.footer-inputs-group[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  min-width: 0;\n}\n\n.date-input-pill[_ngcontent-%COMP%] {\n  padding: 6px 10px;\n  border: 1px solid #cbd5e1;\n  border-radius: 6px;\n  font-size: 12px;\n  font-weight: 500;\n  color: #334155;\n  background: #ffffff;\n  width: 96px;\n  text-align: center;\n  outline: none;\n  transition: border-color 0.15s ease, box-shadow 0.15s ease;\n  min-width: 0;\n  box-sizing: border-box;\n}\n.date-input-pill[_ngcontent-%COMP%]:focus {\n  border-color: #0284c7;\n  box-shadow: 0 0 0 3px rgba(2, 132, 199, 0.15);\n}\n.date-input-pill[_ngcontent-%COMP%]::placeholder {\n  color: #94a3b8;\n}\n\n.range-dash[_ngcontent-%COMP%] {\n  color: #64748b;\n  font-weight: 600;\n}\n\n.range-days-label[_ngcontent-%COMP%] {\n  font-size: 12px;\n  color: #64748b;\n  margin-left: 4px;\n}\n.range-days-label[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%] {\n  color: #0284c7;\n}\n\n.footer-action-buttons[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  min-width: 0;\n}\n\n.btn-picker-clear[_ngcontent-%COMP%] {\n  padding: 7px 16px;\n  border: 1px solid #cbd5e1;\n  background: #ffffff;\n  color: #ef4444;\n  border-radius: 6px;\n  font-size: 13px;\n  font-weight: 500;\n  cursor: pointer;\n  transition: all 0.15s ease;\n}\n.btn-picker-clear[_ngcontent-%COMP%]:hover {\n  background: #fef2f2;\n  border-color: #fca5a5;\n  color: #dc2626;\n}\n\n.btn-picker-cancel[_ngcontent-%COMP%] {\n  padding: 7px 16px;\n  border: 1px solid #cbd5e1;\n  background: #ffffff;\n  color: #64748b;\n  border-radius: 6px;\n  font-size: 13px;\n  font-weight: 500;\n  cursor: pointer;\n  transition: all 0.15s ease;\n}\n.btn-picker-cancel[_ngcontent-%COMP%]:hover {\n  background: #f8fafc;\n  color: #334155;\n}\n\n.btn-picker-apply[_ngcontent-%COMP%] {\n  padding: 7px 20px;\n  border: none;\n  background: #0284c7;\n  color: #ffffff;\n  border-radius: 6px;\n  font-size: 13px;\n  font-weight: 600;\n  cursor: pointer;\n  box-shadow: 0 2px 5px rgba(2, 132, 199, 0.3);\n  transition: background 0.15s ease, box-shadow 0.15s ease;\n}\n.btn-picker-apply[_ngcontent-%COMP%]:hover {\n  background: #0369a1;\n  box-shadow: 0 3px 8px rgba(2, 132, 199, 0.4);\n}\n\n\n\n\n\n@media (max-width: 600px) {\n  .date-range-modal-container[_ngcontent-%COMP%] {\n    flex-direction: column;\n    width: 100%;\n    max-width: 100%;\n    border-radius: 14px;\n  }\n  \n\n  .presets-sidebar[_ngcontent-%COMP%] {\n    width: 100%;\n    min-width: 0;\n    flex-direction: row;\n    flex-wrap: nowrap;\n    overflow-x: auto;\n    overflow-y: hidden;\n    padding: 8px 10px;\n    border-right: none;\n    border-bottom: 1px solid #e2e8f0;\n    gap: 6px;\n    background: #f8fafc;\n    -webkit-overflow-scrolling: touch;\n    scrollbar-width: none; \n\n  }\n  .presets-sidebar[_ngcontent-%COMP%]::-webkit-scrollbar {\n    display: none; \n\n  }\n  button.preset-item[_ngcontent-%COMP%] {\n    flex-shrink: 0;\n    width: auto;\n    white-space: nowrap;\n    padding: 5px 12px;\n    font-size: 12px;\n    font-weight: 500;\n    border-radius: 20px;\n    background: #ffffff;\n    color: #475569;\n    border: 1px solid #e2e8f0;\n    text-align: center;\n  }\n  button.preset-item[_ngcontent-%COMP%]:hover {\n    background: #f1f5f9;\n    color: #1e293b;\n  }\n  button.preset-item.active[_ngcontent-%COMP%] {\n    background: #0284c7;\n    color: #ffffff;\n    border-color: #0284c7;\n    font-weight: 600;\n    box-shadow: 0 2px 4px rgba(2, 132, 199, 0.25);\n  }\n  \n\n  .calendar-main-panel[_ngcontent-%COMP%] {\n    padding: 10px 12px 14px;\n    min-width: 0;\n    width: 100%;\n    align-items: center;\n  }\n  .month-nav-header[_ngcontent-%COMP%] {\n    width: 100%;\n    max-width: 300px;\n    margin-bottom: 8px;\n    justify-content: space-between;\n    gap: 8px;\n  }\n  .month-title-text[_ngcontent-%COMP%] {\n    font-size: 14px;\n    min-width: 0;\n  }\n  .weekdays-row[_ngcontent-%COMP%] {\n    width: 100%;\n    max-width: 300px;\n    margin-bottom: 4px;\n  }\n  .weekday-cell[_ngcontent-%COMP%] {\n    font-size: 11px;\n    padding: 2px 0;\n  }\n  .days-grid-container[_ngcontent-%COMP%] {\n    width: 100%;\n    max-width: 300px;\n  }\n  button.day-grid-cell[_ngcontent-%COMP%] {\n    height: 34px;\n    min-width: 0;\n  }\n  button.day-grid-cell[_ngcontent-%COMP%]   .day-number-label[_ngcontent-%COMP%] {\n    width: 32px;\n    height: 32px;\n    font-size: 12.5px;\n  }\n  \n\n  .picker-footer-bar[_ngcontent-%COMP%] {\n    margin-top: 10px;\n    padding-top: 10px;\n    width: 100%;\n    max-width: 300px;\n    flex-direction: column;\n    gap: 10px;\n    align-items: stretch;\n  }\n  .footer-inputs-group[_ngcontent-%COMP%] {\n    width: 100%;\n    justify-content: center;\n    gap: 6px;\n    flex-wrap: wrap;\n    min-width: 0;\n  }\n  .date-input-pill[_ngcontent-%COMP%] {\n    width: 90px;\n    padding: 5px 6px;\n    font-size: 11.5px;\n    min-width: 0;\n  }\n  .range-dash[_ngcontent-%COMP%] {\n    font-size: 12px;\n  }\n  .range-days-label[_ngcontent-%COMP%] {\n    width: 100%;\n    text-align: center;\n    margin-left: 0;\n    margin-top: 2px;\n    font-size: 11px;\n  }\n  .footer-action-buttons[_ngcontent-%COMP%] {\n    width: 100%;\n    display: flex;\n    justify-content: stretch;\n    gap: 8px;\n    min-width: 0;\n  }\n  .btn-picker-clear[_ngcontent-%COMP%], .btn-picker-cancel[_ngcontent-%COMP%], .btn-picker-apply[_ngcontent-%COMP%] {\n    flex: 1;\n    text-align: center;\n    justify-content: center;\n    padding: 7px 8px;\n    font-size: 12.5px;\n    min-width: 0;\n    box-sizing: border-box;\n  }\n}\n/*# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIndlYnBhY2s6Ly8uL3NyYy9hcHAvc2hhcmVkL2NvbXBvbmVudHMvZGF0ZS1yYW5nZS1waWNrZXItZGlhbG9nL2RhdGUtcmFuZ2UtcGlja2VyLWRpYWxvZy5jb21wb25lbnQuc2NzcyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxnQkFBZ0I7QUFBaEI7RUFDRSxjQUFBO0VBQ0EsV0FBQTtFQUNBLGVBQUE7QUFFRjs7QUFDQTtFQUNFLGFBQUE7RUFDQSxtQkFBQTtFQUNBLG1CQUFBO0VBQ0EsMkNBQUE7RUFDQSxnQkFBQTtFQUNBLDhFQUFBO0VBQ0EsY0FBQTtFQUNBLHlCQUFBO1VBQUEsaUJBQUE7RUFDQSxlQUFBO0VBQ0Esc0JBQUE7QUFFRjs7QUFDQSxzQ0FBQTtBQUNBO0VBQ0UsWUFBQTtFQUNBLGlCQUFBO0VBQ0EsK0JBQUE7RUFDQSxhQUFBO0VBQ0Esc0JBQUE7RUFDQSxRQUFBO0VBQ0EsbUJBQUE7RUFDQSxjQUFBO0VBQ0EsWUFBQTtFQUNBLHNCQUFBO0FBRUY7O0FBQ0E7RUFDRSxZQUFBO0VBQ0EsdUJBQUE7RUFDQSxhQUFBO0VBQ0EsZ0JBQUE7RUFDQSxvQkFBQTtFQUNBLFdBQUE7RUFDQSxlQUFBO0VBQ0EsZ0JBQUE7RUFDQSxjQUFBO0VBQ0EsaUJBQUE7RUFDQSxrQkFBQTtFQUNBLGVBQUE7RUFDQSxpQ0FBQTtFQUNBLG1CQUFBO0FBRUY7QUFBRTtFQUNFLG1CQUFBO0VBQ0EsY0FBQTtBQUVKO0FBQ0U7RUFDRSxtQkFBQTtFQUNBLGNBQUE7RUFDQSxnQkFBQTtBQUNKOztBQUdBLHdCQUFBO0FBQ0E7RUFDRSxrQkFBQTtFQUNBLGFBQUE7RUFDQSxzQkFBQTtFQUNBLGdCQUFBO0VBQ0EsT0FBQTtFQUNBLHNCQUFBO0FBQUY7O0FBR0EscUJBQUE7QUFDQTtFQUNFLGFBQUE7RUFDQSxtQkFBQTtFQUNBLHVCQUFBO0VBQ0EsU0FBQTtFQUNBLG1CQUFBO0FBQUY7O0FBR0E7RUFDRSxlQUFBO0VBQ0EsZ0JBQUE7RUFDQSxjQUFBO0VBQ0EsZ0JBQUE7RUFDQSxrQkFBQTtBQUFGOztBQUdBO0VBQ0UsdUJBQUE7RUFDQSxZQUFBO0VBQ0EsY0FBQTtFQUNBLGVBQUE7RUFDQSxhQUFBO0VBQ0EsbUJBQUE7RUFDQSx1QkFBQTtFQUNBLFlBQUE7RUFDQSxrQkFBQTtFQUNBLGlDQUFBO0FBQUY7QUFFRTtFQUNFLG1CQUFBO0FBQUo7QUFHRTtFQUNFLGVBQUE7RUFDQSxXQUFBO0VBQ0EsWUFBQTtBQURKOztBQUtBLG1CQUFBO0FBQ0E7RUFDRSxhQUFBO0VBQ0EscUNBQUE7RUFDQSxrQkFBQTtFQUNBLGtCQUFBO0FBRkY7O0FBS0E7RUFDRSxlQUFBO0VBQ0EsZ0JBQUE7RUFDQSxjQUFBO0VBQ0EsY0FBQTtBQUZGOztBQUtBLGNBQUE7QUFDQTtFQUNFLGFBQUE7RUFDQSxxQ0FBQTtFQUNBLFVBQUE7QUFGRjs7QUFLQTtFQUNFLHVCQUFBO0VBQ0EsWUFBQTtFQUNBLFVBQUE7RUFDQSxTQUFBO0VBQ0EsYUFBQTtFQUNBLG9CQUFBO0VBQ0EsV0FBQTtFQUNBLFlBQUE7RUFDQSxhQUFBO0VBQ0EsbUJBQUE7RUFDQSx1QkFBQTtFQUNBLGVBQUE7RUFDQSxrQkFBQTtFQUNBLGVBQUE7RUFDQSxnQkFBQTtFQUNBLGNBQUE7RUFDQSxzQkFBQTtFQXlCQSxxQkFBQTtBQTFCRjtBQUdFO0VBQ0UsY0FBQTtBQURKO0FBS0k7RUFDRSxtQkFBQTtFQUNBLGtCQUFBO0FBSE47QUFPRTtFQUNFLFdBQUE7RUFDQSxZQUFBO0VBQ0EsYUFBQTtFQUNBLG1CQUFBO0VBQ0EsdUJBQUE7RUFDQSxrQkFBQTtFQUNBLFVBQUE7RUFDQSxvQkFBQTtFQUNBLG1EQUFBO0FBTEo7QUFTRTtFQUNFLG1CQUFBO0VBQ0EsY0FBQTtBQVBKO0FBU0k7RUFDRSxnQkFBQTtBQVBOO0FBWUk7RUFDRSxtQkFBQTtFQUNBLGNBQUE7RUFDQSxnQkFBQTtFQUNBLDRDQUFBO0FBVk47QUFhSTtFQUNFLG1FQUFBO0FBWE47QUFlRTtFQUNFLGtFQUFBO0FBYko7QUFlSTtFQUNFLG1CQUFBO0VBQ0EsY0FBQTtFQUNBLGdCQUFBO0VBQ0EsNENBQUE7QUFiTjtBQWlCRTtFQUNFLGtDQUFBO0FBZko7O0FBbUJBLGVBQUE7QUFDQTtFQUNFLGdCQUFBO0VBQ0EsaUJBQUE7RUFDQSw2QkFBQTtFQUNBLGFBQUE7RUFDQSxtQkFBQTtFQUNBLDhCQUFBO0VBQ0EsU0FBQTtFQUNBLGVBQUE7RUFDQSxZQUFBO0VBQ0Esc0JBQUE7QUFoQkY7O0FBbUJBO0VBQ0UsYUFBQTtFQUNBLG1CQUFBO0VBQ0EsUUFBQTtFQUNBLFlBQUE7QUFoQkY7O0FBbUJBO0VBQ0UsaUJBQUE7RUFDQSx5QkFBQTtFQUNBLGtCQUFBO0VBQ0EsZUFBQTtFQUNBLGdCQUFBO0VBQ0EsY0FBQTtFQUNBLG1CQUFBO0VBQ0EsV0FBQTtFQUNBLGtCQUFBO0VBQ0EsYUFBQTtFQUNBLDBEQUFBO0VBQ0EsWUFBQTtFQUNBLHNCQUFBO0FBaEJGO0FBa0JFO0VBQ0UscUJBQUE7RUFDQSw2Q0FBQTtBQWhCSjtBQW1CRTtFQUNFLGNBQUE7QUFqQko7O0FBcUJBO0VBQ0UsY0FBQTtFQUNBLGdCQUFBO0FBbEJGOztBQXFCQTtFQUNFLGVBQUE7RUFDQSxjQUFBO0VBQ0EsZ0JBQUE7QUFsQkY7QUFvQkU7RUFDRSxjQUFBO0FBbEJKOztBQXNCQTtFQUNFLGFBQUE7RUFDQSxtQkFBQTtFQUNBLFFBQUE7RUFDQSxZQUFBO0FBbkJGOztBQXNCQTtFQUNFLGlCQUFBO0VBQ0EseUJBQUE7RUFDQSxtQkFBQTtFQUNBLGNBQUE7RUFDQSxrQkFBQTtFQUNBLGVBQUE7RUFDQSxnQkFBQTtFQUNBLGVBQUE7RUFDQSwwQkFBQTtBQW5CRjtBQXFCRTtFQUNFLG1CQUFBO0VBQ0EscUJBQUE7RUFDQSxjQUFBO0FBbkJKOztBQXVCQTtFQUNFLGlCQUFBO0VBQ0EseUJBQUE7RUFDQSxtQkFBQTtFQUNBLGNBQUE7RUFDQSxrQkFBQTtFQUNBLGVBQUE7RUFDQSxnQkFBQTtFQUNBLGVBQUE7RUFDQSwwQkFBQTtBQXBCRjtBQXNCRTtFQUNFLG1CQUFBO0VBQ0EsY0FBQTtBQXBCSjs7QUF3QkE7RUFDRSxpQkFBQTtFQUNBLFlBQUE7RUFDQSxtQkFBQTtFQUNBLGNBQUE7RUFDQSxrQkFBQTtFQUNBLGVBQUE7RUFDQSxnQkFBQTtFQUNBLGVBQUE7RUFDQSw0Q0FBQTtFQUNBLHdEQUFBO0FBckJGO0FBdUJFO0VBQ0UsbUJBQUE7RUFDQSw0Q0FBQTtBQXJCSjs7QUF5QkE7O2tFQUFBO0FBR0E7RUFDRTtJQUNFLHNCQUFBO0lBQ0EsV0FBQTtJQUNBLGVBQUE7SUFDQSxtQkFBQTtFQXRCRjtFQXlCQSwwQ0FBQTtFQUNBO0lBQ0UsV0FBQTtJQUNBLFlBQUE7SUFDQSxtQkFBQTtJQUNBLGlCQUFBO0lBQ0EsZ0JBQUE7SUFDQSxrQkFBQTtJQUNBLGlCQUFBO0lBQ0Esa0JBQUE7SUFDQSxnQ0FBQTtJQUNBLFFBQUE7SUFDQSxtQkFBQTtJQUNBLGlDQUFBO0lBQ0EscUJBQUEsRUFBQSxZQUFBO0VBdkJGO0VBd0JFO0lBQ0UsYUFBQSxFQUFBLGtCQUFBO0VBdEJKO0VBMEJBO0lBQ0UsY0FBQTtJQUNBLFdBQUE7SUFDQSxtQkFBQTtJQUNBLGlCQUFBO0lBQ0EsZUFBQTtJQUNBLGdCQUFBO0lBQ0EsbUJBQUE7SUFDQSxtQkFBQTtJQUNBLGNBQUE7SUFDQSx5QkFBQTtJQUNBLGtCQUFBO0VBeEJGO0VBMEJFO0lBQ0UsbUJBQUE7SUFDQSxjQUFBO0VBeEJKO0VBMkJFO0lBQ0UsbUJBQUE7SUFDQSxjQUFBO0lBQ0EscUJBQUE7SUFDQSxnQkFBQTtJQUNBLDZDQUFBO0VBekJKO0VBNkJBLGlDQUFBO0VBQ0E7SUFDRSx1QkFBQTtJQUNBLFlBQUE7SUFDQSxXQUFBO0lBQ0EsbUJBQUE7RUEzQkY7RUE4QkE7SUFDRSxXQUFBO0lBQ0EsZ0JBQUE7SUFDQSxrQkFBQTtJQUNBLDhCQUFBO0lBQ0EsUUFBQTtFQTVCRjtFQStCQTtJQUNFLGVBQUE7SUFDQSxZQUFBO0VBN0JGO0VBZ0NBO0lBQ0UsV0FBQTtJQUNBLGdCQUFBO0lBQ0Esa0JBQUE7RUE5QkY7RUFpQ0E7SUFDRSxlQUFBO0lBQ0EsY0FBQTtFQS9CRjtFQWtDQTtJQUNFLFdBQUE7SUFDQSxnQkFBQTtFQWhDRjtFQW1DQTtJQUNFLFlBQUE7SUFDQSxZQUFBO0VBakNGO0VBbUNFO0lBQ0UsV0FBQTtJQUNBLFlBQUE7SUFDQSxpQkFBQTtFQWpDSjtFQXFDQSxxQ0FBQTtFQUNBO0lBQ0UsZ0JBQUE7SUFDQSxpQkFBQTtJQUNBLFdBQUE7SUFDQSxnQkFBQTtJQUNBLHNCQUFBO0lBQ0EsU0FBQTtJQUNBLG9CQUFBO0VBbkNGO0VBc0NBO0lBQ0UsV0FBQTtJQUNBLHVCQUFBO0lBQ0EsUUFBQTtJQUNBLGVBQUE7SUFDQSxZQUFBO0VBcENGO0VBdUNBO0lBQ0UsV0FBQTtJQUNBLGdCQUFBO0lBQ0EsaUJBQUE7SUFDQSxZQUFBO0VBckNGO0VBd0NBO0lBQ0UsZUFBQTtFQXRDRjtFQXlDQTtJQUNFLFdBQUE7SUFDQSxrQkFBQTtJQUNBLGNBQUE7SUFDQSxlQUFBO0lBQ0EsZUFBQTtFQXZDRjtFQTBDQTtJQUNFLFdBQUE7SUFDQSxhQUFBO0lBQ0Esd0JBQUE7SUFDQSxRQUFBO0lBQ0EsWUFBQTtFQXhDRjtFQTJDQTs7O0lBR0UsT0FBQTtJQUNBLGtCQUFBO0lBQ0EsdUJBQUE7SUFDQSxnQkFBQTtJQUNBLGlCQUFBO0lBQ0EsWUFBQTtJQUNBLHNCQUFBO0VBekNGO0FBQ0YiLCJzb3VyY2VzQ29udGVudCI6WyI6aG9zdCB7XG4gIGRpc3BsYXk6IGJsb2NrO1xuICB3aWR0aDogMTAwJTtcbiAgbWF4LXdpZHRoOiAxMDAlO1xufVxuXG4uZGF0ZS1yYW5nZS1tb2RhbC1jb250YWluZXIge1xuICBkaXNwbGF5OiBmbGV4O1xuICBiYWNrZ3JvdW5kOiAjZmZmZmZmO1xuICBib3JkZXItcmFkaXVzOiAxMnB4O1xuICBib3gtc2hhZG93OiAwIDEwcHggMzBweCByZ2JhKDAsIDAsIDAsIDAuMTIpO1xuICBvdmVyZmxvdzogaGlkZGVuO1xuICBmb250LWZhbWlseTogUm9ib3RvLCAtYXBwbGUtc3lzdGVtLCBCbGlua01hY1N5c3RlbUZvbnQsICdTZWdvZSBVSScsIHNhbnMtc2VyaWY7XG4gIGNvbG9yOiAjMzM0MTU1O1xuICB1c2VyLXNlbGVjdDogbm9uZTtcbiAgbWF4LXdpZHRoOiAxMDAlO1xuICBib3gtc2l6aW5nOiBib3JkZXItYm94O1xufVxuXG4vKiBQcmVzZXRzIFNpZGViYXIgKERlc2t0b3AgZGVmYXVsdCkgKi9cbi5wcmVzZXRzLXNpZGViYXIge1xuICB3aWR0aDogMTQwcHg7XG4gIHBhZGRpbmc6IDE2cHggOHB4O1xuICBib3JkZXItcmlnaHQ6IDFweCBzb2xpZCAjZTJlOGYwO1xuICBkaXNwbGF5OiBmbGV4O1xuICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xuICBnYXA6IDRweDtcbiAgYmFja2dyb3VuZDogI2ZhZmFmYTtcbiAgZmxleC1zaHJpbms6IDA7XG4gIG1pbi13aWR0aDogMDtcbiAgYm94LXNpemluZzogYm9yZGVyLWJveDtcbn1cblxuYnV0dG9uLnByZXNldC1pdGVtIHtcbiAgYm9yZGVyOiBub25lO1xuICBiYWNrZ3JvdW5kOiB0cmFuc3BhcmVudDtcbiAgb3V0bGluZTogbm9uZTtcbiAgdGV4dC1hbGlnbjogbGVmdDtcbiAgZm9udC1mYW1pbHk6IGluaGVyaXQ7XG4gIHdpZHRoOiAxMDAlO1xuICBmb250LXNpemU6IDEzcHg7XG4gIGZvbnQtd2VpZ2h0OiA1MDA7XG4gIGNvbG9yOiAjNDc1NTY5O1xuICBwYWRkaW5nOiA4cHggMTJweDtcbiAgYm9yZGVyLXJhZGl1czogNnB4O1xuICBjdXJzb3I6IHBvaW50ZXI7XG4gIHRyYW5zaXRpb246IGFsbCAwLjE1cyBlYXNlLWluLW91dDtcbiAgd2hpdGUtc3BhY2U6IG5vd3JhcDtcblxuICAmOmhvdmVyIHtcbiAgICBiYWNrZ3JvdW5kOiAjZjFmNWY5O1xuICAgIGNvbG9yOiAjMWUyOTNiO1xuICB9XG5cbiAgJi5hY3RpdmUge1xuICAgIGJhY2tncm91bmQ6ICNlMGYyZmU7XG4gICAgY29sb3I6ICMwMjg0Yzc7XG4gICAgZm9udC13ZWlnaHQ6IDYwMDtcbiAgfVxufVxuXG4vKiBNYWluIENhbGVuZGFyIFBhbmVsICovXG4uY2FsZW5kYXItbWFpbi1wYW5lbCB7XG4gIHBhZGRpbmc6IDE2cHggMjBweDtcbiAgZGlzcGxheTogZmxleDtcbiAgZmxleC1kaXJlY3Rpb246IGNvbHVtbjtcbiAgbWluLXdpZHRoOiAzMjBweDtcbiAgZmxleDogMTtcbiAgYm94LXNpemluZzogYm9yZGVyLWJveDtcbn1cblxuLyogTW9udGggTmF2aWdhdGlvbiAqL1xuLm1vbnRoLW5hdi1oZWFkZXIge1xuICBkaXNwbGF5OiBmbGV4O1xuICBhbGlnbi1pdGVtczogY2VudGVyO1xuICBqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcbiAgZ2FwOiAxNnB4O1xuICBtYXJnaW4tYm90dG9tOiAxMnB4O1xufVxuXG4ubW9udGgtdGl0bGUtdGV4dCB7XG4gIGZvbnQtc2l6ZTogMTVweDtcbiAgZm9udC13ZWlnaHQ6IDcwMDtcbiAgY29sb3I6ICMxZTI5M2I7XG4gIG1pbi13aWR0aDogMTIwcHg7XG4gIHRleHQtYWxpZ246IGNlbnRlcjtcbn1cblxuLm5hdi1hcnJvdy1idG4ge1xuICBiYWNrZ3JvdW5kOiB0cmFuc3BhcmVudDtcbiAgYm9yZGVyOiBub25lO1xuICBjb2xvcjogIzAyODRjNztcbiAgY3Vyc29yOiBwb2ludGVyO1xuICBkaXNwbGF5OiBmbGV4O1xuICBhbGlnbi1pdGVtczogY2VudGVyO1xuICBqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcbiAgcGFkZGluZzogNHB4O1xuICBib3JkZXItcmFkaXVzOiA1MCU7XG4gIHRyYW5zaXRpb246IGJhY2tncm91bmQgMC4xNXMgZWFzZTtcblxuICAmOmhvdmVyIHtcbiAgICBiYWNrZ3JvdW5kOiAjZTBmMmZlO1xuICB9XG5cbiAgbWF0LWljb24ge1xuICAgIGZvbnQtc2l6ZTogMjJweDtcbiAgICB3aWR0aDogMjJweDtcbiAgICBoZWlnaHQ6IDIycHg7XG4gIH1cbn1cblxuLyogV2Vla2RheSBMYWJlbHMgKi9cbi53ZWVrZGF5cy1yb3cge1xuICBkaXNwbGF5OiBncmlkO1xuICBncmlkLXRlbXBsYXRlLWNvbHVtbnM6IHJlcGVhdCg3LCAxZnIpO1xuICB0ZXh0LWFsaWduOiBjZW50ZXI7XG4gIG1hcmdpbi1ib3R0b206IDhweDtcbn1cblxuLndlZWtkYXktY2VsbCB7XG4gIGZvbnQtc2l6ZTogMTJweDtcbiAgZm9udC13ZWlnaHQ6IDYwMDtcbiAgY29sb3I6ICM5NGEzYjg7XG4gIHBhZGRpbmc6IDRweCAwO1xufVxuXG4vKiBEYXlzIEdyaWQgKi9cbi5kYXlzLWdyaWQtY29udGFpbmVyIHtcbiAgZGlzcGxheTogZ3JpZDtcbiAgZ3JpZC10ZW1wbGF0ZS1jb2x1bW5zOiByZXBlYXQoNywgMWZyKTtcbiAgZ2FwOiAycHggMDtcbn1cblxuYnV0dG9uLmRheS1ncmlkLWNlbGwge1xuICBiYWNrZ3JvdW5kOiB0cmFuc3BhcmVudDtcbiAgYm9yZGVyOiBub25lO1xuICBwYWRkaW5nOiAwO1xuICBtYXJnaW46IDA7XG4gIG91dGxpbmU6IG5vbmU7XG4gIGZvbnQtZmFtaWx5OiBpbmhlcml0O1xuICB3aWR0aDogMTAwJTtcbiAgaGVpZ2h0OiAzNHB4O1xuICBkaXNwbGF5OiBmbGV4O1xuICBhbGlnbi1pdGVtczogY2VudGVyO1xuICBqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcbiAgY3Vyc29yOiBwb2ludGVyO1xuICBwb3NpdGlvbjogcmVsYXRpdmU7XG4gIGZvbnQtc2l6ZTogMTNweDtcbiAgZm9udC13ZWlnaHQ6IDUwMDtcbiAgY29sb3I6ICMzMzQxNTU7XG4gIGJveC1zaXppbmc6IGJvcmRlci1ib3g7XG5cbiAgJi5vdGhlci1tb250aCB7XG4gICAgY29sb3I6ICNjYmQ1ZTE7XG4gIH1cblxuICAmOmhvdmVyOm5vdCgucmFuZ2Utc3RhcnQpOm5vdCgucmFuZ2UtZW5kKSB7XG4gICAgLmRheS1udW1iZXItbGFiZWwge1xuICAgICAgYmFja2dyb3VuZDogI2YxZjVmOTtcbiAgICAgIGJvcmRlci1yYWRpdXM6IDUwJTtcbiAgICB9XG4gIH1cblxuICAuZGF5LW51bWJlci1sYWJlbCB7XG4gICAgd2lkdGg6IDMwcHg7XG4gICAgaGVpZ2h0OiAzMHB4O1xuICAgIGRpc3BsYXk6IGZsZXg7XG4gICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAgICBqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcbiAgICBib3JkZXItcmFkaXVzOiA1MCU7XG4gICAgei1pbmRleDogMjtcbiAgICBwb2ludGVyLWV2ZW50czogbm9uZTtcbiAgICB0cmFuc2l0aW9uOiBiYWNrZ3JvdW5kIDAuMTVzIGVhc2UsIGNvbG9yIDAuMTVzIGVhc2U7XG4gIH1cblxuICAvKiBSYW5nZSBIaWdobGlnaHRzICovXG4gICYuaW4tcmFuZ2UsICYucmFuZ2UtcHJldmlldyB7XG4gICAgYmFja2dyb3VuZDogI2UwZjJmZTtcbiAgICBjb2xvcjogIzAzNjlhMTtcblxuICAgIC5kYXktbnVtYmVyLWxhYmVsIHtcbiAgICAgIGJvcmRlci1yYWRpdXM6IDA7XG4gICAgfVxuICB9XG5cbiAgJi5yYW5nZS1zdGFydCB7XG4gICAgLmRheS1udW1iZXItbGFiZWwge1xuICAgICAgYmFja2dyb3VuZDogIzAyODRjNztcbiAgICAgIGNvbG9yOiAjZmZmZmZmO1xuICAgICAgZm9udC13ZWlnaHQ6IDcwMDtcbiAgICAgIGJveC1zaGFkb3c6IDAgMnB4IDRweCByZ2JhKDIsIDEzMiwgMTk5LCAwLjQpO1xuICAgIH1cblxuICAgICYuaGFzLWVuZCwgJi5yYW5nZS1wcmV2aWV3IHtcbiAgICAgIGJhY2tncm91bmQ6IGxpbmVhci1ncmFkaWVudCh0byByaWdodCwgdHJhbnNwYXJlbnQgNTAlLCAjZTBmMmZlIDUwJSk7XG4gICAgfVxuICB9XG5cbiAgJi5yYW5nZS1lbmQge1xuICAgIGJhY2tncm91bmQ6IGxpbmVhci1ncmFkaWVudCh0byBsZWZ0LCB0cmFuc3BhcmVudCA1MCUsICNlMGYyZmUgNTAlKTtcblxuICAgIC5kYXktbnVtYmVyLWxhYmVsIHtcbiAgICAgIGJhY2tncm91bmQ6ICMwMjg0Yzc7XG4gICAgICBjb2xvcjogI2ZmZmZmZjtcbiAgICAgIGZvbnQtd2VpZ2h0OiA3MDA7XG4gICAgICBib3gtc2hhZG93OiAwIDJweCA0cHggcmdiYSgyLCAxMzIsIDE5OSwgMC40KTtcbiAgICB9XG4gIH1cblxuICAmLnJhbmdlLXN0YXJ0LnJhbmdlLWVuZCB7XG4gICAgYmFja2dyb3VuZDogdHJhbnNwYXJlbnQgIWltcG9ydGFudDtcbiAgfVxufVxuXG4vKiBGb290ZXIgQmFyICovXG4ucGlja2VyLWZvb3Rlci1iYXIge1xuICBtYXJnaW4tdG9wOiAxNnB4O1xuICBwYWRkaW5nLXRvcDogMTRweDtcbiAgYm9yZGVyLXRvcDogMXB4IHNvbGlkICNmMWY1Zjk7XG4gIGRpc3BsYXk6IGZsZXg7XG4gIGFsaWduLWl0ZW1zOiBjZW50ZXI7XG4gIGp1c3RpZnktY29udGVudDogc3BhY2UtYmV0d2VlbjtcbiAgZ2FwOiAxMnB4O1xuICBmbGV4LXdyYXA6IHdyYXA7XG4gIG1pbi13aWR0aDogMDtcbiAgYm94LXNpemluZzogYm9yZGVyLWJveDtcbn1cblxuLmZvb3Rlci1pbnB1dHMtZ3JvdXAge1xuICBkaXNwbGF5OiBmbGV4O1xuICBhbGlnbi1pdGVtczogY2VudGVyO1xuICBnYXA6IDhweDtcbiAgbWluLXdpZHRoOiAwO1xufVxuXG4uZGF0ZS1pbnB1dC1waWxsIHtcbiAgcGFkZGluZzogNnB4IDEwcHg7XG4gIGJvcmRlcjogMXB4IHNvbGlkICNjYmQ1ZTE7XG4gIGJvcmRlci1yYWRpdXM6IDZweDtcbiAgZm9udC1zaXplOiAxMnB4O1xuICBmb250LXdlaWdodDogNTAwO1xuICBjb2xvcjogIzMzNDE1NTtcbiAgYmFja2dyb3VuZDogI2ZmZmZmZjtcbiAgd2lkdGg6IDk2cHg7XG4gIHRleHQtYWxpZ246IGNlbnRlcjtcbiAgb3V0bGluZTogbm9uZTtcbiAgdHJhbnNpdGlvbjogYm9yZGVyLWNvbG9yIDAuMTVzIGVhc2UsIGJveC1zaGFkb3cgMC4xNXMgZWFzZTtcbiAgbWluLXdpZHRoOiAwO1xuICBib3gtc2l6aW5nOiBib3JkZXItYm94O1xuXG4gICY6Zm9jdXMge1xuICAgIGJvcmRlci1jb2xvcjogIzAyODRjNztcbiAgICBib3gtc2hhZG93OiAwIDAgMCAzcHggcmdiYSgyLCAxMzIsIDE5OSwgMC4xNSk7XG4gIH1cblxuICAmOjpwbGFjZWhvbGRlciB7XG4gICAgY29sb3I6ICM5NGEzYjg7XG4gIH1cbn1cblxuLnJhbmdlLWRhc2gge1xuICBjb2xvcjogIzY0NzQ4YjtcbiAgZm9udC13ZWlnaHQ6IDYwMDtcbn1cblxuLnJhbmdlLWRheXMtbGFiZWwge1xuICBmb250LXNpemU6IDEycHg7XG4gIGNvbG9yOiAjNjQ3NDhiO1xuICBtYXJnaW4tbGVmdDogNHB4O1xuXG4gIHN0cm9uZyB7XG4gICAgY29sb3I6ICMwMjg0Yzc7XG4gIH1cbn1cblxuLmZvb3Rlci1hY3Rpb24tYnV0dG9ucyB7XG4gIGRpc3BsYXk6IGZsZXg7XG4gIGFsaWduLWl0ZW1zOiBjZW50ZXI7XG4gIGdhcDogOHB4O1xuICBtaW4td2lkdGg6IDA7XG59XG5cbi5idG4tcGlja2VyLWNsZWFyIHtcbiAgcGFkZGluZzogN3B4IDE2cHg7XG4gIGJvcmRlcjogMXB4IHNvbGlkICNjYmQ1ZTE7XG4gIGJhY2tncm91bmQ6ICNmZmZmZmY7XG4gIGNvbG9yOiAjZWY0NDQ0O1xuICBib3JkZXItcmFkaXVzOiA2cHg7XG4gIGZvbnQtc2l6ZTogMTNweDtcbiAgZm9udC13ZWlnaHQ6IDUwMDtcbiAgY3Vyc29yOiBwb2ludGVyO1xuICB0cmFuc2l0aW9uOiBhbGwgMC4xNXMgZWFzZTtcblxuICAmOmhvdmVyIHtcbiAgICBiYWNrZ3JvdW5kOiAjZmVmMmYyO1xuICAgIGJvcmRlci1jb2xvcjogI2ZjYTVhNTtcbiAgICBjb2xvcjogI2RjMjYyNjtcbiAgfVxufVxuXG4uYnRuLXBpY2tlci1jYW5jZWwge1xuICBwYWRkaW5nOiA3cHggMTZweDtcbiAgYm9yZGVyOiAxcHggc29saWQgI2NiZDVlMTtcbiAgYmFja2dyb3VuZDogI2ZmZmZmZjtcbiAgY29sb3I6ICM2NDc0OGI7XG4gIGJvcmRlci1yYWRpdXM6IDZweDtcbiAgZm9udC1zaXplOiAxM3B4O1xuICBmb250LXdlaWdodDogNTAwO1xuICBjdXJzb3I6IHBvaW50ZXI7XG4gIHRyYW5zaXRpb246IGFsbCAwLjE1cyBlYXNlO1xuXG4gICY6aG92ZXIge1xuICAgIGJhY2tncm91bmQ6ICNmOGZhZmM7XG4gICAgY29sb3I6ICMzMzQxNTU7XG4gIH1cbn1cblxuLmJ0bi1waWNrZXItYXBwbHkge1xuICBwYWRkaW5nOiA3cHggMjBweDtcbiAgYm9yZGVyOiBub25lO1xuICBiYWNrZ3JvdW5kOiAjMDI4NGM3O1xuICBjb2xvcjogI2ZmZmZmZjtcbiAgYm9yZGVyLXJhZGl1czogNnB4O1xuICBmb250LXNpemU6IDEzcHg7XG4gIGZvbnQtd2VpZ2h0OiA2MDA7XG4gIGN1cnNvcjogcG9pbnRlcjtcbiAgYm94LXNoYWRvdzogMCAycHggNXB4IHJnYmEoMiwgMTMyLCAxOTksIDAuMyk7XG4gIHRyYW5zaXRpb246IGJhY2tncm91bmQgMC4xNXMgZWFzZSwgYm94LXNoYWRvdyAwLjE1cyBlYXNlO1xuXG4gICY6aG92ZXIge1xuICAgIGJhY2tncm91bmQ6ICMwMzY5YTE7XG4gICAgYm94LXNoYWRvdzogMCAzcHggOHB4IHJnYmEoMiwgMTMyLCAxOTksIDAuNCk7XG4gIH1cbn1cblxuLyogw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAw6LClMKAXG4gKiBNT0JJTEUgUkVTUE9OU0lWRSBTVFlMSU5HICg8PSA2MDBweClcbiAqIMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgMOiwpTCgCAqL1xuQG1lZGlhIChtYXgtd2lkdGg6IDYwMHB4KSB7XG4gIC5kYXRlLXJhbmdlLW1vZGFsLWNvbnRhaW5lciB7XG4gICAgZmxleC1kaXJlY3Rpb246IGNvbHVtbjtcbiAgICB3aWR0aDogMTAwJTtcbiAgICBtYXgtd2lkdGg6IDEwMCU7XG4gICAgYm9yZGVyLXJhZGl1czogMTRweDtcbiAgfVxuXG4gIC8qIFRvcCBQcmVzZXRzIEhvcml6b250YWwgU2Nyb2xsYWJsZSBCYXIgKi9cbiAgLnByZXNldHMtc2lkZWJhciB7XG4gICAgd2lkdGg6IDEwMCU7XG4gICAgbWluLXdpZHRoOiAwO1xuICAgIGZsZXgtZGlyZWN0aW9uOiByb3c7XG4gICAgZmxleC13cmFwOiBub3dyYXA7XG4gICAgb3ZlcmZsb3cteDogYXV0bztcbiAgICBvdmVyZmxvdy15OiBoaWRkZW47XG4gICAgcGFkZGluZzogOHB4IDEwcHg7XG4gICAgYm9yZGVyLXJpZ2h0OiBub25lO1xuICAgIGJvcmRlci1ib3R0b206IDFweCBzb2xpZCAjZTJlOGYwO1xuICAgIGdhcDogNnB4O1xuICAgIGJhY2tncm91bmQ6ICNmOGZhZmM7XG4gICAgLXdlYmtpdC1vdmVyZmxvdy1zY3JvbGxpbmc6IHRvdWNoO1xuICAgIHNjcm9sbGJhci13aWR0aDogbm9uZTsgLyogRmlyZWZveCAqL1xuICAgICY6Oi13ZWJraXQtc2Nyb2xsYmFyIHtcbiAgICAgIGRpc3BsYXk6IG5vbmU7IC8qIENocm9tZS9TYWZhcmkgKi9cbiAgICB9XG4gIH1cblxuICBidXR0b24ucHJlc2V0LWl0ZW0ge1xuICAgIGZsZXgtc2hyaW5rOiAwO1xuICAgIHdpZHRoOiBhdXRvO1xuICAgIHdoaXRlLXNwYWNlOiBub3dyYXA7XG4gICAgcGFkZGluZzogNXB4IDEycHg7XG4gICAgZm9udC1zaXplOiAxMnB4O1xuICAgIGZvbnQtd2VpZ2h0OiA1MDA7XG4gICAgYm9yZGVyLXJhZGl1czogMjBweDtcbiAgICBiYWNrZ3JvdW5kOiAjZmZmZmZmO1xuICAgIGNvbG9yOiAjNDc1NTY5O1xuICAgIGJvcmRlcjogMXB4IHNvbGlkICNlMmU4ZjA7XG4gICAgdGV4dC1hbGlnbjogY2VudGVyO1xuXG4gICAgJjpob3ZlciB7XG4gICAgICBiYWNrZ3JvdW5kOiAjZjFmNWY5O1xuICAgICAgY29sb3I6ICMxZTI5M2I7XG4gICAgfVxuXG4gICAgJi5hY3RpdmUge1xuICAgICAgYmFja2dyb3VuZDogIzAyODRjNztcbiAgICAgIGNvbG9yOiAjZmZmZmZmO1xuICAgICAgYm9yZGVyLWNvbG9yOiAjMDI4NGM3O1xuICAgICAgZm9udC13ZWlnaHQ6IDYwMDtcbiAgICAgIGJveC1zaGFkb3c6IDAgMnB4IDRweCByZ2JhKDIsIDEzMiwgMTk5LCAwLjI1KTtcbiAgICB9XG4gIH1cblxuICAvKiBNYWluIENhbGVuZGFyIFBhbmVsIENlbnRlcmVkICovXG4gIC5jYWxlbmRhci1tYWluLXBhbmVsIHtcbiAgICBwYWRkaW5nOiAxMHB4IDEycHggMTRweDtcbiAgICBtaW4td2lkdGg6IDA7XG4gICAgd2lkdGg6IDEwMCU7XG4gICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAgfVxuXG4gIC5tb250aC1uYXYtaGVhZGVyIHtcbiAgICB3aWR0aDogMTAwJTtcbiAgICBtYXgtd2lkdGg6IDMwMHB4O1xuICAgIG1hcmdpbi1ib3R0b206IDhweDtcbiAgICBqdXN0aWZ5LWNvbnRlbnQ6IHNwYWNlLWJldHdlZW47XG4gICAgZ2FwOiA4cHg7XG4gIH1cblxuICAubW9udGgtdGl0bGUtdGV4dCB7XG4gICAgZm9udC1zaXplOiAxNHB4O1xuICAgIG1pbi13aWR0aDogMDtcbiAgfVxuXG4gIC53ZWVrZGF5cy1yb3cge1xuICAgIHdpZHRoOiAxMDAlO1xuICAgIG1heC13aWR0aDogMzAwcHg7XG4gICAgbWFyZ2luLWJvdHRvbTogNHB4O1xuICB9XG5cbiAgLndlZWtkYXktY2VsbCB7XG4gICAgZm9udC1zaXplOiAxMXB4O1xuICAgIHBhZGRpbmc6IDJweCAwO1xuICB9XG5cbiAgLmRheXMtZ3JpZC1jb250YWluZXIge1xuICAgIHdpZHRoOiAxMDAlO1xuICAgIG1heC13aWR0aDogMzAwcHg7XG4gIH1cblxuICBidXR0b24uZGF5LWdyaWQtY2VsbCB7XG4gICAgaGVpZ2h0OiAzNHB4O1xuICAgIG1pbi13aWR0aDogMDtcblxuICAgIC5kYXktbnVtYmVyLWxhYmVsIHtcbiAgICAgIHdpZHRoOiAzMnB4O1xuICAgICAgaGVpZ2h0OiAzMnB4O1xuICAgICAgZm9udC1zaXplOiAxMi41cHg7XG4gICAgfVxuICB9XG5cbiAgLyogRm9vdGVyIEJhciBSZXNwb25zaXZlICYgQ2VudGVyZWQgKi9cbiAgLnBpY2tlci1mb290ZXItYmFyIHtcbiAgICBtYXJnaW4tdG9wOiAxMHB4O1xuICAgIHBhZGRpbmctdG9wOiAxMHB4O1xuICAgIHdpZHRoOiAxMDAlO1xuICAgIG1heC13aWR0aDogMzAwcHg7XG4gICAgZmxleC1kaXJlY3Rpb246IGNvbHVtbjtcbiAgICBnYXA6IDEwcHg7XG4gICAgYWxpZ24taXRlbXM6IHN0cmV0Y2g7XG4gIH1cblxuICAuZm9vdGVyLWlucHV0cy1ncm91cCB7XG4gICAgd2lkdGg6IDEwMCU7XG4gICAganVzdGlmeS1jb250ZW50OiBjZW50ZXI7XG4gICAgZ2FwOiA2cHg7XG4gICAgZmxleC13cmFwOiB3cmFwO1xuICAgIG1pbi13aWR0aDogMDtcbiAgfVxuXG4gIC5kYXRlLWlucHV0LXBpbGwge1xuICAgIHdpZHRoOiA5MHB4O1xuICAgIHBhZGRpbmc6IDVweCA2cHg7XG4gICAgZm9udC1zaXplOiAxMS41cHg7XG4gICAgbWluLXdpZHRoOiAwO1xuICB9XG5cbiAgLnJhbmdlLWRhc2gge1xuICAgIGZvbnQtc2l6ZTogMTJweDtcbiAgfVxuXG4gIC5yYW5nZS1kYXlzLWxhYmVsIHtcbiAgICB3aWR0aDogMTAwJTtcbiAgICB0ZXh0LWFsaWduOiBjZW50ZXI7XG4gICAgbWFyZ2luLWxlZnQ6IDA7XG4gICAgbWFyZ2luLXRvcDogMnB4O1xuICAgIGZvbnQtc2l6ZTogMTFweDtcbiAgfVxuXG4gIC5mb290ZXItYWN0aW9uLWJ1dHRvbnMge1xuICAgIHdpZHRoOiAxMDAlO1xuICAgIGRpc3BsYXk6IGZsZXg7XG4gICAganVzdGlmeS1jb250ZW50OiBzdHJldGNoO1xuICAgIGdhcDogOHB4O1xuICAgIG1pbi13aWR0aDogMDtcbiAgfVxuXG4gIC5idG4tcGlja2VyLWNsZWFyLFxuICAuYnRuLXBpY2tlci1jYW5jZWwsXG4gIC5idG4tcGlja2VyLWFwcGx5IHtcbiAgICBmbGV4OiAxO1xuICAgIHRleHQtYWxpZ246IGNlbnRlcjtcbiAgICBqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcbiAgICBwYWRkaW5nOiA3cHggOHB4O1xuICAgIGZvbnQtc2l6ZTogMTIuNXB4O1xuICAgIG1pbi13aWR0aDogMDtcbiAgICBib3gtc2l6aW5nOiBib3JkZXItYm94O1xuICB9XG59XG4iXSwic291cmNlUm9vdCI6IiJ9 */"]
    });
  }
}

/***/ }),

/***/ 2893:
/*!****************************************************************!*\
  !*** ./src/app/shared/components/heading/heading.component.ts ***!
  \****************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   HeadingComponent: () => (/* binding */ HeadingComponent)
/* harmony export */ });
/* harmony import */ var _angular_common__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @angular/common */ 316);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @angular/core */ 7580);


const _c0 = ["*"];
class HeadingComponent {
  static {
    this.ɵfac = function HeadingComponent_Factory(t) {
      return new (t || HeadingComponent)();
    };
  }
  static {
    this.ɵcmp = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵdefineComponent"]({
      type: HeadingComponent,
      selectors: [["app-heading"]],
      standalone: true,
      features: [_angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵStandaloneFeature"]],
      ngContentSelectors: _c0,
      decls: 2,
      vars: 0,
      consts: [[1, "app-heading"]],
      template: function HeadingComponent_Template(rf, ctx) {
        if (rf & 1) {
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵprojectionDef"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](0, "div", 0);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵprojection"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
        }
      },
      dependencies: [_angular_common__WEBPACK_IMPORTED_MODULE_1__.CommonModule],
      styles: ["[_nghost-%COMP%] {\n  display: block;\n}\n\n.app-heading[_ngcontent-%COMP%] {\n  font-weight: 700;\n  margin: 0.75rem 0;\n  color: var(--theme-3-text-1, #1e293b);\n  letter-spacing: -0.02em;\n  position: relative;\n  display: flex;\n  align-items: center;\n  gap: 0.75rem;\n}\n.app-heading[_ngcontent-%COMP%]::before {\n  content: \"\";\n  width: 0.25rem;\n  height: 1.25rem;\n  background: linear-gradient(180deg, var(--button-1, #6366f1), var(--button-1-hover, #4f46e5));\n  border-radius: 0.125rem;\n  flex-shrink: 0;\n}\n.app-heading[_ngcontent-%COMP%]   h1[_ngcontent-%COMP%], .app-heading[_ngcontent-%COMP%]   h2[_ngcontent-%COMP%], .app-heading[_ngcontent-%COMP%]   h3[_ngcontent-%COMP%], .app-heading[_ngcontent-%COMP%]   h4[_ngcontent-%COMP%], .app-heading[_ngcontent-%COMP%]   h5[_ngcontent-%COMP%], .app-heading[_ngcontent-%COMP%]   h6[_ngcontent-%COMP%] {\n  margin: 0;\n  line-height: 1.3;\n}\n.app-heading[_ngcontent-%COMP%]   h1[_ngcontent-%COMP%] {\n  font-size: 1.75rem;\n}\n.app-heading[_ngcontent-%COMP%]   h2[_ngcontent-%COMP%] {\n  font-size: 1.5rem;\n}\n.app-heading[_ngcontent-%COMP%]   h3[_ngcontent-%COMP%] {\n  font-size: 1.25rem;\n}\n.app-heading[_ngcontent-%COMP%]   h4[_ngcontent-%COMP%] {\n  font-size: 1.125rem;\n}\n.app-heading[_ngcontent-%COMP%]   h5[_ngcontent-%COMP%] {\n  font-size: 1rem;\n}\n.app-heading[_ngcontent-%COMP%]   h6[_ngcontent-%COMP%] {\n  font-size: 0.875rem;\n}\n.app-heading[_ngcontent-%COMP%]   .subtitle[_ngcontent-%COMP%], .app-heading[_ngcontent-%COMP%]   small[_ngcontent-%COMP%] {\n  font-size: 0.875rem;\n  font-weight: 400;\n  color: rgba(0, 0, 0, 0.55);\n  margin-top: 0.125rem;\n  display: block;\n}\n\n.heading-lg[_ngcontent-%COMP%] {\n  font-size: 1.25rem;\n  font-weight: 700;\n  letter-spacing: -0.01em;\n}\n\n.heading-md[_ngcontent-%COMP%] {\n  font-size: 1rem;\n  font-weight: 600;\n}\n\n.muted[_ngcontent-%COMP%] {\n  color: rgba(0, 0, 0, 0.55);\n}\n/*# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIndlYnBhY2s6Ly8uL3NyYy9hcHAvc2hhcmVkL2NvbXBvbmVudHMvaGVhZGluZy9oZWFkaW5nLmNvbXBvbmVudC5zY3NzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQU1BO0VBQ0UsY0FBQTtBQUxGOztBQVFBO0VBQ0UsZ0JBQUE7RUFDQSxpQkFBQTtFQUNBLHFDQUFBO0VBQ0EsdUJBQUE7RUFDQSxrQkFBQTtFQUNBLGFBQUE7RUFDQSxtQkFBQTtFQUNBLFlBQUE7QUFMRjtBQVFFO0VBQ0UsV0FBQTtFQUNBLGNBQUE7RUFDQSxlQUFBO0VBQ0EsNkZBQUE7RUFDQSx1QkFBQTtFQUNBLGNBQUE7QUFOSjtBQVVFO0VBQ0UsU0FBQTtFQUNBLGdCQUFBO0FBUko7QUFXRTtFQUFLLGtCQUFBO0FBUlA7QUFTRTtFQUFLLGlCQUFBO0FBTlA7QUFPRTtFQUFLLGtCQUFBO0FBSlA7QUFLRTtFQUFLLG1CQUFBO0FBRlA7QUFHRTtFQUFLLGVBQUE7QUFBUDtBQUNFO0VBQUssbUJBQUE7QUFFUDtBQUNFO0VBQ0UsbUJBQUE7RUFDQSxnQkFBQTtFQUNBLDBCQUFBO0VBQ0Esb0JBQUE7RUFDQSxjQUFBO0FBQ0o7O0FBSUE7RUFDRSxrQkFBQTtFQUNBLGdCQUFBO0VBQ0EsdUJBQUE7QUFERjs7QUFJQTtFQUNFLGVBQUE7RUFDQSxnQkFBQTtBQURGOztBQUlBO0VBQ0UsMEJBQUE7QUFERiIsInNvdXJjZXNDb250ZW50IjpbIi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4vLyBTaGFyZWQgw6LCgMKTIEhlYWRpbmcgQ29tcG9uZW50ICh2Milcbi8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbiRlYXNlOiBjdWJpYy1iZXppZXIoMC40LCAwLCAwLjIsIDEpO1xuXG46aG9zdCB7XG4gIGRpc3BsYXk6IGJsb2NrO1xufVxuXG4uYXBwLWhlYWRpbmcge1xuICBmb250LXdlaWdodDogNzAwO1xuICBtYXJnaW46IDAuNzVyZW0gMDtcbiAgY29sb3I6IHZhcigtLXRoZW1lLTMtdGV4dC0xLCAjMWUyOTNiKTtcbiAgbGV0dGVyLXNwYWNpbmc6IC0wLjAyZW07XG4gIHBvc2l0aW9uOiByZWxhdGl2ZTtcbiAgZGlzcGxheTogZmxleDtcbiAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAgZ2FwOiAwLjc1cmVtO1xuXG4gIC8vIExlZnQgYWNjZW50IGJhclxuICAmOjpiZWZvcmUge1xuICAgIGNvbnRlbnQ6ICcnO1xuICAgIHdpZHRoOiAwLjI1cmVtO1xuICAgIGhlaWdodDogMS4yNXJlbTtcbiAgICBiYWNrZ3JvdW5kOiBsaW5lYXItZ3JhZGllbnQoMTgwZGVnLCB2YXIoLS1idXR0b24tMSwgIzYzNjZmMSksIHZhcigtLWJ1dHRvbi0xLWhvdmVyLCAjNGY0NmU1KSk7XG4gICAgYm9yZGVyLXJhZGl1czogMC4xMjVyZW07XG4gICAgZmxleC1zaHJpbms6IDA7XG4gIH1cblxuICAvLyBTaXplIHZhcmlhbnRzIHZpYSBuZy1jb250ZW50XG4gIGgxLCBoMiwgaDMsIGg0LCBoNSwgaDYge1xuICAgIG1hcmdpbjogMDtcbiAgICBsaW5lLWhlaWdodDogMS4zO1xuICB9XG5cbiAgaDEgeyBmb250LXNpemU6IDEuNzVyZW07IH1cbiAgaDIgeyBmb250LXNpemU6IDEuNXJlbTsgfVxuICBoMyB7IGZvbnQtc2l6ZTogMS4yNXJlbTsgfVxuICBoNCB7IGZvbnQtc2l6ZTogMS4xMjVyZW07IH1cbiAgaDUgeyBmb250LXNpemU6IDFyZW07IH1cbiAgaDYgeyBmb250LXNpemU6IDAuODc1cmVtOyB9XG5cbiAgLy8gU3VidGl0bGUgc3VwcG9ydFxuICAuc3VidGl0bGUsIHNtYWxsIHtcbiAgICBmb250LXNpemU6IDAuODc1cmVtO1xuICAgIGZvbnQtd2VpZ2h0OiA0MDA7XG4gICAgY29sb3I6IHJnYmEoMCwwLDAsMC41NSk7XG4gICAgbWFyZ2luLXRvcDogMC4xMjVyZW07XG4gICAgZGlzcGxheTogYmxvY2s7XG4gIH1cbn1cblxuLy8gVXRpbGl0eSBjbGFzc2VzXG4uaGVhZGluZy1sZyB7XG4gIGZvbnQtc2l6ZTogMS4yNXJlbTtcbiAgZm9udC13ZWlnaHQ6IDcwMDtcbiAgbGV0dGVyLXNwYWNpbmc6IC0wLjAxZW07XG59XG5cbi5oZWFkaW5nLW1kIHtcbiAgZm9udC1zaXplOiAxcmVtO1xuICBmb250LXdlaWdodDogNjAwO1xufVxuXG4ubXV0ZWQge1xuICBjb2xvcjogcmdiYSgwLDAsMCwwLjU1KTtcbn1cbiJdLCJzb3VyY2VSb290IjoiIn0= */"]
    });
  }
}

/***/ }),

/***/ 765:
/*!**************************************************************!*\
  !*** ./src/app/shared/components/loader/loader.component.ts ***!
  \**************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   LoaderComponent: () => (/* binding */ LoaderComponent)
/* harmony export */ });
/* harmony import */ var _angular_common__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @angular/common */ 316);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @angular/core */ 7580);
/* harmony import */ var _services_loader_service__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../../services/loader.service */ 3657);




function LoaderComponent_div_0_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](0, "div", 1)(1, "div", 2);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelement"](2, "div")(3, "div");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]()();
  }
}
class LoaderComponent {
  constructor(loader) {
    this.loader = loader;
    this.loading$ = this.loader.loading$;
  }
  static {
    this.ɵfac = function LoaderComponent_Factory(t) {
      return new (t || LoaderComponent)(_angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵdirectiveInject"](_services_loader_service__WEBPACK_IMPORTED_MODULE_0__.LoaderService));
    };
  }
  static {
    this.ɵcmp = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵdefineComponent"]({
      type: LoaderComponent,
      selectors: [["app-loader"]],
      standalone: true,
      features: [_angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵStandaloneFeature"]],
      decls: 2,
      vars: 3,
      consts: [["class", "app-loader", "role", "status", "aria-live", "polite", "aria-label", "Loading", 4, "ngIf"], ["role", "status", "aria-live", "polite", "aria-label", "Loading", 1, "app-loader"], ["aria-hidden", "true", 1, "lds-ripple"]],
      template: function LoaderComponent_Template(rf, ctx) {
        if (rf & 1) {
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtemplate"](0, LoaderComponent_div_0_Template, 4, 0, "div", 0);
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵpipe"](1, "async");
        }
        if (rf & 2) {
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵproperty"]("ngIf", _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵpipeBind1"](1, 1, ctx.loading$));
        }
      },
      dependencies: [_angular_common__WEBPACK_IMPORTED_MODULE_2__.CommonModule, _angular_common__WEBPACK_IMPORTED_MODULE_2__.NgIf, _angular_common__WEBPACK_IMPORTED_MODULE_2__.AsyncPipe],
      styles: ["@charset \"UTF-8\";\n.app-loader[_ngcontent-%COMP%] {\n  position: fixed;\n  inset: 0;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  z-index: 2000;\n  background: rgba(15, 23, 42, 0.08);\n  backdrop-filter: blur(2px);\n}\n\n\n\n.oval-spinner[_ngcontent-%COMP%] {\n  width: 3rem;\n  height: 3rem;\n  border-radius: 50%;\n  border: 3px solid transparent;\n  border-top-color: var(--theme-1, var(--button-1, #1e88e5));\n  border-right-color: rgba(30, 136, 229, 0.35);\n  animation: _ngcontent-%COMP%_oval-grow-spin 1.2s ease-in-out infinite;\n}\n\n\n\n@keyframes _ngcontent-%COMP%_oval-grow-spin {\n  0% {\n    transform: scale(0.35) rotate(0deg);\n    opacity: 0.4;\n  }\n  50% {\n    transform: scale(1) rotate(180deg);\n    opacity: 1;\n  }\n  100% {\n    transform: scale(0.35) rotate(360deg);\n    opacity: 0.4;\n  }\n}\n\n\n@media (prefers-reduced-motion: reduce) {\n  .oval-spinner[_ngcontent-%COMP%] {\n    animation: none;\n  }\n}\n.lds-ripple[_ngcontent-%COMP%], .lds-ripple[_ngcontent-%COMP%]   div[_ngcontent-%COMP%] {\n  box-sizing: border-box;\n}\n\n.lds-ripple[_ngcontent-%COMP%] {\n  display: inline-block;\n  position: relative;\n  width: 80px;\n  height: 80px;\n}\n\n.lds-ripple[_ngcontent-%COMP%]   div[_ngcontent-%COMP%] {\n  position: absolute;\n  border: 4px solid currentColor;\n  opacity: 1;\n  border-radius: 50%;\n  animation: _ngcontent-%COMP%_lds-ripple 1s cubic-bezier(0, 0.2, 0.8, 1) infinite;\n}\n\n.lds-ripple[_ngcontent-%COMP%]   div[_ngcontent-%COMP%]:nth-child(2) {\n  animation-delay: -0.5s;\n}\n\n@keyframes _ngcontent-%COMP%_lds-ripple {\n  0% {\n    top: 36px;\n    left: 36px;\n    width: 8px;\n    height: 8px;\n    opacity: 0;\n  }\n  4.9% {\n    top: 36px;\n    left: 36px;\n    width: 8px;\n    height: 8px;\n    opacity: 0;\n  }\n  5% {\n    top: 36px;\n    left: 36px;\n    width: 8px;\n    height: 8px;\n    opacity: 1;\n  }\n  100% {\n    top: 0;\n    left: 0;\n    width: 80px;\n    height: 80px;\n    opacity: 0;\n  }\n}\n/*# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIndlYnBhY2s6Ly8uL3NyYy9hcHAvc2hhcmVkL2NvbXBvbmVudHMvbG9hZGVyL2xvYWRlci5jb21wb25lbnQuc2NzcyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQSxnQkFBZ0I7QUErQ2hCO0VBQ0UsZUFBQTtFQUNBLFFBQUE7RUFDQSxhQUFBO0VBQ0EsbUJBQUE7RUFDQSx1QkFBQTtFQUNBLGFBQUE7RUFDQSxrQ0FBQTtFQUNBLDBCQUFBO0FBN0NGOztBQWdEQSxvREFBQTtBQUNBO0VBQ0UsV0FBQTtFQUNBLFlBQUE7RUFDQSxrQkFBQTtFQUNBLDZCQUFBO0VBQ0EsMERBQUE7RUFDQSw0Q0FBQTtFQUNBLG1EQUFBO0FBN0NGOztBQWdEQSxtQ0FBQTtBQUNBO0VBQ0U7SUFDRSxtQ0FBQTtJQUNBLFlBQUE7RUE3Q0Y7RUErQ0E7SUFDRSxrQ0FBQTtJQUNBLFVBQUE7RUE3Q0Y7RUErQ0E7SUFDRSxxQ0FBQTtJQUNBLFlBQUE7RUE3Q0Y7QUFDRjtBQWdEQSxrQ0FBQTtBQUNBO0VBQ0U7SUFDRSxlQUFBO0VBOUNGO0FBQ0Y7QUFrREE7O0VBRUUsc0JBQUE7QUFoREY7O0FBbURBO0VBQ0UscUJBQUE7RUFDQSxrQkFBQTtFQUNBLFdBQUE7RUFDQSxZQUFBO0FBaERGOztBQWtEQTtFQUNFLGtCQUFBO0VBQ0EsOEJBQUE7RUFDQSxVQUFBO0VBQ0Esa0JBQUE7RUFDQSw4REFBQTtBQS9DRjs7QUFpREE7RUFDRSxzQkFBQTtBQTlDRjs7QUFnREE7RUFDRTtJQUNFLFNBQUE7SUFDQSxVQUFBO0lBQ0EsVUFBQTtJQUNBLFdBQUE7SUFDQSxVQUFBO0VBN0NGO0VBK0NBO0lBQ0UsU0FBQTtJQUNBLFVBQUE7SUFDQSxVQUFBO0lBQ0EsV0FBQTtJQUNBLFVBQUE7RUE3Q0Y7RUErQ0E7SUFDRSxTQUFBO0lBQ0EsVUFBQTtJQUNBLFVBQUE7SUFDQSxXQUFBO0lBQ0EsVUFBQTtFQTdDRjtFQStDQTtJQUNFLE1BQUE7SUFDQSxPQUFBO0lBQ0EsV0FBQTtJQUNBLFlBQUE7SUFDQSxVQUFBO0VBN0NGO0FBQ0YiLCJzb3VyY2VzQ29udGVudCI6WyIvLyAuYXBwLWxvYWRlciB7XG4vLyBcdHBvc2l0aW9uOiBmaXhlZDtcbi8vIFx0aW5zZXQ6IDA7IC8qIHRvcDowOyByaWdodDowOyBib3R0b206MDsgbGVmdDowICovXG4vLyBcdGRpc3BsYXk6IGZsZXg7XG4vLyBcdGFsaWduLWl0ZW1zOiBjZW50ZXI7XG4vLyBcdGp1c3RpZnktY29udGVudDogY2VudGVyO1xuLy8gXHR6LWluZGV4OiAyMDAwO1xuLy8gXHRiYWNrZ3JvdW5kOiByZ2JhKDE1LCAyMywgNDIsIDAuMDgpOyAvKiBzdWJ0bGUgZGltICovXG4vLyBcdGJhY2tkcm9wLWZpbHRlcjogYmx1cigycHgpO1xuLy8gfVxuXG4vLyAubG9hZGVyLXN2ZyB7XG4vLyBcdHdpZHRoOiAzcmVtOyAvKiBzY2FsYWJsZSAqL1xuLy8gXHRoZWlnaHQ6IDNyZW07XG4vLyBcdGRpc3BsYXk6IGJsb2NrO1xuLy8gfVxuXG4vLyAubG9hZGVyLXRyYWNrIHtcbi8vIFx0c3Ryb2tlOiB2YXIoLS1iZy0xLCAjZTZlZWY3KTtcbi8vIFx0b3BhY2l0eTogMC45O1xuLy8gfVxuXG4vLyAubG9hZGVyLWhlYWQge1xuLy8gXHRzdHJva2U6IHZhcigtLXRoZW1lLTEsICMxZTg4ZTUpO1xuLy8gXHRzdHJva2UtZGFzaGFycmF5OiA4NTtcbi8vIFx0c3Ryb2tlLWRhc2hvZmZzZXQ6IDA7XG4vLyBcdHRyYW5zZm9ybS1vcmlnaW46IDUwJSA1MCU7XG4vLyBcdGFuaW1hdGlvbjogbG9hZGVyLXJvdGF0ZSAxcyBsaW5lYXIgaW5maW5pdGUsIGxvYWRlci1kYXNoIDEuMnMgZWFzZS1pbi1vdXQgaW5maW5pdGU7XG4vLyB9XG5cbi8vIEBrZXlmcmFtZXMgbG9hZGVyLXJvdGF0ZSB7IHRvIHsgdHJhbnNmb3JtOiByb3RhdGUoMzYwZGVnKTsgfSB9XG4vLyBAa2V5ZnJhbWVzIGxvYWRlci1kYXNoIHtcbi8vIFx0MCUgeyBzdHJva2UtZGFzaG9mZnNldDogODU7IH1cbi8vIFx0NTAlIHsgc3Ryb2tlLWRhc2hvZmZzZXQ6IDIwOyB9XG4vLyBcdDEwMCUgeyBzdHJva2UtZGFzaG9mZnNldDogODU7IH1cbi8vIH1cblxuLy8gLyogUmVzcGVjdCB1c2VyIHByZWZlcmVuY2UgZm9yIHJlZHVjZWQgbW90aW9uICovXG4vLyBAbWVkaWEgKHByZWZlcnMtcmVkdWNlZC1tb3Rpb246IHJlZHVjZSkge1xuLy8gXHQubG9hZGVyLWhlYWQgeyBhbmltYXRpb246IG5vbmU7IH1cbi8vIFx0LmxvYWRlci1zdmcgeyB0cmFuc2l0aW9uOiBub25lOyB9XG4vLyB9XG5cbi8vIC8qIFNoYXJlZCBkZXNpZ24gaGVscGVycyAqL1xuLy8gLm11dGVkIHsgY29sb3I6ICM2Yjc4ODcgfVxuXG5cbi5hcHAtbG9hZGVyIHtcbiAgcG9zaXRpb246IGZpeGVkO1xuICBpbnNldDogMDtcbiAgZGlzcGxheTogZmxleDtcbiAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAganVzdGlmeS1jb250ZW50OiBjZW50ZXI7XG4gIHotaW5kZXg6IDIwMDA7XG4gIGJhY2tncm91bmQ6IHJnYmEoMTUsIDIzLCA0MiwgMC4wOCk7XG4gIGJhY2tkcm9wLWZpbHRlcjogYmx1cigycHgpO1xufVxuXG4vKiA9PT0gT1BUSU9OIDE6IEluc2lkZSDDosKGwpIgT3V0c2lkZSBPdmFsIFNwaW5uZXIgPT09ICovXG4ub3ZhbC1zcGlubmVyIHtcbiAgd2lkdGg6IDNyZW07XG4gIGhlaWdodDogM3JlbTtcbiAgYm9yZGVyLXJhZGl1czogNTAlO1xuICBib3JkZXI6IDNweCBzb2xpZCB0cmFuc3BhcmVudDtcbiAgYm9yZGVyLXRvcC1jb2xvcjogdmFyKC0tdGhlbWUtMSwgdmFyKC0tYnV0dG9uLTEsICMxZTg4ZTUpKTtcbiAgYm9yZGVyLXJpZ2h0LWNvbG9yOiByZ2JhKDMwLCAxMzYsIDIyOSwgMC4zNSk7XG4gIGFuaW1hdGlvbjogb3ZhbC1ncm93LXNwaW4gMS4ycyBlYXNlLWluLW91dCBpbmZpbml0ZTtcbn1cblxuLyogSW5zaWRlIMOiwobCkiBPdXRzaWRlIGdyb3cgKyByb3RhdGUgKi9cbkBrZXlmcmFtZXMgb3ZhbC1ncm93LXNwaW4ge1xuICAwJSB7XG4gICAgdHJhbnNmb3JtOiBzY2FsZSgwLjM1KSByb3RhdGUoMGRlZyk7XG4gICAgb3BhY2l0eTogMC40O1xuICB9XG4gIDUwJSB7XG4gICAgdHJhbnNmb3JtOiBzY2FsZSgxKSByb3RhdGUoMTgwZGVnKTtcbiAgICBvcGFjaXR5OiAxO1xuICB9XG4gIDEwMCUge1xuICAgIHRyYW5zZm9ybTogc2NhbGUoMC4zNSkgcm90YXRlKDM2MGRlZyk7XG4gICAgb3BhY2l0eTogMC40O1xuICB9XG59XG5cbi8qIEFjY2Vzc2liaWxpdHk6IHJlZHVjZWQgbW90aW9uICovXG5AbWVkaWEgKHByZWZlcnMtcmVkdWNlZC1tb3Rpb246IHJlZHVjZSkge1xuICAub3ZhbC1zcGlubmVyIHtcbiAgICBhbmltYXRpb246IG5vbmU7XG4gIH1cbn1cblxuXG4ubGRzLXJpcHBsZSxcbi5sZHMtcmlwcGxlIGRpdiB7XG4gIGJveC1zaXppbmc6IGJvcmRlci1ib3g7XG4gIFxufVxuLmxkcy1yaXBwbGUge1xuICBkaXNwbGF5OiBpbmxpbmUtYmxvY2s7XG4gIHBvc2l0aW9uOiByZWxhdGl2ZTtcbiAgd2lkdGg6IDgwcHg7XG4gIGhlaWdodDogODBweDtcbn1cbi5sZHMtcmlwcGxlIGRpdiB7XG4gIHBvc2l0aW9uOiBhYnNvbHV0ZTtcbiAgYm9yZGVyOiA0cHggc29saWQgY3VycmVudENvbG9yO1xuICBvcGFjaXR5OiAxO1xuICBib3JkZXItcmFkaXVzOiA1MCU7XG4gIGFuaW1hdGlvbjogbGRzLXJpcHBsZSAxcyBjdWJpYy1iZXppZXIoMCwgMC4yLCAwLjgsIDEpIGluZmluaXRlO1xufVxuLmxkcy1yaXBwbGUgZGl2Om50aC1jaGlsZCgyKSB7XG4gIGFuaW1hdGlvbi1kZWxheTogLTAuNXM7XG59XG5Aa2V5ZnJhbWVzIGxkcy1yaXBwbGUge1xuICAwJSB7XG4gICAgdG9wOiAzNnB4O1xuICAgIGxlZnQ6IDM2cHg7XG4gICAgd2lkdGg6IDhweDtcbiAgICBoZWlnaHQ6IDhweDtcbiAgICBvcGFjaXR5OiAwO1xuICB9XG4gIDQuOSUge1xuICAgIHRvcDogMzZweDtcbiAgICBsZWZ0OiAzNnB4O1xuICAgIHdpZHRoOiA4cHg7XG4gICAgaGVpZ2h0OiA4cHg7XG4gICAgb3BhY2l0eTogMDtcbiAgfVxuICA1JSB7XG4gICAgdG9wOiAzNnB4O1xuICAgIGxlZnQ6IDM2cHg7XG4gICAgd2lkdGg6IDhweDtcbiAgICBoZWlnaHQ6IDhweDtcbiAgICBvcGFjaXR5OiAxO1xuICB9XG4gIDEwMCUge1xuICAgIHRvcDogMDtcbiAgICBsZWZ0OiAwO1xuICAgIHdpZHRoOiA4MHB4O1xuICAgIGhlaWdodDogODBweDtcbiAgICBvcGFjaXR5OiAwO1xuICB9XG59XG5cbiJdLCJzb3VyY2VSb290IjoiIn0= */"]
    });
  }
}

/***/ }),

/***/ 3631:
/*!**********************************************************************************!*\
  !*** ./src/app/shared/components/math-quick-tools/math-quick-tools.component.ts ***!
  \**********************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   MathQuickToolsComponent: () => (/* binding */ MathQuickToolsComponent)
/* harmony export */ });
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @angular/core */ 7580);
/* harmony import */ var _angular_common__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @angular/common */ 316);
/* harmony import */ var _angular_forms__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @angular/forms */ 4456);
/* harmony import */ var _angular_material_icon__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @angular/material/icon */ 3840);
/* harmony import */ var _angular_material_button__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @angular/material/button */ 4175);
/* harmony import */ var _angular_material_tooltip__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @angular/material/tooltip */ 640);
/* harmony import */ var _math_render_math_render_component__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../math-render/math-render.component */ 5233);












const _c0 = ["toolbarElement"];
const _c1 = ["searchInput"];
function MathQuickToolsComponent_div_2_span_11_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](0, "span", 16);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
  }
  if (rf & 2) {
    const ctx_r4 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵnextContext"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵproperty"]("title", "Target: " + ctx_r4.targetLabel);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtextInterpolate1"]("(", ctx_r4.targetLabel, ")");
  }
}
function MathQuickToolsComponent_div_2_span_12_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](0, "span", 17);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](1, "(No input focused)");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
  }
}
function MathQuickToolsComponent_div_2_Template(rf, ctx) {
  if (rf & 1) {
    const _r7 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](0, "div", 5);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵlistener"]("mousedown", function MathQuickToolsComponent_div_2_Template_div_mousedown_0_listener($event) {
      _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵrestoreView"](_r7);
      const ctx_r6 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵresetView"](ctx_r6.onDragStart($event));
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](1, "div", 6)(2, "span", 7)(3, "mat-icon");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](4, "drag_indicator");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]()();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](5, "span", 8);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](6, "\u2211");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](7, "span", 9);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](8, "Math Tools");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](9, "span", 10);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](10, "Alt + M");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtemplate"](11, MathQuickToolsComponent_div_2_span_11_Template, 2, 2, "span", 11);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtemplate"](12, MathQuickToolsComponent_div_2_span_12_Template, 2, 0, "span", 12);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](13, "div", 13)(14, "button", 14);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵlistener"]("click", function MathQuickToolsComponent_div_2_Template_button_click_14_listener($event) {
      _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵrestoreView"](_r7);
      const ctx_r8 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵnextContext"]();
      ctx_r8.toggleMinimize();
      return _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵresetView"]($event.stopPropagation());
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](15, "mat-icon");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](16, "open_in_full");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]()();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](17, "button", 15);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵlistener"]("click", function MathQuickToolsComponent_div_2_Template_button_click_17_listener($event) {
      _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵrestoreView"](_r7);
      const ctx_r9 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵnextContext"]();
      ctx_r9.hideToolbar();
      return _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵresetView"]($event.stopPropagation());
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](18, "mat-icon");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](19, "close");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]()()()();
  }
  if (rf & 2) {
    const ctx_r1 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵnextContext"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵadvance"](11);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵproperty"]("ngIf", ctx_r1.targetLabel);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵproperty"]("ngIf", !ctx_r1.targetLabel);
  }
}
function MathQuickToolsComponent_div_3_div_27_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](0, "div", 55)(1, "mat-icon");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](2, "touch_app");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](3, "span");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](4, "Click inside a Question, Option, or Answer input to insert LaTeX code.");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]()();
  }
}
function MathQuickToolsComponent_div_3_button_34_Template(rf, ctx) {
  if (rf & 1) {
    const _r17 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](0, "button", 56);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵlistener"]("click", function MathQuickToolsComponent_div_3_button_34_Template_button_click_0_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵrestoreView"](_r17);
      const ctx_r16 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵnextContext"](2);
      return _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵresetView"](ctx_r16.searchQuery = "");
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](1, "mat-icon");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](2, "close");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]()();
  }
}
function MathQuickToolsComponent_div_3_div_40_button_1_Template(rf, ctx) {
  if (rf & 1) {
    const _r21 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](0, "button", 59);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵlistener"]("click", function MathQuickToolsComponent_div_3_div_40_button_1_Template_button_click_0_listener() {
      const restoredCtx = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵrestoreView"](_r21);
      const cat_r19 = restoredCtx.$implicit;
      const ctx_r20 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵnextContext"](3);
      return _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵresetView"](ctx_r20.activeCategory = cat_r19.id);
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](1, "span", 60);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](3, "span", 61);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](4);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](5, "span", 62);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](6);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]()();
  }
  if (rf & 2) {
    const cat_r19 = ctx.$implicit;
    const ctx_r18 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵnextContext"](3);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵclassProp"]("active", ctx_r18.activeCategory === cat_r19.id);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵadvance"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtextInterpolate"](cat_r19.icon);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵadvance"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtextInterpolate"](cat_r19.label);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵadvance"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtextInterpolate1"]("(", ctx_r18.getCategoryCount(cat_r19.id), ")");
  }
}
function MathQuickToolsComponent_div_3_div_40_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](0, "div", 57);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtemplate"](1, MathQuickToolsComponent_div_3_div_40_button_1_Template, 7, 5, "button", 58);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
  }
  if (rf & 2) {
    const ctx_r13 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵnextContext"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵproperty"]("ngForOf", ctx_r13.categories);
  }
}
function MathQuickToolsComponent_div_3_button_43_Template(rf, ctx) {
  if (rf & 1) {
    const _r24 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](0, "button", 63);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵlistener"]("click", function MathQuickToolsComponent_div_3_button_43_Template_button_click_0_listener() {
      const restoredCtx = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵrestoreView"](_r24);
      const item_r22 = restoredCtx.$implicit;
      const ctx_r23 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵnextContext"](2);
      return _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵresetView"](ctx_r23.insertItem(item_r22));
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](1, "div", 64);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelement"](2, "app-math-render", 65);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](3, "span", 66);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](4);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]()();
  }
  if (rf & 2) {
    const item_r22 = ctx.$implicit;
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵproperty"]("matTooltip", item_r22.name + " (" + item_r22.latex + ")");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵadvance"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵproperty"]("text", item_r22.displayKaTeX || item_r22.latex);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵadvance"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtextInterpolate"](item_r22.name);
  }
}
function MathQuickToolsComponent_div_3_div_44_Template(rf, ctx) {
  if (rf & 1) {
    const _r26 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](0, "div", 67)(1, "mat-icon");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](2, "search_off");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](3, "p");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](4);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](5, "button", 68);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵlistener"]("click", function MathQuickToolsComponent_div_3_div_44_Template_button_click_5_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵrestoreView"](_r26);
      const ctx_r25 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵnextContext"](2);
      return _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵresetView"](ctx_r25.searchQuery = "");
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](6, "Clear Search");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]()();
  }
  if (rf & 2) {
    const ctx_r15 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵnextContext"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵadvance"](4);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtextInterpolate1"]("No math tools matching \"", ctx_r15.searchQuery, "\"");
  }
}
function MathQuickToolsComponent_div_3_Template(rf, ctx) {
  if (rf & 1) {
    const _r28 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](0, "div", 18)(1, "div", 19);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵlistener"]("mousedown", function MathQuickToolsComponent_div_3_Template_div_mousedown_1_listener($event) {
      _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵrestoreView"](_r28);
      const ctx_r27 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵresetView"](ctx_r27.onDragStart($event));
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](2, "div", 20)(3, "span", 21)(4, "mat-icon");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](5, "drag_indicator");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]()();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](6, "div", 22)(7, "span", 23);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](8, "\u2211");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]()();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](9, "div", 24)(10, "div", 25)(11, "span", 26);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](12, "Math & LaTeX Tools");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](13, "span", 27);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](14, "Alt + M");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](15, "span", 28)(16, "mat-icon");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](17);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](18, "span", 29);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](19);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]()()()()();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](20, "div", 30)(21, "button", 31);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵlistener"]("click", function MathQuickToolsComponent_div_3_Template_button_click_21_listener($event) {
      _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵrestoreView"](_r28);
      const ctx_r29 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵnextContext"]();
      ctx_r29.toggleMinimize();
      return _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵresetView"]($event.stopPropagation());
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](22, "mat-icon");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](23, "close_fullscreen");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]()();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](24, "button", 32);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵlistener"]("click", function MathQuickToolsComponent_div_3_Template_button_click_24_listener($event) {
      _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵrestoreView"](_r28);
      const ctx_r30 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵnextContext"]();
      ctx_r30.hideToolbar();
      return _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵresetView"]($event.stopPropagation());
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](25, "mat-icon");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](26, "close");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]()()()();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtemplate"](27, MathQuickToolsComponent_div_3_div_27_Template, 5, 0, "div", 33);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](28, "div", 34)(29, "div", 35)(30, "mat-icon", 36);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](31, "search");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](32, "input", 37, 38);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵlistener"]("ngModelChange", function MathQuickToolsComponent_div_3_Template_input_ngModelChange_32_listener($event) {
      _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵrestoreView"](_r28);
      const ctx_r31 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵresetView"](ctx_r31.searchQuery = $event);
    })("focus", function MathQuickToolsComponent_div_3_Template_input_focus_32_listener($event) {
      return $event.stopPropagation();
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtemplate"](34, MathQuickToolsComponent_div_3_button_34_Template, 3, 0, "button", 39);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](35, "div", 40)(36, "label", 41)(37, "input", 42);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵlistener"]("ngModelChange", function MathQuickToolsComponent_div_3_Template_input_ngModelChange_37_listener($event) {
      _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵrestoreView"](_r28);
      const ctx_r33 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵresetView"](ctx_r33.autoWrapDollars = $event);
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](38, "span");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](39, "Wrap with $...$");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]()()()();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtemplate"](40, MathQuickToolsComponent_div_3_div_40_Template, 2, 1, "div", 43);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](41, "div", 44)(42, "div", 45);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtemplate"](43, MathQuickToolsComponent_div_3_button_43_Template, 5, 3, "button", 46);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtemplate"](44, MathQuickToolsComponent_div_3_div_44_Template, 7, 1, "div", 47);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](45, "div", 48)(46, "div", 49)(47, "span", 50);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](48, "Delimiters:");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](49, "button", 51);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵlistener"]("click", function MathQuickToolsComponent_div_3_Template_button_click_49_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵrestoreView"](_r28);
      const ctx_r34 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵresetView"](ctx_r34.insertRaw("$", "$", "x"));
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](50, " $ ... $ ");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](51, "button", 52);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵlistener"]("click", function MathQuickToolsComponent_div_3_Template_button_click_51_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵrestoreView"](_r28);
      const ctx_r35 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵresetView"](ctx_r35.insertRaw("$$\n", "\n$$", "f(x)"));
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](52, " $$ ... $$ ");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](53, "button", 53);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵlistener"]("click", function MathQuickToolsComponent_div_3_Template_button_click_53_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵrestoreView"](_r28);
      const ctx_r36 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵresetView"](ctx_r36.insertRaw("\text{", "}", "word"));
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](54, " \\text{...} ");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](55, "button", 54);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵlistener"]("click", function MathQuickToolsComponent_div_3_Template_button_click_55_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵrestoreView"](_r28);
      const ctx_r37 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵresetView"](ctx_r37.insertRaw("mathbf{", "}", "v"));
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](56, " \\mathbf{...} ");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]()()()();
  }
  if (rf & 2) {
    const ctx_r2 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵnextContext"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵadvance"](15);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵclassProp"]("has-target", !!ctx_r2.targetLabel)("no-target", !ctx_r2.targetLabel);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵadvance"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtextInterpolate"](ctx_r2.targetLabel ? "edit" : "info_outline");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵadvance"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtextInterpolate"](ctx_r2.targetLabel ? ctx_r2.targetLabel : "Click any question or option to target");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵadvance"](8);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵproperty"]("ngIf", !ctx_r2.targetElement && ctx_r2.showNoTargetHint);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵadvance"](5);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵproperty"]("ngModel", ctx_r2.searchQuery);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵadvance"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵproperty"]("ngIf", ctx_r2.searchQuery);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵadvance"](3);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵproperty"]("ngModel", ctx_r2.autoWrapDollars);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵadvance"](3);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵproperty"]("ngIf", !ctx_r2.searchQuery.trim());
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵadvance"](3);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵproperty"]("ngForOf", ctx_r2.displayedTools);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵproperty"]("ngIf", ctx_r2.displayedTools.length === 0);
  }
}
function MathQuickToolsComponent_button_4_span_3_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelement"](0, "span", 72);
  }
}
function MathQuickToolsComponent_button_4_Template(rf, ctx) {
  if (rf & 1) {
    const _r40 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](0, "button", 69);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵlistener"]("click", function MathQuickToolsComponent_button_4_Template_button_click_0_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵrestoreView"](_r40);
      const ctx_r39 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵresetView"](ctx_r39.showToolbar());
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](1, "span", 70);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](2, "\u2211");
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtemplate"](3, MathQuickToolsComponent_button_4_span_3_Template, 1, 0, "span", 71);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
  }
  if (rf & 2) {
    const ctx_r3 = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵnextContext"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵadvance"](3);
    _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵproperty"]("ngIf", ctx_r3.targetLabel);
  }
}
class MathQuickToolsComponent {
  constructor() {
    this.targetElement = null;
    this.targetLabel = '';
    this.currentFieldValue = '';
    this.inserted = new _angular_core__WEBPACK_IMPORTED_MODULE_1__.EventEmitter();
    this.isVisible = false;
    this.isMinimized = false;
    this.showNoTargetHint = false;
    this.searchQuery = '';
    this.activeCategory = 'structure';
    this.autoWrapDollars = true;
    // Draggable Coordinates
    this.posX = null;
    this.posY = null;
    this.isDragging = false;
    this.dragStartX = 0;
    this.dragStartY = 0;
    this.initialPosX = 0;
    this.initialPosY = 0;
    this.categories = [{
      id: 'structure',
      label: 'Structure & Blocks',
      icon: '📐'
    }, {
      id: 'algebra',
      label: 'Algebra & Basic',
      icon: '🔢'
    }, {
      id: 'calculus',
      label: 'Calculus & Sums',
      icon: '📈'
    }, {
      id: 'trig',
      label: 'Trigonometry',
      icon: '📐'
    }, {
      id: 'symbols',
      label: 'Symbols & Greek',
      icon: '🔣'
    }];
    this.tools = [
    // ══════════════════════════════════════════════
    // 1. STRUCTURE & BLOCKS
    // ══════════════════════════════════════════════
    {
      id: 'fraction',
      name: 'Fraction',
      latex: '\\frac{a}{b}',
      displayKaTeX: '\\frac{a}{b}',
      category: 'structure',
      wrapTemplate: sel => `\\frac{${sel}}{b}`
    }, {
      id: 'sqrt',
      name: 'Square Root',
      latex: '\\sqrt{x}',
      displayKaTeX: '\\sqrt{x}',
      category: 'structure',
      wrapTemplate: sel => `\\sqrt{${sel}}`
    }, {
      id: 'cbrt',
      name: 'Cube Root',
      latex: '\\sqrt[3]{x}',
      displayKaTeX: '\\sqrt[3]{x}',
      category: 'structure',
      wrapTemplate: sel => `\\sqrt[3]{${sel}}`
    }, {
      id: 'nthroot',
      name: 'N-th Root',
      latex: '\\sqrt[n]{x}',
      displayKaTeX: '\\sqrt[n]{x}',
      category: 'structure',
      wrapTemplate: sel => `\\sqrt[n]{${sel}}`
    }, {
      id: 'power',
      name: 'Exponent / Power',
      latex: 'x^{n}',
      displayKaTeX: 'x^{n}',
      category: 'structure',
      wrapTemplate: sel => `${sel}^{n}`
    }, {
      id: 'subscript',
      name: 'Subscript',
      latex: 'x_{i}',
      displayKaTeX: 'x_{i}',
      category: 'structure',
      wrapTemplate: sel => `${sel}_{i}`
    }, {
      id: 'subsuper',
      name: 'Sub + Super',
      latex: 'x_{i}^{n}',
      displayKaTeX: 'x_{i}^{n}',
      category: 'structure',
      wrapTemplate: sel => `${sel}_{i}^{n}`
    }, {
      id: 'square',
      name: 'Square (x²)',
      latex: 'x^2',
      displayKaTeX: 'x^2',
      category: 'structure',
      wrapTemplate: sel => `(${sel})^2`
    }, {
      id: 'cube',
      name: 'Cube (x³)',
      latex: 'x^3',
      displayKaTeX: 'x^3',
      category: 'structure',
      wrapTemplate: sel => `(${sel})^3`
    }, {
      id: 'abs',
      name: 'Absolute Value',
      latex: '\\left| x \\right|',
      displayKaTeX: '|x|',
      category: 'structure',
      wrapTemplate: sel => `\\left| ${sel} \\right|`
    }, {
      id: 'norm',
      name: 'Norm (||x||)',
      latex: '\\left\\| x \\right\\|',
      displayKaTeX: '\\|x\\|',
      category: 'structure',
      wrapTemplate: sel => `\\left\\| ${sel} \\right\\|`
    }, {
      id: 'parens',
      name: 'Parentheses ( )',
      latex: '\\left( x \\right)',
      displayKaTeX: '(x)',
      category: 'structure',
      wrapTemplate: sel => `\\left( ${sel} \\right)`
    }, {
      id: 'brackets',
      name: 'Brackets [ ]',
      latex: '\\left[ x \\right]',
      displayKaTeX: '[x]',
      category: 'structure',
      wrapTemplate: sel => `\\left[ ${sel} \\right]`
    }, {
      id: 'braces',
      name: 'Braces { }',
      latex: '\\left\\{ x \\right\\}',
      displayKaTeX: '\\{x\\}',
      category: 'structure',
      wrapTemplate: sel => `\\left\\{ ${sel} \\right\\}`
    }, {
      id: 'floor',
      name: 'Floor ⌊x⌋',
      latex: '\\lfloor x \\rfloor',
      displayKaTeX: '\\lfloor x \\rfloor',
      category: 'structure',
      wrapTemplate: sel => `\\lfloor ${sel} \\rfloor`
    }, {
      id: 'ceil',
      name: 'Ceiling ⌈x⌉',
      latex: '\\lceil x \\rceil',
      displayKaTeX: '\\lceil x \\rceil',
      category: 'structure',
      wrapTemplate: sel => `\\lceil ${sel} \\rceil`
    }, {
      id: 'matrix2x2',
      name: '2×2 Matrix',
      latex: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}',
      displayKaTeX: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}',
      category: 'structure'
    }, {
      id: 'matrix3x3',
      name: '3×3 Matrix',
      latex: '\\begin{pmatrix} a & b & c \\\\ d & e & f \\\\ g & h & i \\end{pmatrix}',
      displayKaTeX: '\\begin{pmatrix} a & b & c \\\\ d & e & f \\\\ g & h & i \\end{pmatrix}',
      category: 'structure'
    }, {
      id: 'det2x2',
      name: 'Determinant',
      latex: '\\begin{vmatrix} a & b \\\\ c & d \\end{vmatrix}',
      displayKaTeX: '\\begin{vmatrix} a & b \\\\ c & d \\end{vmatrix}',
      category: 'structure'
    }, {
      id: 'cases',
      name: 'Piecewise / Cases',
      latex: '\\begin{cases} x & x \\ge 0 \\\\ -x & x < 0 \\end{cases}',
      displayKaTeX: '\\begin{cases} x & x \\ge 0 \\\\ -x & x < 0 \\end{cases}',
      category: 'structure'
    }, {
      id: 'vector',
      name: 'Vector (v⃗)',
      latex: '\\vec{v}',
      displayKaTeX: '\\vec{v}',
      category: 'structure',
      wrapTemplate: sel => `\\vec{${sel}}`
    }, {
      id: 'overline',
      name: 'Overline (x̄)',
      latex: '\\overline{x}',
      displayKaTeX: '\\overline{x}',
      category: 'structure',
      wrapTemplate: sel => `\\overline{${sel}}`
    }, {
      id: 'hat',
      name: 'Hat (x̂)',
      latex: '\\hat{x}',
      displayKaTeX: '\\hat{x}',
      category: 'structure',
      wrapTemplate: sel => `\\hat{${sel}}`
    }, {
      id: 'dot',
      name: 'Dot (ẋ)',
      latex: '\\dot{x}',
      displayKaTeX: '\\dot{x}',
      category: 'structure',
      wrapTemplate: sel => `\\dot{${sel}}`
    }, {
      id: 'ddot',
      name: 'Double Dot (ẍ)',
      latex: '\\ddot{x}',
      displayKaTeX: '\\ddot{x}',
      category: 'structure',
      wrapTemplate: sel => `\\ddot{${sel}}`
    },
    // ══════════════════════════════════════════════
    // 2. ALGEBRA & BASIC
    // ══════════════════════════════════════════════
    {
      id: 'pm',
      name: 'Plus/Minus',
      latex: '\\pm',
      displayKaTeX: '\\pm',
      category: 'algebra'
    }, {
      id: 'mp',
      name: 'Minus/Plus',
      latex: '\\mp',
      displayKaTeX: '\\mp',
      category: 'algebra'
    }, {
      id: 'times',
      name: 'Multiplication (×)',
      latex: '\\times',
      displayKaTeX: '\\times',
      category: 'algebra'
    }, {
      id: 'cdot',
      name: 'Dot Product (·)',
      latex: '\\cdot',
      displayKaTeX: '\\cdot',
      category: 'algebra'
    }, {
      id: 'div',
      name: 'Division (÷)',
      latex: '\\div',
      displayKaTeX: '\\div',
      category: 'algebra'
    }, {
      id: 'neq',
      name: 'Not Equal (≠)',
      latex: '\\neq',
      displayKaTeX: '\\neq',
      category: 'algebra'
    }, {
      id: 'le',
      name: 'Less or Equal (≤)',
      latex: '\\le',
      displayKaTeX: '\\le',
      category: 'algebra'
    }, {
      id: 'ge',
      name: 'Greater or Equal (≥)',
      latex: '\\ge',
      displayKaTeX: '\\ge',
      category: 'algebra'
    }, {
      id: 'll',
      name: 'Much Less (≪)',
      latex: '\\ll',
      displayKaTeX: '\\ll',
      category: 'algebra'
    }, {
      id: 'gg',
      name: 'Much Greater (≫)',
      latex: '\\gg',
      displayKaTeX: '\\gg',
      category: 'algebra'
    }, {
      id: 'approx',
      name: 'Approximately (≈)',
      latex: '\\approx',
      displayKaTeX: '\\approx',
      category: 'algebra'
    }, {
      id: 'equiv',
      name: 'Equivalent (≡)',
      latex: '\\equiv',
      displayKaTeX: '\\equiv',
      category: 'algebra'
    }, {
      id: 'propto',
      name: 'Proportional (∝)',
      latex: '\\propto',
      displayKaTeX: '\\propto',
      category: 'algebra'
    }, {
      id: 'infty',
      name: 'Infinity (∞)',
      latex: '\\infty',
      displayKaTeX: '\\infty',
      category: 'algebra'
    }, {
      id: 'factorial',
      name: 'Factorial (n!)',
      latex: 'n!',
      displayKaTeX: 'n!',
      category: 'algebra'
    }, {
      id: 'binom',
      name: 'Binomial (n choose k)',
      latex: '\\binom{n}{k}',
      displayKaTeX: '\\binom{n}{k}',
      category: 'algebra'
    }, {
      id: 'ln',
      name: 'Natural Log ln(x)',
      latex: '\\ln(x)',
      displayKaTeX: '\\ln(x)',
      category: 'algebra'
    }, {
      id: 'log10',
      name: 'Log base 10',
      latex: '\\log_{10}(x)',
      displayKaTeX: '\\log_{10}(x)',
      category: 'algebra'
    }, {
      id: 'logb',
      name: 'Log base b',
      latex: '\\log_{b}(x)',
      displayKaTeX: '\\log_{b}(x)',
      category: 'algebra'
    }, {
      id: 'exp',
      name: 'Exponential (eˣ)',
      latex: 'e^{x}',
      displayKaTeX: 'e^{x}',
      category: 'algebra'
    }, {
      id: 'quadratic',
      name: 'Quadratic Formula',
      latex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
      displayKaTeX: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
      category: 'algebra'
    },
    // ══════════════════════════════════════════════
    // 3. CALCULUS & SUMS
    // ══════════════════════════════════════════════
    {
      id: 'def_integral',
      name: 'Definite Integral',
      latex: '\\int_{a}^{b} f(x) \\, dx',
      displayKaTeX: '\\int_{a}^{b} f(x) \\, dx',
      category: 'calculus'
    }, {
      id: 'indef_integral',
      name: 'Indefinite Integral',
      latex: '\\int f(x) \\, dx',
      displayKaTeX: '\\int f(x) \\, dx',
      category: 'calculus'
    }, {
      id: 'double_integral',
      name: 'Double Integral',
      latex: '\\iint f(x,y) \\, dx \\, dy',
      displayKaTeX: '\\iint f(x,y) \\, dx \\, dy',
      category: 'calculus'
    }, {
      id: 'contour_integral',
      name: 'Contour Integral',
      latex: '\\oint f(z) \\, dz',
      displayKaTeX: '\\oint f(z) \\, dz',
      category: 'calculus'
    }, {
      id: 'derivative',
      name: 'Derivative (df/dx)',
      latex: '\\frac{df}{dx}',
      displayKaTeX: '\\frac{df}{dx}',
      category: 'calculus'
    }, {
      id: 'second_derivative',
      name: 'Second Derivative',
      latex: '\\frac{d^2f}{dx^2}',
      displayKaTeX: '\\frac{d^2f}{dx^2}',
      category: 'calculus'
    }, {
      id: 'partial_derivative',
      name: 'Partial Derivative',
      latex: '\\frac{\\partial f}{\\partial x}',
      displayKaTeX: '\\frac{\\partial f}{\\partial x}',
      category: 'calculus'
    }, {
      id: 'summation',
      name: 'Summation (∑)',
      latex: '\\sum_{i=1}^{n} x_i',
      displayKaTeX: '\\sum_{i=1}^{n} x_i',
      category: 'calculus'
    }, {
      id: 'sum_infty',
      name: 'Infinite Sum (∑ to ∞)',
      latex: '\\sum_{n=1}^{\\infty} a_n',
      displayKaTeX: '\\sum_{n=1}^{\\infty} a_n',
      category: 'calculus'
    }, {
      id: 'product',
      name: 'Product (∏)',
      latex: '\\prod_{i=1}^{n} x_i',
      displayKaTeX: '\\prod_{i=1}^{n} x_i',
      category: 'calculus'
    }, {
      id: 'limit_a',
      name: 'Limit (x → a)',
      latex: '\\lim_{x \\to a} f(x)',
      displayKaTeX: '\\lim_{x \\to a} f(x)',
      category: 'calculus'
    }, {
      id: 'limit_infty',
      name: 'Limit (x → ∞)',
      latex: '\\lim_{x \\to \\infty} f(x)',
      displayKaTeX: '\\lim_{x \\to \\infty} f(x)',
      category: 'calculus'
    }, {
      id: 'partial',
      name: 'Partial (∂)',
      latex: '\\partial',
      displayKaTeX: '\\partial',
      category: 'calculus'
    }, {
      id: 'nabla',
      name: 'Nabla / Grad (∇)',
      latex: '\\nabla',
      displayKaTeX: '\\nabla',
      category: 'calculus'
    }, {
      id: 'delta_cap',
      name: 'Delta (Δ)',
      latex: '\\Delta',
      displayKaTeX: '\\Delta',
      category: 'calculus'
    }, {
      id: 'prime',
      name: 'Prime f\'(x)',
      latex: "f'(x)",
      displayKaTeX: "f'(x)",
      category: 'calculus'
    }, {
      id: 'dbl_prime',
      name: 'Double Prime f\'\'(x)',
      latex: "f''(x)",
      displayKaTeX: "f''(x)",
      category: 'calculus'
    },
    // ══════════════════════════════════════════════
    // 4. TRIGONOMETRY
    // ══════════════════════════════════════════════
    {
      id: 'sin',
      name: 'Sine sin(θ)',
      latex: '\\sin(\\theta)',
      displayKaTeX: '\\sin(\\theta)',
      category: 'trig'
    }, {
      id: 'cos',
      name: 'Cosine cos(θ)',
      latex: '\\cos(\\theta)',
      displayKaTeX: '\\cos(\\theta)',
      category: 'trig'
    }, {
      id: 'tan',
      name: 'Tangent tan(θ)',
      latex: '\\tan(\\theta)',
      displayKaTeX: '\\tan(\\theta)',
      category: 'trig'
    }, {
      id: 'csc',
      name: 'Cosecant csc(θ)',
      latex: '\\csc(\\theta)',
      displayKaTeX: '\\csc(\\theta)',
      category: 'trig'
    }, {
      id: 'sec',
      name: 'Secant sec(θ)',
      latex: '\\sec(\\theta)',
      displayKaTeX: '\\sec(\\theta)',
      category: 'trig'
    }, {
      id: 'cot',
      name: 'Cotangent cot(θ)',
      latex: '\\cot(\\theta)',
      displayKaTeX: '\\cot(\\theta)',
      category: 'trig'
    }, {
      id: 'arcsin',
      name: 'Arc-sine arcsin(x)',
      latex: '\\arcsin(x)',
      displayKaTeX: '\\arcsin(x)',
      category: 'trig'
    }, {
      id: 'arccos',
      name: 'Arc-cosine arccos(x)',
      latex: '\\arccos(x)',
      displayKaTeX: '\\arccos(x)',
      category: 'trig'
    }, {
      id: 'arctan',
      name: 'Arc-tangent arctan(x)',
      latex: '\\arctan(x)',
      displayKaTeX: '\\arctan(x)',
      category: 'trig'
    }, {
      id: 'sinh',
      name: 'Hyperbolic sinh(x)',
      latex: '\\sinh(x)',
      displayKaTeX: '\\sinh(x)',
      category: 'trig'
    }, {
      id: 'cosh',
      name: 'Hyperbolic cosh(x)',
      latex: '\\cosh(x)',
      displayKaTeX: '\\cosh(x)',
      category: 'trig'
    }, {
      id: 'tanh',
      name: 'Hyperbolic tanh(x)',
      latex: '\\tanh(x)',
      displayKaTeX: '\\tanh(x)',
      category: 'trig'
    }, {
      id: 'degree',
      name: 'Degree (90°)',
      latex: '90^{\\circ}',
      displayKaTeX: '90^{\\circ}',
      category: 'trig'
    }, {
      id: 'angle',
      name: 'Angle (∠ABC)',
      latex: '\\angle ABC',
      displayKaTeX: '\\angle ABC',
      category: 'trig'
    }, {
      id: 'pythagoras_trig',
      name: 'Pythagorean Identity',
      latex: '\\sin^2(\\theta) + \\cos^2(\\theta) = 1',
      displayKaTeX: '\\sin^2(\\theta) + \\cos^2(\\theta) = 1',
      category: 'trig'
    },
    // ══════════════════════════════════════════════
    // 5. SYMBOLS & GREEK
    // ══════════════════════════════════════════════
    {
      id: 'alpha',
      name: 'Alpha (α)',
      latex: '\\alpha',
      displayKaTeX: '\\alpha',
      category: 'symbols'
    }, {
      id: 'beta',
      name: 'Beta (β)',
      latex: '\\beta',
      displayKaTeX: '\\beta',
      category: 'symbols'
    }, {
      id: 'gamma',
      name: 'Gamma (γ)',
      latex: '\\gamma',
      displayKaTeX: '\\gamma',
      category: 'symbols'
    }, {
      id: 'delta',
      name: 'Delta (δ)',
      latex: '\\delta',
      displayKaTeX: '\\delta',
      category: 'symbols'
    }, {
      id: 'epsilon',
      name: 'Epsilon (ε)',
      latex: '\\epsilon',
      displayKaTeX: '\\epsilon',
      category: 'symbols'
    }, {
      id: 'zeta',
      name: 'Zeta (ζ)',
      latex: '\\zeta',
      displayKaTeX: '\\zeta',
      category: 'symbols'
    }, {
      id: 'eta',
      name: 'Eta (η)',
      latex: '\\eta',
      displayKaTeX: '\\eta',
      category: 'symbols'
    }, {
      id: 'theta',
      name: 'Theta (θ)',
      latex: '\\theta',
      displayKaTeX: '\\theta',
      category: 'symbols'
    }, {
      id: 'iota',
      name: 'Iota (ι)',
      latex: '\\iota',
      displayKaTeX: '\\iota',
      category: 'symbols'
    }, {
      id: 'kappa',
      name: 'Kappa (κ)',
      latex: '\\kappa',
      displayKaTeX: '\\kappa',
      category: 'symbols'
    }, {
      id: 'lambda',
      name: 'Lambda (λ)',
      latex: '\\lambda',
      displayKaTeX: '\\lambda',
      category: 'symbols'
    }, {
      id: 'mu',
      name: 'Mu (μ)',
      latex: '\\mu',
      displayKaTeX: '\\mu',
      category: 'symbols'
    }, {
      id: 'nu',
      name: 'Nu (ν)',
      latex: '\\nu',
      displayKaTeX: '\\nu',
      category: 'symbols'
    }, {
      id: 'xi',
      name: 'Xi (ξ)',
      latex: '\\xi',
      displayKaTeX: '\\xi',
      category: 'symbols'
    }, {
      id: 'pi',
      name: 'Pi (π)',
      latex: '\\pi',
      displayKaTeX: '\\pi',
      category: 'symbols'
    }, {
      id: 'rho',
      name: 'Rho (ρ)',
      latex: '\\rho',
      displayKaTeX: '\\rho',
      category: 'symbols'
    }, {
      id: 'sigma',
      name: 'Sigma (σ)',
      latex: '\\sigma',
      displayKaTeX: '\\sigma',
      category: 'symbols'
    }, {
      id: 'tau',
      name: 'Tau (τ)',
      latex: '\\tau',
      displayKaTeX: '\\tau',
      category: 'symbols'
    }, {
      id: 'phi',
      name: 'Phi (φ)',
      latex: '\\phi',
      displayKaTeX: '\\phi',
      category: 'symbols'
    }, {
      id: 'chi',
      name: 'Chi (χ)',
      latex: '\\chi',
      displayKaTeX: '\\chi',
      category: 'symbols'
    }, {
      id: 'psi',
      name: 'Psi (ψ)',
      latex: '\\psi',
      displayKaTeX: '\\psi',
      category: 'symbols'
    }, {
      id: 'omega',
      name: 'Omega (ω)',
      latex: '\\omega',
      displayKaTeX: '\\omega',
      category: 'symbols'
    },
    // Uppercase Greek
    {
      id: 'Gamma',
      name: 'Gamma (Γ)',
      latex: '\\Gamma',
      displayKaTeX: '\\Gamma',
      category: 'symbols'
    }, {
      id: 'Delta',
      name: 'Delta (Δ)',
      latex: '\\Delta',
      displayKaTeX: '\\Delta',
      category: 'symbols'
    }, {
      id: 'Theta',
      name: 'Theta (Θ)',
      latex: '\\Theta',
      displayKaTeX: '\\Theta',
      category: 'symbols'
    }, {
      id: 'Lambda',
      name: 'Lambda (Λ)',
      latex: '\\Lambda',
      displayKaTeX: '\\Lambda',
      category: 'symbols'
    }, {
      id: 'Xi',
      name: 'Xi (Ξ)',
      latex: '\\Xi',
      displayKaTeX: '\\Xi',
      category: 'symbols'
    }, {
      id: 'Pi',
      name: 'Pi (Π)',
      latex: '\\Pi',
      displayKaTeX: '\\Pi',
      category: 'symbols'
    }, {
      id: 'Sigma',
      name: 'Sigma (Σ)',
      latex: '\\Sigma',
      displayKaTeX: '\\Sigma',
      category: 'symbols'
    }, {
      id: 'Phi',
      name: 'Phi (Φ)',
      latex: '\\Phi',
      displayKaTeX: '\\Phi',
      category: 'symbols'
    }, {
      id: 'Psi',
      name: 'Psi (Ψ)',
      latex: '\\Psi',
      displayKaTeX: '\\Psi',
      category: 'symbols'
    }, {
      id: 'Omega',
      name: 'Omega (Ω)',
      latex: '\\Omega',
      displayKaTeX: '\\Omega',
      category: 'symbols'
    },
    // Sets & Logic
    {
      id: 'in',
      name: 'Element of (∈)',
      latex: '\\in',
      displayKaTeX: '\\in',
      category: 'symbols'
    }, {
      id: 'notin',
      name: 'Not in (∉)',
      latex: '\\notin',
      displayKaTeX: '\\notin',
      category: 'symbols'
    }, {
      id: 'subset',
      name: 'Subset (⊂)',
      latex: '\\subset',
      displayKaTeX: '\\subset',
      category: 'symbols'
    }, {
      id: 'subseteq',
      name: 'Subset or equal (⊆)',
      latex: '\\subseteq',
      displayKaTeX: '\\subseteq',
      category: 'symbols'
    }, {
      id: 'cup',
      name: 'Union (∪)',
      latex: '\\cup',
      displayKaTeX: '\\cup',
      category: 'symbols'
    }, {
      id: 'cap',
      name: 'Intersection (∩)',
      latex: '\\cap',
      displayKaTeX: '\\cap',
      category: 'symbols'
    }, {
      id: 'emptyset',
      name: 'Empty Set (∅)',
      latex: '\\emptyset',
      displayKaTeX: '\\emptyset',
      category: 'symbols'
    }, {
      id: 'reals',
      name: 'Real Numbers (ℝ)',
      latex: '\\mathbb{R}',
      displayKaTeX: '\\mathbb{R}',
      category: 'symbols'
    }, {
      id: 'naturals',
      name: 'Naturals (ℕ)',
      latex: '\\mathbb{N}',
      displayKaTeX: '\\mathbb{N}',
      category: 'symbols'
    }, {
      id: 'integers',
      name: 'Integers (ℤ)',
      latex: '\\mathbb{Z}',
      displayKaTeX: '\\mathbb{Z}',
      category: 'symbols'
    }, {
      id: 'complex',
      name: 'Complex (ℂ)',
      latex: '\\mathbb{C}',
      displayKaTeX: '\\mathbb{C}',
      category: 'symbols'
    }, {
      id: 'rationals',
      name: 'Rationals (ℚ)',
      latex: '\\mathbb{Q}',
      displayKaTeX: '\\mathbb{Q}',
      category: 'symbols'
    }, {
      id: 'forall',
      name: 'For all (∀)',
      latex: '\\forall',
      displayKaTeX: '\\forall',
      category: 'symbols'
    }, {
      id: 'exists',
      name: 'Exists (∃)',
      latex: '\\exists',
      displayKaTeX: '\\exists',
      category: 'symbols'
    }, {
      id: 'nexists',
      name: 'Not exists (∄)',
      latex: '\\nexists',
      displayKaTeX: '\\nexists',
      category: 'symbols'
    }, {
      id: 'implies',
      name: 'Implies (⇒)',
      latex: '\\implies',
      displayKaTeX: '\\implies',
      category: 'symbols'
    }, {
      id: 'iff',
      name: 'If and only if (⟺)',
      latex: '\\iff',
      displayKaTeX: '\\iff',
      category: 'symbols'
    }, {
      id: 'therefore',
      name: 'Therefore (∴)',
      latex: '\\therefore',
      displayKaTeX: '\\therefore',
      category: 'symbols'
    }, {
      id: 'because',
      name: 'Because (∵)',
      latex: '\\because',
      displayKaTeX: '\\because',
      category: 'symbols'
    },
    // Arrows
    {
      id: 'to_arrow',
      name: 'Right Arrow (→)',
      latex: '\\to',
      displayKaTeX: '\\to',
      category: 'symbols'
    }, {
      id: 'leftarrow',
      name: 'Left Arrow (←)',
      latex: '\\leftarrow',
      displayKaTeX: '\\leftarrow',
      category: 'symbols'
    }, {
      id: 'leftrightarrow',
      name: 'Bidirectional (↔)',
      latex: '\\leftrightarrow',
      displayKaTeX: '\\leftrightarrow',
      category: 'symbols'
    }, {
      id: 'uparrow',
      name: 'Up Arrow (↑)',
      latex: '\\uparrow',
      displayKaTeX: '\\uparrow',
      category: 'symbols'
    }, {
      id: 'downarrow',
      name: 'Down Arrow (↓)',
      latex: '\\downarrow',
      displayKaTeX: '\\downarrow',
      category: 'symbols'
    }, {
      id: 'mapsto',
      name: 'Maps to (↦)',
      latex: '\\mapsto',
      displayKaTeX: '\\mapsto',
      category: 'symbols'
    }];
  }
  ngOnInit() {
    // Initial default top-right position
    if (typeof window !== 'undefined') {
      const screenWidth = window.innerWidth;
      const toolbarWidth = 704; // 44rem
      this.posX = Math.max(20, screenWidth - toolbarWidth - 30);
      this.posY = 110;
    }
  }
  ngOnChanges(changes) {
    if (changes['targetElement'] && this.targetElement) {
      this.showNoTargetHint = false;
    }
  }
  get displayedTools() {
    const q = (this.searchQuery || '').trim().toLowerCase();
    if (!q) {
      return this.tools.filter(t => t.category === this.activeCategory);
    }
    return this.tools.filter(t => {
      const name = t.name.toLowerCase();
      const latex = t.latex.toLowerCase();
      const cat = t.category.toLowerCase();
      return name.includes(q) || latex.includes(q) || cat.includes(q);
    });
  }
  getCategoryCount(categoryId) {
    return this.tools.filter(t => t.category === categoryId).length;
  }
  insertItem(item) {
    const target = this.targetElement;
    if (!target) {
      this.showNoTargetHint = true;
      return;
    }
    this.showNoTargetHint = false;
    let snippet = item.latex;
    target.focus();
    const start = target.selectionStart ?? target.value.length;
    const end = target.selectionEnd ?? target.value.length;
    const selectedText = target.value.substring(start, end);
    let textToInsert = snippet;
    if (selectedText && item.wrapTemplate) {
      textToInsert = item.wrapTemplate(selectedText);
    }
    if (this.autoWrapDollars && !textToInsert.startsWith('$') && !textToInsert.startsWith('\\begin{')) {
      textToInsert = `$ ${textToInsert} $`;
    }
    const before = target.value.substring(0, start);
    const after = target.value.substring(end);
    target.value = before + textToInsert + after;
    // Dispatch native input & change events for Angular two-way binding
    target.dispatchEvent(new Event('input', {
      bubbles: true
    }));
    target.dispatchEvent(new Event('change', {
      bubbles: true
    }));
    // Set cursor position after inserted snippet
    const newCursor = start + textToInsert.length;
    try {
      target.setSelectionRange(newCursor, newCursor);
      target.focus();
    } catch (e) {}
    this.inserted.emit({
      latex: textToInsert,
      targetElement: target
    });
  }
  insertRaw(prefix, suffix, defaultText = '') {
    const target = this.targetElement;
    if (!target) {
      this.showNoTargetHint = true;
      return;
    }
    this.showNoTargetHint = false;
    target.focus();
    const start = target.selectionStart ?? target.value.length;
    const end = target.selectionEnd ?? target.value.length;
    const selectedText = target.value.substring(start, end) || defaultText;
    const insertion = prefix + selectedText + suffix;
    const before = target.value.substring(0, start);
    const after = target.value.substring(end);
    target.value = before + insertion + after;
    target.dispatchEvent(new Event('input', {
      bubbles: true
    }));
    target.dispatchEvent(new Event('change', {
      bubbles: true
    }));
    const newCursor = start + insertion.length;
    try {
      target.setSelectionRange(newCursor, newCursor);
      target.focus();
    } catch (e) {}
    this.inserted.emit({
      latex: insertion,
      targetElement: target
    });
  }
  // ══════════════════════════════════════════════
  // Toolbar Window Controls & Draggability
  // ══════════════════════════════════════════════
  toggleMinimize() {
    this.isMinimized = !this.isMinimized;
  }
  hideToolbar() {
    this.isVisible = false;
  }
  showToolbar() {
    this.isVisible = true;
    this.isMinimized = false;
  }
  bringToFront() {
    // Keep above other elements
  }
  onDragStart(event) {
    // Only allow left mouse click dragging
    if (event.button !== 0) return;
    this.isDragging = true;
    this.dragStartX = event.clientX;
    this.dragStartY = event.clientY;
    const rect = this.toolbarElement?.nativeElement?.getBoundingClientRect();
    if (rect) {
      this.initialPosX = rect.left;
      this.initialPosY = rect.top;
      this.posX = rect.left;
      this.posY = rect.top;
    }
    event.preventDefault();
  }
  onMouseMove(event) {
    if (!this.isDragging) return;
    const deltaX = event.clientX - this.dragStartX;
    const deltaY = event.clientY - this.dragStartY;
    const newX = this.initialPosX + deltaX;
    const newY = this.initialPosY + deltaY;
    // Viewport bounding clamp
    const toolbarWidth = this.toolbarElement?.nativeElement?.offsetWidth || 300;
    const toolbarHeight = this.toolbarElement?.nativeElement?.offsetHeight || 100;
    const maxX = Math.max(0, window.innerWidth - toolbarWidth - 10);
    const maxY = Math.max(0, window.innerHeight - toolbarHeight - 10);
    this.posX = Math.min(Math.max(10, newX), maxX);
    this.posY = Math.min(Math.max(10, newY), maxY);
  }
  onMouseUp() {
    this.isDragging = false;
  }
  onGlobalKeyDown(event) {
    // Alt + M or Alt + m shortcut to toggle Math Quick Tools
    if (event.altKey && (event.key === 'm' || event.key === 'M' || event.code === 'KeyM')) {
      event.preventDefault();
      this.toggleToolbarWithShortcut();
    }
  }
  toggleToolbarWithShortcut() {
    if (!this.isVisible) {
      this.isVisible = true;
      this.isMinimized = false;
      setTimeout(() => {
        this.searchInputElement?.nativeElement?.focus();
      }, 50);
    } else if (this.isMinimized) {
      this.isMinimized = false;
      setTimeout(() => {
        this.searchInputElement?.nativeElement?.focus();
      }, 50);
    } else {
      // If already open and expanded, minimize
      this.isMinimized = true;
    }
  }
  static {
    this.ɵfac = function MathQuickToolsComponent_Factory(t) {
      return new (t || MathQuickToolsComponent)();
    };
  }
  static {
    this.ɵcmp = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵdefineComponent"]({
      type: MathQuickToolsComponent,
      selectors: [["app-math-quick-tools"]],
      viewQuery: function MathQuickToolsComponent_Query(rf, ctx) {
        if (rf & 1) {
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵviewQuery"](_c0, 5);
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵviewQuery"](_c1, 5);
        }
        if (rf & 2) {
          let _t;
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵqueryRefresh"](_t = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵloadQuery"]()) && (ctx.toolbarElement = _t.first);
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵqueryRefresh"](_t = _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵloadQuery"]()) && (ctx.searchInputElement = _t.first);
        }
      },
      hostBindings: function MathQuickToolsComponent_HostBindings(rf, ctx) {
        if (rf & 1) {
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵlistener"]("mousemove", function MathQuickToolsComponent_mousemove_HostBindingHandler($event) {
            return ctx.onMouseMove($event);
          }, false, _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵresolveDocument"])("mouseup", function MathQuickToolsComponent_mouseup_HostBindingHandler() {
            return ctx.onMouseUp();
          }, false, _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵresolveDocument"])("keydown", function MathQuickToolsComponent_keydown_HostBindingHandler($event) {
            return ctx.onGlobalKeyDown($event);
          }, false, _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵresolveWindow"]);
        }
      },
      inputs: {
        targetElement: "targetElement",
        targetLabel: "targetLabel",
        currentFieldValue: "currentFieldValue",
        isVisible: "isVisible"
      },
      outputs: {
        inserted: "inserted"
      },
      standalone: true,
      features: [_angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵNgOnChangesFeature"], _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵStandaloneFeature"]],
      decls: 5,
      vars: 17,
      consts: [["role", "region", "aria-label", "Floating Math Tools Toolbar", 1, "draggable-math-toolbar", 3, "mousedown"], ["toolbarElement", ""], ["class", "minimized-bar", "matTooltip", "Click or press Alt + M to expand Math Tools", 3, "mousedown", 4, "ngIf"], ["class", "toolbar-body", 4, "ngIf"], ["type", "button", "class", "reopen-math-tools-btn", "matTooltip", "Math Tools (Alt + M)", "aria-label", "Math Tools (Alt + M)", 3, "click", 4, "ngIf"], ["matTooltip", "Click or press Alt + M to expand Math Tools", 1, "minimized-bar", 3, "mousedown"], [1, "minimized-content"], ["title", "Drag to move", 1, "drag-grip"], [1, "math-symbol-badge"], [1, "min-title"], [1, "shortcut-tag"], ["class", "min-target", 3, "title", 4, "ngIf"], ["class", "min-no-target", 4, "ngIf"], [1, "min-actions"], ["type", "button", "matTooltip", "Expand Math Tools (Alt + M)", "title", "Expand Math Tools", 1, "tool-ctrl-btn", 3, "click"], ["type", "button", "matTooltip", "Close Toolbar", "title", "Close Toolbar", 1, "tool-ctrl-btn", "close", 3, "click"], [1, "min-target", 3, "title"], [1, "min-no-target"], [1, "toolbar-body"], [1, "toolbar-header", 3, "mousedown"], [1, "header-left"], ["title", "Drag toolbar to move", 1, "drag-grip"], ["matTooltip", "Math & LaTeX Tools (Shortcut: Alt + M)", 1, "panel-icon-badge"], [1, "symbol-icon"], [1, "panel-title-group"], [1, "panel-title-row"], [1, "panel-title"], ["matTooltip", "Press Alt + M to toggle toolbar", 1, "header-shortcut-pill"], [1, "target-badge"], [1, "badge-text"], [1, "header-actions"], ["type", "button", "matTooltip", "Minimize Toolbar (Alt + M)", "title", "Minimize Toolbar (Alt + M)", "aria-label", "Minimize", 1, "tool-ctrl-btn", 3, "click"], ["type", "button", "matTooltip", "Hide Toolbar (Alt + M to reopen)", "title", "Hide Toolbar", "aria-label", "Close", 1, "tool-ctrl-btn", "close", 3, "click"], ["class", "no-target-banner", 4, "ngIf"], [1, "toolbar-search-row"], [1, "search-box"], [1, "search-icon"], ["type", "text", "placeholder", "Search math symbols (frac, sqrt, matrix, int, theta)...", "aria-label", "Search math symbols", 1, "search-input", 3, "ngModel", "ngModelChange", "focus"], ["searchInput", ""], ["type", "button", "class", "clear-search-btn", 3, "click", 4, "ngIf"], [1, "toolbar-options"], ["title", "Automatically enclose inserted LaTeX with $ ... $ for KaTeX math rendering", 1, "toggle-label"], ["type", "checkbox", 3, "ngModel", "ngModelChange"], ["class", "category-tabs", 4, "ngIf"], [1, "tools-container", "custom-scrollbar"], [1, "tools-grid"], ["type", "button", "class", "math-tool-btn", "matTooltipPosition", "above", 3, "matTooltip", "click", 4, "ngFor", "ngForOf"], ["class", "empty-results", 4, "ngIf"], [1, "toolbar-footer"], [1, "quick-helpers"], [1, "quick-label"], ["type", "button", "matTooltip", "Inline Math ($ ... $)", 1, "quick-tag-btn", 3, "click"], ["type", "button", "matTooltip", "Block Display Math ($$ ... $$)", 1, "quick-tag-btn", 3, "click"], ["type", "button", "matTooltip", "Plain text inside formula", 1, "quick-tag-btn", 3, "click"], ["type", "button", "matTooltip", "Bold math font", 1, "quick-tag-btn", 3, "click"], [1, "no-target-banner"], ["type", "button", 1, "clear-search-btn", 3, "click"], [1, "category-tabs"], ["type", "button", "class", "tab-btn", 3, "active", "click", 4, "ngFor", "ngForOf"], ["type", "button", 1, "tab-btn", 3, "click"], [1, "tab-icon"], [1, "tab-label"], [1, "tab-count"], ["type", "button", "matTooltipPosition", "above", 1, "math-tool-btn", 3, "matTooltip", "click"], [1, "tool-preview"], [3, "text"], [1, "tool-name"], [1, "empty-results"], ["type", "button", 1, "btn-reset-search", 3, "click"], ["type", "button", "matTooltip", "Math Tools (Alt + M)", "aria-label", "Math Tools (Alt + M)", 1, "reopen-math-tools-btn", 3, "click"], [1, "bubble-symbol"], ["class", "bubble-target-dot", "title", "Target active", 4, "ngIf"], ["title", "Target active", 1, "bubble-target-dot"]],
      template: function MathQuickToolsComponent_Template(rf, ctx) {
        if (rf & 1) {
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](0, "div", 0, 1);
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵlistener"]("mousedown", function MathQuickToolsComponent_Template_div_mousedown_0_listener() {
            return ctx.bringToFront();
          });
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtemplate"](2, MathQuickToolsComponent_div_2_Template, 20, 2, "div", 2);
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtemplate"](3, MathQuickToolsComponent_div_3_Template, 57, 13, "div", 3);
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtemplate"](4, MathQuickToolsComponent_button_4_Template, 4, 1, "button", 4);
        }
        if (rf & 2) {
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵstyleProp"]("left", ctx.posX, "px")("top", ctx.posY, "px")("right", ctx.posX !== null ? "auto" : "20px")("bottom", ctx.posY !== null ? "auto" : "auto");
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵclassProp"]("minimized", ctx.isMinimized)("hidden", !ctx.isVisible)("is-dragging", ctx.isDragging);
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵadvance"](2);
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵproperty"]("ngIf", ctx.isMinimized);
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵproperty"]("ngIf", !ctx.isMinimized);
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵproperty"]("ngIf", !ctx.isVisible);
        }
      },
      dependencies: [_angular_common__WEBPACK_IMPORTED_MODULE_2__.CommonModule, _angular_common__WEBPACK_IMPORTED_MODULE_2__.NgForOf, _angular_common__WEBPACK_IMPORTED_MODULE_2__.NgIf, _angular_forms__WEBPACK_IMPORTED_MODULE_3__.FormsModule, _angular_forms__WEBPACK_IMPORTED_MODULE_3__.DefaultValueAccessor, _angular_forms__WEBPACK_IMPORTED_MODULE_3__.CheckboxControlValueAccessor, _angular_forms__WEBPACK_IMPORTED_MODULE_3__.NgControlStatus, _angular_forms__WEBPACK_IMPORTED_MODULE_3__.NgModel, _angular_material_icon__WEBPACK_IMPORTED_MODULE_4__.MatIconModule, _angular_material_icon__WEBPACK_IMPORTED_MODULE_4__.MatIcon, _angular_material_button__WEBPACK_IMPORTED_MODULE_5__.MatButtonModule, _angular_material_tooltip__WEBPACK_IMPORTED_MODULE_6__.MatTooltipModule, _angular_material_tooltip__WEBPACK_IMPORTED_MODULE_6__.MatTooltip, _math_render_math_render_component__WEBPACK_IMPORTED_MODULE_0__.MathRenderComponent],
      styles: ["\n\n.draggable-math-toolbar[_ngcontent-%COMP%] {\n  position: fixed;\n  z-index: 10050;\n  width: 44rem;\n  max-width: calc(100vw - 2rem);\n  background: var(--bg-1, #ffffff);\n  border: 1px solid var(--theme-3-border, #cbd5e1);\n  border-radius: 0.875rem;\n  box-shadow: 0 16px 36px -8px rgba(15, 23, 42, 0.25), 0 4px 12px rgba(0, 0, 0, 0.08);\n  display: flex;\n  flex-direction: column;\n  overflow: hidden;\n  -webkit-user-select: none;\n          user-select: none;\n  transition: box-shadow 0.15s ease, opacity 0.15s ease;\n}\n\n.draggable-math-toolbar.is-dragging[_ngcontent-%COMP%] {\n  box-shadow: 0 24px 48px -10px rgba(15, 23, 42, 0.35), 0 8px 16px rgba(0, 0, 0, 0.12);\n  opacity: 0.96;\n  cursor: grabbing !important;\n}\n\n.draggable-math-toolbar.minimized[_ngcontent-%COMP%] {\n  width: auto;\n  min-width: 18rem;\n  max-width: 28rem;\n  box-shadow: 0 8px 24px -4px rgba(15, 23, 42, 0.2);\n}\n\n.draggable-math-toolbar.hidden[_ngcontent-%COMP%] {\n  display: none !important;\n}\n\n\n\n.dark-theme[_nghost-%COMP%]   .draggable-math-toolbar[_ngcontent-%COMP%], .dark-theme   [_nghost-%COMP%]   .draggable-math-toolbar[_ngcontent-%COMP%], [data-theme=dark][_nghost-%COMP%]   .draggable-math-toolbar[_ngcontent-%COMP%], [data-theme=dark]   [_nghost-%COMP%]   .draggable-math-toolbar[_ngcontent-%COMP%] {\n  background: var(--bg-1, #1e293b);\n  border-color: var(--theme-3-border, #334155);\n  color: var(--theme-3-text-1, #f8fafc);\n}\n\n\n\n.toolbar-header[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 0.625rem 0.875rem;\n  background: var(--bg-2, #f8fafc);\n  border-bottom: 1px solid var(--theme-3-border, #e2e8f0);\n  cursor: grab;\n}\n\n.toolbar-header[_ngcontent-%COMP%]:active {\n  cursor: grabbing;\n}\n\n.header-left[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  gap: 0.5rem;\n  min-width: 0;\n  flex: 1;\n}\n\n.drag-grip[_ngcontent-%COMP%] {\n  color: var(--theme-3-text-3, #94a3b8);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  cursor: grab;\n}\n\n.drag-grip[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%] {\n  font-size: 1.25rem;\n  width: 1.25rem;\n  height: 1.25rem;\n}\n\n.panel-icon-badge[_ngcontent-%COMP%] {\n  width: 1.85rem;\n  height: 1.85rem;\n  border-radius: 0.375rem;\n  background: linear-gradient(135deg, #4f46e5, #06b6d4);\n  color: #ffffff;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  font-weight: 700;\n  font-size: 1.05rem;\n  box-shadow: 0 2px 4px rgba(79, 70, 229, 0.25);\n  flex-shrink: 0;\n}\n\n.panel-title-group[_ngcontent-%COMP%] {\n  display: flex;\n  flex-direction: column;\n  min-width: 0;\n  flex: 1;\n}\n\n.panel-title-row[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  gap: 0.5rem;\n  flex-wrap: wrap;\n}\n\n.panel-title[_ngcontent-%COMP%] {\n  font-size: 0.925rem;\n  font-weight: 700;\n  color: var(--theme-3-text-1, #0f172a);\n  white-space: nowrap;\n}\n\n.header-shortcut-pill[_ngcontent-%COMP%] {\n  display: inline-flex;\n  align-items: center;\n  padding: 0.1rem 0.38rem;\n  background: rgba(79, 70, 229, 0.08);\n  border: 1px solid rgba(79, 70, 229, 0.22);\n  border-radius: 0.25rem;\n  font-size: 0.685rem;\n  font-weight: 700;\n  color: var(--button-1, #4f46e5);\n  letter-spacing: 0.02em;\n  cursor: default;\n}\n\n.shortcut-tag[_ngcontent-%COMP%] {\n  display: inline-flex;\n  align-items: center;\n  padding: 0.08rem 0.35rem;\n  background: rgba(79, 70, 229, 0.12);\n  border-radius: 0.25rem;\n  font-size: 0.675rem;\n  font-weight: 700;\n  color: var(--button-1, #4f46e5);\n  cursor: default;\n}\n\n.target-badge[_ngcontent-%COMP%] {\n  display: inline-flex;\n  align-items: center;\n  gap: 0.25rem;\n  padding: 0.15rem 0.5rem;\n  border-radius: 9999px;\n  font-size: 0.725rem;\n  font-weight: 600;\n  max-width: 16rem;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.target-badge[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%] {\n  font-size: 0.85rem;\n  width: 0.85rem;\n  height: 0.85rem;\n}\n\n.target-badge.has-target[_ngcontent-%COMP%] {\n  background: rgba(79, 70, 229, 0.12);\n  color: var(--button-1, #4f46e5);\n  border: 1px solid rgba(79, 70, 229, 0.25);\n}\n\n.target-badge.no-target[_ngcontent-%COMP%] {\n  background: rgba(245, 158, 11, 0.1);\n  color: #b45309;\n  border: 1px solid rgba(245, 158, 11, 0.25);\n}\n\n.header-actions[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  gap: 0.25rem;\n  flex-shrink: 0;\n}\n\n.tool-ctrl-btn[_ngcontent-%COMP%] {\n  width: 1.75rem;\n  height: 1.75rem;\n  border: none;\n  background: transparent;\n  color: var(--theme-3-text-3, #64748b);\n  border-radius: 0.375rem;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  cursor: pointer;\n  transition: all 0.12s ease;\n}\n\n.tool-ctrl-btn[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%] {\n  font-size: 1.05rem;\n  width: 1.05rem;\n  height: 1.05rem;\n}\n\n.tool-ctrl-btn[_ngcontent-%COMP%]:hover {\n  background: rgba(0, 0, 0, 0.06);\n  color: var(--theme-3-text-1, #0f172a);\n}\n\n.tool-ctrl-btn.close[_ngcontent-%COMP%]:hover {\n  background: rgba(239, 68, 68, 0.1);\n  color: #dc2626;\n}\n\n\n\n.minimized-bar[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 0.5rem 0.75rem;\n  background: var(--bg-1, #ffffff);\n  cursor: grab;\n  gap: 0.5rem;\n}\n\n.minimized-content[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  gap: 0.4rem;\n  font-size: 0.85rem;\n  font-weight: 600;\n  color: var(--theme-3-text-1, #0f172a);\n}\n\n.math-symbol-badge[_ngcontent-%COMP%] {\n  color: var(--button-1, #4f46e5);\n  font-weight: 700;\n  font-size: 1.1rem;\n}\n\n.min-target[_ngcontent-%COMP%] {\n  font-size: 0.75rem;\n  color: var(--button-1, #4f46e5);\n  font-weight: 600;\n}\n\n.min-no-target[_ngcontent-%COMP%] {\n  font-size: 0.725rem;\n  color: #d97706;\n}\n\n.min-actions[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  gap: 0.2rem;\n}\n\n\n\n.no-target-banner[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  gap: 0.4rem;\n  padding: 0.4rem 0.875rem;\n  background: #fffbeb;\n  border-bottom: 1px solid #fef3c7;\n  color: #92400e;\n  font-size: 0.775rem;\n  font-weight: 500;\n}\n\n.no-target-banner[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%] {\n  font-size: 1rem;\n  width: 1rem;\n  height: 1rem;\n  color: #d97706;\n}\n\n\n\n.toolbar-search-row[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 0.625rem;\n  padding: 0.5rem 0.875rem;\n  border-bottom: 1px solid var(--theme-3-border, #e2e8f0);\n  flex-wrap: wrap;\n}\n\n.search-box[_ngcontent-%COMP%] {\n  flex: 1;\n  min-width: 12rem;\n  position: relative;\n  display: flex;\n  align-items: center;\n}\n\n.search-icon[_ngcontent-%COMP%] {\n  position: absolute;\n  left: 0.5rem;\n  color: var(--theme-3-text-3, #94a3b8);\n  font-size: 1.05rem;\n  width: 1.05rem;\n  height: 1.05rem;\n  pointer-events: none;\n}\n\n.search-input[_ngcontent-%COMP%] {\n  width: 100%;\n  padding: 0.35rem 1.75rem 0.35rem 1.85rem;\n  border: 1px solid var(--theme-3-border, #cbd5e1);\n  border-radius: 0.45rem;\n  font-size: 0.825rem;\n  background: var(--bg-1, #ffffff);\n  color: var(--theme-3-text-1, #0f172a);\n  outline: none;\n  -webkit-user-select: text;\n          user-select: text;\n  transition: border-color 0.15s ease, box-shadow 0.15s ease;\n}\n\n.search-input[_ngcontent-%COMP%]:focus {\n  border-color: var(--button-1, #4f46e5);\n  box-shadow: 0 0 0 2px rgba(79, 70, 229, 0.15);\n}\n\n.clear-search-btn[_ngcontent-%COMP%] {\n  position: absolute;\n  right: 0.35rem;\n  background: transparent;\n  border: none;\n  color: var(--theme-3-text-3, #94a3b8);\n  cursor: pointer;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n}\n\n.clear-search-btn[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%] {\n  font-size: 0.9rem;\n  width: 0.9rem;\n  height: 0.9rem;\n}\n\n.toggle-label[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  gap: 0.35rem;\n  font-size: 0.775rem;\n  font-weight: 600;\n  color: var(--theme-3-text-2, #334155);\n  cursor: pointer;\n}\n\n.toggle-label[_ngcontent-%COMP%]   input[type=checkbox][_ngcontent-%COMP%] {\n  accent-color: var(--button-1, #4f46e5);\n  cursor: pointer;\n}\n\n\n\n.category-tabs[_ngcontent-%COMP%] {\n  display: flex;\n  gap: 0.25rem;\n  padding: 0.35rem 0.875rem 0;\n  border-bottom: 1px solid var(--theme-3-border, #e2e8f0);\n  overflow-x: auto;\n  background: var(--bg-2, #f8fafc);\n}\n\n.tab-btn[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  gap: 0.3rem;\n  padding: 0.4rem 0.6rem;\n  border: none;\n  border-bottom: 2px solid transparent;\n  background: transparent;\n  font-size: 0.775rem;\n  font-weight: 600;\n  color: var(--theme-3-text-3, #64748b);\n  cursor: pointer;\n  white-space: nowrap;\n  transition: all 0.12s ease;\n}\n\n.tab-btn[_ngcontent-%COMP%]:hover {\n  color: var(--theme-3-text-1, #0f172a);\n}\n\n.tab-btn.active[_ngcontent-%COMP%] {\n  color: var(--button-1, #4f46e5);\n  border-bottom-color: var(--button-1, #4f46e5);\n}\n\n.tab-count[_ngcontent-%COMP%] {\n  font-size: 0.7rem;\n  font-weight: 400;\n  opacity: 0.7;\n}\n\n\n\n.tools-container[_ngcontent-%COMP%] {\n  padding: 0.625rem 0.875rem;\n  max-height: 14rem;\n  overflow-y: auto;\n}\n\n.tools-grid[_ngcontent-%COMP%] {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(5.75rem, 1fr));\n  gap: 0.45rem;\n}\n\n.math-tool-btn[_ngcontent-%COMP%] {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 0.25rem;\n  padding: 0.45rem 0.25rem;\n  background: var(--bg-2, #f8fafc);\n  border: 1px solid var(--theme-3-border, #e2e8f0);\n  border-radius: 0.45rem;\n  cursor: pointer;\n  transition: all 0.12s ease;\n  text-align: center;\n  min-height: 3.75rem;\n}\n\n.math-tool-btn[_ngcontent-%COMP%]:hover {\n  background: var(--bg-1, #ffffff);\n  border-color: var(--button-1, #4f46e5);\n  transform: translateY(-1px);\n  box-shadow: 0 3px 8px rgba(79, 70, 229, 0.12);\n}\n\n.math-tool-btn[_ngcontent-%COMP%]:active {\n  transform: translateY(0);\n}\n\n.tool-preview[_ngcontent-%COMP%] {\n  font-size: 1rem;\n  min-height: 1.5rem;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  color: var(--theme-3-text-1, #0f172a);\n  overflow: hidden;\n}\n\n.tool-name[_ngcontent-%COMP%] {\n  font-size: 0.675rem;\n  font-weight: 500;\n  color: var(--theme-3-text-3, #64748b);\n  max-width: 100%;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.empty-results[_ngcontent-%COMP%] {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  padding: 1.75rem 1rem;\n  color: var(--theme-3-text-3, #64748b);\n  text-align: center;\n}\n\n.empty-results[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%] {\n  font-size: 2rem;\n  width: 2rem;\n  height: 2rem;\n  margin-bottom: 0.25rem;\n  opacity: 0.5;\n}\n\n.btn-reset-search[_ngcontent-%COMP%] {\n  margin-top: 0.35rem;\n  padding: 0.25rem 0.65rem;\n  background: var(--button-1, #4f46e5);\n  color: #ffffff;\n  border: none;\n  border-radius: 0.35rem;\n  font-size: 0.75rem;\n  cursor: pointer;\n}\n\n\n\n.toolbar-footer[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 0.45rem 0.875rem;\n  background: var(--bg-2, #f8fafc);\n  border-top: 1px solid var(--theme-3-border, #e2e8f0);\n}\n\n.quick-helpers[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  gap: 0.35rem;\n  flex-wrap: wrap;\n}\n\n.quick-label[_ngcontent-%COMP%] {\n  font-size: 0.725rem;\n  font-weight: 700;\n  color: var(--theme-3-text-3, #64748b);\n}\n\n.quick-tag-btn[_ngcontent-%COMP%] {\n  padding: 0.15rem 0.45rem;\n  border: 1px dashed var(--theme-3-border, #cbd5e1);\n  border-radius: 0.35rem;\n  background: var(--bg-1, #ffffff);\n  font-size: 0.725rem;\n  font-family: monospace;\n  color: var(--theme-3-text-2, #334155);\n  cursor: pointer;\n  transition: all 0.12s ease;\n}\n\n.quick-tag-btn[_ngcontent-%COMP%]:hover {\n  border-color: var(--button-1, #4f46e5);\n  color: var(--button-1, #4f46e5);\n  background: rgba(79, 70, 229, 0.05);\n}\n\n\n\n.reopen-math-tools-btn[_ngcontent-%COMP%] {\n  position: fixed;\n  bottom: 1.5rem;\n  right: 1.5rem;\n  z-index: 10040;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 3.25rem;\n  height: 3.25rem;\n  padding: 0;\n  background: linear-gradient(135deg, #4f46e5, #06b6d4);\n  color: #ffffff;\n  border: none;\n  border-radius: 50%;\n  box-shadow: 0 4px 16px rgba(79, 70, 229, 0.4);\n  cursor: pointer;\n  transition: all 0.2s ease;\n}\n\n.reopen-math-tools-btn[_ngcontent-%COMP%]:hover {\n  transform: translateY(-2px) scale(1.05);\n  box-shadow: 0 6px 22px rgba(79, 70, 229, 0.55);\n}\n\n.bubble-symbol[_ngcontent-%COMP%] {\n  font-size: 1.5rem;\n  font-weight: 700;\n  line-height: 1;\n}\n\n.bubble-target-dot[_ngcontent-%COMP%] {\n  position: absolute;\n  top: 2px;\n  right: 2px;\n  width: 0.55rem;\n  height: 0.55rem;\n  border-radius: 50%;\n  background: #22c55e;\n  border: 2px solid #ffffff;\n}\n\n.custom-scrollbar[_ngcontent-%COMP%]::-webkit-scrollbar {\n  width: 5px;\n  height: 5px;\n}\n\n.custom-scrollbar[_ngcontent-%COMP%]::-webkit-scrollbar-thumb {\n  background: rgba(148, 163, 184, 0.4);\n  border-radius: 3px;\n}\n\n.custom-scrollbar[_ngcontent-%COMP%]::-webkit-scrollbar-thumb:hover {\n  background: rgba(148, 163, 184, 0.7);\n}\n/*# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIndlYnBhY2s6Ly8uL3NyYy9hcHAvc2hhcmVkL2NvbXBvbmVudHMvbWF0aC1xdWljay10b29scy9tYXRoLXF1aWNrLXRvb2xzLmNvbXBvbmVudC50cyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFDTSx5Q0FBQTtBQUNBO0VBQ0UsZUFBQTtFQUNBLGNBQUE7RUFDQSxZQUFBO0VBQ0EsNkJBQUE7RUFDQSxnQ0FBQTtFQUNBLGdEQUFBO0VBQ0EsdUJBQUE7RUFDQSxtRkFBQTtFQUNBLGFBQUE7RUFDQSxzQkFBQTtFQUNBLGdCQUFBO0VBQ0EseUJBQUE7VUFBQSxpQkFBQTtFQUNBLHFEQUFBO0FBQVI7O0FBR007RUFDRSxvRkFBQTtFQUNBLGFBQUE7RUFDQSwyQkFBQTtBQUFSOztBQUdNO0VBQ0UsV0FBQTtFQUNBLGdCQUFBO0VBQ0EsZ0JBQUE7RUFDQSxpREFBQTtBQUFSOztBQUdNO0VBQ0Usd0JBQUE7QUFBUjs7QUFHTSxjQUFBO0FBQ0E7O0VBRUUsZ0NBQUE7RUFDQSw0Q0FBQTtFQUNBLHFDQUFBO0FBQVI7O0FBR00sV0FBQTtBQUNBO0VBQ0UsYUFBQTtFQUNBLG1CQUFBO0VBQ0EsOEJBQUE7RUFDQSwwQkFBQTtFQUNBLGdDQUFBO0VBQ0EsdURBQUE7RUFDQSxZQUFBO0FBQVI7O0FBR007RUFDRSxnQkFBQTtBQUFSOztBQUdNO0VBQ0UsYUFBQTtFQUNBLG1CQUFBO0VBQ0EsV0FBQTtFQUNBLFlBQUE7RUFDQSxPQUFBO0FBQVI7O0FBR007RUFDRSxxQ0FBQTtFQUNBLGFBQUE7RUFDQSxtQkFBQTtFQUNBLHVCQUFBO0VBQ0EsWUFBQTtBQUFSOztBQUdNO0VBQ0Usa0JBQUE7RUFDQSxjQUFBO0VBQ0EsZUFBQTtBQUFSOztBQUdNO0VBQ0UsY0FBQTtFQUNBLGVBQUE7RUFDQSx1QkFBQTtFQUNBLHFEQUFBO0VBQ0EsY0FBQTtFQUNBLGFBQUE7RUFDQSxtQkFBQTtFQUNBLHVCQUFBO0VBQ0EsZ0JBQUE7RUFDQSxrQkFBQTtFQUNBLDZDQUFBO0VBQ0EsY0FBQTtBQUFSOztBQUdNO0VBQ0UsYUFBQTtFQUNBLHNCQUFBO0VBQ0EsWUFBQTtFQUNBLE9BQUE7QUFBUjs7QUFHTTtFQUNFLGFBQUE7RUFDQSxtQkFBQTtFQUNBLFdBQUE7RUFDQSxlQUFBO0FBQVI7O0FBR007RUFDRSxtQkFBQTtFQUNBLGdCQUFBO0VBQ0EscUNBQUE7RUFDQSxtQkFBQTtBQUFSOztBQUdNO0VBQ0Usb0JBQUE7RUFDQSxtQkFBQTtFQUNBLHVCQUFBO0VBQ0EsbUNBQUE7RUFDQSx5Q0FBQTtFQUNBLHNCQUFBO0VBQ0EsbUJBQUE7RUFDQSxnQkFBQTtFQUNBLCtCQUFBO0VBQ0Esc0JBQUE7RUFDQSxlQUFBO0FBQVI7O0FBR007RUFDRSxvQkFBQTtFQUNBLG1CQUFBO0VBQ0Esd0JBQUE7RUFDQSxtQ0FBQTtFQUNBLHNCQUFBO0VBQ0EsbUJBQUE7RUFDQSxnQkFBQTtFQUNBLCtCQUFBO0VBQ0EsZUFBQTtBQUFSOztBQUdNO0VBQ0Usb0JBQUE7RUFDQSxtQkFBQTtFQUNBLFlBQUE7RUFDQSx1QkFBQTtFQUNBLHFCQUFBO0VBQ0EsbUJBQUE7RUFDQSxnQkFBQTtFQUNBLGdCQUFBO0VBQ0EsZ0JBQUE7RUFDQSx1QkFBQTtFQUNBLG1CQUFBO0FBQVI7O0FBR007RUFDRSxrQkFBQTtFQUNBLGNBQUE7RUFDQSxlQUFBO0FBQVI7O0FBR007RUFDRSxtQ0FBQTtFQUNBLCtCQUFBO0VBQ0EseUNBQUE7QUFBUjs7QUFHTTtFQUNFLG1DQUFBO0VBQ0EsY0FBQTtFQUNBLDBDQUFBO0FBQVI7O0FBR007RUFDRSxhQUFBO0VBQ0EsbUJBQUE7RUFDQSxZQUFBO0VBQ0EsY0FBQTtBQUFSOztBQUdNO0VBQ0UsY0FBQTtFQUNBLGVBQUE7RUFDQSxZQUFBO0VBQ0EsdUJBQUE7RUFDQSxxQ0FBQTtFQUNBLHVCQUFBO0VBQ0EsYUFBQTtFQUNBLG1CQUFBO0VBQ0EsdUJBQUE7RUFDQSxlQUFBO0VBQ0EsMEJBQUE7QUFBUjs7QUFHTTtFQUNFLGtCQUFBO0VBQ0EsY0FBQTtFQUNBLGVBQUE7QUFBUjs7QUFHTTtFQUNFLCtCQUFBO0VBQ0EscUNBQUE7QUFBUjs7QUFHTTtFQUNFLGtDQUFBO0VBQ0EsY0FBQTtBQUFSOztBQUdNLGtCQUFBO0FBQ0E7RUFDRSxhQUFBO0VBQ0EsbUJBQUE7RUFDQSw4QkFBQTtFQUNBLHVCQUFBO0VBQ0EsZ0NBQUE7RUFDQSxZQUFBO0VBQ0EsV0FBQTtBQUFSOztBQUdNO0VBQ0UsYUFBQTtFQUNBLG1CQUFBO0VBQ0EsV0FBQTtFQUNBLGtCQUFBO0VBQ0EsZ0JBQUE7RUFDQSxxQ0FBQTtBQUFSOztBQUdNO0VBQ0UsK0JBQUE7RUFDQSxnQkFBQTtFQUNBLGlCQUFBO0FBQVI7O0FBR007RUFDRSxrQkFBQTtFQUNBLCtCQUFBO0VBQ0EsZ0JBQUE7QUFBUjs7QUFHTTtFQUNFLG1CQUFBO0VBQ0EsY0FBQTtBQUFSOztBQUdNO0VBQ0UsYUFBQTtFQUNBLG1CQUFBO0VBQ0EsV0FBQTtBQUFSOztBQUdNLDJCQUFBO0FBQ0E7RUFDRSxhQUFBO0VBQ0EsbUJBQUE7RUFDQSxXQUFBO0VBQ0Esd0JBQUE7RUFDQSxtQkFBQTtFQUNBLGdDQUFBO0VBQ0EsY0FBQTtFQUNBLG1CQUFBO0VBQ0EsZ0JBQUE7QUFBUjs7QUFHTTtFQUNFLGVBQUE7RUFDQSxXQUFBO0VBQ0EsWUFBQTtFQUNBLGNBQUE7QUFBUjs7QUFHTSxlQUFBO0FBQ0E7RUFDRSxhQUFBO0VBQ0EsbUJBQUE7RUFDQSw4QkFBQTtFQUNBLGFBQUE7RUFDQSx3QkFBQTtFQUNBLHVEQUFBO0VBQ0EsZUFBQTtBQUFSOztBQUdNO0VBQ0UsT0FBQTtFQUNBLGdCQUFBO0VBQ0Esa0JBQUE7RUFDQSxhQUFBO0VBQ0EsbUJBQUE7QUFBUjs7QUFHTTtFQUNFLGtCQUFBO0VBQ0EsWUFBQTtFQUNBLHFDQUFBO0VBQ0Esa0JBQUE7RUFDQSxjQUFBO0VBQ0EsZUFBQTtFQUNBLG9CQUFBO0FBQVI7O0FBR007RUFDRSxXQUFBO0VBQ0Esd0NBQUE7RUFDQSxnREFBQTtFQUNBLHNCQUFBO0VBQ0EsbUJBQUE7RUFDQSxnQ0FBQTtFQUNBLHFDQUFBO0VBQ0EsYUFBQTtFQUNBLHlCQUFBO1VBQUEsaUJBQUE7RUFDQSwwREFBQTtBQUFSOztBQUdNO0VBQ0Usc0NBQUE7RUFDQSw2Q0FBQTtBQUFSOztBQUdNO0VBQ0Usa0JBQUE7RUFDQSxjQUFBO0VBQ0EsdUJBQUE7RUFDQSxZQUFBO0VBQ0EscUNBQUE7RUFDQSxlQUFBO0VBQ0EsYUFBQTtFQUNBLG1CQUFBO0VBQ0EsdUJBQUE7QUFBUjs7QUFHTTtFQUNFLGlCQUFBO0VBQ0EsYUFBQTtFQUNBLGNBQUE7QUFBUjs7QUFHTTtFQUNFLGFBQUE7RUFDQSxtQkFBQTtFQUNBLFlBQUE7RUFDQSxtQkFBQTtFQUNBLGdCQUFBO0VBQ0EscUNBQUE7RUFDQSxlQUFBO0FBQVI7O0FBR007RUFDRSxzQ0FBQTtFQUNBLGVBQUE7QUFBUjs7QUFHTSxrQkFBQTtBQUNBO0VBQ0UsYUFBQTtFQUNBLFlBQUE7RUFDQSwyQkFBQTtFQUNBLHVEQUFBO0VBQ0EsZ0JBQUE7RUFDQSxnQ0FBQTtBQUFSOztBQUdNO0VBQ0UsYUFBQTtFQUNBLG1CQUFBO0VBQ0EsV0FBQTtFQUNBLHNCQUFBO0VBQ0EsWUFBQTtFQUNBLG9DQUFBO0VBQ0EsdUJBQUE7RUFDQSxtQkFBQTtFQUNBLGdCQUFBO0VBQ0EscUNBQUE7RUFDQSxlQUFBO0VBQ0EsbUJBQUE7RUFDQSwwQkFBQTtBQUFSOztBQUdNO0VBQ0UscUNBQUE7QUFBUjs7QUFHTTtFQUNFLCtCQUFBO0VBQ0EsNkNBQUE7QUFBUjs7QUFHTTtFQUNFLGlCQUFBO0VBQ0EsZ0JBQUE7RUFDQSxZQUFBO0FBQVI7O0FBR00sZUFBQTtBQUNBO0VBQ0UsMEJBQUE7RUFDQSxpQkFBQTtFQUNBLGdCQUFBO0FBQVI7O0FBR007RUFDRSxhQUFBO0VBQ0EsOERBQUE7RUFDQSxZQUFBO0FBQVI7O0FBR007RUFDRSxhQUFBO0VBQ0Esc0JBQUE7RUFDQSxtQkFBQTtFQUNBLHVCQUFBO0VBQ0EsWUFBQTtFQUNBLHdCQUFBO0VBQ0EsZ0NBQUE7RUFDQSxnREFBQTtFQUNBLHNCQUFBO0VBQ0EsZUFBQTtFQUNBLDBCQUFBO0VBQ0Esa0JBQUE7RUFDQSxtQkFBQTtBQUFSOztBQUdNO0VBQ0UsZ0NBQUE7RUFDQSxzQ0FBQTtFQUNBLDJCQUFBO0VBQ0EsNkNBQUE7QUFBUjs7QUFHTTtFQUNFLHdCQUFBO0FBQVI7O0FBR007RUFDRSxlQUFBO0VBQ0Esa0JBQUE7RUFDQSxhQUFBO0VBQ0EsbUJBQUE7RUFDQSx1QkFBQTtFQUNBLHFDQUFBO0VBQ0EsZ0JBQUE7QUFBUjs7QUFHTTtFQUNFLG1CQUFBO0VBQ0EsZ0JBQUE7RUFDQSxxQ0FBQTtFQUNBLGVBQUE7RUFDQSxnQkFBQTtFQUNBLHVCQUFBO0VBQ0EsbUJBQUE7QUFBUjs7QUFHTTtFQUNFLGFBQUE7RUFDQSxzQkFBQTtFQUNBLG1CQUFBO0VBQ0EsdUJBQUE7RUFDQSxxQkFBQTtFQUNBLHFDQUFBO0VBQ0Esa0JBQUE7QUFBUjs7QUFHTTtFQUNFLGVBQUE7RUFDQSxXQUFBO0VBQ0EsWUFBQTtFQUNBLHNCQUFBO0VBQ0EsWUFBQTtBQUFSOztBQUdNO0VBQ0UsbUJBQUE7RUFDQSx3QkFBQTtFQUNBLG9DQUFBO0VBQ0EsY0FBQTtFQUNBLFlBQUE7RUFDQSxzQkFBQTtFQUNBLGtCQUFBO0VBQ0EsZUFBQTtBQUFSOztBQUdNLFdBQUE7QUFDQTtFQUNFLGFBQUE7RUFDQSxtQkFBQTtFQUNBLDhCQUFBO0VBQ0EseUJBQUE7RUFDQSxnQ0FBQTtFQUNBLG9EQUFBO0FBQVI7O0FBR007RUFDRSxhQUFBO0VBQ0EsbUJBQUE7RUFDQSxZQUFBO0VBQ0EsZUFBQTtBQUFSOztBQUdNO0VBQ0UsbUJBQUE7RUFDQSxnQkFBQTtFQUNBLHFDQUFBO0FBQVI7O0FBR007RUFDRSx3QkFBQTtFQUNBLGlEQUFBO0VBQ0Esc0JBQUE7RUFDQSxnQ0FBQTtFQUNBLG1CQUFBO0VBQ0Esc0JBQUE7RUFDQSxxQ0FBQTtFQUNBLGVBQUE7RUFDQSwwQkFBQTtBQUFSOztBQUdNO0VBQ0Usc0NBQUE7RUFDQSwrQkFBQTtFQUNBLG1DQUFBO0FBQVI7O0FBR00sa0RBQUE7QUFDQTtFQUNFLGVBQUE7RUFDQSxjQUFBO0VBQ0EsYUFBQTtFQUNBLGNBQUE7RUFDQSxhQUFBO0VBQ0EsbUJBQUE7RUFDQSx1QkFBQTtFQUNBLGNBQUE7RUFDQSxlQUFBO0VBQ0EsVUFBQTtFQUNBLHFEQUFBO0VBQ0EsY0FBQTtFQUNBLFlBQUE7RUFDQSxrQkFBQTtFQUNBLDZDQUFBO0VBQ0EsZUFBQTtFQUNBLHlCQUFBO0FBQVI7O0FBR007RUFDRSx1Q0FBQTtFQUNBLDhDQUFBO0FBQVI7O0FBR007RUFDRSxpQkFBQTtFQUNBLGdCQUFBO0VBQ0EsY0FBQTtBQUFSOztBQUdNO0VBQ0Usa0JBQUE7RUFDQSxRQUFBO0VBQ0EsVUFBQTtFQUNBLGNBQUE7RUFDQSxlQUFBO0VBQ0Esa0JBQUE7RUFDQSxtQkFBQTtFQUNBLHlCQUFBO0FBQVI7O0FBR007RUFDRSxVQUFBO0VBQ0EsV0FBQTtBQUFSOztBQUdNO0VBQ0Usb0NBQUE7RUFDQSxrQkFBQTtBQUFSOztBQUdNO0VBQ0Usb0NBQUE7QUFBUiIsInNvdXJjZXNDb250ZW50IjpbIlxuICAgICAgLyogRmxvYXRpbmcgRHJhZ2dhYmxlIFRvb2xiYXIgQ29udGFpbmVyICovXG4gICAgICAuZHJhZ2dhYmxlLW1hdGgtdG9vbGJhciB7XG4gICAgICAgIHBvc2l0aW9uOiBmaXhlZDtcbiAgICAgICAgei1pbmRleDogMTAwNTA7XG4gICAgICAgIHdpZHRoOiA0NHJlbTtcbiAgICAgICAgbWF4LXdpZHRoOiBjYWxjKDEwMHZ3IC0gMnJlbSk7XG4gICAgICAgIGJhY2tncm91bmQ6IHZhcigtLWJnLTEsICNmZmZmZmYpO1xuICAgICAgICBib3JkZXI6IDFweCBzb2xpZCB2YXIoLS10aGVtZS0zLWJvcmRlciwgI2NiZDVlMSk7XG4gICAgICAgIGJvcmRlci1yYWRpdXM6IDAuODc1cmVtO1xuICAgICAgICBib3gtc2hhZG93OiAwIDE2cHggMzZweCAtOHB4IHJnYmEoMTUsIDIzLCA0MiwgMC4yNSksIDAgNHB4IDEycHggcmdiYSgwLCAwLCAwLCAwLjA4KTtcbiAgICAgICAgZGlzcGxheTogZmxleDtcbiAgICAgICAgZmxleC1kaXJlY3Rpb246IGNvbHVtbjtcbiAgICAgICAgb3ZlcmZsb3c6IGhpZGRlbjtcbiAgICAgICAgdXNlci1zZWxlY3Q6IG5vbmU7XG4gICAgICAgIHRyYW5zaXRpb246IGJveC1zaGFkb3cgMC4xNXMgZWFzZSwgb3BhY2l0eSAwLjE1cyBlYXNlO1xuICAgICAgfVxuXG4gICAgICAuZHJhZ2dhYmxlLW1hdGgtdG9vbGJhci5pcy1kcmFnZ2luZyB7XG4gICAgICAgIGJveC1zaGFkb3c6IDAgMjRweCA0OHB4IC0xMHB4IHJnYmEoMTUsIDIzLCA0MiwgMC4zNSksIDAgOHB4IDE2cHggcmdiYSgwLCAwLCAwLCAwLjEyKTtcbiAgICAgICAgb3BhY2l0eTogMC45NjtcbiAgICAgICAgY3Vyc29yOiBncmFiYmluZyAhaW1wb3J0YW50O1xuICAgICAgfVxuXG4gICAgICAuZHJhZ2dhYmxlLW1hdGgtdG9vbGJhci5taW5pbWl6ZWQge1xuICAgICAgICB3aWR0aDogYXV0bztcbiAgICAgICAgbWluLXdpZHRoOiAxOHJlbTtcbiAgICAgICAgbWF4LXdpZHRoOiAyOHJlbTtcbiAgICAgICAgYm94LXNoYWRvdzogMCA4cHggMjRweCAtNHB4IHJnYmEoMTUsIDIzLCA0MiwgMC4yKTtcbiAgICAgIH1cblxuICAgICAgLmRyYWdnYWJsZS1tYXRoLXRvb2xiYXIuaGlkZGVuIHtcbiAgICAgICAgZGlzcGxheTogbm9uZSAhaW1wb3J0YW50O1xuICAgICAgfVxuXG4gICAgICAvKiBEYXJrIG1vZGUgKi9cbiAgICAgIDpob3N0LWNvbnRleHQoLmRhcmstdGhlbWUpIC5kcmFnZ2FibGUtbWF0aC10b29sYmFyLFxuICAgICAgOmhvc3QtY29udGV4dChbZGF0YS10aGVtZT0nZGFyayddKSAuZHJhZ2dhYmxlLW1hdGgtdG9vbGJhciB7XG4gICAgICAgIGJhY2tncm91bmQ6IHZhcigtLWJnLTEsICMxZTI5M2IpO1xuICAgICAgICBib3JkZXItY29sb3I6IHZhcigtLXRoZW1lLTMtYm9yZGVyLCAjMzM0MTU1KTtcbiAgICAgICAgY29sb3I6IHZhcigtLXRoZW1lLTMtdGV4dC0xLCAjZjhmYWZjKTtcbiAgICAgIH1cblxuICAgICAgLyogSGVhZGVyICovXG4gICAgICAudG9vbGJhci1oZWFkZXIge1xuICAgICAgICBkaXNwbGF5OiBmbGV4O1xuICAgICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xuICAgICAgICBqdXN0aWZ5LWNvbnRlbnQ6IHNwYWNlLWJldHdlZW47XG4gICAgICAgIHBhZGRpbmc6IDAuNjI1cmVtIDAuODc1cmVtO1xuICAgICAgICBiYWNrZ3JvdW5kOiB2YXIoLS1iZy0yLCAjZjhmYWZjKTtcbiAgICAgICAgYm9yZGVyLWJvdHRvbTogMXB4IHNvbGlkIHZhcigtLXRoZW1lLTMtYm9yZGVyLCAjZTJlOGYwKTtcbiAgICAgICAgY3Vyc29yOiBncmFiO1xuICAgICAgfVxuXG4gICAgICAudG9vbGJhci1oZWFkZXI6YWN0aXZlIHtcbiAgICAgICAgY3Vyc29yOiBncmFiYmluZztcbiAgICAgIH1cblxuICAgICAgLmhlYWRlci1sZWZ0IHtcbiAgICAgICAgZGlzcGxheTogZmxleDtcbiAgICAgICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAgICAgICAgZ2FwOiAwLjVyZW07XG4gICAgICAgIG1pbi13aWR0aDogMDtcbiAgICAgICAgZmxleDogMTtcbiAgICAgIH1cblxuICAgICAgLmRyYWctZ3JpcCB7XG4gICAgICAgIGNvbG9yOiB2YXIoLS10aGVtZS0zLXRleHQtMywgIzk0YTNiOCk7XG4gICAgICAgIGRpc3BsYXk6IGZsZXg7XG4gICAgICAgIGFsaWduLWl0ZW1zOiBjZW50ZXI7XG4gICAgICAgIGp1c3RpZnktY29udGVudDogY2VudGVyO1xuICAgICAgICBjdXJzb3I6IGdyYWI7XG4gICAgICB9XG5cbiAgICAgIC5kcmFnLWdyaXAgbWF0LWljb24ge1xuICAgICAgICBmb250LXNpemU6IDEuMjVyZW07XG4gICAgICAgIHdpZHRoOiAxLjI1cmVtO1xuICAgICAgICBoZWlnaHQ6IDEuMjVyZW07XG4gICAgICB9XG5cbiAgICAgIC5wYW5lbC1pY29uLWJhZGdlIHtcbiAgICAgICAgd2lkdGg6IDEuODVyZW07XG4gICAgICAgIGhlaWdodDogMS44NXJlbTtcbiAgICAgICAgYm9yZGVyLXJhZGl1czogMC4zNzVyZW07XG4gICAgICAgIGJhY2tncm91bmQ6IGxpbmVhci1ncmFkaWVudCgxMzVkZWcsICM0ZjQ2ZTUsICMwNmI2ZDQpO1xuICAgICAgICBjb2xvcjogI2ZmZmZmZjtcbiAgICAgICAgZGlzcGxheTogZmxleDtcbiAgICAgICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAgICAgICAganVzdGlmeS1jb250ZW50OiBjZW50ZXI7XG4gICAgICAgIGZvbnQtd2VpZ2h0OiA3MDA7XG4gICAgICAgIGZvbnQtc2l6ZTogMS4wNXJlbTtcbiAgICAgICAgYm94LXNoYWRvdzogMCAycHggNHB4IHJnYmEoNzksIDcwLCAyMjksIDAuMjUpO1xuICAgICAgICBmbGV4LXNocmluazogMDtcbiAgICAgIH1cblxuICAgICAgLnBhbmVsLXRpdGxlLWdyb3VwIHtcbiAgICAgICAgZGlzcGxheTogZmxleDtcbiAgICAgICAgZmxleC1kaXJlY3Rpb246IGNvbHVtbjtcbiAgICAgICAgbWluLXdpZHRoOiAwO1xuICAgICAgICBmbGV4OiAxO1xuICAgICAgfVxuXG4gICAgICAucGFuZWwtdGl0bGUtcm93IHtcbiAgICAgICAgZGlzcGxheTogZmxleDtcbiAgICAgICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAgICAgICAgZ2FwOiAwLjVyZW07XG4gICAgICAgIGZsZXgtd3JhcDogd3JhcDtcbiAgICAgIH1cblxuICAgICAgLnBhbmVsLXRpdGxlIHtcbiAgICAgICAgZm9udC1zaXplOiAwLjkyNXJlbTtcbiAgICAgICAgZm9udC13ZWlnaHQ6IDcwMDtcbiAgICAgICAgY29sb3I6IHZhcigtLXRoZW1lLTMtdGV4dC0xLCAjMGYxNzJhKTtcbiAgICAgICAgd2hpdGUtc3BhY2U6IG5vd3JhcDtcbiAgICAgIH1cblxuICAgICAgLmhlYWRlci1zaG9ydGN1dC1waWxsIHtcbiAgICAgICAgZGlzcGxheTogaW5saW5lLWZsZXg7XG4gICAgICAgIGFsaWduLWl0ZW1zOiBjZW50ZXI7XG4gICAgICAgIHBhZGRpbmc6IDAuMXJlbSAwLjM4cmVtO1xuICAgICAgICBiYWNrZ3JvdW5kOiByZ2JhKDc5LCA3MCwgMjI5LCAwLjA4KTtcbiAgICAgICAgYm9yZGVyOiAxcHggc29saWQgcmdiYSg3OSwgNzAsIDIyOSwgMC4yMik7XG4gICAgICAgIGJvcmRlci1yYWRpdXM6IDAuMjVyZW07XG4gICAgICAgIGZvbnQtc2l6ZTogMC42ODVyZW07XG4gICAgICAgIGZvbnQtd2VpZ2h0OiA3MDA7XG4gICAgICAgIGNvbG9yOiB2YXIoLS1idXR0b24tMSwgIzRmNDZlNSk7XG4gICAgICAgIGxldHRlci1zcGFjaW5nOiAwLjAyZW07XG4gICAgICAgIGN1cnNvcjogZGVmYXVsdDtcbiAgICAgIH1cblxuICAgICAgLnNob3J0Y3V0LXRhZyB7XG4gICAgICAgIGRpc3BsYXk6IGlubGluZS1mbGV4O1xuICAgICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xuICAgICAgICBwYWRkaW5nOiAwLjA4cmVtIDAuMzVyZW07XG4gICAgICAgIGJhY2tncm91bmQ6IHJnYmEoNzksIDcwLCAyMjksIDAuMTIpO1xuICAgICAgICBib3JkZXItcmFkaXVzOiAwLjI1cmVtO1xuICAgICAgICBmb250LXNpemU6IDAuNjc1cmVtO1xuICAgICAgICBmb250LXdlaWdodDogNzAwO1xuICAgICAgICBjb2xvcjogdmFyKC0tYnV0dG9uLTEsICM0ZjQ2ZTUpO1xuICAgICAgICBjdXJzb3I6IGRlZmF1bHQ7XG4gICAgICB9XG5cbiAgICAgIC50YXJnZXQtYmFkZ2Uge1xuICAgICAgICBkaXNwbGF5OiBpbmxpbmUtZmxleDtcbiAgICAgICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAgICAgICAgZ2FwOiAwLjI1cmVtO1xuICAgICAgICBwYWRkaW5nOiAwLjE1cmVtIDAuNXJlbTtcbiAgICAgICAgYm9yZGVyLXJhZGl1czogOTk5OXB4O1xuICAgICAgICBmb250LXNpemU6IDAuNzI1cmVtO1xuICAgICAgICBmb250LXdlaWdodDogNjAwO1xuICAgICAgICBtYXgtd2lkdGg6IDE2cmVtO1xuICAgICAgICBvdmVyZmxvdzogaGlkZGVuO1xuICAgICAgICB0ZXh0LW92ZXJmbG93OiBlbGxpcHNpcztcbiAgICAgICAgd2hpdGUtc3BhY2U6IG5vd3JhcDtcbiAgICAgIH1cblxuICAgICAgLnRhcmdldC1iYWRnZSBtYXQtaWNvbiB7XG4gICAgICAgIGZvbnQtc2l6ZTogMC44NXJlbTtcbiAgICAgICAgd2lkdGg6IDAuODVyZW07XG4gICAgICAgIGhlaWdodDogMC44NXJlbTtcbiAgICAgIH1cblxuICAgICAgLnRhcmdldC1iYWRnZS5oYXMtdGFyZ2V0IHtcbiAgICAgICAgYmFja2dyb3VuZDogcmdiYSg3OSwgNzAsIDIyOSwgMC4xMik7XG4gICAgICAgIGNvbG9yOiB2YXIoLS1idXR0b24tMSwgIzRmNDZlNSk7XG4gICAgICAgIGJvcmRlcjogMXB4IHNvbGlkIHJnYmEoNzksIDcwLCAyMjksIDAuMjUpO1xuICAgICAgfVxuXG4gICAgICAudGFyZ2V0LWJhZGdlLm5vLXRhcmdldCB7XG4gICAgICAgIGJhY2tncm91bmQ6IHJnYmEoMjQ1LCAxNTgsIDExLCAwLjEpO1xuICAgICAgICBjb2xvcjogI2I0NTMwOTtcbiAgICAgICAgYm9yZGVyOiAxcHggc29saWQgcmdiYSgyNDUsIDE1OCwgMTEsIDAuMjUpO1xuICAgICAgfVxuXG4gICAgICAuaGVhZGVyLWFjdGlvbnMge1xuICAgICAgICBkaXNwbGF5OiBmbGV4O1xuICAgICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xuICAgICAgICBnYXA6IDAuMjVyZW07XG4gICAgICAgIGZsZXgtc2hyaW5rOiAwO1xuICAgICAgfVxuXG4gICAgICAudG9vbC1jdHJsLWJ0biB7XG4gICAgICAgIHdpZHRoOiAxLjc1cmVtO1xuICAgICAgICBoZWlnaHQ6IDEuNzVyZW07XG4gICAgICAgIGJvcmRlcjogbm9uZTtcbiAgICAgICAgYmFja2dyb3VuZDogdHJhbnNwYXJlbnQ7XG4gICAgICAgIGNvbG9yOiB2YXIoLS10aGVtZS0zLXRleHQtMywgIzY0NzQ4Yik7XG4gICAgICAgIGJvcmRlci1yYWRpdXM6IDAuMzc1cmVtO1xuICAgICAgICBkaXNwbGF5OiBmbGV4O1xuICAgICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xuICAgICAgICBqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcbiAgICAgICAgY3Vyc29yOiBwb2ludGVyO1xuICAgICAgICB0cmFuc2l0aW9uOiBhbGwgMC4xMnMgZWFzZTtcbiAgICAgIH1cblxuICAgICAgLnRvb2wtY3RybC1idG4gbWF0LWljb24ge1xuICAgICAgICBmb250LXNpemU6IDEuMDVyZW07XG4gICAgICAgIHdpZHRoOiAxLjA1cmVtO1xuICAgICAgICBoZWlnaHQ6IDEuMDVyZW07XG4gICAgICB9XG5cbiAgICAgIC50b29sLWN0cmwtYnRuOmhvdmVyIHtcbiAgICAgICAgYmFja2dyb3VuZDogcmdiYSgwLCAwLCAwLCAwLjA2KTtcbiAgICAgICAgY29sb3I6IHZhcigtLXRoZW1lLTMtdGV4dC0xLCAjMGYxNzJhKTtcbiAgICAgIH1cblxuICAgICAgLnRvb2wtY3RybC1idG4uY2xvc2U6aG92ZXIge1xuICAgICAgICBiYWNrZ3JvdW5kOiByZ2JhKDIzOSwgNjgsIDY4LCAwLjEpO1xuICAgICAgICBjb2xvcjogI2RjMjYyNjtcbiAgICAgIH1cblxuICAgICAgLyogTWluaW1pemVkIEJhciAqL1xuICAgICAgLm1pbmltaXplZC1iYXIge1xuICAgICAgICBkaXNwbGF5OiBmbGV4O1xuICAgICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xuICAgICAgICBqdXN0aWZ5LWNvbnRlbnQ6IHNwYWNlLWJldHdlZW47XG4gICAgICAgIHBhZGRpbmc6IDAuNXJlbSAwLjc1cmVtO1xuICAgICAgICBiYWNrZ3JvdW5kOiB2YXIoLS1iZy0xLCAjZmZmZmZmKTtcbiAgICAgICAgY3Vyc29yOiBncmFiO1xuICAgICAgICBnYXA6IDAuNXJlbTtcbiAgICAgIH1cblxuICAgICAgLm1pbmltaXplZC1jb250ZW50IHtcbiAgICAgICAgZGlzcGxheTogZmxleDtcbiAgICAgICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAgICAgICAgZ2FwOiAwLjRyZW07XG4gICAgICAgIGZvbnQtc2l6ZTogMC44NXJlbTtcbiAgICAgICAgZm9udC13ZWlnaHQ6IDYwMDtcbiAgICAgICAgY29sb3I6IHZhcigtLXRoZW1lLTMtdGV4dC0xLCAjMGYxNzJhKTtcbiAgICAgIH1cblxuICAgICAgLm1hdGgtc3ltYm9sLWJhZGdlIHtcbiAgICAgICAgY29sb3I6IHZhcigtLWJ1dHRvbi0xLCAjNGY0NmU1KTtcbiAgICAgICAgZm9udC13ZWlnaHQ6IDcwMDtcbiAgICAgICAgZm9udC1zaXplOiAxLjFyZW07XG4gICAgICB9XG5cbiAgICAgIC5taW4tdGFyZ2V0IHtcbiAgICAgICAgZm9udC1zaXplOiAwLjc1cmVtO1xuICAgICAgICBjb2xvcjogdmFyKC0tYnV0dG9uLTEsICM0ZjQ2ZTUpO1xuICAgICAgICBmb250LXdlaWdodDogNjAwO1xuICAgICAgfVxuXG4gICAgICAubWluLW5vLXRhcmdldCB7XG4gICAgICAgIGZvbnQtc2l6ZTogMC43MjVyZW07XG4gICAgICAgIGNvbG9yOiAjZDk3NzA2O1xuICAgICAgfVxuXG4gICAgICAubWluLWFjdGlvbnMge1xuICAgICAgICBkaXNwbGF5OiBmbGV4O1xuICAgICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xuICAgICAgICBnYXA6IDAuMnJlbTtcbiAgICAgIH1cblxuICAgICAgLyogTm8gdGFyZ2V0IGFsZXJ0IGJhbm5lciAqL1xuICAgICAgLm5vLXRhcmdldC1iYW5uZXIge1xuICAgICAgICBkaXNwbGF5OiBmbGV4O1xuICAgICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xuICAgICAgICBnYXA6IDAuNHJlbTtcbiAgICAgICAgcGFkZGluZzogMC40cmVtIDAuODc1cmVtO1xuICAgICAgICBiYWNrZ3JvdW5kOiAjZmZmYmViO1xuICAgICAgICBib3JkZXItYm90dG9tOiAxcHggc29saWQgI2ZlZjNjNztcbiAgICAgICAgY29sb3I6ICM5MjQwMGU7XG4gICAgICAgIGZvbnQtc2l6ZTogMC43NzVyZW07XG4gICAgICAgIGZvbnQtd2VpZ2h0OiA1MDA7XG4gICAgICB9XG5cbiAgICAgIC5uby10YXJnZXQtYmFubmVyIG1hdC1pY29uIHtcbiAgICAgICAgZm9udC1zaXplOiAxcmVtO1xuICAgICAgICB3aWR0aDogMXJlbTtcbiAgICAgICAgaGVpZ2h0OiAxcmVtO1xuICAgICAgICBjb2xvcjogI2Q5NzcwNjtcbiAgICAgIH1cblxuICAgICAgLyogU2VhcmNoIFJvdyAqL1xuICAgICAgLnRvb2xiYXItc2VhcmNoLXJvdyB7XG4gICAgICAgIGRpc3BsYXk6IGZsZXg7XG4gICAgICAgIGFsaWduLWl0ZW1zOiBjZW50ZXI7XG4gICAgICAgIGp1c3RpZnktY29udGVudDogc3BhY2UtYmV0d2VlbjtcbiAgICAgICAgZ2FwOiAwLjYyNXJlbTtcbiAgICAgICAgcGFkZGluZzogMC41cmVtIDAuODc1cmVtO1xuICAgICAgICBib3JkZXItYm90dG9tOiAxcHggc29saWQgdmFyKC0tdGhlbWUtMy1ib3JkZXIsICNlMmU4ZjApO1xuICAgICAgICBmbGV4LXdyYXA6IHdyYXA7XG4gICAgICB9XG5cbiAgICAgIC5zZWFyY2gtYm94IHtcbiAgICAgICAgZmxleDogMTtcbiAgICAgICAgbWluLXdpZHRoOiAxMnJlbTtcbiAgICAgICAgcG9zaXRpb246IHJlbGF0aXZlO1xuICAgICAgICBkaXNwbGF5OiBmbGV4O1xuICAgICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xuICAgICAgfVxuXG4gICAgICAuc2VhcmNoLWljb24ge1xuICAgICAgICBwb3NpdGlvbjogYWJzb2x1dGU7XG4gICAgICAgIGxlZnQ6IDAuNXJlbTtcbiAgICAgICAgY29sb3I6IHZhcigtLXRoZW1lLTMtdGV4dC0zLCAjOTRhM2I4KTtcbiAgICAgICAgZm9udC1zaXplOiAxLjA1cmVtO1xuICAgICAgICB3aWR0aDogMS4wNXJlbTtcbiAgICAgICAgaGVpZ2h0OiAxLjA1cmVtO1xuICAgICAgICBwb2ludGVyLWV2ZW50czogbm9uZTtcbiAgICAgIH1cblxuICAgICAgLnNlYXJjaC1pbnB1dCB7XG4gICAgICAgIHdpZHRoOiAxMDAlO1xuICAgICAgICBwYWRkaW5nOiAwLjM1cmVtIDEuNzVyZW0gMC4zNXJlbSAxLjg1cmVtO1xuICAgICAgICBib3JkZXI6IDFweCBzb2xpZCB2YXIoLS10aGVtZS0zLWJvcmRlciwgI2NiZDVlMSk7XG4gICAgICAgIGJvcmRlci1yYWRpdXM6IDAuNDVyZW07XG4gICAgICAgIGZvbnQtc2l6ZTogMC44MjVyZW07XG4gICAgICAgIGJhY2tncm91bmQ6IHZhcigtLWJnLTEsICNmZmZmZmYpO1xuICAgICAgICBjb2xvcjogdmFyKC0tdGhlbWUtMy10ZXh0LTEsICMwZjE3MmEpO1xuICAgICAgICBvdXRsaW5lOiBub25lO1xuICAgICAgICB1c2VyLXNlbGVjdDogdGV4dDtcbiAgICAgICAgdHJhbnNpdGlvbjogYm9yZGVyLWNvbG9yIDAuMTVzIGVhc2UsIGJveC1zaGFkb3cgMC4xNXMgZWFzZTtcbiAgICAgIH1cblxuICAgICAgLnNlYXJjaC1pbnB1dDpmb2N1cyB7XG4gICAgICAgIGJvcmRlci1jb2xvcjogdmFyKC0tYnV0dG9uLTEsICM0ZjQ2ZTUpO1xuICAgICAgICBib3gtc2hhZG93OiAwIDAgMCAycHggcmdiYSg3OSwgNzAsIDIyOSwgMC4xNSk7XG4gICAgICB9XG5cbiAgICAgIC5jbGVhci1zZWFyY2gtYnRuIHtcbiAgICAgICAgcG9zaXRpb246IGFic29sdXRlO1xuICAgICAgICByaWdodDogMC4zNXJlbTtcbiAgICAgICAgYmFja2dyb3VuZDogdHJhbnNwYXJlbnQ7XG4gICAgICAgIGJvcmRlcjogbm9uZTtcbiAgICAgICAgY29sb3I6IHZhcigtLXRoZW1lLTMtdGV4dC0zLCAjOTRhM2I4KTtcbiAgICAgICAgY3Vyc29yOiBwb2ludGVyO1xuICAgICAgICBkaXNwbGF5OiBmbGV4O1xuICAgICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xuICAgICAgICBqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcbiAgICAgIH1cblxuICAgICAgLmNsZWFyLXNlYXJjaC1idG4gbWF0LWljb24ge1xuICAgICAgICBmb250LXNpemU6IDAuOXJlbTtcbiAgICAgICAgd2lkdGg6IDAuOXJlbTtcbiAgICAgICAgaGVpZ2h0OiAwLjlyZW07XG4gICAgICB9XG5cbiAgICAgIC50b2dnbGUtbGFiZWwge1xuICAgICAgICBkaXNwbGF5OiBmbGV4O1xuICAgICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xuICAgICAgICBnYXA6IDAuMzVyZW07XG4gICAgICAgIGZvbnQtc2l6ZTogMC43NzVyZW07XG4gICAgICAgIGZvbnQtd2VpZ2h0OiA2MDA7XG4gICAgICAgIGNvbG9yOiB2YXIoLS10aGVtZS0zLXRleHQtMiwgIzMzNDE1NSk7XG4gICAgICAgIGN1cnNvcjogcG9pbnRlcjtcbiAgICAgIH1cblxuICAgICAgLnRvZ2dsZS1sYWJlbCBpbnB1dFt0eXBlPSdjaGVja2JveCddIHtcbiAgICAgICAgYWNjZW50LWNvbG9yOiB2YXIoLS1idXR0b24tMSwgIzRmNDZlNSk7XG4gICAgICAgIGN1cnNvcjogcG9pbnRlcjtcbiAgICAgIH1cblxuICAgICAgLyogQ2F0ZWdvcnkgVGFicyAqL1xuICAgICAgLmNhdGVnb3J5LXRhYnMge1xuICAgICAgICBkaXNwbGF5OiBmbGV4O1xuICAgICAgICBnYXA6IDAuMjVyZW07XG4gICAgICAgIHBhZGRpbmc6IDAuMzVyZW0gMC44NzVyZW0gMDtcbiAgICAgICAgYm9yZGVyLWJvdHRvbTogMXB4IHNvbGlkIHZhcigtLXRoZW1lLTMtYm9yZGVyLCAjZTJlOGYwKTtcbiAgICAgICAgb3ZlcmZsb3cteDogYXV0bztcbiAgICAgICAgYmFja2dyb3VuZDogdmFyKC0tYmctMiwgI2Y4ZmFmYyk7XG4gICAgICB9XG5cbiAgICAgIC50YWItYnRuIHtcbiAgICAgICAgZGlzcGxheTogZmxleDtcbiAgICAgICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAgICAgICAgZ2FwOiAwLjNyZW07XG4gICAgICAgIHBhZGRpbmc6IDAuNHJlbSAwLjZyZW07XG4gICAgICAgIGJvcmRlcjogbm9uZTtcbiAgICAgICAgYm9yZGVyLWJvdHRvbTogMnB4IHNvbGlkIHRyYW5zcGFyZW50O1xuICAgICAgICBiYWNrZ3JvdW5kOiB0cmFuc3BhcmVudDtcbiAgICAgICAgZm9udC1zaXplOiAwLjc3NXJlbTtcbiAgICAgICAgZm9udC13ZWlnaHQ6IDYwMDtcbiAgICAgICAgY29sb3I6IHZhcigtLXRoZW1lLTMtdGV4dC0zLCAjNjQ3NDhiKTtcbiAgICAgICAgY3Vyc29yOiBwb2ludGVyO1xuICAgICAgICB3aGl0ZS1zcGFjZTogbm93cmFwO1xuICAgICAgICB0cmFuc2l0aW9uOiBhbGwgMC4xMnMgZWFzZTtcbiAgICAgIH1cblxuICAgICAgLnRhYi1idG46aG92ZXIge1xuICAgICAgICBjb2xvcjogdmFyKC0tdGhlbWUtMy10ZXh0LTEsICMwZjE3MmEpO1xuICAgICAgfVxuXG4gICAgICAudGFiLWJ0bi5hY3RpdmUge1xuICAgICAgICBjb2xvcjogdmFyKC0tYnV0dG9uLTEsICM0ZjQ2ZTUpO1xuICAgICAgICBib3JkZXItYm90dG9tLWNvbG9yOiB2YXIoLS1idXR0b24tMSwgIzRmNDZlNSk7XG4gICAgICB9XG5cbiAgICAgIC50YWItY291bnQge1xuICAgICAgICBmb250LXNpemU6IDAuN3JlbTtcbiAgICAgICAgZm9udC13ZWlnaHQ6IDQwMDtcbiAgICAgICAgb3BhY2l0eTogMC43O1xuICAgICAgfVxuXG4gICAgICAvKiBUb29scyBHcmlkICovXG4gICAgICAudG9vbHMtY29udGFpbmVyIHtcbiAgICAgICAgcGFkZGluZzogMC42MjVyZW0gMC44NzVyZW07XG4gICAgICAgIG1heC1oZWlnaHQ6IDE0cmVtO1xuICAgICAgICBvdmVyZmxvdy15OiBhdXRvO1xuICAgICAgfVxuXG4gICAgICAudG9vbHMtZ3JpZCB7XG4gICAgICAgIGRpc3BsYXk6IGdyaWQ7XG4gICAgICAgIGdyaWQtdGVtcGxhdGUtY29sdW1uczogcmVwZWF0KGF1dG8tZmlsbCwgbWlubWF4KDUuNzVyZW0sIDFmcikpO1xuICAgICAgICBnYXA6IDAuNDVyZW07XG4gICAgICB9XG5cbiAgICAgIC5tYXRoLXRvb2wtYnRuIHtcbiAgICAgICAgZGlzcGxheTogZmxleDtcbiAgICAgICAgZmxleC1kaXJlY3Rpb246IGNvbHVtbjtcbiAgICAgICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAgICAgICAganVzdGlmeS1jb250ZW50OiBjZW50ZXI7XG4gICAgICAgIGdhcDogMC4yNXJlbTtcbiAgICAgICAgcGFkZGluZzogMC40NXJlbSAwLjI1cmVtO1xuICAgICAgICBiYWNrZ3JvdW5kOiB2YXIoLS1iZy0yLCAjZjhmYWZjKTtcbiAgICAgICAgYm9yZGVyOiAxcHggc29saWQgdmFyKC0tdGhlbWUtMy1ib3JkZXIsICNlMmU4ZjApO1xuICAgICAgICBib3JkZXItcmFkaXVzOiAwLjQ1cmVtO1xuICAgICAgICBjdXJzb3I6IHBvaW50ZXI7XG4gICAgICAgIHRyYW5zaXRpb246IGFsbCAwLjEycyBlYXNlO1xuICAgICAgICB0ZXh0LWFsaWduOiBjZW50ZXI7XG4gICAgICAgIG1pbi1oZWlnaHQ6IDMuNzVyZW07XG4gICAgICB9XG5cbiAgICAgIC5tYXRoLXRvb2wtYnRuOmhvdmVyIHtcbiAgICAgICAgYmFja2dyb3VuZDogdmFyKC0tYmctMSwgI2ZmZmZmZik7XG4gICAgICAgIGJvcmRlci1jb2xvcjogdmFyKC0tYnV0dG9uLTEsICM0ZjQ2ZTUpO1xuICAgICAgICB0cmFuc2Zvcm06IHRyYW5zbGF0ZVkoLTFweCk7XG4gICAgICAgIGJveC1zaGFkb3c6IDAgM3B4IDhweCByZ2JhKDc5LCA3MCwgMjI5LCAwLjEyKTtcbiAgICAgIH1cblxuICAgICAgLm1hdGgtdG9vbC1idG46YWN0aXZlIHtcbiAgICAgICAgdHJhbnNmb3JtOiB0cmFuc2xhdGVZKDApO1xuICAgICAgfVxuXG4gICAgICAudG9vbC1wcmV2aWV3IHtcbiAgICAgICAgZm9udC1zaXplOiAxcmVtO1xuICAgICAgICBtaW4taGVpZ2h0OiAxLjVyZW07XG4gICAgICAgIGRpc3BsYXk6IGZsZXg7XG4gICAgICAgIGFsaWduLWl0ZW1zOiBjZW50ZXI7XG4gICAgICAgIGp1c3RpZnktY29udGVudDogY2VudGVyO1xuICAgICAgICBjb2xvcjogdmFyKC0tdGhlbWUtMy10ZXh0LTEsICMwZjE3MmEpO1xuICAgICAgICBvdmVyZmxvdzogaGlkZGVuO1xuICAgICAgfVxuXG4gICAgICAudG9vbC1uYW1lIHtcbiAgICAgICAgZm9udC1zaXplOiAwLjY3NXJlbTtcbiAgICAgICAgZm9udC13ZWlnaHQ6IDUwMDtcbiAgICAgICAgY29sb3I6IHZhcigtLXRoZW1lLTMtdGV4dC0zLCAjNjQ3NDhiKTtcbiAgICAgICAgbWF4LXdpZHRoOiAxMDAlO1xuICAgICAgICBvdmVyZmxvdzogaGlkZGVuO1xuICAgICAgICB0ZXh0LW92ZXJmbG93OiBlbGxpcHNpcztcbiAgICAgICAgd2hpdGUtc3BhY2U6IG5vd3JhcDtcbiAgICAgIH1cblxuICAgICAgLmVtcHR5LXJlc3VsdHMge1xuICAgICAgICBkaXNwbGF5OiBmbGV4O1xuICAgICAgICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xuICAgICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xuICAgICAgICBqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcbiAgICAgICAgcGFkZGluZzogMS43NXJlbSAxcmVtO1xuICAgICAgICBjb2xvcjogdmFyKC0tdGhlbWUtMy10ZXh0LTMsICM2NDc0OGIpO1xuICAgICAgICB0ZXh0LWFsaWduOiBjZW50ZXI7XG4gICAgICB9XG5cbiAgICAgIC5lbXB0eS1yZXN1bHRzIG1hdC1pY29uIHtcbiAgICAgICAgZm9udC1zaXplOiAycmVtO1xuICAgICAgICB3aWR0aDogMnJlbTtcbiAgICAgICAgaGVpZ2h0OiAycmVtO1xuICAgICAgICBtYXJnaW4tYm90dG9tOiAwLjI1cmVtO1xuICAgICAgICBvcGFjaXR5OiAwLjU7XG4gICAgICB9XG5cbiAgICAgIC5idG4tcmVzZXQtc2VhcmNoIHtcbiAgICAgICAgbWFyZ2luLXRvcDogMC4zNXJlbTtcbiAgICAgICAgcGFkZGluZzogMC4yNXJlbSAwLjY1cmVtO1xuICAgICAgICBiYWNrZ3JvdW5kOiB2YXIoLS1idXR0b24tMSwgIzRmNDZlNSk7XG4gICAgICAgIGNvbG9yOiAjZmZmZmZmO1xuICAgICAgICBib3JkZXI6IG5vbmU7XG4gICAgICAgIGJvcmRlci1yYWRpdXM6IDAuMzVyZW07XG4gICAgICAgIGZvbnQtc2l6ZTogMC43NXJlbTtcbiAgICAgICAgY3Vyc29yOiBwb2ludGVyO1xuICAgICAgfVxuXG4gICAgICAvKiBGb290ZXIgKi9cbiAgICAgIC50b29sYmFyLWZvb3RlciB7XG4gICAgICAgIGRpc3BsYXk6IGZsZXg7XG4gICAgICAgIGFsaWduLWl0ZW1zOiBjZW50ZXI7XG4gICAgICAgIGp1c3RpZnktY29udGVudDogc3BhY2UtYmV0d2VlbjtcbiAgICAgICAgcGFkZGluZzogMC40NXJlbSAwLjg3NXJlbTtcbiAgICAgICAgYmFja2dyb3VuZDogdmFyKC0tYmctMiwgI2Y4ZmFmYyk7XG4gICAgICAgIGJvcmRlci10b3A6IDFweCBzb2xpZCB2YXIoLS10aGVtZS0zLWJvcmRlciwgI2UyZThmMCk7XG4gICAgICB9XG5cbiAgICAgIC5xdWljay1oZWxwZXJzIHtcbiAgICAgICAgZGlzcGxheTogZmxleDtcbiAgICAgICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAgICAgICAgZ2FwOiAwLjM1cmVtO1xuICAgICAgICBmbGV4LXdyYXA6IHdyYXA7XG4gICAgICB9XG5cbiAgICAgIC5xdWljay1sYWJlbCB7XG4gICAgICAgIGZvbnQtc2l6ZTogMC43MjVyZW07XG4gICAgICAgIGZvbnQtd2VpZ2h0OiA3MDA7XG4gICAgICAgIGNvbG9yOiB2YXIoLS10aGVtZS0zLXRleHQtMywgIzY0NzQ4Yik7XG4gICAgICB9XG5cbiAgICAgIC5xdWljay10YWctYnRuIHtcbiAgICAgICAgcGFkZGluZzogMC4xNXJlbSAwLjQ1cmVtO1xuICAgICAgICBib3JkZXI6IDFweCBkYXNoZWQgdmFyKC0tdGhlbWUtMy1ib3JkZXIsICNjYmQ1ZTEpO1xuICAgICAgICBib3JkZXItcmFkaXVzOiAwLjM1cmVtO1xuICAgICAgICBiYWNrZ3JvdW5kOiB2YXIoLS1iZy0xLCAjZmZmZmZmKTtcbiAgICAgICAgZm9udC1zaXplOiAwLjcyNXJlbTtcbiAgICAgICAgZm9udC1mYW1pbHk6IG1vbm9zcGFjZTtcbiAgICAgICAgY29sb3I6IHZhcigtLXRoZW1lLTMtdGV4dC0yLCAjMzM0MTU1KTtcbiAgICAgICAgY3Vyc29yOiBwb2ludGVyO1xuICAgICAgICB0cmFuc2l0aW9uOiBhbGwgMC4xMnMgZWFzZTtcbiAgICAgIH1cblxuICAgICAgLnF1aWNrLXRhZy1idG46aG92ZXIge1xuICAgICAgICBib3JkZXItY29sb3I6IHZhcigtLWJ1dHRvbi0xLCAjNGY0NmU1KTtcbiAgICAgICAgY29sb3I6IHZhcigtLWJ1dHRvbi0xLCAjNGY0NmU1KTtcbiAgICAgICAgYmFja2dyb3VuZDogcmdiYSg3OSwgNzAsIDIyOSwgMC4wNSk7XG4gICAgICB9XG5cbiAgICAgIC8qIFJlLW9wZW4gRmxvYXRpbmcgQnViYmxlIEJ1dHRvbiAtIFJvdW5kIENpcmNsZSAqL1xuICAgICAgLnJlb3Blbi1tYXRoLXRvb2xzLWJ0biB7XG4gICAgICAgIHBvc2l0aW9uOiBmaXhlZDtcbiAgICAgICAgYm90dG9tOiAxLjVyZW07XG4gICAgICAgIHJpZ2h0OiAxLjVyZW07XG4gICAgICAgIHotaW5kZXg6IDEwMDQwO1xuICAgICAgICBkaXNwbGF5OiBmbGV4O1xuICAgICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xuICAgICAgICBqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcbiAgICAgICAgd2lkdGg6IDMuMjVyZW07XG4gICAgICAgIGhlaWdodDogMy4yNXJlbTtcbiAgICAgICAgcGFkZGluZzogMDtcbiAgICAgICAgYmFja2dyb3VuZDogbGluZWFyLWdyYWRpZW50KDEzNWRlZywgIzRmNDZlNSwgIzA2YjZkNCk7XG4gICAgICAgIGNvbG9yOiAjZmZmZmZmO1xuICAgICAgICBib3JkZXI6IG5vbmU7XG4gICAgICAgIGJvcmRlci1yYWRpdXM6IDUwJTtcbiAgICAgICAgYm94LXNoYWRvdzogMCA0cHggMTZweCByZ2JhKDc5LCA3MCwgMjI5LCAwLjQpO1xuICAgICAgICBjdXJzb3I6IHBvaW50ZXI7XG4gICAgICAgIHRyYW5zaXRpb246IGFsbCAwLjJzIGVhc2U7XG4gICAgICB9XG5cbiAgICAgIC5yZW9wZW4tbWF0aC10b29scy1idG46aG92ZXIge1xuICAgICAgICB0cmFuc2Zvcm06IHRyYW5zbGF0ZVkoLTJweCkgc2NhbGUoMS4wNSk7XG4gICAgICAgIGJveC1zaGFkb3c6IDAgNnB4IDIycHggcmdiYSg3OSwgNzAsIDIyOSwgMC41NSk7XG4gICAgICB9XG5cbiAgICAgIC5idWJibGUtc3ltYm9sIHtcbiAgICAgICAgZm9udC1zaXplOiAxLjVyZW07XG4gICAgICAgIGZvbnQtd2VpZ2h0OiA3MDA7XG4gICAgICAgIGxpbmUtaGVpZ2h0OiAxO1xuICAgICAgfVxuXG4gICAgICAuYnViYmxlLXRhcmdldC1kb3Qge1xuICAgICAgICBwb3NpdGlvbjogYWJzb2x1dGU7XG4gICAgICAgIHRvcDogMnB4O1xuICAgICAgICByaWdodDogMnB4O1xuICAgICAgICB3aWR0aDogMC41NXJlbTtcbiAgICAgICAgaGVpZ2h0OiAwLjU1cmVtO1xuICAgICAgICBib3JkZXItcmFkaXVzOiA1MCU7XG4gICAgICAgIGJhY2tncm91bmQ6ICMyMmM1NWU7XG4gICAgICAgIGJvcmRlcjogMnB4IHNvbGlkICNmZmZmZmY7XG4gICAgICB9XG5cbiAgICAgIC5jdXN0b20tc2Nyb2xsYmFyOjotd2Via2l0LXNjcm9sbGJhciB7XG4gICAgICAgIHdpZHRoOiA1cHg7XG4gICAgICAgIGhlaWdodDogNXB4O1xuICAgICAgfVxuXG4gICAgICAuY3VzdG9tLXNjcm9sbGJhcjo6LXdlYmtpdC1zY3JvbGxiYXItdGh1bWIge1xuICAgICAgICBiYWNrZ3JvdW5kOiByZ2JhKDE0OCwgMTYzLCAxODQsIDAuNCk7XG4gICAgICAgIGJvcmRlci1yYWRpdXM6IDNweDtcbiAgICAgIH1cblxuICAgICAgLmN1c3RvbS1zY3JvbGxiYXI6Oi13ZWJraXQtc2Nyb2xsYmFyLXRodW1iOmhvdmVyIHtcbiAgICAgICAgYmFja2dyb3VuZDogcmdiYSgxNDgsIDE2MywgMTg0LCAwLjcpO1xuICAgICAgfVxuICAgICJdLCJzb3VyY2VSb290IjoiIn0= */"]
    });
  }
}

/***/ }),

/***/ 5233:
/*!************************************************************************!*\
  !*** ./src/app/shared/components/math-render/math-render.component.ts ***!
  \************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   MathRenderComponent: () => (/* binding */ MathRenderComponent)
/* harmony export */ });
/* harmony import */ var _angular_common__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @angular/common */ 316);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @angular/core */ 7580);
/* harmony import */ var _services_math_service__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../../services/math.service */ 4064);



class MathRenderComponent {
  constructor(mathService) {
    this.mathService = mathService;
    this.text = '';
    this.subject = '';
    this.safeContent = '';
  }
  ngOnInit() {
    this.updateContent();
  }
  ngOnChanges(changes) {
    if (changes['text'] || changes['subject']) {
      this.updateContent();
    }
  }
  updateContent() {
    this.safeContent = this.mathService.renderSafe(this.text, this.subject);
  }
  static {
    this.ɵfac = function MathRenderComponent_Factory(t) {
      return new (t || MathRenderComponent)(_angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵdirectiveInject"](_services_math_service__WEBPACK_IMPORTED_MODULE_0__.MathService));
    };
  }
  static {
    this.ɵcmp = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵdefineComponent"]({
      type: MathRenderComponent,
      selectors: [["app-math-render"]],
      inputs: {
        text: "text",
        subject: "subject"
      },
      standalone: true,
      features: [_angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵNgOnChangesFeature"], _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵStandaloneFeature"]],
      decls: 1,
      vars: 1,
      consts: [[1, "math-rendered-content", 3, "innerHTML"]],
      template: function MathRenderComponent_Template(rf, ctx) {
        if (rf & 1) {
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelement"](0, "span", 0);
        }
        if (rf & 2) {
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵproperty"]("innerHTML", ctx.safeContent, _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵsanitizeHtml"]);
        }
      },
      dependencies: [_angular_common__WEBPACK_IMPORTED_MODULE_2__.CommonModule],
      styles: ["[_nghost-%COMP%] {\n  display: inline;\n}\n\n.math-rendered-content[_ngcontent-%COMP%] {\n  display: inline;\n  word-break: break-word;\n}\n\n[_nghost-%COMP%]     .katex-display {\n  margin: 0.4rem 0;\n  overflow-x: auto;\n  overflow-y: hidden;\n  padding: 0.2rem 0;\n}\n\n[_nghost-%COMP%]     .katex {\n  font-size: 1.05em;\n  text-rendering: auto;\n}\n\n[_nghost-%COMP%]     .katex-error {\n  color: #ef4444;\n}\n\n[_nghost-%COMP%]     .paper-code-block {\n  display: block;\n  margin: 6px 0;\n  padding: 8px 11px;\n  background: #f8fafc;\n  border: 1px solid #cbd5e1;\n  border-left: 3px solid #6366f1;\n  border-radius: 6px;\n  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;\n  font-size: 12px;\n  line-height: 1.45;\n  color: #0f172a;\n  white-space: pre-wrap;\n  word-break: break-word;\n}\n\n[_nghost-%COMP%]     .paper-inline-code {\n  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;\n  font-size: 0.9em;\n  background: #f1f5f9;\n  border: 1px solid #e2e8f0;\n  border-radius: 4px;\n  padding: 1px 4px;\n  color: #0f172a;\n}\n/*# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIndlYnBhY2s6Ly8uL3NyYy9hcHAvc2hhcmVkL2NvbXBvbmVudHMvbWF0aC1yZW5kZXIvbWF0aC1yZW5kZXIuY29tcG9uZW50LnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQUNNO0VBQ0UsZUFBQTtBQUFSOztBQUVNO0VBQ0UsZUFBQTtFQUNBLHNCQUFBO0FBQ1I7O0FBQ007RUFDRSxnQkFBQTtFQUNBLGdCQUFBO0VBQ0Esa0JBQUE7RUFDQSxpQkFBQTtBQUVSOztBQUFNO0VBQ0UsaUJBQUE7RUFDQSxvQkFBQTtBQUdSOztBQURNO0VBQ0UsY0FBQTtBQUlSOztBQUZNO0VBQ0UsY0FBQTtFQUNBLGFBQUE7RUFDQSxpQkFBQTtFQUNBLG1CQUFBO0VBQ0EseUJBQUE7RUFDQSw4QkFBQTtFQUNBLGtCQUFBO0VBQ0EsNkVBQUE7RUFDQSxlQUFBO0VBQ0EsaUJBQUE7RUFDQSxjQUFBO0VBQ0EscUJBQUE7RUFDQSxzQkFBQTtBQUtSOztBQUhNO0VBQ0UsNkVBQUE7RUFDQSxnQkFBQTtFQUNBLG1CQUFBO0VBQ0EseUJBQUE7RUFDQSxrQkFBQTtFQUNBLGdCQUFBO0VBQ0EsY0FBQTtBQU1SIiwic291cmNlc0NvbnRlbnQiOlsiXG4gICAgICA6aG9zdCB7XG4gICAgICAgIGRpc3BsYXk6IGlubGluZTtcbiAgICAgIH1cbiAgICAgIC5tYXRoLXJlbmRlcmVkLWNvbnRlbnQge1xuICAgICAgICBkaXNwbGF5OiBpbmxpbmU7XG4gICAgICAgIHdvcmQtYnJlYWs6IGJyZWFrLXdvcmQ7XG4gICAgICB9XG4gICAgICA6aG9zdCA6Om5nLWRlZXAgLmthdGV4LWRpc3BsYXkge1xuICAgICAgICBtYXJnaW46IDAuNHJlbSAwO1xuICAgICAgICBvdmVyZmxvdy14OiBhdXRvO1xuICAgICAgICBvdmVyZmxvdy15OiBoaWRkZW47XG4gICAgICAgIHBhZGRpbmc6IDAuMnJlbSAwO1xuICAgICAgfVxuICAgICAgOmhvc3QgOjpuZy1kZWVwIC5rYXRleCB7XG4gICAgICAgIGZvbnQtc2l6ZTogMS4wNWVtO1xuICAgICAgICB0ZXh0LXJlbmRlcmluZzogYXV0bztcbiAgICAgIH1cbiAgICAgIDpob3N0IDo6bmctZGVlcCAua2F0ZXgtZXJyb3Ige1xuICAgICAgICBjb2xvcjogI2VmNDQ0NDtcbiAgICAgIH1cbiAgICAgIDpob3N0IDo6bmctZGVlcCAucGFwZXItY29kZS1ibG9jayB7XG4gICAgICAgIGRpc3BsYXk6IGJsb2NrO1xuICAgICAgICBtYXJnaW46IDZweCAwO1xuICAgICAgICBwYWRkaW5nOiA4cHggMTFweDtcbiAgICAgICAgYmFja2dyb3VuZDogI2Y4ZmFmYztcbiAgICAgICAgYm9yZGVyOiAxcHggc29saWQgI2NiZDVlMTtcbiAgICAgICAgYm9yZGVyLWxlZnQ6IDNweCBzb2xpZCAjNjM2NmYxO1xuICAgICAgICBib3JkZXItcmFkaXVzOiA2cHg7XG4gICAgICAgIGZvbnQtZmFtaWx5OiB1aS1tb25vc3BhY2UsIFNGTW9uby1SZWd1bGFyLCBNZW5sbywgTW9uYWNvLCBDb25zb2xhcywgbW9ub3NwYWNlO1xuICAgICAgICBmb250LXNpemU6IDEycHg7XG4gICAgICAgIGxpbmUtaGVpZ2h0OiAxLjQ1O1xuICAgICAgICBjb2xvcjogIzBmMTcyYTtcbiAgICAgICAgd2hpdGUtc3BhY2U6IHByZS13cmFwO1xuICAgICAgICB3b3JkLWJyZWFrOiBicmVhay13b3JkO1xuICAgICAgfVxuICAgICAgOmhvc3QgOjpuZy1kZWVwIC5wYXBlci1pbmxpbmUtY29kZSB7XG4gICAgICAgIGZvbnQtZmFtaWx5OiB1aS1tb25vc3BhY2UsIFNGTW9uby1SZWd1bGFyLCBNZW5sbywgTW9uYWNvLCBDb25zb2xhcywgbW9ub3NwYWNlO1xuICAgICAgICBmb250LXNpemU6IDAuOWVtO1xuICAgICAgICBiYWNrZ3JvdW5kOiAjZjFmNWY5O1xuICAgICAgICBib3JkZXI6IDFweCBzb2xpZCAjZTJlOGYwO1xuICAgICAgICBib3JkZXItcmFkaXVzOiA0cHg7XG4gICAgICAgIHBhZGRpbmc6IDFweCA0cHg7XG4gICAgICAgIGNvbG9yOiAjMGYxNzJhO1xuICAgICAgfVxuICAgICJdLCJzb3VyY2VSb290IjoiIn0= */"]
    });
  }
}

/***/ }),

/***/ 4481:
/*!************************************************************************!*\
  !*** ./src/app/shared/components/navbar-main/navbar-main.component.ts ***!
  \************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   NavbarMainComponent: () => (/* binding */ NavbarMainComponent)
/* harmony export */ });
/* harmony import */ var _angular_common__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(/*! @angular/common */ 316);
/* harmony import */ var rxjs__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! rxjs */ 1567);
/* harmony import */ var _angular_router__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @angular/router */ 5072);
/* harmony import */ var _angular_material_dialog__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! @angular/material/dialog */ 2587);
/* harmony import */ var _angular_material_snack_bar__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! @angular/material/snack-bar */ 3347);
/* harmony import */ var _angular_material_icon__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(/*! @angular/material/icon */ 3840);
/* harmony import */ var _angular_material_button__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(/*! @angular/material/button */ 4175);
/* harmony import */ var src_app_shared_api_config__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! src/app/shared/api.config */ 1892);
/* harmony import */ var _environments_version__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../../../environments/version */ 3653);
/* harmony import */ var _services_institute_terminology_service__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../services/institute-terminology.service */ 275);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @angular/core */ 7580);
/* harmony import */ var _home_service_auth_service__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../home/service/auth.service */ 2241);
/* harmony import */ var _services_page_meta_service__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../services/page-meta.service */ 3413);
/* harmony import */ var _angular_common_http__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! @angular/common/http */ 6443);
/* harmony import */ var _services_global_institute_context_service__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../../services/global-institute-context.service */ 4769);
/* harmony import */ var _services_sidenav_service__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../../services/sidenav.service */ 546);
/* harmony import */ var src_app_shared_services_notification_service__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! src/app/shared/services/notification.service */ 8701);
/* harmony import */ var _services_ai_credit_notification_service__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../../services/ai-credit-notification.service */ 54);
























const _c0 = ["logoutConfirmationDialog"];
function NavbarMainComponent_div_1_Template(rf, ctx) {
  if (rf & 1) {
    const _r9 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](0, "div", 34);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵlistener"]("click", function NavbarMainComponent_div_1_Template_div_click_0_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵrestoreView"](_r9);
      const ctx_r8 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵresetView"](ctx_r8.onToastClick());
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](1, "div", 35)(2, "mat-icon");
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](3);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](4, "div", 36)(5, "div", 37);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](6);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](7, "div", 38);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](8, "Click to view AI Credits");
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](9, "button", 39);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵlistener"]("click", function NavbarMainComponent_div_1_Template_button_click_9_listener($event) {
      _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵrestoreView"](_r9);
      const ctx_r10 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵresetView"](ctx_r10.dismissToast($event));
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](10, "mat-icon");
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](11, "close");
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()()();
  }
  if (rf & 2) {
    const ctx_r0 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵnextContext"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("ngClass", ctx_r0.getCardTierClass(ctx_r0.floatingToast));
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](3);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtextInterpolate"](ctx_r0.getNotificationIcon(ctx_r0.floatingToast));
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](3);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtextInterpolate"](ctx_r0.getNotificationTitle(ctx_r0.floatingToast));
  }
}
function NavbarMainComponent_button_4_Template(rf, ctx) {
  if (rf & 1) {
    const _r12 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](0, "button", 40);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵlistener"]("click", function NavbarMainComponent_button_4_Template_button_click_0_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵrestoreView"](_r12);
      const ctx_r11 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵresetView"](ctx_r11.toggleMobileNav());
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](1, "mat-icon", 41);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](2, "menu");
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()();
  }
}
function NavbarMainComponent_div_8_div_4_span_4_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](0, "span", 51);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
  }
  if (rf & 2) {
    const ctx_r14 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵnextContext"](3);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("ngClass", ctx_r14.highestAlertLevel);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtextInterpolate1"](" ", ctx_r14.unreadNotificationCount > 99 ? "99+" : ctx_r14.unreadNotificationCount, " ");
  }
}
function NavbarMainComponent_div_8_div_4_div_5_span_7_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](0, "span", 62);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
  }
  if (rf & 2) {
    const ctx_r16 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵnextContext"](4);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtextInterpolate1"]("", ctx_r16.unreadNotificationCount, " unread");
  }
}
function NavbarMainComponent_div_8_div_4_div_5_button_8_Template(rf, ctx) {
  if (rf & 1) {
    const _r22 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](0, "button", 63);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵlistener"]("click", function NavbarMainComponent_div_8_div_4_div_5_button_8_Template_button_click_0_listener($event) {
      _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵrestoreView"](_r22);
      const ctx_r21 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵnextContext"](4);
      return _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵresetView"](ctx_r21.markAllNotificationsAsRead($event));
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](1, "mat-icon", 18);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](2, "done_all");
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](3, "span");
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](4, "Mark all as read");
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()();
  }
}
function NavbarMainComponent_div_8_div_4_div_5_ng_container_10_div_1_span_9_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelement"](0, "span", 75);
  }
}
function NavbarMainComponent_div_8_div_4_div_5_ng_container_10_div_1_div_12_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](0, "div", 76);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
  }
  if (rf & 2) {
    const notif_r24 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵnextContext"]().$implicit;
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtextInterpolate"](notif_r24.message);
  }
}
function NavbarMainComponent_div_8_div_4_div_5_ng_container_10_div_1_Template(rf, ctx) {
  if (rf & 1) {
    const _r29 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](0, "div", 65);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵlistener"]("click", function NavbarMainComponent_div_8_div_4_div_5_ng_container_10_div_1_Template_div_click_0_listener() {
      const restoredCtx = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵrestoreView"](_r29);
      const notif_r24 = restoredCtx.$implicit;
      const ctx_r28 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵnextContext"](5);
      return _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵresetView"](ctx_r28.onNotificationClick(notif_r24));
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](1, "div", 66)(2, "mat-icon", 18);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](3);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](4, "div", 67)(5, "div", 68)(6, "div", 69);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](7);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](8, "div", 70);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtemplate"](9, NavbarMainComponent_div_8_div_4_div_5_ng_container_10_div_1_span_9_Template, 1, 0, "span", 71);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](10, "span", 72);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](11);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()()();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtemplate"](12, NavbarMainComponent_div_8_div_4_div_5_ng_container_10_div_1_div_12_Template, 2, 1, "div", 73);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](13, "button", 74);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵlistener"]("click", function NavbarMainComponent_div_8_div_4_div_5_ng_container_10_div_1_Template_button_click_13_listener($event) {
      const restoredCtx = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵrestoreView"](_r29);
      const notif_r24 = restoredCtx.$implicit;
      const ctx_r30 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵnextContext"](5);
      return _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵresetView"](ctx_r30.dismissNotification(notif_r24, $event));
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](14, "mat-icon", 18);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](15, "close");
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()()();
  }
  if (rf & 2) {
    const notif_r24 = ctx.$implicit;
    const ctx_r23 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵnextContext"](5);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵclassProp"]("unread", !notif_r24.is_read)("read", notif_r24.is_read);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("ngClass", ctx_r23.getCardTierClass(notif_r24));
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](3);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtextInterpolate"](ctx_r23.getNotificationIcon(notif_r24));
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](4);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtextInterpolate"](ctx_r23.getNotificationTitle(notif_r24));
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("ngIf", !notif_r24.is_read);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtextInterpolate"](ctx_r23.formatRelativeTime(notif_r24.created_date));
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("ngIf", notif_r24.message);
  }
}
function NavbarMainComponent_div_8_div_4_div_5_ng_container_10_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementContainerStart"](0);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtemplate"](1, NavbarMainComponent_div_8_div_4_div_5_ng_container_10_div_1_Template, 16, 10, "div", 64);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementContainerEnd"]();
  }
  if (rf & 2) {
    const ctx_r18 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵnextContext"](4);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("ngForOf", ctx_r18.creditNotifications)("ngForTrackBy", ctx_r18.trackNotificationById);
  }
}
function NavbarMainComponent_div_8_div_4_div_5_ng_template_11_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](0, "div", 77)(1, "div", 78)(2, "mat-icon", 79);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](3, "notifications_none");
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](4, "div", 80);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](5, "All Caught Up!");
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](6, "div", 81);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](7, "No new notifications at the moment.");
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()();
  }
}
function NavbarMainComponent_div_8_div_4_div_5_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](0, "div", 52);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵlistener"]("click", function NavbarMainComponent_div_8_div_4_div_5_Template_div_click_0_listener($event) {
      return $event.stopPropagation();
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](1, "div", 53)(2, "div", 54)(3, "mat-icon", 55);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](4, "notifications");
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](5, "span", 56);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](6, "Notifications");
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtemplate"](7, NavbarMainComponent_div_8_div_4_div_5_span_7_Template, 2, 1, "span", 57);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtemplate"](8, NavbarMainComponent_div_8_div_4_div_5_button_8_Template, 5, 0, "button", 58);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](9, "div", 59);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtemplate"](10, NavbarMainComponent_div_8_div_4_div_5_ng_container_10_Template, 2, 2, "ng-container", 60);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtemplate"](11, NavbarMainComponent_div_8_div_4_div_5_ng_template_11_Template, 8, 0, "ng-template", null, 61, _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtemplateRefExtractor"]);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()();
  }
  if (rf & 2) {
    const _r19 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵreference"](12);
    const ctx_r15 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵnextContext"](3);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](7);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("ngIf", ctx_r15.unreadNotificationCount > 0);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("ngIf", ctx_r15.unreadNotificationCount > 0);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("ngIf", ctx_r15.creditNotifications.length > 0)("ngIfElse", _r19);
  }
}
function NavbarMainComponent_div_8_div_4_Template(rf, ctx) {
  if (rf & 1) {
    const _r33 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](0, "div", 47)(1, "button", 48);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵlistener"]("click", function NavbarMainComponent_div_8_div_4_Template_button_click_1_listener($event) {
      _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵrestoreView"](_r33);
      const ctx_r32 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵnextContext"](2);
      return _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵresetView"](ctx_r32.toggleNotifications($event));
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](2, "mat-icon", 41);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](3, "notifications");
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtemplate"](4, NavbarMainComponent_div_8_div_4_span_4_Template, 2, 2, "span", 49);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtemplate"](5, NavbarMainComponent_div_8_div_4_div_5_Template, 13, 4, "div", 50);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
  }
  if (rf & 2) {
    const ctx_r13 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵnextContext"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵclassProp"]("is-open", ctx_r13.isNotificationPanelOpen);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵattribute"]("aria-expanded", ctx_r13.isNotificationPanelOpen);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](3);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("ngIf", ctx_r13.unreadNotificationCount > 0);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("ngIf", ctx_r13.isNotificationPanelOpen);
  }
}
function NavbarMainComponent_div_8_Template(rf, ctx) {
  if (rf & 1) {
    const _r35 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](0, "div", 42)(1, "div", 43)(2, "span", 44);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](3);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtemplate"](4, NavbarMainComponent_div_8_div_4_Template, 6, 5, "div", 45);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](5, "button", 46);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵlistener"]("click", function NavbarMainComponent_div_8_Template_button_click_5_listener($event) {
      _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵrestoreView"](_r35);
      const ctx_r34 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵresetView"](ctx_r34.openUserPanel($event));
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](6, "mat-icon", 41);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](7, "person");
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()()();
  }
  if (rf & 2) {
    const ctx_r2 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵnextContext"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("title", ctx_r2.instituteDisplayName);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtextInterpolate"](ctx_r2.instituteDisplayName);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("ngIf", ctx_r2.isAdminUser);
  }
}
function NavbarMainComponent_div_9_Template(rf, ctx) {
  if (rf & 1) {
    const _r37 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](0, "div", 82);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵlistener"]("click", function NavbarMainComponent_div_9_Template_div_click_0_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵrestoreView"](_r37);
      const ctx_r36 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵresetView"](ctx_r36.closeNotifications());
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
  }
}
function NavbarMainComponent_div_10_Template(rf, ctx) {
  if (rf & 1) {
    const _r39 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](0, "div", 83);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵlistener"]("click", function NavbarMainComponent_div_10_Template_div_click_0_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵrestoreView"](_r39);
      const ctx_r38 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵresetView"](ctx_r38.closeUserPanel());
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
  }
}
function NavbarMainComponent_button_95_Template(rf, ctx) {
  if (rf & 1) {
    const _r41 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](0, "button", 32);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵlistener"]("click", function NavbarMainComponent_button_95_Template_button_click_0_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵrestoreView"](_r41);
      const ctx_r40 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵresetView"](ctx_r40.openSettings());
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](1, "mat-icon", 18);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](2, "settings");
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](3, "span");
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](4, "Settings");
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()();
  }
}
function NavbarMainComponent_ng_template_101_Template(rf, ctx) {
  if (rf & 1) {
    const _r43 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](0, "div", 84)(1, "div", 85)(2, "header", 86)(3, "div", 87)(4, "mat-icon", 88);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](5, "logout");
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](6, "div", 89)(7, "h2", 90);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](8, "Sign out?");
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](9, "p", 91);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](10, "You will need to sign in again to access your account");
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()()();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](11, "footer", 92)(12, "button", 93);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵlistener"]("click", function NavbarMainComponent_ng_template_101_Template_button_click_12_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵrestoreView"](_r43);
      const ctx_r42 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵresetView"](ctx_r42.logout());
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](13, "Sign out");
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](14, "button", 94);
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵlistener"]("click", function NavbarMainComponent_ng_template_101_Template_button_click_14_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵrestoreView"](_r43);
      const ctx_r44 = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵresetView"](ctx_r44.dialog.closeAll());
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](15, "Cancel");
    _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()()()();
  }
}
class NavbarMainComponent {
  get highestAlertLevel() {
    const unread = this.creditNotifications.filter(n => !n.is_read);
    if (unread.some(n => n.severity === 'EXHAUSTED')) return 'exhausted';
    if (unread.some(n => n.severity === 'CRITICAL')) return 'critical';
    if (unread.some(n => n.severity === 'WARNING')) return 'warning';
    return 'info';
  }
  get isAdminUser() {
    let sessionUserRole = '';
    try {
      const rawUser = sessionStorage.getItem('user');
      if (rawUser) {
        const u = JSON.parse(rawUser);
        sessionUserRole = u?.role || u?.user_role || '';
      }
    } catch (e) {/* ignore */}
    const role = String(this.userObj?.user_role || this.userObj?.role || sessionUserRole || this.userRole || sessionStorage.getItem('userRole') || '').toLowerCase().trim();
    return ['admin', 'super_admin', 'superadmin', 'super-admin'].some(r => role === r || role.includes(r));
  }
  get isSuperAdmin() {
    let sessionUserRole = '';
    try {
      const rawUser = sessionStorage.getItem('user');
      if (rawUser) {
        const u = JSON.parse(rawUser);
        sessionUserRole = u?.role || u?.user_role || '';
      }
    } catch (e) {/* ignore */}
    const role = String(this.userObj?.user_role || this.userObj?.role || sessionUserRole || this.userRole || sessionStorage.getItem('userRole') || '').toLowerCase().trim();
    return ['super_admin', 'superadmin', 'super-admin'].some(r => role === r || role.includes('super'));
  }
  get terminology() {
    let industryType = this.userObj?.industry_type || this.userObj?.industry || sessionStorage.getItem('industry_type') || sessionStorage.getItem('industry') || this.globalInstituteContext?.activeInstitute?.industry_type || this.globalInstituteContext?.activeInstitute?.industry || '';
    if (!industryType) {
      const instName = (this.userInstituteDisplay || '').toLowerCase();
      if (instName.includes('school')) industryType = 'School';else if (instName.includes('college')) industryType = 'College';
    }
    return (0,_services_institute_terminology_service__WEBPACK_IMPORTED_MODULE_2__.getInstituteTerminology)(industryType);
  }
  get deptLabel() {
    return this.terminology.deptLabel;
  }
  get teamLabel() {
    return this.terminology.teamLabel;
  }
  get userInstituteDisplay() {
    const inst = this.userObj?.institute_name || this.userObj?.institute || this.instituteDisplayName || this.displayInstitute || this.instituteShortName || sessionStorage.getItem('institute') || '—';
    return inst && String(inst).trim() ? String(inst).trim() : '—';
  }
  get userEmailDisplay() {
    const email = this.userObj?.email || sessionStorage.getItem('email') || '';
    return email && String(email).trim() ? String(email).trim() : '—';
  }
  get roleDisplay() {
    let sessionUserRole = '';
    try {
      const rawUser = sessionStorage.getItem('user');
      if (rawUser) {
        const u = JSON.parse(rawUser);
        sessionUserRole = u?.role || u?.user_role || '';
      }
    } catch (e) {/* ignore */}
    const rawRole = this.userObj?.user_role || this.userObj?.role || sessionUserRole || this.userRole || sessionStorage.getItem('userRole') || '';
    const r = String(rawRole).toLowerCase().trim();
    if (['super_admin', 'superadmin', 'super-admin'].some(role => r === role || r.includes('super'))) return 'Super Admin';
    if (r === 'admin') return 'Admin';
    if (r === 'user' || r === 'student') return 'User';
    if (rawRole && String(rawRole).trim()) {
      const str = String(rawRole).trim();
      return str.charAt(0).toUpperCase() + str.slice(1);
    }
    return '—';
  }
  get teamDisplay() {
    const team = this.userObj?.team_name || this.userObj?.team || (typeof this.userObj?.team === 'object' ? this.userObj?.team?.team_name : '') || sessionStorage.getItem('team') || '—';
    return team && String(team).trim() ? String(team).trim() : '—';
  }
  get departmentDisplay() {
    const dept = this.userObj?.department_name || this.userObj?.department || (typeof this.userObj?.department === 'object' ? this.userObj?.department?.department_name : '') || sessionStorage.getItem('department') || '—';
    return dept && String(dept).trim() ? String(dept).trim() : '—';
  }
  get campusDisplay() {
    const campus = this.userObj?.campus_name || this.userObj?.campus || (typeof this.userObj?.campus === 'object' ? this.userObj?.campus?.campus_name : '') || sessionStorage.getItem('campus') || '—';
    return campus && String(campus).trim() ? String(campus).trim() : '—';
  }
  get cityDisplay() {
    const city = this.userObj?.city_name || this.userObj?.city || (typeof this.userObj?.city === 'object' ? this.userObj?.city?.city_name : '') || sessionStorage.getItem('city') || '—';
    return city && String(city).trim() ? String(city).trim() : '—';
  }
  constructor(router, authService, pageMeta, _snackBar, dialog, http, globalInstituteContext, sidenavService, notificationService, aiNotificationService) {
    this.router = router;
    this.authService = authService;
    this.pageMeta = pageMeta;
    this._snackBar = _snackBar;
    this.dialog = dialog;
    this.http = http;
    this.globalInstituteContext = globalInstituteContext;
    this.sidenavService = sidenavService;
    this.notificationService = notificationService;
    this.aiNotificationService = aiNotificationService;
    this.isUserPanelOpen = false;
    this.isLogin = false;
    this.appVersion = _environments_version__WEBPACK_IMPORTED_MODULE_1__.APP_VERSION;
    this.moduleName = '';
    this.moduleData = '';
    // Notifications State
    this.isNotificationPanelOpen = false;
    this.hasUnreadNotification = false;
    this.unreadNotificationCount = 0;
    this.creditNotifications = [];
    // Floating Toast State (Top-Right Floating Tooltip/Toast)
    this.floatingToast = null;
    this.toastTimer = null;
    this.creditAlertLevel = 'none';
    this.creditAlert = null;
    this.instituteShortName = (() => {
      try {
        const userStr = sessionStorage.getItem('user');
        if (userStr) {
          const user = JSON.parse(userStr);
          return user?.institute_short_name || '';
        }
        return '';
      } catch (e) {
        return '';
      }
    })();
    this.username = sessionStorage.getItem('username') || 'Guest';
    this.userRole = sessionStorage.getItem('userRole') || 'unknown user role';
    this.displayName = this.getStoredDisplayName();
    this.displayInstitute = sessionStorage.getItem('institute') || '';
    this.instituteDisplayName = this.getStoredInstituteName();
    this.userObj = (() => {
      try {
        const rawUser = sessionStorage.getItem('user');
        return rawUser ? JSON.parse(rawUser) : null;
      } catch (e) {
        return null;
      }
    })();
    this.initials = this.username ? this.username.split(' ').map(s => s[0]).slice(0, 2).join('').toUpperCase() : 'G';
    this.pageMetaSubscription = this.pageMeta.getMetaObservable().subscribe(m => {
      this.moduleName = m.title || '';
      this.moduleData = m.subtitle || '';
    });
    this.authSubscription = this.authService.isLoggedIn$.subscribe(v => {
      this.isLogin = !!v;
      if (this.isLogin) {
        this.checkAiCreditAlerts();
        this.initAiNotifications();
      }
    });
    this.userSubscription = this.authService.user$.subscribe(u => {
      if (u) {
        this.userObj = u;
        this.displayName = this.getUserDisplayName(u);
        this.displayInstitute = u.institute_name || u.institute || sessionStorage.getItem('institute') || '';
        this.instituteShortName = u.institute_short_name || this.instituteShortName;
        this.instituteDisplayName = this.getNavbarInstituteName(u.institute_name || u.institute || this.displayInstitute || this.instituteShortName);
        this.userRole = u.role || this.userRole;
        this.initials = (this.displayName || 'G').split(' ').map(s => s[0]).slice(0, 2).join('').toUpperCase();
        this.checkAiCreditAlerts();
        this.initAiNotifications();
      } else {
        this.displayName = this.getStoredDisplayName();
        this.displayInstitute = sessionStorage.getItem('institute') || '';
        this.instituteDisplayName = this.getNavbarInstituteName();
        this.initials = (this.displayName || 'G').split(' ').map(s => s[0]).slice(0, 2).join('').toUpperCase();
      }
    });
    this.globalInstituteSubscription = this.globalInstituteContext.selectedInstitute$.subscribe(() => {
      this.instituteDisplayName = this.getNavbarInstituteName();
      this.checkAiCreditAlerts();
      if (this.isAdminUser) {
        const activeInst = this.globalInstituteContext.activeInstituteId || (this.userObj?.institute_id ? String(this.userObj.institute_id) : null);
        this.aiNotificationService.setInstituteScope(activeInst);
      }
    });
    this.routerSubscription = this.router.events.pipe((0,rxjs__WEBPACK_IMPORTED_MODULE_10__.filter)(event => event instanceof _angular_router__WEBPACK_IMPORTED_MODULE_11__.NavigationEnd)).subscribe(() => {
      this.closeUserPanel();
      this.closeNotifications();
    });
  }
  toggleMobileNav() {
    this.sidenavService.toggleMobile();
  }
  ngOnInit() {
    this.checkAiCreditAlerts();
    this.initAiNotifications();
  }
  toggleNotifications(event) {
    if (event) event.stopPropagation();
    this.isNotificationPanelOpen = !this.isNotificationPanelOpen;
    if (this.isNotificationPanelOpen) {
      this.closeUserPanel();
    }
  }
  onDocumentClick(event) {
    if (this.isNotificationPanelOpen) {
      const target = event.target;
      if (!target.closest('.notifications-wrapper')) {
        this.closeNotifications();
      }
    }
  }
  closeNotifications() {
    this.isNotificationPanelOpen = false;
  }
  markNotificationAsRead(notificationId, event) {
    if (event) event.stopPropagation();
    this.aiNotificationService.markAsRead(notificationId).subscribe();
  }
  markAllNotificationsAsRead(event) {
    if (event) event.stopPropagation();
    this.aiNotificationService.markAllAsRead().subscribe({
      error: err => console.warn('[AiNotification] mark-all-read error:', err)
    });
  }
  onNotificationClick(notif) {
    if (!notif) return;
    // 1. Mark as read on backend (also updates notifications$ and unreadCount$)
    if (!notif.is_read) {
      this.aiNotificationService.markAsRead(notif.notification_id).subscribe({
        error: err => console.warn('[AiNotification] mark-read error:', err)
      });
    }
    // 2. Close notification dropdown
    this.closeNotifications();
    // 3. For regular school admins, navigate to their credits page.
    // For Super Admin: Do NOT switch organization and do NOT hijack context.
    // Super Admin stays on Profluent Lab Pvt. Ltd at all times.
    if (!this.isSuperAdmin) {
      this.router.navigate(['/admin/ai-credits']).catch(() => {
        this.router.navigateByUrl('/admin/ai-credits');
      });
    }
  }
  markNotificationsAsRead() {
    this.markAllNotificationsAsRead();
  }
  initAiNotifications() {
    if (!this.isAdminUser) return;
    const activeInst = this.globalInstituteContext.activeInstituteId || (this.userObj?.institute_id ? String(this.userObj.institute_id) : null);
    this.aiNotificationService.init(activeInst);
    if (!this.aiNotifSubscription) {
      this.aiNotifSubscription = this.aiNotificationService.notifications$.subscribe(notifs => {
        // Only keep unread notifications in the dropdown list so read ones disappear
        this.creditNotifications = (notifs || []).filter(n => !n.is_read);
      });
    }
    if (!this.aiUnreadSubscription) {
      this.aiUnreadSubscription = this.aiNotificationService.unreadCount$.subscribe(count => {
        this.unreadNotificationCount = count || 0;
        this.hasUnreadNotification = count > 0;
      });
    }
    if (!this.newNotifSubscription) {
      this.newNotifSubscription = this.aiNotificationService.newNotification$.subscribe(notif => {
        this.showFloatingToast(notif);
      });
    }
  }
  showFloatingToast(notif) {
    if (!notif) return;
    this.floatingToast = notif;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => {
      this.floatingToast = null;
    }, 7000);
  }
  onToastClick() {
    if (!this.floatingToast) return;
    const notif = this.floatingToast;
    this.floatingToast = null;
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.onNotificationClick(notif);
  }
  dismissToast(event) {
    if (event) event.stopPropagation();
    this.floatingToast = null;
    if (this.toastTimer) clearTimeout(this.toastTimer);
  }
  getNotificationTitle(notif) {
    if (!notif) return 'Notification';
    let baseTitle = notif.title || '';
    // Format credit addition if credits_amount or message has numbers
    if (notif.credits_amount) {
      const amt = Math.abs(Number(notif.credits_amount)).toLocaleString();
      baseTitle = `${amt} credits added by ${notif.created_by || 'Super Admin'}`;
    } else {
      const match = (notif.message || '').match(/Added\s+([0-9,]+)\s+credits/i);
      if (match && match[1]) {
        baseTitle = `${match[1]} credits added by ${notif.created_by || 'Super Admin'}`;
      }
    }
    // For Super Admin: prefix with organization / institute name for all industries
    const orgName = notif.institute_name || '';
    if (this.isSuperAdmin && orgName && !baseTitle.toLowerCase().includes(orgName.toLowerCase())) {
      return `${orgName}: ${baseTitle}`;
    }
    return baseTitle || 'Notification';
  }
  isCreditNotification(notif) {
    const et = String(notif?.event_type || '').toUpperCase();
    return ['LOW_BALANCE', 'CRITICAL_BALANCE', 'EXHAUSTED', 'ALLOCATION', 'RENEWAL', 'ADJUSTMENT'].includes(et) || String(notif?.title || '').toLowerCase().includes('credit');
  }
  dismissNotification(notif, event) {
    if (event) {
      event.stopPropagation();
      event.preventDefault();
    }
    if (!notif) return;
    if (!notif.is_read) {
      this.aiNotificationService.markAsRead(notif.notification_id).subscribe({
        error: err => console.warn('[AiNotification] mark-read error:', err)
      });
    }
  }
  getNotificationIcon(notif) {
    const sev = String(notif?.severity || '').toUpperCase();
    const evt = String(notif?.event_type || '').toUpperCase();
    const title = String(notif?.title || '').toLowerCase();
    const msg = String(notif?.message || '').toLowerCase();
    if (sev === 'EXHAUSTED' || sev === 'CRITICAL' || evt === 'EXHAUSTED' || evt === 'CRITICAL_BALANCE' || title.includes('insufficient') || title.includes('exhausted') || msg.includes('insufficient') || msg.includes('exhausted')) {
      return 'report_problem';
    }
    if (sev === 'WARNING' || evt === 'LOW_BALANCE' || title.includes('low') || msg.includes('low balance')) {
      return 'warning_amber';
    }
    return 'auto_awesome';
  }
  getCardTierClass(notif) {
    const sev = String(notif?.severity || '').toUpperCase();
    const evt = String(notif?.event_type || '').toUpperCase();
    const title = String(notif?.title || '').toLowerCase();
    const msg = String(notif?.message || '').toLowerCase();
    if (sev === 'EXHAUSTED' || sev === 'CRITICAL' || evt === 'EXHAUSTED' || evt === 'CRITICAL_BALANCE' || title.includes('insufficient') || title.includes('exhausted') || msg.includes('insufficient') || msg.includes('exhausted')) {
      return 'tier-critical';
    }
    if (sev === 'WARNING' || evt === 'LOW_BALANCE' || title.includes('low') || msg.includes('low balance')) {
      return 'tier-warning';
    }
    return 'tier-info';
  }
  formatRelativeTime(dateStr) {
    if (!dateStr) return '';
    try {
      const now = new Date();
      const past = new Date(dateStr.endsWith('Z') ? dateStr : dateStr + 'Z');
      const diffSec = Math.floor((now.getTime() - past.getTime()) / 1000);
      if (diffSec < 60) return 'Just now';
      const diffMin = Math.floor(diffSec / 60);
      if (diffMin < 60) return `${diffMin}m ago`;
      const diffHr = Math.floor(diffMin / 60);
      if (diffHr < 24) return `${diffHr}h ago`;
      const diffDay = Math.floor(diffHr / 24);
      if (diffDay < 7) return `${diffDay}d ago`;
      return past.toLocaleDateString();
    } catch {
      return '';
    }
  }
  trackNotificationById(index, item) {
    return item?.notification_id || String(index);
  }
  navigateToCredits() {
    this.closeNotifications();
    this.router.navigate(['/admin/ai-credits']);
  }
  checkAiCreditAlerts() {
    if (!this.isLogin || !this.isAdminUser) {
      this.creditAlertLevel = 'none';
      this.creditAlert = null;
      this.hasUnreadNotification = false;
      return;
    }
    const activeInstituteId = this.globalInstituteContext.activeInstituteId || (this.userObj?.institute_id ? String(this.userObj.institute_id) : '');
    const url = activeInstituteId ? `${src_app_shared_api_config__WEBPACK_IMPORTED_MODULE_0__.API_BASE}/ai-credits/summary?institute_id=${encodeURIComponent(activeInstituteId)}` : `${src_app_shared_api_config__WEBPACK_IMPORTED_MODULE_0__.API_BASE}/ai-credits/summary`;
    this.http.get(url).subscribe({
      next: res => {
        if (!res || !res.status || !res.data) return;
        const data = res.data;
        const remaining = Number(data.remaining_credits ?? 0);
        const allocated = Number(data.allocated_credits ?? 0);
        if (allocated === 0) {
          this.creditAlertLevel = 'none';
          this.creditAlert = null;
          this.hasUnreadNotification = false;
          return;
        }
        let newLevel = 'none';
        let alertObj = null;
        if (remaining <= 0) {
          newLevel = 'exhausted';
          alertObj = {
            title: 'AI Quota Exhausted',
            message: 'Your AI credits have reached 0. AI features are paused until refilled.',
            remainingText: '0 credits left',
            tierClass: 'tier-exhausted',
            icon: 'error'
          };
        } else if (remaining <= 5000) {
          newLevel = 'critical';
          alertObj = {
            title: 'Critical Low Balance Alert',
            message: `Only ${remaining.toLocaleString()} AI credits remaining! Refill immediately.`,
            remainingText: `${remaining.toLocaleString()} credits left (≤ 5,000)`,
            tierClass: 'tier-critical',
            icon: 'warning'
          };
        } else if (remaining <= 40000) {
          newLevel = 'warning';
          alertObj = {
            title: 'Low Balance Warning',
            message: `Remaining credits: ${remaining.toLocaleString()} (below the 40,000 threshold).`,
            remainingText: `${remaining.toLocaleString()} credits left (≤ 40,000)`,
            tierClass: 'tier-warning',
            icon: 'notifications_active'
          };
        } else {
          newLevel = 'none';
        }
        this.creditAlertLevel = newLevel;
        this.creditAlert = alertObj;
        if (newLevel !== 'none') {
          const lastTier = sessionStorage.getItem('last_notified_credit_tier');
          const isRead = sessionStorage.getItem('credit_notification_read') === 'true';
          // Pop up toast once per session unless tier escalates
          if (lastTier !== newLevel) {
            sessionStorage.setItem('last_notified_credit_tier', newLevel);
            sessionStorage.removeItem('credit_notification_read');
            this.hasUnreadNotification = true;
            if (newLevel === 'exhausted') {
              this.notificationService.error('AI Quota Exhausted! 0 credits remaining.');
            } else if (newLevel === 'critical') {
              this.notificationService.critical(`Critical Balance: Only ${remaining.toLocaleString()} credits remaining!`);
            } else if (newLevel === 'warning') {
              this.notificationService.warning(`Low Balance: ${remaining.toLocaleString()} credits left (below 40,000).`);
            }
          } else {
            this.hasUnreadNotification = !isRead;
          }
        } else {
          this.hasUnreadNotification = false;
        }
      },
      error: () => {}
    });
  }
  getUserDisplayName(user, fallback = 'Guest') {
    const fullName = [user?.first_name, user?.last_name].filter(Boolean).join(' ').trim();
    return user?.full_name || user?.fullname || user?.fullName || user?.displayName || fullName || user?.user_name || user?.name || user?.email || fallback;
  }
  getStoredDisplayName() {
    try {
      const raw = sessionStorage.getItem('user') || sessionStorage.getItem('user_profile');
      if (raw) return this.getUserDisplayName(JSON.parse(raw), sessionStorage.getItem('username') || 'Guest');
    } catch (e) {/* ignore */}
    return sessionStorage.getItem('username') || 'Guest';
  }
  getStoredInstituteName() {
    try {
      const raw = sessionStorage.getItem('user') || sessionStorage.getItem('user_profile');
      if (raw) {
        const user = JSON.parse(raw);
        return user?.institute_name || user?.institute || user?.institute_short_name || sessionStorage.getItem('institute') || this.instituteShortName || '';
      }
    } catch (e) {/* ignore */}
    return sessionStorage.getItem('institute') || this.instituteShortName || '';
  }
  getNavbarInstituteName(fallback) {
    const activeInstitute = this.globalInstituteContext.activeContext;
    return activeInstitute?.institute_name || fallback || this.getStoredInstituteName();
  }
  openUserPanel(event) {
    if (event) event.stopPropagation();
    this.isUserPanelOpen = true;
  }
  closeUserPanel() {
    this.isUserPanelOpen = false;
  }
  updateLoginStatus() {
    // kept for compatibility; primary source of truth is AuthService
    this.isLogin = this.authService.isLoggedIn;
  }
  openSettings() {
    this.closeUserPanel();
    const role = String(this.userObj?.user_role || this.userObj?.role || sessionStorage.getItem('userRole') || '').toLowerCase();
    if (['admin', 'super_admin', 'superadmin', 'super-admin'].includes(role)) {
      this.router.navigate(['/admin/settings']);
    } else {
      this._snackBar.open('Settings are available to administrators only', 'Close', {
        duration: 3000
      });
    }
  }
  confirmLogout() {
    this.closeUserPanel();
    this.dialog.open(this.logoutConfirmationDialog, {
      width: '420px',
      panelClass: 'logout-dialog-panel'
    });
  }
  logout() {
    const url = `${src_app_shared_api_config__WEBPACK_IMPORTED_MODULE_0__.API_BASE}/logout`;
    // include token and user id from sessionStorage if available
    const payload = {};
    const token = sessionStorage.getItem('token');
    // parse user and attach user_id to payload if present
    let userId = null;
    // explicit saved key (some flows may write user_id separately)
    try {
      userId = sessionStorage.getItem('user_id') || null;
    } catch (e) {
      userId = null;
    }
    try {
      const rawUser = sessionStorage.getItem('user');
      if (rawUser) {
        const u = JSON.parse(rawUser);
        // try a list of common id keys used by different backends
        const idKeys = ['id', 'user_id', 'userId', 'userid', '_id', 'uid'];
        for (const k of idKeys) {
          if (!userId && u && u[k] !== undefined && u[k] !== null) {
            userId = u[k];
            break;
          }
        }
      }
    } catch (e) {/* ignore parse errors */}
    // fallback: use username if no numeric id is available (server may accept this)
    if (!userId) {
      try {
        userId = sessionStorage.getItem('username') || null;
      } catch (e) {
        userId = null;
      }
    }
    if (userId) payload.user_id = userId;else console.warn('NavbarMainComponent.logout: user_id not found in sessionStorage; sending logout without user_id');
    // prepare headers: include Authorization only when token is present
    const headers = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    this.http.post(url, payload, {
      headers,
      observe: 'response'
    }).subscribe({
      next: res => {
        // clear client session via AuthService so all subscribers update
        try {
          this.authService.logout();
        } catch (e) {
          try {
            sessionStorage.clear();
          } catch (e) {}
        }
        this.dialog.closeAll();
        this._snackBar.open('You have been logged out', 'Close', {
          duration: 3000
        });
        this.router.navigate(['/']);
      },
      error: err => {
        // Even if server logout failed, clear local session and notify user
        try {
          this.authService.logout();
        } catch (e) {
          try {
            sessionStorage.clear();
          } catch (e) {}
        }
        this.dialog.closeAll();
        this._snackBar.open('Logout completed locally (server not reachable).', 'Close', {
          duration: 4000
        });
        this.router.navigate(['/']);
      }
    });
  }
  ngOnDestroy() {
    if (this.routerSubscription) this.routerSubscription.unsubscribe();
    if (this.authSubscription) this.authSubscription.unsubscribe();
    if (this.userSubscription) this.userSubscription.unsubscribe();
    if (this.pageMetaSubscription) this.pageMetaSubscription.unsubscribe();
    if (this.globalInstituteSubscription) this.globalInstituteSubscription.unsubscribe();
    if (this.aiNotifSubscription) this.aiNotifSubscription.unsubscribe();
    if (this.aiUnreadSubscription) this.aiUnreadSubscription.unsubscribe();
    if (this.newNotifSubscription) this.newNotifSubscription.unsubscribe();
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.aiNotificationService.closeStream();
  }
  static {
    this.ɵfac = function NavbarMainComponent_Factory(t) {
      return new (t || NavbarMainComponent)(_angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵdirectiveInject"](_angular_router__WEBPACK_IMPORTED_MODULE_11__.Router), _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵdirectiveInject"](_home_service_auth_service__WEBPACK_IMPORTED_MODULE_3__.AuthService), _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵdirectiveInject"](_services_page_meta_service__WEBPACK_IMPORTED_MODULE_4__.PageMetaService), _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵdirectiveInject"](_angular_material_snack_bar__WEBPACK_IMPORTED_MODULE_12__.MatSnackBar), _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵdirectiveInject"](_angular_material_dialog__WEBPACK_IMPORTED_MODULE_13__.MatDialog), _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵdirectiveInject"](_angular_common_http__WEBPACK_IMPORTED_MODULE_14__.HttpClient), _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵdirectiveInject"](_services_global_institute_context_service__WEBPACK_IMPORTED_MODULE_5__.GlobalInstituteContextService), _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵdirectiveInject"](_services_sidenav_service__WEBPACK_IMPORTED_MODULE_6__.SidenavService), _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵdirectiveInject"](src_app_shared_services_notification_service__WEBPACK_IMPORTED_MODULE_7__.NotificationService), _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵdirectiveInject"](_services_ai_credit_notification_service__WEBPACK_IMPORTED_MODULE_8__.AiCreditNotificationService));
    };
  }
  static {
    this.ɵcmp = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵdefineComponent"]({
      type: NavbarMainComponent,
      selectors: [["app-navbar-main"]],
      viewQuery: function NavbarMainComponent_Query(rf, ctx) {
        if (rf & 1) {
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵviewQuery"](_c0, 5);
        }
        if (rf & 2) {
          let _t;
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵqueryRefresh"](_t = _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵloadQuery"]()) && (ctx.logoutConfirmationDialog = _t.first);
        }
      },
      hostBindings: function NavbarMainComponent_HostBindings(rf, ctx) {
        if (rf & 1) {
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵlistener"]("click", function NavbarMainComponent_click_HostBindingHandler($event) {
            return ctx.onDocumentClick($event);
          }, false, _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵresolveDocument"]);
        }
      },
      standalone: true,
      features: [_angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵStandaloneFeature"]],
      decls: 103,
      vars: 27,
      consts: [["role", "banner", 1, "navbar-main"], ["class", "floating-notif-toast", "role", "alert", 3, "ngClass", "click", 4, "ngIf"], [1, "navbar-inner"], [1, "navbar-left"], ["mat-icon-button", "", "type", "button", "aria-label", "Toggle navigation menu", "class", "navbar-icon-btn mobile-menu-btn", "title", "Toggle side menu", 3, "click", 4, "ngIf"], [1, "app-title"], [1, "title"], ["class", "navbar-right", "role", "toolbar", "aria-label", "Top navigation actions", 4, "ngIf"], ["class", "notifications-backdrop", 3, "click", 4, "ngIf"], ["class", "user-panel-backdrop", 3, "click", 4, "ngIf"], ["role", "dialog", "aria-modal", "true", "aria-label", "User profile", 1, "user-side-panel"], [1, "user-panel-header"], [1, "user-panel-identity"], ["aria-label", "Profile logo", 1, "profile-avatar", 3, "title"], [1, "user-panel-title-block"], [1, "user-panel-eyebrow"], [1, "user-panel-name"], ["type", "button", "aria-label", "Close profile menu", "title", "Close", 1, "user-panel-close-btn", 3, "click"], ["fontSet", "material-icons-outlined"], [1, "user-panel-body"], [1, "profile-section-header"], ["fontSet", "material-icons-outlined", 1, "profile-section-icon"], [1, "profile-section-title"], [1, "profile-info-list"], [1, "profile-info-row"], [1, "profile-row-icon-wrap"], [1, "profile-row-content"], [1, "profile-row-label"], [1, "profile-row-value", 3, "title"], [1, "profile-row-value"], ["aria-label", "User menu options", 1, "user-panel-footer"], ["type", "button", "class", "user-panel-action-btn", 3, "click", 4, "ngIf"], ["type", "button", 1, "user-panel-action-btn", 3, "click"], ["logoutConfirmationDialog", ""], ["role", "alert", 1, "floating-notif-toast", 3, "ngClass", "click"], [1, "toast-icon-wrap"], [1, "toast-body"], [1, "toast-title"], [1, "toast-sub"], ["type", "button", "title", "Dismiss", "aria-label", "Close", 1, "toast-close-btn", 3, "click"], ["mat-icon-button", "", "type", "button", "aria-label", "Toggle navigation menu", "title", "Toggle side menu", 1, "navbar-icon-btn", "mobile-menu-btn", 3, "click"], ["fontSet", "material-icons-outlined", 1, "navbar-icon"], ["role", "toolbar", "aria-label", "Top navigation actions", 1, "navbar-right"], ["role", "complementary", "aria-label", "Institute", 1, "institute-inline"], [1, "institute-inline-name", 3, "title"], ["class", "notifications-wrapper", 4, "ngIf"], ["mat-icon-button", "", "aria-label", "Open user menu", "title", "User Profile Menu", 1, "navbar-icon-btn", "user-menu-btn", 3, "click"], [1, "notifications-wrapper"], ["mat-icon-button", "", "type", "button", "aria-label", "Show notifications", "title", "Notifications", 1, "navbar-icon-btn", "notifications-btn", 3, "click"], ["class", "badge-count", 3, "ngClass", 4, "ngIf"], ["class", "notifications-dropdown", "role", "region", "aria-label", "Notifications", 3, "click", 4, "ngIf"], [1, "badge-count", 3, "ngClass"], ["role", "region", "aria-label", "Notifications", 1, "notifications-dropdown", 3, "click"], [1, "notif-header"], [1, "notif-title-group"], ["fontSet", "material-icons-outlined", 1, "notif-header-icon"], [1, "notif-header-title"], ["class", "notif-count-pill", 4, "ngIf"], ["type", "button", "class", "notif-dismiss-btn", "title", "Mark all notifications as read", 3, "click", 4, "ngIf"], [1, "notif-body"], [4, "ngIf", "ngIfElse"], ["noAlertTpl", ""], [1, "notif-count-pill"], ["type", "button", "title", "Mark all notifications as read", 1, "notif-dismiss-btn", 3, "click"], ["class", "notif-card", "title", "Click to view AI Credits", 3, "ngClass", "unread", "read", "click", 4, "ngFor", "ngForOf", "ngForTrackBy"], ["title", "Click to view AI Credits", 1, "notif-card", 3, "ngClass", "click"], [1, "notif-card-icon-wrap"], [1, "notif-card-content"], [1, "notif-card-header-line"], [1, "notif-card-title"], [1, "notif-card-time-wrap"], ["class", "notif-unread-dot", "aria-hidden", "true", 4, "ngIf"], [1, "notif-time"], ["class", "notif-card-msg", 4, "ngIf"], ["type", "button", "title", "Dismiss notification", "aria-label", "Dismiss notification", 1, "btn-notif-remove", 3, "click"], ["aria-hidden", "true", 1, "notif-unread-dot"], [1, "notif-card-msg"], [1, "notif-empty"], [1, "notif-empty-icon-wrap"], ["fontSet", "material-icons-outlined", 1, "notif-empty-icon"], [1, "notif-empty-title"], [1, "notif-empty-sub"], [1, "notifications-backdrop", 3, "click"], [1, "user-panel-backdrop", 3, "click"], ["role", "dialog", "aria-modal", "true", "aria-labelledby", "logoutTitle", 1, "logout-modal-wrap"], ["tabindex", "-1", 1, "logout-card"], [1, "logout-header"], ["aria-hidden", "true", 1, "logout-graphic-wrap"], [1, "logout-graphic"], [1, "logout-titles"], ["id", "logoutTitle", 1, "logout-heading"], [1, "logout-sub"], ["role", "group", "aria-label", "Logout actions", 1, "modal-actions"], ["mat-flat-button", "", "aria-describedby", "logoutTitle", 1, "btn-logout", 3, "click"], ["mat-stroked-button", "", 1, "btn-cancel", 3, "click"]],
      template: function NavbarMainComponent_Template(rf, ctx) {
        if (rf & 1) {
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](0, "div", 0);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtemplate"](1, NavbarMainComponent_div_1_Template, 12, 3, "div", 1);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](2, "div", 2)(3, "div", 3);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtemplate"](4, NavbarMainComponent_button_4_Template, 3, 0, "button", 4);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](5, "div", 5)(6, "div", 6);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](7);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()()();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtemplate"](8, NavbarMainComponent_div_8_Template, 8, 3, "div", 7);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtemplate"](9, NavbarMainComponent_div_9_Template, 1, 0, "div", 8);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtemplate"](10, NavbarMainComponent_div_10_Template, 1, 0, "div", 9);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](11, "aside", 10)(12, "div", 11)(13, "div", 12)(14, "div", 13);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](15);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](16, "div", 14)(17, "span", 15);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](18, "WELCOME");
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](19, "h2", 16);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](20);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()()();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](21, "button", 17);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵlistener"]("click", function NavbarMainComponent_Template_button_click_21_listener() {
            return ctx.closeUserPanel();
          });
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](22, "mat-icon", 18);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](23, "close");
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()()();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](24, "div", 19)(25, "div", 20)(26, "mat-icon", 21);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](27, "person_outline");
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](28, "span", 22);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](29, "Profile Information");
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](30, "div", 23)(31, "div", 24)(32, "div", 25)(33, "mat-icon", 18);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](34, "apartment");
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](35, "div", 26)(36, "span", 27);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](37, "Institute Name");
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](38, "span", 28);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](39);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()()();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](40, "div", 24)(41, "div", 25)(42, "mat-icon", 18);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](43, "mail_outline");
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](44, "div", 26)(45, "span", 27);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](46, "Email");
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](47, "span", 28);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](48);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()()();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](49, "div", 24)(50, "div", 25)(51, "mat-icon", 18);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](52, "shield");
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](53, "div", 26)(54, "span", 27);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](55, "Role");
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](56, "span", 29);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](57);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()()();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](58, "div", 24)(59, "div", 25)(60, "mat-icon", 18);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](61, "school");
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](62, "div", 26)(63, "span", 27);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](64);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](65, "span", 28);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](66);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()()();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](67, "div", 24)(68, "div", 25)(69, "mat-icon", 18);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](70, "groups");
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](71, "div", 26)(72, "span", 27);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](73);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](74, "span", 28);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](75);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()()();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](76, "div", 24)(77, "div", 25)(78, "mat-icon", 18);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](79, "location_city");
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](80, "div", 26)(81, "span", 27);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](82, "Campus");
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](83, "span", 28);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](84);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()()();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](85, "div", 24)(86, "div", 25)(87, "mat-icon", 18);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](88, "place");
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](89, "div", 26)(90, "span", 27);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](91, "City");
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](92, "span", 28);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](93);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()()()()();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](94, "footer", 30);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtemplate"](95, NavbarMainComponent_button_95_Template, 5, 0, "button", 31);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](96, "button", 32);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵlistener"]("click", function NavbarMainComponent_Template_button_click_96_listener() {
            return ctx.confirmLogout();
          });
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](97, "mat-icon", 18);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](98, "logout");
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementStart"](99, "span");
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtext"](100, "Logout");
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵelementEnd"]()()()();
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtemplate"](101, NavbarMainComponent_ng_template_101_Template, 16, 0, "ng-template", null, 33, _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtemplateRefExtractor"]);
        }
        if (rf & 2) {
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("ngIf", ctx.floatingToast);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](3);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("ngIf", ctx.isLogin);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](3);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtextInterpolate"](ctx.moduleName);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("ngIf", ctx.isLogin);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("ngIf", ctx.isNotificationPanelOpen);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("ngIf", ctx.isUserPanelOpen);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵclassProp"]("open", ctx.isUserPanelOpen);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](3);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("title", ctx.displayName);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtextInterpolate"](ctx.initials);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](5);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtextInterpolate"](ctx.displayName);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](18);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("title", ctx.userInstituteDisplay);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtextInterpolate"](ctx.userInstituteDisplay);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](8);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("title", ctx.userEmailDisplay);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtextInterpolate"](ctx.userEmailDisplay);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](9);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtextInterpolate"](ctx.roleDisplay);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](7);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtextInterpolate"](ctx.deptLabel);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("title", ctx.departmentDisplay);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtextInterpolate"](ctx.departmentDisplay);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](7);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtextInterpolate"](ctx.teamLabel);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("title", ctx.teamDisplay);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtextInterpolate"](ctx.teamDisplay);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](8);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("title", ctx.campusDisplay);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtextInterpolate"](ctx.campusDisplay);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](8);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("title", ctx.cityDisplay);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵtextInterpolate"](ctx.cityDisplay);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵadvance"](2);
          _angular_core__WEBPACK_IMPORTED_MODULE_9__["ɵɵproperty"]("ngIf", ctx.isAdminUser);
        }
      },
      dependencies: [_angular_common__WEBPACK_IMPORTED_MODULE_15__.CommonModule, _angular_common__WEBPACK_IMPORTED_MODULE_15__.NgClass, _angular_common__WEBPACK_IMPORTED_MODULE_15__.NgForOf, _angular_common__WEBPACK_IMPORTED_MODULE_15__.NgIf, _angular_router__WEBPACK_IMPORTED_MODULE_11__.RouterModule, _angular_material_icon__WEBPACK_IMPORTED_MODULE_16__.MatIconModule, _angular_material_icon__WEBPACK_IMPORTED_MODULE_16__.MatIcon, _angular_material_dialog__WEBPACK_IMPORTED_MODULE_13__.MatDialogModule, _angular_material_snack_bar__WEBPACK_IMPORTED_MODULE_12__.MatSnackBarModule, _angular_material_button__WEBPACK_IMPORTED_MODULE_17__.MatButtonModule, _angular_material_button__WEBPACK_IMPORTED_MODULE_17__.MatButton, _angular_material_button__WEBPACK_IMPORTED_MODULE_17__.MatIconButton],
      styles: [".navbar-main[_ngcontent-%COMP%] {\n  background: linear-gradient(135deg, rgba(255, 255, 255, 0.97) 0%, rgba(248, 250, 252, 0.94) 100%);\n  backdrop-filter: blur(12px) saturate(180%);\n  color: var(--theme-2-text-1);\n  padding: 0.5rem 1.25rem;\n  position: relative;\n  z-index: 100;\n  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);\n}\n\n.navbar-inner[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  gap: 1rem;\n  justify-content: space-between;\n  height: 100%;\n}\n\n.navbar-left[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  gap: 0.75rem;\n  min-width: 0;\n}\n\n.app-title[_ngcontent-%COMP%] {\n  display: flex;\n  flex-direction: column;\n  gap: 0.125rem;\n  min-width: 0;\n  padding: 0.5rem 0.75rem;\n  border-radius: 0.875rem;\n  background: linear-gradient(135deg, rgba(255, 255, 255, 0.72) 0%, rgba(248, 250, 252, 0.18) 100%);\n  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s cubic-bezier(0.4, 0, 0.2, 1);\n}\n.app-title[_ngcontent-%COMP%]:hover {\n  background: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(99, 102, 241, 0.08) 100%);\n  box-shadow: 0 10px 24px rgba(99, 102, 241, 0.08);\n  transform: translateY(-1px);\n}\n.app-title[_ngcontent-%COMP%]   .title[_ngcontent-%COMP%] {\n  font-weight: 800;\n  font-size: 1rem;\n  line-height: 1.2;\n  background: linear-gradient(135deg, var(--theme-3-text-1) 0%, var(--theme-2-text-1) 100%);\n  -webkit-background-clip: text;\n  -webkit-text-fill-color: transparent;\n  background-clip: text;\n  letter-spacing: -0.02em;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  position: relative;\n  display: inline-block;\n  width: -moz-fit-content;\n  width: fit-content;\n  text-transform: capitalize;\n  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), filter 0.3s cubic-bezier(0.4, 0, 0.2, 1);\n}\n.app-title[_ngcontent-%COMP%]   .subtitle[_ngcontent-%COMP%] {\n  display: inline-flex;\n  align-items: center;\n  gap: 0.5rem;\n  font-size: 0.75rem;\n  font-weight: 600;\n  letter-spacing: 0.12em;\n  white-space: nowrap;\n  color: var(--theme-2-text-2);\n  text-transform: uppercase;\n  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1);\n}\n.app-title[_ngcontent-%COMP%]   .subtitle[_ngcontent-%COMP%]::before {\n  content: \"//\";\n  font-weight: 700;\n  background: linear-gradient(135deg, var(--button-1) 0%, var(--button-1-hover) 100%);\n  -webkit-background-clip: text;\n  -webkit-text-fill-color: transparent;\n  background-clip: text;\n  opacity: 1;\n  letter-spacing: 0.14em;\n  transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);\n}\n.app-title[_ngcontent-%COMP%]   .subtitle[_ngcontent-%COMP%]::after {\n  content: \"\";\n  width: 0.35rem;\n  height: 0.35rem;\n  border-radius: 50%;\n  background: var(--button-1);\n  box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.12);\n}\n.app-title[_ngcontent-%COMP%]:hover   .subtitle[_ngcontent-%COMP%] {\n  transform: translateX(2px);\n}\n.app-title[_ngcontent-%COMP%]:hover   .subtitle[_ngcontent-%COMP%]::before {\n  transform: translateX(1px);\n}\n\n.navbar-right[_ngcontent-%COMP%] {\n  display: flex;\n  gap: 0.75rem;\n  align-items: center;\n  justify-content: flex-end;\n  flex-shrink: 0;\n}\n\n.navbar-icon-btn[_ngcontent-%COMP%] {\n  position: relative;\n  display: inline-flex !important;\n  align-items: center !important;\n  justify-content: center !important;\n  width: 2.5rem !important;\n  height: 2.5rem !important;\n  min-width: 2.5rem !important;\n  padding: 0 !important;\n  border-radius: 0.625rem !important;\n  background: #f8fafc;\n  border: 1px solid #e2e8f0;\n  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);\n  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);\n}\n.navbar-icon-btn[_ngcontent-%COMP%]::before {\n  content: \"\";\n  position: absolute;\n  inset: 0;\n  background: linear-gradient(135deg, rgba(99, 102, 241, 0.1) 0%, rgba(139, 92, 246, 0.06) 100%);\n  border-radius: inherit;\n  opacity: 0;\n  transition: opacity 0.2s cubic-bezier(0.4, 0, 0.2, 1);\n}\n.navbar-icon-btn[_ngcontent-%COMP%]     .mat-mdc-button-persistent-ripple, .navbar-icon-btn[_ngcontent-%COMP%]     .mat-mdc-button-ripple {\n  border-radius: inherit;\n  overflow: hidden;\n}\n.navbar-icon-btn[_ngcontent-%COMP%]:hover {\n  transform: translateY(-1px);\n  background: #ffffff;\n  border-color: #cbd5e1;\n  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);\n}\n.navbar-icon-btn[_ngcontent-%COMP%]:hover::before {\n  opacity: 1;\n}\n.navbar-icon-btn[_ngcontent-%COMP%]:hover   .navbar-icon[_ngcontent-%COMP%] {\n  color: var(--button-1, #4f46e5);\n  transform: scale(1.06);\n}\n.navbar-icon-btn.is-open[_ngcontent-%COMP%] {\n  background: #eef2ff;\n  border-color: #c7d2fe;\n}\n.navbar-icon-btn.is-open[_ngcontent-%COMP%]   .navbar-icon[_ngcontent-%COMP%] {\n  color: #4f46e5;\n}\n.navbar-icon-btn[_ngcontent-%COMP%]:focus-visible {\n  outline: 2px solid var(--button-1, #4f46e5);\n  outline-offset: 2px;\n}\n.navbar-icon-btn[_ngcontent-%COMP%]:active {\n  transform: translateY(0) scale(0.97);\n}\n\n.navbar-icon[_ngcontent-%COMP%] {\n  font-family: \"Material Icons Outlined\" !important;\n  color: #334155;\n  font-size: 1.25rem;\n  width: 1.25rem;\n  height: 1.25rem;\n  margin: 0 !important;\n  line-height: 1 !important;\n  display: inline-flex !important;\n  align-items: center !important;\n  justify-content: center !important;\n  overflow: visible !important;\n  transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);\n  position: relative;\n  z-index: 1;\n}\n\n.notifications-wrapper[_ngcontent-%COMP%] {\n  position: relative;\n  display: inline-flex;\n  align-items: center;\n}\n\n.notifications-btn[_ngcontent-%COMP%] {\n  position: relative;\n  overflow: visible !important;\n}\n.notifications-btn[_ngcontent-%COMP%]   .badge-count[_ngcontent-%COMP%] {\n  position: absolute;\n  top: -0.375rem;\n  right: -0.375rem;\n  z-index: 3;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  min-width: 1.125rem;\n  height: 1.125rem;\n  padding: 0 0.3rem;\n  border-radius: 9999px;\n  background: #2563eb;\n  color: #ffffff;\n  font-size: 0.6875rem;\n  font-weight: 700;\n  line-height: 1;\n  letter-spacing: -0.01em;\n  text-align: center;\n  box-shadow: 0 2px 6px rgba(37, 99, 235, 0.35);\n  box-sizing: border-box;\n  pointer-events: none;\n}\n.notifications-btn[_ngcontent-%COMP%]   .badge-count.warning[_ngcontent-%COMP%], .notifications-btn[_ngcontent-%COMP%]   .badge-count.critical[_ngcontent-%COMP%], .notifications-btn[_ngcontent-%COMP%]   .badge-count.exhausted[_ngcontent-%COMP%], .notifications-btn[_ngcontent-%COMP%]   .badge-count.info[_ngcontent-%COMP%] {\n  background: #2563eb;\n  color: #ffffff;\n  box-shadow: 0 2px 6px rgba(37, 99, 235, 0.35);\n  animation: none;\n}\n.notifications-btn[_ngcontent-%COMP%]   .badge-dot[_ngcontent-%COMP%] {\n  position: absolute;\n  top: 0.15rem;\n  right: 0.15rem;\n  width: 0.65rem;\n  height: 0.65rem;\n  border-radius: 50%;\n  border: 2px solid #ffffff;\n  animation: _ngcontent-%COMP%_pulse-badge 1.8s ease-in-out infinite;\n}\n.notifications-btn[_ngcontent-%COMP%]   .badge-dot.warning[_ngcontent-%COMP%] {\n  background: #f59e0b;\n  box-shadow: 0 0 8px rgba(245, 158, 11, 0.7);\n}\n.notifications-btn[_ngcontent-%COMP%]   .badge-dot.critical[_ngcontent-%COMP%] {\n  background: #ef4444;\n  box-shadow: 0 0 10px rgba(239, 68, 68, 0.85);\n}\n.notifications-btn[_ngcontent-%COMP%]   .badge-dot.exhausted[_ngcontent-%COMP%] {\n  background: #991b1b;\n  box-shadow: 0 0 10px rgba(153, 27, 27, 0.9);\n}\n\n.notifications-backdrop[_ngcontent-%COMP%] {\n  position: fixed;\n  inset: 0;\n  z-index: 90;\n  background: transparent;\n  cursor: default;\n}\n\n.floating-notif-toast[_ngcontent-%COMP%] {\n  position: fixed;\n  top: 4.5rem;\n  right: 1.5rem;\n  z-index: 1100;\n  display: flex;\n  align-items: center;\n  gap: 0.75rem;\n  padding: 0.75rem 1rem;\n  border-radius: 10px;\n  background: #ffffff;\n  border: 1px solid #e2e8f0;\n  box-shadow: 0 10px 25px rgba(15, 23, 42, 0.16);\n  cursor: pointer;\n  max-width: 380px;\n  animation: _ngcontent-%COMP%_toastSlideIn 0.3s cubic-bezier(0.16, 1, 0.3, 1);\n  transition: all 0.2s ease;\n}\n.floating-notif-toast[_ngcontent-%COMP%]:hover {\n  transform: translateY(-2px);\n  box-shadow: 0 14px 30px rgba(15, 23, 42, 0.22);\n}\n.floating-notif-toast.tier-info[_ngcontent-%COMP%] {\n  border-left: 4px solid #16a34a;\n}\n.floating-notif-toast.tier-info[_ngcontent-%COMP%]   .toast-icon-wrap[_ngcontent-%COMP%] {\n  background: #dcfce7;\n  color: #16a34a;\n}\n.floating-notif-toast.tier-warning[_ngcontent-%COMP%] {\n  border-left: 4px solid #d97706;\n}\n.floating-notif-toast.tier-warning[_ngcontent-%COMP%]   .toast-icon-wrap[_ngcontent-%COMP%] {\n  background: #fef3c7;\n  color: #d97706;\n}\n.floating-notif-toast.tier-critical[_ngcontent-%COMP%], .floating-notif-toast.tier-exhausted[_ngcontent-%COMP%] {\n  border-left: 4px solid #dc2626;\n}\n.floating-notif-toast.tier-critical[_ngcontent-%COMP%]   .toast-icon-wrap[_ngcontent-%COMP%], .floating-notif-toast.tier-exhausted[_ngcontent-%COMP%]   .toast-icon-wrap[_ngcontent-%COMP%] {\n  background: #fee2e2;\n  color: #dc2626;\n}\n.floating-notif-toast[_ngcontent-%COMP%]   .toast-icon-wrap[_ngcontent-%COMP%] {\n  width: 2.25rem;\n  height: 2.25rem;\n  border-radius: 50%;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  flex-shrink: 0;\n}\n.floating-notif-toast[_ngcontent-%COMP%]   .toast-icon-wrap[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%] {\n  font-size: 1.25rem;\n  width: 1.25rem;\n  height: 1.25rem;\n}\n.floating-notif-toast[_ngcontent-%COMP%]   .toast-body[_ngcontent-%COMP%] {\n  flex: 1;\n  min-width: 0;\n}\n.floating-notif-toast[_ngcontent-%COMP%]   .toast-body[_ngcontent-%COMP%]   .toast-title[_ngcontent-%COMP%] {\n  font-size: 0.825rem;\n  font-weight: 500;\n  color: #0f172a;\n  line-height: 1.3;\n  margin-bottom: 0.15rem;\n}\n.floating-notif-toast[_ngcontent-%COMP%]   .toast-body[_ngcontent-%COMP%]   .toast-sub[_ngcontent-%COMP%] {\n  font-size: 0.7rem;\n  color: #64748b;\n}\n.floating-notif-toast[_ngcontent-%COMP%]   .toast-close-btn[_ngcontent-%COMP%] {\n  background: transparent;\n  border: none;\n  color: #94a3b8;\n  cursor: pointer;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 0.2rem;\n  border-radius: 4px;\n  margin-left: 0.25rem;\n}\n.floating-notif-toast[_ngcontent-%COMP%]   .toast-close-btn[_ngcontent-%COMP%]:hover {\n  color: #1e293b;\n  background: #f1f5f9;\n}\n.floating-notif-toast[_ngcontent-%COMP%]   .toast-close-btn[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%] {\n  font-size: 1.1rem;\n  width: 1.1rem;\n  height: 1.1rem;\n}\n\n@keyframes _ngcontent-%COMP%_toastSlideIn {\n  from {\n    opacity: 0;\n    transform: translateX(30px) scale(0.95);\n  }\n  to {\n    opacity: 1;\n    transform: translateX(0) scale(1);\n  }\n}\n.notifications-dropdown[_ngcontent-%COMP%] {\n  position: absolute;\n  top: calc(100% + 0.625rem);\n  right: 0;\n  width: 380px;\n  max-width: calc(100vw - 1.5rem);\n  background: #ffffff;\n  border: 1px solid #e2e8f0;\n  border-radius: 14px;\n  box-shadow: 0 20px 40px -12px rgba(15, 23, 42, 0.16), 0 4px 12px -2px rgba(15, 23, 42, 0.06);\n  z-index: 1050;\n  overflow: hidden;\n  animation: _ngcontent-%COMP%_dropdownFadeIn 0.18s cubic-bezier(0.4, 0, 0.2, 1);\n  pointer-events: auto;\n  display: flex;\n  flex-direction: column;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-header[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 0.75rem;\n  padding: 0.875rem 1rem;\n  background: #f8fafc;\n  border-bottom: 1px solid #e2e8f0;\n  flex-shrink: 0;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-header[_ngcontent-%COMP%]   .notif-title-group[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  gap: 0.5rem;\n  font-weight: 700;\n  font-size: 0.9375rem;\n  color: #0f172a;\n  min-width: 0;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-header[_ngcontent-%COMP%]   .notif-title-group[_ngcontent-%COMP%]   .notif-header-icon[_ngcontent-%COMP%] {\n  font-size: 1.15rem;\n  width: 1.15rem;\n  height: 1.15rem;\n  color: #4f46e5;\n  flex-shrink: 0;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-header[_ngcontent-%COMP%]   .notif-title-group[_ngcontent-%COMP%]   .notif-count-pill[_ngcontent-%COMP%] {\n  font-size: 0.6875rem;\n  font-weight: 700;\n  background: #eef2ff;\n  color: #4338ca;\n  border: 1px solid #c7d2fe;\n  padding: 0.125rem 0.5rem;\n  border-radius: 9999px;\n  white-space: nowrap;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-header[_ngcontent-%COMP%]   .notif-dismiss-btn[_ngcontent-%COMP%] {\n  display: inline-flex;\n  align-items: center;\n  gap: 0.25rem;\n  background: transparent;\n  border: none;\n  color: #4f46e5;\n  font-size: 0.75rem;\n  font-weight: 600;\n  cursor: pointer;\n  padding: 0.3rem 0.5rem;\n  border-radius: 6px;\n  white-space: nowrap;\n  transition: background 0.15s cubic-bezier(0.4, 0, 0.2, 1), color 0.15s cubic-bezier(0.4, 0, 0.2, 1);\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-header[_ngcontent-%COMP%]   .notif-dismiss-btn[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%] {\n  font-size: 0.95rem;\n  width: 0.95rem;\n  height: 0.95rem;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-header[_ngcontent-%COMP%]   .notif-dismiss-btn[_ngcontent-%COMP%]:hover {\n  color: #3730a3;\n  background: #eef2ff;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-body[_ngcontent-%COMP%] {\n  padding: 0.5rem;\n  max-height: 360px;\n  overflow-y: auto;\n  display: flex;\n  flex-direction: column;\n  gap: 0.375rem;\n  overscroll-behavior: contain;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-body[_ngcontent-%COMP%]::-webkit-scrollbar {\n  width: 5px;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-body[_ngcontent-%COMP%]::-webkit-scrollbar-track {\n  background: transparent;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-body[_ngcontent-%COMP%]::-webkit-scrollbar-thumb {\n  background: #cbd5e1;\n  border-radius: 9999px;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-body[_ngcontent-%COMP%]::-webkit-scrollbar-thumb:hover {\n  background: #94a3b8;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: flex-start;\n  gap: 0.75rem;\n  padding: 0.75rem;\n  border-radius: 10px;\n  background: #ffffff;\n  border: 1px solid #e2e8f0;\n  cursor: pointer;\n  transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);\n  position: relative;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card[_ngcontent-%COMP%]:hover {\n  background: #f8fafc;\n  border-color: #cbd5e1;\n  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.05);\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card[_ngcontent-%COMP%]:hover   .btn-notif-remove[_ngcontent-%COMP%] {\n  opacity: 1;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card.unread[_ngcontent-%COMP%] {\n  background: #ffffff;\n  border-color: #e2e8f0;\n  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card.unread[_ngcontent-%COMP%]   .notif-card-title[_ngcontent-%COMP%] {\n  font-weight: 600;\n  color: #0f172a;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card.read[_ngcontent-%COMP%] {\n  opacity: 0.78;\n  background: #f8fafc;\n  border-color: #f1f5f9;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card.read[_ngcontent-%COMP%]   .notif-card-title[_ngcontent-%COMP%] {\n  font-weight: 500;\n  color: #475569;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card.tier-info[_ngcontent-%COMP%]   .notif-card-icon-wrap[_ngcontent-%COMP%] {\n  background: #dcfce7;\n  color: #16a34a;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card.tier-info.unread[_ngcontent-%COMP%] {\n  border-left: 3px solid #16a34a;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card.tier-warning[_ngcontent-%COMP%] {\n  background: #fffdf5;\n  border-color: #fde68a;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card.tier-warning[_ngcontent-%COMP%]   .notif-card-icon-wrap[_ngcontent-%COMP%] {\n  background: #fef3c7;\n  color: #d97706;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card.tier-warning.unread[_ngcontent-%COMP%] {\n  border-left: 3px solid #d97706;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card.tier-critical[_ngcontent-%COMP%], .notifications-dropdown[_ngcontent-%COMP%]   .notif-card.tier-exhausted[_ngcontent-%COMP%] {\n  background: #fff8f8;\n  border-color: #fecaca;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card.tier-critical[_ngcontent-%COMP%]   .notif-card-icon-wrap[_ngcontent-%COMP%], .notifications-dropdown[_ngcontent-%COMP%]   .notif-card.tier-exhausted[_ngcontent-%COMP%]   .notif-card-icon-wrap[_ngcontent-%COMP%] {\n  background: #fee2e2;\n  color: #dc2626;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card.tier-critical[_ngcontent-%COMP%]   .notif-card-title[_ngcontent-%COMP%], .notifications-dropdown[_ngcontent-%COMP%]   .notif-card.tier-exhausted[_ngcontent-%COMP%]   .notif-card-title[_ngcontent-%COMP%] {\n  color: #991b1b;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card.tier-critical.unread[_ngcontent-%COMP%], .notifications-dropdown[_ngcontent-%COMP%]   .notif-card.tier-exhausted.unread[_ngcontent-%COMP%] {\n  border-left: 3px solid #dc2626;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card[_ngcontent-%COMP%]   .btn-notif-remove[_ngcontent-%COMP%] {\n  background: transparent;\n  border: none;\n  padding: 0.25rem;\n  border-radius: 6px;\n  cursor: pointer;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  color: #94a3b8;\n  opacity: 0.7;\n  transition: all 0.15s cubic-bezier(0.4, 0, 0.2, 1);\n  flex-shrink: 0;\n  margin-top: -0.125rem;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card[_ngcontent-%COMP%]   .btn-notif-remove[_ngcontent-%COMP%]:hover {\n  opacity: 1;\n  background: rgba(220, 38, 38, 0.1);\n  color: #dc2626;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card[_ngcontent-%COMP%]   .btn-notif-remove[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%] {\n  font-size: 1rem;\n  width: 1rem;\n  height: 1rem;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card[_ngcontent-%COMP%]   .notif-card-icon-wrap[_ngcontent-%COMP%] {\n  width: 2.25rem;\n  height: 2.25rem;\n  border-radius: 10px;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  flex-shrink: 0;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card[_ngcontent-%COMP%]   .notif-card-icon-wrap[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%] {\n  font-size: 1.2rem;\n  width: 1.2rem;\n  height: 1.2rem;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card[_ngcontent-%COMP%]   .notif-card-content[_ngcontent-%COMP%] {\n  flex: 1;\n  min-width: 0;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card[_ngcontent-%COMP%]   .notif-card-content[_ngcontent-%COMP%]   .notif-card-header-line[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: flex-start;\n  justify-content: space-between;\n  gap: 0.5rem;\n  margin-bottom: 0.25rem;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card[_ngcontent-%COMP%]   .notif-card-content[_ngcontent-%COMP%]   .notif-card-header-line[_ngcontent-%COMP%]   .notif-card-title[_ngcontent-%COMP%] {\n  font-size: 0.8125rem;\n  font-weight: 600;\n  color: #0f172a;\n  line-height: 1.35;\n  word-break: break-word;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card[_ngcontent-%COMP%]   .notif-card-content[_ngcontent-%COMP%]   .notif-card-header-line[_ngcontent-%COMP%]   .notif-card-time-wrap[_ngcontent-%COMP%] {\n  display: inline-flex;\n  align-items: center;\n  gap: 0.35rem;\n  flex-shrink: 0;\n  margin-top: 0.1rem;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card[_ngcontent-%COMP%]   .notif-card-content[_ngcontent-%COMP%]   .notif-card-header-line[_ngcontent-%COMP%]   .notif-unread-dot[_ngcontent-%COMP%] {\n  width: 0.45rem;\n  height: 0.45rem;\n  border-radius: 50%;\n  background: #4f46e5;\n  flex-shrink: 0;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card[_ngcontent-%COMP%]   .notif-card-content[_ngcontent-%COMP%]   .notif-card-header-line[_ngcontent-%COMP%]   .notif-time[_ngcontent-%COMP%] {\n  font-size: 0.6875rem;\n  font-weight: 500;\n  color: #64748b;\n  white-space: nowrap;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-card[_ngcontent-%COMP%]   .notif-card-content[_ngcontent-%COMP%]   .notif-card-msg[_ngcontent-%COMP%] {\n  font-size: 0.775rem;\n  color: #475569;\n  line-height: 1.4;\n  margin: 0;\n  display: -webkit-box;\n  -webkit-line-clamp: 2;\n  -webkit-box-orient: vertical;\n  overflow: hidden;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-footer[_ngcontent-%COMP%] {\n  padding: 0.625rem 1rem;\n  background: #f8fafc;\n  border-top: 1px solid #e2e8f0;\n  text-align: center;\n  flex-shrink: 0;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-footer[_ngcontent-%COMP%]   .notif-footer-link[_ngcontent-%COMP%] {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 0.375rem;\n  width: 100%;\n  background: transparent;\n  border: none;\n  color: #4f46e5;\n  font-size: 0.8125rem;\n  font-weight: 600;\n  cursor: pointer;\n  padding: 0.375rem 0.75rem;\n  border-radius: 8px;\n  transition: background 0.15s cubic-bezier(0.4, 0, 0.2, 1), color 0.15s cubic-bezier(0.4, 0, 0.2, 1);\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-footer[_ngcontent-%COMP%]   .notif-footer-link[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%] {\n  font-size: 1rem;\n  width: 1rem;\n  height: 1rem;\n  transition: transform 0.15s cubic-bezier(0.4, 0, 0.2, 1);\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-footer[_ngcontent-%COMP%]   .notif-footer-link[_ngcontent-%COMP%]:hover {\n  background: #eef2ff;\n  color: #3730a3;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-footer[_ngcontent-%COMP%]   .notif-footer-link[_ngcontent-%COMP%]:hover   mat-icon[_ngcontent-%COMP%] {\n  transform: translateX(2px);\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-empty[_ngcontent-%COMP%] {\n  text-align: center;\n  padding: 2.25rem 1.25rem;\n  color: #64748b;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-empty[_ngcontent-%COMP%]   .notif-empty-icon-wrap[_ngcontent-%COMP%] {\n  width: 3rem;\n  height: 3rem;\n  border-radius: 50%;\n  background: #f1f5f9;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  margin-bottom: 0.75rem;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-empty[_ngcontent-%COMP%]   .notif-empty-icon[_ngcontent-%COMP%] {\n  font-size: 1.5rem;\n  width: 1.5rem;\n  height: 1.5rem;\n  color: #64748b;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-empty[_ngcontent-%COMP%]   .notif-empty-title[_ngcontent-%COMP%] {\n  font-size: 0.9375rem;\n  font-weight: 600;\n  color: #0f172a;\n  margin-bottom: 0.25rem;\n}\n.notifications-dropdown[_ngcontent-%COMP%]   .notif-empty[_ngcontent-%COMP%]   .notif-empty-sub[_ngcontent-%COMP%] {\n  font-size: 0.8125rem;\n  color: #64748b;\n}\n\n@keyframes _ngcontent-%COMP%_dropdownFadeIn {\n  from {\n    opacity: 0;\n    transform: translateY(-8px);\n  }\n  to {\n    opacity: 1;\n    transform: translateY(0);\n  }\n}\n.mobile-menu-btn[_ngcontent-%COMP%] {\n  display: none !important;\n}\n\n.user-menu-btn[_ngcontent-%COMP%]:hover::before {\n  background: linear-gradient(135deg, rgba(99, 102, 241, 0.12) 0%, rgba(139, 92, 246, 0.08) 100%);\n}\n\n.user-panel-backdrop[_ngcontent-%COMP%] {\n  position: fixed;\n  inset: 0;\n  z-index: 1000;\n  background: rgba(15, 23, 42, 0.58);\n  backdrop-filter: blur(2px);\n  animation: _ngcontent-%COMP%_backdropFadeIn 0.2s cubic-bezier(0.4, 0, 0.2, 1);\n}\n\n.user-side-panel[_ngcontent-%COMP%] {\n  position: fixed;\n  top: 0;\n  right: 0;\n  z-index: 1001;\n  width: min(390px, 90vw);\n  height: 100vh;\n  height: 100dvh;\n  max-height: 100dvh;\n  background: var(--theme-1);\n  color: var(--theme-1-text-1);\n  border-left: 1px solid var(--theme-1-border, rgba(255, 255, 255, 0.08));\n  box-shadow: -18px 0 40px rgba(15, 23, 42, 0.28);\n  transform: translateX(100%);\n  transition: transform 0.26s cubic-bezier(0.4, 0, 0.2, 1);\n  display: flex;\n  flex-direction: column;\n  overflow: hidden;\n}\n\n.user-side-panel.open[_ngcontent-%COMP%] {\n  transform: translateX(0);\n}\n\n.user-panel-header[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 1.25rem 1.5rem;\n  border-bottom: 1px solid var(--theme-1-border, rgba(255, 255, 255, 0.08));\n  flex-shrink: 0;\n}\n\n.user-panel-identity[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  gap: 0.875rem;\n  min-width: 0;\n}\n\n.profile-avatar[_ngcontent-%COMP%] {\n  width: 2.75rem;\n  height: 2.75rem;\n  min-width: 2.75rem;\n  border-radius: 50%;\n  background: linear-gradient(135deg, var(--button-1) 0%, var(--button-1-hover) 100%);\n  color: var(--button-text-1, #ffffff);\n  font-weight: 700;\n  font-size: 1rem;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  box-shadow: 0 2px 10px rgba(31, 123, 255, 0.35);\n}\n\n.user-panel-title-block[_ngcontent-%COMP%] {\n  display: flex;\n  flex-direction: column;\n  gap: 0.2rem;\n  min-width: 0;\n}\n\n.user-panel-eyebrow[_ngcontent-%COMP%] {\n  color: var(--theme-1-text-2);\n  opacity: 0.75;\n  font-size: 0.6875rem;\n  font-weight: 600;\n  letter-spacing: 0.08em;\n  text-transform: uppercase;\n  line-height: 1.2;\n}\n\n.user-panel-name[_ngcontent-%COMP%] {\n  margin: 0;\n  color: var(--theme-1-text-1);\n  font-size: 1.0625rem;\n  font-weight: 700;\n  line-height: 1.3;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.user-panel-close-btn[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 2rem;\n  height: 2rem;\n  background: transparent;\n  border: none;\n  border-radius: 0.5rem;\n  color: var(--theme-1-text-2);\n  cursor: pointer;\n  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);\n  flex-shrink: 0;\n}\n.user-panel-close-btn[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%] {\n  font-size: 1.25rem;\n  width: 1.25rem;\n  height: 1.25rem;\n}\n.user-panel-close-btn[_ngcontent-%COMP%]:hover {\n  background: var(--theme-1-hanover-bg, rgba(255, 255, 255, 0.08));\n  color: var(--theme-1-text-1);\n  transform: scale(1.06);\n}\n\n.user-panel-body[_ngcontent-%COMP%] {\n  flex: 1 1 auto;\n  min-height: 0;\n  overflow-y: auto;\n  overflow-x: hidden;\n  padding: 1.25rem 1.5rem 1.5rem;\n  display: flex;\n  flex-direction: column;\n  gap: 0.875rem;\n  -webkit-overflow-scrolling: touch;\n  overscroll-behavior: contain;\n}\n.user-panel-body[_ngcontent-%COMP%]::-webkit-scrollbar {\n  width: 5px;\n}\n.user-panel-body[_ngcontent-%COMP%]::-webkit-scrollbar-track {\n  background: transparent;\n}\n.user-panel-body[_ngcontent-%COMP%]::-webkit-scrollbar-thumb {\n  background: rgba(255, 255, 255, 0.15);\n  border-radius: 4px;\n}\n.user-panel-body[_ngcontent-%COMP%]::-webkit-scrollbar-thumb:hover {\n  background: rgba(255, 255, 255, 0.28);\n}\n\n.profile-section-header[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  gap: 0.625rem;\n  padding-bottom: 0.625rem;\n  border-bottom: 1px solid var(--theme-1-border, rgba(255, 255, 255, 0.08));\n  color: var(--theme-1-text-1);\n}\n.profile-section-header[_ngcontent-%COMP%]   .profile-section-icon[_ngcontent-%COMP%] {\n  font-size: 1.25rem;\n  width: 1.25rem;\n  height: 1.25rem;\n  color: var(--theme-1-text-1);\n}\n.profile-section-header[_ngcontent-%COMP%]   .profile-section-title[_ngcontent-%COMP%] {\n  font-size: 0.9375rem;\n  font-weight: 600;\n  letter-spacing: 0.01em;\n  color: var(--theme-1-text-1);\n}\n\n.profile-info-list[_ngcontent-%COMP%] {\n  display: flex;\n  flex-direction: column;\n  padding-bottom: 1.5rem;\n}\n\n.profile-info-row[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: flex-start;\n  gap: 0.875rem;\n  padding: 0.75rem 0;\n  border-bottom: 1px solid var(--theme-1-border, rgba(255, 255, 255, 0.06));\n}\n.profile-info-row[_ngcontent-%COMP%]:last-child {\n  border-bottom: none;\n}\n.profile-info-row[_ngcontent-%COMP%]   .profile-row-icon-wrap[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 1.75rem;\n  height: 1.75rem;\n  margin-top: 0.125rem;\n  flex-shrink: 0;\n}\n.profile-info-row[_ngcontent-%COMP%]   .profile-row-icon-wrap[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%] {\n  font-size: 1.2rem;\n  width: 1.2rem;\n  height: 1.2rem;\n  color: var(--theme-1-text-2);\n}\n.profile-info-row[_ngcontent-%COMP%]   .profile-row-content[_ngcontent-%COMP%] {\n  display: flex;\n  flex-direction: column;\n  gap: 0.2rem;\n  min-width: 0;\n  flex: 1;\n}\n.profile-info-row[_ngcontent-%COMP%]   .profile-row-content[_ngcontent-%COMP%]   .profile-row-label[_ngcontent-%COMP%] {\n  font-size: 0.75rem;\n  color: var(--theme-1-text-2);\n  font-weight: 500;\n  line-height: 1.2;\n}\n.profile-info-row[_ngcontent-%COMP%]   .profile-row-content[_ngcontent-%COMP%]   .profile-row-value[_ngcontent-%COMP%] {\n  font-size: 0.875rem;\n  color: var(--theme-1-text-1);\n  font-weight: 500;\n  line-height: 1.35;\n  word-break: break-word;\n}\n\n.user-panel-footer[_ngcontent-%COMP%] {\n  display: flex;\n  flex-direction: column;\n  gap: 0.375rem;\n  padding: 0.875rem 1.25rem;\n  padding-bottom: calc(0.875rem + env(safe-area-inset-bottom, 0px));\n  border-top: 1px solid var(--theme-1-border, rgba(255, 255, 255, 0.08));\n  background: rgba(0, 0, 0, 0.12);\n  margin-top: auto;\n  flex-shrink: 0;\n  position: relative;\n  z-index: 2;\n}\n\n.user-panel-action-btn[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  gap: 0.75rem;\n  width: 100%;\n  padding: 0.75rem 0.875rem;\n  border: none;\n  border-radius: 0.625rem;\n  background: transparent;\n  color: var(--theme-1-text-1);\n  font-size: 0.875rem;\n  font-weight: 500;\n  cursor: pointer;\n  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);\n  text-align: left;\n}\n.user-panel-action-btn[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%] {\n  font-size: 1.25rem;\n  width: 1.25rem;\n  height: 1.25rem;\n  color: var(--theme-1-text-2);\n  transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1), color 0.2s cubic-bezier(0.4, 0, 0.2, 1);\n}\n.user-panel-action-btn[_ngcontent-%COMP%]:hover {\n  background: var(--theme-1-hanover-bg, rgba(255, 255, 255, 0.08));\n  color: var(--theme-1-text-1);\n}\n.user-panel-action-btn[_ngcontent-%COMP%]:hover   mat-icon[_ngcontent-%COMP%] {\n  color: var(--theme-1-text-1);\n  transform: scale(1.06);\n}\n.user-panel-action-btn[_ngcontent-%COMP%]:active {\n  transform: scale(0.99);\n}\n\n.institute-inline[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  padding: 0.375rem 0.75rem;\n  margin-right: 0.125rem;\n  border-radius: 0.625rem;\n  background: rgba(99, 102, 241, 0.06);\n  border: 1px solid rgba(99, 102, 241, 0.12);\n}\n\n.institute-inline-name[_ngcontent-%COMP%] {\n  font-size: 0.9375rem;\n  font-weight: 700;\n  color: var(--theme-3-text-1);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  max-width: 15rem;\n}\n\n.profile-logo-inline[_ngcontent-%COMP%] {\n  width: 2.25rem;\n  height: 2.25rem;\n  border-radius: 50%;\n  background: linear-gradient(135deg, var(--button-1) 0%, var(--button-1-hover) 100%);\n  color: #ffffff;\n  font-weight: 700;\n  font-size: 0.875rem;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  box-shadow: 0 2px 8px rgba(99, 102, 241, 0.3);\n}\n\n.logout-modal-wrap[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 1.5rem;\n}\n\n.logout-card[_ngcontent-%COMP%] {\n  width: 360px;\n  max-width: 92vw;\n  background: linear-gradient(180deg, var(--bg-1) 0%, var(--bg-2) 100%);\n  border-radius: 1.5rem;\n  box-shadow: 0 32px 64px -16px rgba(15, 23, 42, 0.18), 0 0 0 1px var(--theme-3-border);\n  padding: 2rem 1.75rem 1.75rem;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  text-align: center;\n  gap: 0.5rem;\n  animation: _ngcontent-%COMP%_modalPopIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);\n}\n\n@keyframes _ngcontent-%COMP%_modalPopIn {\n  0% {\n    opacity: 0;\n    transform: scale(0.9) translateY(10px);\n  }\n  100% {\n    opacity: 1;\n    transform: scale(1) translateY(0);\n  }\n}\n.logout-header[_ngcontent-%COMP%] {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 1rem;\n}\n\n.logout-graphic-wrap[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 4.5rem;\n  height: 4.5rem;\n  border-radius: 50%;\n  background: rgba(99, 102, 241, 0.08);\n  position: relative;\n  animation: _ngcontent-%COMP%_pulseRing 2s ease-out infinite;\n}\n\n@keyframes _ngcontent-%COMP%_pulseRing {\n  0% {\n    box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.2);\n  }\n  70% {\n    box-shadow: 0 0 0 12px rgba(99, 102, 241, 0);\n  }\n  100% {\n    box-shadow: 0 0 0 0 rgba(99, 102, 241, 0);\n  }\n}\n.logout-graphic[_ngcontent-%COMP%] {\n  background: transparent;\n  color: var(--button-1);\n  font-size: 2rem;\n  width: 2rem;\n  height: 2rem;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n}\n\n.logout-titles[_ngcontent-%COMP%] {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 0.375rem;\n}\n\n.logout-titles[_ngcontent-%COMP%]   .logout-heading[_ngcontent-%COMP%] {\n  margin: 0;\n  font-size: 1.375rem;\n  font-weight: 700;\n  color: var(--theme-3-text-1);\n  line-height: 1.3;\n  letter-spacing: -0.02em;\n}\n\n.logout-titles[_ngcontent-%COMP%]   .logout-sub[_ngcontent-%COMP%] {\n  margin: 0;\n  font-size: 0.8125rem;\n  color: var(--theme-3-text-3);\n  line-height: 1.4;\n  font-weight: 500;\n  max-width: 280px;\n}\n\n.logout-body[_ngcontent-%COMP%] {\n  padding: 0.75rem 0 1rem;\n}\n\n.logout-desc[_ngcontent-%COMP%] {\n  margin: 0;\n  color: var(--theme-3-text-2);\n  font-size: 0.875rem;\n  line-height: 1.6;\n  font-weight: 450;\n  max-width: 300px;\n}\n\n.modal-actions[_ngcontent-%COMP%] {\n  display: flex;\n  flex-direction: column;\n  gap: 0.625rem;\n  width: 100%;\n  padding-top: 0.5rem;\n}\n\n.btn-cancel[_ngcontent-%COMP%] {\n  width: 100%;\n  height: 2.75rem;\n  font-weight: 600;\n  font-size: 0.875rem;\n  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);\n  border-radius: 0.75rem !important;\n  border: 1px solid var(--theme-3-border) !important;\n  color: var(--theme-3-text-2) !important;\n  background: var(--bg-2) !important;\n  cursor: pointer;\n}\n.btn-cancel[_ngcontent-%COMP%]:hover {\n  transform: translateY(-1px);\n}\n.btn-cancel[_ngcontent-%COMP%]:active {\n  transform: translateY(0);\n}\n\n.btn-logout[_ngcontent-%COMP%] {\n  width: 100%;\n  height: 2.75rem;\n  font-weight: 600;\n  font-size: 0.875rem;\n  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);\n  border-radius: 0.75rem !important;\n  background: linear-gradient(135deg, var(--button-1) 0%, var(--button-1-hover) 100%) !important;\n  color: var(--button-text-1) !important;\n  border: none !important;\n  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.25);\n  cursor: pointer;\n}\n.btn-logout[_ngcontent-%COMP%]:hover {\n  transform: translateY(-2px);\n  box-shadow: 0 8px 24px rgba(99, 102, 241, 0.35);\n  filter: brightness(1.05);\n}\n.btn-logout[_ngcontent-%COMP%]:active {\n  transform: translateY(0);\n  box-shadow: 0 2px 8px rgba(99, 102, 241, 0.2);\n}\n\n@keyframes _ngcontent-%COMP%_backdropFadeIn {\n  from {\n    opacity: 0;\n  }\n  to {\n    opacity: 1;\n  }\n}\n@keyframes _ngcontent-%COMP%_pulse-badge {\n  0%, 100% {\n    transform: scale(1);\n  }\n  50% {\n    transform: scale(1.15);\n  }\n}\n@media (max-width: 992px) {\n  .mobile-menu-btn[_ngcontent-%COMP%] {\n    display: inline-flex !important;\n  }\n  .navbar-main[_ngcontent-%COMP%] {\n    padding: 0.5rem 0.75rem;\n    position: relative;\n  }\n  .navbar-inner[_ngcontent-%COMP%] {\n    position: relative;\n    gap: 0.75rem;\n    display: flex;\n    align-items: center;\n    justify-content: space-between;\n    width: 100%;\n  }\n  .navbar-left[_ngcontent-%COMP%] {\n    display: flex;\n    align-items: center;\n    gap: 0.5rem;\n  }\n  .app-title[_ngcontent-%COMP%] {\n    display: flex;\n    flex-direction: column;\n    align-items: center;\n    justify-content: center;\n    position: absolute;\n    left: 50%;\n    top: 50%;\n    transform: translate(-50%, -50%);\n    padding: 0;\n    margin: 0;\n    background: transparent;\n    border-radius: 0;\n    box-shadow: none;\n    max-width: calc(100% - 6.5rem);\n    text-align: center;\n    pointer-events: none;\n  }\n  .app-title[_ngcontent-%COMP%]:hover {\n    background: transparent;\n    box-shadow: none;\n    transform: translate(-50%, -50%);\n  }\n  .app-title[_ngcontent-%COMP%]   .title[_ngcontent-%COMP%] {\n    font-weight: 700;\n    font-size: 1.0625rem;\n    line-height: 1.2;\n    text-align: center;\n    width: 100%;\n    white-space: nowrap;\n    overflow: hidden;\n    text-overflow: ellipsis;\n    display: block;\n  }\n  .app-title[_ngcontent-%COMP%]   .subtitle[_ngcontent-%COMP%] {\n    display: none;\n  }\n  .institute-inline[_ngcontent-%COMP%] {\n    display: none !important;\n  }\n  .navbar-icon-btn[_ngcontent-%COMP%] {\n    width: 2.375rem !important;\n    height: 2.375rem !important;\n    min-width: 2.375rem !important;\n    background: #f8fafc;\n    border: 1px solid #e2e8f0;\n  }\n  .navbar-right[_ngcontent-%COMP%] {\n    gap: 0.625rem;\n  }\n  .notifications-dropdown[_ngcontent-%COMP%] {\n    position: fixed;\n    top: calc(var(--topbar-height, 3.5rem) + 0.375rem);\n    right: 0.75rem;\n    left: auto;\n    width: min(380px, 100vw - 1.5rem);\n    max-height: calc(100dvh - var(--topbar-height, 3.5rem) - 1.5rem);\n  }\n  .notifications-dropdown[_ngcontent-%COMP%]   .notif-body[_ngcontent-%COMP%] {\n    flex: 1 1 auto;\n    min-height: 0;\n    max-height: none;\n  }\n  .logout-icon[_ngcontent-%COMP%] {\n    font-size: 1rem;\n    width: 1rem;\n    height: 1rem;\n  }\n  .logout-card[_ngcontent-%COMP%] {\n    padding: 1.5rem 1.25rem 1.25rem;\n    gap: 1rem;\n    width: 100%;\n    max-width: 100%;\n    box-sizing: border-box;\n  }\n  .logout-graphic[_ngcontent-%COMP%] {\n    width: 3.5rem;\n    height: 3.5rem;\n    padding: 0.625rem;\n    font-size: 1.5rem;\n  }\n  .modal-actions[_ngcontent-%COMP%] {\n    gap: 0.625rem;\n    width: 100%;\n  }\n  .btn-cancel[_ngcontent-%COMP%], .btn-logout[_ngcontent-%COMP%] {\n    width: 100%;\n    height: 2.75rem;\n    min-height: 44px;\n  }\n}\n@media (max-width: 480px) {\n  .notifications-dropdown[_ngcontent-%COMP%] {\n    left: 0.5rem;\n    right: 0.5rem;\n    width: auto;\n    max-width: none;\n  }\n}\n/*# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIndlYnBhY2s6Ly8uL3NyYy9hcHAvc2hhcmVkL2NvbXBvbmVudHMvbmF2YmFyLW1haW4vbmF2YmFyLW1haW4uY29tcG9uZW50LnNjc3MiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBUUE7RUFDRSxpR0FBQTtFQUVBLDBDQUFBO0VBQ0EsNEJBQUE7RUFDQSx1QkFBQTtFQUNBLGtCQUFBO0VBQ0EsWUFBQTtFQUNBLGlEQUFBO0FBUEY7O0FBVUE7RUFDRSxhQUFBO0VBQ0EsbUJBQUE7RUFDQSxTQUFBO0VBQ0EsOEJBQUE7RUFDQSxZQUFBO0FBUEY7O0FBVUE7RUFDRSxhQUFBO0VBQ0EsbUJBQUE7RUFDQSxZQUFBO0VBQ0EsWUFBQTtBQVBGOztBQVVBO0VBQ0UsYUFBQTtFQUNBLHNCQUFBO0VBQ0EsYUFBQTtFQUNBLFlBQUE7RUFDQSx1QkFBQTtFQUNBLHVCQUFBO0VBQ0EsaUdBQUE7RUFDQSxtSkFBQTtBQVBGO0FBU0U7RUFDRSxnR0FBQTtFQUNBLGdEQUFBO0VBQ0EsMkJBQUE7QUFQSjtBQVVFO0VBQ0UsZ0JBQUE7RUFBa0IsZUFBQTtFQUFpQixnQkFBQTtFQUFrQix5RkFBQTtFQUEyRiw2QkFBQTtFQUErQixvQ0FBQTtFQUFzQyxxQkFBQTtFQUF1Qix1QkFBQTtFQUF5QixtQkFBQTtFQUFxQixnQkFBQTtFQUFrQix1QkFBQTtFQUF5QixrQkFBQTtFQUFvQixxQkFBQTtFQUF1Qix1QkFBQTtFQUFBLGtCQUFBO0VBQW9CLDBCQUFBO0VBQTJCLGlHQUFBO0FBT25hO0FBSkU7RUFDRSxvQkFBQTtFQUFzQixtQkFBQTtFQUFxQixXQUFBO0VBQWEsa0JBQUE7RUFBb0IsZ0JBQUE7RUFBa0Isc0JBQUE7RUFBd0IsbUJBQUE7RUFBcUIsNEJBQUE7RUFBOEIseUJBQUE7RUFBMkIsa0dBQUE7QUFleE07QUFkSTtFQUFZLGFBQUE7RUFBZSxnQkFBQTtFQUFrQixtRkFBQTtFQUFxRiw2QkFBQTtFQUErQixvQ0FBQTtFQUFzQyxxQkFBQTtFQUF1QixVQUFBO0VBQVksc0JBQUE7RUFBd0IsdURBQUE7QUF5QnRRO0FBeEJJO0VBQVcsV0FBQTtFQUFhLGNBQUE7RUFBZ0IsZUFBQTtFQUFpQixrQkFBQTtFQUFvQiwyQkFBQTtFQUE2Qiw4Q0FBQTtBQWdDOUc7QUE3QkU7RUFBb0IsMEJBQUE7QUFnQ3RCO0FBL0JFO0VBQTRCLDBCQUFBO0FBa0M5Qjs7QUE1QkE7RUFDRSxhQUFBO0VBQ0EsWUFBQTtFQUNBLG1CQUFBO0VBQ0EseUJBQUE7RUFDQSxjQUFBO0FBK0JGOztBQXpCQTtFQUNFLGtCQUFBO0VBQ0EsK0JBQUE7RUFDQSw4QkFBQTtFQUNBLGtDQUFBO0VBQ0Esd0JBQUE7RUFDQSx5QkFBQTtFQUNBLDRCQUFBO0VBQ0EscUJBQUE7RUFDQSxrQ0FBQTtFQUNBLG1CQUFBO0VBQ0EseUJBQUE7RUFDQSxpREFBQTtFQUNBLDRDQUFBO0FBNEJGO0FBMUJFO0VBQ0UsV0FBQTtFQUNBLGtCQUFBO0VBQ0EsUUFBQTtFQUNBLDhGQUFBO0VBQ0Esc0JBQUE7RUFDQSxVQUFBO0VBQ0EscURBQUE7QUE0Qko7QUF6QkU7O0VBRUUsc0JBQUE7RUFDQSxnQkFBQTtBQTJCSjtBQXhCRTtFQUNFLDJCQUFBO0VBQ0EsbUJBQUE7RUFDQSxxQkFBQTtFQUNBLDZDQUFBO0FBMEJKO0FBeEJJO0VBQ0UsVUFBQTtBQTBCTjtBQXZCSTtFQUNFLCtCQUFBO0VBQ0Esc0JBQUE7QUF5Qk47QUFyQkU7RUFDRSxtQkFBQTtFQUNBLHFCQUFBO0FBdUJKO0FBckJJO0VBQ0UsY0FBQTtBQXVCTjtBQW5CRTtFQUNFLDJDQUFBO0VBQ0EsbUJBQUE7QUFxQko7QUFsQkU7RUFDRSxvQ0FBQTtBQW9CSjs7QUFoQkE7RUFDRSxpREFBQTtFQUNBLGNBQUE7RUFDQSxrQkFBQTtFQUNBLGNBQUE7RUFDQSxlQUFBO0VBQ0Esb0JBQUE7RUFDQSx5QkFBQTtFQUNBLCtCQUFBO0VBQ0EsOEJBQUE7RUFDQSxrQ0FBQTtFQUNBLDRCQUFBO0VBQ0Esc0RBQUE7RUFDQSxrQkFBQTtFQUNBLFVBQUE7QUFtQkY7O0FBZkE7RUFDRSxrQkFBQTtFQUNBLG9CQUFBO0VBQ0EsbUJBQUE7QUFrQkY7O0FBZkE7RUFDRSxrQkFBQTtFQUNBLDRCQUFBO0FBa0JGO0FBaEJFO0VBQ0Usa0JBQUE7RUFDQSxjQUFBO0VBQ0EsZ0JBQUE7RUFDQSxVQUFBO0VBQ0Esb0JBQUE7RUFDQSxtQkFBQTtFQUNBLHVCQUFBO0VBQ0EsbUJBQUE7RUFDQSxnQkFBQTtFQUNBLGlCQUFBO0VBQ0EscUJBQUE7RUFDQSxtQkFBQTtFQUNBLGNBQUE7RUFDQSxvQkFBQTtFQUNBLGdCQUFBO0VBQ0EsY0FBQTtFQUNBLHVCQUFBO0VBQ0Esa0JBQUE7RUFDQSw2Q0FBQTtFQUNBLHNCQUFBO0VBQ0Esb0JBQUE7QUFrQko7QUFoQkk7RUFJRSxtQkFBQTtFQUNBLGNBQUE7RUFDQSw2Q0FBQTtFQUNBLGVBQUE7QUFlTjtBQVhFO0VBQ0Usa0JBQUE7RUFDQSxZQUFBO0VBQ0EsY0FBQTtFQUNBLGNBQUE7RUFDQSxlQUFBO0VBQ0Esa0JBQUE7RUFDQSx5QkFBQTtFQUNBLGdEQUFBO0FBYUo7QUFYSTtFQUNFLG1CQUFBO0VBQ0EsMkNBQUE7QUFhTjtBQVhJO0VBQ0UsbUJBQUE7RUFDQSw0Q0FBQTtBQWFOO0FBWEk7RUFDRSxtQkFBQTtFQUNBLDJDQUFBO0FBYU47O0FBUkE7RUFDRSxlQUFBO0VBQ0EsUUFBQTtFQUNBLFdBQUE7RUFDQSx1QkFBQTtFQUNBLGVBQUE7QUFXRjs7QUFQQTtFQUNFLGVBQUE7RUFDQSxXQUFBO0VBQ0EsYUFBQTtFQUNBLGFBQUE7RUFDQSxhQUFBO0VBQ0EsbUJBQUE7RUFDQSxZQUFBO0VBQ0EscUJBQUE7RUFDQSxtQkFBQTtFQUNBLG1CQUFBO0VBQ0EseUJBQUE7RUFDQSw4Q0FBQTtFQUNBLGVBQUE7RUFDQSxnQkFBQTtFQUNBLDBEQUFBO0VBQ0EseUJBQUE7QUFVRjtBQVJFO0VBQ0UsMkJBQUE7RUFDQSw4Q0FBQTtBQVVKO0FBUEU7RUFDRSw4QkFBQTtBQVNKO0FBUkk7RUFBbUIsbUJBQUE7RUFBcUIsY0FBQTtBQVk1QztBQVZFO0VBQ0UsOEJBQUE7QUFZSjtBQVhJO0VBQW1CLG1CQUFBO0VBQXFCLGNBQUE7QUFlNUM7QUFiRTtFQUVFLDhCQUFBO0FBY0o7QUFiSTtFQUFtQixtQkFBQTtFQUFxQixjQUFBO0FBaUI1QztBQWRFO0VBQ0UsY0FBQTtFQUNBLGVBQUE7RUFDQSxrQkFBQTtFQUNBLGFBQUE7RUFDQSxtQkFBQTtFQUNBLHVCQUFBO0VBQ0EsY0FBQTtBQWdCSjtBQWZJO0VBQVcsa0JBQUE7RUFBb0IsY0FBQTtFQUFnQixlQUFBO0FBb0JuRDtBQWpCRTtFQUNFLE9BQUE7RUFDQSxZQUFBO0FBbUJKO0FBakJJO0VBQ0UsbUJBQUE7RUFDQSxnQkFBQTtFQUNBLGNBQUE7RUFDQSxnQkFBQTtFQUNBLHNCQUFBO0FBbUJOO0FBaEJJO0VBQ0UsaUJBQUE7RUFDQSxjQUFBO0FBa0JOO0FBZEU7RUFDRSx1QkFBQTtFQUNBLFlBQUE7RUFDQSxjQUFBO0VBQ0EsZUFBQTtFQUNBLGFBQUE7RUFDQSxtQkFBQTtFQUNBLHVCQUFBO0VBQ0EsZUFBQTtFQUNBLGtCQUFBO0VBQ0Esb0JBQUE7QUFnQko7QUFmSTtFQUFVLGNBQUE7RUFBZ0IsbUJBQUE7QUFtQjlCO0FBbEJJO0VBQVcsaUJBQUE7RUFBbUIsYUFBQTtFQUFlLGNBQUE7QUF1QmpEOztBQW5CQTtFQUNFO0lBQ0UsVUFBQTtJQUNBLHVDQUFBO0VBc0JGO0VBcEJBO0lBQ0UsVUFBQTtJQUNBLGlDQUFBO0VBc0JGO0FBQ0Y7QUFuQkE7RUFDRSxrQkFBQTtFQUNBLDBCQUFBO0VBQ0EsUUFBQTtFQUNBLFlBQUE7RUFDQSwrQkFBQTtFQUNBLG1CQUFBO0VBQ0EseUJBQUE7RUFDQSxtQkFBQTtFQUNBLDRGQUFBO0VBQ0EsYUFBQTtFQUNBLGdCQUFBO0VBQ0EsNERBQUE7RUFDQSxvQkFBQTtFQUNBLGFBQUE7RUFDQSxzQkFBQTtBQXFCRjtBQW5CRTtFQUNFLGFBQUE7RUFDQSxtQkFBQTtFQUNBLDhCQUFBO0VBQ0EsWUFBQTtFQUNBLHNCQUFBO0VBQ0EsbUJBQUE7RUFDQSxnQ0FBQTtFQUNBLGNBQUE7QUFxQko7QUFuQkk7RUFDRSxhQUFBO0VBQ0EsbUJBQUE7RUFDQSxXQUFBO0VBQ0EsZ0JBQUE7RUFDQSxvQkFBQTtFQUNBLGNBQUE7RUFDQSxZQUFBO0FBcUJOO0FBbkJNO0VBQ0Usa0JBQUE7RUFDQSxjQUFBO0VBQ0EsZUFBQTtFQUNBLGNBQUE7RUFDQSxjQUFBO0FBcUJSO0FBbEJNO0VBQ0Usb0JBQUE7RUFDQSxnQkFBQTtFQUNBLG1CQUFBO0VBQ0EsY0FBQTtFQUNBLHlCQUFBO0VBQ0Esd0JBQUE7RUFDQSxxQkFBQTtFQUNBLG1CQUFBO0FBb0JSO0FBaEJJO0VBQ0Usb0JBQUE7RUFDQSxtQkFBQTtFQUNBLFlBQUE7RUFDQSx1QkFBQTtFQUNBLFlBQUE7RUFDQSxjQUFBO0VBQ0Esa0JBQUE7RUFDQSxnQkFBQTtFQUNBLGVBQUE7RUFDQSxzQkFBQTtFQUNBLGtCQUFBO0VBQ0EsbUJBQUE7RUFDQSxtR0FBQTtBQWtCTjtBQWhCTTtFQUNFLGtCQUFBO0VBQ0EsY0FBQTtFQUNBLGVBQUE7QUFrQlI7QUFmTTtFQUNFLGNBQUE7RUFDQSxtQkFBQTtBQWlCUjtBQVpFO0VBQ0UsZUFBQTtFQUNBLGlCQUFBO0VBQ0EsZ0JBQUE7RUFDQSxhQUFBO0VBQ0Esc0JBQUE7RUFDQSxhQUFBO0VBQ0EsNEJBQUE7QUFjSjtBQVpJO0VBQ0UsVUFBQTtBQWNOO0FBWkk7RUFDRSx1QkFBQTtBQWNOO0FBWkk7RUFDRSxtQkFBQTtFQUNBLHFCQUFBO0FBY047QUFiTTtFQUNFLG1CQUFBO0FBZVI7QUFWRTtFQUNFLGFBQUE7RUFDQSx1QkFBQTtFQUNBLFlBQUE7RUFDQSxnQkFBQTtFQUNBLG1CQUFBO0VBQ0EsbUJBQUE7RUFDQSx5QkFBQTtFQUNBLGVBQUE7RUFDQSxrREFBQTtFQUNBLGtCQUFBO0FBWUo7QUFWSTtFQUNFLG1CQUFBO0VBQ0EscUJBQUE7RUFDQSw0Q0FBQTtBQVlOO0FBVk07RUFDRSxVQUFBO0FBWVI7QUFSSTtFQUNFLG1CQUFBO0VBQ0EscUJBQUE7RUFDQSw0Q0FBQTtBQVVOO0FBUk07RUFDRSxnQkFBQTtFQUNBLGNBQUE7QUFVUjtBQU5JO0VBQ0UsYUFBQTtFQUNBLG1CQUFBO0VBQ0EscUJBQUE7QUFRTjtBQU5NO0VBQ0UsZ0JBQUE7RUFDQSxjQUFBO0FBUVI7QUFITTtFQUNFLG1CQUFBO0VBQ0EsY0FBQTtBQUtSO0FBSE07RUFDRSw4QkFBQTtBQUtSO0FBREk7RUFDRSxtQkFBQTtFQUNBLHFCQUFBO0FBR047QUFGTTtFQUNFLG1CQUFBO0VBQ0EsY0FBQTtBQUlSO0FBRk07RUFDRSw4QkFBQTtBQUlSO0FBQUk7RUFFRSxtQkFBQTtFQUNBLHFCQUFBO0FBQ047QUFBTTtFQUNFLG1CQUFBO0VBQ0EsY0FBQTtBQUVSO0FBQU07RUFDRSxjQUFBO0FBRVI7QUFBTTtFQUNFLDhCQUFBO0FBRVI7QUFFSTtFQUNFLHVCQUFBO0VBQ0EsWUFBQTtFQUNBLGdCQUFBO0VBQ0Esa0JBQUE7RUFDQSxlQUFBO0VBQ0EsYUFBQTtFQUNBLG1CQUFBO0VBQ0EsdUJBQUE7RUFDQSxjQUFBO0VBQ0EsWUFBQTtFQUNBLGtEQUFBO0VBQ0EsY0FBQTtFQUNBLHFCQUFBO0FBQU47QUFFTTtFQUNFLFVBQUE7RUFDQSxrQ0FBQTtFQUNBLGNBQUE7QUFBUjtBQUdNO0VBQ0UsZUFBQTtFQUNBLFdBQUE7RUFDQSxZQUFBO0FBRFI7QUFLSTtFQUNFLGNBQUE7RUFDQSxlQUFBO0VBQ0EsbUJBQUE7RUFDQSxhQUFBO0VBQ0EsbUJBQUE7RUFDQSx1QkFBQTtFQUNBLGNBQUE7QUFITjtBQUlNO0VBQ0UsaUJBQUE7RUFDQSxhQUFBO0VBQ0EsY0FBQTtBQUZSO0FBTUk7RUFDRSxPQUFBO0VBQ0EsWUFBQTtBQUpOO0FBTU07RUFDRSxhQUFBO0VBQ0EsdUJBQUE7RUFDQSw4QkFBQTtFQUNBLFdBQUE7RUFDQSxzQkFBQTtBQUpSO0FBTVE7RUFDRSxvQkFBQTtFQUNBLGdCQUFBO0VBQ0EsY0FBQTtFQUNBLGlCQUFBO0VBQ0Esc0JBQUE7QUFKVjtBQU9RO0VBQ0Usb0JBQUE7RUFDQSxtQkFBQTtFQUNBLFlBQUE7RUFDQSxjQUFBO0VBQ0Esa0JBQUE7QUFMVjtBQVFRO0VBQ0UsY0FBQTtFQUNBLGVBQUE7RUFDQSxrQkFBQTtFQUNBLG1CQUFBO0VBQ0EsY0FBQTtBQU5WO0FBU1E7RUFDRSxvQkFBQTtFQUNBLGdCQUFBO0VBQ0EsY0FBQTtFQUNBLG1CQUFBO0FBUFY7QUFXTTtFQUNFLG1CQUFBO0VBQ0EsY0FBQTtFQUNBLGdCQUFBO0VBQ0EsU0FBQTtFQUNBLG9CQUFBO0VBQ0EscUJBQUE7RUFDQSw0QkFBQTtFQUNBLGdCQUFBO0FBVFI7QUFjRTtFQUNFLHNCQUFBO0VBQ0EsbUJBQUE7RUFDQSw2QkFBQTtFQUNBLGtCQUFBO0VBQ0EsY0FBQTtBQVpKO0FBY0k7RUFDRSxvQkFBQTtFQUNBLG1CQUFBO0VBQ0EsdUJBQUE7RUFDQSxhQUFBO0VBQ0EsV0FBQTtFQUNBLHVCQUFBO0VBQ0EsWUFBQTtFQUNBLGNBQUE7RUFDQSxvQkFBQTtFQUNBLGdCQUFBO0VBQ0EsZUFBQTtFQUNBLHlCQUFBO0VBQ0Esa0JBQUE7RUFDQSxtR0FBQTtBQVpOO0FBY007RUFDRSxlQUFBO0VBQ0EsV0FBQTtFQUNBLFlBQUE7RUFDQSx3REFBQTtBQVpSO0FBZU07RUFDRSxtQkFBQTtFQUNBLGNBQUE7QUFiUjtBQWVRO0VBQ0UsMEJBQUE7QUFiVjtBQW1CRTtFQUNFLGtCQUFBO0VBQ0Esd0JBQUE7RUFDQSxjQUFBO0FBakJKO0FBbUJJO0VBQ0UsV0FBQTtFQUNBLFlBQUE7RUFDQSxrQkFBQTtFQUNBLG1CQUFBO0VBQ0Esb0JBQUE7RUFDQSxtQkFBQTtFQUNBLHVCQUFBO0VBQ0Esc0JBQUE7QUFqQk47QUFvQkk7RUFDRSxpQkFBQTtFQUNBLGFBQUE7RUFDQSxjQUFBO0VBQ0EsY0FBQTtBQWxCTjtBQXFCSTtFQUNFLG9CQUFBO0VBQ0EsZ0JBQUE7RUFDQSxjQUFBO0VBQ0Esc0JBQUE7QUFuQk47QUFzQkk7RUFDRSxvQkFBQTtFQUNBLGNBQUE7QUFwQk47O0FBeUJBO0VBQ0U7SUFDRSxVQUFBO0lBQ0EsMkJBQUE7RUF0QkY7RUF3QkE7SUFDRSxVQUFBO0lBQ0Esd0JBQUE7RUF0QkY7QUFDRjtBQXlCQTtFQUNFLHdCQUFBO0FBdkJGOztBQTJCdUI7RUFBWSwrRkFBQTtBQXZCbkM7O0FBeUJBO0VBQ0UsZUFBQTtFQUNBLFFBQUE7RUFDQSxhQUFBO0VBQ0Esa0NBQUE7RUFFQSwwQkFBQTtFQUNBLDJEQUFBO0FBdEJGOztBQXlCQTtFQUNFLGVBQUE7RUFDQSxNQUFBO0VBQ0EsUUFBQTtFQUNBLGFBQUE7RUFDQSx1QkFBQTtFQUNBLGFBQUE7RUFDQSxjQUFBO0VBQ0Esa0JBQUE7RUFDQSwwQkFBQTtFQUNBLDRCQUFBO0VBQ0EsdUVBQUE7RUFDQSwrQ0FBQTtFQUNBLDJCQUFBO0VBQ0Esd0RBQUE7RUFDQSxhQUFBO0VBQ0Esc0JBQUE7RUFDQSxnQkFBQTtBQXRCRjs7QUF5QkE7RUFBd0Isd0JBQUE7QUFyQnhCOztBQXVCQTtFQUNFLGFBQUE7RUFDQSxtQkFBQTtFQUNBLDhCQUFBO0VBQ0EsdUJBQUE7RUFDQSx5RUFBQTtFQUNBLGNBQUE7QUFwQkY7O0FBdUJBO0VBQ0UsYUFBQTtFQUNBLG1CQUFBO0VBQ0EsYUFBQTtFQUNBLFlBQUE7QUFwQkY7O0FBdUJBO0VBQ0UsY0FBQTtFQUNBLGVBQUE7RUFDQSxrQkFBQTtFQUNBLGtCQUFBO0VBQ0EsbUZBQUE7RUFDQSxvQ0FBQTtFQUNBLGdCQUFBO0VBQ0EsZUFBQTtFQUNBLGFBQUE7RUFDQSxtQkFBQTtFQUNBLHVCQUFBO0VBQ0EsK0NBQUE7QUFwQkY7O0FBdUJBO0VBQ0UsYUFBQTtFQUNBLHNCQUFBO0VBQ0EsV0FBQTtFQUNBLFlBQUE7QUFwQkY7O0FBdUJBO0VBQ0UsNEJBQUE7RUFDQSxhQUFBO0VBQ0Esb0JBQUE7RUFDQSxnQkFBQTtFQUNBLHNCQUFBO0VBQ0EseUJBQUE7RUFDQSxnQkFBQTtBQXBCRjs7QUF1QkE7RUFDRSxTQUFBO0VBQ0EsNEJBQUE7RUFDQSxvQkFBQTtFQUNBLGdCQUFBO0VBQ0EsZ0JBQUE7RUFDQSxtQkFBQTtFQUNBLGdCQUFBO0VBQ0EsdUJBQUE7QUFwQkY7O0FBdUJBO0VBQ0UsYUFBQTtFQUNBLG1CQUFBO0VBQ0EsdUJBQUE7RUFDQSxXQUFBO0VBQ0EsWUFBQTtFQUNBLHVCQUFBO0VBQ0EsWUFBQTtFQUNBLHFCQUFBO0VBQ0EsNEJBQUE7RUFDQSxlQUFBO0VBQ0EsaURBQUE7RUFDQSxjQUFBO0FBcEJGO0FBc0JFO0VBQ0Usa0JBQUE7RUFDQSxjQUFBO0VBQ0EsZUFBQTtBQXBCSjtBQXVCRTtFQUNFLGdFQUFBO0VBQ0EsNEJBQUE7RUFDQSxzQkFBQTtBQXJCSjs7QUF5QkE7RUFDRSxjQUFBO0VBQ0EsYUFBQTtFQUNBLGdCQUFBO0VBQ0Esa0JBQUE7RUFDQSw4QkFBQTtFQUNBLGFBQUE7RUFDQSxzQkFBQTtFQUNBLGFBQUE7RUFDQSxpQ0FBQTtFQUNBLDRCQUFBO0FBdEJGO0FBd0JFO0VBQ0UsVUFBQTtBQXRCSjtBQXdCRTtFQUNFLHVCQUFBO0FBdEJKO0FBd0JFO0VBQ0UscUNBQUE7RUFDQSxrQkFBQTtBQXRCSjtBQXVCSTtFQUNFLHFDQUFBO0FBckJOOztBQTBCQTtFQUNFLGFBQUE7RUFDQSxtQkFBQTtFQUNBLGFBQUE7RUFDQSx3QkFBQTtFQUNBLHlFQUFBO0VBQ0EsNEJBQUE7QUF2QkY7QUF5QkU7RUFDRSxrQkFBQTtFQUNBLGNBQUE7RUFDQSxlQUFBO0VBQ0EsNEJBQUE7QUF2Qko7QUEwQkU7RUFDRSxvQkFBQTtFQUNBLGdCQUFBO0VBQ0Esc0JBQUE7RUFDQSw0QkFBQTtBQXhCSjs7QUE0QkE7RUFDRSxhQUFBO0VBQ0Esc0JBQUE7RUFDQSxzQkFBQTtBQXpCRjs7QUE0QkE7RUFDRSxhQUFBO0VBQ0EsdUJBQUE7RUFDQSxhQUFBO0VBQ0Esa0JBQUE7RUFDQSx5RUFBQTtBQXpCRjtBQTJCRTtFQUNFLG1CQUFBO0FBekJKO0FBNEJFO0VBQ0UsYUFBQTtFQUNBLG1CQUFBO0VBQ0EsdUJBQUE7RUFDQSxjQUFBO0VBQ0EsZUFBQTtFQUNBLG9CQUFBO0VBQ0EsY0FBQTtBQTFCSjtBQTRCSTtFQUNFLGlCQUFBO0VBQ0EsYUFBQTtFQUNBLGNBQUE7RUFDQSw0QkFBQTtBQTFCTjtBQThCRTtFQUNFLGFBQUE7RUFDQSxzQkFBQTtFQUNBLFdBQUE7RUFDQSxZQUFBO0VBQ0EsT0FBQTtBQTVCSjtBQThCSTtFQUNFLGtCQUFBO0VBQ0EsNEJBQUE7RUFDQSxnQkFBQTtFQUNBLGdCQUFBO0FBNUJOO0FBK0JJO0VBQ0UsbUJBQUE7RUFDQSw0QkFBQTtFQUNBLGdCQUFBO0VBQ0EsaUJBQUE7RUFDQSxzQkFBQTtBQTdCTjs7QUFrQ0E7RUFDRSxhQUFBO0VBQ0Esc0JBQUE7RUFDQSxhQUFBO0VBQ0EseUJBQUE7RUFDQSxpRUFBQTtFQUNBLHNFQUFBO0VBQ0EsK0JBQUE7RUFDQSxnQkFBQTtFQUNBLGNBQUE7RUFDQSxrQkFBQTtFQUNBLFVBQUE7QUEvQkY7O0FBa0NBO0VBQ0UsYUFBQTtFQUNBLG1CQUFBO0VBQ0EsWUFBQTtFQUNBLFdBQUE7RUFDQSx5QkFBQTtFQUNBLFlBQUE7RUFDQSx1QkFBQTtFQUNBLHVCQUFBO0VBQ0EsNEJBQUE7RUFDQSxtQkFBQTtFQUNBLGdCQUFBO0VBQ0EsZUFBQTtFQUNBLGlEQUFBO0VBQ0EsZ0JBQUE7QUEvQkY7QUFpQ0U7RUFDRSxrQkFBQTtFQUNBLGNBQUE7RUFDQSxlQUFBO0VBQ0EsNEJBQUE7RUFDQSxnR0FBQTtBQS9CSjtBQWtDRTtFQUNFLGdFQUFBO0VBQ0EsNEJBQUE7QUFoQ0o7QUFrQ0k7RUFDRSw0QkFBQTtFQUNBLHNCQUFBO0FBaENOO0FBb0NFO0VBQ0Usc0JBQUE7QUFsQ0o7O0FBc0NBO0VBQ0UsYUFBQTtFQUNBLG1CQUFBO0VBQ0EseUJBQUE7RUFDQSxzQkFBQTtFQUNBLHVCQUFBO0VBQ0Esb0NBQUE7RUFDQSwwQ0FBQTtBQW5DRjs7QUFzQ0E7RUFDRSxvQkFBQTtFQUNBLGdCQUFBO0VBQ0EsNEJBQUE7RUFDQSxtQkFBQTtFQUNBLGdCQUFBO0VBQ0EsdUJBQUE7RUFDQSxnQkFBQTtBQW5DRjs7QUFzQ0E7RUFDRSxjQUFBO0VBQ0EsZUFBQTtFQUNBLGtCQUFBO0VBQ0EsbUZBQUE7RUFDQSxjQUFBO0VBQ0EsZ0JBQUE7RUFDQSxtQkFBQTtFQUNBLGFBQUE7RUFDQSxtQkFBQTtFQUNBLHVCQUFBO0VBQ0EsNkNBQUE7QUFuQ0Y7O0FBdUNBO0VBQ0UsYUFBQTtFQUNBLG1CQUFBO0VBQ0EsdUJBQUE7RUFDQSxlQUFBO0FBcENGOztBQXVDQTtFQUNFLFlBQUE7RUFDQSxlQUFBO0VBQ0EscUVBQUE7RUFDQSxxQkFBQTtFQUNBLHFGQUFBO0VBQ0EsNkJBQUE7RUFDQSxhQUFBO0VBQ0Esc0JBQUE7RUFDQSxtQkFBQTtFQUNBLGtCQUFBO0VBQ0EsV0FBQTtFQUNBLGtFQUFBO0FBcENGOztBQXVDQTtFQUNFO0lBQUssVUFBQTtJQUFZLHNDQUFBO0VBbENqQjtFQW1DQTtJQUFPLFVBQUE7SUFBWSxpQ0FBQTtFQS9CbkI7QUFDRjtBQWlDQTtFQUNFLGFBQUE7RUFDQSxzQkFBQTtFQUNBLG1CQUFBO0VBQ0EsU0FBQTtBQS9CRjs7QUFrQ0E7RUFDRSxhQUFBO0VBQ0EsbUJBQUE7RUFDQSx1QkFBQTtFQUNBLGFBQUE7RUFDQSxjQUFBO0VBQ0Esa0JBQUE7RUFDQSxvQ0FBQTtFQUNBLGtCQUFBO0VBQ0EseUNBQUE7QUEvQkY7O0FBa0NBO0VBQ0U7SUFBSywyQ0FBQTtFQTlCTDtFQStCQTtJQUFNLDRDQUFBO0VBNUJOO0VBNkJBO0lBQU8seUNBQUE7RUExQlA7QUFDRjtBQTRCQTtFQUNFLHVCQUFBO0VBQ0Esc0JBQUE7RUFDQSxlQUFBO0VBQ0EsV0FBQTtFQUNBLFlBQUE7RUFDQSxhQUFBO0VBQ0EsbUJBQUE7RUFDQSx1QkFBQTtBQTFCRjs7QUE2QkE7RUFDRSxhQUFBO0VBQ0Esc0JBQUE7RUFDQSxtQkFBQTtFQUNBLGFBQUE7QUExQkY7O0FBNkJBO0VBQ0UsU0FBQTtFQUNBLG1CQUFBO0VBQ0EsZ0JBQUE7RUFDQSw0QkFBQTtFQUNBLGdCQUFBO0VBQ0EsdUJBQUE7QUExQkY7O0FBNkJBO0VBQ0UsU0FBQTtFQUNBLG9CQUFBO0VBQ0EsNEJBQUE7RUFDQSxnQkFBQTtFQUNBLGdCQUFBO0VBQ0EsZ0JBQUE7QUExQkY7O0FBNkJBO0VBQ0UsdUJBQUE7QUExQkY7O0FBNkJBO0VBQ0UsU0FBQTtFQUNBLDRCQUFBO0VBQ0EsbUJBQUE7RUFDQSxnQkFBQTtFQUNBLGdCQUFBO0VBQ0EsZ0JBQUE7QUExQkY7O0FBNkJBO0VBQ0UsYUFBQTtFQUNBLHNCQUFBO0VBQ0EsYUFBQTtFQUNBLFdBQUE7RUFDQSxtQkFBQTtBQTFCRjs7QUE2QkE7RUFDRSxXQUFBO0VBQ0EsZUFBQTtFQUNBLGdCQUFBO0VBQ0EsbUJBQUE7RUFDQSxrREFBQTtFQUNBLGlDQUFBO0VBQ0Esa0RBQUE7RUFDQSx1Q0FBQTtFQUNBLGtDQUFBO0VBQ0EsZUFBQTtBQTFCRjtBQTJCRTtFQUFVLDJCQUFBO0FBeEJaO0FBeUJFO0VBQVcsd0JBQUE7QUF0QmI7O0FBeUJBO0VBQ0UsV0FBQTtFQUNBLGVBQUE7RUFDQSxnQkFBQTtFQUNBLG1CQUFBO0VBQ0Esa0RBQUE7RUFDQSxpQ0FBQTtFQUNBLDhGQUFBO0VBQ0Esc0NBQUE7RUFDQSx1QkFBQTtFQUNBLCtDQUFBO0VBQ0EsZUFBQTtBQXRCRjtBQXVCRTtFQUFVLDJCQUFBO0VBQTZCLCtDQUFBO0VBQWlELHdCQUFBO0FBbEIxRjtBQW1CRTtFQUFXLHdCQUFBO0VBQTBCLDZDQUFBO0FBZnZDOztBQWtCQTtFQUNFO0lBQU8sVUFBQTtFQWRQO0VBZUE7SUFBSyxVQUFBO0VBWkw7QUFDRjtBQWNBO0VBQ0U7SUFBVyxtQkFBQTtFQVhYO0VBWUE7SUFBTSxzQkFBQTtFQVROO0FBQ0Y7QUFjQTtFQUNFO0lBQ0UsK0JBQUE7RUFaRjtFQWVBO0lBQ0UsdUJBQUE7SUFDQSxrQkFBQTtFQWJGO0VBZ0JBO0lBQ0Usa0JBQUE7SUFDQSxZQUFBO0lBQ0EsYUFBQTtJQUNBLG1CQUFBO0lBQ0EsOEJBQUE7SUFDQSxXQUFBO0VBZEY7RUFpQkE7SUFDRSxhQUFBO0lBQ0EsbUJBQUE7SUFDQSxXQUFBO0VBZkY7RUFrQkE7SUFDRSxhQUFBO0lBQ0Esc0JBQUE7SUFDQSxtQkFBQTtJQUNBLHVCQUFBO0lBQ0Esa0JBQUE7SUFDQSxTQUFBO0lBQ0EsUUFBQTtJQUNBLGdDQUFBO0lBQ0EsVUFBQTtJQUNBLFNBQUE7SUFDQSx1QkFBQTtJQUNBLGdCQUFBO0lBQ0EsZ0JBQUE7SUFDQSw4QkFBQTtJQUNBLGtCQUFBO0lBQ0Esb0JBQUE7RUFoQkY7RUFrQkU7SUFDRSx1QkFBQTtJQUNBLGdCQUFBO0lBQ0EsZ0NBQUE7RUFoQko7RUFtQkU7SUFDRSxnQkFBQTtJQUNBLG9CQUFBO0lBQ0EsZ0JBQUE7SUFDQSxrQkFBQTtJQUNBLFdBQUE7SUFDQSxtQkFBQTtJQUNBLGdCQUFBO0lBQ0EsdUJBQUE7SUFDQSxjQUFBO0VBakJKO0VBb0JFO0lBQ0UsYUFBQTtFQWxCSjtFQXNCQTtJQUNFLHdCQUFBO0VBcEJGO0VBdUJBO0lBQ0UsMEJBQUE7SUFDQSwyQkFBQTtJQUNBLDhCQUFBO0lBQ0EsbUJBQUE7SUFDQSx5QkFBQTtFQXJCRjtFQXdCQTtJQUNFLGFBQUE7RUF0QkY7RUF5QkE7SUFDRSxlQUFBO0lBQ0Esa0RBQUE7SUFDQSxjQUFBO0lBQ0EsVUFBQTtJQUNBLGlDQUFBO0lBQ0EsZ0VBQUE7RUF2QkY7RUF5QkU7SUFDRSxjQUFBO0lBQ0EsYUFBQTtJQUNBLGdCQUFBO0VBdkJKO0VBMkJBO0lBQ0UsZUFBQTtJQUNBLFdBQUE7SUFDQSxZQUFBO0VBekJGO0VBNEJBO0lBQ0UsK0JBQUE7SUFDQSxTQUFBO0lBQ0EsV0FBQTtJQUNBLGVBQUE7SUFDQSxzQkFBQTtFQTFCRjtFQTZCQTtJQUNFLGFBQUE7SUFDQSxjQUFBO0lBQ0EsaUJBQUE7SUFDQSxpQkFBQTtFQTNCRjtFQThCQTtJQUNFLGFBQUE7SUFDQSxXQUFBO0VBNUJGO0VBK0JBOztJQUVFLFdBQUE7SUFDQSxlQUFBO0lBQ0EsZ0JBQUE7RUE3QkY7QUFDRjtBQWdDQTtFQUNFO0lBQ0UsWUFBQTtJQUNBLGFBQUE7SUFDQSxXQUFBO0lBQ0EsZUFBQTtFQTlCRjtBQUNGIiwic291cmNlc0NvbnRlbnQiOlsiJGVhc2U6IGN1YmljLWJlemllcigwLjQsIDAsIDAuMiwgMSk7XHJcbiRlYXNlLXNtb290aDogY3ViaWMtYmV6aWVyKDAuMjUsIDAuNDYsIDAuNDUsIDAuOTQpO1xyXG4kZWFzZS1ib3VuY2U6IGN1YmljLWJlemllcigwLjM0LCAxLjU2LCAwLjY0LCAxKTtcclxuJGVhc2Utc3ByaW5nOiBjdWJpYy1iZXppZXIoMC4xNzUsIDAuODg1LCAwLjMyLCAxLjI3NSk7XHJcblxyXG4vLyDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpBcclxuLy8gTkFWQkFSIE1BSU4gw6LCgMKUIE1vZGVybiBHbGFzc21vcnBoaXNtIERlc2lnblxyXG4vLyDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpBcclxuLm5hdmJhci1tYWluIHtcclxuICBiYWNrZ3JvdW5kOiBsaW5lYXItZ3JhZGllbnQoMTM1ZGVnLCByZ2JhKDI1NSwgMjU1LCAyNTUsIDAuOTcpIDAlLCByZ2JhKDI0OCwgMjUwLCAyNTIsIDAuOTQpIDEwMCUpO1xyXG4gIC13ZWJraXQtYmFja2Ryb3AtZmlsdGVyOiBibHVyKDEycHgpIHNhdHVyYXRlKDE4MCUpO1xyXG4gIGJhY2tkcm9wLWZpbHRlcjogYmx1cigxMnB4KSBzYXR1cmF0ZSgxODAlKTtcclxuICBjb2xvcjogdmFyKC0tdGhlbWUtMi10ZXh0LTEpO1xyXG4gIHBhZGRpbmc6IDAuNXJlbSAxLjI1cmVtO1xyXG4gIHBvc2l0aW9uOiByZWxhdGl2ZTtcclxuICB6LWluZGV4OiAxMDA7XHJcbiAgdHJhbnNpdGlvbjogYWxsIDAuM3MgJGVhc2U7XHJcbn1cclxuXHJcbi5uYXZiYXItaW5uZXIge1xyXG4gIGRpc3BsYXk6IGZsZXg7XHJcbiAgYWxpZ24taXRlbXM6IGNlbnRlcjtcclxuICBnYXA6IDFyZW07XHJcbiAganVzdGlmeS1jb250ZW50OiBzcGFjZS1iZXR3ZWVuO1xyXG4gIGhlaWdodDogMTAwJTtcclxufVxyXG5cclxuLm5hdmJhci1sZWZ0IHtcclxuICBkaXNwbGF5OiBmbGV4O1xyXG4gIGFsaWduLWl0ZW1zOiBjZW50ZXI7XHJcbiAgZ2FwOiAwLjc1cmVtO1xyXG4gIG1pbi13aWR0aDogMDtcclxufVxyXG5cclxuLmFwcC10aXRsZSB7XHJcbiAgZGlzcGxheTogZmxleDtcclxuICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xyXG4gIGdhcDogMC4xMjVyZW07XHJcbiAgbWluLXdpZHRoOiAwO1xyXG4gIHBhZGRpbmc6IDAuNXJlbSAwLjc1cmVtO1xyXG4gIGJvcmRlci1yYWRpdXM6IDAuODc1cmVtO1xyXG4gIGJhY2tncm91bmQ6IGxpbmVhci1ncmFkaWVudCgxMzVkZWcsIHJnYmEoMjU1LCAyNTUsIDI1NSwgMC43MikgMCUsIHJnYmEoMjQ4LCAyNTAsIDI1MiwgMC4xOCkgMTAwJSk7XHJcbiAgdHJhbnNpdGlvbjogdHJhbnNmb3JtIDAuM3MgJGVhc2UsIGJhY2tncm91bmQgMC4zcyAkZWFzZSwgYm94LXNoYWRvdyAwLjNzICRlYXNlO1xyXG5cclxuICAmOmhvdmVyIHtcclxuICAgIGJhY2tncm91bmQ6IGxpbmVhci1ncmFkaWVudCgxMzVkZWcsIHJnYmEoMjU1LCAyNTUsIDI1NSwgMC45NSkgMCUsIHJnYmEoOTksIDEwMiwgMjQxLCAwLjA4KSAxMDAlKTtcclxuICAgIGJveC1zaGFkb3c6IDAgMTBweCAyNHB4IHJnYmEoOTksIDEwMiwgMjQxLCAwLjA4KTtcclxuICAgIHRyYW5zZm9ybTogdHJhbnNsYXRlWSgtMXB4KTtcclxuICB9XHJcblxyXG4gIC50aXRsZSB7XHJcbiAgICBmb250LXdlaWdodDogODAwOyBmb250LXNpemU6IDFyZW07IGxpbmUtaGVpZ2h0OiAxLjI7IGJhY2tncm91bmQ6IGxpbmVhci1ncmFkaWVudCgxMzVkZWcsIHZhcigtLXRoZW1lLTMtdGV4dC0xKSAwJSwgdmFyKC0tdGhlbWUtMi10ZXh0LTEpIDEwMCUpOyAtd2Via2l0LWJhY2tncm91bmQtY2xpcDogdGV4dDsgLXdlYmtpdC10ZXh0LWZpbGwtY29sb3I6IHRyYW5zcGFyZW50OyBiYWNrZ3JvdW5kLWNsaXA6IHRleHQ7IGxldHRlci1zcGFjaW5nOiAtMC4wMmVtOyB3aGl0ZS1zcGFjZTogbm93cmFwOyBvdmVyZmxvdzogaGlkZGVuOyB0ZXh0LW92ZXJmbG93OiBlbGxpcHNpczsgcG9zaXRpb246IHJlbGF0aXZlOyBkaXNwbGF5OiBpbmxpbmUtYmxvY2s7IHdpZHRoOiBmaXQtY29udGVudDsgdGV4dC10cmFuc2Zvcm06Y2FwaXRhbGl6ZTsgdHJhbnNpdGlvbjogdHJhbnNmb3JtIDAuM3MgJGVhc2UsIGZpbHRlciAwLjNzICRlYXNlO1xyXG4gIH1cclxuXHJcbiAgLnN1YnRpdGxlIHtcclxuICAgIGRpc3BsYXk6IGlubGluZS1mbGV4OyBhbGlnbi1pdGVtczogY2VudGVyOyBnYXA6IDAuNXJlbTsgZm9udC1zaXplOiAwLjc1cmVtOyBmb250LXdlaWdodDogNjAwOyBsZXR0ZXItc3BhY2luZzogMC4xMmVtOyB3aGl0ZS1zcGFjZTogbm93cmFwOyBjb2xvcjogdmFyKC0tdGhlbWUtMi10ZXh0LTIpOyB0ZXh0LXRyYW5zZm9ybTogdXBwZXJjYXNlOyB0cmFuc2l0aW9uOiB0cmFuc2Zvcm0gMC4zcyAkZWFzZSwgb3BhY2l0eSAwLjNzICRlYXNlO1xyXG4gICAgJjo6YmVmb3JlIHsgY29udGVudDogJy8vJzsgZm9udC13ZWlnaHQ6IDcwMDsgYmFja2dyb3VuZDogbGluZWFyLWdyYWRpZW50KDEzNWRlZywgdmFyKC0tYnV0dG9uLTEpIDAlLCB2YXIoLS1idXR0b24tMS1ob3ZlcikgMTAwJSk7IC13ZWJraXQtYmFja2dyb3VuZC1jbGlwOiB0ZXh0OyAtd2Via2l0LXRleHQtZmlsbC1jb2xvcjogdHJhbnNwYXJlbnQ7IGJhY2tncm91bmQtY2xpcDogdGV4dDsgb3BhY2l0eTogMTsgbGV0dGVyLXNwYWNpbmc6IDAuMTRlbTsgdHJhbnNpdGlvbjogdHJhbnNmb3JtIDAuM3MgJGVhc2U7IH1cclxuICAgICY6OmFmdGVyIHsgY29udGVudDogJyc7IHdpZHRoOiAwLjM1cmVtOyBoZWlnaHQ6IDAuMzVyZW07IGJvcmRlci1yYWRpdXM6IDUwJTsgYmFja2dyb3VuZDogdmFyKC0tYnV0dG9uLTEpOyBib3gtc2hhZG93OiAwIDAgMCA0cHggcmdiYSg5OSwgMTAyLCAyNDEsIDAuMTIpOyB9XHJcbiAgfVxyXG5cclxuICAmOmhvdmVyIC5zdWJ0aXRsZSB7IHRyYW5zZm9ybTogdHJhbnNsYXRlWCgycHgpOyB9XHJcbiAgJjpob3ZlciAuc3VidGl0bGU6OmJlZm9yZSB7IHRyYW5zZm9ybTogdHJhbnNsYXRlWCgxcHgpOyB9XHJcbn1cclxuXHJcbi8vIMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkFxyXG4vLyBSSUdIVCBTRUNUSU9OIMOiwoDClCBBY3Rpb25zICYgVXNlclxyXG4vLyDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpDDosKVwpBcclxuLm5hdmJhci1yaWdodCB7XHJcbiAgZGlzcGxheTogZmxleDtcclxuICBnYXA6IDAuNzVyZW07XHJcbiAgYWxpZ24taXRlbXM6IGNlbnRlcjtcclxuICBqdXN0aWZ5LWNvbnRlbnQ6IGZsZXgtZW5kO1xyXG4gIGZsZXgtc2hyaW5rOiAwO1xyXG59XHJcblxyXG4vLyDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoBcclxuLy8gSWNvbiBCdXR0b25zIMOiwoDClCBNb2Rlcm4gU2FhUyBTdHlsZVxyXG4vLyDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoDDosKUwoBcclxuLm5hdmJhci1pY29uLWJ0biB7XHJcbiAgcG9zaXRpb246IHJlbGF0aXZlO1xyXG4gIGRpc3BsYXk6IGlubGluZS1mbGV4ICFpbXBvcnRhbnQ7XHJcbiAgYWxpZ24taXRlbXM6IGNlbnRlciAhaW1wb3J0YW50O1xyXG4gIGp1c3RpZnktY29udGVudDogY2VudGVyICFpbXBvcnRhbnQ7XHJcbiAgd2lkdGg6IDIuNXJlbSAhaW1wb3J0YW50O1xyXG4gIGhlaWdodDogMi41cmVtICFpbXBvcnRhbnQ7XHJcbiAgbWluLXdpZHRoOiAyLjVyZW0gIWltcG9ydGFudDtcclxuICBwYWRkaW5nOiAwICFpbXBvcnRhbnQ7XHJcbiAgYm9yZGVyLXJhZGl1czogMC42MjVyZW0gIWltcG9ydGFudDtcclxuICBiYWNrZ3JvdW5kOiAjZjhmYWZjO1xyXG4gIGJvcmRlcjogMXB4IHNvbGlkICNlMmU4ZjA7XHJcbiAgdHJhbnNpdGlvbjogYWxsIDAuMnMgJGVhc2U7XHJcbiAgYm94LXNoYWRvdzogMCAxcHggMnB4IHJnYmEoMTUsIDIzLCA0MiwgMC4wNCk7XHJcblxyXG4gICY6OmJlZm9yZSB7XHJcbiAgICBjb250ZW50OiAnJztcclxuICAgIHBvc2l0aW9uOiBhYnNvbHV0ZTtcclxuICAgIGluc2V0OiAwO1xyXG4gICAgYmFja2dyb3VuZDogbGluZWFyLWdyYWRpZW50KDEzNWRlZywgcmdiYSg5OSwgMTAyLCAyNDEsIDAuMSkgMCUsIHJnYmEoMTM5LCA5MiwgMjQ2LCAwLjA2KSAxMDAlKTtcclxuICAgIGJvcmRlci1yYWRpdXM6IGluaGVyaXQ7XHJcbiAgICBvcGFjaXR5OiAwO1xyXG4gICAgdHJhbnNpdGlvbjogb3BhY2l0eSAwLjJzICRlYXNlO1xyXG4gIH1cclxuXHJcbiAgOjpuZy1kZWVwIC5tYXQtbWRjLWJ1dHRvbi1wZXJzaXN0ZW50LXJpcHBsZSxcclxuICA6Om5nLWRlZXAgLm1hdC1tZGMtYnV0dG9uLXJpcHBsZSB7XHJcbiAgICBib3JkZXItcmFkaXVzOiBpbmhlcml0O1xyXG4gICAgb3ZlcmZsb3c6IGhpZGRlbjtcclxuICB9XHJcblxyXG4gICY6aG92ZXIge1xyXG4gICAgdHJhbnNmb3JtOiB0cmFuc2xhdGVZKC0xcHgpO1xyXG4gICAgYmFja2dyb3VuZDogI2ZmZmZmZjtcclxuICAgIGJvcmRlci1jb2xvcjogI2NiZDVlMTtcclxuICAgIGJveC1zaGFkb3c6IDAgNHB4IDEycHggcmdiYSgxNSwgMjMsIDQyLCAwLjA4KTtcclxuXHJcbiAgICAmOjpiZWZvcmUge1xyXG4gICAgICBvcGFjaXR5OiAxO1xyXG4gICAgfVxyXG5cclxuICAgIC5uYXZiYXItaWNvbiB7XHJcbiAgICAgIGNvbG9yOiB2YXIoLS1idXR0b24tMSwgIzRmNDZlNSk7XHJcbiAgICAgIHRyYW5zZm9ybTogc2NhbGUoMS4wNik7XHJcbiAgICB9XHJcbiAgfVxyXG5cclxuICAmLmlzLW9wZW4ge1xyXG4gICAgYmFja2dyb3VuZDogI2VlZjJmZjtcclxuICAgIGJvcmRlci1jb2xvcjogI2M3ZDJmZTtcclxuXHJcbiAgICAubmF2YmFyLWljb24ge1xyXG4gICAgICBjb2xvcjogIzRmNDZlNTtcclxuICAgIH1cclxuICB9XHJcblxyXG4gICY6Zm9jdXMtdmlzaWJsZSB7XHJcbiAgICBvdXRsaW5lOiAycHggc29saWQgdmFyKC0tYnV0dG9uLTEsICM0ZjQ2ZTUpO1xyXG4gICAgb3V0bGluZS1vZmZzZXQ6IDJweDtcclxuICB9XHJcblxyXG4gICY6YWN0aXZlIHtcclxuICAgIHRyYW5zZm9ybTogdHJhbnNsYXRlWSgwKSBzY2FsZSgwLjk3KTtcclxuICB9XHJcbn1cclxuXHJcbi5uYXZiYXItaWNvbiB7XHJcbiAgZm9udC1mYW1pbHk6ICdNYXRlcmlhbCBJY29ucyBPdXRsaW5lZCcgIWltcG9ydGFudDtcclxuICBjb2xvcjogIzMzNDE1NTtcclxuICBmb250LXNpemU6IDEuMjVyZW07XHJcbiAgd2lkdGg6IDEuMjVyZW07XHJcbiAgaGVpZ2h0OiAxLjI1cmVtO1xyXG4gIG1hcmdpbjogMCAhaW1wb3J0YW50O1xyXG4gIGxpbmUtaGVpZ2h0OiAxICFpbXBvcnRhbnQ7XHJcbiAgZGlzcGxheTogaW5saW5lLWZsZXggIWltcG9ydGFudDtcclxuICBhbGlnbi1pdGVtczogY2VudGVyICFpbXBvcnRhbnQ7XHJcbiAganVzdGlmeS1jb250ZW50OiBjZW50ZXIgIWltcG9ydGFudDtcclxuICBvdmVyZmxvdzogdmlzaWJsZSAhaW1wb3J0YW50O1xyXG4gIHRyYW5zaXRpb246IGFsbCAwLjJzICRlYXNlLWJvdW5jZTtcclxuICBwb3NpdGlvbjogcmVsYXRpdmU7XHJcbiAgei1pbmRleDogMTtcclxufVxyXG5cclxuLy8gTm90aWZpY2F0aW9ucyB3cmFwcGVyIGFuZCBiYWRnZVxyXG4ubm90aWZpY2F0aW9ucy13cmFwcGVyIHtcclxuICBwb3NpdGlvbjogcmVsYXRpdmU7XHJcbiAgZGlzcGxheTogaW5saW5lLWZsZXg7XHJcbiAgYWxpZ24taXRlbXM6IGNlbnRlcjtcclxufVxyXG5cclxuLm5vdGlmaWNhdGlvbnMtYnRuIHtcclxuICBwb3NpdGlvbjogcmVsYXRpdmU7XHJcbiAgb3ZlcmZsb3c6IHZpc2libGUgIWltcG9ydGFudDtcclxuXHJcbiAgLmJhZGdlLWNvdW50IHtcclxuICAgIHBvc2l0aW9uOiBhYnNvbHV0ZTtcclxuICAgIHRvcDogLTAuMzc1cmVtO1xyXG4gICAgcmlnaHQ6IC0wLjM3NXJlbTtcclxuICAgIHotaW5kZXg6IDM7XHJcbiAgICBkaXNwbGF5OiBpbmxpbmUtZmxleDtcclxuICAgIGFsaWduLWl0ZW1zOiBjZW50ZXI7XHJcbiAgICBqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcclxuICAgIG1pbi13aWR0aDogMS4xMjVyZW07XHJcbiAgICBoZWlnaHQ6IDEuMTI1cmVtO1xyXG4gICAgcGFkZGluZzogMCAwLjNyZW07XHJcbiAgICBib3JkZXItcmFkaXVzOiA5OTk5cHg7XHJcbiAgICBiYWNrZ3JvdW5kOiAjMjU2M2ViO1xyXG4gICAgY29sb3I6ICNmZmZmZmY7XHJcbiAgICBmb250LXNpemU6IDAuNjg3NXJlbTtcclxuICAgIGZvbnQtd2VpZ2h0OiA3MDA7XHJcbiAgICBsaW5lLWhlaWdodDogMTtcclxuICAgIGxldHRlci1zcGFjaW5nOiAtMC4wMWVtO1xyXG4gICAgdGV4dC1hbGlnbjogY2VudGVyO1xyXG4gICAgYm94LXNoYWRvdzogMCAycHggNnB4IHJnYmEoMzcsIDk5LCAyMzUsIDAuMzUpO1xyXG4gICAgYm94LXNpemluZzogYm9yZGVyLWJveDtcclxuICAgIHBvaW50ZXItZXZlbnRzOiBub25lO1xyXG5cclxuICAgICYud2FybmluZyxcclxuICAgICYuY3JpdGljYWwsXHJcbiAgICAmLmV4aGF1c3RlZCxcclxuICAgICYuaW5mbyB7XHJcbiAgICAgIGJhY2tncm91bmQ6ICMyNTYzZWI7XHJcbiAgICAgIGNvbG9yOiAjZmZmZmZmO1xyXG4gICAgICBib3gtc2hhZG93OiAwIDJweCA2cHggcmdiYSgzNywgOTksIDIzNSwgMC4zNSk7XHJcbiAgICAgIGFuaW1hdGlvbjogbm9uZTtcclxuICAgIH1cclxuICB9XHJcblxyXG4gIC5iYWRnZS1kb3Qge1xyXG4gICAgcG9zaXRpb246IGFic29sdXRlO1xyXG4gICAgdG9wOiAwLjE1cmVtO1xyXG4gICAgcmlnaHQ6IDAuMTVyZW07XHJcbiAgICB3aWR0aDogMC42NXJlbTtcclxuICAgIGhlaWdodDogMC42NXJlbTtcclxuICAgIGJvcmRlci1yYWRpdXM6IDUwJTtcclxuICAgIGJvcmRlcjogMnB4IHNvbGlkICNmZmZmZmY7XHJcbiAgICBhbmltYXRpb246IHB1bHNlLWJhZGdlIDEuOHMgZWFzZS1pbi1vdXQgaW5maW5pdGU7XHJcblxyXG4gICAgJi53YXJuaW5nIHtcclxuICAgICAgYmFja2dyb3VuZDogI2Y1OWUwYjtcclxuICAgICAgYm94LXNoYWRvdzogMCAwIDhweCByZ2JhKDI0NSwgMTU4LCAxMSwgMC43KTtcclxuICAgIH1cclxuICAgICYuY3JpdGljYWwge1xyXG4gICAgICBiYWNrZ3JvdW5kOiAjZWY0NDQ0O1xyXG4gICAgICBib3gtc2hhZG93OiAwIDAgMTBweCByZ2JhKDIzOSwgNjgsIDY4LCAwLjg1KTtcclxuICAgIH1cclxuICAgICYuZXhoYXVzdGVkIHtcclxuICAgICAgYmFja2dyb3VuZDogIzk5MWIxYjtcclxuICAgICAgYm94LXNoYWRvdzogMCAwIDEwcHggcmdiYSgxNTMsIDI3LCAyNywgMC45KTtcclxuICAgIH1cclxuICB9XHJcbn1cclxuXHJcbi5ub3RpZmljYXRpb25zLWJhY2tkcm9wIHtcclxuICBwb3NpdGlvbjogZml4ZWQ7XHJcbiAgaW5zZXQ6IDA7XHJcbiAgei1pbmRleDogOTA7IC8vIE11c3QgYmUgbG93ZXIgdGhhbiAubmF2YmFyLW1haW4gKDEwMCkgc28gaXQgZG9lcyBOT1QgYmxvY2sgY2xpY2tzIG9uIGRyb3Bkb3duXHJcbiAgYmFja2dyb3VuZDogdHJhbnNwYXJlbnQ7XHJcbiAgY3Vyc29yOiBkZWZhdWx0O1xyXG59XHJcblxyXG4vLyBGbG9hdGluZyBOb3RpZmljYXRpb24gVG9hc3QgaW4gVG9wLVJpZ2h0IChUb29sdGlwIHN0eWxlKVxyXG4uZmxvYXRpbmctbm90aWYtdG9hc3Qge1xyXG4gIHBvc2l0aW9uOiBmaXhlZDtcclxuICB0b3A6IDQuNXJlbTtcclxuICByaWdodDogMS41cmVtO1xyXG4gIHotaW5kZXg6IDExMDA7XHJcbiAgZGlzcGxheTogZmxleDtcclxuICBhbGlnbi1pdGVtczogY2VudGVyO1xyXG4gIGdhcDogMC43NXJlbTtcclxuICBwYWRkaW5nOiAwLjc1cmVtIDFyZW07XHJcbiAgYm9yZGVyLXJhZGl1czogMTBweDtcclxuICBiYWNrZ3JvdW5kOiAjZmZmZmZmO1xyXG4gIGJvcmRlcjogMXB4IHNvbGlkICNlMmU4ZjA7XHJcbiAgYm94LXNoYWRvdzogMCAxMHB4IDI1cHggcmdiYSgxNSwgMjMsIDQyLCAwLjE2KTtcclxuICBjdXJzb3I6IHBvaW50ZXI7XHJcbiAgbWF4LXdpZHRoOiAzODBweDtcclxuICBhbmltYXRpb246IHRvYXN0U2xpZGVJbiAwLjNzIGN1YmljLWJlemllcigwLjE2LCAxLCAwLjMsIDEpO1xyXG4gIHRyYW5zaXRpb246IGFsbCAwLjJzIGVhc2U7XHJcblxyXG4gICY6aG92ZXIge1xyXG4gICAgdHJhbnNmb3JtOiB0cmFuc2xhdGVZKC0ycHgpO1xyXG4gICAgYm94LXNoYWRvdzogMCAxNHB4IDMwcHggcmdiYSgxNSwgMjMsIDQyLCAwLjIyKTtcclxuICB9XHJcblxyXG4gICYudGllci1pbmZvIHtcclxuICAgIGJvcmRlci1sZWZ0OiA0cHggc29saWQgIzE2YTM0YTtcclxuICAgIC50b2FzdC1pY29uLXdyYXAgeyBiYWNrZ3JvdW5kOiAjZGNmY2U3OyBjb2xvcjogIzE2YTM0YTsgfVxyXG4gIH1cclxuICAmLnRpZXItd2FybmluZyB7XHJcbiAgICBib3JkZXItbGVmdDogNHB4IHNvbGlkICNkOTc3MDY7XHJcbiAgICAudG9hc3QtaWNvbi13cmFwIHsgYmFja2dyb3VuZDogI2ZlZjNjNzsgY29sb3I6ICNkOTc3MDY7IH1cclxuICB9XHJcbiAgJi50aWVyLWNyaXRpY2FsLFxyXG4gICYudGllci1leGhhdXN0ZWQge1xyXG4gICAgYm9yZGVyLWxlZnQ6IDRweCBzb2xpZCAjZGMyNjI2O1xyXG4gICAgLnRvYXN0LWljb24td3JhcCB7IGJhY2tncm91bmQ6ICNmZWUyZTI7IGNvbG9yOiAjZGMyNjI2OyB9XHJcbiAgfVxyXG5cclxuICAudG9hc3QtaWNvbi13cmFwIHtcclxuICAgIHdpZHRoOiAyLjI1cmVtO1xyXG4gICAgaGVpZ2h0OiAyLjI1cmVtO1xyXG4gICAgYm9yZGVyLXJhZGl1czogNTAlO1xyXG4gICAgZGlzcGxheTogZmxleDtcclxuICAgIGFsaWduLWl0ZW1zOiBjZW50ZXI7XHJcbiAgICBqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcclxuICAgIGZsZXgtc2hyaW5rOiAwO1xyXG4gICAgbWF0LWljb24geyBmb250LXNpemU6IDEuMjVyZW07IHdpZHRoOiAxLjI1cmVtOyBoZWlnaHQ6IDEuMjVyZW07IH1cclxuICB9XHJcblxyXG4gIC50b2FzdC1ib2R5IHtcclxuICAgIGZsZXg6IDE7XHJcbiAgICBtaW4td2lkdGg6IDA7XHJcblxyXG4gICAgLnRvYXN0LXRpdGxlIHtcclxuICAgICAgZm9udC1zaXplOiAwLjgyNXJlbTtcclxuICAgICAgZm9udC13ZWlnaHQ6IDUwMDtcclxuICAgICAgY29sb3I6ICMwZjE3MmE7XHJcbiAgICAgIGxpbmUtaGVpZ2h0OiAxLjM7XHJcbiAgICAgIG1hcmdpbi1ib3R0b206IDAuMTVyZW07XHJcbiAgICB9XHJcblxyXG4gICAgLnRvYXN0LXN1YiB7XHJcbiAgICAgIGZvbnQtc2l6ZTogMC43cmVtO1xyXG4gICAgICBjb2xvcjogIzY0NzQ4YjtcclxuICAgIH1cclxuICB9XHJcblxyXG4gIC50b2FzdC1jbG9zZS1idG4ge1xyXG4gICAgYmFja2dyb3VuZDogdHJhbnNwYXJlbnQ7XHJcbiAgICBib3JkZXI6IG5vbmU7XHJcbiAgICBjb2xvcjogIzk0YTNiODtcclxuICAgIGN1cnNvcjogcG9pbnRlcjtcclxuICAgIGRpc3BsYXk6IGZsZXg7XHJcbiAgICBhbGlnbi1pdGVtczogY2VudGVyO1xyXG4gICAganVzdGlmeS1jb250ZW50OiBjZW50ZXI7XHJcbiAgICBwYWRkaW5nOiAwLjJyZW07XHJcbiAgICBib3JkZXItcmFkaXVzOiA0cHg7XHJcbiAgICBtYXJnaW4tbGVmdDogMC4yNXJlbTtcclxuICAgICY6aG92ZXIgeyBjb2xvcjogIzFlMjkzYjsgYmFja2dyb3VuZDogI2YxZjVmOTsgfVxyXG4gICAgbWF0LWljb24geyBmb250LXNpemU6IDEuMXJlbTsgd2lkdGg6IDEuMXJlbTsgaGVpZ2h0OiAxLjFyZW07IH1cclxuICB9XHJcbn1cclxuXHJcbkBrZXlmcmFtZXMgdG9hc3RTbGlkZUluIHtcclxuICBmcm9tIHtcclxuICAgIG9wYWNpdHk6IDA7XHJcbiAgICB0cmFuc2Zvcm06IHRyYW5zbGF0ZVgoMzBweCkgc2NhbGUoMC45NSk7XHJcbiAgfVxyXG4gIHRvIHtcclxuICAgIG9wYWNpdHk6IDE7XHJcbiAgICB0cmFuc2Zvcm06IHRyYW5zbGF0ZVgoMCkgc2NhbGUoMSk7XHJcbiAgfVxyXG59XHJcblxyXG4ubm90aWZpY2F0aW9ucy1kcm9wZG93biB7XHJcbiAgcG9zaXRpb246IGFic29sdXRlO1xyXG4gIHRvcDogY2FsYygxMDAlICsgMC42MjVyZW0pO1xyXG4gIHJpZ2h0OiAwO1xyXG4gIHdpZHRoOiAzODBweDtcclxuICBtYXgtd2lkdGg6IGNhbGMoMTAwdncgLSAxLjVyZW0pO1xyXG4gIGJhY2tncm91bmQ6ICNmZmZmZmY7XHJcbiAgYm9yZGVyOiAxcHggc29saWQgI2UyZThmMDtcclxuICBib3JkZXItcmFkaXVzOiAxNHB4O1xyXG4gIGJveC1zaGFkb3c6IDAgMjBweCA0MHB4IC0xMnB4IHJnYmEoMTUsIDIzLCA0MiwgMC4xNiksIDAgNHB4IDEycHggLTJweCByZ2JhKDE1LCAyMywgNDIsIDAuMDYpO1xyXG4gIHotaW5kZXg6IDEwNTA7XHJcbiAgb3ZlcmZsb3c6IGhpZGRlbjtcclxuICBhbmltYXRpb246IGRyb3Bkb3duRmFkZUluIDAuMThzICRlYXNlO1xyXG4gIHBvaW50ZXItZXZlbnRzOiBhdXRvO1xyXG4gIGRpc3BsYXk6IGZsZXg7XHJcbiAgZmxleC1kaXJlY3Rpb246IGNvbHVtbjtcclxuXHJcbiAgLm5vdGlmLWhlYWRlciB7XHJcbiAgICBkaXNwbGF5OiBmbGV4O1xyXG4gICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcclxuICAgIGp1c3RpZnktY29udGVudDogc3BhY2UtYmV0d2VlbjtcclxuICAgIGdhcDogMC43NXJlbTtcclxuICAgIHBhZGRpbmc6IDAuODc1cmVtIDFyZW07XHJcbiAgICBiYWNrZ3JvdW5kOiAjZjhmYWZjO1xyXG4gICAgYm9yZGVyLWJvdHRvbTogMXB4IHNvbGlkICNlMmU4ZjA7XHJcbiAgICBmbGV4LXNocmluazogMDtcclxuXHJcbiAgICAubm90aWYtdGl0bGUtZ3JvdXAge1xyXG4gICAgICBkaXNwbGF5OiBmbGV4O1xyXG4gICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xyXG4gICAgICBnYXA6IDAuNXJlbTtcclxuICAgICAgZm9udC13ZWlnaHQ6IDcwMDtcclxuICAgICAgZm9udC1zaXplOiAwLjkzNzVyZW07XHJcbiAgICAgIGNvbG9yOiAjMGYxNzJhO1xyXG4gICAgICBtaW4td2lkdGg6IDA7XHJcblxyXG4gICAgICAubm90aWYtaGVhZGVyLWljb24ge1xyXG4gICAgICAgIGZvbnQtc2l6ZTogMS4xNXJlbTtcclxuICAgICAgICB3aWR0aDogMS4xNXJlbTtcclxuICAgICAgICBoZWlnaHQ6IDEuMTVyZW07XHJcbiAgICAgICAgY29sb3I6ICM0ZjQ2ZTU7XHJcbiAgICAgICAgZmxleC1zaHJpbms6IDA7XHJcbiAgICAgIH1cclxuXHJcbiAgICAgIC5ub3RpZi1jb3VudC1waWxsIHtcclxuICAgICAgICBmb250LXNpemU6IDAuNjg3NXJlbTtcclxuICAgICAgICBmb250LXdlaWdodDogNzAwO1xyXG4gICAgICAgIGJhY2tncm91bmQ6ICNlZWYyZmY7XHJcbiAgICAgICAgY29sb3I6ICM0MzM4Y2E7XHJcbiAgICAgICAgYm9yZGVyOiAxcHggc29saWQgI2M3ZDJmZTtcclxuICAgICAgICBwYWRkaW5nOiAwLjEyNXJlbSAwLjVyZW07XHJcbiAgICAgICAgYm9yZGVyLXJhZGl1czogOTk5OXB4O1xyXG4gICAgICAgIHdoaXRlLXNwYWNlOiBub3dyYXA7XHJcbiAgICAgIH1cclxuICAgIH1cclxuXHJcbiAgICAubm90aWYtZGlzbWlzcy1idG4ge1xyXG4gICAgICBkaXNwbGF5OiBpbmxpbmUtZmxleDtcclxuICAgICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcclxuICAgICAgZ2FwOiAwLjI1cmVtO1xyXG4gICAgICBiYWNrZ3JvdW5kOiB0cmFuc3BhcmVudDtcclxuICAgICAgYm9yZGVyOiBub25lO1xyXG4gICAgICBjb2xvcjogIzRmNDZlNTtcclxuICAgICAgZm9udC1zaXplOiAwLjc1cmVtO1xyXG4gICAgICBmb250LXdlaWdodDogNjAwO1xyXG4gICAgICBjdXJzb3I6IHBvaW50ZXI7XHJcbiAgICAgIHBhZGRpbmc6IDAuM3JlbSAwLjVyZW07XHJcbiAgICAgIGJvcmRlci1yYWRpdXM6IDZweDtcclxuICAgICAgd2hpdGUtc3BhY2U6IG5vd3JhcDtcclxuICAgICAgdHJhbnNpdGlvbjogYmFja2dyb3VuZCAwLjE1cyAkZWFzZSwgY29sb3IgMC4xNXMgJGVhc2U7XHJcblxyXG4gICAgICBtYXQtaWNvbiB7XHJcbiAgICAgICAgZm9udC1zaXplOiAwLjk1cmVtO1xyXG4gICAgICAgIHdpZHRoOiAwLjk1cmVtO1xyXG4gICAgICAgIGhlaWdodDogMC45NXJlbTtcclxuICAgICAgfVxyXG5cclxuICAgICAgJjpob3ZlciB7XHJcbiAgICAgICAgY29sb3I6ICMzNzMwYTM7XHJcbiAgICAgICAgYmFja2dyb3VuZDogI2VlZjJmZjtcclxuICAgICAgfVxyXG4gICAgfVxyXG4gIH1cclxuXHJcbiAgLm5vdGlmLWJvZHkge1xyXG4gICAgcGFkZGluZzogMC41cmVtO1xyXG4gICAgbWF4LWhlaWdodDogMzYwcHg7XHJcbiAgICBvdmVyZmxvdy15OiBhdXRvO1xyXG4gICAgZGlzcGxheTogZmxleDtcclxuICAgIGZsZXgtZGlyZWN0aW9uOiBjb2x1bW47XHJcbiAgICBnYXA6IDAuMzc1cmVtO1xyXG4gICAgb3ZlcnNjcm9sbC1iZWhhdmlvcjogY29udGFpbjtcclxuXHJcbiAgICAmOjotd2Via2l0LXNjcm9sbGJhciB7XHJcbiAgICAgIHdpZHRoOiA1cHg7XHJcbiAgICB9XHJcbiAgICAmOjotd2Via2l0LXNjcm9sbGJhci10cmFjayB7XHJcbiAgICAgIGJhY2tncm91bmQ6IHRyYW5zcGFyZW50O1xyXG4gICAgfVxyXG4gICAgJjo6LXdlYmtpdC1zY3JvbGxiYXItdGh1bWIge1xyXG4gICAgICBiYWNrZ3JvdW5kOiAjY2JkNWUxO1xyXG4gICAgICBib3JkZXItcmFkaXVzOiA5OTk5cHg7XHJcbiAgICAgICY6aG92ZXIge1xyXG4gICAgICAgIGJhY2tncm91bmQ6ICM5NGEzYjg7XHJcbiAgICAgIH1cclxuICAgIH1cclxuICB9XHJcblxyXG4gIC5ub3RpZi1jYXJkIHtcclxuICAgIGRpc3BsYXk6IGZsZXg7XHJcbiAgICBhbGlnbi1pdGVtczogZmxleC1zdGFydDtcclxuICAgIGdhcDogMC43NXJlbTtcclxuICAgIHBhZGRpbmc6IDAuNzVyZW07XHJcbiAgICBib3JkZXItcmFkaXVzOiAxMHB4O1xyXG4gICAgYmFja2dyb3VuZDogI2ZmZmZmZjtcclxuICAgIGJvcmRlcjogMXB4IHNvbGlkICNlMmU4ZjA7XHJcbiAgICBjdXJzb3I6IHBvaW50ZXI7XHJcbiAgICB0cmFuc2l0aW9uOiBhbGwgMC4xNXMgJGVhc2U7XHJcbiAgICBwb3NpdGlvbjogcmVsYXRpdmU7XHJcblxyXG4gICAgJjpob3ZlciB7XHJcbiAgICAgIGJhY2tncm91bmQ6ICNmOGZhZmM7XHJcbiAgICAgIGJvcmRlci1jb2xvcjogI2NiZDVlMTtcclxuICAgICAgYm94LXNoYWRvdzogMCAycHggOHB4IHJnYmEoMTUsIDIzLCA0MiwgMC4wNSk7XHJcblxyXG4gICAgICAuYnRuLW5vdGlmLXJlbW92ZSB7XHJcbiAgICAgICAgb3BhY2l0eTogMTtcclxuICAgICAgfVxyXG4gICAgfVxyXG5cclxuICAgICYudW5yZWFkIHtcclxuICAgICAgYmFja2dyb3VuZDogI2ZmZmZmZjtcclxuICAgICAgYm9yZGVyLWNvbG9yOiAjZTJlOGYwO1xyXG4gICAgICBib3gtc2hhZG93OiAwIDFweCAzcHggcmdiYSgxNSwgMjMsIDQyLCAwLjA0KTtcclxuXHJcbiAgICAgIC5ub3RpZi1jYXJkLXRpdGxlIHtcclxuICAgICAgICBmb250LXdlaWdodDogNjAwO1xyXG4gICAgICAgIGNvbG9yOiAjMGYxNzJhO1xyXG4gICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgJi5yZWFkIHtcclxuICAgICAgb3BhY2l0eTogMC43ODtcclxuICAgICAgYmFja2dyb3VuZDogI2Y4ZmFmYztcclxuICAgICAgYm9yZGVyLWNvbG9yOiAjZjFmNWY5O1xyXG5cclxuICAgICAgLm5vdGlmLWNhcmQtdGl0bGUge1xyXG4gICAgICAgIGZvbnQtd2VpZ2h0OiA1MDA7XHJcbiAgICAgICAgY29sb3I6ICM0NzU1Njk7XHJcbiAgICAgIH1cclxuICAgIH1cclxuXHJcbiAgICAmLnRpZXItaW5mbyB7XHJcbiAgICAgIC5ub3RpZi1jYXJkLWljb24td3JhcCB7XHJcbiAgICAgICAgYmFja2dyb3VuZDogI2RjZmNlNztcclxuICAgICAgICBjb2xvcjogIzE2YTM0YTtcclxuICAgICAgfVxyXG4gICAgICAmLnVucmVhZCB7XHJcbiAgICAgICAgYm9yZGVyLWxlZnQ6IDNweCBzb2xpZCAjMTZhMzRhO1xyXG4gICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgJi50aWVyLXdhcm5pbmcge1xyXG4gICAgICBiYWNrZ3JvdW5kOiAjZmZmZGY1O1xyXG4gICAgICBib3JkZXItY29sb3I6ICNmZGU2OGE7XHJcbiAgICAgIC5ub3RpZi1jYXJkLWljb24td3JhcCB7XHJcbiAgICAgICAgYmFja2dyb3VuZDogI2ZlZjNjNztcclxuICAgICAgICBjb2xvcjogI2Q5NzcwNjtcclxuICAgICAgfVxyXG4gICAgICAmLnVucmVhZCB7XHJcbiAgICAgICAgYm9yZGVyLWxlZnQ6IDNweCBzb2xpZCAjZDk3NzA2O1xyXG4gICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgJi50aWVyLWNyaXRpY2FsLFxyXG4gICAgJi50aWVyLWV4aGF1c3RlZCB7XHJcbiAgICAgIGJhY2tncm91bmQ6ICNmZmY4Zjg7XHJcbiAgICAgIGJvcmRlci1jb2xvcjogI2ZlY2FjYTtcclxuICAgICAgLm5vdGlmLWNhcmQtaWNvbi13cmFwIHtcclxuICAgICAgICBiYWNrZ3JvdW5kOiAjZmVlMmUyO1xyXG4gICAgICAgIGNvbG9yOiAjZGMyNjI2O1xyXG4gICAgICB9XHJcbiAgICAgIC5ub3RpZi1jYXJkLXRpdGxlIHtcclxuICAgICAgICBjb2xvcjogIzk5MWIxYjtcclxuICAgICAgfVxyXG4gICAgICAmLnVucmVhZCB7XHJcbiAgICAgICAgYm9yZGVyLWxlZnQ6IDNweCBzb2xpZCAjZGMyNjI2O1xyXG4gICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgLmJ0bi1ub3RpZi1yZW1vdmUge1xyXG4gICAgICBiYWNrZ3JvdW5kOiB0cmFuc3BhcmVudDtcclxuICAgICAgYm9yZGVyOiBub25lO1xyXG4gICAgICBwYWRkaW5nOiAwLjI1cmVtO1xyXG4gICAgICBib3JkZXItcmFkaXVzOiA2cHg7XHJcbiAgICAgIGN1cnNvcjogcG9pbnRlcjtcclxuICAgICAgZGlzcGxheTogZmxleDtcclxuICAgICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcclxuICAgICAganVzdGlmeS1jb250ZW50OiBjZW50ZXI7XHJcbiAgICAgIGNvbG9yOiAjOTRhM2I4O1xyXG4gICAgICBvcGFjaXR5OiAwLjc7XHJcbiAgICAgIHRyYW5zaXRpb246IGFsbCAwLjE1cyAkZWFzZTtcclxuICAgICAgZmxleC1zaHJpbms6IDA7XHJcbiAgICAgIG1hcmdpbi10b3A6IC0wLjEyNXJlbTtcclxuXHJcbiAgICAgICY6aG92ZXIge1xyXG4gICAgICAgIG9wYWNpdHk6IDE7XHJcbiAgICAgICAgYmFja2dyb3VuZDogcmdiYSgyMjAsIDM4LCAzOCwgMC4xKTtcclxuICAgICAgICBjb2xvcjogI2RjMjYyNjtcclxuICAgICAgfVxyXG5cclxuICAgICAgbWF0LWljb24ge1xyXG4gICAgICAgIGZvbnQtc2l6ZTogMXJlbTtcclxuICAgICAgICB3aWR0aDogMXJlbTtcclxuICAgICAgICBoZWlnaHQ6IDFyZW07XHJcbiAgICAgIH1cclxuICAgIH1cclxuXHJcbiAgICAubm90aWYtY2FyZC1pY29uLXdyYXAge1xyXG4gICAgICB3aWR0aDogMi4yNXJlbTtcclxuICAgICAgaGVpZ2h0OiAyLjI1cmVtO1xyXG4gICAgICBib3JkZXItcmFkaXVzOiAxMHB4O1xyXG4gICAgICBkaXNwbGF5OiBmbGV4O1xyXG4gICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xyXG4gICAgICBqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcclxuICAgICAgZmxleC1zaHJpbms6IDA7XHJcbiAgICAgIG1hdC1pY29uIHtcclxuICAgICAgICBmb250LXNpemU6IDEuMnJlbTtcclxuICAgICAgICB3aWR0aDogMS4ycmVtO1xyXG4gICAgICAgIGhlaWdodDogMS4ycmVtO1xyXG4gICAgICB9XHJcbiAgICB9XHJcblxyXG4gICAgLm5vdGlmLWNhcmQtY29udGVudCB7XHJcbiAgICAgIGZsZXg6IDE7XHJcbiAgICAgIG1pbi13aWR0aDogMDtcclxuXHJcbiAgICAgIC5ub3RpZi1jYXJkLWhlYWRlci1saW5lIHtcclxuICAgICAgICBkaXNwbGF5OiBmbGV4O1xyXG4gICAgICAgIGFsaWduLWl0ZW1zOiBmbGV4LXN0YXJ0O1xyXG4gICAgICAgIGp1c3RpZnktY29udGVudDogc3BhY2UtYmV0d2VlbjtcclxuICAgICAgICBnYXA6IDAuNXJlbTtcclxuICAgICAgICBtYXJnaW4tYm90dG9tOiAwLjI1cmVtO1xyXG5cclxuICAgICAgICAubm90aWYtY2FyZC10aXRsZSB7XHJcbiAgICAgICAgICBmb250LXNpemU6IDAuODEyNXJlbTtcclxuICAgICAgICAgIGZvbnQtd2VpZ2h0OiA2MDA7XHJcbiAgICAgICAgICBjb2xvcjogIzBmMTcyYTtcclxuICAgICAgICAgIGxpbmUtaGVpZ2h0OiAxLjM1O1xyXG4gICAgICAgICAgd29yZC1icmVhazogYnJlYWstd29yZDtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIC5ub3RpZi1jYXJkLXRpbWUtd3JhcCB7XHJcbiAgICAgICAgICBkaXNwbGF5OiBpbmxpbmUtZmxleDtcclxuICAgICAgICAgIGFsaWduLWl0ZW1zOiBjZW50ZXI7XHJcbiAgICAgICAgICBnYXA6IDAuMzVyZW07XHJcbiAgICAgICAgICBmbGV4LXNocmluazogMDtcclxuICAgICAgICAgIG1hcmdpbi10b3A6IDAuMXJlbTtcclxuICAgICAgICB9XHJcblxyXG4gICAgICAgIC5ub3RpZi11bnJlYWQtZG90IHtcclxuICAgICAgICAgIHdpZHRoOiAwLjQ1cmVtO1xyXG4gICAgICAgICAgaGVpZ2h0OiAwLjQ1cmVtO1xyXG4gICAgICAgICAgYm9yZGVyLXJhZGl1czogNTAlO1xyXG4gICAgICAgICAgYmFja2dyb3VuZDogIzRmNDZlNTtcclxuICAgICAgICAgIGZsZXgtc2hyaW5rOiAwO1xyXG4gICAgICAgIH1cclxuXHJcbiAgICAgICAgLm5vdGlmLXRpbWUge1xyXG4gICAgICAgICAgZm9udC1zaXplOiAwLjY4NzVyZW07XHJcbiAgICAgICAgICBmb250LXdlaWdodDogNTAwO1xyXG4gICAgICAgICAgY29sb3I6ICM2NDc0OGI7XHJcbiAgICAgICAgICB3aGl0ZS1zcGFjZTogbm93cmFwO1xyXG4gICAgICAgIH1cclxuICAgICAgfVxyXG5cclxuICAgICAgLm5vdGlmLWNhcmQtbXNnIHtcclxuICAgICAgICBmb250LXNpemU6IDAuNzc1cmVtO1xyXG4gICAgICAgIGNvbG9yOiAjNDc1NTY5O1xyXG4gICAgICAgIGxpbmUtaGVpZ2h0OiAxLjQ7XHJcbiAgICAgICAgbWFyZ2luOiAwO1xyXG4gICAgICAgIGRpc3BsYXk6IC13ZWJraXQtYm94O1xyXG4gICAgICAgIC13ZWJraXQtbGluZS1jbGFtcDogMjtcclxuICAgICAgICAtd2Via2l0LWJveC1vcmllbnQ6IHZlcnRpY2FsO1xyXG4gICAgICAgIG92ZXJmbG93OiBoaWRkZW47XHJcbiAgICAgIH1cclxuICAgIH1cclxuICB9XHJcblxyXG4gIC5ub3RpZi1mb290ZXIge1xyXG4gICAgcGFkZGluZzogMC42MjVyZW0gMXJlbTtcclxuICAgIGJhY2tncm91bmQ6ICNmOGZhZmM7XHJcbiAgICBib3JkZXItdG9wOiAxcHggc29saWQgI2UyZThmMDtcclxuICAgIHRleHQtYWxpZ246IGNlbnRlcjtcclxuICAgIGZsZXgtc2hyaW5rOiAwO1xyXG5cclxuICAgIC5ub3RpZi1mb290ZXItbGluayB7XHJcbiAgICAgIGRpc3BsYXk6IGlubGluZS1mbGV4O1xyXG4gICAgICBhbGlnbi1pdGVtczogY2VudGVyO1xyXG4gICAgICBqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcclxuICAgICAgZ2FwOiAwLjM3NXJlbTtcclxuICAgICAgd2lkdGg6IDEwMCU7XHJcbiAgICAgIGJhY2tncm91bmQ6IHRyYW5zcGFyZW50O1xyXG4gICAgICBib3JkZXI6IG5vbmU7XHJcbiAgICAgIGNvbG9yOiAjNGY0NmU1O1xyXG4gICAgICBmb250LXNpemU6IDAuODEyNXJlbTtcclxuICAgICAgZm9udC13ZWlnaHQ6IDYwMDtcclxuICAgICAgY3Vyc29yOiBwb2ludGVyO1xyXG4gICAgICBwYWRkaW5nOiAwLjM3NXJlbSAwLjc1cmVtO1xyXG4gICAgICBib3JkZXItcmFkaXVzOiA4cHg7XHJcbiAgICAgIHRyYW5zaXRpb246IGJhY2tncm91bmQgMC4xNXMgJGVhc2UsIGNvbG9yIDAuMTVzICRlYXNlO1xyXG5cclxuICAgICAgbWF0LWljb24ge1xyXG4gICAgICAgIGZvbnQtc2l6ZTogMXJlbTtcclxuICAgICAgICB3aWR0aDogMXJlbTtcclxuICAgICAgICBoZWlnaHQ6IDFyZW07XHJcbiAgICAgICAgdHJhbnNpdGlvbjogdHJhbnNmb3JtIDAuMTVzICRlYXNlO1xyXG4gICAgICB9XHJcblxyXG4gICAgICAmOmhvdmVyIHtcclxuICAgICAgICBiYWNrZ3JvdW5kOiAjZWVmMmZmO1xyXG4gICAgICAgIGNvbG9yOiAjMzczMGEzO1xyXG5cclxuICAgICAgICBtYXQtaWNvbiB7XHJcbiAgICAgICAgICB0cmFuc2Zvcm06IHRyYW5zbGF0ZVgoMnB4KTtcclxuICAgICAgICB9XHJcbiAgICAgIH1cclxuICAgIH1cclxuICB9XHJcblxyXG4gIC5ub3RpZi1lbXB0eSB7XHJcbiAgICB0ZXh0LWFsaWduOiBjZW50ZXI7XHJcbiAgICBwYWRkaW5nOiAyLjI1cmVtIDEuMjVyZW07XHJcbiAgICBjb2xvcjogIzY0NzQ4YjtcclxuXHJcbiAgICAubm90aWYtZW1wdHktaWNvbi13cmFwIHtcclxuICAgICAgd2lkdGg6IDNyZW07XHJcbiAgICAgIGhlaWdodDogM3JlbTtcclxuICAgICAgYm9yZGVyLXJhZGl1czogNTAlO1xyXG4gICAgICBiYWNrZ3JvdW5kOiAjZjFmNWY5O1xyXG4gICAgICBkaXNwbGF5OiBpbmxpbmUtZmxleDtcclxuICAgICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcclxuICAgICAganVzdGlmeS1jb250ZW50OiBjZW50ZXI7XHJcbiAgICAgIG1hcmdpbi1ib3R0b206IDAuNzVyZW07XHJcbiAgICB9XHJcblxyXG4gICAgLm5vdGlmLWVtcHR5LWljb24ge1xyXG4gICAgICBmb250LXNpemU6IDEuNXJlbTtcclxuICAgICAgd2lkdGg6IDEuNXJlbTtcclxuICAgICAgaGVpZ2h0OiAxLjVyZW07XHJcbiAgICAgIGNvbG9yOiAjNjQ3NDhiO1xyXG4gICAgfVxyXG5cclxuICAgIC5ub3RpZi1lbXB0eS10aXRsZSB7XHJcbiAgICAgIGZvbnQtc2l6ZTogMC45Mzc1cmVtO1xyXG4gICAgICBmb250LXdlaWdodDogNjAwO1xyXG4gICAgICBjb2xvcjogIzBmMTcyYTtcclxuICAgICAgbWFyZ2luLWJvdHRvbTogMC4yNXJlbTtcclxuICAgIH1cclxuXHJcbiAgICAubm90aWYtZW1wdHktc3ViIHtcclxuICAgICAgZm9udC1zaXplOiAwLjgxMjVyZW07XHJcbiAgICAgIGNvbG9yOiAjNjQ3NDhiO1xyXG4gICAgfVxyXG4gIH1cclxufVxyXG5cclxuQGtleWZyYW1lcyBkcm9wZG93bkZhZGVJbiB7XHJcbiAgZnJvbSB7XHJcbiAgICBvcGFjaXR5OiAwO1xyXG4gICAgdHJhbnNmb3JtOiB0cmFuc2xhdGVZKC04cHgpO1xyXG4gIH1cclxuICB0byB7XHJcbiAgICBvcGFjaXR5OiAxO1xyXG4gICAgdHJhbnNmb3JtOiB0cmFuc2xhdGVZKDApO1xyXG4gIH1cclxufVxyXG5cclxuLm1vYmlsZS1tZW51LWJ0biB7XHJcbiAgZGlzcGxheTogbm9uZSAhaW1wb3J0YW50O1xyXG59XHJcblxyXG4vLyBVc2VyIHNpZGUgcGFuZWxcclxuLnVzZXItbWVudS1idG46aG92ZXIgeyAmOjpiZWZvcmUgeyBiYWNrZ3JvdW5kOiBsaW5lYXItZ3JhZGllbnQoMTM1ZGVnLCByZ2JhKDk5LCAxMDIsIDI0MSwgMC4xMikgMCUsIHJnYmEoMTM5LCA5MiwgMjQ2LCAwLjA4KSAxMDAlKTsgfSB9XHJcblxyXG4udXNlci1wYW5lbC1iYWNrZHJvcCB7XHJcbiAgcG9zaXRpb246IGZpeGVkO1xyXG4gIGluc2V0OiAwO1xyXG4gIHotaW5kZXg6IDEwMDA7XHJcbiAgYmFja2dyb3VuZDogcmdiYSgxNSwgMjMsIDQyLCAwLjU4KTtcclxuICAtd2Via2l0LWJhY2tkcm9wLWZpbHRlcjogYmx1cigycHgpO1xyXG4gIGJhY2tkcm9wLWZpbHRlcjogYmx1cigycHgpO1xyXG4gIGFuaW1hdGlvbjogYmFja2Ryb3BGYWRlSW4gMC4ycyAkZWFzZTtcclxufVxyXG5cclxuLnVzZXItc2lkZS1wYW5lbCB7XHJcbiAgcG9zaXRpb246IGZpeGVkO1xyXG4gIHRvcDogMDtcclxuICByaWdodDogMDtcclxuICB6LWluZGV4OiAxMDAxO1xyXG4gIHdpZHRoOiBtaW4oMzkwcHgsIDkwdncpO1xyXG4gIGhlaWdodDogMTAwdmg7XHJcbiAgaGVpZ2h0OiAxMDBkdmg7XHJcbiAgbWF4LWhlaWdodDogMTAwZHZoO1xyXG4gIGJhY2tncm91bmQ6IHZhcigtLXRoZW1lLTEpO1xyXG4gIGNvbG9yOiB2YXIoLS10aGVtZS0xLXRleHQtMSk7XHJcbiAgYm9yZGVyLWxlZnQ6IDFweCBzb2xpZCB2YXIoLS10aGVtZS0xLWJvcmRlciwgcmdiYSgyNTUsIDI1NSwgMjU1LCAwLjA4KSk7XHJcbiAgYm94LXNoYWRvdzogLTE4cHggMCA0MHB4IHJnYmEoMTUsIDIzLCA0MiwgMC4yOCk7XHJcbiAgdHJhbnNmb3JtOiB0cmFuc2xhdGVYKDEwMCUpO1xyXG4gIHRyYW5zaXRpb246IHRyYW5zZm9ybSAwLjI2cyAkZWFzZTtcclxuICBkaXNwbGF5OiBmbGV4O1xyXG4gIGZsZXgtZGlyZWN0aW9uOiBjb2x1bW47XHJcbiAgb3ZlcmZsb3c6IGhpZGRlbjtcclxufVxyXG5cclxuLnVzZXItc2lkZS1wYW5lbC5vcGVuIHsgdHJhbnNmb3JtOiB0cmFuc2xhdGVYKDApOyB9XHJcblxyXG4udXNlci1wYW5lbC1oZWFkZXIge1xyXG4gIGRpc3BsYXk6IGZsZXg7XHJcbiAgYWxpZ24taXRlbXM6IGNlbnRlcjtcclxuICBqdXN0aWZ5LWNvbnRlbnQ6IHNwYWNlLWJldHdlZW47XHJcbiAgcGFkZGluZzogMS4yNXJlbSAxLjVyZW07XHJcbiAgYm9yZGVyLWJvdHRvbTogMXB4IHNvbGlkIHZhcigtLXRoZW1lLTEtYm9yZGVyLCByZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMDgpKTtcclxuICBmbGV4LXNocmluazogMDtcclxufVxyXG5cclxuLnVzZXItcGFuZWwtaWRlbnRpdHkge1xyXG4gIGRpc3BsYXk6IGZsZXg7XHJcbiAgYWxpZ24taXRlbXM6IGNlbnRlcjtcclxuICBnYXA6IDAuODc1cmVtO1xyXG4gIG1pbi13aWR0aDogMDtcclxufVxyXG5cclxuLnByb2ZpbGUtYXZhdGFyIHtcclxuICB3aWR0aDogMi43NXJlbTtcclxuICBoZWlnaHQ6IDIuNzVyZW07XHJcbiAgbWluLXdpZHRoOiAyLjc1cmVtO1xyXG4gIGJvcmRlci1yYWRpdXM6IDUwJTtcclxuICBiYWNrZ3JvdW5kOiBsaW5lYXItZ3JhZGllbnQoMTM1ZGVnLCB2YXIoLS1idXR0b24tMSkgMCUsIHZhcigtLWJ1dHRvbi0xLWhvdmVyKSAxMDAlKTtcclxuICBjb2xvcjogdmFyKC0tYnV0dG9uLXRleHQtMSwgI2ZmZmZmZik7XHJcbiAgZm9udC13ZWlnaHQ6IDcwMDtcclxuICBmb250LXNpemU6IDFyZW07XHJcbiAgZGlzcGxheTogZmxleDtcclxuICBhbGlnbi1pdGVtczogY2VudGVyO1xyXG4gIGp1c3RpZnktY29udGVudDogY2VudGVyO1xyXG4gIGJveC1zaGFkb3c6IDAgMnB4IDEwcHggcmdiYSgzMSwgMTIzLCAyNTUsIDAuMzUpO1xyXG59XHJcblxyXG4udXNlci1wYW5lbC10aXRsZS1ibG9jayB7XHJcbiAgZGlzcGxheTogZmxleDtcclxuICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xyXG4gIGdhcDogMC4ycmVtO1xyXG4gIG1pbi13aWR0aDogMDtcclxufVxyXG5cclxuLnVzZXItcGFuZWwtZXllYnJvdyB7XHJcbiAgY29sb3I6IHZhcigtLXRoZW1lLTEtdGV4dC0yKTtcclxuICBvcGFjaXR5OiAwLjc1O1xyXG4gIGZvbnQtc2l6ZTogMC42ODc1cmVtO1xyXG4gIGZvbnQtd2VpZ2h0OiA2MDA7XHJcbiAgbGV0dGVyLXNwYWNpbmc6IDAuMDhlbTtcclxuICB0ZXh0LXRyYW5zZm9ybTogdXBwZXJjYXNlO1xyXG4gIGxpbmUtaGVpZ2h0OiAxLjI7XHJcbn1cclxuXHJcbi51c2VyLXBhbmVsLW5hbWUge1xyXG4gIG1hcmdpbjogMDtcclxuICBjb2xvcjogdmFyKC0tdGhlbWUtMS10ZXh0LTEpO1xyXG4gIGZvbnQtc2l6ZTogMS4wNjI1cmVtO1xyXG4gIGZvbnQtd2VpZ2h0OiA3MDA7XHJcbiAgbGluZS1oZWlnaHQ6IDEuMztcclxuICB3aGl0ZS1zcGFjZTogbm93cmFwO1xyXG4gIG92ZXJmbG93OiBoaWRkZW47XHJcbiAgdGV4dC1vdmVyZmxvdzogZWxsaXBzaXM7XHJcbn1cclxuXHJcbi51c2VyLXBhbmVsLWNsb3NlLWJ0biB7XHJcbiAgZGlzcGxheTogZmxleDtcclxuICBhbGlnbi1pdGVtczogY2VudGVyO1xyXG4gIGp1c3RpZnktY29udGVudDogY2VudGVyO1xyXG4gIHdpZHRoOiAycmVtO1xyXG4gIGhlaWdodDogMnJlbTtcclxuICBiYWNrZ3JvdW5kOiB0cmFuc3BhcmVudDtcclxuICBib3JkZXI6IG5vbmU7XHJcbiAgYm9yZGVyLXJhZGl1czogMC41cmVtO1xyXG4gIGNvbG9yOiB2YXIoLS10aGVtZS0xLXRleHQtMik7XHJcbiAgY3Vyc29yOiBwb2ludGVyO1xyXG4gIHRyYW5zaXRpb246IGFsbCAwLjJzICRlYXNlO1xyXG4gIGZsZXgtc2hyaW5rOiAwO1xyXG5cclxuICBtYXQtaWNvbiB7XHJcbiAgICBmb250LXNpemU6IDEuMjVyZW07XHJcbiAgICB3aWR0aDogMS4yNXJlbTtcclxuICAgIGhlaWdodDogMS4yNXJlbTtcclxuICB9XHJcblxyXG4gICY6aG92ZXIge1xyXG4gICAgYmFja2dyb3VuZDogdmFyKC0tdGhlbWUtMS1oYW5vdmVyLWJnLCByZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMDgpKTtcclxuICAgIGNvbG9yOiB2YXIoLS10aGVtZS0xLXRleHQtMSk7XHJcbiAgICB0cmFuc2Zvcm06IHNjYWxlKDEuMDYpO1xyXG4gIH1cclxufVxyXG5cclxuLnVzZXItcGFuZWwtYm9keSB7XHJcbiAgZmxleDogMSAxIGF1dG87XHJcbiAgbWluLWhlaWdodDogMDtcclxuICBvdmVyZmxvdy15OiBhdXRvO1xyXG4gIG92ZXJmbG93LXg6IGhpZGRlbjtcclxuICBwYWRkaW5nOiAxLjI1cmVtIDEuNXJlbSAxLjVyZW07XHJcbiAgZGlzcGxheTogZmxleDtcclxuICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xyXG4gIGdhcDogMC44NzVyZW07XHJcbiAgLXdlYmtpdC1vdmVyZmxvdy1zY3JvbGxpbmc6IHRvdWNoO1xyXG4gIG92ZXJzY3JvbGwtYmVoYXZpb3I6IGNvbnRhaW47XHJcblxyXG4gICY6Oi13ZWJraXQtc2Nyb2xsYmFyIHtcclxuICAgIHdpZHRoOiA1cHg7XHJcbiAgfVxyXG4gICY6Oi13ZWJraXQtc2Nyb2xsYmFyLXRyYWNrIHtcclxuICAgIGJhY2tncm91bmQ6IHRyYW5zcGFyZW50O1xyXG4gIH1cclxuICAmOjotd2Via2l0LXNjcm9sbGJhci10aHVtYiB7XHJcbiAgICBiYWNrZ3JvdW5kOiByZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMTUpO1xyXG4gICAgYm9yZGVyLXJhZGl1czogNHB4O1xyXG4gICAgJjpob3ZlciB7XHJcbiAgICAgIGJhY2tncm91bmQ6IHJnYmEoMjU1LCAyNTUsIDI1NSwgMC4yOCk7XHJcbiAgICB9XHJcbiAgfVxyXG59XHJcblxyXG4ucHJvZmlsZS1zZWN0aW9uLWhlYWRlciB7XHJcbiAgZGlzcGxheTogZmxleDtcclxuICBhbGlnbi1pdGVtczogY2VudGVyO1xyXG4gIGdhcDogMC42MjVyZW07XHJcbiAgcGFkZGluZy1ib3R0b206IDAuNjI1cmVtO1xyXG4gIGJvcmRlci1ib3R0b206IDFweCBzb2xpZCB2YXIoLS10aGVtZS0xLWJvcmRlciwgcmdiYSgyNTUsIDI1NSwgMjU1LCAwLjA4KSk7XHJcbiAgY29sb3I6IHZhcigtLXRoZW1lLTEtdGV4dC0xKTtcclxuXHJcbiAgLnByb2ZpbGUtc2VjdGlvbi1pY29uIHtcclxuICAgIGZvbnQtc2l6ZTogMS4yNXJlbTtcclxuICAgIHdpZHRoOiAxLjI1cmVtO1xyXG4gICAgaGVpZ2h0OiAxLjI1cmVtO1xyXG4gICAgY29sb3I6IHZhcigtLXRoZW1lLTEtdGV4dC0xKTtcclxuICB9XHJcblxyXG4gIC5wcm9maWxlLXNlY3Rpb24tdGl0bGUge1xyXG4gICAgZm9udC1zaXplOiAwLjkzNzVyZW07XHJcbiAgICBmb250LXdlaWdodDogNjAwO1xyXG4gICAgbGV0dGVyLXNwYWNpbmc6IDAuMDFlbTtcclxuICAgIGNvbG9yOiB2YXIoLS10aGVtZS0xLXRleHQtMSk7XHJcbiAgfVxyXG59XHJcblxyXG4ucHJvZmlsZS1pbmZvLWxpc3Qge1xyXG4gIGRpc3BsYXk6IGZsZXg7XHJcbiAgZmxleC1kaXJlY3Rpb246IGNvbHVtbjtcclxuICBwYWRkaW5nLWJvdHRvbTogMS41cmVtO1xyXG59XHJcblxyXG4ucHJvZmlsZS1pbmZvLXJvdyB7XHJcbiAgZGlzcGxheTogZmxleDtcclxuICBhbGlnbi1pdGVtczogZmxleC1zdGFydDtcclxuICBnYXA6IDAuODc1cmVtO1xyXG4gIHBhZGRpbmc6IDAuNzVyZW0gMDtcclxuICBib3JkZXItYm90dG9tOiAxcHggc29saWQgdmFyKC0tdGhlbWUtMS1ib3JkZXIsIHJnYmEoMjU1LCAyNTUsIDI1NSwgMC4wNikpO1xyXG5cclxuICAmOmxhc3QtY2hpbGQge1xyXG4gICAgYm9yZGVyLWJvdHRvbTogbm9uZTtcclxuICB9XHJcblxyXG4gIC5wcm9maWxlLXJvdy1pY29uLXdyYXAge1xyXG4gICAgZGlzcGxheTogZmxleDtcclxuICAgIGFsaWduLWl0ZW1zOiBjZW50ZXI7XHJcbiAgICBqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcclxuICAgIHdpZHRoOiAxLjc1cmVtO1xyXG4gICAgaGVpZ2h0OiAxLjc1cmVtO1xyXG4gICAgbWFyZ2luLXRvcDogMC4xMjVyZW07XHJcbiAgICBmbGV4LXNocmluazogMDtcclxuXHJcbiAgICBtYXQtaWNvbiB7XHJcbiAgICAgIGZvbnQtc2l6ZTogMS4ycmVtO1xyXG4gICAgICB3aWR0aDogMS4ycmVtO1xyXG4gICAgICBoZWlnaHQ6IDEuMnJlbTtcclxuICAgICAgY29sb3I6IHZhcigtLXRoZW1lLTEtdGV4dC0yKTtcclxuICAgIH1cclxuICB9XHJcblxyXG4gIC5wcm9maWxlLXJvdy1jb250ZW50IHtcclxuICAgIGRpc3BsYXk6IGZsZXg7XHJcbiAgICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xyXG4gICAgZ2FwOiAwLjJyZW07XHJcbiAgICBtaW4td2lkdGg6IDA7XHJcbiAgICBmbGV4OiAxO1xyXG5cclxuICAgIC5wcm9maWxlLXJvdy1sYWJlbCB7XHJcbiAgICAgIGZvbnQtc2l6ZTogMC43NXJlbTtcclxuICAgICAgY29sb3I6IHZhcigtLXRoZW1lLTEtdGV4dC0yKTtcclxuICAgICAgZm9udC13ZWlnaHQ6IDUwMDtcclxuICAgICAgbGluZS1oZWlnaHQ6IDEuMjtcclxuICAgIH1cclxuXHJcbiAgICAucHJvZmlsZS1yb3ctdmFsdWUge1xyXG4gICAgICBmb250LXNpemU6IDAuODc1cmVtO1xyXG4gICAgICBjb2xvcjogdmFyKC0tdGhlbWUtMS10ZXh0LTEpO1xyXG4gICAgICBmb250LXdlaWdodDogNTAwO1xyXG4gICAgICBsaW5lLWhlaWdodDogMS4zNTtcclxuICAgICAgd29yZC1icmVhazogYnJlYWstd29yZDtcclxuICAgIH1cclxuICB9XHJcbn1cclxuXHJcbi51c2VyLXBhbmVsLWZvb3RlciB7XHJcbiAgZGlzcGxheTogZmxleDtcclxuICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xyXG4gIGdhcDogMC4zNzVyZW07XHJcbiAgcGFkZGluZzogMC44NzVyZW0gMS4yNXJlbTtcclxuICBwYWRkaW5nLWJvdHRvbTogY2FsYygwLjg3NXJlbSArIGVudihzYWZlLWFyZWEtaW5zZXQtYm90dG9tLCAwcHgpKTtcclxuICBib3JkZXItdG9wOiAxcHggc29saWQgdmFyKC0tdGhlbWUtMS1ib3JkZXIsIHJnYmEoMjU1LCAyNTUsIDI1NSwgMC4wOCkpO1xyXG4gIGJhY2tncm91bmQ6IHJnYmEoMCwgMCwgMCwgMC4xMik7XHJcbiAgbWFyZ2luLXRvcDogYXV0bztcclxuICBmbGV4LXNocmluazogMDtcclxuICBwb3NpdGlvbjogcmVsYXRpdmU7XHJcbiAgei1pbmRleDogMjtcclxufVxyXG5cclxuLnVzZXItcGFuZWwtYWN0aW9uLWJ0biB7XHJcbiAgZGlzcGxheTogZmxleDtcclxuICBhbGlnbi1pdGVtczogY2VudGVyO1xyXG4gIGdhcDogMC43NXJlbTtcclxuICB3aWR0aDogMTAwJTtcclxuICBwYWRkaW5nOiAwLjc1cmVtIDAuODc1cmVtO1xyXG4gIGJvcmRlcjogbm9uZTtcclxuICBib3JkZXItcmFkaXVzOiAwLjYyNXJlbTtcclxuICBiYWNrZ3JvdW5kOiB0cmFuc3BhcmVudDtcclxuICBjb2xvcjogdmFyKC0tdGhlbWUtMS10ZXh0LTEpO1xyXG4gIGZvbnQtc2l6ZTogMC44NzVyZW07XHJcbiAgZm9udC13ZWlnaHQ6IDUwMDtcclxuICBjdXJzb3I6IHBvaW50ZXI7XHJcbiAgdHJhbnNpdGlvbjogYWxsIDAuMnMgJGVhc2U7XHJcbiAgdGV4dC1hbGlnbjogbGVmdDtcclxuXHJcbiAgbWF0LWljb24ge1xyXG4gICAgZm9udC1zaXplOiAxLjI1cmVtO1xyXG4gICAgd2lkdGg6IDEuMjVyZW07XHJcbiAgICBoZWlnaHQ6IDEuMjVyZW07XHJcbiAgICBjb2xvcjogdmFyKC0tdGhlbWUtMS10ZXh0LTIpO1xyXG4gICAgdHJhbnNpdGlvbjogdHJhbnNmb3JtIDAuMnMgJGVhc2UsIGNvbG9yIDAuMnMgJGVhc2U7XHJcbiAgfVxyXG5cclxuICAmOmhvdmVyIHtcclxuICAgIGJhY2tncm91bmQ6IHZhcigtLXRoZW1lLTEtaGFub3Zlci1iZywgcmdiYSgyNTUsIDI1NSwgMjU1LCAwLjA4KSk7XHJcbiAgICBjb2xvcjogdmFyKC0tdGhlbWUtMS10ZXh0LTEpO1xyXG5cclxuICAgIG1hdC1pY29uIHtcclxuICAgICAgY29sb3I6IHZhcigtLXRoZW1lLTEtdGV4dC0xKTtcclxuICAgICAgdHJhbnNmb3JtOiBzY2FsZSgxLjA2KTtcclxuICAgIH1cclxuICB9XHJcblxyXG4gICY6YWN0aXZlIHtcclxuICAgIHRyYW5zZm9ybTogc2NhbGUoMC45OSk7XHJcbiAgfVxyXG59XHJcblxyXG4uaW5zdGl0dXRlLWlubGluZSB7XHJcbiAgZGlzcGxheTogZmxleDtcclxuICBhbGlnbi1pdGVtczogY2VudGVyO1xyXG4gIHBhZGRpbmc6IDAuMzc1cmVtIDAuNzVyZW07XHJcbiAgbWFyZ2luLXJpZ2h0OiAwLjEyNXJlbTtcclxuICBib3JkZXItcmFkaXVzOiAwLjYyNXJlbTtcclxuICBiYWNrZ3JvdW5kOiByZ2JhKDk5LCAxMDIsIDI0MSwgMC4wNik7XHJcbiAgYm9yZGVyOiAxcHggc29saWQgcmdiYSg5OSwgMTAyLCAyNDEsIDAuMTIpO1xyXG59XHJcblxyXG4uaW5zdGl0dXRlLWlubGluZS1uYW1lIHtcclxuICBmb250LXNpemU6IDAuOTM3NXJlbTtcclxuICBmb250LXdlaWdodDogNzAwO1xyXG4gIGNvbG9yOiB2YXIoLS10aGVtZS0zLXRleHQtMSk7XHJcbiAgd2hpdGUtc3BhY2U6IG5vd3JhcDtcclxuICBvdmVyZmxvdzogaGlkZGVuO1xyXG4gIHRleHQtb3ZlcmZsb3c6IGVsbGlwc2lzO1xyXG4gIG1heC13aWR0aDogMTVyZW07XHJcbn1cclxuXHJcbi5wcm9maWxlLWxvZ28taW5saW5lIHtcclxuICB3aWR0aDogMi4yNXJlbTtcclxuICBoZWlnaHQ6IDIuMjVyZW07XHJcbiAgYm9yZGVyLXJhZGl1czogNTAlO1xyXG4gIGJhY2tncm91bmQ6IGxpbmVhci1ncmFkaWVudCgxMzVkZWcsIHZhcigtLWJ1dHRvbi0xKSAwJSwgdmFyKC0tYnV0dG9uLTEtaG92ZXIpIDEwMCUpO1xyXG4gIGNvbG9yOiAjZmZmZmZmO1xyXG4gIGZvbnQtd2VpZ2h0OiA3MDA7XHJcbiAgZm9udC1zaXplOiAwLjg3NXJlbTtcclxuICBkaXNwbGF5OiBmbGV4O1xyXG4gIGFsaWduLWl0ZW1zOiBjZW50ZXI7XHJcbiAganVzdGlmeS1jb250ZW50OiBjZW50ZXI7XHJcbiAgYm94LXNoYWRvdzogMCAycHggOHB4IHJnYmEoOTksIDEwMiwgMjQxLCAwLjMpO1xyXG59XHJcblxyXG4vLyBMT0dPVVQgTU9EQUxcclxuLmxvZ291dC1tb2RhbC13cmFwIHtcclxuICBkaXNwbGF5OiBmbGV4O1xyXG4gIGFsaWduLWl0ZW1zOiBjZW50ZXI7XHJcbiAganVzdGlmeS1jb250ZW50OiBjZW50ZXI7XHJcbiAgcGFkZGluZzogMS41cmVtO1xyXG59XHJcblxyXG4ubG9nb3V0LWNhcmQge1xyXG4gIHdpZHRoOiAzNjBweDtcclxuICBtYXgtd2lkdGg6IDkydnc7XHJcbiAgYmFja2dyb3VuZDogbGluZWFyLWdyYWRpZW50KDE4MGRlZywgdmFyKC0tYmctMSkgMCUsIHZhcigtLWJnLTIpIDEwMCUpO1xyXG4gIGJvcmRlci1yYWRpdXM6IDEuNXJlbTtcclxuICBib3gtc2hhZG93OiAwIDMycHggNjRweCAtMTZweCByZ2JhKDE1LCAyMywgNDIsIDAuMTgpLCAwIDAgMCAxcHggdmFyKC0tdGhlbWUtMy1ib3JkZXIpO1xyXG4gIHBhZGRpbmc6IDJyZW0gMS43NXJlbSAxLjc1cmVtO1xyXG4gIGRpc3BsYXk6IGZsZXg7XHJcbiAgZmxleC1kaXJlY3Rpb246IGNvbHVtbjtcclxuICBhbGlnbi1pdGVtczogY2VudGVyO1xyXG4gIHRleHQtYWxpZ246IGNlbnRlcjtcclxuICBnYXA6IDAuNXJlbTtcclxuICBhbmltYXRpb246IG1vZGFsUG9wSW4gMC40cyAkZWFzZS1zcHJpbmc7XHJcbn1cclxuXHJcbkBrZXlmcmFtZXMgbW9kYWxQb3BJbiB7XHJcbiAgMCUgeyBvcGFjaXR5OiAwOyB0cmFuc2Zvcm06IHNjYWxlKDAuOSkgdHJhbnNsYXRlWSgxMHB4KTsgfVxyXG4gIDEwMCUgeyBvcGFjaXR5OiAxOyB0cmFuc2Zvcm06IHNjYWxlKDEpIHRyYW5zbGF0ZVkoMCk7IH1cclxufVxyXG5cclxuLmxvZ291dC1oZWFkZXIge1xyXG4gIGRpc3BsYXk6IGZsZXg7XHJcbiAgZmxleC1kaXJlY3Rpb246IGNvbHVtbjtcclxuICBhbGlnbi1pdGVtczogY2VudGVyO1xyXG4gIGdhcDogMXJlbTtcclxufVxyXG5cclxuLmxvZ291dC1ncmFwaGljLXdyYXAge1xyXG4gIGRpc3BsYXk6IGZsZXg7XHJcbiAgYWxpZ24taXRlbXM6IGNlbnRlcjtcclxuICBqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcclxuICB3aWR0aDogNC41cmVtO1xyXG4gIGhlaWdodDogNC41cmVtO1xyXG4gIGJvcmRlci1yYWRpdXM6IDUwJTtcclxuICBiYWNrZ3JvdW5kOiByZ2JhKDk5LCAxMDIsIDI0MSwgMC4wOCk7XHJcbiAgcG9zaXRpb246IHJlbGF0aXZlO1xyXG4gIGFuaW1hdGlvbjogcHVsc2VSaW5nIDJzIGVhc2Utb3V0IGluZmluaXRlO1xyXG59XHJcblxyXG5Aa2V5ZnJhbWVzIHB1bHNlUmluZyB7XHJcbiAgMCUgeyBib3gtc2hhZG93OiAwIDAgMCAwIHJnYmEoOTksIDEwMiwgMjQxLCAwLjIpOyB9XHJcbiAgNzAlIHsgYm94LXNoYWRvdzogMCAwIDAgMTJweCByZ2JhKDk5LCAxMDIsIDI0MSwgMCk7IH1cclxuICAxMDAlIHsgYm94LXNoYWRvdzogMCAwIDAgMCByZ2JhKDk5LCAxMDIsIDI0MSwgMCk7IH1cclxufVxyXG5cclxuLmxvZ291dC1ncmFwaGljIHtcclxuICBiYWNrZ3JvdW5kOiB0cmFuc3BhcmVudDtcclxuICBjb2xvcjogdmFyKC0tYnV0dG9uLTEpO1xyXG4gIGZvbnQtc2l6ZTogMnJlbTtcclxuICB3aWR0aDogMnJlbTtcclxuICBoZWlnaHQ6IDJyZW07XHJcbiAgZGlzcGxheTogZmxleDtcclxuICBhbGlnbi1pdGVtczogY2VudGVyO1xyXG4gIGp1c3RpZnktY29udGVudDogY2VudGVyO1xyXG59XHJcblxyXG4ubG9nb3V0LXRpdGxlcyB7XHJcbiAgZGlzcGxheTogZmxleDtcclxuICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xyXG4gIGFsaWduLWl0ZW1zOiBjZW50ZXI7XHJcbiAgZ2FwOiAwLjM3NXJlbTtcclxufVxyXG5cclxuLmxvZ291dC10aXRsZXMgLmxvZ291dC1oZWFkaW5nIHtcclxuICBtYXJnaW46IDA7XHJcbiAgZm9udC1zaXplOiAxLjM3NXJlbTtcclxuICBmb250LXdlaWdodDogNzAwO1xyXG4gIGNvbG9yOiB2YXIoLS10aGVtZS0zLXRleHQtMSk7XHJcbiAgbGluZS1oZWlnaHQ6IDEuMztcclxuICBsZXR0ZXItc3BhY2luZzogLTAuMDJlbTtcclxufVxyXG5cclxuLmxvZ291dC10aXRsZXMgLmxvZ291dC1zdWIge1xyXG4gIG1hcmdpbjogMDtcclxuICBmb250LXNpemU6IDAuODEyNXJlbTtcclxuICBjb2xvcjogdmFyKC0tdGhlbWUtMy10ZXh0LTMpO1xyXG4gIGxpbmUtaGVpZ2h0OiAxLjQ7XHJcbiAgZm9udC13ZWlnaHQ6IDUwMDtcclxuICBtYXgtd2lkdGg6IDI4MHB4O1xyXG59XHJcblxyXG4ubG9nb3V0LWJvZHkge1xyXG4gIHBhZGRpbmc6IDAuNzVyZW0gMCAxcmVtO1xyXG59XHJcblxyXG4ubG9nb3V0LWRlc2Mge1xyXG4gIG1hcmdpbjogMDtcclxuICBjb2xvcjogdmFyKC0tdGhlbWUtMy10ZXh0LTIpO1xyXG4gIGZvbnQtc2l6ZTogMC44NzVyZW07XHJcbiAgbGluZS1oZWlnaHQ6IDEuNjtcclxuICBmb250LXdlaWdodDogNDUwO1xyXG4gIG1heC13aWR0aDogMzAwcHg7XHJcbn1cclxuXHJcbi5tb2RhbC1hY3Rpb25zIHtcclxuICBkaXNwbGF5OiBmbGV4O1xyXG4gIGZsZXgtZGlyZWN0aW9uOiBjb2x1bW47XHJcbiAgZ2FwOiAwLjYyNXJlbTtcclxuICB3aWR0aDogMTAwJTtcclxuICBwYWRkaW5nLXRvcDogMC41cmVtO1xyXG59XHJcblxyXG4uYnRuLWNhbmNlbCB7XHJcbiAgd2lkdGg6IDEwMCU7XHJcbiAgaGVpZ2h0OiAyLjc1cmVtO1xyXG4gIGZvbnQtd2VpZ2h0OiA2MDA7XHJcbiAgZm9udC1zaXplOiAwLjg3NXJlbTtcclxuICB0cmFuc2l0aW9uOiBhbGwgMC4yNXMgJGVhc2U7XHJcbiAgYm9yZGVyLXJhZGl1czogMC43NXJlbSAhaW1wb3J0YW50O1xyXG4gIGJvcmRlcjogMXB4IHNvbGlkIHZhcigtLXRoZW1lLTMtYm9yZGVyKSAhaW1wb3J0YW50O1xyXG4gIGNvbG9yOiB2YXIoLS10aGVtZS0zLXRleHQtMikgIWltcG9ydGFudDtcclxuICBiYWNrZ3JvdW5kOiB2YXIoLS1iZy0yKSAhaW1wb3J0YW50O1xyXG4gIGN1cnNvcjogcG9pbnRlcjtcclxuICAmOmhvdmVyIHsgdHJhbnNmb3JtOiB0cmFuc2xhdGVZKC0xcHgpOyB9XHJcbiAgJjphY3RpdmUgeyB0cmFuc2Zvcm06IHRyYW5zbGF0ZVkoMCk7IH1cclxufVxyXG5cclxuLmJ0bi1sb2dvdXQge1xyXG4gIHdpZHRoOiAxMDAlO1xyXG4gIGhlaWdodDogMi43NXJlbTtcclxuICBmb250LXdlaWdodDogNjAwO1xyXG4gIGZvbnQtc2l6ZTogMC44NzVyZW07XHJcbiAgdHJhbnNpdGlvbjogYWxsIDAuMjVzICRlYXNlO1xyXG4gIGJvcmRlci1yYWRpdXM6IDAuNzVyZW0gIWltcG9ydGFudDtcclxuICBiYWNrZ3JvdW5kOiBsaW5lYXItZ3JhZGllbnQoMTM1ZGVnLCB2YXIoLS1idXR0b24tMSkgMCUsIHZhcigtLWJ1dHRvbi0xLWhvdmVyKSAxMDAlKSAhaW1wb3J0YW50O1xyXG4gIGNvbG9yOiB2YXIoLS1idXR0b24tdGV4dC0xKSAhaW1wb3J0YW50O1xyXG4gIGJvcmRlcjogbm9uZSAhaW1wb3J0YW50O1xyXG4gIGJveC1zaGFkb3c6IDAgNHB4IDEycHggcmdiYSg5OSwgMTAyLCAyNDEsIDAuMjUpO1xyXG4gIGN1cnNvcjogcG9pbnRlcjtcclxuICAmOmhvdmVyIHsgdHJhbnNmb3JtOiB0cmFuc2xhdGVZKC0ycHgpOyBib3gtc2hhZG93OiAwIDhweCAyNHB4IHJnYmEoOTksIDEwMiwgMjQxLCAwLjM1KTsgZmlsdGVyOiBicmlnaHRuZXNzKDEuMDUpOyB9XHJcbiAgJjphY3RpdmUgeyB0cmFuc2Zvcm06IHRyYW5zbGF0ZVkoMCk7IGJveC1zaGFkb3c6IDAgMnB4IDhweCByZ2JhKDk5LCAxMDIsIDI0MSwgMC4yKTsgfVxyXG59XHJcblxyXG5Aa2V5ZnJhbWVzIGJhY2tkcm9wRmFkZUluIHtcclxuICBmcm9tIHsgb3BhY2l0eTogMDsgfVxyXG4gIHRvIHsgb3BhY2l0eTogMTsgfVxyXG59XHJcblxyXG5Aa2V5ZnJhbWVzIHB1bHNlLWJhZGdlIHtcclxuICAwJSwgMTAwJSB7IHRyYW5zZm9ybTogc2NhbGUoMSk7IH1cclxuICA1MCUgeyB0cmFuc2Zvcm06IHNjYWxlKDEuMTUpOyB9XHJcbn1cclxuXHJcbi8vIMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkMOiwpXCkFxyXG4vLyBSRVNQT05TSVZFIMOiwoDClCBUQUJMRVQgJiBNT0JJTEVcclxuLy8gw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQw6LClcKQXHJcbkBtZWRpYSAobWF4LXdpZHRoOiA5OTJweCkge1xyXG4gIC5tb2JpbGUtbWVudS1idG4ge1xyXG4gICAgZGlzcGxheTogaW5saW5lLWZsZXggIWltcG9ydGFudDtcclxuICB9XHJcblxyXG4gIC5uYXZiYXItbWFpbiB7XHJcbiAgICBwYWRkaW5nOiAwLjVyZW0gMC43NXJlbTtcclxuICAgIHBvc2l0aW9uOiByZWxhdGl2ZTtcclxuICB9XHJcblxyXG4gIC5uYXZiYXItaW5uZXIge1xyXG4gICAgcG9zaXRpb246IHJlbGF0aXZlO1xyXG4gICAgZ2FwOiAwLjc1cmVtO1xyXG4gICAgZGlzcGxheTogZmxleDtcclxuICAgIGFsaWduLWl0ZW1zOiBjZW50ZXI7XHJcbiAgICBqdXN0aWZ5LWNvbnRlbnQ6IHNwYWNlLWJldHdlZW47XHJcbiAgICB3aWR0aDogMTAwJTtcclxuICB9XHJcblxyXG4gIC5uYXZiYXItbGVmdCB7XHJcbiAgICBkaXNwbGF5OiBmbGV4O1xyXG4gICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcclxuICAgIGdhcDogMC41cmVtO1xyXG4gIH1cclxuXHJcbiAgLmFwcC10aXRsZSB7XHJcbiAgICBkaXNwbGF5OiBmbGV4O1xyXG4gICAgZmxleC1kaXJlY3Rpb246IGNvbHVtbjtcclxuICAgIGFsaWduLWl0ZW1zOiBjZW50ZXI7XHJcbiAgICBqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcclxuICAgIHBvc2l0aW9uOiBhYnNvbHV0ZTtcclxuICAgIGxlZnQ6IDUwJTtcclxuICAgIHRvcDogNTAlO1xyXG4gICAgdHJhbnNmb3JtOiB0cmFuc2xhdGUoLTUwJSwgLTUwJSk7XHJcbiAgICBwYWRkaW5nOiAwO1xyXG4gICAgbWFyZ2luOiAwO1xyXG4gICAgYmFja2dyb3VuZDogdHJhbnNwYXJlbnQ7XHJcbiAgICBib3JkZXItcmFkaXVzOiAwO1xyXG4gICAgYm94LXNoYWRvdzogbm9uZTtcclxuICAgIG1heC13aWR0aDogY2FsYygxMDAlIC0gNi41cmVtKTtcclxuICAgIHRleHQtYWxpZ246IGNlbnRlcjtcclxuICAgIHBvaW50ZXItZXZlbnRzOiBub25lO1xyXG5cclxuICAgICY6aG92ZXIge1xyXG4gICAgICBiYWNrZ3JvdW5kOiB0cmFuc3BhcmVudDtcclxuICAgICAgYm94LXNoYWRvdzogbm9uZTtcclxuICAgICAgdHJhbnNmb3JtOiB0cmFuc2xhdGUoLTUwJSwgLTUwJSk7XHJcbiAgICB9XHJcblxyXG4gICAgLnRpdGxlIHtcclxuICAgICAgZm9udC13ZWlnaHQ6IDcwMDtcclxuICAgICAgZm9udC1zaXplOiAxLjA2MjVyZW07XHJcbiAgICAgIGxpbmUtaGVpZ2h0OiAxLjI7XHJcbiAgICAgIHRleHQtYWxpZ246IGNlbnRlcjtcclxuICAgICAgd2lkdGg6IDEwMCU7XHJcbiAgICAgIHdoaXRlLXNwYWNlOiBub3dyYXA7XHJcbiAgICAgIG92ZXJmbG93OiBoaWRkZW47XHJcbiAgICAgIHRleHQtb3ZlcmZsb3c6IGVsbGlwc2lzO1xyXG4gICAgICBkaXNwbGF5OiBibG9jaztcclxuICAgIH1cclxuXHJcbiAgICAuc3VidGl0bGUge1xyXG4gICAgICBkaXNwbGF5OiBub25lO1xyXG4gICAgfVxyXG4gIH1cclxuXHJcbiAgLmluc3RpdHV0ZS1pbmxpbmUge1xyXG4gICAgZGlzcGxheTogbm9uZSAhaW1wb3J0YW50O1xyXG4gIH1cclxuXHJcbiAgLm5hdmJhci1pY29uLWJ0biB7XHJcbiAgICB3aWR0aDogMi4zNzVyZW0gIWltcG9ydGFudDtcclxuICAgIGhlaWdodDogMi4zNzVyZW0gIWltcG9ydGFudDtcclxuICAgIG1pbi13aWR0aDogMi4zNzVyZW0gIWltcG9ydGFudDtcclxuICAgIGJhY2tncm91bmQ6ICNmOGZhZmM7XHJcbiAgICBib3JkZXI6IDFweCBzb2xpZCAjZTJlOGYwO1xyXG4gIH1cclxuXHJcbiAgLm5hdmJhci1yaWdodCB7XHJcbiAgICBnYXA6IDAuNjI1cmVtO1xyXG4gIH1cclxuXHJcbiAgLm5vdGlmaWNhdGlvbnMtZHJvcGRvd24ge1xyXG4gICAgcG9zaXRpb246IGZpeGVkO1xyXG4gICAgdG9wOiBjYWxjKHZhcigtLXRvcGJhci1oZWlnaHQsIDMuNXJlbSkgKyAwLjM3NXJlbSk7XHJcbiAgICByaWdodDogMC43NXJlbTtcclxuICAgIGxlZnQ6IGF1dG87XHJcbiAgICB3aWR0aDogbWluKDM4MHB4LCBjYWxjKDEwMHZ3IC0gMS41cmVtKSk7XHJcbiAgICBtYXgtaGVpZ2h0OiBjYWxjKDEwMGR2aCAtIHZhcigtLXRvcGJhci1oZWlnaHQsIDMuNXJlbSkgLSAxLjVyZW0pO1xyXG5cclxuICAgIC5ub3RpZi1ib2R5IHtcclxuICAgICAgZmxleDogMSAxIGF1dG87XHJcbiAgICAgIG1pbi1oZWlnaHQ6IDA7XHJcbiAgICAgIG1heC1oZWlnaHQ6IG5vbmU7XHJcbiAgICB9XHJcbiAgfVxyXG5cclxuICAubG9nb3V0LWljb24ge1xyXG4gICAgZm9udC1zaXplOiAxcmVtO1xyXG4gICAgd2lkdGg6IDFyZW07XHJcbiAgICBoZWlnaHQ6IDFyZW07XHJcbiAgfVxyXG5cclxuICAubG9nb3V0LWNhcmQge1xyXG4gICAgcGFkZGluZzogMS41cmVtIDEuMjVyZW0gMS4yNXJlbTtcclxuICAgIGdhcDogMXJlbTtcclxuICAgIHdpZHRoOiAxMDAlO1xyXG4gICAgbWF4LXdpZHRoOiAxMDAlO1xyXG4gICAgYm94LXNpemluZzogYm9yZGVyLWJveDtcclxuICB9XHJcblxyXG4gIC5sb2dvdXQtZ3JhcGhpYyB7XHJcbiAgICB3aWR0aDogMy41cmVtO1xyXG4gICAgaGVpZ2h0OiAzLjVyZW07XHJcbiAgICBwYWRkaW5nOiAwLjYyNXJlbTtcclxuICAgIGZvbnQtc2l6ZTogMS41cmVtO1xyXG4gIH1cclxuXHJcbiAgLm1vZGFsLWFjdGlvbnMge1xyXG4gICAgZ2FwOiAwLjYyNXJlbTtcclxuICAgIHdpZHRoOiAxMDAlO1xyXG4gIH1cclxuXHJcbiAgLmJ0bi1jYW5jZWwsXHJcbiAgLmJ0bi1sb2dvdXQge1xyXG4gICAgd2lkdGg6IDEwMCU7XHJcbiAgICBoZWlnaHQ6IDIuNzVyZW07XHJcbiAgICBtaW4taGVpZ2h0OiA0NHB4O1xyXG4gIH1cclxufVxyXG5cclxuQG1lZGlhIChtYXgtd2lkdGg6IDQ4MHB4KSB7XHJcbiAgLm5vdGlmaWNhdGlvbnMtZHJvcGRvd24ge1xyXG4gICAgbGVmdDogMC41cmVtO1xyXG4gICAgcmlnaHQ6IDAuNXJlbTtcclxuICAgIHdpZHRoOiBhdXRvO1xyXG4gICAgbWF4LXdpZHRoOiBub25lO1xyXG4gIH1cclxufVxyXG4iXSwic291cmNlUm9vdCI6IiJ9 */"]
    });
  }
}

/***/ }),

/***/ 8277:
/*!******************************************************************!*\
  !*** ./src/app/shared/components/side-nav/side-nav.component.ts ***!
  \******************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SideNavComponent: () => (/* binding */ SideNavComponent)
/* harmony export */ });
/* harmony import */ var _angular_common__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @angular/common */ 316);
/* harmony import */ var _angular_router__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @angular/router */ 5072);
/* harmony import */ var rxjs__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! rxjs */ 1567);
/* harmony import */ var _angular_material_icon__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @angular/material/icon */ 3840);
/* harmony import */ var _angular_material_button__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! @angular/material/button */ 4175);
/* harmony import */ var _angular_material_tooltip__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! @angular/material/tooltip */ 640);
/* harmony import */ var src_app_shared_directives_directives_module__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! src/app/shared/directives/directives.module */ 1445);
/* harmony import */ var _icons_icon_module__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../icons/icon.module */ 5594);
/* harmony import */ var _environments_version__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../../../environments/version */ 3653);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @angular/core */ 7580);
/* harmony import */ var _home_service_auth_service__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../../../home/service/auth.service */ 2241);
/* harmony import */ var _services_sidenav_service__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../../services/sidenav.service */ 546);
















function SideNavComponent_div_0_Template(rf, ctx) {
  if (rf & 1) {
    const _r3 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementStart"](0, "div", 2);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵlistener"]("click", function SideNavComponent_div_0_Template_div_click_0_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵrestoreView"](_r3);
      const ctx_r2 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵresetView"](ctx_r2.closeMobile());
    })("touchstart", function SideNavComponent_div_0_Template_div_touchstart_0_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵrestoreView"](_r3);
      const ctx_r4 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵresetView"](ctx_r4.closeMobile());
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementEnd"]();
  }
}
function SideNavComponent_aside_1_img_3_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelement"](0, "img", 15);
  }
}
function SideNavComponent_aside_1_img_4_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelement"](0, "img", 16);
  }
}
function SideNavComponent_aside_1_ng_container_12_a_1_span_3_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementStart"](0, "span", 23);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtext"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementEnd"]();
  }
  if (rf & 2) {
    const item_r9 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵnextContext"](2).$implicit;
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtextInterpolate"](item_r9.label);
  }
}
const _c0 = function () {
  return {
    exact: false
  };
};
const _c1 = function (a0) {
  return {
    active: a0
  };
};
function SideNavComponent_aside_1_ng_container_12_a_1_Template(rf, ctx) {
  if (rf & 1) {
    const _r16 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementStart"](0, "a", 19);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵlistener"]("click", function SideNavComponent_aside_1_ng_container_12_a_1_Template_a_click_0_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵrestoreView"](_r16);
      const item_r9 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵnextContext"]().$implicit;
      const ctx_r14 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵnextContext"](2);
      return _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵresetView"](ctx_r14.onMenuClick(item_r9));
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementStart"](1, "span", 20);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelement"](2, "mat-icon", 21);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtemplate"](3, SideNavComponent_aside_1_ng_container_12_a_1_span_3_Template, 2, 1, "span", 22);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementEnd"]();
  }
  if (rf & 2) {
    const item_r9 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵnextContext"]().$implicit;
    const ctx_r10 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵnextContext"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵproperty"]("routerLink", item_r9.path)("routerLinkActiveOptions", _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵpureFunction0"](9, _c0))("ngClass", _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵpureFunction1"](10, _c1, ctx_r10.selectedMenu === item_r9.label))("matTooltip", item_r9.label)("matTooltipDisabled", !ctx_r10.collapsed || ctx_r10.isMobileOpen);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵattribute"]("aria-current", ctx_r10.selectedMenu === item_r9.label ? "page" : null)("data-tooltip", item_r9.label);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵadvance"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵproperty"]("svgIcon", item_r9.icon || "menu");
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵproperty"]("ngIf", !ctx_r10.collapsed || ctx_r10.isMobileOpen);
  }
}
function SideNavComponent_aside_1_ng_container_12_div_2_span_4_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementStart"](0, "span", 30);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtext"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementEnd"]();
  }
  if (rf & 2) {
    const item_r9 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵnextContext"](2).$implicit;
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtextInterpolate"](item_r9.label);
  }
}
function SideNavComponent_aside_1_ng_container_12_div_2_mat_icon_5_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementStart"](0, "mat-icon", 31);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtext"](1, " expand_more ");
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementEnd"]();
  }
}
function SideNavComponent_aside_1_ng_container_12_div_2_a_7_span_1_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementStart"](0, "span", 36);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelement"](1, "mat-icon", 37);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementEnd"]();
  }
  if (rf & 2) {
    const child_r22 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵnextContext"]().$implicit;
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵproperty"]("svgIcon", child_r22.icon);
  }
}
function SideNavComponent_aside_1_ng_container_12_div_2_a_7_span_2_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelement"](0, "span", 38);
  }
}
function SideNavComponent_aside_1_ng_container_12_div_2_a_7_Template(rf, ctx) {
  if (rf & 1) {
    const _r27 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementStart"](0, "a", 32);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵlistener"]("click", function SideNavComponent_aside_1_ng_container_12_div_2_a_7_Template_a_click_0_listener() {
      const restoredCtx = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵrestoreView"](_r27);
      const child_r22 = restoredCtx.$implicit;
      const item_r9 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵnextContext"](2).$implicit;
      const ctx_r26 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵnextContext"](2);
      return _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵresetView"](ctx_r26.onSubmenuClick(child_r22, item_r9));
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtemplate"](1, SideNavComponent_aside_1_ng_container_12_div_2_a_7_span_1_Template, 2, 1, "span", 33);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtemplate"](2, SideNavComponent_aside_1_ng_container_12_div_2_a_7_span_2_Template, 1, 0, "span", 34);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementStart"](3, "span", 35);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtext"](4);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementEnd"]()();
  }
  if (rf & 2) {
    const child_r22 = ctx.$implicit;
    const ctx_r20 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵnextContext"](4);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵproperty"]("routerLink", child_r22.path)("routerLinkActiveOptions", _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵpureFunction0"](7, _c0))("ngClass", _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵpureFunction1"](8, _c1, ctx_r20.selectedMenu === child_r22.label));
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵattribute"]("aria-current", ctx_r20.selectedMenu === child_r22.label ? "page" : null);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵproperty"]("ngIf", child_r22.icon);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵproperty"]("ngIf", !child_r22.icon);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵadvance"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtextInterpolate"](child_r22.label);
  }
}
function SideNavComponent_aside_1_ng_container_12_div_2_Template(rf, ctx) {
  if (rf & 1) {
    const _r31 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementStart"](0, "div", 24)(1, "button", 25);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵlistener"]("click", function SideNavComponent_aside_1_ng_container_12_div_2_Template_button_click_1_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵrestoreView"](_r31);
      const item_r9 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵnextContext"]().$implicit;
      const ctx_r29 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵnextContext"](2);
      return _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵresetView"](ctx_r29.onGroupClick(item_r9));
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementStart"](2, "span", 20);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelement"](3, "mat-icon", 21);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtemplate"](4, SideNavComponent_aside_1_ng_container_12_div_2_span_4_Template, 2, 1, "span", 26);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtemplate"](5, SideNavComponent_aside_1_ng_container_12_div_2_mat_icon_5_Template, 2, 0, "mat-icon", 27);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementStart"](6, "div", 28);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtemplate"](7, SideNavComponent_aside_1_ng_container_12_div_2_a_7_Template, 5, 10, "a", 29);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementEnd"]()();
  }
  if (rf & 2) {
    const item_r9 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵnextContext"]().$implicit;
    const ctx_r11 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵnextContext"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵclassProp"]("is-expanded", ctx_r11.isGroupExpanded(item_r9.label))("has-active-child", ctx_r11.isGroupActive(item_r9));
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵclassProp"]("expanded", ctx_r11.isGroupExpanded(item_r9.label))("active-parent", ctx_r11.isGroupActive(item_r9));
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵproperty"]("matTooltip", item_r9.label)("matTooltipDisabled", !ctx_r11.collapsed || ctx_r11.isMobileOpen);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵattribute"]("aria-expanded", ctx_r11.isGroupExpanded(item_r9.label))("aria-label", item_r9.label)("data-tooltip", item_r9.label);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵadvance"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵproperty"]("svgIcon", item_r9.icon || "menu");
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵproperty"]("ngIf", !ctx_r11.collapsed || ctx_r11.isMobileOpen);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵproperty"]("ngIf", !ctx_r11.collapsed || ctx_r11.isMobileOpen);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵclassProp"]("expanded", ctx_r11.isGroupExpanded(item_r9.label) && (!ctx_r11.collapsed || ctx_r11.isMobileOpen));
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵattribute"]("aria-hidden", !ctx_r11.isGroupExpanded(item_r9.label));
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵproperty"]("ngForOf", item_r9.children);
  }
}
function SideNavComponent_aside_1_ng_container_12_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementContainerStart"](0);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtemplate"](1, SideNavComponent_aside_1_ng_container_12_a_1_Template, 4, 12, "a", 17);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtemplate"](2, SideNavComponent_aside_1_ng_container_12_div_2_Template, 8, 20, "div", 18);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementContainerEnd"]();
  }
  if (rf & 2) {
    const item_r9 = ctx.$implicit;
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵproperty"]("ngIf", !item_r9.isGroup);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵproperty"]("ngIf", item_r9.isGroup);
  }
}
function SideNavComponent_aside_1_footer_13_Template(rf, ctx) {
  if (rf & 1) {
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementStart"](0, "footer", 39)(1, "p", 40)(2, "span", 41);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtext"](3);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementStart"](4, "span", 42);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtext"](5, "\u00A9 2026 Profluent Labs");
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementEnd"]()()();
  }
  if (rf & 2) {
    const ctx_r8 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵnextContext"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵadvance"](3);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtextInterpolate1"]("v", ctx_r8.appVersion, "");
  }
}
function SideNavComponent_aside_1_Template(rf, ctx) {
  if (rf & 1) {
    const _r34 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵgetCurrentView"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementStart"](0, "aside", 3);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵlistener"]("touchstart", function SideNavComponent_aside_1_Template_aside_touchstart_0_listener($event) {
      _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵrestoreView"](_r34);
      const ctx_r33 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵresetView"](ctx_r33.onTouchStart($event));
    })("touchmove", function SideNavComponent_aside_1_Template_aside_touchmove_0_listener($event) {
      _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵrestoreView"](_r34);
      const ctx_r35 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵresetView"](ctx_r35.onTouchMove($event));
    })("touchend", function SideNavComponent_aside_1_Template_aside_touchend_0_listener($event) {
      _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵrestoreView"](_r34);
      const ctx_r36 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵresetView"](ctx_r36.onTouchEnd($event));
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementStart"](1, "div", 4)(2, "div", 5);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtemplate"](3, SideNavComponent_aside_1_img_3_Template, 1, 0, "img", 6);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtemplate"](4, SideNavComponent_aside_1_img_4_Template, 1, 0, "img", 7);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementStart"](5, "button", 8);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵlistener"]("click", function SideNavComponent_aside_1_Template_button_click_5_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵrestoreView"](_r34);
      const ctx_r37 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵresetView"](ctx_r37.toggleCollapse());
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementStart"](6, "mat-icon", 9);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtext"](7);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementEnd"]()();
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementStart"](8, "button", 10);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵlistener"]("click", function SideNavComponent_aside_1_Template_button_click_8_listener() {
      _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵrestoreView"](_r34);
      const ctx_r38 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵnextContext"]();
      return _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵresetView"](ctx_r38.closeMobile());
    });
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementStart"](9, "mat-icon", 11);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtext"](10, "close");
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementEnd"]()()();
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementStart"](11, "nav", 12);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtemplate"](12, SideNavComponent_aside_1_ng_container_12_Template, 3, 2, "ng-container", 13);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementEnd"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtemplate"](13, SideNavComponent_aside_1_footer_13_Template, 6, 1, "footer", 14);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵprojection"](14);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵelementEnd"]();
  }
  if (rf & 2) {
    const ctx_r1 = _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵnextContext"]();
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵstyleProp"]("transform", ctx_r1.drawerTransform);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵclassProp"]("collapsed", ctx_r1.collapsed)("mobile-open", ctx_r1.isMobileOpen);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵadvance"](3);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵproperty"]("ngIf", !ctx_r1.collapsed || ctx_r1.isMobileOpen);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵproperty"]("ngIf", ctx_r1.collapsed && !ctx_r1.isMobileOpen);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵproperty"]("matTooltip", ctx_r1.collapsed ? "Expand sidebar" : "Collapse sidebar")("matTooltipDisabled", !ctx_r1.collapsed || ctx_r1.isMobileOpen);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵattribute"]("aria-expanded", !ctx_r1.collapsed)("aria-label", ctx_r1.collapsed ? "Expand sidebar" : "Collapse sidebar");
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵadvance"](2);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtextInterpolate"](ctx_r1.collapsed ? "chevron_right" : "chevron_left");
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵadvance"](5);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵproperty"]("ngForOf", ctx_r1.navItems);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵadvance"](1);
    _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵproperty"]("ngIf", !ctx_r1.collapsed || ctx_r1.isMobileOpen);
  }
}
const _c2 = ["*"];
class SideNavComponent {
  get hostCollapsed() {
    return this.collapsed;
  }
  constructor(router, authService, sidenavService) {
    this.router = router;
    this.authService = authService;
    this.sidenavService = sidenavService;
    this.appVersion = _environments_version__WEBPACK_IMPORTED_MODULE_2__.APP_VERSION;
    this.isLogin = false;
    this.userRole = null;
    this.userName = sessionStorage.getItem('username') || '';
    this.userInstitute = sessionStorage.getItem('userInstitute') || '';
    this.navItems = [];
    this.menus = [];
    this.collapsed = false;
    this.isMobileOpen = false;
    this.selectedMenu = null;
    this.expandedGroup = null;
    /** Route-to-menu mapping for related routes */
    this.routeToMenuMap = {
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
      '/admin/ai-credits': 'AI Credits'
    };
    // ── Swipe-left gesture handler for mobile drawer ──
    this.touchStartX = 0;
    this.touchStartY = 0;
    this.currentTouchX = 0;
    this.touchDeltaX = 0;
    this.isSwiping = false;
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
    this.routerSubscription = this.router.events.pipe((0,rxjs__WEBPACK_IMPORTED_MODULE_6__.filter)(event => event instanceof _angular_router__WEBPACK_IMPORTED_MODULE_7__.NavigationEnd)).subscribe(event => {
      this.setupMenus();
      this.updateSelectedMenuFromUrl(event.urlAfterRedirects || this.router.url);
      this.sidenavService.closeMobile();
    });
  }
  ngOnInit() {
    // Set initial selected menu and expanded group based on current URL
    this.updateSelectedMenuFromUrl(this.router.url);
  }
  /** Updates selectedMenu and ensures the correct accordion group is expanded */
  updateSelectedMenuFromUrl(url) {
    if (!url || !this.navItems.length) return;
    const cleanPath = url.split('?')[0].split('#')[0];
    let queryMode = null;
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
  autoExpandGroupForMenu(menuLabel) {
    for (const item of this.navItems) {
      if (item.isGroup && item.children?.some(c => c.label === menuLabel)) {
        this.expandedGroup = item.label;
        return;
      }
    }
  }
  /** Accordion group toggle handler: collapses previous group when expanding a new one */
  toggleGroup(group) {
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
  isGroupExpanded(groupLabel) {
    return this.expandedGroup === groupLabel;
  }
  isGroupActive(group) {
    return !!group.children?.some(c => c.label === this.selectedMenu);
  }
  onGroupClick(group) {
    this.toggleGroup(group);
  }
  onMenuClick(menu) {
    try {
      this.selectedMenu = menu?.label || null;
    } catch (e) {
      this.selectedMenu = null;
    }
    this.closeMobile();
  }
  onSubmenuClick(child, parent) {
    try {
      this.selectedMenu = child?.label || null;
    } catch (e) {
      this.selectedMenu = null;
    }
    this.expandedGroup = parent.label;
    this.closeMobile();
  }
  closeMobile() {
    this.isSwiping = false;
    this.touchDeltaX = 0;
    this.sidenavService.closeMobile();
  }
  get drawerTransform() {
    if (this.isMobileOpen && this.isSwiping && this.touchDeltaX < 0) {
      return `translateX(${this.touchDeltaX}px)`;
    }
    return null;
  }
  onTouchStart(event) {
    if (!this.isMobileOpen) return;
    const touch = event.touches[0];
    this.touchStartX = touch.clientX;
    this.touchStartY = touch.clientY;
    this.currentTouchX = touch.clientX;
    this.touchDeltaX = 0;
    this.isSwiping = false;
  }
  onTouchMove(event) {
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
  onTouchEnd(event) {
    if (!this.isMobileOpen) return;
    if (this.isSwiping && this.touchDeltaX < -40) {
      this.closeMobile();
    } else {
      this.isSwiping = false;
      this.touchDeltaX = 0;
    }
  }
  permissionNameForMenu(label) {
    return label;
  }
  toggleCollapse() {
    this.sidenavService.toggleCollapse();
    this.updateParentSidenavClass();
  }
  updateParentSidenavClass() {
    try {
      const parent = document.querySelector('.app-sidenav');
      if (parent) {
        if (this.collapsed) parent.classList.add('sidenav-collapsed');else parent.classList.remove('sidenav-collapsed');
      }
    } catch (e) {/* no-op */}
  }
  // Method to update login status from sessionStorage
  updateLoginStatus() {
    const loginStatus = sessionStorage.getItem('isLogin');
    this.isLogin = loginStatus === 'true';
    const raw = sessionStorage.getItem('user');
    if (raw) {
      try {
        this.userRole = JSON.parse(raw).role;
      } catch (e) {
        this.userRole = sessionStorage.getItem('userRole');
      }
    } else {
      this.userRole = sessionStorage.getItem('userRole');
    }
    try {
      const parsed = raw ? JSON.parse(raw) : null;
      this.userInstitute = parsed?.institute_name || parsed?.institute || sessionStorage.getItem('userInstitute') || '';
    } catch (e) {
      this.userInstitute = sessionStorage.getItem('userInstitute') || '';
    }
    this.setupMenus();
  }
  setupMenus() {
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
      this.navItems.push({
        label: 'Super Admin Dashboard',
        path: '/super-admin-dashboard',
        icon: 'dashboard'
      });
      this.navItems.push({
        label: 'Institutes',
        path: '/view-institutes',
        icon: 'institute'
      });
    }
    if (isAdmin || isSuper) {
      this.navItems.push({
        label: 'Admin Dashboard',
        path: '/admin-dashboard',
        icon: 'admin'
      });
      this.navItems.push({
        label: 'Users',
        path: '/view-users',
        icon: 'users'
      });
      this.navItems.push({
        label: 'Question Banks',
        path: '/category',
        icon: 'category'
      });
      this.navItems.push({
        label: 'Questions',
        path: '/view-questions',
        icon: 'quiz'
      });
      // Online Test Group
      if (isSuper || allowOnline) {
        const onlineChildren = [{
          label: 'Create/Edit Test',
          path: '/exams',
          icon: 'exam'
        }, {
          label: 'Schedule Test',
          path: '/view-schedule-exam',
          icon: 'calendar'
        }, {
          label: 'Test Inbox',
          path: '/user/exam',
          icon: 'assignment'
        }];
        this.navItems.push({
          label: 'Online Test',
          icon: 'exam',
          isGroup: true,
          children: onlineChildren
        });
      }
      // Paper Test Group
      if (isSuper || allowPaper) {
        const paperChildren = [{
          label: 'Create/Edit Paper Test',
          path: '/question-papers',
          icon: 'exam'
        }, {
          label: 'Scheduled Paper Test',
          path: '/scheduled-paper-tests',
          icon: 'calendar'
        }, {
          label: 'Paper Evaluation',
          path: '/test-evaluation',
          icon: 'assignment'
        }, {
          label: 'Paper Test Results',
          path: '/user/paper-test-results',
          icon: 'report'
        }];
        this.navItems.push({
          label: 'Paper Test',
          icon: 'assignment',
          isGroup: true,
          children: paperChildren
        });
      }
      this.navItems.push({
        label: 'Test Reports',
        path: '/admin/exam-reports',
        icon: 'report'
      });
      this.navItems.push({
        label: 'AI Credits',
        path: '/admin/ai-credits',
        icon: 'brain'
      });
    } else if (isStudent) {
      const studentOnlineItems = [];
      if (allowOnline) {
        studentOnlineItems.push({
          label: 'Test Inbox',
          path: '/user/exam',
          icon: 'assignment'
        });
      }
      const studentPaperItems = [];
      if (allowPaper) {
        studentPaperItems.push({
          label: 'Paper Test Results',
          path: '/user/paper-test-results',
          icon: 'report'
        });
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
        this.menus.push({
          label: item.label,
          path: item.path,
          icon: item.icon
        });
      }
      if (item.children) {
        for (const child of item.children) {
          if (child.path) {
            this.menus.push({
              label: child.label,
              path: child.path,
              icon: child.icon
            });
          }
        }
      }
    }
    // Update selected menu and expanded group based on current URL
    this.updateSelectedMenuFromUrl(this.router.url);
  }
  ngOnDestroy() {
    if (this.routerSubscription) this.routerSubscription.unsubscribe();
    if (this.authSubscription) this.authSubscription.unsubscribe();
    if (this.userSubscription) this.userSubscription.unsubscribe();
    if (this.mobileSub) this.mobileSub.unsubscribe();
    if (this.collapseSub) this.collapseSub.unsubscribe();
  }
  static {
    this.ɵfac = function SideNavComponent_Factory(t) {
      return new (t || SideNavComponent)(_angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵdirectiveInject"](_angular_router__WEBPACK_IMPORTED_MODULE_7__.Router), _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵdirectiveInject"](_home_service_auth_service__WEBPACK_IMPORTED_MODULE_3__.AuthService), _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵdirectiveInject"](_services_sidenav_service__WEBPACK_IMPORTED_MODULE_4__.SidenavService));
    };
  }
  static {
    this.ɵcmp = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵdefineComponent"]({
      type: SideNavComponent,
      selectors: [["app-side-nav"]],
      hostVars: 2,
      hostBindings: function SideNavComponent_HostBindings(rf, ctx) {
        if (rf & 2) {
          _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵclassProp"]("collapsed", ctx.hostCollapsed);
        }
      },
      standalone: true,
      features: [_angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵStandaloneFeature"]],
      ngContentSelectors: _c2,
      decls: 2,
      vars: 2,
      consts: [["class", "mobile-nav-backdrop", "aria-hidden", "true", 3, "click", "touchstart", 4, "ngIf"], ["class", "app-side-nav", "role", "navigation", "aria-label", "Main navigation", 3, "collapsed", "mobile-open", "transform", "touchstart", "touchmove", "touchend", 4, "ngIf"], ["aria-hidden", "true", 1, "mobile-nav-backdrop", 3, "click", "touchstart"], ["role", "navigation", "aria-label", "Main navigation", 1, "app-side-nav", 3, "touchstart", "touchmove", "touchend"], [1, "side-top"], [1, "logo-wrap"], ["class", "institute-logo institute-logo-expanded", "src", "/assets/images/logo-main.png", "alt", "Institute logo", "loading", "lazy", 4, "ngIf"], ["class", "institute-logo institute-logo-collapsed", "src", "/assets/images/logo.png", "alt", "", "loading", "lazy", 4, "ngIf"], ["matTooltipPosition", "right", "matTooltipClass", "sidenav-stylish-tooltip", "matTooltipShowDelay", "100", 1, "collapse-toggle", "desktop-toggle", 3, "matTooltip", "matTooltipDisabled", "click"], [1, "collapse-icon"], ["type", "button", "aria-label", "Close menu", 1, "mobile-close-btn", 3, "click"], [1, "close-icon"], ["role", "menubar", "aria-label", "Main menu", 1, "menu"], [4, "ngFor", "ngForOf"], ["class", "side-bottom", 4, "ngIf"], ["src", "/assets/images/logo-main.png", "alt", "Institute logo", "loading", "lazy", 1, "institute-logo", "institute-logo-expanded"], ["src", "/assets/images/logo.png", "alt", "", "loading", "lazy", 1, "institute-logo", "institute-logo-collapsed"], ["class", "menu-item", "role", "menuitem", "routerLinkActive", "active", "matTooltipPosition", "right", "matTooltipClass", "sidenav-stylish-tooltip", "matTooltipShowDelay", "100", 3, "routerLink", "routerLinkActiveOptions", "ngClass", "matTooltip", "matTooltipDisabled", "click", 4, "ngIf"], ["class", "menu-group", 3, "is-expanded", "has-active-child", 4, "ngIf"], ["role", "menuitem", "routerLinkActive", "active", "matTooltipPosition", "right", "matTooltipClass", "sidenav-stylish-tooltip", "matTooltipShowDelay", "100", 1, "menu-item", 3, "routerLink", "routerLinkActiveOptions", "ngClass", "matTooltip", "matTooltipDisabled", "click"], [1, "menu-icon-wrap"], [1, "menu-icon", 3, "svgIcon"], ["class", "menu-label", 4, "ngIf"], [1, "menu-label"], [1, "menu-group"], ["type", "button", "matTooltipPosition", "right", "matTooltipClass", "sidenav-stylish-tooltip", "matTooltipShowDelay", "100", 1, "menu-item", "group-header", 3, "matTooltip", "matTooltipDisabled", "click"], ["class", "menu-label group-label", 4, "ngIf"], ["class", "group-chevron", 4, "ngIf"], [1, "submenu-list"], ["class", "submenu-item", "role", "menuitem", "routerLinkActive", "active", 3, "routerLink", "routerLinkActiveOptions", "ngClass", "click", 4, "ngFor", "ngForOf"], [1, "menu-label", "group-label"], [1, "group-chevron"], ["role", "menuitem", "routerLinkActive", "active", 1, "submenu-item", 3, "routerLink", "routerLinkActiveOptions", "ngClass", "click"], ["class", "submenu-icon-wrap", 4, "ngIf"], ["class", "submenu-bullet", 4, "ngIf"], [1, "submenu-label"], [1, "submenu-icon-wrap"], [1, "submenu-icon", 3, "svgIcon"], [1, "submenu-bullet"], [1, "side-bottom"], [1, "app-version"], [1, "version-label"], [1, "copyright"]],
      template: function SideNavComponent_Template(rf, ctx) {
        if (rf & 1) {
          _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵprojectionDef"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtemplate"](0, SideNavComponent_div_0_Template, 1, 0, "div", 0);
          _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵtemplate"](1, SideNavComponent_aside_1_Template, 15, 15, "aside", 1);
        }
        if (rf & 2) {
          _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵproperty"]("ngIf", ctx.isMobileOpen);
          _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵadvance"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵproperty"]("ngIf", ctx.isLogin);
        }
      },
      dependencies: [_angular_common__WEBPACK_IMPORTED_MODULE_8__.CommonModule, _angular_common__WEBPACK_IMPORTED_MODULE_8__.NgClass, _angular_common__WEBPACK_IMPORTED_MODULE_8__.NgForOf, _angular_common__WEBPACK_IMPORTED_MODULE_8__.NgIf, _angular_router__WEBPACK_IMPORTED_MODULE_7__.RouterModule, _angular_router__WEBPACK_IMPORTED_MODULE_7__.RouterLink, _angular_router__WEBPACK_IMPORTED_MODULE_7__.RouterLinkActive, _angular_material_icon__WEBPACK_IMPORTED_MODULE_9__.MatIconModule, _angular_material_icon__WEBPACK_IMPORTED_MODULE_9__.MatIcon, src_app_shared_directives_directives_module__WEBPACK_IMPORTED_MODULE_0__.DirectivesModule, _icons_icon_module__WEBPACK_IMPORTED_MODULE_1__.IconModule, _angular_material_button__WEBPACK_IMPORTED_MODULE_10__.MatButtonModule, _angular_material_tooltip__WEBPACK_IMPORTED_MODULE_11__.MatTooltipModule, _angular_material_tooltip__WEBPACK_IMPORTED_MODULE_11__.MatTooltip],
      styles: [".app-side-nav[_ngcontent-%COMP%] {\n  background: var(--theme-1);\n  color: var(--theme-1-text-1);\n  height: 100vh;\n  width: var(--sidenav-width);\n  display: flex;\n  flex-direction: column;\n  transition: width 0.2s cubic-bezier(0.16, 1, 0.3, 1);\n  position: relative;\n  z-index: 60;\n  overflow: hidden;\n  border-right: 1px solid rgba(255, 255, 255, 0.06);\n}\n\n.side-top[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 2.2rem 0.75rem;\n  height: var(--topbar-height, 3.5rem);\n  min-height: var(--topbar-height, 3.5rem);\n  flex-shrink: 0;\n  border-bottom: 1px solid rgba(255, 255, 255, 0.06);\n}\n\n.logo-wrap[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  min-width: 0;\n  flex: 1;\n}\n\n.institute-logo[_ngcontent-%COMP%] {\n  display: block;\n  object-fit: contain;\n  opacity: 0.92;\n  transition: opacity 0.15s cubic-bezier(0.4, 0, 0.2, 1);\n}\n.institute-logo[_ngcontent-%COMP%]:hover {\n  opacity: 1;\n}\n\n.institute-logo-expanded[_ngcontent-%COMP%] {\n  max-width: 11rem;\n  max-height: 2.5rem;\n}\n\n.institute-logo-collapsed[_ngcontent-%COMP%] {\n  max-width: 1.75rem;\n  max-height: 1.75rem;\n}\n\n.collapse-toggle[_ngcontent-%COMP%] {\n  width: 1.75rem;\n  height: 1.75rem;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  border-radius: 0.375rem;\n  background: transparent;\n  border: none;\n  cursor: pointer;\n  padding: 0;\n  flex-shrink: 0;\n  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);\n}\n.collapse-toggle[_ngcontent-%COMP%]   .collapse-icon[_ngcontent-%COMP%] {\n  font-size: 1.125rem;\n  width: 1.125rem;\n  height: 1.125rem;\n  color: var(--theme-1-text-2);\n  opacity: 0.5;\n  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);\n}\n.collapse-toggle[_ngcontent-%COMP%]:hover {\n  background: rgba(255, 255, 255, 0.1);\n  transform: scale(1.1);\n}\n.collapse-toggle[_ngcontent-%COMP%]:hover   .collapse-icon[_ngcontent-%COMP%] {\n  opacity: 1;\n}\n.collapse-toggle[_ngcontent-%COMP%]:active {\n  transform: scale(0.9);\n}\n\n.menu[_ngcontent-%COMP%] {\n  display: flex;\n  flex-direction: column;\n  gap: 0.1875rem;\n  flex: 1 1 auto;\n  padding: 0.5rem 0.5rem;\n  overflow-y: auto;\n  overflow-x: hidden;\n}\n.menu[_ngcontent-%COMP%]::-webkit-scrollbar {\n  width: 2px;\n}\n.menu[_ngcontent-%COMP%]::-webkit-scrollbar-track {\n  background: transparent;\n}\n.menu[_ngcontent-%COMP%]::-webkit-scrollbar-thumb {\n  background: rgba(255, 255, 255, 0.08);\n  border-radius: 2px;\n}\n\n.menu-item[_ngcontent-%COMP%] {\n  color: var(--theme-1-text-2);\n  text-decoration: none;\n  padding: 0.5625rem 0.75rem;\n  display: flex;\n  align-items: center;\n  gap: 0.75rem;\n  border-radius: 0.5rem;\n  position: relative;\n  cursor: pointer;\n  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);\n  -webkit-user-select: none;\n  user-select: none;\n  width: 100%;\n  border: none;\n  background: transparent;\n  font-family: inherit;\n  font-size: inherit;\n  text-align: left;\n}\n.menu-item[_ngcontent-%COMP%]:hover {\n  background: rgba(255, 255, 255, 0.07);\n  color: var(--theme-1-text-1);\n  transform: translateX(2px);\n}\n.menu-item[_ngcontent-%COMP%]:hover   .menu-icon-wrap[_ngcontent-%COMP%] {\n  transform: scale(1.05);\n}\n.menu-item[_ngcontent-%COMP%]:hover   .menu-icon[_ngcontent-%COMP%] {\n  opacity: 1;\n}\n.menu-item.active[_ngcontent-%COMP%]:not(.group-header), .menu-item[aria-current=page][_ngcontent-%COMP%]:not(.group-header) {\n  background: var(--button-1);\n  color: var(--button-text-1);\n  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.15), 0 0 0 1px rgba(255, 255, 255, 0.08) inset;\n}\n.menu-item.active[_ngcontent-%COMP%]:not(.group-header)   .menu-icon-wrap[_ngcontent-%COMP%], .menu-item[aria-current=page][_ngcontent-%COMP%]:not(.group-header)   .menu-icon-wrap[_ngcontent-%COMP%] {\n  background: rgba(255, 255, 255, 0.18);\n}\n.menu-item.active[_ngcontent-%COMP%]:not(.group-header)   .menu-icon-wrap[_ngcontent-%COMP%]   .menu-icon[_ngcontent-%COMP%], .menu-item[aria-current=page][_ngcontent-%COMP%]:not(.group-header)   .menu-icon-wrap[_ngcontent-%COMP%]   .menu-icon[_ngcontent-%COMP%] {\n  opacity: 1;\n  color: var(--button-text-1);\n}\n.menu-item.active[_ngcontent-%COMP%]:not(.group-header)   .menu-label[_ngcontent-%COMP%], .menu-item[aria-current=page][_ngcontent-%COMP%]:not(.group-header)   .menu-label[_ngcontent-%COMP%] {\n  font-weight: 600;\n  color: var(--button-text-1);\n}\n.menu-item[_ngcontent-%COMP%]:active {\n  transform: scale(0.98);\n}\n.menu-item[_ngcontent-%COMP%]:focus-visible {\n  outline: 2px solid var(--button-1);\n  outline-offset: 2px;\n}\n\n.menu-icon-wrap[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 2rem;\n  height: 2rem;\n  border-radius: 0.4375rem;\n  flex-shrink: 0;\n  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);\n}\n\n.menu-icon[_ngcontent-%COMP%] {\n  font-size: 1.1875rem;\n  width: 1.1875rem;\n  height: 1.1875rem;\n  color: var(--theme-1-icon-1);\n  opacity: 0.6;\n  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);\n}\n\n.menu-label[_ngcontent-%COMP%] {\n  font-weight: 500;\n  font-size: 0.875rem;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  line-height: 1.4;\n  letter-spacing: 0.01em;\n}\n\n.menu-group[_ngcontent-%COMP%] {\n  border-radius: 0.5rem;\n  margin-bottom: 0.125rem;\n  transition: background-color 0.22s cubic-bezier(0.4, 0, 0.2, 1);\n}\n.menu-group.is-expanded[_ngcontent-%COMP%] {\n  background: rgba(255, 255, 255, 0.04);\n}\n.menu-group.has-active-child[_ngcontent-%COMP%]   .group-header[_ngcontent-%COMP%]   .menu-icon[_ngcontent-%COMP%] {\n  opacity: 0.9;\n}\n\n.group-header[_ngcontent-%COMP%] {\n  justify-content: flex-start;\n}\n.group-header[_ngcontent-%COMP%]   .group-label[_ngcontent-%COMP%] {\n  font-weight: 600; \n\n  color: var(--theme-1-text-1);\n  flex: 1;\n}\n.group-header[_ngcontent-%COMP%]   .group-chevron[_ngcontent-%COMP%] {\n  margin-left: auto;\n  font-size: 1.25rem;\n  width: 1.25rem;\n  height: 1.25rem;\n  color: var(--theme-1-text-2);\n  opacity: 0.65;\n  transition: transform 0.28s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s cubic-bezier(0.4, 0, 0.2, 1), color 0.2s cubic-bezier(0.4, 0, 0.2, 1);\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  flex-shrink: 0;\n}\n.group-header.expanded[_ngcontent-%COMP%]   .group-chevron[_ngcontent-%COMP%] {\n  transform: rotate(180deg);\n  opacity: 1;\n  color: var(--theme-1-text-1);\n}\n.group-header.active-parent[_ngcontent-%COMP%]   .menu-icon-wrap[_ngcontent-%COMP%] {\n  background: rgba(255, 255, 255, 0.08);\n}\n.group-header.active-parent[_ngcontent-%COMP%]   .menu-icon-wrap[_ngcontent-%COMP%]   .menu-icon[_ngcontent-%COMP%] {\n  opacity: 1;\n}\n\n.submenu-list[_ngcontent-%COMP%] {\n  max-height: 0;\n  opacity: 0;\n  overflow: hidden;\n  transition: max-height 0.28s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.22s cubic-bezier(0.4, 0, 0.2, 1), padding 0.28s cubic-bezier(0.4, 0, 0.2, 1);\n  display: flex;\n  flex-direction: column;\n  gap: 0.125rem;\n  padding: 0 0.25rem;\n}\n.submenu-list.expanded[_ngcontent-%COMP%] {\n  max-height: 22rem;\n  opacity: 1;\n  padding: 0.1875rem 0.25rem 0.375rem 0.25rem;\n}\n\n.submenu-item[_ngcontent-%COMP%] {\n  color: var(--theme-1-text-2);\n  text-decoration: none;\n  padding: 0.4375rem 0.75rem 0.4375rem 2.25rem;\n  display: flex;\n  align-items: center;\n  gap: 0.625rem;\n  border-radius: 0.4375rem;\n  position: relative;\n  cursor: pointer;\n  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);\n  -webkit-user-select: none;\n  user-select: none;\n  min-height: 2.25rem;\n}\n.submenu-item[_ngcontent-%COMP%]:hover {\n  background: rgba(255, 255, 255, 0.06);\n  color: var(--theme-1-text-1);\n  transform: translateX(2px);\n}\n.submenu-item[_ngcontent-%COMP%]:hover   .submenu-icon[_ngcontent-%COMP%] {\n  opacity: 0.85;\n}\n.submenu-item[_ngcontent-%COMP%]:hover   .submenu-bullet[_ngcontent-%COMP%] {\n  background: rgba(255, 255, 255, 0.6);\n}\n.submenu-item.active[_ngcontent-%COMP%], .submenu-item[aria-current=page][_ngcontent-%COMP%] {\n  background: var(--button-1, #1b73ef);\n  color: #ffffff;\n  box-shadow: 0 2px 10px rgba(27, 115, 239, 0.28), 0 0 0 1px rgba(255, 255, 255, 0.08) inset;\n}\n.submenu-item.active[_ngcontent-%COMP%]   .submenu-icon[_ngcontent-%COMP%], .submenu-item[aria-current=page][_ngcontent-%COMP%]   .submenu-icon[_ngcontent-%COMP%] {\n  color: #ffffff;\n  opacity: 1;\n}\n.submenu-item.active[_ngcontent-%COMP%]   .submenu-bullet[_ngcontent-%COMP%], .submenu-item[aria-current=page][_ngcontent-%COMP%]   .submenu-bullet[_ngcontent-%COMP%] {\n  background-color: #ffffff;\n  box-shadow: 0 0 6px rgba(255, 255, 255, 0.8);\n}\n.submenu-item.active[_ngcontent-%COMP%]   .submenu-label[_ngcontent-%COMP%], .submenu-item[aria-current=page][_ngcontent-%COMP%]   .submenu-label[_ngcontent-%COMP%] {\n  font-weight: 600;\n  color: #ffffff;\n}\n.submenu-item[_ngcontent-%COMP%]:active {\n  transform: scale(0.98);\n}\n.submenu-item[_ngcontent-%COMP%]:focus-visible {\n  outline: 2px solid var(--button-1, #1b73ef);\n  outline-offset: 1px;\n}\n\n.submenu-icon-wrap[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 1.375rem;\n  height: 1.375rem;\n  flex-shrink: 0;\n}\n\n.submenu-icon[_ngcontent-%COMP%] {\n  font-size: 1rem;\n  width: 1rem;\n  height: 1rem;\n  color: var(--theme-1-icon-1);\n  opacity: 0.55;\n  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);\n}\n\n.submenu-bullet[_ngcontent-%COMP%] {\n  width: 5px;\n  height: 5px;\n  border-radius: 50%;\n  background: rgba(255, 255, 255, 0.35);\n  flex-shrink: 0;\n  margin: 0 0.375rem;\n  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);\n}\n\n.submenu-label[_ngcontent-%COMP%] {\n  font-weight: 500;\n  font-size: 0.8125rem;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  line-height: 1.4;\n  letter-spacing: 0.01em;\n}\n\n.side-bottom[_ngcontent-%COMP%] {\n  padding: 0.75rem;\n  border-top: 1px solid rgba(255, 255, 255, 0.04);\n}\n\n.app-version[_ngcontent-%COMP%] {\n  color: var(--theme-1-text-2);\n  opacity: 0.3;\n  text-align: center;\n  font-size: 0.625rem;\n  margin: 0;\n  line-height: 1.5;\n  -webkit-user-select: none;\n  user-select: none;\n  transition: opacity 0.2s cubic-bezier(0.4, 0, 0.2, 1);\n}\n.app-version[_ngcontent-%COMP%]:hover {\n  opacity: 0.5;\n}\n\n.version-label[_ngcontent-%COMP%] {\n  display: block;\n  font-weight: 600;\n  letter-spacing: 0.04em;\n}\n\n.copyright[_ngcontent-%COMP%] {\n  display: block;\n  opacity: 0.7;\n  margin-top: 1px;\n}\n\n.app-side-nav.collapsed[_ngcontent-%COMP%] {\n  width: 3.75rem;\n}\n.app-side-nav.collapsed[_ngcontent-%COMP%]   .side-top[_ngcontent-%COMP%] {\n  padding: 0 0.5rem;\n  justify-content: center;\n}\n.app-side-nav.collapsed[_ngcontent-%COMP%]   .logo-wrap[_ngcontent-%COMP%] {\n  justify-content: left;\n}\n.app-side-nav.collapsed[_ngcontent-%COMP%]   .collapse-toggle[_ngcontent-%COMP%] {\n  position: absolute;\n  right: 0.375rem;\n  top: 1rem;\n}\n.app-side-nav.collapsed[_ngcontent-%COMP%]   .menu[_ngcontent-%COMP%] {\n  padding: 0.25rem 0.375rem;\n  align-items: center;\n}\n.app-side-nav.collapsed[_ngcontent-%COMP%]   .menu-group[_ngcontent-%COMP%] {\n  background: transparent !important;\n  width: 100%;\n  display: flex;\n  justify-content: center;\n}\n.app-side-nav.collapsed[_ngcontent-%COMP%]   .menu-item[_ngcontent-%COMP%] {\n  justify-content: center;\n  padding: 0.5rem;\n  width: 2.5rem;\n  height: 2.5rem;\n  gap: 0;\n}\n.app-side-nav.collapsed[_ngcontent-%COMP%]   .menu-item[_ngcontent-%COMP%]::after {\n  content: attr(data-tooltip);\n  position: absolute;\n  left: calc(100% + 0.625rem);\n  top: 50%;\n  transform: translateY(-50%) translateX(-6px) scale(0.95);\n  background: var(--theme-1, #374151);\n  color: var(--theme-1-text-1, #ffffff);\n  padding: 0.375rem 0.75rem;\n  border-radius: 0.375rem;\n  font-size: 0.8125rem;\n  font-weight: 500;\n  letter-spacing: 0.015em;\n  white-space: nowrap;\n  pointer-events: none;\n  opacity: 0;\n  transition: all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);\n  z-index: 1000;\n  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);\n  border: 1px solid rgba(255, 255, 255, 0.12);\n}\n.app-side-nav.collapsed[_ngcontent-%COMP%]   .menu-item[_ngcontent-%COMP%]:hover::after {\n  opacity: 1;\n  transform: translateY(-50%) translateX(0) scale(1);\n}\n.app-side-nav.collapsed[_ngcontent-%COMP%]   .menu-item[_ngcontent-%COMP%]:hover {\n  transform: none;\n}\n.app-side-nav.collapsed[_ngcontent-%COMP%]   .menu-label[_ngcontent-%COMP%], .app-side-nav.collapsed[_ngcontent-%COMP%]   .group-chevron[_ngcontent-%COMP%], .app-side-nav.collapsed[_ngcontent-%COMP%]   .submenu-list[_ngcontent-%COMP%] {\n  display: none !important;\n}\n.app-side-nav.collapsed[_ngcontent-%COMP%]   .menu-icon-wrap[_ngcontent-%COMP%] {\n  width: 1.875rem;\n  height: 1.875rem;\n}\n.app-side-nav.collapsed[_ngcontent-%COMP%]   .side-bottom[_ngcontent-%COMP%] {\n  display: none;\n}\n\n.mobile-nav-backdrop[_ngcontent-%COMP%] {\n  position: fixed;\n  inset: 0;\n  background: rgba(15, 23, 42, 0.72);\n  backdrop-filter: blur(4px);\n  z-index: 1040;\n  animation: _ngcontent-%COMP%_backdropFadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;\n}\n\n@keyframes _ngcontent-%COMP%_backdropFadeIn {\n  from {\n    opacity: 0;\n  }\n  to {\n    opacity: 1;\n  }\n}\n.mobile-close-btn[_ngcontent-%COMP%] {\n  display: none !important;\n  width: 44px !important;\n  height: 44px !important;\n  min-width: 44px !important;\n  min-height: 44px !important;\n  align-items: center;\n  justify-content: center;\n  border-radius: 50%;\n  background: rgba(255, 255, 255, 0.08);\n  border: none;\n  cursor: pointer;\n  padding: 0;\n  flex-shrink: 0;\n  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);\n}\n.mobile-close-btn[_ngcontent-%COMP%]   .close-icon[_ngcontent-%COMP%] {\n  font-size: 1.35rem;\n  width: 1.35rem;\n  height: 1.35rem;\n  color: var(--theme-1-text-1, #ffffff);\n  opacity: 0.85;\n  transition: opacity 0.2s cubic-bezier(0.4, 0, 0.2, 1);\n}\n.mobile-close-btn[_ngcontent-%COMP%]:hover, .mobile-close-btn[_ngcontent-%COMP%]:active {\n  background: rgba(255, 255, 255, 0.16);\n}\n.mobile-close-btn[_ngcontent-%COMP%]:hover   .close-icon[_ngcontent-%COMP%], .mobile-close-btn[_ngcontent-%COMP%]:active   .close-icon[_ngcontent-%COMP%] {\n  opacity: 1;\n}\n\n.desktop-toggle[_ngcontent-%COMP%] {\n  display: flex;\n}\n\n@media (min-width: 993px) and (max-width: 1366px) {\n  .institute-logo-expanded[_ngcontent-%COMP%] {\n    max-width: 8.5rem;\n  }\n  .menu-item[_ngcontent-%COMP%] {\n    padding: 0.5rem 0.625rem;\n    gap: 0.5rem;\n  }\n  .submenu-item[_ngcontent-%COMP%] {\n    padding: 0.375rem 0.625rem 0.375rem calc(0.625rem + 24px);\n  }\n}\n@media (max-width: 992px) {\n  .desktop-toggle[_ngcontent-%COMP%] {\n    display: none !important;\n  }\n  .mobile-close-btn[_ngcontent-%COMP%] {\n    display: flex !important;\n  }\n  .app-side-nav[_ngcontent-%COMP%] {\n    position: fixed;\n    left: 0;\n    top: 0;\n    bottom: 0;\n    height: 100vh;\n    height: 100dvh;\n    width: min(18.5rem, 85vw) !important;\n    z-index: 1050;\n    background: var(--theme-1);\n    box-shadow: 4px 0 24px rgba(0, 0, 0, 0.4);\n    border-right: 1px solid rgba(255, 255, 255, 0.08);\n    transform: translateX(-100%);\n    transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);\n    display: flex;\n    flex-direction: column;\n    touch-action: pan-y;\n  }\n  .app-side-nav.mobile-open[_ngcontent-%COMP%] {\n    transform: translateX(0) !important;\n  }\n  .side-top[_ngcontent-%COMP%] {\n    padding: 0.75rem 1rem;\n    height: 4rem;\n    min-height: 4rem;\n    justify-content: space-between;\n    border-bottom: 1px solid rgba(255, 255, 255, 0.08);\n  }\n  .logo-wrap[_ngcontent-%COMP%] {\n    justify-content: flex-start;\n  }\n  .institute-logo-expanded[_ngcontent-%COMP%] {\n    display: block !important;\n    max-width: 10rem;\n    max-height: 2.25rem;\n  }\n  .institute-logo-collapsed[_ngcontent-%COMP%] {\n    display: none !important;\n  }\n  .menu[_ngcontent-%COMP%] {\n    padding: 0.75rem 0.75rem;\n    padding-bottom: calc(1.5rem + env(safe-area-inset-bottom, 0px));\n    align-items: stretch;\n    flex: 1 1 auto;\n    overflow-y: auto;\n    -webkit-overflow-scrolling: touch;\n    overscroll-behavior: contain;\n  }\n  .menu-item[_ngcontent-%COMP%] {\n    justify-content: flex-start;\n    min-height: 48px; \n\n    padding: 0.75rem 1rem;\n    margin-bottom: 0.25rem;\n    width: 100%;\n    height: auto;\n    gap: 0.875rem;\n    border-radius: 0.625rem;\n  }\n  .menu-item[_ngcontent-%COMP%]::after {\n    display: none !important;\n  }\n  .submenu-item[_ngcontent-%COMP%] {\n    min-height: 44px; \n\n    padding: 0.625rem 1rem 0.625rem calc(1rem + 24px);\n    margin-bottom: 0.125rem;\n    border-radius: 0.5rem;\n  }\n  .submenu-item[_ngcontent-%COMP%]   .submenu-label[_ngcontent-%COMP%] {\n    font-size: 0.875rem;\n  }\n  .menu-icon-wrap[_ngcontent-%COMP%] {\n    width: 2.25rem;\n    height: 2.25rem;\n  }\n  .menu-label[_ngcontent-%COMP%] {\n    display: block !important;\n    font-size: 0.9375rem;\n    font-weight: 500;\n  }\n  .side-bottom[_ngcontent-%COMP%] {\n    display: block !important;\n    padding: 1rem 1rem calc(1.25rem + env(safe-area-inset-bottom, 0px)) 1rem;\n    border-top: 1px solid rgba(255, 255, 255, 0.06);\n    flex-shrink: 0;\n  }\n}\n/*# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIndlYnBhY2s6Ly8uL3NyYy9hcHAvc2hhcmVkL2NvbXBvbmVudHMvc2lkZS1uYXYvc2lkZS1uYXYuY29tcG9uZW50LnNjc3MiXSwibmFtZXMiOltdLCJtYXBwaW5ncyI6IkFBV0E7RUFDRSwwQkFBQTtFQUNBLDRCQUFBO0VBQ0EsYUFBQTtFQUNBLDJCQUFBO0VBQ0EsYUFBQTtFQUNBLHNCQUFBO0VBQ0Esb0RBQUE7RUFDQSxrQkFBQTtFQUNBLFdBQUE7RUFDQSxnQkFBQTtFQUNBLGlEQUFBO0FBVkY7O0FBY0E7RUFDRSxhQUFBO0VBQ0EsbUJBQUE7RUFDQSw4QkFBQTtFQUNBLHVCQUFBO0VBQ0Esb0NBQUE7RUFDQSx3Q0FBQTtFQUNBLGNBQUE7RUFDQSxrREFBQTtBQVhGOztBQWNBO0VBQ0UsYUFBQTtFQUNBLG1CQUFBO0VBQ0EsdUJBQUE7RUFDQSxZQUFBO0VBQ0EsT0FBQTtBQVhGOztBQWNBO0VBQ0UsY0FBQTtFQUNBLG1CQUFBO0VBQ0EsYUFBQTtFQUNBLHNEQUFBO0FBWEY7QUFZRTtFQUFVLFVBQUE7QUFUWjs7QUFZQTtFQUNFLGdCQUFBO0VBQ0Esa0JBQUE7QUFURjs7QUFZQTtFQUNFLGtCQUFBO0VBQ0EsbUJBQUE7QUFURjs7QUFZQTtFQUNFLGNBQUE7RUFDQSxlQUFBO0VBQ0EsYUFBQTtFQUNBLG1CQUFBO0VBQ0EsdUJBQUE7RUFDQSx1QkFBQTtFQUNBLHVCQUFBO0VBQ0EsWUFBQTtFQUNBLGVBQUE7RUFDQSxVQUFBO0VBQ0EsY0FBQTtFQUNBLGlEQUFBO0FBVEY7QUFXRTtFQUNFLG1CQUFBO0VBQ0EsZUFBQTtFQUNBLGdCQUFBO0VBQ0EsNEJBQUE7RUFDQSxZQUFBO0VBQ0EsaURBQUE7QUFUSjtBQVlFO0VBQ0Usb0NBQUE7RUFDQSxxQkFBQTtBQVZKO0FBV0k7RUFBaUIsVUFBQTtBQVJyQjtBQVdFO0VBQ0UscUJBQUE7QUFUSjs7QUFjQTtFQUNFLGFBQUE7RUFDQSxzQkFBQTtFQUNBLGNBQUE7RUFDQSxjQUFBO0VBQ0Esc0JBQUE7RUFDQSxnQkFBQTtFQUNBLGtCQUFBO0FBWEY7QUFhRTtFQUF1QixVQUFBO0FBVnpCO0FBV0U7RUFBNkIsdUJBQUE7QUFSL0I7QUFTRTtFQUNFLHFDQUFBO0VBQ0Esa0JBQUE7QUFQSjs7QUFZQTtFQUNFLDRCQUFBO0VBQ0EscUJBQUE7RUFDQSwwQkFBQTtFQUNBLGFBQUE7RUFDQSxtQkFBQTtFQUNBLFlBQUE7RUFDQSxxQkFBQTtFQUNBLGtCQUFBO0VBQ0EsZUFBQTtFQUNBLGlEQUFBO0VBQ0EseUJBQUE7RUFDQSxpQkFBQTtFQUNBLFdBQUE7RUFDQSxZQUFBO0VBQ0EsdUJBQUE7RUFDQSxvQkFBQTtFQUNBLGtCQUFBO0VBQ0EsZ0JBQUE7QUFURjtBQVlFO0VBQ0UscUNBQUE7RUFDQSw0QkFBQTtFQUNBLDBCQUFBO0FBVko7QUFZSTtFQUNFLHNCQUFBO0FBVk47QUFhSTtFQUNFLFVBQUE7QUFYTjtBQWdCRTtFQUVFLDJCQUFBO0VBQ0EsMkJBQUE7RUFDQSxxRkFBQTtBQWZKO0FBa0JJO0VBQ0UscUNBQUE7QUFoQk47QUFpQk07RUFDRSxVQUFBO0VBQ0EsMkJBQUE7QUFmUjtBQW1CSTtFQUNFLGdCQUFBO0VBQ0EsMkJBQUE7QUFqQk47QUFzQkU7RUFDRSxzQkFBQTtBQXBCSjtBQXVCRTtFQUNFLGtDQUFBO0VBQ0EsbUJBQUE7QUFyQko7O0FBeUJBO0VBQ0UsYUFBQTtFQUNBLG1CQUFBO0VBQ0EsdUJBQUE7RUFDQSxXQUFBO0VBQ0EsWUFBQTtFQUNBLHdCQUFBO0VBQ0EsY0FBQTtFQUNBLGlEQUFBO0FBdEJGOztBQXlCQTtFQUNFLG9CQUFBO0VBQ0EsZ0JBQUE7RUFDQSxpQkFBQTtFQUNBLDRCQUFBO0VBQ0EsWUFBQTtFQUNBLGlEQUFBO0FBdEJGOztBQXlCQTtFQUNFLGdCQUFBO0VBQ0EsbUJBQUE7RUFDQSxtQkFBQTtFQUNBLGdCQUFBO0VBQ0EsdUJBQUE7RUFDQSxnQkFBQTtFQUNBLHNCQUFBO0FBdEJGOztBQTBCQTtFQUNFLHFCQUFBO0VBQ0EsdUJBQUE7RUFDQSwrREFBQTtBQXZCRjtBQTBCRTtFQUNFLHFDQUFBO0FBeEJKO0FBNkJNO0VBQ0UsWUFBQTtBQTNCUjs7QUFrQ0E7RUFDRSwyQkFBQTtBQS9CRjtBQWlDRTtFQUNFLGdCQUFBLEVBQUEsMkJBQUE7RUFDQSw0QkFBQTtFQUNBLE9BQUE7QUEvQko7QUFrQ0U7RUFDRSxpQkFBQTtFQUNBLGtCQUFBO0VBQ0EsY0FBQTtFQUNBLGVBQUE7RUFDQSw0QkFBQTtFQUNBLGFBQUE7RUFDQSw0SUFBQTtFQUNBLGFBQUE7RUFDQSxtQkFBQTtFQUNBLHVCQUFBO0VBQ0EsY0FBQTtBQWhDSjtBQXFDSTtFQUNFLHlCQUFBO0VBQ0EsVUFBQTtFQUNBLDRCQUFBO0FBbkNOO0FBd0NJO0VBQ0UscUNBQUE7QUF0Q047QUF1Q007RUFDRSxVQUFBO0FBckNSOztBQTRDQTtFQUNFLGFBQUE7RUFDQSxVQUFBO0VBQ0EsZ0JBQUE7RUFDQSxpSkFBQTtFQUNBLGFBQUE7RUFDQSxzQkFBQTtFQUNBLGFBQUE7RUFDQSxrQkFBQTtBQXpDRjtBQTJDRTtFQUNFLGlCQUFBO0VBQ0EsVUFBQTtFQUNBLDJDQUFBO0FBekNKOztBQThDQTtFQUNFLDRCQUFBO0VBQ0EscUJBQUE7RUFFQSw0Q0FBQTtFQUNBLGFBQUE7RUFDQSxtQkFBQTtFQUNBLGFBQUE7RUFDQSx3QkFBQTtFQUNBLGtCQUFBO0VBQ0EsZUFBQTtFQUNBLGlEQUFBO0VBQ0EseUJBQUE7RUFDQSxpQkFBQTtFQUNBLG1CQUFBO0FBNUNGO0FBOENFO0VBQ0UscUNBQUE7RUFDQSw0QkFBQTtFQUNBLDBCQUFBO0FBNUNKO0FBOENJO0VBQ0UsYUFBQTtBQTVDTjtBQStDSTtFQUNFLG9DQUFBO0FBN0NOO0FBa0RFO0VBRUUsb0NBQUE7RUFDQSxjQUFBO0VBQ0EsMEZBQUE7QUFqREo7QUFvREk7RUFDRSxjQUFBO0VBQ0EsVUFBQTtBQWxETjtBQXFESTtFQUNFLHlCQUFBO0VBQ0EsNENBQUE7QUFuRE47QUFzREk7RUFDRSxnQkFBQTtFQUNBLGNBQUE7QUFwRE47QUF3REU7RUFDRSxzQkFBQTtBQXRESjtBQXlERTtFQUNFLDJDQUFBO0VBQ0EsbUJBQUE7QUF2REo7O0FBMkRBO0VBQ0UsYUFBQTtFQUNBLG1CQUFBO0VBQ0EsdUJBQUE7RUFDQSxlQUFBO0VBQ0EsZ0JBQUE7RUFDQSxjQUFBO0FBeERGOztBQTJEQTtFQUNFLGVBQUE7RUFDQSxXQUFBO0VBQ0EsWUFBQTtFQUNBLDRCQUFBO0VBQ0EsYUFBQTtFQUNBLGlEQUFBO0FBeERGOztBQTJEQTtFQUNFLFVBQUE7RUFDQSxXQUFBO0VBQ0Esa0JBQUE7RUFDQSxxQ0FBQTtFQUNBLGNBQUE7RUFDQSxrQkFBQTtFQUNBLGlEQUFBO0FBeERGOztBQTJEQTtFQUNFLGdCQUFBO0VBQ0Esb0JBQUE7RUFDQSxtQkFBQTtFQUNBLGdCQUFBO0VBQ0EsdUJBQUE7RUFDQSxnQkFBQTtFQUNBLHNCQUFBO0FBeERGOztBQTREQTtFQUNFLGdCQUFBO0VBQ0EsK0NBQUE7QUF6REY7O0FBNERBO0VBQ0UsNEJBQUE7RUFDQSxZQUFBO0VBQ0Esa0JBQUE7RUFDQSxtQkFBQTtFQUNBLFNBQUE7RUFDQSxnQkFBQTtFQUNBLHlCQUFBO0VBQ0EsaUJBQUE7RUFDQSxxREFBQTtBQXpERjtBQTBERTtFQUFVLFlBQUE7QUF2RFo7O0FBMERBO0VBQ0UsY0FBQTtFQUNBLGdCQUFBO0VBQ0Esc0JBQUE7QUF2REY7O0FBMERBO0VBQ0UsY0FBQTtFQUNBLFlBQUE7RUFDQSxlQUFBO0FBdkRGOztBQTJEQTtFQUNFLGNBQUE7QUF4REY7QUEwREU7RUFDRSxpQkFBQTtFQUNBLHVCQUFBO0FBeERKO0FBMkRFO0VBQWEscUJBQUE7QUF4RGY7QUEwREU7RUFDRSxrQkFBQTtFQUNBLGVBQUE7RUFDQSxTQUFBO0FBeERKO0FBMkRFO0VBQ0UseUJBQUE7RUFDQSxtQkFBQTtBQXpESjtBQTRERTtFQUNFLGtDQUFBO0VBQ0EsV0FBQTtFQUNBLGFBQUE7RUFDQSx1QkFBQTtBQTFESjtBQTZERTtFQUNFLHVCQUFBO0VBQ0EsZUFBQTtFQUNBLGFBQUE7RUFDQSxjQUFBO0VBQ0EsTUFBQTtBQTNESjtBQThESTtFQUNFLDJCQUFBO0VBQ0Esa0JBQUE7RUFDQSwyQkFBQTtFQUNBLFFBQUE7RUFDQSx3REFBQTtFQUNBLG1DQUFBO0VBQ0EscUNBQUE7RUFDQSx5QkFBQTtFQUNBLHVCQUFBO0VBQ0Esb0JBQUE7RUFDQSxnQkFBQTtFQUNBLHVCQUFBO0VBQ0EsbUJBQUE7RUFDQSxvQkFBQTtFQUNBLFVBQUE7RUFDQSxzREFBQTtFQUNBLGFBQUE7RUFDQSx5Q0FBQTtFQUNBLDJDQUFBO0FBNUROO0FBK0RJO0VBQ0UsVUFBQTtFQUNBLGtEQUFBO0FBN0ROO0FBZ0VJO0VBQ0UsZUFBQTtBQTlETjtBQWtFRTs7O0VBR0Usd0JBQUE7QUFoRUo7QUFtRUU7RUFDRSxlQUFBO0VBQ0EsZ0JBQUE7QUFqRUo7QUFvRUU7RUFBZSxhQUFBO0FBakVqQjs7QUFxRUE7RUFDRSxlQUFBO0VBQ0EsUUFBQTtFQUNBLGtDQUFBO0VBRUEsMEJBQUE7RUFDQSxhQUFBO0VBQ0Esc0VBQUE7QUFsRUY7O0FBcUVBO0VBQ0U7SUFBTyxVQUFBO0VBakVQO0VBa0VBO0lBQUssVUFBQTtFQS9ETDtBQUNGO0FBaUVBO0VBQ0Usd0JBQUE7RUFDQSxzQkFBQTtFQUNBLHVCQUFBO0VBQ0EsMEJBQUE7RUFDQSwyQkFBQTtFQUNBLG1CQUFBO0VBQ0EsdUJBQUE7RUFDQSxrQkFBQTtFQUNBLHFDQUFBO0VBQ0EsWUFBQTtFQUNBLGVBQUE7RUFDQSxVQUFBO0VBQ0EsY0FBQTtFQUNBLGlEQUFBO0FBL0RGO0FBaUVFO0VBQ0Usa0JBQUE7RUFDQSxjQUFBO0VBQ0EsZUFBQTtFQUNBLHFDQUFBO0VBQ0EsYUFBQTtFQUNBLHFEQUFBO0FBL0RKO0FBa0VFO0VBQ0UscUNBQUE7QUFoRUo7QUFpRUk7RUFBYyxVQUFBO0FBOURsQjs7QUFrRUE7RUFDRSxhQUFBO0FBL0RGOztBQW1FQTtFQUNFO0lBQ0UsaUJBQUE7RUFoRUY7RUFrRUE7SUFDRSx3QkFBQTtJQUNBLFdBQUE7RUFoRUY7RUFrRUE7SUFDRSx5REFBQTtFQWhFRjtBQUNGO0FBb0VBO0VBQ0U7SUFDRSx3QkFBQTtFQWxFRjtFQXFFQTtJQUNFLHdCQUFBO0VBbkVGO0VBc0VBO0lBQ0UsZUFBQTtJQUNBLE9BQUE7SUFDQSxNQUFBO0lBQ0EsU0FBQTtJQUNBLGFBQUE7SUFDQSxjQUFBO0lBQ0Esb0NBQUE7SUFDQSxhQUFBO0lBQ0EsMEJBQUE7SUFDQSx5Q0FBQTtJQUNBLGlEQUFBO0lBQ0EsNEJBQUE7SUFDQSx5REFBQTtJQUNBLGFBQUE7SUFDQSxzQkFBQTtJQUNBLG1CQUFBO0VBcEVGO0VBdUVBO0lBQ0UsbUNBQUE7RUFyRUY7RUF3RUE7SUFDRSxxQkFBQTtJQUNBLFlBQUE7SUFDQSxnQkFBQTtJQUNBLDhCQUFBO0lBQ0Esa0RBQUE7RUF0RUY7RUF5RUE7SUFDRSwyQkFBQTtFQXZFRjtFQTBFQTtJQUNFLHlCQUFBO0lBQ0EsZ0JBQUE7SUFDQSxtQkFBQTtFQXhFRjtFQTJFQTtJQUNFLHdCQUFBO0VBekVGO0VBNEVBO0lBQ0Usd0JBQUE7SUFDQSwrREFBQTtJQUNBLG9CQUFBO0lBQ0EsY0FBQTtJQUNBLGdCQUFBO0lBQ0EsaUNBQUE7SUFDQSw0QkFBQTtFQTFFRjtFQTZFQTtJQUNFLDJCQUFBO0lBQ0EsZ0JBQUEsRUFBQSwrQkFBQTtJQUNBLHFCQUFBO0lBQ0Esc0JBQUE7SUFDQSxXQUFBO0lBQ0EsWUFBQTtJQUNBLGFBQUE7SUFDQSx1QkFBQTtFQTNFRjtFQTZFRTtJQUNFLHdCQUFBO0VBM0VKO0VBK0VBO0lBQ0UsZ0JBQUEsRUFBQSw0QkFBQTtJQUNBLGlEQUFBO0lBQ0EsdUJBQUE7SUFDQSxxQkFBQTtFQTdFRjtFQStFRTtJQUNFLG1CQUFBO0VBN0VKO0VBaUZBO0lBQ0UsY0FBQTtJQUNBLGVBQUE7RUEvRUY7RUFrRkE7SUFDRSx5QkFBQTtJQUNBLG9CQUFBO0lBQ0EsZ0JBQUE7RUFoRkY7RUFtRkE7SUFDRSx5QkFBQTtJQUNBLHdFQUFBO0lBQ0EsK0NBQUE7SUFDQSxjQUFBO0VBakZGO0FBQ0YiLCJzb3VyY2VzQ29udGVudCI6WyIvLyBTaWRlIE5hdmlnYXRpb24gw6LCgMKUIE1vZGVybiBQcmVtaXVtIERlc2lnbiB3aXRoIEFjY29yZGlvbiBHcm91cHNcbi8vIENsZWFuLiBBbmltYXRlZC4gUG9saXNoZWQuXG5cbiRlYXNlOiBjdWJpYy1iZXppZXIoMC40LCAwLCAwLjIsIDEpO1xuJGVhc2Utb3V0OiBjdWJpYy1iZXppZXIoMC4xNiwgMSwgMC4zLCAxKTtcbiRlYXNlLXNwcmluZzogY3ViaWMtYmV6aWVyKDAuMzQsIDEuNTYsIDAuNjQsIDEpO1xuXG4vLyBBY3RpdmUgYmx1ZSB0aGVtZVxuJGFjdGl2ZS1ibHVlOiAjMWI3M2VmO1xuXG4vLyDDosKUwoDDosKUwoDDosKUwoAgUm9vdCDDosKUwoDDosKUwoDDosKUwoBcbi5hcHAtc2lkZS1uYXYge1xuICBiYWNrZ3JvdW5kOiB2YXIoLS10aGVtZS0xKTtcbiAgY29sb3I6IHZhcigtLXRoZW1lLTEtdGV4dC0xKTtcbiAgaGVpZ2h0OiAxMDB2aDtcbiAgd2lkdGg6IHZhcigtLXNpZGVuYXYtd2lkdGgpO1xuICBkaXNwbGF5OiBmbGV4O1xuICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xuICB0cmFuc2l0aW9uOiB3aWR0aCAwLjJzICRlYXNlLW91dDtcbiAgcG9zaXRpb246IHJlbGF0aXZlO1xuICB6LWluZGV4OiA2MDtcbiAgb3ZlcmZsb3c6IGhpZGRlbjtcbiAgYm9yZGVyLXJpZ2h0OiAxcHggc29saWQgcmdiYSgyNTUsIDI1NSwgMjU1LCAwLjA2KTtcbn1cblxuLy8gw6LClMKAw6LClMKAw6LClMKAIFRvcCBTZWN0aW9uIMOiwpTCgMOiwpTCgMOiwpTCgFxuLnNpZGUtdG9wIHtcbiAgZGlzcGxheTogZmxleDtcbiAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAganVzdGlmeS1jb250ZW50OiBzcGFjZS1iZXR3ZWVuO1xuICBwYWRkaW5nOiAyLjJyZW0gMC43NXJlbTtcbiAgaGVpZ2h0OiB2YXIoLS10b3BiYXItaGVpZ2h0LCAzLjVyZW0pO1xuICBtaW4taGVpZ2h0OiB2YXIoLS10b3BiYXItaGVpZ2h0LCAzLjVyZW0pO1xuICBmbGV4LXNocmluazogMDtcbiAgYm9yZGVyLWJvdHRvbTogMXB4IHNvbGlkIHJnYmEoMjU1LCAyNTUsIDI1NSwgMC4wNik7XG59XG5cbi5sb2dvLXdyYXAge1xuICBkaXNwbGF5OiBmbGV4O1xuICBhbGlnbi1pdGVtczogY2VudGVyO1xuICBqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcbiAgbWluLXdpZHRoOiAwO1xuICBmbGV4OiAxO1xufVxuXG4uaW5zdGl0dXRlLWxvZ28ge1xuICBkaXNwbGF5OiBibG9jaztcbiAgb2JqZWN0LWZpdDogY29udGFpbjtcbiAgb3BhY2l0eTogMC45MjtcbiAgdHJhbnNpdGlvbjogb3BhY2l0eSAwLjE1cyAkZWFzZTtcbiAgJjpob3ZlciB7IG9wYWNpdHk6IDE7IH1cbn1cblxuLmluc3RpdHV0ZS1sb2dvLWV4cGFuZGVkIHtcbiAgbWF4LXdpZHRoOiAxMXJlbTtcbiAgbWF4LWhlaWdodDogMi41cmVtO1xufVxuXG4uaW5zdGl0dXRlLWxvZ28tY29sbGFwc2VkIHtcbiAgbWF4LXdpZHRoOiAxLjc1cmVtO1xuICBtYXgtaGVpZ2h0OiAxLjc1cmVtO1xufVxuXG4uY29sbGFwc2UtdG9nZ2xlIHtcbiAgd2lkdGg6IDEuNzVyZW07XG4gIGhlaWdodDogMS43NXJlbTtcbiAgZGlzcGxheTogZmxleDtcbiAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAganVzdGlmeS1jb250ZW50OiBjZW50ZXI7XG4gIGJvcmRlci1yYWRpdXM6IDAuMzc1cmVtO1xuICBiYWNrZ3JvdW5kOiB0cmFuc3BhcmVudDtcbiAgYm9yZGVyOiBub25lO1xuICBjdXJzb3I6IHBvaW50ZXI7XG4gIHBhZGRpbmc6IDA7XG4gIGZsZXgtc2hyaW5rOiAwO1xuICB0cmFuc2l0aW9uOiBhbGwgMC4ycyAkZWFzZTtcblxuICAuY29sbGFwc2UtaWNvbiB7XG4gICAgZm9udC1zaXplOiAxLjEyNXJlbTtcbiAgICB3aWR0aDogMS4xMjVyZW07XG4gICAgaGVpZ2h0OiAxLjEyNXJlbTtcbiAgICBjb2xvcjogdmFyKC0tdGhlbWUtMS10ZXh0LTIpO1xuICAgIG9wYWNpdHk6IDAuNTtcbiAgICB0cmFuc2l0aW9uOiBhbGwgMC4ycyAkZWFzZTtcbiAgfVxuXG4gICY6aG92ZXIge1xuICAgIGJhY2tncm91bmQ6IHJnYmEoMjU1LCAyNTUsIDI1NSwgMC4xKTtcbiAgICB0cmFuc2Zvcm06IHNjYWxlKDEuMSk7XG4gICAgLmNvbGxhcHNlLWljb24geyBvcGFjaXR5OiAxOyB9XG4gIH1cblxuICAmOmFjdGl2ZSB7XG4gICAgdHJhbnNmb3JtOiBzY2FsZSgwLjkpO1xuICB9XG59XG5cbi8vIMOiwpTCgMOiwpTCgMOiwpTCgCBNZW51IMOiwpTCgMOiwpTCgMOiwpTCgFxuLm1lbnUge1xuICBkaXNwbGF5OiBmbGV4O1xuICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xuICBnYXA6IDAuMTg3NXJlbTtcbiAgZmxleDogMSAxIGF1dG87XG4gIHBhZGRpbmc6IDAuNXJlbSAwLjVyZW07XG4gIG92ZXJmbG93LXk6IGF1dG87XG4gIG92ZXJmbG93LXg6IGhpZGRlbjtcblxuICAmOjotd2Via2l0LXNjcm9sbGJhciB7IHdpZHRoOiAycHg7IH1cbiAgJjo6LXdlYmtpdC1zY3JvbGxiYXItdHJhY2sgeyBiYWNrZ3JvdW5kOiB0cmFuc3BhcmVudDsgfVxuICAmOjotd2Via2l0LXNjcm9sbGJhci10aHVtYiB7XG4gICAgYmFja2dyb3VuZDogcmdiYSgyNTUsIDI1NSwgMjU1LCAwLjA4KTtcbiAgICBib3JkZXItcmFkaXVzOiAycHg7XG4gIH1cbn1cblxuLy8gw6LClMKAw6LClMKAw6LClMKAIE1lbnUgSXRlbSAoU3RhbmRhbG9uZSAmIFBhcmVudCBIZWFkZXIpIMOiwpTCgMOiwpTCgMOiwpTCgFxuLm1lbnUtaXRlbSB7XG4gIGNvbG9yOiB2YXIoLS10aGVtZS0xLXRleHQtMik7XG4gIHRleHQtZGVjb3JhdGlvbjogbm9uZTtcbiAgcGFkZGluZzogMC41NjI1cmVtIDAuNzVyZW07XG4gIGRpc3BsYXk6IGZsZXg7XG4gIGFsaWduLWl0ZW1zOiBjZW50ZXI7XG4gIGdhcDogMC43NXJlbTtcbiAgYm9yZGVyLXJhZGl1czogMC41cmVtO1xuICBwb3NpdGlvbjogcmVsYXRpdmU7XG4gIGN1cnNvcjogcG9pbnRlcjtcbiAgdHJhbnNpdGlvbjogYWxsIDAuMnMgJGVhc2U7XG4gIC13ZWJraXQtdXNlci1zZWxlY3Q6IG5vbmU7XG4gIHVzZXItc2VsZWN0OiBub25lO1xuICB3aWR0aDogMTAwJTtcbiAgYm9yZGVyOiBub25lO1xuICBiYWNrZ3JvdW5kOiB0cmFuc3BhcmVudDtcbiAgZm9udC1mYW1pbHk6IGluaGVyaXQ7XG4gIGZvbnQtc2l6ZTogaW5oZXJpdDtcbiAgdGV4dC1hbGlnbjogbGVmdDtcblxuICAvLyBIb3ZlclxuICAmOmhvdmVyIHtcbiAgICBiYWNrZ3JvdW5kOiByZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMDcpO1xuICAgIGNvbG9yOiB2YXIoLS10aGVtZS0xLXRleHQtMSk7XG4gICAgdHJhbnNmb3JtOiB0cmFuc2xhdGVYKDJweCk7XG5cbiAgICAubWVudS1pY29uLXdyYXAge1xuICAgICAgdHJhbnNmb3JtOiBzY2FsZSgxLjA1KTtcbiAgICB9XG5cbiAgICAubWVudS1pY29uIHtcbiAgICAgIG9wYWNpdHk6IDE7XG4gICAgfVxuICB9XG5cbiAgLy8gQWN0aXZlIFN0YW5kYWxvbmUgTWVudVxuICAmLmFjdGl2ZTpub3QoLmdyb3VwLWhlYWRlciksXG4gICZbYXJpYS1jdXJyZW50PVwicGFnZVwiXTpub3QoLmdyb3VwLWhlYWRlcikge1xuICAgIGJhY2tncm91bmQ6IHZhcigtLWJ1dHRvbi0xKTtcbiAgICBjb2xvcjogdmFyKC0tYnV0dG9uLXRleHQtMSk7XG4gICAgYm94LXNoYWRvdzogMCAycHggMTJweCByZ2JhKDAsIDAsIDAsIDAuMTUpLFxuICAgICAgICAgICAgICAgMCAwIDAgMXB4IHJnYmEoMjU1LCAyNTUsIDI1NSwgMC4wOCkgaW5zZXQ7XG5cbiAgICAubWVudS1pY29uLXdyYXAge1xuICAgICAgYmFja2dyb3VuZDogcmdiYSgyNTUsIDI1NSwgMjU1LCAwLjE4KTtcbiAgICAgIC5tZW51LWljb24ge1xuICAgICAgICBvcGFjaXR5OiAxO1xuICAgICAgICBjb2xvcjogdmFyKC0tYnV0dG9uLXRleHQtMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLm1lbnUtbGFiZWwge1xuICAgICAgZm9udC13ZWlnaHQ6IDYwMDtcbiAgICAgIGNvbG9yOiB2YXIoLS1idXR0b24tdGV4dC0xKTtcbiAgICB9XG4gIH1cblxuICAvLyBQcmVzc1xuICAmOmFjdGl2ZSB7XG4gICAgdHJhbnNmb3JtOiBzY2FsZSgwLjk4KTtcbiAgfVxuXG4gICY6Zm9jdXMtdmlzaWJsZSB7XG4gICAgb3V0bGluZTogMnB4IHNvbGlkIHZhcigtLWJ1dHRvbi0xKTtcbiAgICBvdXRsaW5lLW9mZnNldDogMnB4O1xuICB9XG59XG5cbi5tZW51LWljb24td3JhcCB7XG4gIGRpc3BsYXk6IGZsZXg7XG4gIGFsaWduLWl0ZW1zOiBjZW50ZXI7XG4gIGp1c3RpZnktY29udGVudDogY2VudGVyO1xuICB3aWR0aDogMnJlbTtcbiAgaGVpZ2h0OiAycmVtO1xuICBib3JkZXItcmFkaXVzOiAwLjQzNzVyZW07XG4gIGZsZXgtc2hyaW5rOiAwO1xuICB0cmFuc2l0aW9uOiBhbGwgMC4ycyAkZWFzZTtcbn1cblxuLm1lbnUtaWNvbiB7XG4gIGZvbnQtc2l6ZTogMS4xODc1cmVtO1xuICB3aWR0aDogMS4xODc1cmVtO1xuICBoZWlnaHQ6IDEuMTg3NXJlbTtcbiAgY29sb3I6IHZhcigtLXRoZW1lLTEtaWNvbi0xKTtcbiAgb3BhY2l0eTogMC42O1xuICB0cmFuc2l0aW9uOiBhbGwgMC4ycyAkZWFzZTtcbn1cblxuLm1lbnUtbGFiZWwge1xuICBmb250LXdlaWdodDogNTAwO1xuICBmb250LXNpemU6IDAuODc1cmVtO1xuICB3aGl0ZS1zcGFjZTogbm93cmFwO1xuICBvdmVyZmxvdzogaGlkZGVuO1xuICB0ZXh0LW92ZXJmbG93OiBlbGxpcHNpcztcbiAgbGluZS1oZWlnaHQ6IDEuNDtcbiAgbGV0dGVyLXNwYWNpbmc6IDAuMDFlbTtcbn1cblxuLy8gw6LClMKAw6LClMKAw6LClMKAIEFjY29yZGlvbiBHcm91cCDDosKUwoDDosKUwoDDosKUwoBcbi5tZW51LWdyb3VwIHtcbiAgYm9yZGVyLXJhZGl1czogMC41cmVtO1xuICBtYXJnaW4tYm90dG9tOiAwLjEyNXJlbTtcbiAgdHJhbnNpdGlvbjogYmFja2dyb3VuZC1jb2xvciAwLjIycyAkZWFzZTtcblxuICAvLyBFeHBhbmRlZCBncm91cDogc2xpZ2h0bHkgaGlnaGxpZ2h0ZWQgYmFja2dyb3VuZFxuICAmLmlzLWV4cGFuZGVkIHtcbiAgICBiYWNrZ3JvdW5kOiByZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMDQpO1xuICB9XG5cbiAgJi5oYXMtYWN0aXZlLWNoaWxkIHtcbiAgICAuZ3JvdXAtaGVhZGVyIHtcbiAgICAgIC5tZW51LWljb24ge1xuICAgICAgICBvcGFjaXR5OiAwLjk7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG5cbi8vIMOiwpTCgMOiwpTCgMOiwpTCgCBHcm91cCBIZWFkZXIgKFBhcmVudCBNZW51KSDDosKUwoDDosKUwoDDosKUwoBcbi5ncm91cC1oZWFkZXIge1xuICBqdXN0aWZ5LWNvbnRlbnQ6IGZsZXgtc3RhcnQ7XG5cbiAgLmdyb3VwLWxhYmVsIHtcbiAgICBmb250LXdlaWdodDogNjAwOyAvKiBQYXJlbnQgbWVudTogQm9sZCB0ZXh0ICovXG4gICAgY29sb3I6IHZhcigtLXRoZW1lLTEtdGV4dC0xKTtcbiAgICBmbGV4OiAxO1xuICB9XG5cbiAgLmdyb3VwLWNoZXZyb24ge1xuICAgIG1hcmdpbi1sZWZ0OiBhdXRvO1xuICAgIGZvbnQtc2l6ZTogMS4yNXJlbTtcbiAgICB3aWR0aDogMS4yNXJlbTtcbiAgICBoZWlnaHQ6IDEuMjVyZW07XG4gICAgY29sb3I6IHZhcigtLXRoZW1lLTEtdGV4dC0yKTtcbiAgICBvcGFjaXR5OiAwLjY1O1xuICAgIHRyYW5zaXRpb246IHRyYW5zZm9ybSAwLjI4cyAkZWFzZSwgb3BhY2l0eSAwLjJzICRlYXNlLCBjb2xvciAwLjJzICRlYXNlO1xuICAgIGRpc3BsYXk6IGZsZXg7XG4gICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAgICBqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcbiAgICBmbGV4LXNocmluazogMDtcbiAgfVxuXG4gIC8vIEV4cGFuZGVkIGNoZXZyb24gYW5pbWF0aW9uOiBzbW9vdGggMTgww4LCsCByb3RhdGlvblxuICAmLmV4cGFuZGVkIHtcbiAgICAuZ3JvdXAtY2hldnJvbiB7XG4gICAgICB0cmFuc2Zvcm06IHJvdGF0ZSgxODBkZWcpO1xuICAgICAgb3BhY2l0eTogMTtcbiAgICAgIGNvbG9yOiB2YXIoLS10aGVtZS0xLXRleHQtMSk7XG4gICAgfVxuICB9XG5cbiAgJi5hY3RpdmUtcGFyZW50IHtcbiAgICAubWVudS1pY29uLXdyYXAge1xuICAgICAgYmFja2dyb3VuZDogcmdiYSgyNTUsIDI1NSwgMjU1LCAwLjA4KTtcbiAgICAgIC5tZW51LWljb24ge1xuICAgICAgICBvcGFjaXR5OiAxO1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuXG4vLyDDosKUwoDDosKUwoDDosKUwoAgU3VibWVudSBDb250YWluZXIgKFNtb290aCBleHBhbmQvY29sbGFwc2UgYW5pbWF0aW9uKSDDosKUwoDDosKUwoDDosKUwoBcbi5zdWJtZW51LWxpc3Qge1xuICBtYXgtaGVpZ2h0OiAwO1xuICBvcGFjaXR5OiAwO1xuICBvdmVyZmxvdzogaGlkZGVuO1xuICB0cmFuc2l0aW9uOiBtYXgtaGVpZ2h0IDAuMjhzICRlYXNlLCBvcGFjaXR5IDAuMjJzICRlYXNlLCBwYWRkaW5nIDAuMjhzICRlYXNlO1xuICBkaXNwbGF5OiBmbGV4O1xuICBmbGV4LWRpcmVjdGlvbjogY29sdW1uO1xuICBnYXA6IDAuMTI1cmVtO1xuICBwYWRkaW5nOiAwIDAuMjVyZW07XG5cbiAgJi5leHBhbmRlZCB7XG4gICAgbWF4LWhlaWdodDogMjJyZW07XG4gICAgb3BhY2l0eTogMTtcbiAgICBwYWRkaW5nOiAwLjE4NzVyZW0gMC4yNXJlbSAwLjM3NXJlbSAwLjI1cmVtO1xuICB9XG59XG5cbi8vIMOiwpTCgMOiwpTCgMOiwpTCgCBTdWJtZW51IEl0ZW1zIChJbmRlbnRlZCB+MjRweCBiZWxvdyBwYXJlbnQpIMOiwpTCgMOiwpTCgMOiwpTCgFxuLnN1Ym1lbnUtaXRlbSB7XG4gIGNvbG9yOiB2YXIoLS10aGVtZS0xLXRleHQtMik7XG4gIHRleHQtZGVjb3JhdGlvbjogbm9uZTtcbiAgLy8gUGFyZW50IGl0ZW0gcGFkZGluZyBpcyAwLjc1cmVtICgxMnB4KS4gSW5kZW50ZWQgYXBwcm94aW1hdGVseSAyNHB4ID0gMzZweCAoMi4yNXJlbSlcbiAgcGFkZGluZzogMC40Mzc1cmVtIDAuNzVyZW0gMC40Mzc1cmVtIDIuMjVyZW07XG4gIGRpc3BsYXk6IGZsZXg7XG4gIGFsaWduLWl0ZW1zOiBjZW50ZXI7XG4gIGdhcDogMC42MjVyZW07XG4gIGJvcmRlci1yYWRpdXM6IDAuNDM3NXJlbTtcbiAgcG9zaXRpb246IHJlbGF0aXZlO1xuICBjdXJzb3I6IHBvaW50ZXI7XG4gIHRyYW5zaXRpb246IGFsbCAwLjJzICRlYXNlO1xuICAtd2Via2l0LXVzZXItc2VsZWN0OiBub25lO1xuICB1c2VyLXNlbGVjdDogbm9uZTtcbiAgbWluLWhlaWdodDogMi4yNXJlbTtcblxuICAmOmhvdmVyIHtcbiAgICBiYWNrZ3JvdW5kOiByZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMDYpO1xuICAgIGNvbG9yOiB2YXIoLS10aGVtZS0xLXRleHQtMSk7XG4gICAgdHJhbnNmb3JtOiB0cmFuc2xhdGVYKDJweCk7XG5cbiAgICAuc3VibWVudS1pY29uIHtcbiAgICAgIG9wYWNpdHk6IDAuODU7XG4gICAgfVxuXG4gICAgLnN1Ym1lbnUtYnVsbGV0IHtcbiAgICAgIGJhY2tncm91bmQ6IHJnYmEoMjU1LCAyNTUsIDI1NSwgMC42KTtcbiAgICB9XG4gIH1cblxuICAvLyBBY3RpdmUgc3VibWVudSBpdGVtOiBibHVlIGJhY2tncm91bmQgdGhlbWVcbiAgJi5hY3RpdmUsXG4gICZbYXJpYS1jdXJyZW50PVwicGFnZVwiXSB7XG4gICAgYmFja2dyb3VuZDogdmFyKC0tYnV0dG9uLTEsICRhY3RpdmUtYmx1ZSk7XG4gICAgY29sb3I6ICNmZmZmZmY7XG4gICAgYm94LXNoYWRvdzogMCAycHggMTBweCByZ2JhKDI3LCAxMTUsIDIzOSwgMC4yOCksXG4gICAgICAgICAgICAgICAgMCAwIDAgMXB4IHJnYmEoMjU1LCAyNTUsIDI1NSwgMC4wOCkgaW5zZXQ7XG5cbiAgICAuc3VibWVudS1pY29uIHtcbiAgICAgIGNvbG9yOiAjZmZmZmZmO1xuICAgICAgb3BhY2l0eTogMTtcbiAgICB9XG5cbiAgICAuc3VibWVudS1idWxsZXQge1xuICAgICAgYmFja2dyb3VuZC1jb2xvcjogI2ZmZmZmZjtcbiAgICAgIGJveC1zaGFkb3c6IDAgMCA2cHggcmdiYSgyNTUsIDI1NSwgMjU1LCAwLjgpO1xuICAgIH1cblxuICAgIC5zdWJtZW51LWxhYmVsIHtcbiAgICAgIGZvbnQtd2VpZ2h0OiA2MDA7XG4gICAgICBjb2xvcjogI2ZmZmZmZjtcbiAgICB9XG4gIH1cblxuICAmOmFjdGl2ZSB7XG4gICAgdHJhbnNmb3JtOiBzY2FsZSgwLjk4KTtcbiAgfVxuXG4gICY6Zm9jdXMtdmlzaWJsZSB7XG4gICAgb3V0bGluZTogMnB4IHNvbGlkIHZhcigtLWJ1dHRvbi0xLCAkYWN0aXZlLWJsdWUpO1xuICAgIG91dGxpbmUtb2Zmc2V0OiAxcHg7XG4gIH1cbn1cblxuLnN1Ym1lbnUtaWNvbi13cmFwIHtcbiAgZGlzcGxheTogZmxleDtcbiAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAganVzdGlmeS1jb250ZW50OiBjZW50ZXI7XG4gIHdpZHRoOiAxLjM3NXJlbTtcbiAgaGVpZ2h0OiAxLjM3NXJlbTtcbiAgZmxleC1zaHJpbms6IDA7XG59XG5cbi5zdWJtZW51LWljb24ge1xuICBmb250LXNpemU6IDFyZW07XG4gIHdpZHRoOiAxcmVtO1xuICBoZWlnaHQ6IDFyZW07XG4gIGNvbG9yOiB2YXIoLS10aGVtZS0xLWljb24tMSk7XG4gIG9wYWNpdHk6IDAuNTU7XG4gIHRyYW5zaXRpb246IGFsbCAwLjJzICRlYXNlO1xufVxuXG4uc3VibWVudS1idWxsZXQge1xuICB3aWR0aDogNXB4O1xuICBoZWlnaHQ6IDVweDtcbiAgYm9yZGVyLXJhZGl1czogNTAlO1xuICBiYWNrZ3JvdW5kOiByZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMzUpO1xuICBmbGV4LXNocmluazogMDtcbiAgbWFyZ2luOiAwIDAuMzc1cmVtO1xuICB0cmFuc2l0aW9uOiBhbGwgMC4ycyAkZWFzZTtcbn1cblxuLnN1Ym1lbnUtbGFiZWwge1xuICBmb250LXdlaWdodDogNTAwO1xuICBmb250LXNpemU6IDAuODEyNXJlbTtcbiAgd2hpdGUtc3BhY2U6IG5vd3JhcDtcbiAgb3ZlcmZsb3c6IGhpZGRlbjtcbiAgdGV4dC1vdmVyZmxvdzogZWxsaXBzaXM7XG4gIGxpbmUtaGVpZ2h0OiAxLjQ7XG4gIGxldHRlci1zcGFjaW5nOiAwLjAxZW07XG59XG5cbi8vIMOiwpTCgMOiwpTCgMOiwpTCgCBGb290ZXIgw6LClMKAw6LClMKAw6LClMKAXG4uc2lkZS1ib3R0b20ge1xuICBwYWRkaW5nOiAwLjc1cmVtO1xuICBib3JkZXItdG9wOiAxcHggc29saWQgcmdiYSgyNTUsIDI1NSwgMjU1LCAwLjA0KTtcbn1cblxuLmFwcC12ZXJzaW9uIHtcbiAgY29sb3I6IHZhcigtLXRoZW1lLTEtdGV4dC0yKTtcbiAgb3BhY2l0eTogMC4zO1xuICB0ZXh0LWFsaWduOiBjZW50ZXI7XG4gIGZvbnQtc2l6ZTogMC42MjVyZW07XG4gIG1hcmdpbjogMDtcbiAgbGluZS1oZWlnaHQ6IDEuNTtcbiAgLXdlYmtpdC11c2VyLXNlbGVjdDogbm9uZTtcbiAgdXNlci1zZWxlY3Q6IG5vbmU7XG4gIHRyYW5zaXRpb246IG9wYWNpdHkgMC4ycyAkZWFzZTtcbiAgJjpob3ZlciB7IG9wYWNpdHk6IDAuNTsgfVxufVxuXG4udmVyc2lvbi1sYWJlbCB7XG4gIGRpc3BsYXk6IGJsb2NrO1xuICBmb250LXdlaWdodDogNjAwO1xuICBsZXR0ZXItc3BhY2luZzogMC4wNGVtO1xufVxuXG4uY29weXJpZ2h0IHtcbiAgZGlzcGxheTogYmxvY2s7XG4gIG9wYWNpdHk6IDAuNztcbiAgbWFyZ2luLXRvcDogMXB4O1xufVxuXG4vLyDDosKUwoDDosKUwoDDosKUwoAgQ29sbGFwc2VkIFNpZGViYXIgw6LClMKAw6LClMKAw6LClMKAXG4uYXBwLXNpZGUtbmF2LmNvbGxhcHNlZCB7XG4gIHdpZHRoOiAzLjc1cmVtO1xuXG4gIC5zaWRlLXRvcCB7XG4gICAgcGFkZGluZzogMCAwLjVyZW07XG4gICAganVzdGlmeS1jb250ZW50OiBjZW50ZXI7XG4gIH1cblxuICAubG9nby13cmFwIHsganVzdGlmeS1jb250ZW50OiBsZWZ0OyB9XG5cbiAgLmNvbGxhcHNlLXRvZ2dsZSB7XG4gICAgcG9zaXRpb246IGFic29sdXRlO1xuICAgIHJpZ2h0OiAwLjM3NXJlbTtcbiAgICB0b3A6IDFyZW07XG4gIH1cblxuICAubWVudSB7XG4gICAgcGFkZGluZzogMC4yNXJlbSAwLjM3NXJlbTtcbiAgICBhbGlnbi1pdGVtczogY2VudGVyO1xuICB9XG5cbiAgLm1lbnUtZ3JvdXAge1xuICAgIGJhY2tncm91bmQ6IHRyYW5zcGFyZW50ICFpbXBvcnRhbnQ7XG4gICAgd2lkdGg6IDEwMCU7XG4gICAgZGlzcGxheTogZmxleDtcbiAgICBqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcbiAgfVxuXG4gIC5tZW51LWl0ZW0ge1xuICAgIGp1c3RpZnktY29udGVudDogY2VudGVyO1xuICAgIHBhZGRpbmc6IDAuNXJlbTtcbiAgICB3aWR0aDogMi41cmVtO1xuICAgIGhlaWdodDogMi41cmVtO1xuICAgIGdhcDogMDtcblxuICAgIC8vIFRvb2x0aXBcbiAgICAmOjphZnRlciB7XG4gICAgICBjb250ZW50OiBhdHRyKGRhdGEtdG9vbHRpcCk7XG4gICAgICBwb3NpdGlvbjogYWJzb2x1dGU7XG4gICAgICBsZWZ0OiBjYWxjKDEwMCUgKyAwLjYyNXJlbSk7XG4gICAgICB0b3A6IDUwJTtcbiAgICAgIHRyYW5zZm9ybTogdHJhbnNsYXRlWSgtNTAlKSB0cmFuc2xhdGVYKC02cHgpIHNjYWxlKDAuOTUpO1xuICAgICAgYmFja2dyb3VuZDogdmFyKC0tdGhlbWUtMSwgIzM3NDE1MSk7XG4gICAgICBjb2xvcjogdmFyKC0tdGhlbWUtMS10ZXh0LTEsICNmZmZmZmYpO1xuICAgICAgcGFkZGluZzogMC4zNzVyZW0gMC43NXJlbTtcbiAgICAgIGJvcmRlci1yYWRpdXM6IDAuMzc1cmVtO1xuICAgICAgZm9udC1zaXplOiAwLjgxMjVyZW07XG4gICAgICBmb250LXdlaWdodDogNTAwO1xuICAgICAgbGV0dGVyLXNwYWNpbmc6IDAuMDE1ZW07XG4gICAgICB3aGl0ZS1zcGFjZTogbm93cmFwO1xuICAgICAgcG9pbnRlci1ldmVudHM6IG5vbmU7XG4gICAgICBvcGFjaXR5OiAwO1xuICAgICAgdHJhbnNpdGlvbjogYWxsIDAuMnMgJGVhc2Utc3ByaW5nO1xuICAgICAgei1pbmRleDogMTAwMDtcbiAgICAgIGJveC1zaGFkb3c6IDAgNHB4IDE2cHggcmdiYSgwLCAwLCAwLCAwLjMpO1xuICAgICAgYm9yZGVyOiAxcHggc29saWQgcmdiYSgyNTUsIDI1NSwgMjU1LCAwLjEyKTtcbiAgICB9XG5cbiAgICAmOmhvdmVyOjphZnRlciB7XG4gICAgICBvcGFjaXR5OiAxO1xuICAgICAgdHJhbnNmb3JtOiB0cmFuc2xhdGVZKC01MCUpIHRyYW5zbGF0ZVgoMCkgc2NhbGUoMSk7XG4gICAgfVxuXG4gICAgJjpob3ZlciB7XG4gICAgICB0cmFuc2Zvcm06IG5vbmU7XG4gICAgfVxuICB9XG5cbiAgLm1lbnUtbGFiZWwsXG4gIC5ncm91cC1jaGV2cm9uLFxuICAuc3VibWVudS1saXN0IHtcbiAgICBkaXNwbGF5OiBub25lICFpbXBvcnRhbnQ7XG4gIH1cblxuICAubWVudS1pY29uLXdyYXAge1xuICAgIHdpZHRoOiAxLjg3NXJlbTtcbiAgICBoZWlnaHQ6IDEuODc1cmVtO1xuICB9XG5cbiAgLnNpZGUtYm90dG9tIHsgZGlzcGxheTogbm9uZTsgfVxufVxuXG4vLyDDosKUwoDDosKUwoDDosKUwoAgTW9iaWxlIERyYXdlciAmIEJhY2tkcm9wIMOiwpTCgMOiwpTCgMOiwpTCgFxuLm1vYmlsZS1uYXYtYmFja2Ryb3Age1xuICBwb3NpdGlvbjogZml4ZWQ7XG4gIGluc2V0OiAwO1xuICBiYWNrZ3JvdW5kOiByZ2JhKDE1LCAyMywgNDIsIDAuNzIpO1xuICAtd2Via2l0LWJhY2tkcm9wLWZpbHRlcjogYmx1cig0cHgpO1xuICBiYWNrZHJvcC1maWx0ZXI6IGJsdXIoNHB4KTtcbiAgei1pbmRleDogMTA0MDtcbiAgYW5pbWF0aW9uOiBiYWNrZHJvcEZhZGVJbiAwLjI1cyAkZWFzZS1vdXQgZm9yd2FyZHM7XG59XG5cbkBrZXlmcmFtZXMgYmFja2Ryb3BGYWRlSW4ge1xuICBmcm9tIHsgb3BhY2l0eTogMDsgfVxuICB0byB7IG9wYWNpdHk6IDE7IH1cbn1cblxuLm1vYmlsZS1jbG9zZS1idG4ge1xuICBkaXNwbGF5OiBub25lICFpbXBvcnRhbnQ7XG4gIHdpZHRoOiA0NHB4ICFpbXBvcnRhbnQ7XG4gIGhlaWdodDogNDRweCAhaW1wb3J0YW50O1xuICBtaW4td2lkdGg6IDQ0cHggIWltcG9ydGFudDtcbiAgbWluLWhlaWdodDogNDRweCAhaW1wb3J0YW50O1xuICBhbGlnbi1pdGVtczogY2VudGVyO1xuICBqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcbiAgYm9yZGVyLXJhZGl1czogNTAlO1xuICBiYWNrZ3JvdW5kOiByZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMDgpO1xuICBib3JkZXI6IG5vbmU7XG4gIGN1cnNvcjogcG9pbnRlcjtcbiAgcGFkZGluZzogMDtcbiAgZmxleC1zaHJpbms6IDA7XG4gIHRyYW5zaXRpb246IGFsbCAwLjJzICRlYXNlO1xuXG4gIC5jbG9zZS1pY29uIHtcbiAgICBmb250LXNpemU6IDEuMzVyZW07XG4gICAgd2lkdGg6IDEuMzVyZW07XG4gICAgaGVpZ2h0OiAxLjM1cmVtO1xuICAgIGNvbG9yOiB2YXIoLS10aGVtZS0xLXRleHQtMSwgI2ZmZmZmZik7XG4gICAgb3BhY2l0eTogMC44NTtcbiAgICB0cmFuc2l0aW9uOiBvcGFjaXR5IDAuMnMgJGVhc2U7XG4gIH1cblxuICAmOmhvdmVyLCAmOmFjdGl2ZSB7XG4gICAgYmFja2dyb3VuZDogcmdiYSgyNTUsIDI1NSwgMjU1LCAwLjE2KTtcbiAgICAuY2xvc2UtaWNvbiB7IG9wYWNpdHk6IDE7IH1cbiAgfVxufVxuXG4uZGVza3RvcC10b2dnbGUge1xuICBkaXNwbGF5OiBmbGV4O1xufVxuXG4vLyDDosKUwoDDosKUwoDDosKUwoAgUmVzcG9uc2l2ZSAoU21hbGwgTGFwdG9wcyA5OTNweCAtIDEzNjZweCkgw6LClMKAw6LClMKAw6LClMKAXG5AbWVkaWEgKG1pbi13aWR0aDogOTkzcHgpIGFuZCAobWF4LXdpZHRoOiAxMzY2cHgpIHtcbiAgLmluc3RpdHV0ZS1sb2dvLWV4cGFuZGVkIHtcbiAgICBtYXgtd2lkdGg6IDguNXJlbTtcbiAgfVxuICAubWVudS1pdGVtIHtcbiAgICBwYWRkaW5nOiAwLjVyZW0gMC42MjVyZW07XG4gICAgZ2FwOiAwLjVyZW07XG4gIH1cbiAgLnN1Ym1lbnUtaXRlbSB7XG4gICAgcGFkZGluZzogMC4zNzVyZW0gMC42MjVyZW0gMC4zNzVyZW0gY2FsYygwLjYyNXJlbSArIDI0cHgpO1xuICB9XG59XG5cbi8vIMOiwpTCgMOiwpTCgMOiwpTCgCBSZXNwb25zaXZlIChNb2JpbGUgJiBUYWJsZXQgPD0gOTkycHgpIMOiwpTCgMOiwpTCgMOiwpTCgFxuQG1lZGlhIChtYXgtd2lkdGg6IDk5MnB4KSB7XG4gIC5kZXNrdG9wLXRvZ2dsZSB7XG4gICAgZGlzcGxheTogbm9uZSAhaW1wb3J0YW50O1xuICB9XG5cbiAgLm1vYmlsZS1jbG9zZS1idG4ge1xuICAgIGRpc3BsYXk6IGZsZXggIWltcG9ydGFudDtcbiAgfVxuXG4gIC5hcHAtc2lkZS1uYXYge1xuICAgIHBvc2l0aW9uOiBmaXhlZDtcbiAgICBsZWZ0OiAwO1xuICAgIHRvcDogMDtcbiAgICBib3R0b206IDA7XG4gICAgaGVpZ2h0OiAxMDB2aDtcbiAgICBoZWlnaHQ6IDEwMGR2aDtcbiAgICB3aWR0aDogbWluKDE4LjVyZW0sIDg1dncpICFpbXBvcnRhbnQ7XG4gICAgei1pbmRleDogMTA1MDtcbiAgICBiYWNrZ3JvdW5kOiB2YXIoLS10aGVtZS0xKTtcbiAgICBib3gtc2hhZG93OiA0cHggMCAyNHB4IHJnYmEoMCwgMCwgMCwgMC40KTtcbiAgICBib3JkZXItcmlnaHQ6IDFweCBzb2xpZCByZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMDgpO1xuICAgIHRyYW5zZm9ybTogdHJhbnNsYXRlWCgtMTAwJSk7XG4gICAgdHJhbnNpdGlvbjogdHJhbnNmb3JtIDAuMjhzICRlYXNlLW91dDtcbiAgICBkaXNwbGF5OiBmbGV4O1xuICAgIGZsZXgtZGlyZWN0aW9uOiBjb2x1bW47XG4gICAgdG91Y2gtYWN0aW9uOiBwYW4teTtcbiAgfVxuXG4gIC5hcHAtc2lkZS1uYXYubW9iaWxlLW9wZW4ge1xuICAgIHRyYW5zZm9ybTogdHJhbnNsYXRlWCgwKSAhaW1wb3J0YW50O1xuICB9XG5cbiAgLnNpZGUtdG9wIHtcbiAgICBwYWRkaW5nOiAwLjc1cmVtIDFyZW07XG4gICAgaGVpZ2h0OiA0cmVtO1xuICAgIG1pbi1oZWlnaHQ6IDRyZW07XG4gICAganVzdGlmeS1jb250ZW50OiBzcGFjZS1iZXR3ZWVuO1xuICAgIGJvcmRlci1ib3R0b206IDFweCBzb2xpZCByZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMDgpO1xuICB9XG5cbiAgLmxvZ28td3JhcCB7XG4gICAganVzdGlmeS1jb250ZW50OiBmbGV4LXN0YXJ0O1xuICB9XG5cbiAgLmluc3RpdHV0ZS1sb2dvLWV4cGFuZGVkIHtcbiAgICBkaXNwbGF5OiBibG9jayAhaW1wb3J0YW50O1xuICAgIG1heC13aWR0aDogMTByZW07XG4gICAgbWF4LWhlaWdodDogMi4yNXJlbTtcbiAgfVxuXG4gIC5pbnN0aXR1dGUtbG9nby1jb2xsYXBzZWQge1xuICAgIGRpc3BsYXk6IG5vbmUgIWltcG9ydGFudDtcbiAgfVxuXG4gIC5tZW51IHtcbiAgICBwYWRkaW5nOiAwLjc1cmVtIDAuNzVyZW07XG4gICAgcGFkZGluZy1ib3R0b206IGNhbGMoMS41cmVtICsgZW52KHNhZmUtYXJlYS1pbnNldC1ib3R0b20sIDBweCkpO1xuICAgIGFsaWduLWl0ZW1zOiBzdHJldGNoO1xuICAgIGZsZXg6IDEgMSBhdXRvO1xuICAgIG92ZXJmbG93LXk6IGF1dG87XG4gICAgLXdlYmtpdC1vdmVyZmxvdy1zY3JvbGxpbmc6IHRvdWNoO1xuICAgIG92ZXJzY3JvbGwtYmVoYXZpb3I6IGNvbnRhaW47XG4gIH1cblxuICAubWVudS1pdGVtIHtcbiAgICBqdXN0aWZ5LWNvbnRlbnQ6IGZsZXgtc3RhcnQ7XG4gICAgbWluLWhlaWdodDogNDhweDsgLyogU3RhbmRhcmQgNDhweCB0b3VjaCB0YXJnZXQgKi9cbiAgICBwYWRkaW5nOiAwLjc1cmVtIDFyZW07XG4gICAgbWFyZ2luLWJvdHRvbTogMC4yNXJlbTtcbiAgICB3aWR0aDogMTAwJTtcbiAgICBoZWlnaHQ6IGF1dG87XG4gICAgZ2FwOiAwLjg3NXJlbTtcbiAgICBib3JkZXItcmFkaXVzOiAwLjYyNXJlbTtcblxuICAgICY6OmFmdGVyIHtcbiAgICAgIGRpc3BsYXk6IG5vbmUgIWltcG9ydGFudDtcbiAgICB9XG4gIH1cblxuICAuc3VibWVudS1pdGVtIHtcbiAgICBtaW4taGVpZ2h0OiA0NHB4OyAvKiBBY2Nlc3NpYmxlIHRvdWNoIHRhcmdldCAqL1xuICAgIHBhZGRpbmc6IDAuNjI1cmVtIDFyZW0gMC42MjVyZW0gY2FsYygxcmVtICsgMjRweCk7XG4gICAgbWFyZ2luLWJvdHRvbTogMC4xMjVyZW07XG4gICAgYm9yZGVyLXJhZGl1czogMC41cmVtO1xuXG4gICAgLnN1Ym1lbnUtbGFiZWwge1xuICAgICAgZm9udC1zaXplOiAwLjg3NXJlbTtcbiAgICB9XG4gIH1cblxuICAubWVudS1pY29uLXdyYXAge1xuICAgIHdpZHRoOiAyLjI1cmVtO1xuICAgIGhlaWdodDogMi4yNXJlbTtcbiAgfVxuXG4gIC5tZW51LWxhYmVsIHtcbiAgICBkaXNwbGF5OiBibG9jayAhaW1wb3J0YW50O1xuICAgIGZvbnQtc2l6ZTogMC45Mzc1cmVtO1xuICAgIGZvbnQtd2VpZ2h0OiA1MDA7XG4gIH1cblxuICAuc2lkZS1ib3R0b20ge1xuICAgIGRpc3BsYXk6IGJsb2NrICFpbXBvcnRhbnQ7XG4gICAgcGFkZGluZzogMXJlbSAxcmVtIGNhbGMoMS4yNXJlbSArIGVudihzYWZlLWFyZWEtaW5zZXQtYm90dG9tLCAwcHgpKSAxcmVtO1xuICAgIGJvcmRlci10b3A6IDFweCBzb2xpZCByZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMDYpO1xuICAgIGZsZXgtc2hyaW5rOiAwO1xuICB9XG59XG4iXSwic291cmNlUm9vdCI6IiJ9 */"]
    });
  }
}

/***/ }),

/***/ 4105:
/*!**********************************************************************!*\
  !*** ./src/app/shared/components/top-sticky/top-sticky.component.ts ***!
  \**********************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   TopStickyComponent: () => (/* binding */ TopStickyComponent)
/* harmony export */ });
/* harmony import */ var _angular_common__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @angular/common */ 316);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @angular/core */ 7580);


const _c0 = ["*"];
class TopStickyComponent {
  static {
    this.ɵfac = function TopStickyComponent_Factory(t) {
      return new (t || TopStickyComponent)();
    };
  }
  static {
    this.ɵcmp = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵdefineComponent"]({
      type: TopStickyComponent,
      selectors: [["app-top-sticky"]],
      standalone: true,
      features: [_angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵStandaloneFeature"]],
      ngContentSelectors: _c0,
      decls: 2,
      vars: 0,
      consts: [[1, "top-sticky"]],
      template: function TopStickyComponent_Template(rf, ctx) {
        if (rf & 1) {
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵprojectionDef"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementStart"](0, "div", 0);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵprojection"](1);
          _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵelementEnd"]();
        }
      },
      dependencies: [_angular_common__WEBPACK_IMPORTED_MODULE_1__.CommonModule],
      styles: ["[_nghost-%COMP%] {\n  display: block;\n  position: sticky;\n  top: 0;\n  z-index: 100;\n}\n\n.top-sticky[_ngcontent-%COMP%] {\n  position: sticky;\n  top: 0;\n  z-index: 100;\n  background: var(--bg-1, #fff);\n  padding: 0.75rem 1rem;\n  border-bottom: 0.0625rem solid rgba(0, 0, 0, 0.08);\n  box-shadow: 0 0.25rem 1rem rgba(0, 0, 0, 0.1);\n  backdrop-filter: blur(0.75rem);\n  transition: box-shadow 0.25s cubic-bezier(0.4, 0, 0.2, 1), background 0.25s cubic-bezier(0.4, 0, 0.2, 1);\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 1rem;\n  flex-wrap: wrap;\n}\n.top-sticky[_ngcontent-%COMP%]   .sticky-left[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  gap: 0.75rem;\n  flex: 1;\n  min-width: 0;\n}\n.top-sticky[_ngcontent-%COMP%]   .sticky-right[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  gap: 0.5rem;\n  flex-shrink: 0;\n}\n.top-sticky[_ngcontent-%COMP%]   .sticky-title[_ngcontent-%COMP%] {\n  font-size: 1.125rem;\n  font-weight: 700;\n  color: var(--theme-3-text-1, #1e293b);\n  letter-spacing: -0.01em;\n  margin: 0;\n}\n.top-sticky[_ngcontent-%COMP%]   .breadcrumb[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  gap: 0.375rem;\n  font-size: 0.8125rem;\n  color: rgba(0, 0, 0, 0.55);\n}\n.top-sticky[_ngcontent-%COMP%]   .breadcrumb[_ngcontent-%COMP%]   a[_ngcontent-%COMP%] {\n  color: var(--button-1, #6366f1);\n  text-decoration: none;\n  transition: opacity 0.2s cubic-bezier(0.4, 0, 0.2, 1);\n}\n.top-sticky[_ngcontent-%COMP%]   .breadcrumb[_ngcontent-%COMP%]   a[_ngcontent-%COMP%]:hover {\n  opacity: 0.75;\n  text-decoration: underline;\n  text-underline-offset: 0.125rem;\n}\n.top-sticky[_ngcontent-%COMP%]   .breadcrumb[_ngcontent-%COMP%]   .separator[_ngcontent-%COMP%] {\n  color: rgba(0, 0, 0, 0.3);\n}\n.top-sticky[_ngcontent-%COMP%]   button[_ngcontent-%COMP%], .top-sticky[_ngcontent-%COMP%]   .btn[_ngcontent-%COMP%] {\n  transition: background 0.2s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.2s cubic-bezier(0.4, 0, 0.2, 1), transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);\n}\n.top-sticky[_ngcontent-%COMP%]   button[_ngcontent-%COMP%]:hover, .top-sticky[_ngcontent-%COMP%]   .btn[_ngcontent-%COMP%]:hover {\n  transform: translateY(-0.0625rem);\n}\n\n.top-sticky.dark[_ngcontent-%COMP%] {\n  background: var(--theme-1, #1e293b);\n  border-bottom-color: rgba(255, 255, 255, 0.08);\n}\n.top-sticky.dark[_ngcontent-%COMP%]   .sticky-title[_ngcontent-%COMP%] {\n  color: #fff;\n}\n.top-sticky.dark[_ngcontent-%COMP%]   .muted[_ngcontent-%COMP%] {\n  color: rgba(255, 255, 255, 0.7);\n}\n\n.heading-lg[_ngcontent-%COMP%] {\n  font-size: 1.25rem;\n  font-weight: 700;\n}\n\n.muted[_ngcontent-%COMP%] {\n  color: rgba(0, 0, 0, 0.55);\n}\n/*# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIndlYnBhY2s6Ly8uL3NyYy9hcHAvc2hhcmVkL2NvbXBvbmVudHMvdG9wLXN0aWNreS90b3Atc3RpY2t5LmNvbXBvbmVudC5zY3NzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiJBQU9BO0VBQ0UsY0FBQTtFQUNBLGdCQUFBO0VBQ0EsTUFBQTtFQUNBLFlBQUE7QUFORjs7QUFTQTtFQUNFLGdCQUFBO0VBQ0EsTUFBQTtFQUNBLFlBQUE7RUFDQSw2QkFBQTtFQUNBLHFCQUFBO0VBQ0Esa0RBQUE7RUFDQSw2Q0FoQmM7RUFrQmQsOEJBQUE7RUFDQSx3R0FBQTtFQUdBLGFBQUE7RUFDQSxtQkFBQTtFQUNBLDhCQUFBO0VBQ0EsU0FBQTtFQUNBLGVBQUE7QUFSRjtBQVdFO0VBQ0UsYUFBQTtFQUNBLG1CQUFBO0VBQ0EsWUFBQTtFQUNBLE9BQUE7RUFDQSxZQUFBO0FBVEo7QUFZRTtFQUNFLGFBQUE7RUFDQSxtQkFBQTtFQUNBLFdBQUE7RUFDQSxjQUFBO0FBVko7QUFjRTtFQUNFLG1CQUFBO0VBQ0EsZ0JBQUE7RUFDQSxxQ0FBQTtFQUNBLHVCQUFBO0VBQ0EsU0FBQTtBQVpKO0FBZ0JFO0VBQ0UsYUFBQTtFQUNBLG1CQUFBO0VBQ0EsYUFBQTtFQUNBLG9CQUFBO0VBQ0EsMEJBQUE7QUFkSjtBQWdCSTtFQUNFLCtCQUFBO0VBQ0EscUJBQUE7RUFDQSxxREFBQTtBQWROO0FBZ0JNO0VBQ0UsYUFBQTtFQUNBLDBCQUFBO0VBQ0EsK0JBQUE7QUFkUjtBQWtCSTtFQUNFLHlCQUFBO0FBaEJOO0FBcUJFO0VBQ0UsbUpBQUE7QUFuQko7QUFxQkk7RUFDRSxpQ0FBQTtBQW5CTjs7QUF5QkE7RUFDRSxtQ0FBQTtFQUNBLDhDQUFBO0FBdEJGO0FBd0JFO0VBQ0UsV0FBQTtBQXRCSjtBQXlCRTtFQUNFLCtCQUFBO0FBdkJKOztBQTRCQTtFQUNFLGtCQUFBO0VBQ0EsZ0JBQUE7QUF6QkY7O0FBNEJBO0VBQ0UsMEJBQUE7QUF6QkYiLCJzb3VyY2VzQ29udGVudCI6WyIvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuLy8gU2hhcmVkIMOiwoDCkyBUb3AgU3RpY2t5IENvbXBvbmVudCAodjIpXG4vLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4kZWFzZTogY3ViaWMtYmV6aWVyKDAuNCwgMCwgMC4yLCAxKTtcbiRzaGFkb3ctc3RpY2t5OiAwIDAuMjVyZW0gMXJlbSByZ2JhKDAsMCwwLDAuMSk7XG5cbjpob3N0IHtcbiAgZGlzcGxheTogYmxvY2s7XG4gIHBvc2l0aW9uOiBzdGlja3k7XG4gIHRvcDogMDtcbiAgei1pbmRleDogMTAwO1xufVxuXG4udG9wLXN0aWNreSB7XG4gIHBvc2l0aW9uOiBzdGlja3k7XG4gIHRvcDogMDtcbiAgei1pbmRleDogMTAwO1xuICBiYWNrZ3JvdW5kOiB2YXIoLS1iZy0xLCAjZmZmKTtcbiAgcGFkZGluZzogMC43NXJlbSAxcmVtO1xuICBib3JkZXItYm90dG9tOiAwLjA2MjVyZW0gc29saWQgcmdiYSgwLDAsMCwwLjA4KTtcbiAgYm94LXNoYWRvdzogJHNoYWRvdy1zdGlja3k7XG4gIC13ZWJraXQtYmFja2Ryb3AtZmlsdGVyOiBibHVyKDAuNzVyZW0pO1xuICBiYWNrZHJvcC1maWx0ZXI6IGJsdXIoMC43NXJlbSk7XG4gIHRyYW5zaXRpb246IGJveC1zaGFkb3cgMC4yNXMgJGVhc2UsIGJhY2tncm91bmQgMC4yNXMgJGVhc2U7XG5cbiAgLy8gRmxleCBsYXlvdXQgZm9yIGNvbnRlbnRcbiAgZGlzcGxheTogZmxleDtcbiAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAganVzdGlmeS1jb250ZW50OiBzcGFjZS1iZXR3ZWVuO1xuICBnYXA6IDFyZW07XG4gIGZsZXgtd3JhcDogd3JhcDtcblxuICAvLyBTdXBwb3J0IGZvciBsZWZ0L3JpZ2h0IHNlY3Rpb25zXG4gIC5zdGlja3ktbGVmdCB7XG4gICAgZGlzcGxheTogZmxleDtcbiAgICBhbGlnbi1pdGVtczogY2VudGVyO1xuICAgIGdhcDogMC43NXJlbTtcbiAgICBmbGV4OiAxO1xuICAgIG1pbi13aWR0aDogMDtcbiAgfVxuXG4gIC5zdGlja3ktcmlnaHQge1xuICAgIGRpc3BsYXk6IGZsZXg7XG4gICAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAgICBnYXA6IDAuNXJlbTtcbiAgICBmbGV4LXNocmluazogMDtcbiAgfVxuXG4gIC8vIFRpdGxlIHN0eWxpbmdcbiAgLnN0aWNreS10aXRsZSB7XG4gICAgZm9udC1zaXplOiAxLjEyNXJlbTtcbiAgICBmb250LXdlaWdodDogNzAwO1xuICAgIGNvbG9yOiB2YXIoLS10aGVtZS0zLXRleHQtMSwgIzFlMjkzYik7XG4gICAgbGV0dGVyLXNwYWNpbmc6IC0wLjAxZW07XG4gICAgbWFyZ2luOiAwO1xuICB9XG5cbiAgLy8gQnJlYWRjcnVtYiBzdXBwb3J0XG4gIC5icmVhZGNydW1iIHtcbiAgICBkaXNwbGF5OiBmbGV4O1xuICAgIGFsaWduLWl0ZW1zOiBjZW50ZXI7XG4gICAgZ2FwOiAwLjM3NXJlbTtcbiAgICBmb250LXNpemU6IDAuODEyNXJlbTtcbiAgICBjb2xvcjogcmdiYSgwLDAsMCwwLjU1KTtcblxuICAgIGEge1xuICAgICAgY29sb3I6IHZhcigtLWJ1dHRvbi0xLCAjNjM2NmYxKTtcbiAgICAgIHRleHQtZGVjb3JhdGlvbjogbm9uZTtcbiAgICAgIHRyYW5zaXRpb246IG9wYWNpdHkgMC4ycyAkZWFzZTtcblxuICAgICAgJjpob3ZlciB7XG4gICAgICAgIG9wYWNpdHk6IDAuNzU7XG4gICAgICAgIHRleHQtZGVjb3JhdGlvbjogdW5kZXJsaW5lO1xuICAgICAgICB0ZXh0LXVuZGVybGluZS1vZmZzZXQ6IDAuMTI1cmVtO1xuICAgICAgfVxuICAgIH1cblxuICAgIC5zZXBhcmF0b3Ige1xuICAgICAgY29sb3I6IHJnYmEoMCwwLDAsMC4zKTtcbiAgICB9XG4gIH1cblxuICAvLyBBY3Rpb24gYnV0dG9uc1xuICBidXR0b24sIC5idG4ge1xuICAgIHRyYW5zaXRpb246IGJhY2tncm91bmQgMC4ycyAkZWFzZSwgYm94LXNoYWRvdyAwLjJzICRlYXNlLCB0cmFuc2Zvcm0gMC4ycyAkZWFzZTtcblxuICAgICY6aG92ZXIge1xuICAgICAgdHJhbnNmb3JtOiB0cmFuc2xhdGVZKC0wLjA2MjVyZW0pO1xuICAgIH1cbiAgfVxufVxuXG4vLyBEYXJrIHZhcmlhbnRcbi50b3Atc3RpY2t5LmRhcmsge1xuICBiYWNrZ3JvdW5kOiB2YXIoLS10aGVtZS0xLCAjMWUyOTNiKTtcbiAgYm9yZGVyLWJvdHRvbS1jb2xvcjogcmdiYSgyNTUsMjU1LDI1NSwwLjA4KTtcblxuICAuc3RpY2t5LXRpdGxlIHtcbiAgICBjb2xvcjogI2ZmZjtcbiAgfVxuXG4gIC5tdXRlZCB7XG4gICAgY29sb3I6IHJnYmEoMjU1LDI1NSwyNTUsMC43KTtcbiAgfVxufVxuXG4vLyBVdGlsaXR5IGNsYXNzZXNcbi5oZWFkaW5nLWxnIHtcbiAgZm9udC1zaXplOiAxLjI1cmVtO1xuICBmb250LXdlaWdodDogNzAwO1xufVxuXG4ubXV0ZWQge1xuICBjb2xvcjogcmdiYSgwLDAsMCwwLjU1KTtcbn1cbiJdLCJzb3VyY2VSb290IjoiIn0= */"]
    });
  }
}

/***/ }),

/***/ 6727:
/*!**************************************************************************!*\
  !*** ./src/app/shared/components/unauthorized/unauthorized.component.ts ***!
  \**************************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   UnauthorizedComponent: () => (/* binding */ UnauthorizedComponent)
/* harmony export */ });
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @angular/core */ 7580);
/* harmony import */ var _angular_common__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @angular/common */ 316);
/* harmony import */ var _angular_router__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @angular/router */ 5072);
/* harmony import */ var _home_service_auth_service__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../../../home/service/auth.service */ 2241);
/* harmony import */ var _angular_material_button__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @angular/material/button */ 4175);
/* harmony import */ var _angular_material_icon__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @angular/material/icon */ 3840);






class UnauthorizedComponent {
  constructor(location, router, authService) {
    this.location = location;
    this.router = router;
    this.authService = authService;
  }
  goHome() {
    this.authService.logout();
    this.router.navigate(['/']);
  }
  goBack() {
    this.location.back();
  }
  static {
    this.ɵfac = function UnauthorizedComponent_Factory(t) {
      return new (t || UnauthorizedComponent)(_angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵdirectiveInject"](_angular_common__WEBPACK_IMPORTED_MODULE_2__.Location), _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵdirectiveInject"](_angular_router__WEBPACK_IMPORTED_MODULE_3__.Router), _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵdirectiveInject"](_home_service_auth_service__WEBPACK_IMPORTED_MODULE_0__.AuthService));
    };
  }
  static {
    this.ɵcmp = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵdefineComponent"]({
      type: UnauthorizedComponent,
      selectors: [["app-unauthorized"]],
      decls: 25,
      vars: 0,
      consts: [[1, "unauthorized-page"], [1, "card"], [1, "icon-wrapper"], [1, "icon-bg"], [1, "icon"], [1, "subtitle"], [1, "actions"], ["mat-stroked-button", "", 1, "btn-home", 3, "click"], ["mat-flat-button", "", 1, "btn-back", 3, "click"], [1, "help"], [1, "help-icon"]],
      template: function UnauthorizedComponent_Template(rf, ctx) {
        if (rf & 1) {
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](0, "div", 0)(1, "div", 1)(2, "div", 2);
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelement"](3, "div", 3);
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](4, "div", 4)(5, "mat-icon");
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](6, "shield");
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]()()();
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](7, "h1");
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](8, "Access Denied");
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](9, "p", 5);
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](10, "You don't have permission to view this page.");
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](11, "div", 6)(12, "button", 7);
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵlistener"]("click", function UnauthorizedComponent_Template_button_click_12_listener() {
            return ctx.goHome();
          });
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](13, "mat-icon");
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](14, "home");
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](15, " Go Home ");
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](16, "button", 8);
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵlistener"]("click", function UnauthorizedComponent_Template_button_click_16_listener() {
            return ctx.goBack();
          });
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](17, "mat-icon");
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](18, "arrow_back");
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](19, " Go Back ");
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]()();
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](20, "div", 9)(21, "mat-icon", 10);
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](22, "info");
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]();
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementStart"](23, "p");
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵtext"](24, "If you believe this is a mistake, contact your administrator or request access.");
          _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵelementEnd"]()()()();
        }
      },
      dependencies: [_angular_material_button__WEBPACK_IMPORTED_MODULE_4__.MatButton, _angular_material_icon__WEBPACK_IMPORTED_MODULE_5__.MatIcon],
      styles: [".unauthorized-page[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  min-height: calc(100vh - 7.5rem);\n  padding: 2rem;\n  background: linear-gradient(135deg, var(--bg-2, #f8fafc) 0%, var(--bg-1, #ffffff) 100%);\n}\n\n.unauthorized-page[_ngcontent-%COMP%]   .card[_ngcontent-%COMP%] {\n  max-width: 28rem;\n  width: 100%;\n  background: var(--bg-1, #fff);\n  border-radius: 1rem;\n  box-shadow: 0 8px 32px rgba(18, 38, 63, 0.08), 0 0 0 1px var(--theme-3-border, rgba(0, 0, 0, 0.04));\n  padding: 2.5rem 2rem;\n  text-align: center;\n  position: relative;\n  overflow: hidden;\n}\n\n.unauthorized-page[_ngcontent-%COMP%]   .card[_ngcontent-%COMP%]::before {\n  content: \"\";\n  position: absolute;\n  top: 0;\n  left: 0;\n  right: 0;\n  height: 4px;\n  background: linear-gradient(90deg, #ef4444 0%, #f97316 50%, #eab308 100%);\n}\n\n.unauthorized-page[_ngcontent-%COMP%]   .icon-wrapper[_ngcontent-%COMP%] {\n  position: relative;\n  width: 5rem;\n  height: 5rem;\n  margin: 0 auto 1.25rem;\n}\n\n.unauthorized-page[_ngcontent-%COMP%]   .icon-bg[_ngcontent-%COMP%] {\n  position: absolute;\n  inset: 0;\n  border-radius: 50%;\n  background: linear-gradient(135deg, rgba(239, 68, 68, 0.1) 0%, rgba(249, 115, 22, 0.1) 100%);\n  animation: _ngcontent-%COMP%_pulse-ring 2s ease-in-out infinite;\n}\n\n.unauthorized-page[_ngcontent-%COMP%]   .icon[_ngcontent-%COMP%] {\n  position: relative;\n  width: 100%;\n  height: 100%;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  border-radius: 50%;\n  background: linear-gradient(135deg, #ef4444 0%, #f97316 100%);\n  box-shadow: 0 4px 16px rgba(239, 68, 68, 0.3);\n}\n\n.unauthorized-page[_ngcontent-%COMP%]   .icon[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%] {\n  font-size: 2rem;\n  width: 2rem;\n  height: 2rem;\n  color: white;\n}\n\n.unauthorized-page[_ngcontent-%COMP%]   h1[_ngcontent-%COMP%] {\n  margin: 0 0 0.5rem;\n  font-size: 1.5rem;\n  font-weight: 700;\n  color: var(--theme-3-text-1, #1e293b);\n  letter-spacing: -0.02em;\n}\n\n.unauthorized-page[_ngcontent-%COMP%]   .subtitle[_ngcontent-%COMP%] {\n  color: var(--theme-3-text-3, #64748b);\n  font-size: 0.9375rem;\n  line-height: 1.5;\n  margin: 0 0 1.5rem;\n}\n\n.unauthorized-page[_ngcontent-%COMP%]   .actions[_ngcontent-%COMP%] {\n  display: flex;\n  gap: 0.75rem;\n  justify-content: center;\n  margin-bottom: 1.5rem;\n}\n\n.unauthorized-page[_ngcontent-%COMP%]   .btn-home[_ngcontent-%COMP%] {\n  border-radius: 0.625rem;\n  padding: 0.625rem 1.25rem;\n  font-weight: 600;\n  border-color: var(--theme-3-border, #e2e8f0);\n  color: var(--theme-3-text-2, #475569);\n  display: flex;\n  align-items: center;\n  gap: 0.5rem;\n  transition: all 0.2s ease;\n}\n\n.unauthorized-page[_ngcontent-%COMP%]   .btn-home[_ngcontent-%COMP%]:hover {\n  background: var(--bg-2, #f8fafc);\n  border-color: var(--theme-3-text-3, #94a3b8);\n}\n\n.unauthorized-page[_ngcontent-%COMP%]   .btn-home[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%] {\n  font-size: 1.125rem;\n  width: 1.125rem;\n  height: 1.125rem;\n}\n\n.unauthorized-page[_ngcontent-%COMP%]   .btn-back[_ngcontent-%COMP%] {\n  background: var(--button-1) !important;\n  color: var(--button-text-1) !important;\n  border-radius: 0.625rem;\n  padding: 0.625rem 1.25rem;\n  font-weight: 600;\n  display: flex;\n  align-items: center;\n  gap: 0.5rem;\n  box-shadow: 0 2px 8px rgba(99, 102, 241, 0.25);\n  transition: all 0.2s ease;\n}\n\n.unauthorized-page[_ngcontent-%COMP%]   .btn-back[_ngcontent-%COMP%]:hover {\n  box-shadow: 0 4px 16px rgba(99, 102, 241, 0.35);\n  transform: translateY(-1px);\n}\n\n.unauthorized-page[_ngcontent-%COMP%]   .btn-back[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%] {\n  font-size: 1.125rem;\n  width: 1.125rem;\n  height: 1.125rem;\n}\n\n.unauthorized-page[_ngcontent-%COMP%]   .help[_ngcontent-%COMP%] {\n  display: flex;\n  align-items: flex-start;\n  gap: 0.625rem;\n  padding: 1rem;\n  background: var(--bg-2, #f8fafc);\n  border-radius: 0.75rem;\n  text-align: left;\n}\n\n.unauthorized-page[_ngcontent-%COMP%]   .help-icon[_ngcontent-%COMP%] {\n  font-size: 1.125rem;\n  width: 1.125rem;\n  height: 1.125rem;\n  color: var(--theme-3-text-3, #94a3b8);\n  flex-shrink: 0;\n  margin-top: 0.125rem;\n}\n\n.unauthorized-page[_ngcontent-%COMP%]   .help[_ngcontent-%COMP%]   p[_ngcontent-%COMP%] {\n  margin: 0;\n  color: var(--theme-3-text-3, #64748b);\n  font-size: 0.8125rem;\n  line-height: 1.5;\n}\n\n@keyframes _ngcontent-%COMP%_pulse-ring {\n  0%, 100% {\n    transform: scale(1);\n    opacity: 1;\n  }\n  50% {\n    transform: scale(1.1);\n    opacity: 0.6;\n  }\n}\n/*# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIndlYnBhY2s6Ly8uL3NyYy9hcHAvc2hhcmVkL2NvbXBvbmVudHMvdW5hdXRob3JpemVkL3VuYXV0aG9yaXplZC5jb21wb25lbnQuc2NzcyJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFBQTtFQUNFLGFBQUE7RUFDQSxtQkFBQTtFQUNBLHVCQUFBO0VBQ0EsZ0NBQUE7RUFDQSxhQUFBO0VBQ0EsdUZBQUE7QUFDRjs7QUFFQTtFQUNFLGdCQUFBO0VBQ0EsV0FBQTtFQUNBLDZCQUFBO0VBQ0EsbUJBQUE7RUFDQSxtR0FBQTtFQUNBLG9CQUFBO0VBQ0Esa0JBQUE7RUFDQSxrQkFBQTtFQUNBLGdCQUFBO0FBQ0Y7O0FBRUE7RUFDRSxXQUFBO0VBQ0Esa0JBQUE7RUFDQSxNQUFBO0VBQ0EsT0FBQTtFQUNBLFFBQUE7RUFDQSxXQUFBO0VBQ0EseUVBQUE7QUFDRjs7QUFFQTtFQUNFLGtCQUFBO0VBQ0EsV0FBQTtFQUNBLFlBQUE7RUFDQSxzQkFBQTtBQUNGOztBQUVBO0VBQ0Usa0JBQUE7RUFDQSxRQUFBO0VBQ0Esa0JBQUE7RUFDQSw0RkFBQTtFQUNBLDZDQUFBO0FBQ0Y7O0FBRUE7RUFDRSxrQkFBQTtFQUNBLFdBQUE7RUFDQSxZQUFBO0VBQ0EsYUFBQTtFQUNBLG1CQUFBO0VBQ0EsdUJBQUE7RUFDQSxrQkFBQTtFQUNBLDZEQUFBO0VBQ0EsNkNBQUE7QUFDRjs7QUFFQTtFQUNFLGVBQUE7RUFDQSxXQUFBO0VBQ0EsWUFBQTtFQUNBLFlBQUE7QUFDRjs7QUFFQTtFQUNFLGtCQUFBO0VBQ0EsaUJBQUE7RUFDQSxnQkFBQTtFQUNBLHFDQUFBO0VBQ0EsdUJBQUE7QUFDRjs7QUFFQTtFQUNFLHFDQUFBO0VBQ0Esb0JBQUE7RUFDQSxnQkFBQTtFQUNBLGtCQUFBO0FBQ0Y7O0FBRUE7RUFDRSxhQUFBO0VBQ0EsWUFBQTtFQUNBLHVCQUFBO0VBQ0EscUJBQUE7QUFDRjs7QUFFQTtFQUNFLHVCQUFBO0VBQ0EseUJBQUE7RUFDQSxnQkFBQTtFQUNBLDRDQUFBO0VBQ0EscUNBQUE7RUFDQSxhQUFBO0VBQ0EsbUJBQUE7RUFDQSxXQUFBO0VBQ0EseUJBQUE7QUFDRjs7QUFFQTtFQUNFLGdDQUFBO0VBQ0EsNENBQUE7QUFDRjs7QUFFQTtFQUNFLG1CQUFBO0VBQ0EsZUFBQTtFQUNBLGdCQUFBO0FBQ0Y7O0FBRUE7RUFDRSxzQ0FBQTtFQUNBLHNDQUFBO0VBQ0EsdUJBQUE7RUFDQSx5QkFBQTtFQUNBLGdCQUFBO0VBQ0EsYUFBQTtFQUNBLG1CQUFBO0VBQ0EsV0FBQTtFQUNBLDhDQUFBO0VBQ0EseUJBQUE7QUFDRjs7QUFFQTtFQUNFLCtDQUFBO0VBQ0EsMkJBQUE7QUFDRjs7QUFFQTtFQUNFLG1CQUFBO0VBQ0EsZUFBQTtFQUNBLGdCQUFBO0FBQ0Y7O0FBRUE7RUFDRSxhQUFBO0VBQ0EsdUJBQUE7RUFDQSxhQUFBO0VBQ0EsYUFBQTtFQUNBLGdDQUFBO0VBQ0Esc0JBQUE7RUFDQSxnQkFBQTtBQUNGOztBQUVBO0VBQ0UsbUJBQUE7RUFDQSxlQUFBO0VBQ0EsZ0JBQUE7RUFDQSxxQ0FBQTtFQUNBLGNBQUE7RUFDQSxvQkFBQTtBQUNGOztBQUVBO0VBQ0UsU0FBQTtFQUNBLHFDQUFBO0VBQ0Esb0JBQUE7RUFDQSxnQkFBQTtBQUNGOztBQUVBO0VBQ0U7SUFBVyxtQkFBQTtJQUFxQixVQUFBO0VBR2hDO0VBRkE7SUFBTSxxQkFBQTtJQUF1QixZQUFBO0VBTTdCO0FBQ0YiLCJzb3VyY2VzQ29udGVudCI6WyIudW5hdXRob3JpemVkLXBhZ2Uge1xuICBkaXNwbGF5OiBmbGV4O1xuICBhbGlnbi1pdGVtczogY2VudGVyO1xuICBqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcbiAgbWluLWhlaWdodDogY2FsYygxMDB2aCAtIDcuNXJlbSk7XG4gIHBhZGRpbmc6IDJyZW07XG4gIGJhY2tncm91bmQ6IGxpbmVhci1ncmFkaWVudCgxMzVkZWcsIHZhcigtLWJnLTIsICNmOGZhZmMpIDAlLCB2YXIoLS1iZy0xLCAjZmZmZmZmKSAxMDAlKTtcbn1cblxuLnVuYXV0aG9yaXplZC1wYWdlIC5jYXJkIHtcbiAgbWF4LXdpZHRoOiAyOHJlbTtcbiAgd2lkdGg6IDEwMCU7XG4gIGJhY2tncm91bmQ6IHZhcigtLWJnLTEsICNmZmYpO1xuICBib3JkZXItcmFkaXVzOiAxcmVtO1xuICBib3gtc2hhZG93OiAwIDhweCAzMnB4IHJnYmEoMTgsIDM4LCA2MywgMC4wOCksIDAgMCAwIDFweCB2YXIoLS10aGVtZS0zLWJvcmRlciwgcmdiYSgwLDAsMCwwLjA0KSk7XG4gIHBhZGRpbmc6IDIuNXJlbSAycmVtO1xuICB0ZXh0LWFsaWduOiBjZW50ZXI7XG4gIHBvc2l0aW9uOiByZWxhdGl2ZTtcbiAgb3ZlcmZsb3c6IGhpZGRlbjtcbn1cblxuLnVuYXV0aG9yaXplZC1wYWdlIC5jYXJkOjpiZWZvcmUge1xuICBjb250ZW50OiAnJztcbiAgcG9zaXRpb246IGFic29sdXRlO1xuICB0b3A6IDA7XG4gIGxlZnQ6IDA7XG4gIHJpZ2h0OiAwO1xuICBoZWlnaHQ6IDRweDtcbiAgYmFja2dyb3VuZDogbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjZWY0NDQ0IDAlLCAjZjk3MzE2IDUwJSwgI2VhYjMwOCAxMDAlKTtcbn1cblxuLnVuYXV0aG9yaXplZC1wYWdlIC5pY29uLXdyYXBwZXIge1xuICBwb3NpdGlvbjogcmVsYXRpdmU7XG4gIHdpZHRoOiA1cmVtO1xuICBoZWlnaHQ6IDVyZW07XG4gIG1hcmdpbjogMCBhdXRvIDEuMjVyZW07XG59XG5cbi51bmF1dGhvcml6ZWQtcGFnZSAuaWNvbi1iZyB7XG4gIHBvc2l0aW9uOiBhYnNvbHV0ZTtcbiAgaW5zZXQ6IDA7XG4gIGJvcmRlci1yYWRpdXM6IDUwJTtcbiAgYmFja2dyb3VuZDogbGluZWFyLWdyYWRpZW50KDEzNWRlZywgcmdiYSgyMzksNjgsNjgsMC4xKSAwJSwgcmdiYSgyNDksMTE1LDIyLDAuMSkgMTAwJSk7XG4gIGFuaW1hdGlvbjogcHVsc2UtcmluZyAycyBlYXNlLWluLW91dCBpbmZpbml0ZTtcbn1cblxuLnVuYXV0aG9yaXplZC1wYWdlIC5pY29uIHtcbiAgcG9zaXRpb246IHJlbGF0aXZlO1xuICB3aWR0aDogMTAwJTtcbiAgaGVpZ2h0OiAxMDAlO1xuICBkaXNwbGF5OiBmbGV4O1xuICBhbGlnbi1pdGVtczogY2VudGVyO1xuICBqdXN0aWZ5LWNvbnRlbnQ6IGNlbnRlcjtcbiAgYm9yZGVyLXJhZGl1czogNTAlO1xuICBiYWNrZ3JvdW5kOiBsaW5lYXItZ3JhZGllbnQoMTM1ZGVnLCAjZWY0NDQ0IDAlLCAjZjk3MzE2IDEwMCUpO1xuICBib3gtc2hhZG93OiAwIDRweCAxNnB4IHJnYmEoMjM5LDY4LDY4LDAuMyk7XG59XG5cbi51bmF1dGhvcml6ZWQtcGFnZSAuaWNvbiBtYXQtaWNvbiB7XG4gIGZvbnQtc2l6ZTogMnJlbTtcbiAgd2lkdGg6IDJyZW07XG4gIGhlaWdodDogMnJlbTtcbiAgY29sb3I6IHdoaXRlO1xufVxuXG4udW5hdXRob3JpemVkLXBhZ2UgaDEge1xuICBtYXJnaW46IDAgMCAwLjVyZW07XG4gIGZvbnQtc2l6ZTogMS41cmVtO1xuICBmb250LXdlaWdodDogNzAwO1xuICBjb2xvcjogdmFyKC0tdGhlbWUtMy10ZXh0LTEsICMxZTI5M2IpO1xuICBsZXR0ZXItc3BhY2luZzogLTAuMDJlbTtcbn1cblxuLnVuYXV0aG9yaXplZC1wYWdlIC5zdWJ0aXRsZSB7XG4gIGNvbG9yOiB2YXIoLS10aGVtZS0zLXRleHQtMywgIzY0NzQ4Yik7XG4gIGZvbnQtc2l6ZTogMC45Mzc1cmVtO1xuICBsaW5lLWhlaWdodDogMS41O1xuICBtYXJnaW46IDAgMCAxLjVyZW07XG59XG5cbi51bmF1dGhvcml6ZWQtcGFnZSAuYWN0aW9ucyB7XG4gIGRpc3BsYXk6IGZsZXg7XG4gIGdhcDogMC43NXJlbTtcbiAganVzdGlmeS1jb250ZW50OiBjZW50ZXI7XG4gIG1hcmdpbi1ib3R0b206IDEuNXJlbTtcbn1cblxuLnVuYXV0aG9yaXplZC1wYWdlIC5idG4taG9tZSB7XG4gIGJvcmRlci1yYWRpdXM6IDAuNjI1cmVtO1xuICBwYWRkaW5nOiAwLjYyNXJlbSAxLjI1cmVtO1xuICBmb250LXdlaWdodDogNjAwO1xuICBib3JkZXItY29sb3I6IHZhcigtLXRoZW1lLTMtYm9yZGVyLCAjZTJlOGYwKTtcbiAgY29sb3I6IHZhcigtLXRoZW1lLTMtdGV4dC0yLCAjNDc1NTY5KTtcbiAgZGlzcGxheTogZmxleDtcbiAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAgZ2FwOiAwLjVyZW07XG4gIHRyYW5zaXRpb246IGFsbCAwLjJzIGVhc2U7XG59XG5cbi51bmF1dGhvcml6ZWQtcGFnZSAuYnRuLWhvbWU6aG92ZXIge1xuICBiYWNrZ3JvdW5kOiB2YXIoLS1iZy0yLCAjZjhmYWZjKTtcbiAgYm9yZGVyLWNvbG9yOiB2YXIoLS10aGVtZS0zLXRleHQtMywgIzk0YTNiOCk7XG59XG5cbi51bmF1dGhvcml6ZWQtcGFnZSAuYnRuLWhvbWUgbWF0LWljb24ge1xuICBmb250LXNpemU6IDEuMTI1cmVtO1xuICB3aWR0aDogMS4xMjVyZW07XG4gIGhlaWdodDogMS4xMjVyZW07XG59XG5cbi51bmF1dGhvcml6ZWQtcGFnZSAuYnRuLWJhY2sge1xuICBiYWNrZ3JvdW5kOiAgdmFyKC0tYnV0dG9uLTEpICFpbXBvcnRhbnQ7XG4gIGNvbG9yOiB2YXIoLS1idXR0b24tdGV4dC0xKSAhaW1wb3J0YW50O1xuICBib3JkZXItcmFkaXVzOiAwLjYyNXJlbTtcbiAgcGFkZGluZzogMC42MjVyZW0gMS4yNXJlbTtcbiAgZm9udC13ZWlnaHQ6IDYwMDtcbiAgZGlzcGxheTogZmxleDtcbiAgYWxpZ24taXRlbXM6IGNlbnRlcjtcbiAgZ2FwOiAwLjVyZW07XG4gIGJveC1zaGFkb3c6IDAgMnB4IDhweCByZ2JhKDk5LDEwMiwyNDEsMC4yNSk7XG4gIHRyYW5zaXRpb246IGFsbCAwLjJzIGVhc2U7XG59XG5cbi51bmF1dGhvcml6ZWQtcGFnZSAuYnRuLWJhY2s6aG92ZXIge1xuICBib3gtc2hhZG93OiAwIDRweCAxNnB4IHJnYmEoOTksMTAyLDI0MSwwLjM1KTtcbiAgdHJhbnNmb3JtOiB0cmFuc2xhdGVZKC0xcHgpO1xufVxuXG4udW5hdXRob3JpemVkLXBhZ2UgLmJ0bi1iYWNrIG1hdC1pY29uIHtcbiAgZm9udC1zaXplOiAxLjEyNXJlbTtcbiAgd2lkdGg6IDEuMTI1cmVtO1xuICBoZWlnaHQ6IDEuMTI1cmVtO1xufVxuXG4udW5hdXRob3JpemVkLXBhZ2UgLmhlbHAge1xuICBkaXNwbGF5OiBmbGV4O1xuICBhbGlnbi1pdGVtczogZmxleC1zdGFydDtcbiAgZ2FwOiAwLjYyNXJlbTtcbiAgcGFkZGluZzogMXJlbTtcbiAgYmFja2dyb3VuZDogdmFyKC0tYmctMiwgI2Y4ZmFmYyk7XG4gIGJvcmRlci1yYWRpdXM6IDAuNzVyZW07XG4gIHRleHQtYWxpZ246IGxlZnQ7XG59XG5cbi51bmF1dGhvcml6ZWQtcGFnZSAuaGVscC1pY29uIHtcbiAgZm9udC1zaXplOiAxLjEyNXJlbTtcbiAgd2lkdGg6IDEuMTI1cmVtO1xuICBoZWlnaHQ6IDEuMTI1cmVtO1xuICBjb2xvcjogdmFyKC0tdGhlbWUtMy10ZXh0LTMsICM5NGEzYjgpO1xuICBmbGV4LXNocmluazogMDtcbiAgbWFyZ2luLXRvcDogMC4xMjVyZW07XG59XG5cbi51bmF1dGhvcml6ZWQtcGFnZSAuaGVscCBwIHtcbiAgbWFyZ2luOiAwO1xuICBjb2xvcjogdmFyKC0tdGhlbWUtMy10ZXh0LTMsICM2NDc0OGIpO1xuICBmb250LXNpemU6IDAuODEyNXJlbTtcbiAgbGluZS1oZWlnaHQ6IDEuNTtcbn1cblxuQGtleWZyYW1lcyBwdWxzZS1yaW5nIHtcbiAgMCUsIDEwMCUgeyB0cmFuc2Zvcm06IHNjYWxlKDEpOyBvcGFjaXR5OiAxOyB9XG4gIDUwJSB7IHRyYW5zZm9ybTogc2NhbGUoMS4xKTsgb3BhY2l0eTogMC42OyB9XG59XG4iXSwic291cmNlUm9vdCI6IiJ9 */"]
    });
  }
}

/***/ }),

/***/ 4297:
/*!*******************************************************!*\
  !*** ./src/app/shared/date/localized-date-adapter.ts ***!
  \*******************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   INDIAN_DATE_FORMATS: () => (/* binding */ INDIAN_DATE_FORMATS),
/* harmony export */   IndianDateAdapter: () => (/* binding */ IndianDateAdapter),
/* harmony export */   LOCALIZED_DATE_FORMATS: () => (/* binding */ LOCALIZED_DATE_FORMATS),
/* harmony export */   LocalizedDateAdapter: () => (/* binding */ LocalizedDateAdapter),
/* harmony export */   getLocaleDateFormat: () => (/* binding */ getLocaleDateFormat),
/* harmony export */   getUserLocale: () => (/* binding */ getUserLocale)
/* harmony export */ });
/* harmony import */ var _angular_material_core__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @angular/material/core */ 4646);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @angular/core */ 7580);
/* harmony import */ var _angular_cdk_platform__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @angular/cdk/platform */ 7699);



const LOCALIZED_DATE_FORMATS = {
  parse: {
    dateInput: 'dateInput'
  },
  display: {
    dateInput: 'dateInput',
    monthYearLabel: 'monthYearLabel',
    dateA11yLabel: 'dateA11yLabel',
    monthYearA11yLabel: 'monthYearA11yLabel'
  }
};
// Backwards-compatibility alias
const INDIAN_DATE_FORMATS = LOCALIZED_DATE_FORMATS;
function getUserLocale() {
  try {
    const storedLocale = sessionStorage.getItem('locale');
    if (storedLocale && storedLocale.trim()) {
      return storedLocale.trim();
    }
    const countryCode = sessionStorage.getItem('country_code');
    if (countryCode && countryCode.trim()) {
      const code = countryCode.trim().toUpperCase();
      const countryLocaleMap = {
        US: 'en-US',
        IN: 'en-IN',
        GB: 'en-GB',
        UK: 'en-GB',
        AU: 'en-AU',
        CA: 'en-CA',
        NZ: 'en-NZ',
        SG: 'en-SG',
        AE: 'ar-AE',
        SA: 'ar-SA',
        DE: 'de-DE',
        FR: 'fr-FR',
        ES: 'es-ES',
        IT: 'it-IT',
        JP: 'ja-JP',
        CN: 'zh-CN',
        KR: 'ko-KR',
        BR: 'pt-BR',
        MX: 'es-MX',
        NL: 'nl-NL',
        SE: 'sv-SE',
        NO: 'nb-NO',
        DK: 'da-DK',
        FI: 'fi-FI',
        PL: 'pl-PL',
        RU: 'ru-RU',
        ZA: 'en-ZA',
        PH: 'en-PH',
        MY: 'ms-MY',
        ID: 'id-ID',
        TH: 'th-TH',
        VN: 'vi-VN'
      };
      if (countryLocaleMap[code]) {
        return countryLocaleMap[code];
      }
      return `en-${code}`;
    }
    const countryName = (sessionStorage.getItem('country_name') || '').trim().toLowerCase();
    if (countryName) {
      if (countryName.includes('united states') || countryName === 'usa' || countryName === 'us') return 'en-US';
      if (countryName.includes('india')) return 'en-IN';
      if (countryName.includes('united kingdom') || countryName.includes('britain') || countryName === 'uk') return 'en-GB';
      if (countryName.includes('canada')) return 'en-CA';
      if (countryName.includes('australia')) return 'en-AU';
      if (countryName.includes('germany')) return 'de-DE';
      if (countryName.includes('france')) return 'fr-FR';
      if (countryName.includes('japan')) return 'ja-JP';
      if (countryName.includes('china')) return 'zh-CN';
    }
  } catch (e) {}
  return typeof navigator !== 'undefined' && navigator.language ? navigator.language : 'en-IN';
}
function getLocaleDateFormat(locale) {
  const activeLocale = locale || getUserLocale();
  try {
    const sampleDate = new Date(2026, 11, 25); // Dec 25, 2026
    const formatter = new Intl.DateTimeFormat(activeLocale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
    const parts = formatter.formatToParts(sampleDate);
    const pattern = parts.map(part => {
      if (part.type === 'day') return 'DD';
      if (part.type === 'month') return 'MM';
      if (part.type === 'year') return 'YYYY';
      return part.value;
    }).join('');
    return pattern || 'DD/MM/YYYY';
  } catch (e) {
    return 'DD/MM/YYYY';
  }
}
class LocalizedDateAdapter extends _angular_material_core__WEBPACK_IMPORTED_MODULE_0__.NativeDateAdapter {
  constructor(matDateLocale, platform) {
    super(matDateLocale, platform);
  }
  parse(value) {
    if (value instanceof Date) {
      return this.isValid(value) ? value : null;
    }
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed) return null;
      const locale = getUserLocale();
      const pattern = getLocaleDateFormat(locale);
      const parts = trimmed.split(/\D+/).filter(Boolean);
      if (parts.length === 3) {
        const patternParts = pattern.split(/[^A-Za-z]+/).filter(Boolean);
        const dayIdx = patternParts.findIndex(p => p.toUpperCase().startsWith('D'));
        const monthIdx = patternParts.findIndex(p => p.toUpperCase().startsWith('M'));
        const yearIdx = patternParts.findIndex(p => p.toUpperCase().startsWith('Y'));
        if (dayIdx >= 0 && monthIdx >= 0 && yearIdx >= 0) {
          const day = Number(parts[dayIdx]);
          const month = Number(parts[monthIdx]) - 1;
          let year = Number(parts[yearIdx]);
          if (year < 100) year += 2000;
          const parsed = new Date(year, month, day);
          if (parsed.getFullYear() === year && parsed.getMonth() === month && parsed.getDate() === day) {
            return parsed;
          }
        }
      }
    }
    if (typeof value === 'string') return null;
    const timestamp = typeof value === 'number' ? value : Date.parse(String(value));
    const date = new Date(timestamp);
    return this.isValid(date) ? date : null;
  }
  format(date, displayFormat) {
    if (!this.isValid(date)) {
      throw Error('LocalizedDateAdapter: Cannot format invalid date.');
    }
    const locale = getUserLocale();
    if (displayFormat === 'monthYearLabel') {
      return date.toLocaleDateString(locale, {
        month: 'short',
        year: 'numeric'
      });
    }
    if (displayFormat === 'monthYearA11yLabel') {
      return date.toLocaleDateString(locale, {
        month: 'long',
        year: 'numeric'
      });
    }
    try {
      return new Intl.DateTimeFormat(locale, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      }).format(date);
    } catch (e) {
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    }
  }
  static {
    this.ɵfac = function LocalizedDateAdapter_Factory(t) {
      return new (t || LocalizedDateAdapter)(_angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵinject"](_angular_material_core__WEBPACK_IMPORTED_MODULE_0__.MAT_DATE_LOCALE, 8), _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵinject"](_angular_cdk_platform__WEBPACK_IMPORTED_MODULE_2__.Platform));
    };
  }
  static {
    this.ɵprov = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵdefineInjectable"]({
      token: LocalizedDateAdapter,
      factory: LocalizedDateAdapter.ɵfac
    });
  }
}
// Backwards-compatibility alias
const IndianDateAdapter = LocalizedDateAdapter;

/***/ }),

/***/ 1445:
/*!********************************************************!*\
  !*** ./src/app/shared/directives/directives.module.ts ***!
  \********************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   DirectivesModule: () => (/* binding */ DirectivesModule)
/* harmony export */ });
/* harmony import */ var _angular_common__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @angular/common */ 316);
/* harmony import */ var _has_access_directive__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./has-access.directive */ 9191);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @angular/core */ 7580);



class DirectivesModule {
  static {
    this.ɵfac = function DirectivesModule_Factory(t) {
      return new (t || DirectivesModule)();
    };
  }
  static {
    this.ɵmod = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵdefineNgModule"]({
      type: DirectivesModule
    });
  }
  static {
    this.ɵinj = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵdefineInjector"]({
      imports: [_angular_common__WEBPACK_IMPORTED_MODULE_2__.CommonModule]
    });
  }
}
(function () {
  (typeof ngJitMode === "undefined" || ngJitMode) && _angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵsetNgModuleScope"](DirectivesModule, {
    declarations: [_has_access_directive__WEBPACK_IMPORTED_MODULE_0__.HasAccessDirective],
    imports: [_angular_common__WEBPACK_IMPORTED_MODULE_2__.CommonModule],
    exports: [_has_access_directive__WEBPACK_IMPORTED_MODULE_0__.HasAccessDirective]
  });
})();

/***/ }),

/***/ 9191:
/*!***********************************************************!*\
  !*** ./src/app/shared/directives/has-access.directive.ts ***!
  \***********************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   HasAccessDirective: () => (/* binding */ HasAccessDirective)
/* harmony export */ });
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @angular/core */ 7580);
/* harmony import */ var _services_page_access_service__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../services/page-access.service */ 626);
/* harmony import */ var _home_service_auth_service__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../../home/service/auth.service */ 2241);



class HasAccessDirective {
  // microsyntax desugaring creates an input name like 'hasAccessHasAccessAction'
  set _microAction(v) {
    if (v) this.action = v;
  }
  constructor(tpl, vcr, pageAccess, auth) {
    this.tpl = tpl;
    this.vcr = vcr;
    this.pageAccess = pageAccess;
    this.auth = auth;
    this.action = 'view';
    this.userId = null;
  }
  ngOnInit() {
    // react to authentication changes so directive works when user is set after login
    this.sub = this.auth.user$.subscribe(user => {
      this.userId = user && (user.id || user.user_id || user.userId) ? user.id || user.user_id || user.userId : null;
      console.debug('[HasAccessDirective] auth.user$ emitted userId:', this.userId, 'pageName:', this.pageName, 'action:', this.action);
      this.updateView();
    });
  }
  updateView() {
    this.vcr.clear();
    if (!this.pageName || !this.userId) {
      return;
    }
    this.pageAccess.hasPermission(this.userId, this.pageName, this.action).subscribe(has => {
      console.debug('[HasAccessDirective] permission check:', {
        userId: this.userId,
        pageName: this.pageName,
        action: this.action,
        result: has
      });
      this.vcr.clear();
      if (has) this.vcr.createEmbeddedView(this.tpl);
    });
  }
  ngOnDestroy() {
    if (this.sub) this.sub.unsubscribe();
  }
  static {
    this.ɵfac = function HasAccessDirective_Factory(t) {
      return new (t || HasAccessDirective)(_angular_core__WEBPACK_IMPORTED_MODULE_2__["ɵɵdirectiveInject"](_angular_core__WEBPACK_IMPORTED_MODULE_2__.TemplateRef), _angular_core__WEBPACK_IMPORTED_MODULE_2__["ɵɵdirectiveInject"](_angular_core__WEBPACK_IMPORTED_MODULE_2__.ViewContainerRef), _angular_core__WEBPACK_IMPORTED_MODULE_2__["ɵɵdirectiveInject"](_services_page_access_service__WEBPACK_IMPORTED_MODULE_0__.PageAccessService), _angular_core__WEBPACK_IMPORTED_MODULE_2__["ɵɵdirectiveInject"](_home_service_auth_service__WEBPACK_IMPORTED_MODULE_1__.AuthService));
    };
  }
  static {
    this.ɵdir = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_2__["ɵɵdefineDirective"]({
      type: HasAccessDirective,
      selectors: [["", "hasAccess", ""]],
      inputs: {
        pageName: ["hasAccess", "pageName"],
        action: ["hasAccessAction", "action"],
        _microAction: ["hasAccessHasAccessAction", "_microAction"]
      }
    });
  }
}

/***/ }),

/***/ 885:
/*!***************************************************!*\
  !*** ./src/app/shared/guards/permission.guard.ts ***!
  \***************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   PermissionGuard: () => (/* binding */ PermissionGuard)
/* harmony export */ });
/* harmony import */ var rxjs__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! rxjs */ 9452);
/* harmony import */ var rxjs_operators__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! rxjs/operators */ 1567);
/* harmony import */ var rxjs_operators__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! rxjs/operators */ 4334);
/* harmony import */ var rxjs_operators__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! rxjs/operators */ 6647);
/* harmony import */ var rxjs_operators__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! rxjs/operators */ 271);
/* harmony import */ var rxjs_operators__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! rxjs/operators */ 1318);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! @angular/core */ 7580);
/* harmony import */ var _services_page_access_service__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../services/page-access.service */ 626);
/* harmony import */ var src_app_home_service_auth_service__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! src/app/home/service/auth.service */ 2241);
/* harmony import */ var _angular_router__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! @angular/router */ 5072);






class PermissionGuard {
  constructor(pageAccess, auth, router) {
    this.pageAccess = pageAccess;
    this.auth = auth;
    this.router = router;
  }
  normalizePageName(pageName) {
    const aliases = {
      'category': 'Question Banks',
      'categories': 'Question Banks',
      'question bank': 'Question Banks',
      'question banks': 'Question Banks',
      'exam': 'Create/Edit Test',
      'exams': 'Create/Edit Test',
      'test': 'Create/Edit Test',
      'tests': 'Create/Edit Test',
      'manage test': 'Create/Edit Test',
      'create/edit test': 'Create/Edit Test',
      'create/edit paper test': 'Create/Edit Paper Test',
      'paper test': 'Create/Edit Paper Test',
      'create question paper': 'Create/Edit Paper Test',
      'question paper': 'Create/Edit Paper Test',
      'question papers': 'Create/Edit Paper Test',
      'create-question-paper': 'Create/Edit Paper Test',
      'question-papers': 'Create/Edit Paper Test',
      'schedule exam': 'Schedule Test',
      'schedule': 'Schedule Test',
      'schedule test': 'Schedule Test',
      'scheduled tests': 'Schedule Test',
      'schedule paper test': 'Schedule Paper Test',
      'scheduled paper tests': 'Schedule Paper Test',
      'scheduled paper test': 'Schedule Paper Test',
      'test evaluation': 'Paper Evaluation',
      'paper evaluation': 'Paper Evaluation',
      'exam reports': 'Test Reports',
      'test reports': 'Test Reports',
      'users': 'Users',
      'user': 'Users',
      'questions': 'Questions',
      'question': 'Questions'
    };
    const key = (pageName || '').trim().toLowerCase();
    return aliases[key] || pageName;
  }
  canActivate(route) {
    return this.auth.authReady$.pipe((0,rxjs_operators__WEBPACK_IMPORTED_MODULE_2__.filter)(ready => ready), (0,rxjs_operators__WEBPACK_IMPORTED_MODULE_3__.take)(1), (0,rxjs_operators__WEBPACK_IMPORTED_MODULE_4__.switchMap)(() => this.checkAccess(route)));
  }
  checkAccess(route) {
    const pageName = this.normalizePageName(route.data && route.data['pageName'] || route.data && route.data['page'] || '');
    const action = route.data && route.data['action'] || 'view';
    const requiredRole = route.data && route.data['requiredRole'] || null;
    const user = this.auth.currentUserValue || null;
    if (!user) return (0,rxjs__WEBPACK_IMPORTED_MODULE_5__.of)(this.router.createUrlTree(['/login']));
    const userRole = (user.role || user.user_role || '').toString().toLowerCase();
    // 1. Role verification if requiredRole is defined
    if (requiredRole) {
      const allowed = Array.isArray(requiredRole) ? requiredRole.map(r => String(r).toLowerCase()) : [String(requiredRole).toLowerCase()];
      if (!allowed.includes(userRole)) {
        return (0,rxjs__WEBPACK_IMPORTED_MODULE_5__.of)(this.router.createUrlTree(['/unauthorized']));
      }
    }
    // 2. Super Admins bypass page-level permission checks
    if (userRole === 'super_admin' || userRole === 'superadmin' || userRole === 'super-admin') {
      return (0,rxjs__WEBPACK_IMPORTED_MODULE_5__.of)(true);
    }
    // 3. Candidate / Student roles bypass on student routes
    const isStudent = ['user', 'candidate', 'student', 'learner'].includes(userRole);
    if (isStudent) {
      return (0,rxjs__WEBPACK_IMPORTED_MODULE_5__.of)(true);
    }
    // 4. Institute engine toggles check
    const allowOnline = user.allow_online_test !== undefined && user.allow_online_test !== null ? !!user.allow_online_test : true;
    const allowPaper = user.allow_paper_test !== undefined && user.allow_paper_test !== null ? !!user.allow_paper_test : true;
    // Mutating online test routes require allowOnline
    const isOnlineRoute = pageName === 'Create/Edit Test' || pageName === 'Schedule Test';
    if (isOnlineRoute && !allowOnline && action !== 'view') {
      return (0,rxjs__WEBPACK_IMPORTED_MODULE_5__.of)(this.router.createUrlTree(['/unauthorized']));
    }
    // Mutating paper test routes require allowPaper
    const isPaperRoute = pageName === 'Create/Edit Paper Test' || pageName === 'Schedule Paper Test';
    if (isPaperRoute && !allowPaper && action !== 'view') {
      return (0,rxjs__WEBPACK_IMPORTED_MODULE_5__.of)(this.router.createUrlTree(['/unauthorized']));
    }
    // Mutating Paper Evaluation requires allowPaper (viewing historical evaluations is allowed)
    if (pageName === 'Paper Evaluation' && !allowPaper && action !== 'view') {
      return (0,rxjs__WEBPACK_IMPORTED_MODULE_5__.of)(this.router.createUrlTree(['/unauthorized']));
    }
    // 5. Default modules for Admin
    // Dashboard, Reports, AI Credits, and Paper Evaluation are default modules
    if (pageName === 'Test Reports' || pageName === 'Admin Dashboard' || pageName === 'AI Credits' || pageName === 'Paper Evaluation') {
      return (0,rxjs__WEBPACK_IMPORTED_MODULE_5__.of)(true);
    }
    // 6. Granular permission check for add-on pages
    if (pageName) {
      const userId = user.id || user.user_id || user.userId || null;
      if (!userId) return (0,rxjs__WEBPACK_IMPORTED_MODULE_5__.of)(this.router.createUrlTree(['/login']));
      return this.pageAccess.hasPermission(userId.toString(), pageName, action).pipe((0,rxjs_operators__WEBPACK_IMPORTED_MODULE_6__.map)(has => has ? true : this.router.createUrlTree(['/unauthorized'])), (0,rxjs_operators__WEBPACK_IMPORTED_MODULE_7__.catchError)(() => (0,rxjs__WEBPACK_IMPORTED_MODULE_5__.of)(this.router.createUrlTree(['/unauthorized']))));
    }
    return (0,rxjs__WEBPACK_IMPORTED_MODULE_5__.of)(true);
  }
  static {
    this.ɵfac = function PermissionGuard_Factory(t) {
      return new (t || PermissionGuard)(_angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵinject"](_services_page_access_service__WEBPACK_IMPORTED_MODULE_0__.PageAccessService), _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵinject"](src_app_home_service_auth_service__WEBPACK_IMPORTED_MODULE_1__.AuthService), _angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵinject"](_angular_router__WEBPACK_IMPORTED_MODULE_9__.Router));
    };
  }
  static {
    this.ɵprov = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_8__["ɵɵdefineInjectable"]({
      token: PermissionGuard,
      factory: PermissionGuard.ɵfac,
      providedIn: 'root'
    });
  }
}

/***/ }),

/***/ 5594:
/*!*********************************************!*\
  !*** ./src/app/shared/icons/icon.module.ts ***!
  \*********************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   IconModule: () => (/* binding */ IconModule)
/* harmony export */ });
/* harmony import */ var _angular_material_icon__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @angular/material/icon */ 3840);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @angular/core */ 7580);
/* harmony import */ var _angular_platform_browser__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @angular/platform-browser */ 436);




class IconModule {
  constructor(iconRegistry, sanitizer) {
    this.iconRegistry = iconRegistry;
    this.sanitizer = sanitizer;
    try {
      this.iconRegistry.addSvgIcon('view', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/visibility.svg'));
      this.iconRegistry.addSvgIcon('edit', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/edit.svg'));
      this.iconRegistry.addSvgIcon('delete', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/delete.svg'));
      this.iconRegistry.addSvgIcon('filter', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/filter.svg'));
      this.iconRegistry.addSvgIcon('refresh', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/refresh.svg'));
      this.iconRegistry.addSvgIcon('add', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/add.svg'));
      this.iconRegistry.addSvgIcon('admin', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/admin.svg'));
      this.iconRegistry.addSvgIcon('arrow_back', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/arrow_back.svg'));
      this.iconRegistry.addSvgIcon('arrow_forward', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/arrow_forward.svg'));
      this.iconRegistry.addSvgIcon('apply', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/apply.svg'));
      this.iconRegistry.addSvgIcon('assignment', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/assignment.svg'));
      this.iconRegistry.addSvgIcon('calendar', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/calendar.svg'));
      this.iconRegistry.addSvgIcon('category', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/category.svg'));
      this.iconRegistry.addSvgIcon('dashboard', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/dashboard.svg'));
      this.iconRegistry.addSvgIcon('exam', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/exam.svg'));
      this.iconRegistry.addSvgIcon('institute', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/institute.svg'));
      this.iconRegistry.addSvgIcon('quiz', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/quiz.svg'));
      this.iconRegistry.addSvgIcon('report', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/report.svg'));
      this.iconRegistry.addSvgIcon('reset_settings', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/reset_settings.svg'));
      this.iconRegistry.addSvgIcon('save', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/save.svg'));
      this.iconRegistry.addSvgIcon('users', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/users.svg'));
      this.iconRegistry.addSvgIcon('user', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/user.svg'));
      this.iconRegistry.addSvgIcon('brain', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/brain.svg'));
      // upload icon
      this.iconRegistry.addSvgIcon('upload', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/upload.svg'));
      // cloud_upload icon
      this.iconRegistry.addSvgIcon('cloud_upload', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/cloud_upload.svg'));
      // download icon
      this.iconRegistry.addSvgIcon('download', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/download.svg'));
      // attach_file icon
      this.iconRegistry.addSvgIcon('attach_file', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/attach_file.svg'));
      // star icon
      this.iconRegistry.addSvgIcon('star', this.sanitizer.bypassSecurityTrustResourceUrl('assets/icons/star.svg'));
    } catch (e) {
      // ignore if registry/sanitizer not available in certain test environments
    }
  }
  static {
    this.ɵfac = function IconModule_Factory(t) {
      return new (t || IconModule)(_angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵinject"](_angular_material_icon__WEBPACK_IMPORTED_MODULE_1__.MatIconRegistry), _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵinject"](_angular_platform_browser__WEBPACK_IMPORTED_MODULE_2__.DomSanitizer));
    };
  }
  static {
    this.ɵmod = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵdefineNgModule"]({
      type: IconModule
    });
  }
  static {
    this.ɵinj = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵdefineInjector"]({
      imports: [_angular_material_icon__WEBPACK_IMPORTED_MODULE_1__.MatIconModule, _angular_material_icon__WEBPACK_IMPORTED_MODULE_1__.MatIconModule]
    });
  }
}
(function () {
  (typeof ngJitMode === "undefined" || ngJitMode) && _angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵsetNgModuleScope"](IconModule, {
    imports: [_angular_material_icon__WEBPACK_IMPORTED_MODULE_1__.MatIconModule],
    exports: [_angular_material_icon__WEBPACK_IMPORTED_MODULE_1__.MatIconModule]
  });
})();

/***/ }),

/***/ 492:
/*!*********************************************************!*\
  !*** ./src/app/shared/interceptors/auth.interceptor.ts ***!
  \*********************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AuthInterceptor: () => (/* binding */ AuthInterceptor)
/* harmony export */ });
/* harmony import */ var rxjs_operators__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! rxjs/operators */ 8764);
/* harmony import */ var rxjs_operators__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! rxjs/operators */ 1318);
/* harmony import */ var rxjs__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! rxjs */ 7919);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @angular/core */ 7580);
/* harmony import */ var _services_global_institute_context_service__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../services/global-institute-context.service */ 4769);




class AuthInterceptor {
  constructor(instituteContext) {
    this.instituteContext = instituteContext;
  }
  intercept(req, next) {
    // endpoints that should not receive Authorization header or be auto-redirected
    const skipAuthPaths = ['/login', '/public'];
    const skipInstituteContextHeader = 'X-Skip-Institute-Context';
    const skipInstituteContextPaths = ['/superadmin-dashboard'];
    try {
      let token = null;
      try {
        token = sessionStorage.getItem('token');
      } catch (e) {
        token = null;
      }
      const url = req.url || '';
      const shouldSkip = skipAuthPaths.some(p => url.includes(p));
      const shouldSkipInstituteContext = shouldSkip || req.headers.has(skipInstituteContextHeader) || skipInstituteContextPaths.some(p => url.includes(p));
      if (req.headers.has(skipInstituteContextHeader)) {
        req = req.clone({
          headers: req.headers.delete(skipInstituteContextHeader)
        });
      }
      if (token && !req.headers.has('Authorization') && !shouldSkip) {
        console.debug('[AuthInterceptor] attaching token to request', url);
        req = req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`
          }
        });
      } else if (shouldSkip) {
        console.debug('[AuthInterceptor] skipping auth header for', url);
      } else {
        console.debug('[AuthInterceptor] no token available for', url);
      }
      if (!shouldSkipInstituteContext) {
        req = this.attachInstituteContext(req);
      }
    } catch (e) {
      console.debug('[AuthInterceptor] error reading token', e);
    }
    return next.handle(req).pipe((0,rxjs_operators__WEBPACK_IMPORTED_MODULE_1__.tap)(event => {
      try {
        const url = req.url || '';
        if (skipAuthPaths.some(p => url.includes(p))) return;
        // some APIs return 200 with { status: false, statusMessage: 'Signature has expired' }
        const body = event && event.body ? event.body : null;
        if (body && (body.status === false || body.status === 'false')) {
          const msg = typeof (body.statusMessage || body.message || body.error) === 'string' ? body.statusMessage || body.message || body.error : '';
          const isDatabaseOrServerError = /pyodbc|operationalerror|communication link failure|database service|database connection/i.test(msg);
          if (!isDatabaseOrServerError && msg && /expire|not active|unauthorized/i.test(msg)) {
            console.debug('[AuthInterceptor] detected session invalidation in 200 response:', msg);
            try {
              window.dispatchEvent(new CustomEvent('sessionExpired', {
                detail: {
                  message: msg || 'Session expired'
                }
              }));
            } catch (e) {}
          }
        }
      } catch (e) {}
    }), (0,rxjs_operators__WEBPACK_IMPORTED_MODULE_2__.catchError)(err => {
      try {
        const url = req.url || '';
        if (skipAuthPaths.some(p => url.includes(p))) {
          return (0,rxjs__WEBPACK_IMPORTED_MODULE_3__.throwError)(() => err);
        }
        const status = err && (err.status || err.statusCode);
        const body = err && err.error ? err.error : err;
        const rawMessage = typeof (body && (body.statusMessage || body.message || body.error)) === 'string' ? body.statusMessage || body.message || body.error : '';
        // Do NOT trigger sessionExpired if this is a database/server 5xx error
        const isDatabaseOrServerError = /pyodbc|operationalerror|communication link failure|database service|database connection/i.test(rawMessage) || status >= 500;
        // If token expired, invalid, or revoked due to another device login
        if (!isDatabaseOrServerError && (status === 401 || rawMessage && /expire|not active|unauthorized/i.test(rawMessage))) {
          const displayMsg = rawMessage && !/pyodbc|operationalerror|sql server/i.test(rawMessage) ? rawMessage : 'Your session has expired';
          try {
            window.dispatchEvent(new CustomEvent('sessionExpired', {
              detail: {
                message: displayMsg
              }
            }));
          } catch (e) {}
        } else {
          console.debug('[AuthInterceptor] non-auth error status:', status, 'message:', rawMessage);
        }
      } catch (e) {
        // ignore
      }
      return (0,rxjs__WEBPACK_IMPORTED_MODULE_3__.throwError)(() => err);
    }));
  }
  attachInstituteContext(req) {
    const context = this.instituteContext.activeContext;
    const instituteId = context?.institute_id;
    if (!instituteId) return req;
    let nextReq = req;
    if (!nextReq.headers.has('X-Institute-Id')) {
      nextReq = nextReq.clone({
        setHeaders: {
          'X-Institute-Id': instituteId
        }
      });
    }
    const method = (nextReq.method || 'GET').toUpperCase();
    if (method === 'GET' || method === 'DELETE') {
      nextReq = nextReq.clone({
        params: nextReq.params.set('institute_id', instituteId).set('institute', instituteId)
      });
      return nextReq;
    }
    const body = nextReq.body;
    if (body instanceof FormData) {
      const formData = new FormData();
      body.forEach((value, key) => {
        if (key !== 'institute_id' && key !== 'institute') formData.append(key, value);
      });
      formData.append('institute_id', instituteId);
      formData.append('institute', instituteId);
      nextReq = nextReq.clone({
        body: formData
      });
      return nextReq;
    }
    if (body && typeof body === 'object' && !(body instanceof Blob) && !(body instanceof ArrayBuffer)) {
      nextReq = nextReq.clone({
        body: {
          ...body,
          institute_id: instituteId,
          institute: instituteId
        }
      });
      return nextReq;
    }
    return nextReq;
  }
  static {
    this.ɵfac = function AuthInterceptor_Factory(t) {
      return new (t || AuthInterceptor)(_angular_core__WEBPACK_IMPORTED_MODULE_4__["ɵɵinject"](_services_global_institute_context_service__WEBPACK_IMPORTED_MODULE_0__.GlobalInstituteContextService));
    };
  }
  static {
    this.ɵprov = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_4__["ɵɵdefineInjectable"]({
      token: AuthInterceptor,
      factory: AuthInterceptor.ɵfac
    });
  }
}

/***/ }),

/***/ 742:
/*!*****************************************************!*\
  !*** ./src/app/shared/pipes/localized-date.pipe.ts ***!
  \*****************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   LocalizedDatePipe: () => (/* binding */ LocalizedDatePipe)
/* harmony export */ });
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @angular/core */ 7580);

class LocalizedDatePipe {
  transform(value, format = 'date') {
    if (!value) return '';
    let date;
    if (value instanceof Date) {
      date = value;
    } else if (typeof value === 'number') {
      date = new Date(value);
    } else {
      // Handle string format
      const strVal = String(value).trim();
      if (!strVal) return '';
      date = new Date(strVal);
    }
    if (isNaN(date.getTime())) {
      return '';
    }
    // Retrieve active user locale or default to 'en-IN' (or 'en-US')
    let locale = 'en-IN';
    try {
      const stored = sessionStorage.getItem('locale');
      if (stored && stored.trim()) {
        locale = stored.trim();
      }
    } catch (e) {}
    let options;
    if (typeof format === 'object' && format !== null) {
      options = format;
    } else {
      switch (format) {
        case 'datetime':
          options = {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
          };
          break;
        case 'time':
          options = {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
          };
          break;
        case 'full':
          options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          };
          break;
        case 'monthYear':
          options = {
            month: 'short',
            year: 'numeric'
          };
          break;
        case 'short':
        case 'date':
        default:
          options = {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
          };
          break;
      }
    }
    try {
      return new Intl.DateTimeFormat(locale, options).format(date);
    } catch (e) {
      // Fallback in case of locale compatibility issue
      return new Intl.DateTimeFormat('en-IN', options).format(date);
    }
  }
  static {
    this.ɵfac = function LocalizedDatePipe_Factory(t) {
      return new (t || LocalizedDatePipe)();
    };
  }
  static {
    this.ɵpipe = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵdefinePipe"]({
      name: "localizedDate",
      type: LocalizedDatePipe,
      pure: false
    });
  }
}

/***/ }),

/***/ 6568:
/*!*******************************************!*\
  !*** ./src/app/shared/pipes/math.pipe.ts ***!
  \*******************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   MathRenderPipe: () => (/* binding */ MathRenderPipe)
/* harmony export */ });
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @angular/core */ 7580);
/* harmony import */ var _services_math_service__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../services/math.service */ 4064);


class MathRenderPipe {
  constructor(mathService) {
    this.mathService = mathService;
  }
  transform(value) {
    return this.mathService.renderSafe(value);
  }
  static {
    this.ɵfac = function MathRenderPipe_Factory(t) {
      return new (t || MathRenderPipe)(_angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵdirectiveInject"](_services_math_service__WEBPACK_IMPORTED_MODULE_0__.MathService, 16));
    };
  }
  static {
    this.ɵpipe = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵdefinePipe"]({
      name: "mathRender",
      type: MathRenderPipe,
      pure: true,
      standalone: true
    });
  }
}

/***/ }),

/***/ 54:
/*!*******************************************************************!*\
  !*** ./src/app/shared/services/ai-credit-notification.service.ts ***!
  \*******************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   AiCreditNotificationService: () => (/* binding */ AiCreditNotificationService)
/* harmony export */ });
/* harmony import */ var rxjs__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! rxjs */ 5797);
/* harmony import */ var rxjs__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! rxjs */ 819);
/* harmony import */ var src_app_shared_api_config__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! src/app/shared/api.config */ 1892);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @angular/core */ 7580);
/* harmony import */ var _angular_common_http__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @angular/common/http */ 6443);
/* harmony import */ var src_app_shared_services_notification_service__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! src/app/shared/services/notification.service */ 8701);





class AiCreditNotificationService {
  constructor(http, zone, toastService) {
    this.http = http;
    this.zone = zone;
    this.toastService = toastService;
    this.notificationsSubject = new rxjs__WEBPACK_IMPORTED_MODULE_2__.BehaviorSubject([]);
    this.notifications$ = this.notificationsSubject.asObservable();
    this.unreadCountSubject = new rxjs__WEBPACK_IMPORTED_MODULE_2__.BehaviorSubject(0);
    this.unreadCount$ = this.unreadCountSubject.asObservable();
    this.isLoadingSubject = new rxjs__WEBPACK_IMPORTED_MODULE_2__.BehaviorSubject(false);
    this.isLoading$ = this.isLoadingSubject.asObservable();
    this.newNotificationSubject = new rxjs__WEBPACK_IMPORTED_MODULE_3__.Subject();
    this.newNotification$ = this.newNotificationSubject.asObservable();
    this.activeInstituteId = null;
  }
  /**
   * Initializes real-time streaming and initial fetch for authorized admin
   */
  init(instituteId) {
    this.activeInstituteId = instituteId || null;
    this.fetchNotifications();
    this.connectStream();
  }
  /**
   * Switches the active institute context (used for Super Admin or multi-tenant switches)
   */
  setInstituteScope(instituteId) {
    if (this.activeInstituteId !== (instituteId || null)) {
      this.activeInstituteId = instituteId || null;
      this.fetchNotifications();
      this.connectStream();
    }
  }
  /**
   * Fetches the latest notifications from the server
   */
  fetchNotifications(page = 1, pageSize = 25) {
    this.isLoadingSubject.next(true);
    let url = `${src_app_shared_api_config__WEBPACK_IMPORTED_MODULE_0__.API_BASE}/ai-credits/notifications?pageNumber=${page}&pageSize=${pageSize}`;
    if (this.activeInstituteId) {
      url += `&institute_id=${encodeURIComponent(this.activeInstituteId)}`;
    }
    this.http.get(url).subscribe({
      next: res => {
        this.isLoadingSubject.next(false);
        if (res && res.status && res.data) {
          const list = res.data.notifications || [];
          this.notificationsSubject.next(list);
          this.unreadCountSubject.next(res.data.unread_count || 0);
        }
      },
      error: () => {
        this.isLoadingSubject.next(false);
      }
    });
  }
  /**
   * Connects to Server-Sent Events (SSE) for zero-refresh real-time updates
   */
  connectStream() {
    this.closeStream();
    const token = sessionStorage.getItem('token') || '';
    if (!token) return;
    let streamUrl = `${src_app_shared_api_config__WEBPACK_IMPORTED_MODULE_0__.API_BASE}/ai-credits/notifications/stream?token=${encodeURIComponent(token)}`;
    if (this.activeInstituteId) {
      streamUrl += `&institute_id=${encodeURIComponent(this.activeInstituteId)}`;
    }
    try {
      this.eventSource = new EventSource(streamUrl);
      this.eventSource.addEventListener('credit_notification', e => {
        this.zone.run(() => {
          try {
            const newNotif = JSON.parse(e.data);
            if (!newNotif || !newNotif.notification_id) return;
            // Check if already in list to avoid any race condition
            const current = this.notificationsSubject.value;
            const exists = current.some(n => n.notification_id === newNotif.notification_id);
            if (!exists) {
              this.notificationsSubject.next([newNotif, ...current]);
              this.unreadCountSubject.next(this.unreadCountSubject.value + 1);
              this.newNotificationSubject.next(newNotif);
              // Surface brief banner toast on critical alerts
              if (newNotif.severity === 'EXHAUSTED') {
                this.toastService.error(newNotif.title + ': ' + newNotif.message);
              } else if (newNotif.severity === 'CRITICAL') {
                this.toastService.critical(newNotif.title + ': ' + newNotif.message);
              } else if (newNotif.severity === 'WARNING') {
                this.toastService.warning(newNotif.title + ': ' + newNotif.message);
              }
            }
          } catch (err) {
            console.warn('[AiCreditNotificationService] Event parse error:', err);
          }
        });
      });
      this.eventSource.onerror = () => {
        this.closeStream();
        // Exponential reconnect with 6-second delay
        if (!this.reconnectTimer) {
          this.reconnectTimer = setTimeout(() => {
            this.reconnectTimer = null;
            this.connectStream();
          }, 6000);
        }
      };
    } catch (err) {
      console.warn('[AiCreditNotificationService] Stream connect error:', err);
    }
  }
  /**
   * Closes active SSE stream
   */
  closeStream() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = undefined;
    }
  }
  /**
   * Marks a specific notification as read
   */
  markAsRead(notificationId) {
    const url = `${src_app_shared_api_config__WEBPACK_IMPORTED_MODULE_0__.API_BASE}/ai-credits/notifications/mark-read`;
    // Optimistic UI update
    const current = this.notificationsSubject.value;
    const updated = current.map(item => item.notification_id === notificationId ? {
      ...item,
      is_read: true
    } : item);
    this.notificationsSubject.next(updated);
    const unread = Math.max(0, this.unreadCountSubject.value - 1);
    this.unreadCountSubject.next(unread);
    return this.http.post(url, {
      notification_id: notificationId
    });
  }
  /**
   * Marks all notifications as read for current scoped institute
   */
  markAllAsRead() {
    const url = `${src_app_shared_api_config__WEBPACK_IMPORTED_MODULE_0__.API_BASE}/ai-credits/notifications/mark-all-read`;
    // Optimistic UI update
    const current = this.notificationsSubject.value;
    const updated = current.map(item => ({
      ...item,
      is_read: true
    }));
    this.notificationsSubject.next(updated);
    this.unreadCountSubject.next(0);
    const payload = {};
    if (this.activeInstituteId) {
      payload.institute_id = this.activeInstituteId;
    }
    return this.http.post(url, payload);
  }
  ngOnDestroy() {
    this.closeStream();
  }
  static {
    this.ɵfac = function AiCreditNotificationService_Factory(t) {
      return new (t || AiCreditNotificationService)(_angular_core__WEBPACK_IMPORTED_MODULE_4__["ɵɵinject"](_angular_common_http__WEBPACK_IMPORTED_MODULE_5__.HttpClient), _angular_core__WEBPACK_IMPORTED_MODULE_4__["ɵɵinject"](_angular_core__WEBPACK_IMPORTED_MODULE_4__.NgZone), _angular_core__WEBPACK_IMPORTED_MODULE_4__["ɵɵinject"](src_app_shared_services_notification_service__WEBPACK_IMPORTED_MODULE_1__.NotificationService));
    };
  }
  static {
    this.ɵprov = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_4__["ɵɵdefineInjectable"]({
      token: AiCreditNotificationService,
      factory: AiCreditNotificationService.ɵfac,
      providedIn: 'root'
    });
  }
}

/***/ }),

/***/ 4769:
/*!*********************************************************************!*\
  !*** ./src/app/shared/services/global-institute-context.service.ts ***!
  \*********************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   GlobalInstituteContextService: () => (/* binding */ GlobalInstituteContextService)
/* harmony export */ });
/* harmony import */ var rxjs__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! rxjs */ 5797);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @angular/core */ 7580);


const STORAGE_KEY = 'super_admin_institute_context';
class GlobalInstituteContextService {
  constructor() {
    this.pendingInstituteSubject = new rxjs__WEBPACK_IMPORTED_MODULE_0__.BehaviorSubject(null);
    this.activeInstituteSubject = new rxjs__WEBPACK_IMPORTED_MODULE_0__.BehaviorSubject(this.readStoredContext());
    this.pendingInstitute$ = this.pendingInstituteSubject.asObservable();
    this.activeInstitute$ = this.activeInstituteSubject.asObservable();
    this.context$ = this.activeInstitute$;
    this.selectedInstitute$ = this.activeInstitute$;
  }
  get pendingInstitute() {
    return this.pendingInstituteSubject.value;
  }
  get activeContext() {
    return this.activeInstituteSubject.value;
  }
  get activeInstitute() {
    return this.activeContext;
  }
  get selectedInstitute() {
    return this.activeContext;
  }
  get activeInstituteId() {
    return this.activeContext?.institute_id || '';
  }
  isGlobalFilterActive() {
    return !!this.activeInstituteId;
  }
  setPendingInstitute(context) {
    this.pendingInstituteSubject.next(context ? this.normalizeContext(context) : null);
  }
  clearPendingInstitute() {
    this.pendingInstituteSubject.next(null);
  }
  applyPendingInstitute() {
    const pending = this.pendingInstitute;
    if (!pending?.institute_id) return;
    this.setContext(pending);
  }
  setInstitute(instituteId, instituteName = '', meta = {}) {
    this.setContext({
      ...meta,
      institute_id: instituteId,
      institute_name: instituteName || meta.institute_name || instituteId
    });
  }
  clearInstitute() {
    this.clearContext();
  }
  setContext(context) {
    const normalized = this.normalizeContext(context);
    if (!normalized.institute_id) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      sessionStorage.setItem('global_institute_id', normalized.institute_id);
      sessionStorage.setItem('global_institute_name', normalized.institute_name);
    } catch (e) {}
    // Persist the complete context before emitting so synchronous subscribers cannot read stale scope.
    this.pendingInstituteSubject.next(normalized);
    this.activeInstituteSubject.next(normalized);
  }
  clearContext() {
    try {
      sessionStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem('global_institute_id');
      sessionStorage.removeItem('global_institute_name');
    } catch (e) {}
    // Remove persisted scope before emitting so clear subscribers cannot read the old institute.
    this.pendingInstituteSubject.next(null);
    this.activeInstituteSubject.next(null);
  }
  normalizeContext(context) {
    return {
      ...context,
      institute_id: String(context.institute_id || ''),
      institute_name: String(context.institute_name || context.institute_id || ''),
      industry: context.industry || '',
      country: context.country || '',
      city: context.city || ''
    };
  }
  readStoredContext() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed?.institute_id) return null;
      return this.normalizeContext({
        institute_id: String(parsed.institute_id),
        institute_name: String(parsed.institute_name || parsed.name || parsed.institute_id),
        industry: parsed.industry || '',
        country: parsed.country || '',
        city: parsed.city || ''
      });
    } catch (e) {
      return null;
    }
  }
  static {
    this.ɵfac = function GlobalInstituteContextService_Factory(t) {
      return new (t || GlobalInstituteContextService)();
    };
  }
  static {
    this.ɵprov = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵdefineInjectable"]({
      token: GlobalInstituteContextService,
      factory: GlobalInstituteContextService.ɵfac,
      providedIn: 'root'
    });
  }
}

/***/ }),

/***/ 275:
/*!******************************************************************!*\
  !*** ./src/app/shared/services/institute-terminology.service.ts ***!
  \******************************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   InstituteTerminologyService: () => (/* binding */ InstituteTerminologyService),
/* harmony export */   getInstituteTerminology: () => (/* binding */ getInstituteTerminology)
/* harmony export */ });
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @angular/core */ 7580);

function getInstituteTerminology(industryType) {
  const norm = (industryType || '').trim().toLowerCase();
  if (norm === 'school' || norm.includes('school')) {
    return {
      industryType: 'School',
      isSchool: true,
      isCollege: false,
      deptLabel: 'Class',
      deptPlural: 'Classes',
      deptPluralLabel: 'Classes',
      teamLabel: 'Section',
      teamPlural: 'Sections',
      teamPluralLabel: 'Sections',
      selectDeptPlaceholder: 'Select class',
      selectDeptPluralPlaceholder: 'Select classes',
      selectTeamPlaceholder: 'Select section',
      selectTeamPluralPlaceholder: 'Select sections',
      searchDeptPlaceholder: 'Search class',
      searchTeamPlaceholder: 'Search section',
      loadingDepts: 'Loading classes...',
      loadingTeams: 'Loading sections...',
      noDeptsFound: 'No classes found',
      noTeamsFound: 'No sections found',
      noTeamsForDept: 'No sections found for selected class',
      deptRequired: 'Class is required',
      teamRequired: 'Section is required',
      selectDeptFirst: 'Select class first',
      allDepts: 'All Classes',
      allTeams: 'All Sections',
      filterDeptPrefix: 'Class',
      filterTeamPrefix: 'Section',
      setDeptAndTeamsHeading: 'Set Classes and Sections',
      deptAndTeamsDesc: 'Select classes and sections for this question bank.'
    };
  }
  if (norm === 'college' || norm.includes('college')) {
    return {
      industryType: 'College',
      isSchool: false,
      isCollege: true,
      deptLabel: 'Department',
      deptPlural: 'Departments',
      deptPluralLabel: 'Departments',
      teamLabel: 'Year',
      teamPlural: 'Years',
      teamPluralLabel: 'Years',
      selectDeptPlaceholder: 'Select department',
      selectDeptPluralPlaceholder: 'Select departments',
      selectTeamPlaceholder: 'Select year',
      selectTeamPluralPlaceholder: 'Select years',
      searchDeptPlaceholder: 'Search department',
      searchTeamPlaceholder: 'Search year',
      loadingDepts: 'Loading departments...',
      loadingTeams: 'Loading years...',
      noDeptsFound: 'No departments found',
      noTeamsFound: 'No years found',
      noTeamsForDept: 'No years found for selected department',
      deptRequired: 'Department is required',
      teamRequired: 'Year is required',
      selectDeptFirst: 'Select department first',
      allDepts: 'All Departments',
      allTeams: 'All Years',
      filterDeptPrefix: 'Department',
      filterTeamPrefix: 'Year',
      setDeptAndTeamsHeading: 'Set Departments and Years',
      deptAndTeamsDesc: 'Select departments and years for this question bank.'
    };
  }
  return {
    industryType: industryType || 'Other',
    isSchool: false,
    isCollege: false,
    deptLabel: 'Department',
    deptPlural: 'Departments',
    deptPluralLabel: 'Departments',
    teamLabel: 'Team',
    teamPlural: 'Teams',
    teamPluralLabel: 'Teams',
    selectDeptPlaceholder: 'Select department',
    selectDeptPluralPlaceholder: 'Select departments',
    selectTeamPlaceholder: 'Select team',
    selectTeamPluralPlaceholder: 'Select teams',
    searchDeptPlaceholder: 'Search department',
    searchTeamPlaceholder: 'Search team',
    loadingDepts: 'Loading departments...',
    loadingTeams: 'Loading teams...',
    noDeptsFound: 'No departments found',
    noTeamsFound: 'No teams found',
    noTeamsForDept: 'No teams found for selected department',
    deptRequired: 'Department is required',
    teamRequired: 'Team is required',
    selectDeptFirst: 'Select department first',
    allDepts: 'All Departments',
    allTeams: 'All Teams',
    filterDeptPrefix: 'Department',
    filterTeamPrefix: 'Team',
    setDeptAndTeamsHeading: 'Set Dept and Teams',
    deptAndTeamsDesc: 'Select departments and teams for this question bank.'
  };
}
class InstituteTerminologyService {
  getTerminology(industryType) {
    return getInstituteTerminology(industryType);
  }
  static {
    this.ɵfac = function InstituteTerminologyService_Factory(t) {
      return new (t || InstituteTerminologyService)();
    };
  }
  static {
    this.ɵprov = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵdefineInjectable"]({
      token: InstituteTerminologyService,
      factory: InstituteTerminologyService.ɵfac,
      providedIn: 'root'
    });
  }
}

/***/ }),

/***/ 3657:
/*!***************************************************!*\
  !*** ./src/app/shared/services/loader.service.ts ***!
  \***************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   LoaderService: () => (/* binding */ LoaderService)
/* harmony export */ });
/* harmony import */ var rxjs__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! rxjs */ 5797);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @angular/core */ 7580);


class LoaderService {
  constructor() {
    this._loading = new rxjs__WEBPACK_IMPORTED_MODULE_0__.BehaviorSubject(false);
    this.loading$ = this._loading.asObservable();
  }
  show() {
    this._loading.next(true);
  }
  hide() {
    this._loading.next(false);
  }
  toggle() {
    this._loading.next(!this._loading.value);
  }
  static {
    this.ɵfac = function LoaderService_Factory(t) {
      return new (t || LoaderService)();
    };
  }
  static {
    this.ɵprov = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵdefineInjectable"]({
      token: LoaderService,
      factory: LoaderService.ɵfac,
      providedIn: 'root'
    });
  }
}

/***/ }),

/***/ 4064:
/*!*************************************************!*\
  !*** ./src/app/shared/services/math.service.ts ***!
  \*************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   MathService: () => (/* binding */ MathService)
/* harmony export */ });
/* harmony import */ var katex__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! katex */ 7256);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @angular/core */ 7580);
/* harmony import */ var _angular_platform_browser__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @angular/platform-browser */ 436);



class MathService {
  constructor(sanitizer) {
    this.sanitizer = sanitizer;
  }
  escapeHtml(text) {
    if (!text) return '';
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  /** Escapes HTML and converts Markdown bold (**text**) with word boundaries and inline `code` to HTML. */
  formatPlainTextHtml(text) {
    return this.escapeHtml(text).replace(/`([^`\r\n]+)`/g, '<code class="paper-inline-code">$1</code>').replace(/(^|[\s(>])(\*\*([^\s*](?:[^*]*[^\s*])?)\*\*)(?=[\s.,;:!?)]|$)/g, '$1<strong>$3</strong>').replace(/\r?\n/g, '<br/>');
  }
  isMathSubject(subject) {
    if (!subject) return false;
    const s = subject.toLowerCase().trim();
    const nonMathKeywords = ['science', 'physics', 'chemistry', 'biology', 'botany', 'zoology', 'english', 'history', 'geography', 'social', 'hindi', 'tamil', 'computer'];
    for (const nmk of nonMathKeywords) {
      if (s.includes(nmk) && !s.includes('math')) {
        return false;
      }
    }
    const mathKeywords = ['math', 'algebra', 'geometry', 'calculus', 'trigonometry', 'trig', 'arithmetic', 'statistics'];
    return mathKeywords.some(k => s.includes(k));
  }
  render(input, subject) {
    if (input == null) return '';
    let str = String(input);
    if (!str.trim()) return '';
    // Extract fenced code blocks (```lang\n...\n```) first so math/table/bold parsers don't mangle code
    const codeBlocks = [];
    str = str.replace(/```([a-zA-Z0-9_-]*)[ \t]*\r?\n([\s\S]*?)```/g, (_m, lang, code) => {
      const idx = codeBlocks.length;
      const trimmedCode = String(code || '').replace(/\r?\n$/, '');
      const langAttr = lang ? ` data-lang="${this.escapeHtml(lang)}"` : '';
      codeBlocks.push(`<pre class="paper-code-block"${langAttr}><code>${this.escapeHtml(trimmedCode)}</code></pre>`);
      return `\uE000CODEBLOCK_${idx}\uE000`;
    });
    // Keep standalone OR / -- OR -- on its own line above alternative sub-parts (e.g. "OR B. ..." -> "OR\nB. ...")
    str = str.replace(/^([ \t]*(?:\*\*)?(?:--\s*)?OR(?:\s*--)?(?:\*\*)?)[ \t]+(?=(?:\*\*)?(?:[A-Z]\.|\([a-zA-Z0-9]+\)|[a-zA-Z0-9]+\)|Alternative\b))/gm, '$1\n');
    // Bold standalone "OR" lines
    str = str.replace(/^([ \t]*)OR([ \t]*)$/gm, '$1**OR**$2');
    let rendered = this.renderSegment(str, subject);
    if (codeBlocks.length > 0) {
      rendered = rendered.replace(/\uE000CODEBLOCK_(\d+)\uE000/g, (_m, i) => codeBlocks[Number(i)] || '');
    }
    return rendered;
  }
  renderSegment(str, subject) {
    if (!str || !str.trim()) {
      return str ? this.escapeHtml(str).replace(/\r?\n/g, '<br/>') : '';
    }
    // Check for match the following two-column patterns or markdown tables (recursively handles all tables)
    const matchTableHtml = this.formatMatchColumnsToHtml(str, subject);
    if (matchTableHtml) {
      return matchTableHtml;
    }
    if (!this.hasMathIndicators(str)) {
      if (this.isMathSubject(subject)) {
        str = this.formatPlainMathToLatex(str, subject);
      }
      if (!this.hasMathIndicators(str)) {
        return this.formatPlainTextHtml(str);
      }
    }
    return this.parseAndRenderMixed(str);
  }
  formatMatchColumnsToHtml(text, subject) {
    if (!text) return '';
    // 1. Check if text has sequential Column-I ... Column-II or List-I ... List-II or Column A ... Column B
    const matchColRegex = /(Column\s*[-–—]?\s*(?:I|A|1)[^\r\n]*)\r?\n((?:(?:\([a-zA-Z0-9]+\)|[a-zA-Z0-9]+[\.\)])[^\r\n]+\r?\n?)+)\s*(Column\s*[-–—]?\s*(?:II|B|2)[^\r\n]*)\r?\n((?:(?:\([a-zA-Z0-9]+\)|[a-zA-Z0-9]+[\.\)])[^\r\n]+\r?\n?)+)/i;
    const m = text.match(matchColRegex);
    if (m) {
      const header1 = m[1].trim();
      const items1 = m[2].trim().split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
      const header2 = m[3].trim();
      const items2 = m[4].trim().split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
      const maxRows = Math.max(items1.length, items2.length);
      let rowsHtml = '';
      for (let i = 0; i < maxRows; i++) {
        const c1 = items1[i] ? this.escapeHtml(items1[i]) : '';
        const c2 = items2[i] ? this.escapeHtml(items2[i]) : '';
        rowsHtml += `<tr><td>${c1}</td><td>${c2}</td></tr>`;
      }
      const tableHtml = `<table class="paper-match-table"><thead><tr><th>${this.escapeHtml(header1)}</th><th>${this.escapeHtml(header2)}</th></tr></thead><tbody>${rowsHtml}</tbody></table>`;
      const before = text.substring(0, m.index);
      const after = text.substring((m.index || 0) + m[0].length);
      const renderedBefore = before.trim() ? this.renderSegment(before, subject) : '';
      const renderedAfter = after.trim() ? this.renderSegment(after, subject) : '';
      return `${renderedBefore}${tableHtml}${renderedAfter}`;
    }
    // 2. Check if text has a Markdown table
    const lines = text.split(/\r?\n/);
    for (let i = 0; i < lines.length - 1; i++) {
      const headerLine = lines[i].trim();
      const dividerLine = lines[i + 1].trim();
      // Divider row must contain dashes and pipes: e.g. |:---|:---| or |---|---| or :---|---:
      const isDivider = /^\|?[\s:-]+(?:\|[\s:-]+)+\|?$/.test(dividerLine) && dividerLine.includes('-');
      const isHeader = headerLine.includes('|') && headerLine.length > 2;
      if (isHeader && isDivider) {
        const parseRow = line => {
          let clean = line.trim();
          if (clean.startsWith('|')) clean = clean.substring(1);
          if (clean.endsWith('|')) clean = clean.substring(0, clean.length - 1);
          return clean.split('|').map(c => c.trim());
        };
        const headers = parseRow(headerLine);
        const colCount = headers.length;
        if (colCount >= 2) {
          const rows = [];
          let endIdx = i + 2;
          while (endIdx < lines.length) {
            const rowLine = lines[endIdx].trim();
            if (!rowLine.includes('|') && rowLine.length > 0) {
              break; // Not a table row
            }

            if (rowLine.length === 0) {
              break; // Blank line after table
            }

            const cells = parseRow(rowLine);
            while (cells.length < colCount) cells.push('');
            rows.push(cells.slice(0, colCount));
            endIdx++;
          }
          if (rows.length > 0) {
            const tableClass = colCount === 2 ? 'paper-match-table' : 'paper-data-table';
            const renderCell = c => {
              if (!c) return '';
              return this.hasMathIndicators(c) ? this.parseAndRenderMixed(c) : this.escapeHtml(c);
            };
            const headerHtml = '<tr>' + headers.map(h => `<th>${renderCell(h)}</th>`).join('') + '</tr>';
            let bodyHtml = '';
            for (const r of rows) {
              bodyHtml += '<tr>' + r.map(c => `<td>${renderCell(c)}</td>`).join('') + '</tr>';
            }
            const tableHtml = `<table class="${tableClass}"><thead>${headerHtml}</thead><tbody>${bodyHtml}</tbody></table>`;
            const beforeLines = lines.slice(0, i);
            const afterLines = lines.slice(endIdx);
            const beforeText = beforeLines.join('\n');
            const afterText = afterLines.join('\n');
            const renderedBefore = beforeText.trim() ? this.renderSegment(beforeText, subject) + '<br/>' : '';
            const renderedAfter = afterText.trim() ? '<br/>' + this.renderSegment(afterText, subject) : '';
            return `${renderedBefore}${tableHtml}${renderedAfter}`;
          }
        }
      }
    }
    // 3. Check for Markdown image: ![alt](url)
    const mdImgRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
    if (mdImgRegex.test(text)) {
      return text.replace(mdImgRegex, (_match, alt, url) => {
        return `<img class="paper-question-image" src="${encodeURI(url)}" alt="${this.escapeHtml(alt)}" />`;
      });
    }
    return '';
  }
  formatPlainMathToLatex(text, subject) {
    if (!text || typeof text !== 'string') return text || '';
    if (!this.isMathSubject(subject)) return text;
    if (text.includes('$$')) return text;
    const lines = text.split(/\r?\n/);
    const prefixRe = /^(\s*(?:\(?[a-zA-Z0-9][\.\)\:\-]\s*|Sol(?:ution)?\s*[:\.\-]?|Ans(?:wer)?\s*[:\.\-]?|Given\s*[:\.\-]?|Step\s*\d+\s*[:\.\-]?)\s*)/i;
    const formattedLines = [];
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) {
        formattedLines.push('');
        continue;
      }
      let prefix = '';
      let mathPart = trimmed;
      const mPrefix = trimmed.match(prefixRe);
      if (mPrefix) {
        prefix = mPrefix[1].trim();
        mathPart = trimmed.substring(mPrefix[1].length).trim();
      }
      if (mathPart.startsWith('$$') && mathPart.endsWith('$$')) {
        if (prefix) formattedLines.push(prefix);
        formattedLines.push(mathPart);
        continue;
      }
      if (mathPart.includes('$')) {
        const dollarCount = (mathPart.match(/\$/g) || []).length;
        if (mathPart.startsWith('$') && mathPart.endsWith('$') && dollarCount === 2) {
          mathPart = mathPart.substring(1, mathPart.length - 1).trim();
        } else {
          formattedLines.push(trimmed);
          continue;
        }
      }
      // 1. If line contains '?', it is an English question/instruction, not an equation
      if (mathPart.includes('?')) {
        formattedLines.push(trimmed);
        continue;
      }
      // 2. Strip programming tokens (C++, C#) and grades (A+, B+) before testing math operators
      const cleanedForMathTokens = mathPart.replace(/\b[A-Za-z]+(\+{1,2}|#)\b/g, '').replace(/\b[A-Z][+-]\b/g, '');
      // 3. Detect common English sentence / question words
      const commonWords = mathPart.match(/\b(what|why|how|when|where|which|who|whom|whose|is|are|was|were|am|be|been|being|have|has|had|do|does|did|will|would|shall|should|can|could|may|might|must|and|or|not|the|a|an|in|on|at|to|for|of|with|from|by|about|as|into|like|through|after|over|between|out|against|during|without|before|under|around|among|explain|describe|define|state|write|discuss|illustrate|mention|list|differentiate|distinguish|compare|evaluate|calculate|solve|find|determine|prove|show|verify|given|that|this|these|those|used|using|use|uses)\b/gi) || [];
      const allWords = mathPart.match(/\b[a-zA-Z]{2,}\b/g) || [];
      const isDescriptiveText = commonWords.length >= 1 || allWords.length >= 3 && !mathPart.includes('=') || allWords.length >= 4;
      const hasMathTokens = /[=><\+\-\*/\^]/.test(cleanedForMathTokens) || /\b\d+\/\d+\b/.test(cleanedForMathTokens) || cleanedForMathTokens.includes('\\frac');
      if (!hasMathTokens || isDescriptiveText || !mathPart) {
        formattedLines.push(trimmed);
        continue;
      }
      let s = mathPart;
      // 1. Balanced parenthesized fractions: (...)/(...) or (...)/term
      const slashPattern = /\)\s*\//;
      while (true) {
        const m = slashPattern.exec(s);
        if (!m) break;
        const closeParenIdx = m.index;
        const slashIdx = closeParenIdx + m[0].length - 1;
        let depth = 0;
        let openParenIdx = -1;
        for (let i = closeParenIdx; i >= 0; i--) {
          if (s[i] === ')') depth++;else if (s[i] === '(') {
            depth--;
            if (depth === 0) {
              openParenIdx = i;
              break;
            }
          }
        }
        if (openParenIdx === -1) break;
        const numContent = s.substring(openParenIdx + 1, closeParenIdx);
        const afterSlash = s.substring(slashIdx + 1).replace(/^\s+/, '');
        const wsLen = s.substring(slashIdx + 1).length - afterSlash.length;
        if (afterSlash.startsWith('(')) {
          let dDepth = 0;
          let dEnd = -1;
          for (let j = 0; j < afterSlash.length; j++) {
            if (afterSlash[j] === '(') dDepth++;else if (afterSlash[j] === ')') {
              dDepth--;
              if (dDepth === 0) {
                dEnd = j;
                break;
              }
            }
          }
          if (dEnd !== -1) {
            const denomContent = afterSlash.substring(1, dEnd);
            const endDenomIdx = slashIdx + 1 + wsLen + dEnd + 1;
            const frac = `\\frac{${numContent}}{${denomContent}}`;
            s = s.substring(0, openParenIdx) + frac + s.substring(endDenomIdx);
            continue;
          }
        }
        const mDenom = afterSlash.match(/^(-?\d+[a-zA-Z]*|-?[a-zA-Z]+)/);
        if (mDenom) {
          const denomContent = mDenom[1];
          const endDenomIdx = slashIdx + 1 + wsLen + denomContent.length;
          const frac = `\\frac{${numContent}}{${denomContent}}`;
          s = s.substring(0, openParenIdx) + frac + s.substring(endDenomIdx);
          continue;
        }
        break;
      }
      // 2. Term / parenthesized denominator: term / (...)
      s = s.replace(/(-?\d+[a-zA-Z]*|-?[a-zA-Z]+)\s*\/\s*\(([^()]+)\)/g, '\\frac{$1}{$2}');
      // 3. Simple fractions: 4/3, 2/3, 54y/7, -210/242, 16x/3
      s = s.replace(/(^|[^a-zA-Z0-9_/\\])(-?\d+[a-zA-Z]*|-?[a-zA-Z]+)\s*\/\s*(\d+[a-zA-Z]*|[a-zA-Z]+)(?![a-zA-Z0-9_/])/g, '$1\\frac{$2}{$3}');
      // 4. Clean negative signs before \frac
      s = s.replace(/\\frac{-(\d+[a-zA-Z]*)/g, '-\\frac{$1');
      // 5. Multiplication * -> \times
      s = s.replace(/\s*\*\s*/g, ' \\times ');
      // 6. Spacing around =
      s = s.replace(/\s*=\s*/g, ' = ');
      if (prefix) {
        formattedLines.push(`${prefix} $${s.trim()}$`);
      } else {
        formattedLines.push(`$$\\displaystyle ${s.trim()}$$`);
      }
    }
    return formattedLines.join('\n\n');
  }
  renderSafe(input, subject) {
    const rendered = this.render(input, subject);
    return this.sanitizer.bypassSecurityTrustHtml(rendered);
  }
  hasMathIndicators(text) {
    return text.includes('$') || text.includes('\\') || text.includes('{') || text.includes('^') || text.includes('_');
  }
  isSeparateLine(text, matchIndex, matchLength) {
    const prevNewline = text.lastIndexOf('\n', matchIndex - 1);
    const textBeforeOnLine = prevNewline === -1 ? text.substring(0, matchIndex) : text.substring(prevNewline + 1, matchIndex);
    if (textBeforeOnLine.trim().length > 0) {
      return false;
    }
    const matchEnd = matchIndex + matchLength;
    const nextNewline = text.indexOf('\n', matchEnd);
    const textAfterOnLine = nextNewline === -1 ? text.substring(matchEnd) : text.substring(matchEnd, nextNewline);
    if (textAfterOnLine.trim().length > 0) {
      return false;
    }
    return true;
  }
  wrapBareMathOutsideDelimiters(text) {
    const delimRegex = /(\$\$[\s\S]*?\$\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$[^\$]+?\$|\\begin\{[a-zA-Z\*]+\}[\s\S]*?\\end\{[a-zA-Z\*]+\})/g;
    return text.split(delimRegex).map((part, idx) => {
      if (idx % 2 === 1) return part;
      return part.replace(/([A-Za-z0-9\)\]]+)\^(?:\(([^()]+)\)|\{([^{}]+)\}|(-?[A-Za-z0-9]+))/g, (_m, base, parenExp, braceExp, simpleExp) => {
        const exp = parenExp ?? braceExp ?? simpleExp;
        return `$${base}^{${exp}}$`;
      });
    }).join('');
  }
  parseAndRenderMixed(text) {
    text = this.wrapBareMathOutsideDelimiters(text);
    // Priority order:
    // 1. $$ ... $$ (display math or inline if text on same line)
    // 2. \[ ... \] (display math or inline if text on same line)
    // 3. \( ... \) (inline math)
    // 4. $ ... $ (inline math)
    // 5. \begin{env} ... \end{env} (e.g. pmatrix, bmatrix, vmatrix, cases, aligned, etc.)
    // 6. Raw LaTeX command with arguments or scripts: \frac{...}{...}, \sqrt{...}, etc.
    // 7. Standalone LaTeX symbol/command: \alpha, \beta, \pm, \times, etc.
    const mathRegex = /(?:\$\$([\s\S]*?)\$\$)|(?:\\\[([\s\S]*?)\\\])|(?:\\\(([\s\S]*?)\\\))|(?:\$([^\$]+?)\$)|(\\begin\{([a-zA-Z\*]+)\}[\s\S]*?\\end\{\6\})|(\\[a-zA-Z]+(?:\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}|\[[^\[\]]*\]|\^[a-zA-Z0-9]+|_[a-zA-Z0-9]+|\^\{[^{}]*\}|_\{[^{}]*\})+)|(\\[a-zA-Z]+)/g;
    const matches = [];
    let match;
    while ((match = mathRegex.exec(text)) !== null) {
      const startIndex = match.index;
      const rawMatch = match[0];
      const endIndex = startIndex + rawMatch.length;
      let mathContent = '';
      let isExplicitDisplayDelim = false;
      let isEnv = false;
      let isRawCmd = false;
      if (match[1] !== undefined) {
        // $$...$$
        mathContent = match[1];
        isExplicitDisplayDelim = true;
      } else if (match[2] !== undefined) {
        // \[...\]
        mathContent = match[2];
        isExplicitDisplayDelim = true;
      } else if (match[3] !== undefined) {
        // \(...\)
        mathContent = match[3];
      } else if (match[4] !== undefined) {
        // $...$
        mathContent = match[4];
      } else if (match[5] !== undefined) {
        // \begin{env}...\end{env}
        mathContent = match[5];
        isEnv = true;
      } else if (match[7] !== undefined || match[8] !== undefined) {
        // Raw LaTeX command
        mathContent = match[7] || match[8];
        isRawCmd = true;
      }
      // Check if this math match is on its own separate line
      const onSeparateLine = this.isSeparateLine(text, startIndex, rawMatch.length);
      // Display mode is true ONLY when on a separate line AND (explicit display delimiter or standalone environment)
      // When text is on the same line, displayMode MUST be false so equation stays inline beside text!
      const displayMode = onSeparateLine && (isExplicitDisplayDelim || isEnv);
      let renderedHtml = '';
      if (isExplicitDisplayDelim && mathContent.includes('$')) {
        renderedHtml = this.renderCorruptedMixedDisplayMath(mathContent);
      } else if (isRawCmd) {
        // Verify raw command with KaTeX
        try {
          renderedHtml = katex__WEBPACK_IMPORTED_MODULE_0__["default"].renderToString(mathContent.trim(), {
            displayMode: false,
            throwOnError: true,
            output: 'htmlAndMathml'
          });
        } catch (e) {
          // Not a valid LaTeX command (e.g. \Users, \note), ignore and treat as text
          continue;
        }
      } else {
        renderedHtml = this.renderKaTeX(mathContent, displayMode);
      }
      matches.push({
        startIndex,
        endIndex,
        isSeparateLine: onSeparateLine,
        displayMode,
        renderedHtml
      });
    }
    if (matches.length === 0) {
      return this.formatPlainTextHtml(text);
    }
    let result = '';
    let lastIndex = 0;
    for (let i = 0; i < matches.length; i++) {
      const m = matches[i];
      let textBefore = text.substring(lastIndex, m.startIndex);
      // If the upcoming equation is a block display (displayMode: true),
      // remove ONE trailing newline from textBefore to preserve clean spacing without double blank lines
      if (m.displayMode && textBefore.endsWith('\n')) {
        if (textBefore.endsWith('\r\n')) {
          textBefore = textBefore.substring(0, textBefore.length - 2);
        } else {
          textBefore = textBefore.substring(0, textBefore.length - 1);
        }
      }
      // If the preceding equation was a block display (displayMode: true),
      // remove ONE leading newline from textBefore to preserve clean spacing without double blank lines
      const prevMatch = i > 0 ? matches[i - 1] : null;
      if (prevMatch && prevMatch.displayMode) {
        if (textBefore.startsWith('\r\n')) {
          textBefore = textBefore.substring(2);
        } else if (textBefore.startsWith('\n')) {
          textBefore = textBefore.substring(1);
        }
      }
      if (textBefore) {
        result += this.formatPlainTextHtml(textBefore);
      }
      result += m.renderedHtml;
      lastIndex = m.endIndex;
    }
    // Process remaining trailing text
    if (lastIndex < text.length) {
      let remaining = text.substring(lastIndex);
      const lastMatch = matches[matches.length - 1];
      if (lastMatch && lastMatch.displayMode) {
        if (remaining.startsWith('\r\n')) {
          remaining = remaining.substring(2);
        } else if (remaining.startsWith('\n')) {
          remaining = remaining.substring(1);
        }
      }
      if (remaining) {
        // Handle an unclosed trailing $... (e.g., "... = $2^8 = 256.")
        const unclosedMatch = remaining.match(/^([\s\S]*?)\$([^$]+?)([.,;:!?]?)\s*$/);
        if (unclosedMatch && /[\^_\\=+\-*/0-9a-zA-Z]/.test(unclosedMatch[2])) {
          if (unclosedMatch[1]) {
            result += this.formatPlainTextHtml(unclosedMatch[1]);
          }
          result += this.renderKaTeX(unclosedMatch[2], false);
          if (unclosedMatch[3]) {
            result += this.formatPlainTextHtml(unclosedMatch[3]);
          }
        } else {
          result += this.formatPlainTextHtml(remaining);
        }
      }
    }
    return result;
  }
  /**
   * Recovers mixed prose + inline $...$ text that was previously wrapped in $$\displaystyle ...$$.
   */
  renderCorruptedMixedDisplayMath(mathContent) {
    let repaired = (mathContent || '').replace(/^\s*\\displaystyle\b\s*/, '').trim();
    if (!repaired) return '';
    // If an earlier formatter stripped a leading '$' from "$<math>$; ... $<math>$",
    // restore the leading '$' before re-parsing as mixed prose + math.
    const firstDollar = repaired.indexOf('$');
    if (firstDollar > 0) {
      const beforeFirst = repaired.substring(0, firstDollar);
      const afterFirst = repaired.substring(firstDollar + 1);
      const hasMathBefore = /[\\^_]/.test(beforeFirst);
      const startsWithPunctOrSpace = /^[\s,;:.!?]/.test(afterFirst);
      if (hasMathBefore && startsWithPunctOrSpace) {
        repaired = '$' + repaired;
      }
    }
    return this.parseAndRenderMixed(repaired);
  }
  renderKaTeX(latex, displayMode) {
    const clean = (latex || '').trim();
    if (!clean) return '';
    try {
      return katex__WEBPACK_IMPORTED_MODULE_0__["default"].renderToString(clean, {
        displayMode: displayMode,
        throwOnError: false,
        output: 'htmlAndMathml'
      });
    } catch (e) {
      if (!displayMode) {
        try {
          return katex__WEBPACK_IMPORTED_MODULE_0__["default"].renderToString(clean, {
            displayMode: true,
            throwOnError: false,
            output: 'htmlAndMathml'
          });
        } catch (e2) {
          // ignore
        }
      }
      return `<span class="katex-error">${this.escapeHtml(clean)}</span>`;
    }
  }
  static {
    this.ɵfac = function MathService_Factory(t) {
      return new (t || MathService)(_angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵinject"](_angular_platform_browser__WEBPACK_IMPORTED_MODULE_2__.DomSanitizer));
    };
  }
  static {
    this.ɵprov = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵdefineInjectable"]({
      token: MathService,
      factory: MathService.ɵfac,
      providedIn: 'root'
    });
  }
}

/***/ }),

/***/ 8701:
/*!*********************************************************!*\
  !*** ./src/app/shared/services/notification.service.ts ***!
  \*********************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   NotificationService: () => (/* binding */ NotificationService)
/* harmony export */ });
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @angular/core */ 7580);
/* harmony import */ var _angular_material_snack_bar__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @angular/material/snack-bar */ 3347);


class NotificationService {
  constructor(snack) {
    this.snack = snack;
  }
  success(message, action = 'Close') {
    this.snack.open(message, action, {
      duration: 4000,
      horizontalPosition: 'right',
      verticalPosition: 'bottom',
      panelClass: ['snack-success']
    });
  }
  error(message, action = 'Close') {
    this.snack.open(message, action, {
      duration: 6000,
      horizontalPosition: 'right',
      verticalPosition: 'bottom',
      panelClass: ['snack-error']
    });
  }
  warning(message, action = 'Close') {
    this.snack.open(message, action, {
      duration: 6000,
      horizontalPosition: 'right',
      verticalPosition: 'bottom',
      panelClass: ['snack-warning']
    });
  }
  critical(message, action = 'Close') {
    this.snack.open(message, action, {
      duration: 8000,
      horizontalPosition: 'right',
      verticalPosition: 'bottom',
      panelClass: ['snack-critical']
    });
  }
  info(message, action = 'Close') {
    this.snack.open(message, action, {
      duration: 4000,
      horizontalPosition: 'right',
      verticalPosition: 'bottom'
    });
  }
  static {
    this.ɵfac = function NotificationService_Factory(t) {
      return new (t || NotificationService)(_angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵinject"](_angular_material_snack_bar__WEBPACK_IMPORTED_MODULE_1__.MatSnackBar));
    };
  }
  static {
    this.ɵprov = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_0__["ɵɵdefineInjectable"]({
      token: NotificationService,
      factory: NotificationService.ɵfac,
      providedIn: 'root'
    });
  }
}

/***/ }),

/***/ 626:
/*!********************************************************!*\
  !*** ./src/app/shared/services/page-access.service.ts ***!
  \********************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   PageAccessService: () => (/* binding */ PageAccessService)
/* harmony export */ });
/* harmony import */ var rxjs__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! rxjs */ 9452);
/* harmony import */ var rxjs_operators__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! rxjs/operators */ 271);
/* harmony import */ var rxjs_operators__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! rxjs/operators */ 1318);
/* harmony import */ var rxjs_operators__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! rxjs/operators */ 6301);
/* harmony import */ var _api_config__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../api.config */ 1892);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @angular/core */ 7580);
/* harmony import */ var _angular_common_http__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @angular/common/http */ 6443);





class PageAccessService {
  constructor(http) {
    this.http = http;
    // cache stores a shared Observable so multiple callers reuse the same in-flight request
    this.cache = new Map();
    this.permissionAliases = {
      'category': 'Question Banks',
      'categories': 'Question Banks',
      'question bank': 'Question Banks',
      'question banks': 'Question Banks',
      'exam': 'Create/Edit Test',
      'exams': 'Create/Edit Test',
      'test': 'Create/Edit Test',
      'tests': 'Create/Edit Test',
      'manage test': 'Create/Edit Test',
      'create/edit test': 'Create/Edit Test',
      'create/edit paper test': 'Create/Edit Paper Test',
      'paper test': 'Create/Edit Paper Test',
      'create question paper': 'Create/Edit Paper Test',
      'question paper': 'Create/Edit Paper Test',
      'question papers': 'Create/Edit Paper Test',
      'create-question-paper': 'Create/Edit Paper Test',
      'question-papers': 'Create/Edit Paper Test',
      'schedule exam': 'Schedule Test',
      'schedule': 'Schedule Test',
      'schedule test': 'Schedule Test',
      'scheduled tests': 'Schedule Test',
      'schedule paper test': 'Schedule Paper Test',
      'scheduled paper test': 'Schedule Paper Test',
      'scheduled paper tests': 'Schedule Paper Test',
      'exam reports': 'Test Reports',
      'test reports': 'Test Reports',
      'users': 'Users',
      'user': 'Users',
      'questions': 'Questions',
      'question': 'Questions'
    };
  }
  normalizePageName(pageName) {
    const key = (pageName || '').trim().toLowerCase();
    return this.permissionAliases[key] || pageName;
  }
  // fetch for a given user id (or use current user id)
  fetchForUser(userId) {
    if (!userId) {
      console.warn('[PageAccessService] No userId provided for fetchForUser');
      return (0,rxjs__WEBPACK_IMPORTED_MODULE_1__.of)([]);
    }
    // If there's already a cached observable (or completed result wrapped as observable), return it
    if (this.cache.has(userId)) {
      console.debug('[PageAccessService] Returning cached observable for user:', userId);
      return this.cache.get(userId);
    }
    const url = `${_api_config__WEBPACK_IMPORTED_MODULE_0__.API_BASE}/get-user-page-access/${userId}`;
    console.debug('[PageAccessService] Fetching page access from API:', url);
    const req$ = this.http.get(url).pipe((0,rxjs_operators__WEBPACK_IMPORTED_MODULE_2__.map)(res => {
      console.debug('[PageAccessService] API response:', res);
      return res && res.data ? res.data : [];
    }), (0,rxjs_operators__WEBPACK_IMPORTED_MODULE_3__.catchError)(err => {
      console.error('[PageAccessService] Failed to fetch page access:', err);
      this.cache.delete(userId);
      return (0,rxjs__WEBPACK_IMPORTED_MODULE_1__.of)([]);
    }),
    // shareReplay ensures multiple subscribers share the same in-flight HTTP request
    (0,rxjs_operators__WEBPACK_IMPORTED_MODULE_4__.shareReplay)({
      bufferSize: 1,
      refCount: true
    }));
    // store the shared observable immediately so concurrent callers get the same request
    this.cache.set(userId, req$);
    return req$;
  }
  // convenience: check access by page name
  hasPermission(userId, pageName, action) {
    return this.fetchForUser(userId).pipe((0,rxjs_operators__WEBPACK_IMPORTED_MODULE_2__.map)(rows => {
      const targetNorm = this.normalizePageName(pageName).toLowerCase();
      const r = rows.find(x => {
        const rowNorm = this.normalizePageName(x.page_name || '').toLowerCase();
        return rowNorm === targetNorm || x.page_name && x.page_name.toLowerCase() === (pageName || '').toLowerCase();
      });
      if (!r) return false;
      console.debug('[PageAccessService] Checking permission for page:', targetNorm, 'requested:', pageName, 'action:', action);
      console.debug('[PageAccessService] Available rows:', rows);
      switch (action) {
        case 'add':
          return !!r.can_add;
        case 'edit':
          return !!r.can_edit;
        case 'delete':
          return !!r.can_delete;
        default:
          return !!r.can_view;
      }
    }));
  }
  // optional: clear cache for a user
  clearCache(userId) {
    if (userId) {
      this.cache.delete(userId);
    }
  }
  // clear all cached user permissions
  clearAllCache() {
    this.cache.clear();
  }
  static {
    this.ɵfac = function PageAccessService_Factory(t) {
      return new (t || PageAccessService)(_angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵinject"](_angular_common_http__WEBPACK_IMPORTED_MODULE_6__.HttpClient));
    };
  }
  static {
    this.ɵprov = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_5__["ɵɵdefineInjectable"]({
      token: PageAccessService,
      factory: PageAccessService.ɵfac,
      providedIn: 'root'
    });
  }
}

/***/ }),

/***/ 3413:
/*!******************************************************!*\
  !*** ./src/app/shared/services/page-meta.service.ts ***!
  \******************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   PageMetaService: () => (/* binding */ PageMetaService)
/* harmony export */ });
/* harmony import */ var rxjs__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! rxjs */ 5797);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @angular/core */ 7580);


class PageMetaService {
  constructor() {
    this.meta$ = new rxjs__WEBPACK_IMPORTED_MODULE_0__.BehaviorSubject({
      title: '',
      subtitle: ''
    });
  }
  setMeta(title, subtitle) {
    this.meta$.next({
      title,
      subtitle: subtitle || ''
    });
  }
  clear() {
    this.meta$.next({
      title: '',
      subtitle: ''
    });
  }
  getMetaObservable() {
    return this.meta$.asObservable();
  }
  static {
    this.ɵfac = function PageMetaService_Factory(t) {
      return new (t || PageMetaService)();
    };
  }
  static {
    this.ɵprov = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵdefineInjectable"]({
      token: PageMetaService,
      factory: PageMetaService.ɵfac,
      providedIn: 'root'
    });
  }
}

/***/ }),

/***/ 3202:
/*!****************************************************!*\
  !*** ./src/app/shared/services/session.service.ts ***!
  \****************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SessionService: () => (/* binding */ SessionService)
/* harmony export */ });
/* harmony import */ var rxjs_operators__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! rxjs/operators */ 2435);
/* harmony import */ var _api_config__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../api.config */ 1892);
/* harmony import */ var _components_confirm_dialog_confirm_dialog_component__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../components/confirm-dialog/confirm-dialog.component */ 8709);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @angular/core */ 7580);
/* harmony import */ var _angular_material_dialog__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @angular/material/dialog */ 2587);
/* harmony import */ var _angular_common_http__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @angular/common/http */ 6443);
/* harmony import */ var _angular_router__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @angular/router */ 5072);
/* harmony import */ var _home_service_auth_service__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ../../home/service/auth.service */ 2241);








class SessionService {
  get idleTimeoutMs() {
    return this.isAdminOrSuperAdmin() ? 25 * 60 * 1000 : 10 * 60 * 1000;
  }
  constructor(dialog, http, router, ngZone, auth) {
    this.dialog = dialog;
    this.http = http;
    this.router = router;
    this.ngZone = ngZone;
    this.auth = auth;
    this.warningTimeoutMs = 5 * 60 * 1000; // 5-minute countdown grace period (10m + 5m = 15m for User, 25m + 5m = 30m for Admin)
    this.activityEvents = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart'];
    this.listening = false;
    this.lastActivityAt = Date.now();
    this.idleTimer = null;
    this.countdownInterval = null;
    this.warningDialogRef = null;
    this.promptOpen = false;
    this.refreshInProgress = false;
    this.isLoggingOut = false;
  }
  startListening() {
    if (this.listening) return;
    this.listening = true;
    this.activityEvents.forEach(eventName => {
      window.addEventListener(eventName, () => this.recordActivity(), {
        passive: true
      });
    });
    window.addEventListener('sessionExpired', ev => {
      if (this.isLoggingOut || !this.hasLoggedInSession()) return;
      let msg = ev && ev.detail && ev.detail.message ? String(ev.detail.message) : 'Your session has expired';
      if (/pyodbc|operationalerror|sql server|tcp provider|sqlalchemy|traceback/i.test(msg)) {
        msg = 'Your session has expired';
      }
      if (/another device|logged in from another|active on another/i.test(msg)) {
        this.ngZone.run(() => this.promptSingleDeviceLogout('Your account was logged in from another device. Please log in again if needed.'));
      } else {
        this.ngZone.run(() => this.promptExtendOrLogout(msg));
      }
    });
    this.scheduleIdleCheck();
  }
  promptSingleDeviceLogout(message) {
    if (this.isLoggingOut || this.promptOpen || !this.hasLoggedInSession()) return;
    this.stopCountdown();
    this.promptOpen = true;
    const ref = this.dialog.open(_components_confirm_dialog_confirm_dialog_component__WEBPACK_IMPORTED_MODULE_1__.ConfirmDialogComponent, {
      data: {
        title: 'Logged Out',
        message: message,
        confirmText: 'OK',
        cancelText: ''
      },
      disableClose: true
    });
    ref.afterClosed().pipe((0,rxjs_operators__WEBPACK_IMPORTED_MODULE_3__.first)()).subscribe(() => {
      this.promptOpen = false;
      this.clearAndRedirect();
    });
  }
  promptExtendOrLogout(message) {
    if (this.isLoggingOut || this.promptOpen || !this.hasLoggedInSession()) return;
    this.stopCountdown();
    this.promptOpen = true;
    const ref = this.dialog.open(_components_confirm_dialog_confirm_dialog_component__WEBPACK_IMPORTED_MODULE_1__.ConfirmDialogComponent, {
      data: {
        title: 'Session Expired',
        message: message + '\nWould you like to continue your session?',
        confirmText: 'Continue',
        cancelText: 'Logout'
      },
      disableClose: true
    });
    ref.afterClosed().pipe((0,rxjs_operators__WEBPACK_IMPORTED_MODULE_3__.first)()).subscribe(ok => {
      this.promptOpen = false;
      if (ok === true) {
        this.lastActivityAt = Date.now();
        this.tryRefreshToken();
        this.scheduleIdleCheck();
      } else {
        this.doLogout();
      }
    });
  }
  promptWarning() {
    if (this.isLoggingOut || this.promptOpen || !this.hasLoggedInSession()) return;
    this.promptOpen = true;
    const logoutTime = Date.now() + this.warningTimeoutMs;
    const dialogData = {
      title: 'Session Expiring',
      message: 'You have been inactive. You will be logged out in:',
      confirmText: 'Stay Logged In',
      cancelText: 'Logout',
      countdown: '05:00'
    };
    this.updateCountdownDisplay(dialogData, logoutTime);
    this.warningDialogRef = this.dialog.open(_components_confirm_dialog_confirm_dialog_component__WEBPACK_IMPORTED_MODULE_1__.ConfirmDialogComponent, {
      data: dialogData,
      disableClose: true
    });
    this.countdownInterval = setInterval(() => {
      const remainingSec = Math.ceil((logoutTime - Date.now()) / 1000);
      if (remainingSec <= 0) {
        this.stopCountdown();
        this.ngZone.run(() => {
          if (this.warningDialogRef) {
            try {
              this.warningDialogRef.close(false);
            } catch (e) {}
          }
          this.doLogout();
        });
      } else {
        this.ngZone.run(() => {
          this.updateCountdownDisplay(dialogData, logoutTime);
        });
      }
    }, 1000);
    this.warningDialogRef.afterClosed().pipe((0,rxjs_operators__WEBPACK_IMPORTED_MODULE_3__.first)()).subscribe(stayLoggedIn => {
      this.stopCountdown();
      this.warningDialogRef = null;
      this.promptOpen = false;
      if (stayLoggedIn === true) {
        this.lastActivityAt = Date.now();
        this.tryRefreshToken();
        this.scheduleIdleCheck();
      } else {
        this.doLogout();
      }
    });
  }
  updateCountdownDisplay(dialogData, logoutTime) {
    const remainingSec = Math.max(0, Math.ceil((logoutTime - Date.now()) / 1000));
    const minutes = Math.floor(remainingSec / 60);
    const seconds = remainingSec % 60;
    const mm = minutes < 10 ? '0' + minutes : '' + minutes;
    const ss = seconds < 10 ? '0' + seconds : '' + seconds;
    dialogData.countdown = `${mm}:${ss}`;
  }
  stopCountdown() {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
      this.countdownInterval = null;
    }
  }
  tryRefreshToken() {
    if (this.refreshInProgress || !this.hasLoggedInSession()) return;
    this.refreshInProgress = true;
    const raw = sessionStorage.getItem('user');
    let userId = null;
    if (raw) {
      try {
        userId = JSON.parse(raw).user_id || JSON.parse(raw).userId || null;
      } catch (e) {
        userId = null;
      }
    }
    const url = `${_api_config__WEBPACK_IMPORTED_MODULE_0__.API_BASE}/refresh-token`;
    const payload = {};
    if (userId) payload.user_id = userId;
    this.http.post(url, payload).pipe((0,rxjs_operators__WEBPACK_IMPORTED_MODULE_3__.first)()).subscribe({
      next: res => {
        try {
          if (res && res.token) {
            console.debug('[SessionService] Token refreshed successfully. Updated sessionStorage token:', res.token.substring(0, 8) + '...');
            sessionStorage.setItem('token', res.token);
          }
          if (res && res.user) {
            sessionStorage.setItem('user', JSON.stringify(res.user));
          }
        } catch (e) {}
      },
      error: err => {
        this.refreshInProgress = false;
        if (err && (err.status === 401 || err.status === 403)) {
          const msg = err.error && (err.error.statusMessage || err.error.message) ? err.error.statusMessage || err.error.message : 'Your session could not be renewed. Please log in again.';
          this.ngZone.run(() => this.promptSingleDeviceLogout(msg));
        } else {
          console.warn('Unable to refresh the session; keeping existing login state.', err);
        }
      },
      complete: () => {
        this.refreshInProgress = false;
      }
    });
  }
  recordActivity() {
    if (this.promptOpen || this.isLoggingOut) return;
    this.lastActivityAt = Date.now();
    if (!this.idleTimer) this.scheduleIdleCheck();
  }
  scheduleIdleCheck() {
    if (this.idleTimer) clearTimeout(this.idleTimer);
    if (this.isLoggingOut) return;
    const remainingMs = Math.max(0, this.idleTimeoutMs - (Date.now() - this.lastActivityAt));
    this.idleTimer = setTimeout(() => {
      this.idleTimer = null;
      if (this.isLoggingOut) return;
      if (!this.hasBeenIdle()) {
        this.scheduleIdleCheck();
        return;
      }
      this.ngZone.run(() => {
        this.promptWarning();
      });
    }, remainingMs);
  }
  isAdminOrSuperAdmin() {
    try {
      const raw = sessionStorage.getItem('user');
      let role = '';
      if (raw) {
        const user = JSON.parse(raw);
        role = String(user.role || user.user_role || sessionStorage.getItem('userRole') || '').toLowerCase();
      } else {
        const u = this.auth?.currentUserValue;
        if (u) role = String(u.role || u.user_role || '').toLowerCase();
      }
      return ['admin', 'super_admin', 'superadmin', 'super-admin'].includes(role);
    } catch (e) {
      return false;
    }
  }
  hasBeenIdle() {
    return Date.now() - this.lastActivityAt >= this.idleTimeoutMs;
  }
  hasLoggedInSession() {
    try {
      return !!sessionStorage.getItem('token') && !!sessionStorage.getItem('user');
    } catch (e) {
      return false;
    }
  }
  doLogout() {
    if (this.isLoggingOut) return;
    this.clearAndRedirect();
  }
  clearAndRedirect() {
    this.isLoggingOut = true;
    this.stopCountdown();
    if (this.idleTimer) clearTimeout(this.idleTimer);
    this.idleTimer = null;
    this.promptOpen = false;
    this.refreshInProgress = false;
    try {
      this.auth.logout();
    } catch (e) {
      try {
        sessionStorage.removeItem('token');
        sessionStorage.removeItem('user');
        sessionStorage.removeItem('isLogin');
        sessionStorage.removeItem('userRole');
      } catch (e) {}
    }
    this.ngZone.run(() => {
      try {
        this.dialog.closeAll();
      } catch (e) {}
      this.router.navigate(['/login']).then(navigated => {
        if (!navigated) {
          window.location.href = '/login';
        }
      }).catch(() => {
        window.location.href = '/login';
      });
    });
  }
  static {
    this.ɵfac = function SessionService_Factory(t) {
      return new (t || SessionService)(_angular_core__WEBPACK_IMPORTED_MODULE_4__["ɵɵinject"](_angular_material_dialog__WEBPACK_IMPORTED_MODULE_5__.MatDialog), _angular_core__WEBPACK_IMPORTED_MODULE_4__["ɵɵinject"](_angular_common_http__WEBPACK_IMPORTED_MODULE_6__.HttpClient), _angular_core__WEBPACK_IMPORTED_MODULE_4__["ɵɵinject"](_angular_router__WEBPACK_IMPORTED_MODULE_7__.Router), _angular_core__WEBPACK_IMPORTED_MODULE_4__["ɵɵinject"](_angular_core__WEBPACK_IMPORTED_MODULE_4__.NgZone), _angular_core__WEBPACK_IMPORTED_MODULE_4__["ɵɵinject"](_home_service_auth_service__WEBPACK_IMPORTED_MODULE_2__.AuthService));
    };
  }
  static {
    this.ɵprov = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_4__["ɵɵdefineInjectable"]({
      token: SessionService,
      factory: SessionService.ɵfac,
      providedIn: 'root'
    });
  }
}

/***/ }),

/***/ 546:
/*!****************************************************!*\
  !*** ./src/app/shared/services/sidenav.service.ts ***!
  \****************************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SidenavService: () => (/* binding */ SidenavService)
/* harmony export */ });
/* harmony import */ var rxjs__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! rxjs */ 5797);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @angular/core */ 7580);


class SidenavService {
  get isMobileOpen() {
    return this.isMobileOpenSubject.value;
  }
  constructor() {
    this.isMobileOpenSubject = new rxjs__WEBPACK_IMPORTED_MODULE_0__.BehaviorSubject(false);
    this.isMobileOpen$ = this.isMobileOpenSubject.asObservable();
    this.isCollapsedSubject = new rxjs__WEBPACK_IMPORTED_MODULE_0__.BehaviorSubject(false);
    this.isCollapsed$ = this.isCollapsedSubject.asObservable();
    this.isMobileOpen$.subscribe(open => {
      try {
        if (open) {
          document.body.classList.add('mobile-nav-open');
        } else {
          document.body.classList.remove('mobile-nav-open');
        }
      } catch (e) {/* SSR or test guard */}
    });
  }
  get isCollapsed() {
    return this.isCollapsedSubject.value;
  }
  toggleMobile() {
    this.isMobileOpenSubject.next(!this.isMobileOpenSubject.value);
  }
  openMobile() {
    this.isMobileOpenSubject.next(true);
  }
  closeMobile() {
    this.isMobileOpenSubject.next(false);
  }
  toggleCollapse() {
    this.isCollapsedSubject.next(!this.isCollapsedSubject.value);
  }
  setCollapsed(collapsed) {
    this.isCollapsedSubject.next(collapsed);
  }
  static {
    this.ɵfac = function SidenavService_Factory(t) {
      return new (t || SidenavService)();
    };
  }
  static {
    this.ɵprov = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_1__["ɵɵdefineInjectable"]({
      token: SidenavService,
      factory: SidenavService.ɵfac,
      providedIn: 'root'
    });
  }
}

/***/ }),

/***/ 3887:
/*!*****************************************!*\
  !*** ./src/app/shared/shared.module.ts ***!
  \*****************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SharedModule: () => (/* binding */ SharedModule)
/* harmony export */ });
/* harmony import */ var _angular_common__WEBPACK_IMPORTED_MODULE_17__ = __webpack_require__(/*! @angular/common */ 316);
/* harmony import */ var _components_heading_heading_component__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./components/heading/heading.component */ 2893);
/* harmony import */ var _components_unauthorized_unauthorized_component__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./components/unauthorized/unauthorized.component */ 6727);
/* harmony import */ var _components_confirm_dialog_confirm_dialog_component__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! ./components/confirm-dialog/confirm-dialog.component */ 8709);
/* harmony import */ var _components_loader_loader_component__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./components/loader/loader.component */ 765);
/* harmony import */ var _components_navbar_main_navbar_main_component__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./components/navbar-main/navbar-main.component */ 4481);
/* harmony import */ var _components_side_nav_side_nav_component__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./components/side-nav/side-nav.component */ 8277);
/* harmony import */ var _components_top_sticky_top_sticky_component__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./components/top-sticky/top-sticky.component */ 4105);
/* harmony import */ var _angular_router__WEBPACK_IMPORTED_MODULE_19__ = __webpack_require__(/*! @angular/router */ 5072);
/* harmony import */ var _angular_material_chips__WEBPACK_IMPORTED_MODULE_20__ = __webpack_require__(/*! @angular/material/chips */ 2772);
/* harmony import */ var _angular_material_icon__WEBPACK_IMPORTED_MODULE_32__ = __webpack_require__(/*! @angular/material/icon */ 3840);
/* harmony import */ var _angular_material_snack_bar__WEBPACK_IMPORTED_MODULE_21__ = __webpack_require__(/*! @angular/material/snack-bar */ 3347);
/* harmony import */ var _angular_material_dialog__WEBPACK_IMPORTED_MODULE_22__ = __webpack_require__(/*! @angular/material/dialog */ 2587);
/* harmony import */ var _angular_material_paginator__WEBPACK_IMPORTED_MODULE_23__ = __webpack_require__(/*! @angular/material/paginator */ 4624);
/* harmony import */ var _angular_forms__WEBPACK_IMPORTED_MODULE_31__ = __webpack_require__(/*! @angular/forms */ 4456);
/* harmony import */ var _angular_material_form_field__WEBPACK_IMPORTED_MODULE_24__ = __webpack_require__(/*! @angular/material/form-field */ 4950);
/* harmony import */ var _angular_material_input__WEBPACK_IMPORTED_MODULE_25__ = __webpack_require__(/*! @angular/material/input */ 5541);
/* harmony import */ var _angular_material_button__WEBPACK_IMPORTED_MODULE_26__ = __webpack_require__(/*! @angular/material/button */ 4175);
/* harmony import */ var _angular_material_table__WEBPACK_IMPORTED_MODULE_27__ = __webpack_require__(/*! @angular/material/table */ 7697);
/* harmony import */ var _angular_common_http__WEBPACK_IMPORTED_MODULE_18__ = __webpack_require__(/*! @angular/common/http */ 6443);
/* harmony import */ var _angular_material_select__WEBPACK_IMPORTED_MODULE_28__ = __webpack_require__(/*! @angular/material/select */ 5175);
/* harmony import */ var _angular_material_slide_toggle__WEBPACK_IMPORTED_MODULE_29__ = __webpack_require__(/*! @angular/material/slide-toggle */ 8827);
/* harmony import */ var _angular_material_sort__WEBPACK_IMPORTED_MODULE_30__ = __webpack_require__(/*! @angular/material/sort */ 2047);
/* harmony import */ var _directives_directives_module__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! ./directives/directives.module */ 1445);
/* harmony import */ var _guards_permission_guard__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ./guards/permission.guard */ 885);
/* harmony import */ var _icons_icon_module__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ./icons/icon.module */ 5594);
/* harmony import */ var _components_date_range_picker_dialog_date_range_picker_dialog_component__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ./components/date-range-picker-dialog/date-range-picker-dialog.component */ 7235);
/* harmony import */ var _pipes_localized_date_pipe__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! ./pipes/localized-date.pipe */ 742);
/* harmony import */ var _components_math_render_math_render_component__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! ./components/math-render/math-render.component */ 5233);
/* harmony import */ var _pipes_math_pipe__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! ./pipes/math.pipe */ 6568);
/* harmony import */ var _components_math_quick_tools_math_quick_tools_component__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! ./components/math-quick-tools/math-quick-tools.component */ 3631);
/* harmony import */ var _components_ai_credits_alert_ai_credit_alert_component__WEBPACK_IMPORTED_MODULE_15__ = __webpack_require__(/*! ./components/ai-credits-alert/ai-credit-alert.component */ 32);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_16__ = __webpack_require__(/*! @angular/core */ 7580);

































class SharedModule {
  static {
    this.ɵfac = function SharedModule_Factory(t) {
      return new (t || SharedModule)();
    };
  }
  static {
    this.ɵmod = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_16__["ɵɵdefineNgModule"]({
      type: SharedModule
    });
  }
  static {
    this.ɵinj = /*@__PURE__*/_angular_core__WEBPACK_IMPORTED_MODULE_16__["ɵɵdefineInjector"]({
      providers: [_guards_permission_guard__WEBPACK_IMPORTED_MODULE_8__.PermissionGuard],
      imports: [_angular_common__WEBPACK_IMPORTED_MODULE_17__.CommonModule, _angular_common_http__WEBPACK_IMPORTED_MODULE_18__.HttpClientModule, _angular_router__WEBPACK_IMPORTED_MODULE_19__.RouterModule, _angular_material_chips__WEBPACK_IMPORTED_MODULE_20__.MatChipsModule, _angular_material_snack_bar__WEBPACK_IMPORTED_MODULE_21__.MatSnackBarModule, _angular_material_dialog__WEBPACK_IMPORTED_MODULE_22__.MatDialogModule, _angular_material_paginator__WEBPACK_IMPORTED_MODULE_23__.MatPaginatorModule, _components_heading_heading_component__WEBPACK_IMPORTED_MODULE_0__.HeadingComponent, _components_loader_loader_component__WEBPACK_IMPORTED_MODULE_3__.LoaderComponent, _components_navbar_main_navbar_main_component__WEBPACK_IMPORTED_MODULE_4__.NavbarMainComponent, _components_side_nav_side_nav_component__WEBPACK_IMPORTED_MODULE_5__.SideNavComponent, _components_top_sticky_top_sticky_component__WEBPACK_IMPORTED_MODULE_6__.TopStickyComponent, _angular_material_form_field__WEBPACK_IMPORTED_MODULE_24__.MatFormFieldModule, _angular_material_input__WEBPACK_IMPORTED_MODULE_25__.MatInputModule, _angular_material_button__WEBPACK_IMPORTED_MODULE_26__.MatButtonModule, _angular_material_table__WEBPACK_IMPORTED_MODULE_27__.MatTableModule, _angular_material_select__WEBPACK_IMPORTED_MODULE_28__.MatSelectModule, _angular_material_slide_toggle__WEBPACK_IMPORTED_MODULE_29__.MatSlideToggleModule, _angular_material_sort__WEBPACK_IMPORTED_MODULE_30__.MatSortModule, _angular_forms__WEBPACK_IMPORTED_MODULE_31__.FormsModule, _directives_directives_module__WEBPACK_IMPORTED_MODULE_7__.DirectivesModule, _icons_icon_module__WEBPACK_IMPORTED_MODULE_9__.IconModule, _components_math_render_math_render_component__WEBPACK_IMPORTED_MODULE_12__.MathRenderComponent, _components_math_quick_tools_math_quick_tools_component__WEBPACK_IMPORTED_MODULE_14__.MathQuickToolsComponent, _components_ai_credits_alert_ai_credit_alert_component__WEBPACK_IMPORTED_MODULE_15__.AiCreditAlertComponent, _angular_material_chips__WEBPACK_IMPORTED_MODULE_20__.MatChipsModule, _angular_material_icon__WEBPACK_IMPORTED_MODULE_32__.MatIconModule, _angular_material_snack_bar__WEBPACK_IMPORTED_MODULE_21__.MatSnackBarModule, _angular_material_dialog__WEBPACK_IMPORTED_MODULE_22__.MatDialogModule, _angular_common_http__WEBPACK_IMPORTED_MODULE_18__.HttpClientModule, _angular_material_paginator__WEBPACK_IMPORTED_MODULE_23__.MatPaginatorModule, _angular_material_form_field__WEBPACK_IMPORTED_MODULE_24__.MatFormFieldModule, _angular_material_input__WEBPACK_IMPORTED_MODULE_25__.MatInputModule, _angular_material_button__WEBPACK_IMPORTED_MODULE_26__.MatButtonModule, _angular_material_table__WEBPACK_IMPORTED_MODULE_27__.MatTableModule, _angular_material_select__WEBPACK_IMPORTED_MODULE_28__.MatSelectModule, _angular_material_slide_toggle__WEBPACK_IMPORTED_MODULE_29__.MatSlideToggleModule, _angular_material_sort__WEBPACK_IMPORTED_MODULE_30__.MatSortModule, _angular_forms__WEBPACK_IMPORTED_MODULE_31__.FormsModule, _directives_directives_module__WEBPACK_IMPORTED_MODULE_7__.DirectivesModule]
    });
  }
}
(function () {
  (typeof ngJitMode === "undefined" || ngJitMode) && _angular_core__WEBPACK_IMPORTED_MODULE_16__["ɵɵsetNgModuleScope"](SharedModule, {
    declarations: [_components_unauthorized_unauthorized_component__WEBPACK_IMPORTED_MODULE_1__.UnauthorizedComponent, _components_confirm_dialog_confirm_dialog_component__WEBPACK_IMPORTED_MODULE_2__.ConfirmDialogComponent, _components_date_range_picker_dialog_date_range_picker_dialog_component__WEBPACK_IMPORTED_MODULE_10__.DateRangePickerDialogComponent, _pipes_localized_date_pipe__WEBPACK_IMPORTED_MODULE_11__.LocalizedDatePipe],
    imports: [_angular_common__WEBPACK_IMPORTED_MODULE_17__.CommonModule, _angular_common_http__WEBPACK_IMPORTED_MODULE_18__.HttpClientModule, _angular_router__WEBPACK_IMPORTED_MODULE_19__.RouterModule, _angular_material_chips__WEBPACK_IMPORTED_MODULE_20__.MatChipsModule, _angular_material_snack_bar__WEBPACK_IMPORTED_MODULE_21__.MatSnackBarModule, _angular_material_dialog__WEBPACK_IMPORTED_MODULE_22__.MatDialogModule, _angular_material_paginator__WEBPACK_IMPORTED_MODULE_23__.MatPaginatorModule, _components_heading_heading_component__WEBPACK_IMPORTED_MODULE_0__.HeadingComponent, _components_loader_loader_component__WEBPACK_IMPORTED_MODULE_3__.LoaderComponent, _components_navbar_main_navbar_main_component__WEBPACK_IMPORTED_MODULE_4__.NavbarMainComponent, _components_side_nav_side_nav_component__WEBPACK_IMPORTED_MODULE_5__.SideNavComponent, _components_top_sticky_top_sticky_component__WEBPACK_IMPORTED_MODULE_6__.TopStickyComponent, _angular_material_form_field__WEBPACK_IMPORTED_MODULE_24__.MatFormFieldModule, _angular_material_input__WEBPACK_IMPORTED_MODULE_25__.MatInputModule, _angular_material_button__WEBPACK_IMPORTED_MODULE_26__.MatButtonModule, _angular_material_table__WEBPACK_IMPORTED_MODULE_27__.MatTableModule, _angular_material_select__WEBPACK_IMPORTED_MODULE_28__.MatSelectModule, _angular_material_slide_toggle__WEBPACK_IMPORTED_MODULE_29__.MatSlideToggleModule, _angular_material_sort__WEBPACK_IMPORTED_MODULE_30__.MatSortModule, _angular_forms__WEBPACK_IMPORTED_MODULE_31__.FormsModule, _directives_directives_module__WEBPACK_IMPORTED_MODULE_7__.DirectivesModule, _icons_icon_module__WEBPACK_IMPORTED_MODULE_9__.IconModule, _components_math_render_math_render_component__WEBPACK_IMPORTED_MODULE_12__.MathRenderComponent, _pipes_math_pipe__WEBPACK_IMPORTED_MODULE_13__.MathRenderPipe, _components_math_quick_tools_math_quick_tools_component__WEBPACK_IMPORTED_MODULE_14__.MathQuickToolsComponent, _components_ai_credits_alert_ai_credit_alert_component__WEBPACK_IMPORTED_MODULE_15__.AiCreditAlertComponent],
    exports: [_angular_material_chips__WEBPACK_IMPORTED_MODULE_20__.MatChipsModule, _angular_material_icon__WEBPACK_IMPORTED_MODULE_32__.MatIconModule, _angular_material_snack_bar__WEBPACK_IMPORTED_MODULE_21__.MatSnackBarModule, _angular_material_dialog__WEBPACK_IMPORTED_MODULE_22__.MatDialogModule, _angular_common_http__WEBPACK_IMPORTED_MODULE_18__.HttpClientModule, _angular_material_paginator__WEBPACK_IMPORTED_MODULE_23__.MatPaginatorModule, _components_heading_heading_component__WEBPACK_IMPORTED_MODULE_0__.HeadingComponent, _components_loader_loader_component__WEBPACK_IMPORTED_MODULE_3__.LoaderComponent, _components_navbar_main_navbar_main_component__WEBPACK_IMPORTED_MODULE_4__.NavbarMainComponent, _components_side_nav_side_nav_component__WEBPACK_IMPORTED_MODULE_5__.SideNavComponent, _components_top_sticky_top_sticky_component__WEBPACK_IMPORTED_MODULE_6__.TopStickyComponent, _angular_material_form_field__WEBPACK_IMPORTED_MODULE_24__.MatFormFieldModule, _angular_material_input__WEBPACK_IMPORTED_MODULE_25__.MatInputModule, _angular_material_button__WEBPACK_IMPORTED_MODULE_26__.MatButtonModule, _angular_material_table__WEBPACK_IMPORTED_MODULE_27__.MatTableModule, _angular_material_select__WEBPACK_IMPORTED_MODULE_28__.MatSelectModule, _angular_material_slide_toggle__WEBPACK_IMPORTED_MODULE_29__.MatSlideToggleModule, _angular_material_sort__WEBPACK_IMPORTED_MODULE_30__.MatSortModule, _angular_forms__WEBPACK_IMPORTED_MODULE_31__.FormsModule, _directives_directives_module__WEBPACK_IMPORTED_MODULE_7__.DirectivesModule, _components_unauthorized_unauthorized_component__WEBPACK_IMPORTED_MODULE_1__.UnauthorizedComponent, _components_date_range_picker_dialog_date_range_picker_dialog_component__WEBPACK_IMPORTED_MODULE_10__.DateRangePickerDialogComponent, _pipes_localized_date_pipe__WEBPACK_IMPORTED_MODULE_11__.LocalizedDatePipe, _components_math_render_math_render_component__WEBPACK_IMPORTED_MODULE_12__.MathRenderComponent, _pipes_math_pipe__WEBPACK_IMPORTED_MODULE_13__.MathRenderPipe, _components_math_quick_tools_math_quick_tools_component__WEBPACK_IMPORTED_MODULE_14__.MathQuickToolsComponent, _components_ai_credits_alert_ai_credit_alert_component__WEBPACK_IMPORTED_MODULE_15__.AiCreditAlertComponent]
  });
})();

/***/ }),

/***/ 3653:
/*!*************************************!*\
  !*** ./src/environments/version.ts ***!
  \*************************************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   APP_VERSION: () => (/* binding */ APP_VERSION)
/* harmony export */ });
const APP_VERSION = '2.6.19';

/***/ }),

/***/ 4429:
/*!*********************!*\
  !*** ./src/main.ts ***!
  \*********************/
/***/ ((__unused_webpack_module, __webpack_exports__, __webpack_require__) => {

__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _angular_platform_browser__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @angular/platform-browser */ 436);
/* harmony import */ var _angular_core__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @angular/core */ 7580);
/* harmony import */ var _app_app_component__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ./app/app.component */ 92);
/* harmony import */ var _app_app_module__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ./app/app.module */ 635);




(0,_angular_platform_browser__WEBPACK_IMPORTED_MODULE_2__.bootstrapApplication)(_app_app_component__WEBPACK_IMPORTED_MODULE_0__.AppComponent, {
  providers: [(0,_angular_core__WEBPACK_IMPORTED_MODULE_3__.importProvidersFrom)(_app_app_module__WEBPACK_IMPORTED_MODULE_1__.AppModule)]
}).then(appRef => {
  try {
    const win = window;
    // expose injector so utility helpers can access Angular services
    const injector = appRef._injector || appRef.injector || null;
    if (injector) win.__rootInjector = injector;
    // drain any queued notifications created before injector was ready
    try {
      const queue = win.__notifyQueue || [];
      if (queue && queue.length && injector) {
        Promise.resolve(/*! import() */).then(__webpack_require__.bind(__webpack_require__, /*! @angular/material/snack-bar */ 3347)).then(mod => {
          try {
            const MatSnackBar = mod.MatSnackBar;
            const snack = injector.get(MatSnackBar);
            for (const item of queue) {
              try {
                clearTimeout(item.fallbackTimer);
              } catch (e) {}
              const config = {
                duration: item.severity === 'error' ? 6000 : 4000,
                horizontalPosition: 'right',
                verticalPosition: 'bottom'
              };
              snack.open(item.message, 'Close', config);
            }
          } catch (e) {/* ignore */}
        }).catch(e => {});
      }
      win.__notifyQueue = [];
    } catch (e) {/* ignore if material not available or errors during import */}
  } catch (e) {}
}).catch(err => console.error(err));

/***/ })

},
/******/ __webpack_require__ => { // webpackRuntimeModules
/******/ var __webpack_exec__ = (moduleId) => (__webpack_require__(__webpack_require__.s = moduleId))
/******/ __webpack_require__.O(0, ["vendor"], () => (__webpack_exec__(4429)));
/******/ var __webpack_exports__ = __webpack_require__.O();
/******/ }
]);
//# sourceMappingURL=main.js.map