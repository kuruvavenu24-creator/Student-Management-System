import { z } from 'zod';
import {
  activeInactiveStatusEnum,
  codeField,
  paginationQuerySchema,
  requiredText,
} from './common.validator.js';

export const programLevelEnum = z.enum(['undergraduate', 'postgraduate', 'diploma', 'certificate']);

export const courseListQuerySchema = paginationQuerySchema.extend({
  departmentId: codeField('Department ID').optional(),
  level: programLevelEnum.optional(),
  status: activeInactiveStatusEnum.optional(),
});

const courseBaseShape = {
  code: codeField('Course code'),
  name: requiredText('Course name', 2, 150),
  departmentId: codeField('Department ID'),
  level: programLevelEnum,
  durationYears: z.coerce
    .number({ invalid_type_error: 'Duration must be a whole number' })
    .int('Duration must be an integer')
    .min(1, 'Duration must be at least 1 year')
    .max(6, 'Duration must not exceed 6 years'),
  credits: z.coerce
    .number({ invalid_type_error: 'Total credits must be a whole number' })
    .int('Total credits must be an integer')
    .min(10, 'Total credits must be at least 10')
    .max(300, 'Total credits must not exceed 300'),
  description: z.string().trim().max(500).optional(),
  status: activeInactiveStatusEnum.default('active'),
};

export const createCourseBodySchema = z.object(courseBaseShape).strict();

export const updateCourseBodySchema = z
  .object(courseBaseShape)
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one course field must be provided for update',
  });
