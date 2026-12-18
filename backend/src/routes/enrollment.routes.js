import { ROLES } from '../constants/roles.js';
import { enrollmentController } from '../controllers/enrollment.controller.js';
import { authorizeRoles } from '../middleware/authorize.middleware.js';
import { idParamSchema } from '../validators/common.validator.js';
import {
  createEnrollmentBodySchema,
  enrollmentListQuerySchema,
  updateEnrollmentBodySchema,
} from '../validators/enrollment.validator.js';
import { createResourceRouter } from './resource-router.js';

/**
 * Build router for /api/v1/enrollments endpoints with role guards.
 * @param {object} [options]
 * @returns {import('express').Router}
 */
export const createEnrollmentRouter = (options = {}) =>
  createResourceRouter({
    controller: enrollmentController,
    schemas: {
      listQuery: enrollmentListQuerySchema,
      idParam: idParamSchema,
      createBody: createEnrollmentBodySchema,
      updateBody: updateEnrollmentBodySchema,
    },
    guards: options.guards ?? {
      list: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT)],
      getById: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT)],
      create: [authorizeRoles(ROLES.ADMIN, ROLES.STUDENT)],
      update: [authorizeRoles(ROLES.ADMIN)],
      remove: [authorizeRoles(ROLES.ADMIN)],
    },
  });

export default createEnrollmentRouter;
