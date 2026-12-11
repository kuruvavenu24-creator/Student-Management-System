'use strict';

(() => {
  /**
   * Architectural boundary marker: all CRUD, auth, and lookup operations remain
   * disconnected until a backend API (e.g., Node.js/Express/MySQL) is added.
   */
  const BACKEND_STATUS = Object.freeze({
    connected: false,
    mode: 'pure-frontend',
  });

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

  const elementExists = (target) =>
    target instanceof Element || target instanceof Document || target instanceof Window;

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

  const detectCurrentPage = () => {
    const bodyId = document.body?.id ?? '';
    if (Object.hasOwn(PAGE_REGISTRY, bodyId)) {
      return PAGE_REGISTRY[bodyId];
    }

    const fileName = window.location.pathname.split('/').pop() || 'index.html';
    const fallbackId = Object.hasOwn(PATH_TO_PAGE_ID, fileName) ? PATH_TO_PAGE_ID[fileName] : '';
    return Object.hasOwn(PAGE_REGISTRY, fallbackId) ? PAGE_REGISTRY[fallbackId] : null;
  };

  const getValidator = () => window.SMSValidation ?? null;

  /**
   * Bind clear-on-input feedback cleanup to controls in a form.
   * @param {HTMLFormElement} form
   * @param {Element | null} alertEl
   */
  const bindLiveErrorClear = (form, alertEl) => {
    const v = getValidator();
    if (!v || !(form instanceof HTMLFormElement)) {
      return;
    }

    const controls = selectAll('input, select, textarea', form);
    for (const control of controls) {
      const clearHandler = () => {
        if (control.getAttribute('type') === 'radio' && control.getAttribute('name')) {
          const groupRadios = selectAll(`input[type="radio"][name="${control.getAttribute('name')}"]`, form);
          for (const radio of groupRadios) {
            v.clearFieldError(radio);
          }
        } else {
          v.clearFieldError(control);
        }

        if (alertEl?.classList.contains('form-alert--error')) {
          v.setFormAlert(alertEl, '', '');
        }
      };

      onEvent(control, 'input', clearHandler);
      onEvent(control, 'change', clearHandler);
    }
  };

  /**
   * Shared validation binder for HTML5 forms awaiting backend API integration.
   * Prevents unimplemented POST submissions and reports honest status feedback.
   */
  const bindValidatedForm = (formId, alertId, buildRules, backendNotice) => {
    const form = selectOne(formId);
    const alertEl = selectOne(alertId);
    const v = getValidator();

    if (!elementExists(form) || !v) {
      return null;
    }

    form.setAttribute('novalidate', '');
    bindLiveErrorClear(form, alertEl);

    onEvent(form, 'submit', (event) => {
      event.preventDefault();

      const { valid, firstInvalidControl } = v.validateRules(buildRules(form, v));

      if (!valid) {
        v.setFormAlert(alertEl, 'error', 'Please correct the highlighted validation errors before continuing.');
        if (firstInvalidControl && typeof firstInvalidControl.focus === 'function') {
          firstInvalidControl.focus();
        }
        return;
      }

      if (!BACKEND_STATUS.connected) {
        v.setFormAlert(alertEl, 'info', backendNotice);
      }
    });

    onEvent(form, 'reset', () => {
      window.requestAnimationFrame(() => {
        v.clearFormFeedback(form, alertEl);
      });
    });

    return { form, alertEl };
  };

  /**
   * Responsive mobile sidebar drawer toggle & keyboard/Escape handling.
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
      setDrawerState(!sidebar.classList.contains('is-open'), false);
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
   * Synchronize aria-expanded on topbar popover triggers.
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
        trigger.setAttribute('aria-expanded', String(event.newState === 'open'));
      });
    }
  };

  /**
   * Global search header bar: requires non-empty input or redirects to students filter.
   */
  const initGlobalSearch = (currentPageKey) => {
    const globalSearchForm = selectOne('#global-search-form');
    const globalSearchInput = selectOne('#global-search-input');

    if (!elementExists(globalSearchForm) || !elementExists(globalSearchInput)) {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const queryParam = params.get('q');
    if (queryParam && !globalSearchInput.value) {
      globalSearchInput.value = queryParam;
    }

    onEvent(globalSearchForm, 'submit', (event) => {
      const term = globalSearchInput.value.trim();

      if (!term) {
        event.preventDefault();
        globalSearchInput.focus();
        return;
      }

      if (currentPageKey === 'students') {
        event.preventDefault();
        const directorySearch = selectOne('#student-search');
        const filterAlert = selectOne('#student-filter-alert');
        const v = getValidator();

        if (elementExists(directorySearch)) {
          directorySearch.value = term;
        }
        if (v && elementExists(filterAlert)) {
          v.setFormAlert(
            filterAlert,
            'info',
            `No student records are loaded yet for "${term}". Search filtering activates once backend data is connected.`
          );
        }
      }
    });
  };

  const buildStudentRules = (prefix, form, v) => {
    const studentId = selectOne(`#${prefix}student-id`, form);
    const regNo = selectOne(`#${prefix}registration-number`, form);
    const fullName = selectOne(`#${prefix}full-name`, form);
    const dob = selectOne(`#${prefix}date-of-birth`, form);
    const genderPrimary = selectOne(`#${prefix}gender-male`, form);
    const checkedGender = selectOne('input[name="gender"]:checked', form);
    const email = selectOne(`#${prefix}email-address`, form);
    const phone = selectOne(`#${prefix}phone-number`, form);
    const address = selectOne(`#${prefix}address`, form);
    const department = selectOne(`#${prefix}department`, form);
    const course = selectOne(`#${prefix}course`, form);
    const admissionDate = selectOne(`#${prefix}admission-date`, form);
    const status = selectOne(`#${prefix}student-status`, form);

    return [
      {
        control: studentId,
        validate: () => {
          if (studentId?.hasAttribute('readonly') && !v.isRequired(studentId.value)) {
            return 'A student record must be loaded from the backend before editing.';
          }
          if (!v.isRequired(studentId?.value)) return 'Student ID is required.';
          return v.isValidCode(studentId.value)
            ? ''
            : 'Use 2 to 32 letters, numbers, hyphens, or underscores.';
        },
      },
      {
        control: regNo,
        validate: () => {
          if (!v.isRequired(regNo?.value)) return 'Registration Number is required.';
          return v.isValidCode(regNo.value)
            ? ''
            : 'Use 2 to 32 letters, numbers, hyphens, or underscores.';
        },
      },
      {
        control: fullName,
        validate: () => {
          if (!v.isRequired(fullName?.value)) return 'Full Name is required.';
          return fullName.value.trim().length >= 2 ? '' : 'Full Name must be at least 2 characters.';
        },
      },
      {
        control: dob,
        validate: () => {
          if (!v.isRequired(dob?.value)) return 'Date of Birth is required.';
          return v.isValidDateString(dob.value) ? '' : 'Enter a valid Date of Birth.';
        },
      },
      {
        control: genderPrimary,
        validate: () => (checkedGender ? '' : 'Please select a gender option.'),
      },
      {
        control: email,
        validate: () => {
          if (!v.isRequired(email?.value)) return 'Email Address is required.';
          return v.isValidEmail(email.value) ? '' : 'Enter a valid email address.';
        },
      },
      {
        control: phone,
        validate: () => {
          if (!v.isRequired(phone?.value)) return 'Phone Number is required.';
          return v.isValidPhone(phone.value) ? '' : 'Enter a valid phone number (7–15 digits).';
        },
      },
      {
        control: address,
        validate: () => {
          if (!v.isRequired(address?.value)) return 'Address is required.';
          return address.value.trim().length >= 5 ? '' : 'Enter a complete residential address.';
        },
      },
      {
        control: department,
        validate: () => {
          if (department && department.options.length <= 1) {
            return 'Department options will populate once backend data is connected.';
          }
          return v.isRequired(department?.value) ? '' : 'Please select a department.';
        },
      },
      {
        control: course,
        validate: () => {
          if (course && course.options.length <= 1) {
            return 'Course options will populate once backend data is connected.';
          }
          return v.isRequired(course?.value) ? '' : 'Please select a course.';
        },
      },
      {
        control: admissionDate,
        validate: () => {
          if (!v.isRequired(admissionDate?.value)) return 'Admission Date is required.';
          if (!v.isValidDateString(admissionDate.value)) return 'Enter a valid Admission Date.';
          if (v.isValidDateString(dob?.value) && admissionDate.value <= dob.value) {
            return 'Admission Date must be later than Date of Birth.';
          }
          return '';
        },
      },
      {
        control: status,
        validate: () => (v.isRequired(status?.value) ? '' : 'Please select a student status.'),
      },
    ];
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
    const filterAlert = selectOne('#student-filter-alert');
    const searchInput = selectOne('#student-search');
    const v = getValidator();

    if (!elementExists(searchForm) || !elementExists(studentsTable)) {
      console.warn('[SMS] Student directory sections were not found.');
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const queryParam = params.get('q');
    if (queryParam && elementExists(searchInput)) {
      searchInput.value = queryParam;
      if (v) {
        v.setFormAlert(
          filterAlert,
          'info',
          `No student records are loaded yet for "${queryParam}". Search filtering activates once backend data is connected.`
        );
      }
    }

    onEvent(searchForm, 'submit', (event) => {
      event.preventDefault();
      if (v) {
        v.setFormAlert(
          filterAlert,
          'info',
          'No student records are available yet. Search and filter queries require a connected backend database.'
        );
      }
    });

    onEvent(searchForm, 'reset', () => {
      window.requestAnimationFrame(() => {
        if (v) {
          v.clearFormFeedback(searchForm, filterAlert);
        }
      });
    });
  };

  const initAddStudentPage = () => {
    const bound = bindValidatedForm(
      '#add-student-form',
      '#add-student-alert',
      (form, v) => buildStudentRules('', form, v),
      'Frontend validation passed. Backend integration is not yet connected, so no student record was saved.'
    );

    if (!bound) {
      console.warn('[SMS] Add Student form (#add-student-form) was not found.');
      return;
    }

    const studentIdInput = selectOne('#student-id');
    onEvent(bound.form, 'reset', () => {
      window.requestAnimationFrame(() => {
        if (elementExists(studentIdInput) && typeof studentIdInput.focus === 'function') {
          studentIdInput.focus();
          console.info('[SMS] Add Student form reset; focus moved to #student-id.');
        }
      });
    });
  };

  const initEditStudentPage = () => {
    const bound = bindValidatedForm(
      '#edit-student-form',
      '#edit-student-alert',
      (form, v) => buildStudentRules('edit-', form, v),
      'Frontend validation passed. Backend integration is not yet connected, so student changes cannot be saved.'
    );

    if (!bound) {
      console.warn('[SMS] Edit Student form (#edit-student-form) was not found.');
    }
  };

  const initDepartmentsPage = () => {
    const departmentsTable = selectOne('#departments-table');
    const bound = bindValidatedForm(
      '#department-form',
      '#department-form-alert',
      (form, v) => {
        const code = selectOne('#department-code', form);
        const name = selectOne('#department-name', form);
        const head = selectOne('#department-head', form);
        const email = selectOne('#department-email', form);
        const status = selectOne('#department-status', form);

        return [
          {
            control: code,
            validate: () => {
              if (!v.isRequired(code?.value)) return 'Department Code is required.';
              return v.isValidCode(code.value)
                ? ''
                : 'Use 2 to 32 letters, numbers, hyphens, or underscores.';
            },
          },
          {
            control: name,
            validate: () => {
              if (!v.isRequired(name?.value)) return 'Department Name is required.';
              return name.value.trim().length >= 2 ? '' : 'Department Name must be at least 2 characters.';
            },
          },
          {
            control: head,
            validate: () => {
              if (!v.isRequired(head?.value)) return 'Head of Department is required.';
              return head.value.trim().length >= 2 ? '' : 'Enter a valid faculty name.';
            },
          },
          {
            control: email,
            validate: () => {
              if (!v.isRequired(email?.value)) return 'Office Email is required.';
              return v.isValidEmail(email.value) ? '' : 'Enter a valid email address.';
            },
          },
          {
            control: status,
            validate: () => (v.isRequired(status?.value) ? '' : 'Please select a status.'),
          },
        ];
      },
      'Frontend validation passed for department input. Backend integration is not yet connected, so no record was saved.'
    );

    if (!elementExists(departmentsTable) || !bound) {
      console.warn('[SMS] Department management sections were not found.');
    }
  };

  const initCoursesPage = () => {
    const coursesTable = selectOne('#courses-table');
    const courseFilterForm = selectOne('#course-search-form');
    const courseFilterAlert = selectOne('#course-filter-alert');
    const v = getValidator();

    if (elementExists(courseFilterForm) && v) {
      onEvent(courseFilterForm, 'submit', (event) => {
        event.preventDefault();
        v.setFormAlert(
          courseFilterAlert,
          'info',
          'No courses are available yet. Course filtering requires a connected backend database.'
        );
      });

      onEvent(courseFilterForm, 'reset', () => {
        window.requestAnimationFrame(() => {
          v.clearFormFeedback(courseFilterForm, courseFilterAlert);
        });
      });
    }

    const bound = bindValidatedForm(
      '#course-form',
      '#course-form-alert',
      (form, validator) => {
        const code = selectOne('#course-code', form);
        const name = selectOne('#course-name', form);
        const department = selectOne('#course-department', form);
        const level = selectOne('#course-level', form);
        const duration = selectOne('#course-duration', form);
        const credits = selectOne('#course-credits', form);
        const status = selectOne('#course-status', form);

        return [
          {
            control: code,
            validate: () => {
              if (!validator.isRequired(code?.value)) return 'Course Code is required.';
              return validator.isValidCode(code.value)
                ? ''
                : 'Use 2 to 32 letters, numbers, hyphens, or underscores.';
            },
          },
          {
            control: name,
            validate: () => {
              if (!validator.isRequired(name?.value)) return 'Course Name is required.';
              return name.value.trim().length >= 2 ? '' : 'Course Name must be at least 2 characters.';
            },
          },
          {
            control: department,
            validate: () => {
              if (department && department.options.length <= 1) {
                return 'Department options will populate once backend data is connected.';
              }
              return validator.isRequired(department?.value) ? '' : 'Please select a department.';
            },
          },
          {
            control: level,
            validate: () => (validator.isRequired(level?.value) ? '' : 'Please select a program level.'),
          },
          {
            control: duration,
            validate: () =>
              validator.isValidIntegerInRange(duration?.value, 1, 6)
                ? ''
                : 'Duration must be a whole number from 1 to 6 years.',
          },
          {
            control: credits,
            validate: () =>
              validator.isValidIntegerInRange(credits?.value, 10, 300)
                ? ''
                : 'Total Credits must be a whole number from 10 to 300.',
          },
          {
            control: status,
            validate: () => (validator.isRequired(status?.value) ? '' : 'Please select a course status.'),
          },
        ];
      },
      'Frontend validation passed. Backend integration is not yet connected, so no course record was saved.'
    );

    if (!elementExists(coursesTable) || !bound) {
      console.warn('[SMS] Course management sections were not found.');
    }
  };

  const initLoginPage = () => {
    const bound = bindValidatedForm(
      '#admin-login-form',
      '#login-form-alert',
      (form, v) => {
        const email = selectOne('#login-email', form);
        const password = selectOne('#login-password', form);

        return [
          {
            control: email,
            validate: () => {
              if (!v.isRequired(email?.value)) return 'Email Address is required.';
              return v.isValidEmail(email.value) ? '' : 'Enter a valid email address.';
            },
          },
          {
            control: password,
            validate: () => {
              if (!v.isRequired(password?.value)) return 'Password is required.';
              return password.value.length >= 8 ? '' : 'Password must be at least 8 characters long.';
            },
          },
        ];
      },
      'Frontend input validation passed. Backend authentication is not yet connected, so sign-in cannot be verified.'
    );

    if (!bound) {
      console.warn('[SMS] Admin login form (#admin-login-form) was not found.');
    }
  };

  const initForgotPasswordPage = () => {
    const bound = bindValidatedForm(
      '#forgot-password-form',
      '#forgot-form-alert',
      (form, v) => {
        const email = selectOne('#forgot-email', form);
        return [
          {
            control: email,
            validate: () => {
              if (!v.isRequired(email?.value)) return 'Institutional Email Address is required.';
              return v.isValidEmail(email.value) ? '' : 'Enter a valid email address.';
            },
          },
        ];
      },
      'Frontend validation passed. Backend integration is not yet connected, so password recovery emails cannot be sent.'
    );

    if (!bound) {
      console.warn('[SMS] Forgot Password form (#forgot-password-form) was not found.');
    }
  };

  const initResetPasswordPage = () => {
    const bound = bindValidatedForm(
      '#reset-password-form',
      '#reset-form-alert',
      (form, v) => {
        const code = selectOne('#reset-code', form);
        const newPassword = selectOne('#reset-new-password', form);
        const confirmPassword = selectOne('#reset-confirm-password', form);

        return [
          {
            control: code,
            validate: () => {
              if (!v.isRequired(code?.value)) return 'Verification Code is required.';
              return /^\d{4,12}$/.test(code.value.trim()) ? '' : 'Enter a valid numeric verification code.';
            },
          },
          {
            control: newPassword,
            validate: () => {
              if (!v.isRequired(newPassword?.value)) return 'New Password is required.';
              return newPassword.value.length >= 8 ? '' : 'New Password must be at least 8 characters long.';
            },
          },
          {
            control: confirmPassword,
            validate: () => {
              if (!v.isRequired(confirmPassword?.value)) return 'Please confirm your new password.';
              return confirmPassword.value === newPassword?.value ? '' : 'Passwords do not match.';
            },
          },
        ];
      },
      'Frontend validation passed. Backend integration is not yet connected, so credentials cannot be updated.'
    );

    if (!bound) {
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

  const initializeApp = () => {
    if (isAppInitialized) {
      return;
    }

    try {
      isAppInitialized = true;
      initResponsiveDrawer();
      initPopoverTriggerAria();

      const currentPage = detectCurrentPage();
      console.info('[SMS] Application initialized successfully (pure frontend mode).');

      if (!currentPage) {
        console.warn('[SMS] Unrecognized page identifier; skipping page-specific setup.');
        return;
      }

      initGlobalSearch(currentPage.key);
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
