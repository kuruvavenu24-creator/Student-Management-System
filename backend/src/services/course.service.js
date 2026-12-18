import { createPendingServiceBoundary } from './pending.service.js';

/**
 * Course domain service boundary awaiting MySQL integration.
 * Expected operations: catalog search, syllabus/credits detail, create, update, safe delete.
 */
export const courseService = createPendingServiceBoundary('courseService', [
  'list',
  'getById',
  'create',
  'update',
  'remove',
]);
