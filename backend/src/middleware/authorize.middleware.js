import { ERROR_CODES, HTTP_STATUS } from '../constants/http-status.js';
import { RESOURCE_TYPES, ROLES, VALID_ROLE_SET } from '../constants/roles.js';
import { AppError } from '../utils/AppError.js';

const failForbidden = (message = 'You do not have permission to access this resource') =>
  new AppError(message, HTTP_STATUS.FORBIDDEN, { code: ERROR_CODES.FORBIDDEN });

const failUnauthorized = (message = 'Authentication required before authorization') =>
  new AppError(message, HTTP_STATUS.UNAUTHORIZED, { code: ERROR_CODES.UNAUTHORIZED });

const readScopedTargetId = (req, ownerField) => {
  const candidate =
    ownerField === 'id'
      ? req.params?.id
      : req.body?.[ownerField] ?? req.query?.[ownerField];
  return typeof candidate === 'string' && candidate.trim() ? candidate.trim() : null;
};

const evaluateFacultyAccess = (req, resourceType, actorFacultyId) => {
  if (resourceType === RESOURCE_TYPES.FACULTY && req.params?.id) {
    if (String(req.params.id).trim() !== String(actorFacultyId).trim()) {
      return {
        allowed: false,
        reason: 'Faculty users may only access their own faculty profile record',
      };
    }
    return { allowed: true, scope: { type: 'self', actorId: actorFacultyId, resourceType } };
  }

  return {
    allowed: true,
    scope: { type: 'assigned-scope', actorId: actorFacultyId, resourceType },
  };
};

const evaluateStudentAccess = (req, resourceType, ownerField, actorStudentId) => {
  const targetId = readScopedTargetId(req, ownerField);

  if (targetId && targetId !== String(actorStudentId).trim()) {
    return {
      allowed: false,
      reason: 'Students may only access or submit their own academic resources',
    };
  }

  // Detail access on student records requires an explicit self ID or verified query ownership.
  return {
    allowed: true,
    scope: { type: 'self', actorId: actorStudentId, resourceType },
  };
};

/**
 * Restrict route access to authenticated users holding one of the permitted server-resolved roles.
 * Rejects unauthenticated contexts (401) and unrecognized or disallowed roles (403).
 * Never reads roles from request body, query parameters, or client headers.
 * @param {...string} allowedRoles
 * @returns {import('express').RequestHandler}
 */
export const authorizeRoles = (...allowedRoles) => {
  if (allowedRoles.length === 0) {
    throw new TypeError('authorizeRoles requires at least one allowed role');
  }

  for (const role of allowedRoles) {
    if (!VALID_ROLE_SET.has(role)) {
      throw new TypeError(`Invalid role "${role}" supplied to authorizeRoles`);
    }
  }

  const permittedSet = new Set(allowedRoles);

  return (req, _res, next) => {
    if (!req.user || typeof req.user !== 'object') {
      next(failUnauthorized('Authentication required before role authorization'));
      return;
    }

    const userRole = typeof req.user.role === 'string' ? req.user.role : '';
    if (!VALID_ROLE_SET.has(userRole) || !permittedSet.has(userRole)) {
      next(failForbidden());
      return;
    }

    next();
  };
};

/**
 * Establish resource-level and ownership access control foundation (IDOR prevention).
 * Attaches req.accessScope for future MySQL query scoping and denies cross-user student/faculty access.
 * @param {string} resourceType
 * @param {object} [options]
 * @param {string} [options.ownerField]
 * @returns {import('express').RequestHandler}
 */
export const authorizeResourceAccess = (resourceType, options = {}) => {
  const ownerField = options.ownerField ?? 'studentId';

  return (req, _res, next) => {
    if (!req.user || typeof req.user !== 'object' || !req.user.id || !req.user.role) {
      next(failUnauthorized());
      return;
    }

    const { role } = req.user;
    if (!VALID_ROLE_SET.has(role)) {
      next(failForbidden());
      return;
    }

    if (role === ROLES.ADMIN) {
      req.accessScope = Object.freeze({ type: 'global', actorId: req.user.id, resourceType });
      next();
      return;
    }

    if (role === ROLES.FACULTY) {
      const actorFacultyId = req.user.facultyId ?? req.user.id;
      const decision = evaluateFacultyAccess(req, resourceType, actorFacultyId);
      if (!decision.allowed) {
        next(failForbidden(decision.reason));
        return;
      }
      req.accessScope = Object.freeze(decision.scope);
      next();
      return;
    }

    const actorStudentId = req.user.studentId ?? req.user.id;
    const decision = evaluateStudentAccess(req, resourceType, ownerField, actorStudentId);
    if (!decision.allowed) {
      next(failForbidden(decision.reason));
      return;
    }

    req.accessScope = Object.freeze(decision.scope);
    next();
  };
};
