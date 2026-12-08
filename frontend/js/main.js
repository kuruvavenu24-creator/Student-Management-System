'use strict';

(() => {
  const PAGE_REGISTRY = Object.freeze({
    'page-dashboard': Object.freeze({
      key: 'dashboard',
      id: 'page-dashboard',
      label: 'Admin Dashboard',
    }),
    'page-students': Object.freeze({
      key: 'students',
      id: 'page-students',
      label: 'Student Directory',
    }),
    'page-add-student': Object.freeze({
      key: 'addStudent',
      id: 'page-add-student',
      label: 'Add New Student',
    }),
    'page-edit-student': Object.freeze({
      key: 'editStudent',
      id: 'page-edit-student',
      label: 'Edit Student Record',
    }),
    'page-departments': Object.freeze({
      key: 'departments',
      id: 'page-departments',
      label: 'Academic Departments',
    }),
    'page-courses': Object.freeze({
      key: 'courses',
      id: 'page-courses',
      label: 'Courses & Academic Programs',
    }),
    'page-login': Object.freeze({
      key: 'login',
      id: 'page-login',
      label: 'Admin Sign In',
    }),
    'page-forgot-password': Object.freeze({
      key: 'forgotPassword',
      id: 'page-forgot-password',
      label: 'Forgot Password',
    }),
    'page-reset-password': Object.freeze({
      key: 'resetPassword',
      id: 'page-reset-password',
      label: 'Reset Password',
    }),
  });

  const PATH_TO_PAGE_ID = Object.freeze({
    'index.html': 'page-dashboard',
    'students.html': 'page-students',
    'add-student.html': 'page-add-student',
    'edit-student.html': 'page-edit-student',
    'departments.html': 'page-departments',
    'courses.html': 'page-courses',
    'login.html': 'page-login',
    'forgot-password.html': 'page-forgot-password',
    'reset-password.html': 'page-reset-password',
  });

  const registeredListeners = new WeakMap();
  let isAppInitialized = false;

  /**
   * Check whether a value is a non-null DOM Element or EventTarget.
   * @param {unknown} target
   * @returns {boolean}
   */
  const elementExists = (target) =>
    target instanceof Element || target instanceof Document || target instanceof Window;

  /**
   * Safely query a single DOM element within a root node.
   * @param {string} selector
   * @param {Document | Element} [root=document]
   * @returns {Element | null}
   */
  const selectOne = (selector, root = document) => {
    if (typeof selector !== 'string' || selector.trim() === '' || !root?.querySelector) {
      return null;
    }

    try {
      return root.querySelector(selector);
    } catch (error) {
      console.error(`[SMS] Invalid CSS selector "${selector}":`, error);
      return null;
    }
  };

  /**
   * Safely query multiple DOM elements as a static array.
   * @param {string} selector
   * @param {Document | Element} [root=document]
   * @returns {Element[]}
   */
  const selectAll = (selector, root = document) => {
    if (typeof selector !== 'string' || selector.trim() === '' || !root?.querySelectorAll) {
      return [];
    }

    try {
      return Array.from(root.querySelectorAll(selector));
    } catch (error) {
      console.error(`[SMS] Invalid CSS selector "${selector}":`, error);
      return [];
    }
  };

  /**
   * Safely attach an event listener without creating duplicate bindings.
   * @param {EventTarget | null | undefined} target
   * @param {string} eventType
   * @param {EventListenerOrEventListenerObject} handler
   * @param {AddEventListenerOptions | boolean} [options]
   * @returns {boolean}
   */
  const onEvent = (target, eventType, handler, options) => {
    if (!elementExists(target) || typeof eventType !== 'string' || eventType.trim() === '') {
      return false;
    }

    if (typeof handler !== 'function') {
      console.warn(`[SMS] Expected a function handler for "${eventType}" event.`);
      return false;
    }

    let eventMap = registeredListeners.get(target);
    if (!eventMap) {
      eventMap = new Map();
      registeredListeners.set(target, eventMap);
    }

    let handlers = eventMap.get(eventType);
    if (!handlers) {
      handlers = new WeakSet();
      eventMap.set(eventType, handlers);
    }

    if (handlers.has(handler)) {
      return false;
    }

    target.addEventListener(eventType, handler, options);
    handlers.add(handler);
    return true;
  };

  /**
   * Identify the active page from the body ID or fallback filename.
   * @returns {{ key: string, id: string, label: string } | null}
   */
  const detectCurrentPage = () => {
    const bodyId = document.body?.id ?? '';
    if (Object.hasOwn(PAGE_REGISTRY, bodyId)) {
      return PAGE_REGISTRY[bodyId];
    }

    const fileName = window.location.pathname.split('/').pop() || 'index.html';
    const fallbackId = Object.hasOwn(PATH_TO_PAGE_ID, fileName) ? PATH_TO_PAGE_ID[fileName] : '';
    return Object.hasOwn(PAGE_REGISTRY, fallbackId) ? PAGE_REGISTRY[fallbackId] : null;
  };

  /**
   * Layout-only helper (Phase 2): Bind the responsive mobile sidebar drawer
   * toggle, close button, backdrop click, Escape dismissal, and media reset.
   */
  const initResponsiveDrawer = () => {
    const toggleBtn = selectOne('#mobile-nav-toggle');
    const closeBtn = selectOne('#sidebar-close-btn');
    const sidebar = selectOne('#sidebar');
    const backdrop = selectOne('#sidebar-backdrop');

    if (!elementExists(toggleBtn) || !elementExists(sidebar)) {
      return;
    }

    const drawerMedia = window.matchMedia('(max-width: 1024px)');

    const setDrawerState = (isOpen, restoreFocus = false) => {
      sidebar.classList.toggle('is-open', isOpen);
      if (elementExists(backdrop)) {
        backdrop.classList.toggle('is-visible', isOpen);
      }
      toggleBtn.setAttribute('aria-expanded', String(isOpen));

      if (isOpen && elementExists(closeBtn) && typeof closeBtn.focus === 'function') {
        closeBtn.focus();
      } else if (!isOpen && restoreFocus && typeof toggleBtn.focus === 'function') {
        toggleBtn.focus();
      }
    };

    onEvent(toggleBtn, 'click', () => {
      const currentlyOpen = sidebar.classList.contains('is-open');
      setDrawerState(!currentlyOpen, false);
    });

    if (elementExists(closeBtn)) {
      onEvent(closeBtn, 'click', () => setDrawerState(false, true));
    }

    if (elementExists(backdrop)) {
      onEvent(backdrop, 'click', () => setDrawerState(false, true));
    }

    onEvent(document, 'keydown', (event) => {
      if (event.key === 'Escape' && sidebar.classList.contains('is-open')) {
        setDrawerState(false, true);
      }
    });

    const handleViewportChange = (event) => {
      if (!event.matches && sidebar.classList.contains('is-open')) {
        setDrawerState(false, false);
      }
    };

    if (typeof drawerMedia.addEventListener === 'function') {
      onEvent(drawerMedia, 'change', handleViewportChange);
    }
  };

  /**
   * Layout-only helper (Phase 2): Keep aria-expanded synchronized on topbar
   * popover triggers when native popovers toggle via click or light-dismiss.
   */
  const initPopoverTriggerAria = () => {
    const triggers = selectAll('[popovertarget]');

    for (const trigger of triggers) {
      const targetId = trigger.getAttribute('popovertarget');
      if (!targetId) {
        continue;
      }

      const panel = document.getElementById(targetId);
      if (!elementExists(panel)) {
        continue;
      }

      onEvent(panel, 'toggle', (event) => {
        const isOpen = event.newState === 'open';
        trigger.setAttribute('aria-expanded', String(isOpen));
      });
    }
  };

  const initDashboardPage = () => {
    const statsCards = selectAll('#stats-grid .stat-card');
    const recentStudentsTable = selectOne('#recent-students-table');

    if (statsCards.length === 0 || !elementExists(recentStudentsTable)) {
      console.warn('[SMS] Dashboard containers were not found.');
    }
  };

  const initStudentsPage = () => {
    const searchForm = selectOne('#student-search-form');
    const studentsTable = selectOne('#students-table');

    if (!elementExists(searchForm) || !elementExists(studentsTable)) {
      console.warn('[SMS] Student directory sections were not found.');
    }
  };

  const initAddStudentPage = () => {
    const addStudentForm = selectOne('#add-student-form');
    const studentIdInput = selectOne('#student-id');

    if (!elementExists(addStudentForm)) {
      console.warn('[SMS] Add Student form (#add-student-form) was not found.');
      return;
    }

    const handleFormReset = () => {
      // Wait for the browser's native reset pass to finish before shifting focus.
      window.requestAnimationFrame(() => {
        if (elementExists(studentIdInput) && typeof studentIdInput.focus === 'function') {
          studentIdInput.focus();
          console.info('[SMS] Add Student form reset; focus moved to #student-id.');
        }
      });
    };

    onEvent(addStudentForm, 'reset', handleFormReset);
  };

  const initEditStudentPage = () => {
    const editStudentForm = selectOne('#edit-student-form');

    if (!elementExists(editStudentForm)) {
      console.warn('[SMS] Edit Student form (#edit-student-form) was not found.');
    }
  };

  const initDepartmentsPage = () => {
    const departmentsTable = selectOne('#departments-table');
    const departmentForm = selectOne('#department-form');

    if (!elementExists(departmentsTable) || !elementExists(departmentForm)) {
      console.warn('[SMS] Department management sections were not found.');
    }
  };

  const initCoursesPage = () => {
    const coursesTable = selectOne('#courses-table');
    const courseForm = selectOne('#course-form');

    if (!elementExists(coursesTable) || !elementExists(courseForm)) {
      console.warn('[SMS] Course management sections were not found.');
    }
  };

  const initLoginPage = () => {
    const loginForm = selectOne('#admin-login-form');

    if (!elementExists(loginForm)) {
      console.warn('[SMS] Admin login form (#admin-login-form) was not found.');
    }
  };

  const initForgotPasswordPage = () => {
    const forgotForm = selectOne('#forgot-password-form');

    if (!elementExists(forgotForm)) {
      console.warn('[SMS] Forgot Password form (#forgot-password-form) was not found.');
    }
  };

  const initResetPasswordPage = () => {
    const resetForm = selectOne('#reset-password-form');

    if (!elementExists(resetForm)) {
      console.warn('[SMS] Reset Password form (#reset-password-form) was not found.');
    }
  };

  const PAGE_INITIALIZERS = Object.freeze({
    dashboard: initDashboardPage,
    students: initStudentsPage,
    addStudent: initAddStudentPage,
    editStudent: initEditStudentPage,
    departments: initDepartmentsPage,
    courses: initCoursesPage,
    login: initLoginPage,
    forgotPassword: initForgotPasswordPage,
    resetPassword: initResetPasswordPage,
  });

  /**
   * Initialize the application once after the DOM is ready.
   */
  const initializeApp = () => {
    if (isAppInitialized) {
      return;
    }

    try {
      isAppInitialized = true;
      initResponsiveDrawer();
      initPopoverTriggerAria();

      const currentPage = detectCurrentPage();
      console.info('[SMS] Application initialized successfully.');

      if (!currentPage) {
        console.warn('[SMS] Unrecognized page identifier; skipping page-specific setup.');
        return;
      }

      console.info(`[SMS] Active page detected: ${currentPage.label} (#${currentPage.id}).`);

      const initPage = Object.hasOwn(PAGE_INITIALIZERS, currentPage.key)
        ? PAGE_INITIALIZERS[currentPage.key]
        : null;

      if (typeof initPage === 'function') {
        initPage();
      }
    } catch (error) {
      console.error('[SMS] Application initialization failed:', error);
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp, { once: true });
  } else {
    initializeApp();
  }
})();
