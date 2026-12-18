import { notificationController } from '../controllers/notification.controller.js';
import { idParamSchema, paginationQuerySchema } from '../validators/common.validator.js';
import { createResourceRouter } from './resource-router.js';

/**
 * Build router for /api/v1/notifications endpoints.
 * @param {object} [options]
 * @returns {import('express').Router}
 */
export const createNotificationRouter = (options = {}) =>
  createResourceRouter({
    controller: notificationController,
    schemas: {
      listQuery: paginationQuerySchema,
      idParam: idParamSchema,
    },
    guards: options.guards,
  });

export default createNotificationRouter;
