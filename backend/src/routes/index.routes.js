import { Router } from 'express';
import { env } from '../config/env.js';
import { HTTP_STATUS } from '../constants/http-status.js';
import { createAuthenticateUser } from '../middleware/authenticate.middleware.js';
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
  const authenticate =
    options.authenticateMiddleware ??
    createAuthenticateUser({ sessionResolver: options.sessionResolver });
  const authOptions = { ...options, authenticateMiddleware: authenticate };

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
  router.use('/auth', createAuthRouter(authOptions));
  router.use('/students', authenticate, createStudentRouter(options));
  router.use('/faculty', authenticate, createFacultyRouter(options));
  router.use('/departments', authenticate, createDepartmentRouter(options));
  router.use('/courses', authenticate, createCourseRouter(options));
  router.use('/enrollments', authenticate, createEnrollmentRouter(options));
  router.use('/attendance', authenticate, createAttendanceRouter(options));
  router.use('/academic-records', authenticate, createAcademicRecordRouter(options));
  router.use('/notifications', authenticate, createNotificationRouter(options));
  router.use('/reports', authenticate, createReportRouter(options));

  return router;
};
