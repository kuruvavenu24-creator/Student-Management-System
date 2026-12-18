import { createPendingServiceBoundary } from './pending.service.js';

/**
 * Reporting and analytics service boundary awaiting MySQL aggregation queries.
 */
export const reportService = createPendingServiceBoundary('reportService', [
  'getDashboardSummary',
  'getStudentReport',
  'getAttendanceReport',
  'getAcademicPerformanceReport',
]);
