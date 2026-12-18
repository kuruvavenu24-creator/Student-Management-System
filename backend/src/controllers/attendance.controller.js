import { HTTP_STATUS } from '../constants/http-status.js';
import { attendanceService } from '../services/attendance.service.js';
import { fromService } from '../utils/asyncHandler.js';

export const attendanceController = Object.freeze({
  list: fromService(attendanceService.list, { message: 'Attendance records retrieved' }),
  getById: fromService(attendanceService.getById, { message: 'Attendance record retrieved' }),
  create: fromService(attendanceService.create, {
    statusCode: HTTP_STATUS.CREATED,
    message: 'Attendance recorded',
  }),
  update: fromService(attendanceService.update, { message: 'Attendance updated' }),
});
