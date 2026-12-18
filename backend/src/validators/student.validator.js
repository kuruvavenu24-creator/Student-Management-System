import { z } from 'zod';
import {
  codeField,
  emailField,
  isoDateField,
  paginationQuerySchema,
  phoneField,
  requiredText,
} from './common.validator.js';

export const studentStatusEnum = z.enum(['active', 'inactive', 'graduated', 'suspended']);
export const genderEnum = z.enum(['male', 'female', 'other']);

export const studentListQuerySchema = paginationQuerySchema.extend({
  departmentId: codeField('Department ID').optional(),
  courseId: codeField('Course ID').optional(),
  status: studentStatusEnum.optional(),
});

const studentBaseShape = {
  studentId: codeField('Student ID'),
  registrationNumber: codeField('Registration number'),
  fullName: requiredText('Full name', 2, 120),
  dateOfBirth: isoDateField('Date of birth'),
  gender: genderEnum,
  email: emailField,
  phone: phoneField,
  address: requiredText('Address', 5, 250),
  departmentId: codeField('Department ID'),
  courseId: codeField('Course ID'),
  admissionDate: isoDateField('Admission date'),
  academicYear: requiredText('Academic year', 4, 20),
  status: studentStatusEnum.default('active'),
};

export const createStudentBodySchema = z
  .object(studentBaseShape)
  .strict()
  .refine((data) => data.admissionDate > data.dateOfBirth, {
    message: 'Admission date must be later than date of birth',
    path: ['admissionDate'],
  });

export const updateStudentBodySchema = z
  .object(studentBaseShape)
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one student field must be provided for update',
  })
  .refine(
    (data) => !data.admissionDate || !data.dateOfBirth || data.admissionDate > data.dateOfBirth,
    {
      message: 'Admission date must be later than date of birth',
      path: ['admissionDate'],
    }
  );
