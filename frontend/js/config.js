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
    authLogout: '/api/auth/logout',
    dashboard: '/api/dashboard',
    students: '/api/students',
    departments: '/api/departments',
    courses: '/api/courses',
    enrollments: '/api/enrollments',
    faculty: '/api/faculty',
    academicRecords: '/api/academic-records',
    attendance: '/api/attendance',
    reports: '/api/reports',
    users: '/api/users',
    settings: '/api/settings',
    profile: '/api/profile',
    notifications: '/api/notifications',
  });

  const reg = (key, id, label, portal) => Object.freeze({ key, id, label, portal });

  const PAGE_REGISTRY = Object.freeze({
    'page-portal-index': reg('portalIndex', 'page-portal-index', 'Portal Entry Overview', 'entry'),

    // Shared Common Authentication
    'page-login': reg('login', 'page-login', 'Sign In', 'auth'),
    'page-forgot-password': reg('forgotPassword', 'page-forgot-password', 'Forgot Password', 'auth'),
    'page-reset-password': reg('resetPassword', 'page-reset-password', 'Reset Password', 'auth'),

    // Admin Portal
    'page-admin-dashboard': reg('dashboard', 'page-admin-dashboard', 'Admin Dashboard', 'admin'),
    'page-admin-students': reg('students', 'page-admin-students', 'Student Directory', 'admin'),
    'page-admin-add-student': reg('addStudent', 'page-admin-add-student', 'Add Student', 'admin'),
    'page-admin-edit-student': reg('editStudent', 'page-admin-edit-student', 'Edit Student', 'admin'),
    'page-admin-student-details': reg('studentDetails', 'page-admin-student-details', 'Student Details', 'admin'),
    'page-admin-departments': reg('departments', 'page-admin-departments', 'Departments', 'admin'),
    'page-admin-department-details': reg('departmentDetails', 'page-admin-department-details', 'Department Details', 'admin'),
    'page-admin-courses': reg('courses', 'page-admin-courses', 'Courses', 'admin'),
    'page-admin-course-details': reg('courseDetails', 'page-admin-course-details', 'Course Details', 'admin'),
    'page-admin-enrollments': reg('enrollments', 'page-admin-enrollments', 'Enrollments', 'admin'),
    'page-admin-faculty': reg('faculty', 'page-admin-faculty', 'Faculty Management', 'admin'),
    'page-admin-academic-records': reg('academicRecords', 'page-admin-academic-records', 'Academic Records', 'admin'),
    'page-admin-reports': reg('reports', 'page-admin-reports', 'Reports & Analytics', 'admin'),
    'page-admin-settings': reg('settings', 'page-admin-settings', 'System Settings', 'admin'),
    'page-admin-users': reg('users', 'page-admin-users', 'User Management', 'admin'),
    'page-admin-profile': reg('profile', 'page-admin-profile', 'Admin Profile', 'admin'),
    'page-admin-logout': reg('logout', 'page-admin-logout', 'Sign Out', 'admin'),

    // Faculty Portal
    'page-faculty-dashboard': reg('dashboard', 'page-faculty-dashboard', 'Faculty Dashboard', 'faculty'),
    'page-faculty-profile': reg('profile', 'page-faculty-profile', 'Faculty Profile', 'faculty'),
    'page-faculty-courses': reg('courses', 'page-faculty-courses', 'My Courses', 'faculty'),
    'page-faculty-students': reg('students', 'page-faculty-students', 'Assigned Students', 'faculty'),
    'page-faculty-attendance': reg('attendance', 'page-faculty-attendance', 'Attendance Management', 'faculty'),
    'page-faculty-academic-records': reg('academicRecords', 'page-faculty-academic-records', 'Academic Records Management', 'faculty'),
    'page-faculty-timetable': reg('timetable', 'page-faculty-timetable', 'My Timetable', 'faculty'),
    'page-faculty-notifications': reg('notifications', 'page-faculty-notifications', 'Notifications', 'faculty'),
    'page-faculty-logout': reg('logout', 'page-faculty-logout', 'Sign Out', 'faculty'),

    // Student Portal
    'page-student-dashboard': reg('dashboard', 'page-student-dashboard', 'Student Dashboard', 'student'),
    'page-student-profile': reg('profile', 'page-student-profile', 'My Profile', 'student'),
    'page-student-courses': reg('courses', 'page-student-courses', 'My Courses', 'student'),
    'page-student-enrollments': reg('enrollments', 'page-student-enrollments', 'My Enrollments', 'student'),
    'page-student-attendance': reg('attendance', 'page-student-attendance', 'My Attendance', 'student'),
    'page-student-academic-records': reg('academicRecords', 'page-student-academic-records', 'My Academic Records', 'student'),
    'page-student-timetable': reg('timetable', 'page-student-timetable', 'My Timetable', 'student'),
    'page-student-notifications': reg('notifications', 'page-student-notifications', 'Notifications', 'student'),
    'page-student-logout': reg('logout', 'page-student-logout', 'Sign Out', 'student'),
  });

  const PATH_SUFFIX_TO_PAGE_ID = Object.freeze({
    'pages/login.html': 'page-login',
    'pages/forgot-password.html': 'page-forgot-password',
    'pages/reset-password.html': 'page-reset-password',
    'pages/admin/dashboard.html': 'page-admin-dashboard',
    'pages/admin/students.html': 'page-admin-students',
    'pages/admin/add-student.html': 'page-admin-add-student',
    'pages/admin/edit-student.html': 'page-admin-edit-student',
    'pages/admin/student-details.html': 'page-admin-student-details',
    'pages/admin/departments.html': 'page-admin-departments',
    'pages/admin/department-details.html': 'page-admin-department-details',
    'pages/admin/courses.html': 'page-admin-courses',
    'pages/admin/course-details.html': 'page-admin-course-details',
    'pages/admin/enrollments.html': 'page-admin-enrollments',
    'pages/admin/faculty.html': 'page-admin-faculty',
    'pages/admin/academic-records.html': 'page-admin-academic-records',
    'pages/admin/reports.html': 'page-admin-reports',
    'pages/admin/settings.html': 'page-admin-settings',
    'pages/admin/users.html': 'page-admin-users',
    'pages/admin/profile.html': 'page-admin-profile',
    'pages/admin/logout.html': 'page-admin-logout',
    'pages/faculty/dashboard.html': 'page-faculty-dashboard',
    'pages/faculty/profile.html': 'page-faculty-profile',
    'pages/faculty/courses.html': 'page-faculty-courses',
    'pages/faculty/students.html': 'page-faculty-students',
    'pages/faculty/attendance.html': 'page-faculty-attendance',
    'pages/faculty/academic-records.html': 'page-faculty-academic-records',
    'pages/faculty/timetable.html': 'page-faculty-timetable',
    'pages/faculty/notifications.html': 'page-faculty-notifications',
    'pages/faculty/logout.html': 'page-faculty-logout',
    'pages/student/dashboard.html': 'page-student-dashboard',
    'pages/student/profile.html': 'page-student-profile',
    'pages/student/courses.html': 'page-student-courses',
    'pages/student/enrollments.html': 'page-student-enrollments',
    'pages/student/attendance.html': 'page-student-attendance',
    'pages/student/academic-records.html': 'page-student-academic-records',
    'pages/student/timetable.html': 'page-student-timetable',
    'pages/student/notifications.html': 'page-student-notifications',
    'pages/student/logout.html': 'page-student-logout',
  });

  window.SMSConfig = Object.freeze({
    BACKEND,
    ENDPOINTS,
    PAGE_REGISTRY,
    PATH_SUFFIX_TO_PAGE_ID,
  });
})();
