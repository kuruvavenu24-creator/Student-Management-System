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
    const tabs = dom.selectAll('[data-notify-category]');
    const alertEl = dom.selectOne('#faculty-notifications-alert');

    for (const tab of tabs) {
      dom.onEvent(tab, 'click', () => {
        for (const item of tabs) {
          item.setAttribute('aria-pressed', String(item === tab));
        }
        const label = tab.textContent?.trim() || 'Selected';
        validation.setFormAlert(
          alertEl,
          'info',
          `Showing "${label}" notifications category. Live messages load once backend integration is connected.`
        );
      });
    }
  };

  const HANDLERS = Object.freeze({
    dashboard: () => {},
    profile: () =>
      validation.bindValidatedForm(
        '#faculty-profile-form',
        '#faculty-profile-alert',
        (form, v) => {
          const email = dom.selectOne('#faculty-profile-email', form);
          const phone = dom.selectOne('#faculty-profile-phone', form);
          const officeHours = dom.selectOne('#faculty-office-hours', form);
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
                if (!v.isRequired(phone?.value)) return 'Phone Number is required.';
                return v.isValidPhone(phone.value) ? '' : 'Enter a valid phone number (7–15 digits).';
              },
            },
            {
              control: officeHours,
              validate: () =>
                v.isRequired(officeHours?.value) && officeHours.value.trim().length >= 3
                  ? ''
                  : 'Specify consultation / office hours schedule.',
            },
          ];
        },
        dataService.updateProfile
      ),
    courses: () => {
      shell.bindSortableTableHeaders('#faculty-courses-table', '#faculty-courses-alert', 'courses');
      bindFilterStub(
        '#faculty-course-filter-form',
        '#faculty-courses-alert',
        'No assigned courses available yet. Course assignments populate once connected to the backend.'
      );
    },
    students: () => {
      shell.bindSortableTableHeaders('#faculty-students-table', '#faculty-students-alert', 'students');
      bindFilterStub(
        '#faculty-student-filter-form',
        '#faculty-students-alert',
        'No student records available for assigned sections yet.'
      );
    },
    attendance: () => {
      shell.bindSortableTableHeaders('#faculty-attendance-table', '#faculty-attendance-alert', 'attendance');
      validation.bindValidatedForm(
        '#faculty-attendance-form',
        '#faculty-attendance-alert',
        (form, v) => {
          const course = dom.selectOne('#attendance-course', form);
          const date = dom.selectOne('#attendance-date', form);
          const sessionType = dom.selectOne('#attendance-type', form);
          return [
            {
              control: course,
              validate: () => {
                if (course && course.options.length <= 1) {
                  return 'Assigned courses load once backend records are connected.';
                }
                return v.isRequired(course?.value) ? '' : 'Please select an assigned course.';
              },
            },
            {
              control: date,
              validate: () => (v.isValidDateString(date?.value) ? '' : 'Enter a valid Session Date.'),
            },
            {
              control: sessionType,
              validate: () => (v.isRequired(sessionType?.value) ? '' : 'Select a session type.'),
            },
          ];
        },
        dataService.submitAttendance
      );
    },
    academicRecords: () => {
      shell.bindSortableTableHeaders('#faculty-records-table', '#faculty-records-alert', 'academicRecords');
      validation.bindValidatedForm(
        '#faculty-grade-form',
        '#faculty-records-alert',
        (form, v) => {
          const course = dom.selectOne('#grade-course', form);
          const student = dom.selectOne('#grade-student', form);
          const marks = dom.selectOne('#grade-marks', form);
          const grade = dom.selectOne('#grade-letter', form);
          return [
            {
              control: course,
              validate: () => {
                if (course && course.options.length <= 1) {
                  return 'Assigned courses populate once backend records are connected.';
                }
                return v.isRequired(course?.value) ? '' : 'Please select a course.';
              },
            },
            {
              control: student,
              validate: () => {
                if (student && student.options.length <= 1) {
                  return 'Enrolled students populate once backend records are connected.';
                }
                return v.isRequired(student?.value) ? '' : 'Please select a student.';
              },
            },
            {
              control: marks,
              validate: () =>
                v.isValidIntegerInRange(marks?.value, 0, 100)
                  ? ''
                  : 'Enter integer marks from 0 to 100.',
            },
            {
              control: grade,
              validate: () => (v.isRequired(grade?.value) ? '' : 'Select a grade value.'),
            },
          ];
        },
        dataService.recordGrades
      );
    },
    timetable: () => {},
    notifications: bindNotificationTabs,
    logout: () => shell.bindLogoutPage('../login.html'),
  });

  window.SMSFaculty = Object.freeze({
    init: (pageKey) => {
      if (Object.hasOwn(HANDLERS, pageKey)) {
        HANDLERS[pageKey]();
      }
    },
  });
})();
