'use strict';

(() => {
  const dom = window.SMSDom;
  const dataService = window.SMSDataService;
  const validation = window.SMSValidation;
  const shell = window.SMSShell;

  if (!dom || !dataService || !validation || !shell) {
    return;
  }

  const buildStudentRules = (prefix, form, v) => {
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
    const academicYear = dom.selectOne(`#${prefix}academic-year`, form);
    const status = dom.selectOne(`#${prefix}student-status`, form);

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
        control: academicYear,
        validate: () => {
          if (academicYear && academicYear.options.length <= 1) {
            return 'Academic Year options will populate once backend data is connected.';
          }
          return v.isRequired(academicYear?.value) ? '' : 'Please select an academic year.';
        },
      },
      {
        control: status,
        validate: () => (v.isRequired(status?.value) ? '' : 'Please select a student status.'),
      },
    ];
  };

  const initDashboardPage = () => {
    shell.bindSortableTableHeaders('#recent-students-table', '#recent-students-alert', 'students');
  };

  const bindPhotoInputPreview = (inputSelector, previewSelector) => {
    const fileInput = dom.selectOne(inputSelector);
    const previewEl = dom.selectOne(previewSelector);

    if (!dom.elementExists(fileInput) || !dom.elementExists(previewEl)) {
      return;
    }

    dom.onEvent(fileInput, 'change', () => {
      const file = fileInput.files?.[0];
      if (!file) {
        validation.clearFieldError(fileInput);
        previewEl.textContent = 'No image file selected. Supported formats: JPG, PNG, WebP (max 2 MB).';
        return;
      }

      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        validation.setFieldError(fileInput, 'Select a valid JPG, PNG, or WebP image file.');
        previewEl.textContent = 'Unsupported file type selected.';
        return;
      }

      const maxBytes = 2 * 1024 * 1024;
      if (file.size > maxBytes) {
        validation.setFieldError(fileInput, 'Selected image exceeds the 2 MB limit.');
        previewEl.textContent = 'Selected file is larger than 2 MB.';
        return;
      }

      validation.clearFieldError(fileInput);
      const sizeKb = Math.max(1, Math.round(file.size / 1024));
      previewEl.textContent = `Selected image ready for validation: ${file.name} (${sizeKb} KB). File upload requires backend storage integration.`;
    });
  };

  const initStudentsPage = () => {
    const searchForm = dom.selectOne('#student-search-form');
    const filterAlert = dom.selectOne('#student-filter-alert');
    const searchInput = dom.selectOne('#student-search');
    const pageSizeSelect = dom.selectOne('#students-page-size');

    shell.bindSortableTableHeaders('#students-table', '#student-filter-alert', 'students');

    if (dom.elementExists(pageSizeSelect)) {
      dom.onEvent(pageSizeSelect, 'change', () => {
        validation.setFormAlert(
          filterAlert,
          'info',
          `Page size preference set to ${pageSizeSelect.value} rows per page. Pagination activates once backend records are loaded.`
        );
      });
    }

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

    if (dom.elementExists(searchForm)) {
      dom.onEvent(searchForm, 'submit', (event) => {
        event.preventDefault();
        const result = dataService.filterStudents();
        validation.setFormAlert(filterAlert, 'info', result.message);
      });

      dom.onEvent(searchForm, 'reset', () => {
        window.requestAnimationFrame(() => validation.clearFormFeedback(searchForm, filterAlert));
      });
    }
  };

  const initAddStudentPage = () => {
    const bound = validation.bindValidatedForm(
      '#add-student-form',
      '#add-student-alert',
      (form, v) => buildStudentRules('', form, v),
      dataService.createStudent
    );

    if (!bound) return;

    bindPhotoInputPreview('#student-photo', '#student-photo-preview');

    const studentIdInput = dom.selectOne('#student-id');
    dom.onEvent(bound.form, 'reset', () => {
      window.requestAnimationFrame(() => {
        const previewEl = dom.selectOne('#student-photo-preview');
        if (dom.elementExists(previewEl)) {
          previewEl.textContent = 'No image file selected. Supported formats: JPG, PNG, WebP (max 2 MB).';
        }
        if (dom.elementExists(studentIdInput) && typeof studentIdInput.focus === 'function') {
          studentIdInput.focus();
        }
      });
    });
  };

  const initEditStudentPage = () => {
    bindPhotoInputPreview('#edit-student-photo', '#edit-student-photo-preview');
    validation.bindValidatedForm(
      '#edit-student-form',
      '#edit-student-alert',
      (form, v) => buildStudentRules('edit-', form, v),
      dataService.updateStudent
    );
  };

  const initStudentDetailsPage = () => {
    shell.bindSortableTableHeaders('#student-enrollments-table', '#student-details-alert', 'enrollments');
    shell.bindSortableTableHeaders('#student-records-table', '#student-details-alert', 'academicRecords');

    const deleteBtn = dom.selectOne('#delete-student-confirm-btn');
    const detailsAlert = dom.selectOne('#student-details-alert');

    if (dom.elementExists(deleteBtn)) {
      dom.onEvent(deleteBtn, 'click', async () => {
        const confirmed = await dom.openConfirmDialog({
          title: 'Delete Student Record',
          message: 'No student record is loaded yet. In production, confirming here will permanently delete or archive the selected student record.',
          confirmLabel: 'Confirm Action',
          cancelLabel: 'Cancel',
          destructive: true,
        });

        if (confirmed) {
          const result = dataService.deleteStudent();
          validation.setFormAlert(detailsAlert, 'info', result.message);
        } else {
          validation.setFormAlert(detailsAlert, 'info', 'Delete action cancelled.');
        }
      });
    }
  };

  const buildDepartmentRules = (prefix, form, v) => {
    const code = dom.selectOne(`#${prefix}department-code`, form);
    const name = dom.selectOne(`#${prefix}department-name`, form);
    const head = dom.selectOne(`#${prefix}department-head`, form);
    const email = dom.selectOne(`#${prefix}department-email`, form);
    const status = dom.selectOne(`#${prefix}department-status`, form);

    return [
      {
        control: code,
        validate: () => {
          if (code?.hasAttribute('readonly') && !v.isRequired(code.value)) {
            return 'Department record must load from the backend before editing.';
          }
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
  };

  const initDepartmentsPage = () => {
    shell.bindSortableTableHeaders('#departments-table', '#department-table-alert', 'departments');
    validation.bindValidatedForm(
      '#department-form',
      '#department-form-alert',
      (form, v) => buildDepartmentRules('', form, v),
      dataService.createDepartment
    );
  };

  const initDepartmentDetailsPage = () => {
    shell.bindSortableTableHeaders('#dept-courses-table', '#department-details-alert', 'courses');
    validation.bindValidatedForm(
      '#edit-department-form',
      '#edit-department-alert',
      (form, v) => buildDepartmentRules('edit-', form, v),
      dataService.updateDepartment
    );
  };

  const buildCourseRules = (prefix, form, v) => {
    const code = dom.selectOne(`#${prefix}course-code`, form);
    const name = dom.selectOne(`#${prefix}course-name`, form);
    const department = dom.selectOne(`#${prefix}course-department`, form);
    const level = dom.selectOne(`#${prefix}course-level`, form);
    const duration = dom.selectOne(`#${prefix}course-duration`, form);
    const credits = dom.selectOne(`#${prefix}course-credits`, form);
    const status = dom.selectOne(`#${prefix}course-status`, form);

    return [
      {
        control: code,
        validate: () => {
          if (code?.hasAttribute('readonly') && !v.isRequired(code.value)) {
            return 'Course record must load from the backend before editing.';
          }
          if (!v.isRequired(code?.value)) return 'Course Code is required.';
          return v.isValidCode(code.value)
            ? ''
            : 'Use 2 to 32 letters, numbers, hyphens, or underscores.';
        },
      },
      {
        control: name,
        validate: () => {
          if (!v.isRequired(name?.value)) return 'Course Name is required.';
          return name.value.trim().length >= 2 ? '' : 'Course Name must be at least 2 characters.';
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
        control: level,
        validate: () => (v.isRequired(level?.value) ? '' : 'Please select a program level.'),
      },
      {
        control: duration,
        validate: () =>
          v.isValidIntegerInRange(duration?.value, 1, 6)
            ? ''
            : 'Duration must be a whole number from 1 to 6 years.',
      },
      {
        control: credits,
        validate: () =>
          v.isValidIntegerInRange(credits?.value, 10, 300)
            ? ''
            : 'Total Credits must be a whole number from 10 to 300.',
      },
      {
        control: status,
        validate: () => (v.isRequired(status?.value) ? '' : 'Please select a course status.'),
      },
    ];
  };

  const initCoursesPage = () => {
    const courseFilterForm = dom.selectOne('#course-search-form');
    const courseFilterAlert = dom.selectOne('#course-filter-alert');

    shell.bindSortableTableHeaders('#courses-table', '#course-filter-alert', 'courses');

    if (dom.elementExists(courseFilterForm)) {
      dom.onEvent(courseFilterForm, 'submit', (event) => {
        event.preventDefault();
        const result = dataService.filterCourses();
        validation.setFormAlert(courseFilterAlert, 'info', result.message);
      });

      dom.onEvent(courseFilterForm, 'reset', () => {
        window.requestAnimationFrame(() => validation.clearFormFeedback(courseFilterForm, courseFilterAlert));
      });
    }

    validation.bindValidatedForm(
      '#course-form',
      '#course-form-alert',
      (form, v) => buildCourseRules('', form, v),
      dataService.createCourse
    );
  };

  const initCourseDetailsPage = () => {
    shell.bindSortableTableHeaders('#course-enrollments-table', '#course-details-alert', 'enrollments');
    validation.bindValidatedForm(
      '#edit-course-form',
      '#edit-course-alert',
      (form, v) => buildCourseRules('edit-', form, v),
      dataService.updateCourse
    );
  };

  const initEnrollmentsPage = () => {
    const filterForm = dom.selectOne('#enrollment-search-form');
    const filterAlert = dom.selectOne('#enrollment-filter-alert');

    shell.bindSortableTableHeaders('#enrollments-table', '#enrollment-filter-alert', 'enrollments');

    if (dom.elementExists(filterForm)) {
      dom.onEvent(filterForm, 'submit', (event) => {
        event.preventDefault();
        validation.setFormAlert(
          filterAlert,
          'info',
          'No enrollment records available yet. Filtering activates once backend records are connected.'
        );
      });

      dom.onEvent(filterForm, 'reset', () => {
        window.requestAnimationFrame(() => validation.clearFormFeedback(filterForm, filterAlert));
      });
    }

    validation.bindValidatedForm(
      '#enrollment-form',
      '#enrollment-form-alert',
      (form, v) => {
        const student = dom.selectOne('#enrollment-student', form);
        const course = dom.selectOne('#enrollment-course', form);
        const year = dom.selectOne('#enrollment-year', form);
        const semester = dom.selectOne('#enrollment-semester', form);
        const enrollDate = dom.selectOne('#enrollment-date', form);
        const status = dom.selectOne('#enrollment-status', form);

        return [
          {
            control: student,
            validate: () => {
              if (student && student.options.length <= 1) {
                return 'Student options populate once backend records are connected.';
              }
              return v.isRequired(student?.value) ? '' : 'Please select a student.';
            },
          },
          {
            control: course,
            validate: () => {
              if (course && course.options.length <= 1) {
                return 'Course options populate once backend records are connected.';
              }
              return v.isRequired(course?.value) ? '' : 'Please select a course.';
            },
          },
          {
            control: year,
            validate: () => {
              if (year && year.options.length <= 1) {
                return 'Academic Year options populate once backend records are connected.';
              }
              return v.isRequired(year?.value) ? '' : 'Please select an academic year.';
            },
          },
          {
            control: semester,
            validate: () => (v.isRequired(semester?.value) ? '' : 'Please select a semester.'),
          },
          {
            control: enrollDate,
            validate: () =>
              v.isValidDateString(enrollDate?.value) ? '' : 'Enter a valid Enrollment Date.',
          },
          {
            control: status,
            validate: () => (v.isRequired(status?.value) ? '' : 'Please select an enrollment status.'),
          },
        ];
      },
      dataService.createEnrollment
    );
  };

  const initAcademicRecordsPage = () => {
    const filterForm = dom.selectOne('#academic-filter-form');
    const filterAlert = dom.selectOne('#academic-filter-alert');

    shell.bindSortableTableHeaders('#academic-records-table', '#academic-filter-alert', 'academicRecords');

    if (dom.elementExists(filterForm)) {
      dom.onEvent(filterForm, 'submit', (event) => {
        event.preventDefault();
        validation.setFormAlert(
          filterAlert,
          'info',
          'No academic records available yet. Term filtering activates once backend integration is connected.'
        );
      });

      dom.onEvent(filterForm, 'reset', () => {
        window.requestAnimationFrame(() => validation.clearFormFeedback(filterForm, filterAlert));
      });
    }

    validation.bindValidatedForm(
      '#academic-record-form',
      '#academic-record-alert',
      (form, v) => {
        const student = dom.selectOne('#record-student', form);
        const course = dom.selectOne('#record-course', form);
        const marks = dom.selectOne('#record-marks', form);
        const grade = dom.selectOne('#record-grade', form);
        const resultStatus = dom.selectOne('#record-result-status', form);

        return [
          {
            control: student,
            validate: () => {
              if (student && student.options.length <= 1) {
                return 'Student options populate once backend records are connected.';
              }
              return v.isRequired(student?.value) ? '' : 'Please select a student.';
            },
          },
          {
            control: course,
            validate: () => {
              if (course && course.options.length <= 1) {
                return 'Course options populate once backend records are connected.';
              }
              return v.isRequired(course?.value) ? '' : 'Please select a course.';
            },
          },
          {
            control: marks,
            validate: () =>
              v.isValidIntegerInRange(marks?.value, 0, 100)
                ? ''
                : 'Marks must be a whole percentage from 0 to 100.',
          },
          {
            control: grade,
            validate: () => (v.isRequired(grade?.value) ? '' : 'Please select a grade.'),
          },
          {
            control: resultStatus,
            validate: () => (v.isRequired(resultStatus?.value) ? '' : 'Please select a result status.'),
          },
        ];
      },
      dataService.recordGrades
    );
  };

  const initFacultyPage = () => {
    shell.bindSortableTableHeaders('#faculty-table', '#faculty-table-alert', 'faculty');
    validation.bindValidatedForm(
      '#faculty-form',
      '#faculty-form-alert',
      (form, v) => {
        const facultyId = dom.selectOne('#faculty-id', form);
        const fullName = dom.selectOne('#faculty-name', form);
        const email = dom.selectOne('#faculty-email', form);
        const designation = dom.selectOne('#faculty-designation', form);
        const status = dom.selectOne('#faculty-status', form);

        return [
          {
            control: facultyId,
            validate: () => {
              if (!v.isRequired(facultyId?.value)) return 'Faculty ID is required.';
              return v.isValidCode(facultyId.value)
                ? ''
                : 'Use 2 to 32 letters, numbers, hyphens, or underscores.';
            },
          },
          {
            control: fullName,
            validate: () =>
              v.isRequired(fullName?.value) && fullName.value.trim().length >= 2
                ? ''
                : 'Faculty full name is required (at least 2 characters).',
          },
          {
            control: email,
            validate: () => {
              if (!v.isRequired(email?.value)) return 'Institutional Email is required.';
              return v.isValidEmail(email.value) ? '' : 'Enter a valid institutional email.';
            },
          },
          {
            control: designation,
            validate: () => (v.isRequired(designation?.value) ? '' : 'Designation is required.'),
          },
          {
            control: status,
            validate: () => (v.isRequired(status?.value) ? '' : 'Please select faculty status.'),
          },
        ];
      },
      dataService.createFaculty
    );
  };

  const initReportsPage = () => {
    const reportFilterForm = dom.selectOne('#report-filter-form');
    const reportAlert = dom.selectOne('#report-form-alert');

    if (dom.elementExists(reportFilterForm)) {
      dom.onEvent(reportFilterForm, 'submit', (event) => {
        event.preventDefault();
        const result = dataService.generateReport();
        validation.setFormAlert(reportAlert, 'info', result.message);
      });

      dom.onEvent(reportFilterForm, 'reset', () => {
        window.requestAnimationFrame(() => validation.clearFormFeedback(reportFilterForm, reportAlert));
      });
    }
  };

  const initSettingsPage = () => {
    const densitySelect = dom.selectOne('#setting-density');
    const contrastToggle = dom.selectOne('#setting-contrast');

    if (dom.elementExists(densitySelect)) {
      dom.onEvent(densitySelect, 'change', () => {
        document.documentElement.dataset.density = densitySelect.value === 'compact' ? 'compact' : '';
      });
    }

    if (dom.elementExists(contrastToggle)) {
      dom.onEvent(contrastToggle, 'change', () => {
        document.documentElement.dataset.contrast = contrastToggle.checked ? 'high' : '';
      });
    }

    validation.bindValidatedForm(
      '#settings-form',
      '#settings-form-alert',
      (form, v) => {
        const institutionName = dom.selectOne('#setting-institution-name', form);
        const sessionTimeout = dom.selectOne('#setting-session-timeout', form);

        return [
          {
            control: institutionName,
            validate: () =>
              v.isRequired(institutionName?.value) && institutionName.value.trim().length >= 3
                ? ''
                : 'Institution Title must be at least 3 characters.',
          },
          {
            control: sessionTimeout,
            validate: () =>
              v.isValidIntegerInRange(sessionTimeout?.value, 5, 240)
                ? ''
                : 'Idle timeout must be between 5 and 240 minutes.',
          },
        ];
      },
      dataService.saveSettings
    );
  };

  const initUsersPage = () => {
    shell.bindSortableTableHeaders('#users-table', '#users-table-alert', 'users');
    validation.bindValidatedForm(
      '#user-form',
      '#user-form-alert',
      (form, v) => {
        const username = dom.selectOne('#user-username', form);
        const email = dom.selectOne('#user-email', form);
        const role = dom.selectOne('#user-role', form);
        const status = dom.selectOne('#user-status', form);

        return [
          {
            control: username,
            validate: () => {
              if (!v.isRequired(username?.value)) return 'Username is required.';
              return v.isValidUsername(username.value)
                ? ''
                : 'Username must be 3–64 letters, digits, dots, hyphens, or underscores.';
            },
          },
          {
            control: email,
            validate: () => {
              if (!v.isRequired(email?.value)) return 'Email Address is required.';
              return v.isValidEmail(email.value) ? '' : 'Enter a valid institutional email.';
            },
          },
          {
            control: role,
            validate: () => (v.isRequired(role?.value) ? '' : 'Please select an assigned portal role.'),
          },
          {
            control: status,
            validate: () => (v.isRequired(status?.value) ? '' : 'Please select account status.'),
          },
        ];
      },
      dataService.createUserAccount
    );
  };

  const initProfilePage = () => {
    validation.bindValidatedForm(
      '#admin-profile-form',
      '#admin-profile-alert',
      (form, v) => {
        const phone = dom.selectOne('#admin-profile-phone', form);
        const email = dom.selectOne('#admin-profile-email', form);

        return [
          {
            control: email,
            validate: () => {
              if (!v.isRequired(email?.value)) return 'Contact Email is required.';
              return v.isValidEmail(email.value) ? '' : 'Enter a valid email address.';
            },
          },
          {
            control: phone,
            validate: () => {
              if (!v.isRequired(phone?.value)) return 'Contact Phone is required.';
              return v.isValidPhone(phone.value) ? '' : 'Enter a valid phone number (7–15 digits).';
            },
          },
        ];
      },
      dataService.updateProfile
    );
  };

  const HANDLERS = Object.freeze({
    dashboard: initDashboardPage,
    students: initStudentsPage,
    addStudent: initAddStudentPage,
    editStudent: initEditStudentPage,
    studentDetails: initStudentDetailsPage,
    departments: initDepartmentsPage,
    departmentDetails: initDepartmentDetailsPage,
    courses: initCoursesPage,
    courseDetails: initCourseDetailsPage,
    enrollments: initEnrollmentsPage,
    academicRecords: initAcademicRecordsPage,
    faculty: initFacultyPage,
    reports: initReportsPage,
    settings: initSettingsPage,
    users: initUsersPage,
    profile: initProfilePage,
    logout: () => shell.bindLogoutPage('../login.html'),
  });

  window.SMSAdmin = Object.freeze({
    init: (pageKey) => {
      if (Object.hasOwn(HANDLERS, pageKey)) {
        HANDLERS[pageKey]();
      }
    },
  });
})();
