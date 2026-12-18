import { ROLES } from '../constants/roles.js';
import { courseController } from '../controllers/course.controller.js';
import { authorizeRoles } from '../middleware/authorize.middleware.js';
import { idParamSchema } from '../validators/common.validator.js';
import {
  courseListQuerySchema,
  createCourseBodySchema,
  updateCourseBodySchema,
} from '../validators/course.validator.js';
import { createResourceRouter } from './resource-router.js';

/**
 * Build router for /api/v1/courses endpoints with role guards.
 * @param {object} [options]
 * @returns {import('express').Router}
 */
export const createCourseRouter = (options = {}) =>
  createResourceRouter({
    controller: courseController,
    schemas: {
      listQuery: courseListQuerySchema,
      idParam: idParamSchema,
      createBody: createCourseBodySchema,
      updateBody: updateCourseBodySchema,
    },
    guards: options.guards ?? {
      list: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT)],
      getById: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT)],
      create: [authorizeRoles(ROLES.ADMIN)],
      update: [authorizeRoles(ROLES.ADMIN)],
      remove: [authorizeRoles(ROLES.ADMIN)],
    },
  });

export default createCourseRouter;
