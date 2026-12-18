import { createPendingServiceBoundary } from './pending.service.js';

/**
 * Attendance domain service boundary awaiting MySQL integration.
 * Expected operations: session attendance listing, record lookup, logging, status update.
 */
export const attendanceService = createPendingServiceBoundary('attendanceService', [
  'list',
  'getById',
  'create',
  'update',
]);
