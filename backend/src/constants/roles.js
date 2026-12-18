/**
 * Institutional authorization roles resolved server-side after authentication.
 */
export const ROLES = Object.freeze({
  ADMIN: 'ADMIN',
  FACULTY: 'FACULTY',
  STUDENT: 'STUDENT',
});

export const VALID_ROLE_LIST = Object.freeze(Object.values(ROLES));
export const VALID_ROLE_SET = new Set(VALID_ROLE_LIST);

/**
 * Resource scopes used by resource-level authorization policy checks.
 */
export const RESOURCE_TYPES = Object.freeze({
  STUDENT: 'student',
  FACULTY: 'faculty',
  ENROLLMENT: 'enrollment',
  ATTENDANCE: 'attendance',
  ACADEMIC_RECORD: 'academic-record',
  NOTIFICATION: 'notification',
});
