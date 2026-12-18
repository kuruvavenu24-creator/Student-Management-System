import { z } from 'zod';
import { EMAIL_PATTERN, USERNAME_PATTERN } from './common.validator.js';

const PASSWORD_COMPLEXITY_LETTER = /[A-Za-z]/;
const PASSWORD_COMPLEXITY_MIX = /[0-9!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/;

const identifierSchema = z
  .string({ required_error: 'Email address or username is required' })
  .trim()
  .min(3, 'Identifier must be at least 3 characters')
  .max(254, 'Identifier must not exceed 254 characters')
  .refine(
    (value) => (value.includes('@') ? EMAIL_PATTERN.test(value) : USERNAME_PATTERN.test(value)),
    'Enter a valid email address or username (3-64 allowed characters)'
  );

const rawPasswordSchema = (label = 'Password') =>
  z
    .string({ required_error: `${label} is required` })
    .min(8, `${label} must be at least 8 characters long`)
    .max(128, `${label} must not exceed 128 characters`);

/**
 * Common login payload schema shared by all roles (ADMIN, FACULTY, STUDENT).
 * Strictly rejects unknown keys such as client-supplied role selection.
 */
export const loginBodySchema = z
  .object({
    identifier: identifierSchema,
    password: rawPasswordSchema('Password'),
    rememberMe: z.boolean().optional().default(false),
  })
  .strict();

export const changePasswordBodySchema = z
  .object({
    currentPassword: rawPasswordSchema('Current password'),
    newPassword: rawPasswordSchema('New password')
      .refine(
        (value) => PASSWORD_COMPLEXITY_LETTER.test(value) && PASSWORD_COMPLEXITY_MIX.test(value),
        'New password must combine letters with at least one number or special symbol'
      ),
    confirmPassword: rawPasswordSchema('Password confirmation'),
  })
  .strict()
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: 'New password must differ from current password',
    path: ['newPassword'],
  })
  .refine((data) => data.confirmPassword === data.newPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
