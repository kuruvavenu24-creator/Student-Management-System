import { createPendingServiceBoundary } from './pending.service.js';

/**
 * Notification domain service boundary awaiting MySQL integration.
 */
export const notificationService = createPendingServiceBoundary('notificationService', [
  'list',
  'getById',
]);
