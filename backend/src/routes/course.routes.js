import { courseController } from '../controllers/course.controller.js';
import { idParamSchema } from '../validators/common.validator.js';
import {
  courseListQuerySchema,
  createCourseBodySchema,
  updateCourseBodySchema,
} from '../validators/course.validator.js';
import { createResourceRouter } from './resource-router.js';

/**
 * Build router for /api/v1/courses endpoints.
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
    guards: options.guards,
  });

export default createCourseRouter;
