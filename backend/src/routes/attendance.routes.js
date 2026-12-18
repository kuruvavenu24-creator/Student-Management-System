import { attendanceController } from '../controllers/attendance.controller.js';
import {
  attendanceListQuerySchema,
  createAttendanceBodySchema,
  updateAttendanceBodySchema,
} from '../validators/attendance.validator.js';
import { idParamSchema } from '../validators/common.validator.js';
import { createResourceRouter } from './resource-router.js';

/**
 * Build router for /api/v1/attendance endpoints.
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
    guards: options.guards,
  });

export default createAttendanceRouter;
