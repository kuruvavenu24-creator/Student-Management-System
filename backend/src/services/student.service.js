import { createPendingServiceBoundary } from './pending.service.js';

/**
 * Student domain service boundary awaiting MySQL integration.
 * Expected operations: directory search/pagination, detail lookup, create, update, soft delete.
 */
export const studentService = createPendingServiceBoundary('studentService', [
  'list',
  'getById',
  'create',
  'update',
  'remove',
]);
