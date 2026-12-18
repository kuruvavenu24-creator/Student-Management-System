import { createPendingServiceBoundary } from './pending.service.js';

/**
 * Faculty domain service boundary awaiting MySQL integration.
 * Expected operations: directory search, profile detail, onboarding, update, deactivation.
 */
export const facultyService = createPendingServiceBoundary('facultyService', [
  'list',
  'getById',
  'create',
  'update',
  'remove',
]);
