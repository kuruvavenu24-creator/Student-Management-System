import { createPendingServiceBoundary } from './pending.service.js';

/**
 * Enrollment domain service boundary awaiting MySQL integration.
 * Expected operations: enrollment query, detail, registration, update, cancellation.
 */
export const enrollmentService = createPendingServiceBoundary('enrollmentService', [
  'list',
  'getById',
  'create',
  'update',
  'remove',
]);
