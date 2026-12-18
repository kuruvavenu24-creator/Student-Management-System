import { ERROR_CODES, HTTP_STATUS } from '../constants/http-status.js';

/**
 * Send a consistent JSON success envelope.
 * @param {import('express').Response} res
 * @param {object} [options]
 * @returns {import('express').Response}
 */
export const sendSuccess = (
  res,
  {
    statusCode = HTTP_STATUS.OK,
    message = 'Request completed',
    data = null,
    meta = null,
  } = {}
) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    meta,
  });
};

/**
 * Send a consistent JSON error envelope without leaking sensitive internals.
 * @param {import('express').Response} res
 * @param {object} [options]
 * @returns {import('express').Response}
 */
export const sendError = (
  res,
  {
    statusCode = HTTP_STATUS.INTERNAL_SERVER_ERROR,
    message = 'Request could not be completed',
    errors = [],
    code,
  } = {}
) => {
  const payload = {
    success: false,
    message,
    errors: Array.isArray(errors) ? errors : [],
  };

  if (code) {
    payload.code = code;
  }

  return res.status(statusCode).json(payload);
};

/**
 * Respond consistently with 501 Not Implemented for endpoints awaiting MySQL integration.
 * @param {import('express').Response} res
 * @param {string} [message]
 * @returns {import('express').Response}
 */
export const sendDatabasePending = (
  res,
  message = 'This endpoint is awaiting database integration'
) => {
  return sendError(res, {
    statusCode: HTTP_STATUS.NOT_IMPLEMENTED,
    message,
    errors: [],
    code: ERROR_CODES.DATABASE_INTEGRATION_PENDING,
  });
};
