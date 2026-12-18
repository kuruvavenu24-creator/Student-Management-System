import { RESOURCE_TYPES, ROLES } from '../constants/roles.js';
import { attendanceController } from '../controllers/attendance.controller.js';
import { authorizeResourceAccess, authorizeRoles } from '../middleware/authorize.middleware.js';
import {
  attendanceListQuerySchema,
  createAttendanceBodySchema,
  updateAttendanceBodySchema,
} from '../validators/attendance.validator.js';
import { idParamSchema } from '../validators/common.validator.js';
import { createResourceRouter } from './resource-router.js';

/**
 * Build router for /api/v1/attendance endpoints with role and scope guards.
 * @param {object} [options]
 * @returns {import('express').Router}
 */
export const createAttendanceRouter = (options = {}) => {
  const scopeGuard = authorizeResourceAccess(RESOURCE_TYPES.ATTENDANCE, {
    ownerField: 'studentId',
  });

  return createResourceRouter({
    controller: attendanceController,
    schemas: {
      listQuery: attendanceListQuerySchema,
      idParam: idParamSchema,
      createBody: createAttendanceBodySchema,
      updateBody: updateAttendanceBodySchema,
    },
    guards: options.guards ?? {
      list: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT), scopeGuard],
      getById: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT), scopeGuard],
      create: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY), scopeGuard],
      update: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY), scopeGuard],
    },
  });
};

export default createAttendanceRouter;
