import { Router } from 'express';
import { env } from '../config/env.js';
import { HTTP_STATUS } from '../constants/http-status.js';
import { sendSuccess } from '../utils/response.js';
import { createCourseRouter } from './course.routes.js';
import { createDepartmentRouter } from './department.routes.js';
import { createFacultyRouter } from './faculty.routes.js';
import healthRoutes from './health.routes.js';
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
  router.use('/students', createStudentRouter(options));
  router.use('/faculty', createFacultyRouter(options));
  router.use('/departments', createDepartmentRouter(options));
  router.use('/courses', createCourseRouter(options));

  return router;
};
