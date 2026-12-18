import { ERROR_CODES, HTTP_STATUS } from '../constants/http-status.js';
import { AppError } from '../utils/AppError.js';

const formatIssues = (location, issues) =>
  issues.map((issue) => ({
    field: issue.path.join('.') || location,
    location,
    message: issue.message,
    code: issue.code,
  }));

/**
 * Validate incoming request params, query, and/or body against Zod schemas.
 * Attaches sanitized parsed payloads on req.validated while safeguarding getters.
 * @param {object} schemas
 * @param {import('zod').ZodTypeAny} [schemas.params]
 * @param {import('zod').ZodTypeAny} [schemas.query]
 * @param {import('zod').ZodTypeAny} [schemas.body]
 * @returns {import('express').RequestHandler}
 */
export const validateRequest = (schemas = {}) => (req, _res, next) => {
  const aggregatedErrors = [];
  const validated = {};

  for (const location of ['params', 'query', 'body']) {
    const schema = schemas[location];
    if (!schema) {
      continue;
    }

    const result = schema.safeParse(req[location] ?? {});
    if (!result.success) {
      aggregatedErrors.push(...formatIssues(location, result.error.issues));
      continue;
    }

    validated[location] = result.data;
  }

  if (aggregatedErrors.length > 0) {
    next(
      new AppError('Request validation failed', HTTP_STATUS.BAD_REQUEST, {
        code: ERROR_CODES.VALIDATION_ERROR,
        errors: aggregatedErrors,
      })
    );
    return;
  }

  req.validated = {
    ...(req.validated ?? {}),
    ...validated,
  };

  if (validated.body !== undefined) {
    req.body = validated.body;
  }
  if (validated.params !== undefined) {
    req.params = validated.params;
  }
  if (validated.query !== undefined) {
    const descriptor =
      Object.getOwnPropertyDescriptor(req, 'query') ??
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(req), 'query');
    if (!descriptor || descriptor.writable || typeof descriptor.set === 'function') {
      req.query = validated.query;
    }
  }

  next();
};
