import { z } from 'zod';
import {
  codeField,
  paginationQuerySchema,
  requiredText,
} from './common.validator.js';

export const resultStatusEnum = z.enum(['pass', 'fail', 'incomplete', 'withdrawn']);
export const gradeEnum = z.enum(['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'D', 'F', 'I']);

export const academicRecordListQuerySchema = paginationQuerySchema.extend({
  studentId: codeField('Student ID').optional(),
  courseId: codeField('Course ID').optional(),
  semester: requiredText('Semester', 1, 30).optional(),
});

const academicRecordBaseShape = {
  studentId: codeField('Student ID'),
  courseId: codeField('Course ID'),
  academicYear: requiredText('Academic year', 4, 20),
  semester: requiredText('Semester', 1, 30),
  marks: z.coerce
    .number({ invalid_type_error: 'Marks must be a whole percentage' })
    .int('Marks must be an integer')
    .min(0, 'Marks must be at least 0')
    .max(100, 'Marks must not exceed 100'),
  grade: gradeEnum,
  resultStatus: resultStatusEnum,
};

export const createAcademicRecordBodySchema = z.object(academicRecordBaseShape).strict();

export const updateAcademicRecordBodySchema = z
  .object(academicRecordBaseShape)
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one academic record field must be provided for update',
  });
