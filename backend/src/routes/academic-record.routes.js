import { RESOURCE_TYPES, ROLES } from '../constants/roles.js';
import { academicRecordController } from '../controllers/academic-record.controller.js';
import { authorizeResourceAccess, authorizeRoles } from '../middleware/authorize.middleware.js';
import {
  academicRecordListQuerySchema,
  createAcademicRecordBodySchema,
  updateAcademicRecordBodySchema,
} from '../validators/academic-record.validator.js';
import { idParamSchema } from '../validators/common.validator.js';
import { createResourceRouter } from './resource-router.js';

/**
 * Build router for /api/v1/academic-records endpoints with role and scope guards.
 * @param {object} [options]
 * @returns {import('express').Router}
 */
export const createAcademicRecordRouter = (options = {}) => {
  const scopeGuard = authorizeResourceAccess(RESOURCE_TYPES.ACADEMIC_RECORD, {
    ownerField: 'studentId',
  });

  return createResourceRouter({
    controller: academicRecordController,
    schemas: {
      listQuery: academicRecordListQuerySchema,
      idParam: idParamSchema,
      createBody: createAcademicRecordBodySchema,
      updateBody: updateAcademicRecordBodySchema,
    },
    guards: options.guards ?? {
      list: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT), scopeGuard],
      getById: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT), scopeGuard],
      create: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY), scopeGuard],
      update: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY), scopeGuard],
    },
  });
};

export default createAcademicRecordRouter;
