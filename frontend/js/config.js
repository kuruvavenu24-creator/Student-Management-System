'use strict';

(() => {
  /**
   * Centralized pure-frontend runtime and API readiness configuration.
   * No backend endpoint calls or client-side storage persistence are active in this phase.
   */
  const BACKEND = Object.freeze({
    connected: false,
    mode: 'pure-frontend',
    apiBaseUrl: '',
  });

  const ENDPOINTS = Object.freeze({
    authLogin: '/api/auth/login',
    authForgotPassword: '/api/auth/forgot-password',
    authResetPassword: '/api/auth/reset-password',
    dashboard: '/api/dashboard',
    students: '/api/students',
    departments: '/api/departments',
    courses: '/api/courses',
  });

  const PAGE_REGISTRY = Object.freeze({
    'page-dashboard': Object.freeze({
      key: 'dashboard',
      id: 'page-dashboard',
      label: 'Dashboard',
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
      label: 'Sign In',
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

  window.SMSConfig = Object.freeze({
    BACKEND,
    ENDPOINTS,
    PAGE_REGISTRY,
    PATH_TO_PAGE_ID,
  });
})();
