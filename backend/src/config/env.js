import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { z } from 'zod';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ENV_FILE_PATH = path.resolve(__dirname, '../../.env');

dotenv.config({ path: ENV_FILE_PATH });

const PLACEHOLDER_SECRETS = new Set([
  'replace-with-32-plus-char-random-secret-before-production',
  'changeme',
  'secret',
]);

const booleanStringSchema = z
  .enum(['true', 'false'])
  .transform((value) => value === 'true');

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65535).default(5000),
    HOST: z.string().trim().min(1).default('127.0.0.1'),
    API_PREFIX: z
      .string()
      .trim()
      .regex(/^\/[a-zA-Z0-9/_-]*$/, 'API_PREFIX must start with /')
      .default('/api/v1'),
    SERVICE_NAME: z.string().trim().min(1).default('Student Management System API'),
    CORS_ALLOWED_ORIGINS: z
      .string()
      .default('http://127.0.0.1:5500,http://localhost:5500,http://localhost:3000'),
    BODY_LIMIT: z
      .string()
      .trim()
      .regex(/^\d+(b|kb|mb)$/i, 'BODY_LIMIT must look like 100kb or 1mb')
      .default('100kb'),
    LOG_LEVEL: z
      .enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent'])
      .optional(),
    RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(900000),
    RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().min(1).default(100),
    AUTH_RATE_LIMIT_WINDOW_MS: z.coerce.number().int().min(1000).default(900000),
    AUTH_RATE_LIMIT_MAX_REQUESTS: z.coerce.number().int().min(1).default(10),
    TRUST_PROXY: z.coerce.number().int().min(0).default(0),
    COOKIE_NAME: z.string().trim().min(1).default('sms_session'),
    COOKIE_SECURE: booleanStringSchema.default('false'),
    COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).default('lax'),
    SESSION_SECRET: z
      .string()
      .trim()
      .min(16)
      .default('dev-only-non-production-session-placeholder-key'),
    TOKEN_ISSUER: z.string().trim().min(1).default('student-management-system'),
    TOKEN_AUDIENCE: z.string().trim().min(1).default('sms-clients'),
    DATABASE_ENABLED: booleanStringSchema.default('false'),
  })
  .superRefine((data, ctx) => {
    if (data.DATABASE_ENABLED) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['DATABASE_ENABLED'],
        message: 'DATABASE_ENABLED must remain false until the MySQL integration phase.',
      });
    }

    const origins = data.CORS_ALLOWED_ORIGINS.split(',')
      .map((origin) => origin.trim())
      .filter(Boolean);

    if (data.NODE_ENV === 'production') {
      if (origins.includes('*') || origins.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['CORS_ALLOWED_ORIGINS'],
          message: 'Production mode requires explicit non-wildcard CORS_ALLOWED_ORIGINS.',
        });
      }

      if (data.SESSION_SECRET.length < 32 || PLACEHOLDER_SECRETS.has(data.SESSION_SECRET)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['SESSION_SECRET'],
          message: 'Production mode requires a strong non-placeholder SESSION_SECRET (>= 32 chars).',
        });
      }
    }
  });

/**
 * Parse and validate an environment variable map with Zod.
 * @param {Record<string, string | undefined>} [rawEnv]
 * @returns {Readonly<object>}
 */
export const parseEnv = (rawEnv = process.env) => {
  const result = envSchema.safeParse(rawEnv);

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.') || 'ENV'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  const parsed = result.data;
  const corsOrigins = parsed.CORS_ALLOWED_ORIGINS.split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return Object.freeze({
    ...parsed,
    LOG_LEVEL: parsed.LOG_LEVEL ?? (parsed.NODE_ENV === 'test' ? 'silent' : 'info'),
    corsOrigins: Object.freeze(corsOrigins),
    isProduction: parsed.NODE_ENV === 'production',
    isTest: parsed.NODE_ENV === 'test',
    isDevelopment: parsed.NODE_ENV === 'development',
  });
};

/**
 * Return non-sensitive runtime configuration metadata safe for startup diagnostics.
 * @param {ReturnType<typeof parseEnv>} [config]
 * @returns {object}
 */
export const getSafeEnvSummary = (config = env) => ({
  nodeEnv: config.NODE_ENV,
  host: config.HOST,
  port: config.PORT,
  apiPrefix: config.API_PREFIX,
  serviceName: config.SERVICE_NAME,
  corsOriginCount: config.corsOrigins.length,
  bodyLimit: config.BODY_LIMIT,
  databaseEnabled: config.DATABASE_ENABLED,
});

export const env = parseEnv();
