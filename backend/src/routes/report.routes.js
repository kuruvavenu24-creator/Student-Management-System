import { Router } from 'express';
import { reportController } from '../controllers/report.controller.js';
import { validateRequest } from '../middleware/validate.middleware.js';
import { paginationQuerySchema } from '../validators/common.validator.js';

/**
 * Build router for /api/v1/reports endpoints.
 * @param {object} [options]
 * @returns {import('express').Router}
 */
export const createReportRouter = (options = {}) => {
  const router = Router();
  const guards = options.guards ?? {};

  const mountReport = (path, handler, routeGuards = []) => {
    router.get(path, ...routeGuards, validateRequest({ query: paginationQuerySchema }), handler);
  };

  mountReport('/dashboard', reportController.getDashboardReport, guards.dashboard);
  mountReport('/students', reportController.getStudentReport, guards.students);
  mountReport('/attendance', reportController.getAttendanceReport, guards.attendance);
  mountReport(
    '/academic-performance',
    reportController.getAcademicPerformanceReport,
    guards.academicPerformance
  );

  return router;
};

export default createReportRouter;
