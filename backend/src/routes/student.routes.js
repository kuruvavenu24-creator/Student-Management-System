import { RESOURCE_TYPES, ROLES } from '../constants/roles.js';
import { studentController } from '../controllers/student.controller.js';
import { authorizeResourceAccess, authorizeRoles } from '../middleware/authorize.middleware.js';
import { idParamSchema } from '../validators/common.validator.js';
import {
  createStudentBodySchema,
  studentListQuerySchema,
  updateStudentBodySchema,
} from '../validators/student.validator.js';
import { createResourceRouter } from './resource-router.js';

/**
 * Build router for /api/v1/students endpoints with role and ownership guards.
 * @param {object} [options]
 * @returns {import('express').Router}
 */
export const createStudentRouter = (options = {}) => {
  const scopeGuard = authorizeResourceAccess(RESOURCE_TYPES.STUDENT, { ownerField: 'id' });
  const guards = options.guards ?? {
    list: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY), scopeGuard],
    getById: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT), scopeGuard],
    create: [authorizeRoles(ROLES.ADMIN)],
    update: [authorizeRoles(ROLES.ADMIN)],
    remove: [authorizeRoles(ROLES.ADMIN)],
  };

  return createResourceRouter({
    controller: {
      list: studentController.listStudents,
      getById: studentController.getStudentById,
      create: studentController.createStudent,
      update: studentController.updateStudent,
      remove: studentController.deleteStudent,
    },
    schemas: {
      listQuery: studentListQuerySchema,
      idParam: idParamSchema,
      createBody: createStudentBodySchema,
      updateBody: updateStudentBodySchema,
    },
    guards,
  });
};

export default createStudentRouter;
