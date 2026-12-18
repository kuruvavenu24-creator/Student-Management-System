import { ROLES } from '../constants/roles.js';
import { facultyController } from '../controllers/faculty.controller.js';
import { authorizeRoles } from '../middleware/authorize.middleware.js';
import { idParamSchema } from '../validators/common.validator.js';
import {
  createFacultyBodySchema,
  facultyListQuerySchema,
  updateFacultyBodySchema,
} from '../validators/faculty.validator.js';
import { createResourceRouter } from './resource-router.js';

/**
 * Build router for /api/v1/faculty endpoints with role guards.
 * @param {object} [options]
 * @returns {import('express').Router}
 */
export const createFacultyRouter = (options = {}) =>
  createResourceRouter({
    controller: facultyController,
    schemas: {
      listQuery: facultyListQuerySchema,
      idParam: idParamSchema,
      createBody: createFacultyBodySchema,
      updateBody: updateFacultyBodySchema,
    },
    guards: options.guards ?? {
      list: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY)],
      getById: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY)],
      create: [authorizeRoles(ROLES.ADMIN)],
      update: [authorizeRoles(ROLES.ADMIN)],
      remove: [authorizeRoles(ROLES.ADMIN)],
    },
  });

export default createFacultyRouter;
