import { z } from 'zod';
import {
  activeInactiveStatusEnum,
  codeField,
  emailField,
  paginationQuerySchema,
  requiredText,
} from './common.validator.js';

export const departmentListQuerySchema = paginationQuerySchema.extend({
  status: activeInactiveStatusEnum.optional(),
});

const departmentBaseShape = {
  code: codeField('Department code'),
  name: requiredText('Department name', 2, 120),
  headName: requiredText('Head of department', 2, 120),
  officeEmail: emailField,
  description: z.string().trim().max(500).optional(),
  status: activeInactiveStatusEnum.default('active'),
};

export const createDepartmentBodySchema = z.object(departmentBaseShape).strict();

export const updateDepartmentBodySchema = z
  .object(departmentBaseShape)
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one department field must be provided for update',
  });
