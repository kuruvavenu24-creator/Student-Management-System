import { createPendingServiceBoundary } from './pending.service.js';

/**
 * Academic record domain service boundary awaiting MySQL integration.
 * Expected operations: transcript queries, record detail, grade submission, grade update.
 */
export const academicRecordService = createPendingServiceBoundary('academicRecordService', [
  'list',
  'getById',
  'create',
  'update',
]);
