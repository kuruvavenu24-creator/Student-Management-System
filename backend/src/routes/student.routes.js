import { Router } from 'express';
import { studentController } from '../controllers/student.controller.js';
import { validateRequest } from '../middleware/validate.middleware.js';
import { idParamSchema } from '../validators/common.validator.js';
import {
  createStudentBodySchema,
  studentListQuerySchema,
  updateStudentBodySchema,
} from '../validators/student.validator.js';

/**
 * Build router for /api/v1/students endpoints.
 * Authentication and authorization guards are attached when those foundations are mounted.
 * @returns {import('express').Router}
 */
export const createStudentRouter = () => {
  const router = Router();

  router.get('/', validateRequest({ query: studentListQuerySchema }), studentController.listStudents);
  router.get('/:id', validateRequest({ params: idParamSchema }), studentController.getStudentById);
  router.post('/', validateRequest({ body: createStudentBodySchema }), studentController.createStudent);
  router.put(
    '/:id',
    validateRequest({ params: idParamSchema, body: updateStudentBodySchema }),
    studentController.updateStudent
  );
  router.delete('/:id', validateRequest({ params: idParamSchema }), studentController.deleteStudent);

  return router;
};

export default createStudentRouter;
