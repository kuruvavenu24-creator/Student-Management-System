import { z } from 'zod';
import {
  codeField,
  isoDateField,
  paginationQuerySchema,
  requiredText,
} from './common.validator.js';

export const enrollmentStatusEnum = z.enum(['enrolled', 'completed', 'cancelled', 'waitlisted']);

export const enrollmentListQuerySchema = paginationQuerySchema.extend({
  studentId: codeField('Student ID').optional(),
  courseId: codeField('Course ID').optional(),
  status: enrollmentStatusEnum.optional(),
});

const enrollmentBaseShape = {
  studentId: codeField('Student ID'),
  courseId: codeField('Course ID'),
  academicYear: requiredText('Academic year', 4, 20),
  semester: requiredText('Semester', 1, 30),
  enrollmentDate: isoDateField('Enrollment date'),
  status: enrollmentStatusEnum.default('enrolled'),
};

export const createEnrollmentBodySchema = z.object(enrollmentBaseShape).strict();

export const updateEnrollmentBodySchema = z
  .object(enrollmentBaseShape)
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one enrollment field must be provided for update',
  });
