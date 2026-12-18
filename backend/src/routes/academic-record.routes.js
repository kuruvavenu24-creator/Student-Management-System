import { ROLES } from '../constants/roles.js';
import { academicRecordController } from '../controllers/academic-record.controller.js';
import { authorizeRoles } from '../middleware/authorize.middleware.js';
import {
  academicRecordListQuerySchema,
  createAcademicRecordBodySchema,
  updateAcademicRecordBodySchema,
} from '../validators/academic-record.validator.js';
import { idParamSchema } from '../validators/common.validator.js';
import { createResourceRouter } from './resource-router.js';

/**
 * Build router for /api/v1/academic-records endpoints with role guards.
 * @param {object} [options]
 * @returns {import('express').Router}
 */
export const createAcademicRecordRouter = (options = {}) =>
  createResourceRouter({
    controller: academicRecordController,
    schemas: {
      listQuery: academicRecordListQuerySchema,
      idParam: idParamSchema,
      createBody: createAcademicRecordBodySchema,
      updateBody: updateAcademicRecordBodySchema,
    },
    guards: options.guards ?? {
      list: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT)],
      getById: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT)],
      create: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY)],
      update: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY)],
    },
  });

export default createAcademicRecordRouter;
