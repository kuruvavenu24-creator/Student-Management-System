import { reportService } from '../services/report.service.js';
import { fromService } from '../utils/asyncHandler.js';

export const reportController = Object.freeze({
  getDashboardReport: fromService(reportService.getDashboardSummary, {
    message: 'Dashboard report retrieved',
  }),
  getStudentReport: fromService(reportService.getStudentReport, {
    message: 'Student report retrieved',
  }),
  getAttendanceReport: fromService(reportService.getAttendanceReport, {
    message: 'Attendance report retrieved',
  }),
  getAcademicPerformanceReport: fromService(reportService.getAcademicPerformanceReport, {
    message: 'Academic performance report retrieved',
  }),
});
