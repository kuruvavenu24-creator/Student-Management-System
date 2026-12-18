import { RESOURCE_TYPES, ROLES } from '../constants/roles.js';
import { facultyController } from '../controllers/faculty.controller.js';
import { authorizeResourceAccess, authorizeRoles } from '../middleware/authorize.middleware.js';
import { idParamSchema } from '../validators/common.validator.js';
import {
  createFacultyBodySchema,
  facultyListQuerySchema,
  updateFacultyBodySchema,
} from '../validators/faculty.validator.js';
import { createResourceRouter } from './resource-router.js';

/**
 * Build router for /api/v1/faculty endpoints with role and self-profile guards.
 * @param {object} [options]
 * @returns {import('express').Router}
 */
export const createFacultyRouter = (options = {}) => {
  const scopeGuard = authorizeResourceAccess(RESOURCE_TYPES.FACULTY, { ownerField: 'id' });

  return createResourceRouter({
    controller: facultyController,
    schemas: {
      listQuery: facultyListQuerySchema,
      idParam: idParamSchema,
      createBody: createFacultyBodySchema,
      updateBody: updateFacultyBodySchema,
    },
    guards: options.guards ?? {
      list: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY), scopeGuard],
      getById: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY), scopeGuard],
      create: [authorizeRoles(ROLES.ADMIN)],
      update: [authorizeRoles(ROLES.ADMIN)],
      remove: [authorizeRoles(ROLES.ADMIN)],
    },
  });
};

export default createFacultyRouter;
