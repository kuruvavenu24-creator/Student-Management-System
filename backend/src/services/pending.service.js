import { AppError } from '../utils/AppError.js';

/**
 * Raise an explicit, consistent 501 error indicating database integration is pending.
 * Centralizes pending-DB boundary behavior across services without in-memory persistence.
 * @param {string} [operation]
 * @returns {never}
 */
export const throwPendingDatabaseError = (operation = 'Database operation') => {
  const error = AppError.databasePending('This endpoint is awaiting database integration');
  error.pendingOperation = operation;
  throw error;
};

/**
 * Build thin async boundary handlers for a map of named domain operations.
 * @param {string} moduleName
 * @param {readonly string[]} operations
 * @returns {Readonly<Record<string, () => Promise<never>>>}
 */
export const createPendingServiceBoundary = (moduleName, operations) => {
  const boundary = {};
  for (const operation of operations) {
    boundary[operation] = async () => throwPendingDatabaseError(`${moduleName}.${operation}`);
  }
  return Object.freeze(boundary);
};
