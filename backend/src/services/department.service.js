import { createPendingServiceBoundary } from './pending.service.js';

/**
 * Department domain service boundary awaiting MySQL integration.
 * Expected operations: listing, detail with dependent counts, create, update, safe delete.
 */
export const departmentService = createPendingServiceBoundary('departmentService', [
  'list',
  'getById',
  'create',
  'update',
  'remove',
]);
