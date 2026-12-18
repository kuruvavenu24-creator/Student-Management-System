import { RESOURCE_TYPES, ROLES } from '../constants/roles.js';
import { notificationController } from '../controllers/notification.controller.js';
import { authorizeResourceAccess, authorizeRoles } from '../middleware/authorize.middleware.js';
import { idParamSchema, paginationQuerySchema } from '../validators/common.validator.js';
import { createResourceRouter } from './resource-router.js';

/**
 * Build router for /api/v1/notifications endpoints with role and recipient scoping.
 * @param {object} [options]
 * @returns {import('express').Router}
 */
export const createNotificationRouter = (options = {}) => {
  const scopeGuard = authorizeResourceAccess(RESOURCE_TYPES.NOTIFICATION, {
    ownerField: 'recipientId',
  });

  return createResourceRouter({
    controller: notificationController,
    schemas: {
      listQuery: paginationQuerySchema,
      idParam: idParamSchema,
    },
    guards: options.guards ?? {
      list: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT), scopeGuard],
      getById: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT), scopeGuard],
    },
  });
};

export default createNotificationRouter;
