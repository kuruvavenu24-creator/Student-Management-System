'use strict';

(() => {
  const dom = window.SMSDom;
  const config = window.SMSConfig;
  const dataService = window.SMSDataService;
  const validation = window.SMSValidation;

  if (!dom || !config || !dataService || !validation) {
    console.error('[SMS] Required core modules failed to load before main.js.');
    return;
  }

  let isAppInitialized = false;

  const detectCurrentPage = () => {
    const bodyId = document.body?.id ?? '';
    if (Object.hasOwn(config.PAGE_REGISTRY, bodyId)) {
      return config.PAGE_REGISTRY[bodyId];
    }

    const fileName = window.location.pathname.split('/').pop() || 'index.html';
    const fallbackId = Object.hasOwn(config.PATH_TO_PAGE_ID, fileName)
      ? config.PATH_TO_PAGE_ID[fileName]
      : '';

    return Object.hasOwn(config.PAGE_REGISTRY, fallbackId)
      ? config.PAGE_REGISTRY[fallbackId]
      : null;
  };

  /**
   * Bind live error clearing on input/change events across a form.
   * @param {HTMLFormElement} form
   * @param {Element | null} alertEl
   */
  const bindLiveErrorClear = (form, alertEl) => {
    const controls = dom.selectAll('input, select, textarea', form);

    for (const control of controls) {
      const clearHandler = () => {
        if (control.getAttribute('type') === 'radio' && control.getAttribute('name')) {
          const groupRadios = dom.selectAll(
            `input[type="radio"][name="${control.getAttribute('name')}"]`,
            form
          );
          for (const radio of groupRadios) {
            validation.clearFieldError(radio);
          }
        } else {
          validation.clearFieldError(control);
        }

        if (alertEl?.classList.contains('form-alert--error')) {
          validation.setFormAlert(alertEl, '', '');
        }
      };

      dom.onEvent(control, 'input', clearHandler);
      dom.onEvent(control, 'change', clearHandler);
    }
  };

  /**
   * Shared HTML5 + JS validation binder that stops unimplemented form submissions
   * and delegates to the backend service adapter for honest status messaging.
   * @param {string} formSelector
   * @param {string} alertSelector
   * @param {(form: HTMLFormElement) => Array} buildRules
   * @param {() => { ok: boolean, message: string }} serviceAction
   */
  const bindValidatedForm = (formSelector, alertSelector, buildRules, serviceAction) => {
    const form = dom.selectOne(formSelector);
    const alertEl = dom.selectOne(alertSelector);

    if (!dom.elementExists(form)) {
      return null;
    }

    form.setAttribute('novalidate', '');
    bindLiveErrorClear(form, alertEl);

    dom.onEvent(form, 'submit', (event) => {
      event.preventDefault();

      const { valid, firstInvalidControl } = validation.validateRules(buildRules(form));
      if (!valid) {
        validation.setFormAlert(
          alertEl,
          'error',
          'Please correct the highlighted validation errors before continuing.'
        );
        if (firstInvalidControl && typeof firstInvalidControl.focus === 'function') {
          firstInvalidControl.focus();
        }
        return;
      }

      const result = serviceAction();
      validation.setFormAlert(alertEl, result.ok ? 'success' : 'info', result.message);
    });

    dom.onEvent(form, 'reset', () => {
      window.requestAnimationFrame(() => {
        validation.clearFormFeedback(form, alertEl);
      });
    });

    return { form, alertEl };
  };

  /**
   * Bind sortable table column buttons so they remain interactive and provide
   * honest feedback while backend data is unconnected.
   * @param {string} tableSelector
   * @param {string} alertSelector
   * @param {string} resourceKey
   */
  const bindSortableTableHeaders = (tableSelector, alertSelector, resourceKey) => {
    const table = dom.selectOne(tableSelector);
    const alertEl = dom.selectOne(alertSelector);

    if (!dom.elementExists(table)) {
      return;
    }

    const sortButtons = dom.selectAll('.sort-btn', table);
    for (const button of sortButtons) {
      dom.onEvent(button, 'click', () => {
        const columnLabel = button.dataset.sortLabel || button.textContent?.trim() || 'column';
        const result = dataService.sortTable(resourceKey);
        const notice = `Cannot sort by ${columnLabel}: ${result.message}`;
        validation.setFormAlert(alertEl, 'info', notice);
      });
    }
  };

  /**
   * Synchronize global search header bar behavior across workspace pages.
   * @param {string} currentPageKey
   */
  const initGlobalSearch = (currentPageKey) => {
    const globalSearchForm = dom.selectOne('#global-search-form');
    const globalSearchInput = dom.selectOne('#global-search-input');

    if (!dom.elementExists(globalSearchForm) || !dom.elementExists(globalSearchInput)) {
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const queryParam = params.get('q');
    if (queryParam && !globalSearchInput.value) {
      globalSearchInput.value = queryParam;
    }

    dom.onEvent(globalSearchForm, 'submit', (event) => {
      const term = globalSearchInput.value.trim();

      if (!term) {
        event.preventDefault();
        globalSearchInput.focus();
        return;
      }

      if (currentPageKey === 'students') {
        event.preventDefault();
        const directorySearch = dom.selectOne('#student-search');
        const filterAlert = dom.selectOne('#student-filter-alert');

        if (dom.elementExists(directorySearch)) {
          directorySearch.value = term;
        }
        validation.setFormAlert(
          filterAlert,
          'info',
          `No student records are loaded yet for "${term}". Search filtering activates once backend data is connected.`
        );
      }
    });
  };

  const buildStudentRules = (prefix, form) => {
    const studentId = dom.selectOne(`#${prefix}student-id`, form);
    const regNo = dom.selectOne(`#${prefix}registration-number`, form);
    const fullName = dom.selectOne(`#${prefix}full-name`, form);
    const dob = dom.selectOne(`#${prefix}date-of-birth`, form);
    const genderPrimary = dom.selectOne(`#${prefix}gender-male`, form);
    const checkedGender = dom.selectOne('input[name="gender"]:checked', form);
    const email = dom.selectOne(`#${prefix}email-address`, form);
    const phone = dom.selectOne(`#${prefix}phone-number`, form);
    const address = dom.selectOne(`#${prefix}address`, form);
    const department = dom.selectOne(`#${prefix}department`, form);
    const course = dom.selectOne(`#${prefix}course`, form);
    const admissionDate = dom.selectOne(`#${prefix}admission-date`, form);
    const status = dom.selectOne(`#${prefix}student-status`, form);

    return [
      {
        control: studentId,
        validate: () => {
          if (studentId?.hasAttribute('readonly') && !validation.isRequired(studentId.value)) {
            return 'A student record must be loaded from the backend before editing.';
          }
          if (!validation.isRequired(studentId?.value)) return 'Student ID is required.';
          return validation.isValidCode(studentId.value)
            ? ''
            : 'Use 2 to 32 letters, numbers, hyphens, or underscores.';
        },
      },
      {
        control: regNo,
        validate: () => {
          if (!validation.isRequired(regNo?.value)) return 'Registration Number is required.';
          return validation.isValidCode(regNo.value)
            ? ''
            : 'Use 2 to 32 letters, numbers, hyphens, or underscores.';
        },
      },
      {
        control: fullName,
        validate: () => {
          if (!validation.isRequired(fullName?.value)) return 'Full Name is required.';
          return fullName.value.trim().length >= 2 ? '' : 'Full Name must be at least 2 characters.';
        },
      },
      {
        control: dob,
        validate: () => {
          if (!validation.isRequired(dob?.value)) return 'Date of Birth is required.';
          return validation.isValidDateString(dob.value) ? '' : 'Enter a valid Date of Birth.';
        },
      },
      {
        control: genderPrimary,
        validate: () => (checkedGender ? '' : 'Please select a gender option.'),
      },
      {
        control: email,
        validate: () => {
          if (!validation.isRequired(email?.value)) return 'Email Address is required.';
          return validation.isValidEmail(email.value) ? '' : 'Enter a valid email address.';
        },
      },
      {
        control: phone,
        validate: () => {
          if (!validation.isRequired(phone?.value)) return 'Phone Number is required.';
          return validation.isValidPhone(phone.value)
            ? ''
            : 'Enter a valid phone number (7–15 digits).';
        },
      },
      {
        control: address,
        validate: () => {
          if (!validation.isRequired(address?.value)) return 'Address is required.';
          return address.value.trim().length >= 5
            ? ''
            : 'Enter a complete residential address.';
        },
      },
      {
        control: department,
        validate: () => {
          if (department && department.options.length <= 1) {
            return 'Department options will populate once backend data is connected.';
          }
          return validation.isRequired(department?.value) ? '' : 'Please select a department.';
        },
      },
      {
        control: course,
        validate: () => {
          if (course && course.options.length <= 1) {
            return 'Course options will populate once backend data is connected.';
          }
          return validation.isRequired(course?.value) ? '' : 'Please select a course.';
        },
      },
      {
        control: admissionDate,
        validate: () => {
          if (!validation.isRequired(admissionDate?.value)) return 'Admission Date is required.';
          if (!validation.isValidDateString(admissionDate.value)) {
            return 'Enter a valid Admission Date.';
          }
          if (validation.isValidDateString(dob?.value) && admissionDate.value <= dob.value) {
            return 'Admission Date must be later than Date of Birth.';
          }
          return '';
        },
      },
      {
        control: status,
        validate: () => (validation.isRequired(status?.value) ? '' : 'Please select a student status.'),
      },
    ];
  };

  const initDashboardPage = () => {
    const statsCards = dom.selectAll('#stats-grid .stat-card');
    const recentStudentsTable = dom.selectOne('#recent-students-table');

    if (statsCards.length === 0 || !dom.elementExists(recentStudentsTable)) {
      console.warn('[SMS] Dashboard containers were not found.');
      return;
    }

    bindSortableTableHeaders('#recent-students-table', '#recent-students-alert', 'students');
  };

  const initStudentsPage = () => {
    const searchForm = dom.selectOne('#student-search-form');
    const studentsTable = dom.selectOne('#students-table');
    const filterAlert = dom.selectOne('#student-filter-alert');
    const searchInput = dom.selectOne('#student-search');

    if (!dom.elementExists(searchForm) || !dom.elementExists(studentsTable)) {
      console.warn('[SMS] Student directory sections were not found.');
      return;
    }

    bindSortableTableHeaders('#students-table', '#student-filter-alert', 'students');

    const params = new URLSearchParams(window.location.search);
    const queryParam = params.get('q');
    if (queryParam && dom.elementExists(searchInput)) {
      searchInput.value = queryParam;
      validation.setFormAlert(
        filterAlert,
        'info',
        `No student records are loaded yet for "${queryParam}". Search filtering activates once backend data is connected.`
      );
    }

    dom.onEvent(searchForm, 'submit', (event) => {
      event.preventDefault();
      const result = dataService.filterStudents();
      validation.setFormAlert(filterAlert, 'info', result.message);
    });

    dom.onEvent(searchForm, 'reset', () => {
      window.requestAnimationFrame(() => {
        validation.clearFormFeedback(searchForm, filterAlert);
      });
    });
  };

  const initAddStudentPage = () => {
    const bound = bindValidatedForm(
      '#add-student-form',
      '#add-student-alert',
      (form) => buildStudentRules('', form),
      dataService.createStudent
    );

    if (!bound) {
      console.warn('[SMS] Add Student form (#add-student-form) was not found.');
      return;
    }

    const studentIdInput = dom.selectOne('#student-id');
    dom.onEvent(bound.form, 'reset', () => {
      window.requestAnimationFrame(() => {
        if (dom.elementExists(studentIdInput) && typeof studentIdInput.focus === 'function') {
          studentIdInput.focus();
        }
      });
    });
  };

  const initEditStudentPage = () => {
    const bound = bindValidatedForm(
      '#edit-student-form',
      '#edit-student-alert',
      (form) => buildStudentRules('edit-', form),
      dataService.updateStudent
    );

    if (!bound) {
      console.warn('[SMS] Edit Student form (#edit-student-form) was not found.');
    }
  };

  const initDepartmentsPage = () => {
    const departmentsTable = dom.selectOne('#departments-table');
    bindSortableTableHeaders('#departments-table', '#department-table-alert', 'departments');

    const bound = bindValidatedForm(
      '#department-form',
      '#department-form-alert',
      (form) => {
        const code = dom.selectOne('#department-code', form);
        const name = dom.selectOne('#department-name', form);
        const head = dom.selectOne('#department-head', form);
        const email = dom.selectOne('#department-email', form);
        const status = dom.selectOne('#department-status', form);

        return [
          {
            control: code,
            validate: () => {
              if (!validation.isRequired(code?.value)) return 'Department Code is required.';
              return validation.isValidCode(code.value)
                ? ''
                : 'Use 2 to 32 letters, numbers, hyphens, or underscores.';
            },
          },
          {
            control: name,
            validate: () => {
              if (!validation.isRequired(name?.value)) return 'Department Name is required.';
              return name.value.trim().length >= 2
                ? ''
                : 'Department Name must be at least 2 characters.';
            },
          },
          {
            control: head,
            validate: () => {
              if (!validation.isRequired(head?.value)) return 'Head of Department is required.';
              return head.value.trim().length >= 2 ? '' : 'Enter a valid faculty name.';
            },
          },
          {
            control: email,
            validate: () => {
              if (!validation.isRequired(email?.value)) return 'Office Email is required.';
              return validation.isValidEmail(email.value) ? '' : 'Enter a valid email address.';
            },
          },
          {
            control: status,
            validate: () => (validation.isRequired(status?.value) ? '' : 'Please select a status.'),
          },
        ];
      },
      dataService.createDepartment
    );

    if (!dom.elementExists(departmentsTable) || !bound) {
      console.warn('[SMS] Department management sections were not found.');
    }
  };

  const initCoursesPage = () => {
    const coursesTable = dom.selectOne('#courses-table');
    const courseFilterForm = dom.selectOne('#course-search-form');
    const courseFilterAlert = dom.selectOne('#course-filter-alert');

    bindSortableTableHeaders('#courses-table', '#course-filter-alert', 'courses');

    if (dom.elementExists(courseFilterForm)) {
      dom.onEvent(courseFilterForm, 'submit', (event) => {
        event.preventDefault();
        const result = dataService.filterCourses();
        validation.setFormAlert(courseFilterAlert, 'info', result.message);
      });

      dom.onEvent(courseFilterForm, 'reset', () => {
        window.requestAnimationFrame(() => {
          validation.clearFormFeedback(courseFilterForm, courseFilterAlert);
        });
      });
    }

    const bound = bindValidatedForm(
      '#course-form',
      '#course-form-alert',
      (form) => {
        const code = dom.selectOne('#course-code', form);
        const name = dom.selectOne('#course-name', form);
        const department = dom.selectOne('#course-department', form);
        const level = dom.selectOne('#course-level', form);
        const duration = dom.selectOne('#course-duration', form);
        const credits = dom.selectOne('#course-credits', form);
        const status = dom.selectOne('#course-status', form);

        return [
          {
            control: code,
            validate: () => {
              if (!validation.isRequired(code?.value)) return 'Course Code is required.';
              return validation.isValidCode(code.value)
                ? ''
                : 'Use 2 to 32 letters, numbers, hyphens, or underscores.';
            },
          },
          {
            control: name,
            validate: () => {
              if (!validation.isRequired(name?.value)) return 'Course Name is required.';
              return name.value.trim().length >= 2
                ? ''
                : 'Course Name must be at least 2 characters.';
            },
          },
          {
            control: department,
            validate: () => {
              if (department && department.options.length <= 1) {
                return 'Department options will populate once backend data is connected.';
              }
              return validation.isRequired(department?.value) ? '' : 'Please select a department.';
            },
          },
          {
            control: level,
            validate: () =>
              validation.isRequired(level?.value) ? '' : 'Please select a program level.',
          },
          {
            control: duration,
            validate: () =>
              validation.isValidIntegerInRange(duration?.value, 1, 6)
                ? ''
                : 'Duration must be a whole number from 1 to 6 years.',
          },
          {
            control: credits,
            validate: () =>
              validation.isValidIntegerInRange(credits?.value, 10, 300)
                ? ''
                : 'Total Credits must be a whole number from 10 to 300.',
          },
          {
            control: status,
            validate: () =>
              validation.isRequired(status?.value) ? '' : 'Please select a course status.',
          },
        ];
      },
      dataService.createCourse
    );

    if (!dom.elementExists(coursesTable) || !bound) {
      console.warn('[SMS] Course management sections were not found.');
    }
  };

  const initLoginPage = () => {
    const bound = bindValidatedForm(
      '#admin-login-form',
      '#login-form-alert',
      (form) => {
        const identifier = dom.selectOne('#login-email', form);
        const password = dom.selectOne('#login-password', form);

        return [
          {
            control: identifier,
            validate: () => {
              if (!validation.isRequired(identifier?.value)) {
                return 'Email address or username is required.';
              }
              return validation.isValidEmailOrUsername(identifier.value)
                ? ''
                : 'Enter a valid email address or username (3–64 characters).';
            },
          },
          {
            control: password,
            validate: () => {
              if (!validation.isRequired(password?.value)) return 'Password is required.';
              return password.value.length >= 8
                ? ''
                : 'Password must be at least 8 characters long.';
            },
          },
        ];
      },
      dataService.authenticate
    );

    if (!bound) {
      console.warn('[SMS] Login form (#admin-login-form) was not found.');
    }
  };

  const initForgotPasswordPage = () => {
    const bound = bindValidatedForm(
      '#forgot-password-form',
      '#forgot-form-alert',
      (form) => {
        const email = dom.selectOne('#forgot-email', form);
        return [
          {
            control: email,
            validate: () => {
              if (!validation.isRequired(email?.value)) {
                return 'Institutional Email Address is required.';
              }
              return validation.isValidEmail(email.value) ? '' : 'Enter a valid email address.';
            },
          },
        ];
      },
      dataService.requestPasswordReset
    );

    if (!bound) {
      console.warn('[SMS] Forgot Password form (#forgot-password-form) was not found.');
    }
  };

  const initResetPasswordPage = () => {
    const bound = bindValidatedForm(
      '#reset-password-form',
      '#reset-form-alert',
      (form) => {
        const code = dom.selectOne('#reset-code', form);
        const newPassword = dom.selectOne('#reset-new-password', form);
        const confirmPassword = dom.selectOne('#reset-confirm-password', form);

        return [
          {
            control: code,
            validate: () => {
              if (!validation.isRequired(code?.value)) return 'Verification Code is required.';
              return /^\d{4,12}$/.test(code.value.trim())
                ? ''
                : 'Enter a valid numeric verification code.';
            },
          },
          {
            control: newPassword,
            validate: () => {
              if (!validation.isRequired(newPassword?.value)) return 'New Password is required.';
              return newPassword.value.length >= 8
                ? ''
                : 'New Password must be at least 8 characters long.';
            },
          },
          {
            control: confirmPassword,
            validate: () => {
              if (!validation.isRequired(confirmPassword?.value)) {
                return 'Please confirm your new password.';
              }
              return confirmPassword.value === newPassword?.value
                ? ''
                : 'Passwords do not match.';
            },
          },
        ];
      },
      dataService.confirmPasswordReset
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
      dom.initResponsiveDrawer();
      dom.initPopoverTriggerAria();
      dom.initPasswordToggles();

      const currentPage = detectCurrentPage();
      console.info(`[SMS] Application initialized (${config.BACKEND.mode}).`);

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
