import { ROLES } from '../constants/roles.js';
import { departmentController } from '../controllers/department.controller.js';
import { authorizeRoles } from '../middleware/authorize.middleware.js';
import { idParamSchema } from '../validators/common.validator.js';
import {
  createDepartmentBodySchema,
  departmentListQuerySchema,
  updateDepartmentBodySchema,
} from '../validators/department.validator.js';
import { createResourceRouter } from './resource-router.js';

/**
 * Build router for /api/v1/departments endpoints with role guards.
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
    guards: options.guards ?? {
      list: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT)],
      getById: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT)],
      create: [authorizeRoles(ROLES.ADMIN)],
      update: [authorizeRoles(ROLES.ADMIN)],
      remove: [authorizeRoles(ROLES.ADMIN)],
    },
  });

export default createDepartmentRouter;
