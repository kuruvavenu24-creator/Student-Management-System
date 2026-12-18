import { departmentController } from '../controllers/department.controller.js';
import { idParamSchema } from '../validators/common.validator.js';
import {
  createDepartmentBodySchema,
  departmentListQuerySchema,
  updateDepartmentBodySchema,
} from '../validators/department.validator.js';
import { createResourceRouter } from './resource-router.js';

/**
 * Build router for /api/v1/departments endpoints.
 * @param {object} [options]
 * @returns {import('express').Router}
 */
export const createDepartmentRouter = (options = {}) =>
  createResourceRouter({
    controller: departmentController,
    schemas: {
      listQuery: departmentListQuerySchema,
      idParam: idParamSchema,
      createBody: createDepartmentBodySchema,
      updateBody: updateDepartmentBodySchema,
    },
    guards: options.guards,
  });

export default createDepartmentRouter;
