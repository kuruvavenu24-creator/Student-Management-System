import { z } from 'zod';

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const RESOURCE_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/;
export const CODE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{1,31}$/;
export const USERNAME_PATTERN = /^[A-Za-z0-9._-]{3,64}$/;
export const PHONE_PATTERN = /^\+?[0-9\s()-]{7,20}$/;
export const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Reusable string field schema enforcing trim and length boundaries.
 * @param {string} label
 * @param {number} [min]
 * @param {number} [max]
 * @returns {import('zod').ZodString}
 */
export const requiredText = (label, min = 2, max = 120) =>
  z
    .string({ required_error: `${label} is required` })
    .trim()
    .min(min, `${label} must be at least ${min} characters`)
    .max(max, `${label} must not exceed ${max} characters`);

/**
 * Reusable institutional code schema (letters, digits, hyphens, underscores).
 * @param {string} label
 * @returns {import('zod').ZodString}
 */
export const codeField = (label) =>
  z
    .string({ required_error: `${label} is required` })
    .trim()
    .regex(CODE_PATTERN, `${label} must be 2-32 alphanumeric, hyphen, or underscore characters`);

export const emailField = z
  .string({ required_error: 'Email address is required' })
  .trim()
  .toLowerCase()
  .email('Enter a valid email address')
  .max(254, 'Email address must not exceed 254 characters');

export const phoneField = z
  .string({ required_error: 'Phone number is required' })
  .trim()
  .regex(PHONE_PATTERN, 'Enter a valid phone number')
  .refine((value) => {
    const digits = value.replace(/\D/g, '');
    return digits.length >= 7 && digits.length <= 15;
  }, 'Phone number must contain between 7 and 15 digits');

/**
 * Reusable YYYY-MM-DD calendar date validation.
 * @param {string} label
 * @returns {import('zod').ZodEffects<import('zod').ZodString, string, string>}
 */
export const isoDateField = (label) =>
  z
    .string({ required_error: `${label} is required` })
    .trim()
    .regex(ISO_DATE_PATTERN, `${label} must use YYYY-MM-DD format`)
    .refine((value) => {
      const parsed = new Date(`${value}T00:00:00Z`);
      return !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(value);
    }, `${label} must be a valid calendar date`);

export const idParamSchema = z.object({
  id: z
    .string({ required_error: 'Resource identifier is required' })
    .trim()
    .regex(RESOURCE_ID_PATTERN, 'Invalid resource identifier format'),
});

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(100).optional(),
  sortBy: z.string().trim().regex(/^[A-Za-z0-9_]+$/).max(40).optional(),
  sortOrder: z.enum(['asc', 'desc']).default('asc'),
});

export const activeInactiveStatusEnum = z.enum(['active', 'inactive']);
