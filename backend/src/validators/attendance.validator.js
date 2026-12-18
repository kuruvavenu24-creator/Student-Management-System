import { z } from 'zod';
import {
  codeField,
  isoDateField,
  paginationQuerySchema,
} from './common.validator.js';

export const attendanceStatusEnum = z.enum(['present', 'absent', 'late', 'excused']);
export const sessionTypeEnum = z.enum(['lecture', 'lab', 'tutorial', 'seminar']);

export const attendanceListQuerySchema = paginationQuerySchema.extend({
  courseId: codeField('Course ID').optional(),
  studentId: codeField('Student ID').optional(),
  sessionDate: isoDateField('Session date').optional(),
});

const attendanceBaseShape = {
  courseId: codeField('Course ID'),
  studentId: codeField('Student ID'),
  sessionDate: isoDateField('Session date'),
  sessionType: sessionTypeEnum,
  status: attendanceStatusEnum,
  remarks: z.string().trim().max(250).optional(),
};

export const createAttendanceBodySchema = z.object(attendanceBaseShape).strict();

export const updateAttendanceBodySchema = z
  .object(attendanceBaseShape)
  .partial()
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one attendance field must be provided for update',
  });
