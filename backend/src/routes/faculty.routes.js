import { facultyController } from '../controllers/faculty.controller.js';
import { idParamSchema } from '../validators/common.validator.js';
import {
  createFacultyBodySchema,
  facultyListQuerySchema,
  updateFacultyBodySchema,
} from '../validators/faculty.validator.js';
import { createResourceRouter } from './resource-router.js';

/**
 * Build router for /api/v1/faculty endpoints.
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
    guards: options.guards,
  });

export default createFacultyRouter;
