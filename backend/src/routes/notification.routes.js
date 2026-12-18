import { ROLES } from '../constants/roles.js';
import { notificationController } from '../controllers/notification.controller.js';
import { authorizeRoles } from '../middleware/authorize.middleware.js';
import { idParamSchema, paginationQuerySchema } from '../validators/common.validator.js';
import { createResourceRouter } from './resource-router.js';

/**
 * Build router for /api/v1/notifications endpoints with role guards.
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
    guards: options.guards ?? {
      list: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT)],
      getById: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT)],
    },
  });

export default createNotificationRouter;
