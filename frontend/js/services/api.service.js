'use strict';

(() => {
  const getConfig = () => window.SMSConfig ?? null;

  /**
   * Check whether a backend API connection has been configured and enabled.
   * Always returns false during the pure-frontend development phase.
   * @returns {boolean}
   */
  const isBackendConnected = () => Boolean(getConfig()?.BACKEND?.connected);

  /**
   * Return an explicit non-simulated response when a backend operation is unavailable.
   * Prevents forms and table controls from pretending persistence or auth succeeded.
   * @param {string} endpointKey
   * @param {string} message
   * @returns {{ ok: false, pendingBackend: true, endpoint: string, message: string }}
   */
  const pendingBackendResponse = (endpointKey, message) => {
    const endpoints = getConfig()?.ENDPOINTS ?? {};
    const endpoint = Object.hasOwn(endpoints, endpointKey) ? endpoints[endpointKey] : '';
    return Object.freeze({
      ok: false,
      pendingBackend: true,
      endpoint,
      message,
    });
  };

  window.SMSDataService = Object.freeze({
    isBackendConnected,
    authenticate: () =>
      pendingBackendResponse(
        'authLogin',
        'Frontend input validation passed. Backend authentication is not yet connected, so sign-in cannot be verified.'
      ),
    requestPasswordReset: () =>
      pendingBackendResponse(
        'authForgotPassword',
        'Frontend validation passed. Backend integration is not yet connected, so recovery instructions cannot be sent.'
      ),
    confirmPasswordReset: () =>
      pendingBackendResponse(
        'authResetPassword',
        'Frontend validation passed. Backend integration is not yet connected, so account credentials cannot be updated.'
      ),
    signOutSession: () =>
      pendingBackendResponse(
        'authLogout',
        'No active backend session exists in pure-frontend mode. Returning to the common sign-in interface.'
      ),
    createStudent: () =>
      pendingBackendResponse(
        'students',
        'Frontend validation passed. Backend integration is not yet connected, so no student record was saved.'
      ),
    updateStudent: () =>
      pendingBackendResponse(
        'students',
        'Frontend validation passed. Backend integration is not yet connected, so student changes cannot be saved.'
      ),
    deleteStudent: () =>
      pendingBackendResponse(
        'students',
        'Delete confirmation works in the UI, but removing records requires a connected backend database.'
      ),
    filterStudents: () =>
      pendingBackendResponse(
        'students',
        'No student records are available yet. Search and filter queries require a connected backend database.'
      ),
    createDepartment: () =>
      pendingBackendResponse(
        'departments',
        'Frontend validation passed for department input. Backend integration is not yet connected, so no record was saved.'
      ),
    updateDepartment: () =>
      pendingBackendResponse(
        'departments',
        'Frontend validation passed. Backend integration is not yet connected, so department changes cannot be saved.'
      ),
    createCourse: () =>
      pendingBackendResponse(
        'courses',
        'Frontend validation passed. Backend integration is not yet connected, so no course record was saved.'
      ),
    updateCourse: () =>
      pendingBackendResponse(
        'courses',
        'Frontend validation passed. Backend integration is not yet connected, so course changes cannot be saved.'
      ),
    filterCourses: () =>
      pendingBackendResponse(
        'courses',
        'No courses are available yet. Course filtering requires a connected backend database.'
      ),
    createEnrollment: () =>
      pendingBackendResponse(
        'enrollments',
        'Frontend validation passed. Backend integration is not yet connected, so enrollment records cannot be created.'
      ),
    createFaculty: () =>
      pendingBackendResponse(
        'faculty',
        'Frontend validation passed. Backend integration is not yet connected, so faculty records cannot be saved.'
      ),
    recordGrades: () =>
      pendingBackendResponse(
        'academicRecords',
        'Frontend validation passed. Backend integration is not yet connected, so grades and academic records were not saved.'
      ),
    submitAttendance: () =>
      pendingBackendResponse(
        'attendance',
        'Frontend validation passed. Backend integration is not yet connected, so attendance cannot be recorded.'
      ),
    generateReport: () =>
      pendingBackendResponse(
        'reports',
        'No backend records are connected yet. Analytical reports will populate once database queries are integrated.'
      ),
    createUserAccount: () =>
      pendingBackendResponse(
        'users',
        'Frontend validation passed. Backend user provisioning is not yet connected, so no user account was created.'
      ),
    saveSettings: () =>
      pendingBackendResponse(
        'settings',
        'Display preferences apply in memory for this view only; persistent workspace configuration requires backend integration.'
      ),
    updateProfile: () =>
      pendingBackendResponse(
        'profile',
        'Frontend validation passed. Profile updates require a connected backend service and active account session.'
      ),
    sortTable: (resourceLabel) =>
      pendingBackendResponse(
        resourceLabel,
        'No records are loaded yet. Column sorting activates once backend data is connected.'
      ),
  });
})();
