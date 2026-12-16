'use strict';

(() => {
  const dom = window.SMSDom;
  const dataService = window.SMSDataService;
  const validation = window.SMSValidation;
  const shell = window.SMSShell;

  if (!dom || !dataService || !validation || !shell) {
    return;
  }

  const bindFilterStub = (formSelector, alertSelector, emptyMessage) => {
    const form = dom.selectOne(formSelector);
    const alertEl = dom.selectOne(alertSelector);
    if (!dom.elementExists(form)) return;

    dom.onEvent(form, 'submit', (event) => {
      event.preventDefault();
      validation.setFormAlert(alertEl, 'info', emptyMessage);
    });

    dom.onEvent(form, 'reset', () => {
      window.requestAnimationFrame(() => validation.clearFormFeedback(form, alertEl));
    });
  };

  const bindNotificationTabs = () => {
    const tabs = dom.selectAll('[data-student-notify-category]');
    const alertEl = dom.selectOne('#student-notifications-alert');

    for (const tab of tabs) {
      dom.onEvent(tab, 'click', () => {
        for (const item of tabs) {
          item.setAttribute('aria-pressed', String(item === tab));
        }
        const label = tab.textContent?.trim() || 'Selected';
        validation.setFormAlert(
          alertEl,
          'info',
          `Showing "${label}" student notifications. Messages load once backend notification delivery is connected.`
        );
      });
    }
  };

  const HANDLERS = Object.freeze({
    dashboard: () => {},
    profile: () =>
      validation.bindValidatedForm(
        '#student-profile-form',
        '#student-profile-alert',
        (form, v) => {
          const email = dom.selectOne('#student-profile-email', form);
          const phone = dom.selectOne('#student-profile-phone', form);
          const address = dom.selectOne('#student-profile-address', form);
          return [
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
              validate: () =>
                v.isRequired(address?.value) && address.value.trim().length >= 5
                  ? ''
                  : 'Enter a complete mailing address.',
            },
          ];
        },
        dataService.updateProfile
      ),
    courses: () => {
      shell.bindSortableTableHeaders('#student-courses-table', '#student-courses-alert', 'courses');
      bindFilterStub(
        '#student-courses-filter-form',
        '#student-courses-alert',
        'No courses available yet. Enrolled courses load once linked to the backend.'
      );
    },
    enrollments: () => {
      shell.bindSortableTableHeaders('#student-enrollments-table', '#student-enrollments-alert', 'enrollments');
      validation.bindValidatedForm(
        '#student-enrollment-request-form',
        '#student-enrollments-alert',
        (form, v) => {
          const course = dom.selectOne('#request-course', form);
          const semester = dom.selectOne('#request-semester', form);
          return [
            {
              control: course,
              validate: () => {
                if (course && course.options.length <= 1) {
                  return 'Eligible courses load once backend catalog data is connected.';
                }
                return v.isRequired(course?.value) ? '' : 'Please select a course.';
              },
            },
            {
              control: semester,
              validate: () => (v.isRequired(semester?.value) ? '' : 'Select a target semester.'),
            },
          ];
        },
        dataService.createEnrollment
      );
    },
    attendance: () => {
      shell.bindSortableTableHeaders('#student-attendance-table', '#student-attendance-alert', 'attendance');
      bindFilterStub(
        '#student-attendance-filter-form',
        '#student-attendance-alert',
        'No attendance records available yet.'
      );
    },
    academicRecords: () => {
      shell.bindSortableTableHeaders('#student-records-table', '#student-records-alert', 'academicRecords');
      bindFilterStub(
        '#student-records-filter-form',
        '#student-records-alert',
        'No academic records available yet.'
      );
    },
    timetable: () => {},
    notifications: bindNotificationTabs,
    logout: () => shell.bindLogoutPage('../login.html'),
  });

  window.SMSStudent = Object.freeze({
    init: (pageKey) => {
      if (Object.hasOwn(HANDLERS, pageKey)) {
        HANDLERS[pageKey]();
      }
    },
  });
})();
