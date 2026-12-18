import { enrollmentController } from '../controllers/enrollment.controller.js';
import { idParamSchema } from '../validators/common.validator.js';
import {
  createEnrollmentBodySchema,
  enrollmentListQuerySchema,
  updateEnrollmentBodySchema,
} from '../validators/enrollment.validator.js';
import { createResourceRouter } from './resource-router.js';

/**
 * Build router for /api/v1/enrollments endpoints.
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
    guards: options.guards,
  });

export default createEnrollmentRouter;
