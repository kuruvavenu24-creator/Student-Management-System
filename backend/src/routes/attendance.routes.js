import { ROLES } from '../constants/roles.js';
import { attendanceController } from '../controllers/attendance.controller.js';
import { authorizeRoles } from '../middleware/authorize.middleware.js';
import {
  attendanceListQuerySchema,
  createAttendanceBodySchema,
  updateAttendanceBodySchema,
} from '../validators/attendance.validator.js';
import { idParamSchema } from '../validators/common.validator.js';
import { createResourceRouter } from './resource-router.js';

/**
 * Build router for /api/v1/attendance endpoints with role guards.
 * @param {object} [options]
 * @returns {import('express').Router}
 */
export const createAttendanceRouter = (options = {}) =>
  createResourceRouter({
    controller: attendanceController,
    schemas: {
      listQuery: attendanceListQuerySchema,
      idParam: idParamSchema,
      createBody: createAttendanceBodySchema,
      updateBody: updateAttendanceBodySchema,
    },
    guards: options.guards ?? {
      list: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT)],
      getById: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY, ROLES.STUDENT)],
      create: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY)],
      update: [authorizeRoles(ROLES.ADMIN, ROLES.FACULTY)],
    },
  });

export default createAttendanceRouter;
