import { Router } from 'express';
import { env } from '../config/env.js';
import { HTTP_STATUS } from '../constants/http-status.js';
import { sendSuccess } from '../utils/response.js';
import { createAcademicRecordRouter } from './academic-record.routes.js';
import { createAttendanceRouter } from './attendance.routes.js';
import { createAuthRouter } from './auth.routes.js';
import { createCourseRouter } from './course.routes.js';
import { createDepartmentRouter } from './department.routes.js';
import { createEnrollmentRouter } from './enrollment.routes.js';
import { createFacultyRouter } from './faculty.routes.js';
import healthRoutes from './health.routes.js';
import { createNotificationRouter } from './notification.routes.js';
import { createReportRouter } from './report.routes.js';
import { createStudentRouter } from './student.routes.js';

/**
 * Create the versioned /api/v1 Express router.
 * Sub-module routers are registered here incrementally as endpoints are mounted.
 * @param {object} [options]
 * @returns {import('express').Router}
 */
export const createV1Router = (options = {}) => {
  const router = Router();

  router.get('/', (_req, res) => {
    return sendSuccess(res, {
      statusCode: HTTP_STATUS.OK,
      message: 'Student Management System API v1',
      data: {
        service: env.SERVICE_NAME,
        version: 'v1',
        databaseIntegrated: false,
      },
      meta: null,
    });
  });

  router.use('/health', healthRoutes);
  router.use('/auth', createAuthRouter(options));
  router.use('/students', createStudentRouter(options));
  router.use('/faculty', createFacultyRouter(options));
  router.use('/departments', createDepartmentRouter(options));
  router.use('/courses', createCourseRouter(options));
  router.use('/enrollments', createEnrollmentRouter(options));
  router.use('/attendance', createAttendanceRouter(options));
  router.use('/academic-records', createAcademicRecordRouter(options));
  router.use('/notifications', createNotificationRouter(options));
  router.use('/reports', createReportRouter(options));

  return router;
};
