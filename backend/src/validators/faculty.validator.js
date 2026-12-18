import { z } from 'zod';
import {
  activeInactiveStatusEnum,
  codeField,
  emailField,
  paginationQuerySchema,
  phoneField,
  requiredText,
} from './common.validator.js';

export const facultyListQuerySchema = paginationQuerySchema.extend({
  departmentId: codeField('Department ID').optional(),
  status: activeInactiveStatusEnum.optional(),
});

const facultyBaseShape = {
  facultyId: codeField('Faculty ID'),
  fullName: requiredText('Full name', 2, 120),
  email: emailField,
  phone: phoneField.optional(),
  departmentId: codeField('Department ID'),
  designation: requiredText('Designation', 2, 80),
  officeHours: requiredText('Office hours', 3, 120).optional(),
  status: activeInactiveStatusEnum.default('active'),
};

export const createFacultyBodySchema = z.object(facultyBaseShape).strict();

export const updateFacultyBodySchema = z
  .object(facultyBaseShape)
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one faculty field must be provided for update',
  });
