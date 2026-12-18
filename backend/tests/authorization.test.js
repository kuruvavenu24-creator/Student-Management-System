import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { RESOURCE_TYPES, ROLES } from '../src/constants/roles.js';
import { authorizeResourceAccess, authorizeRoles } from '../src/middleware/authorize.middleware.js';

const appWithUser = (user) =>
  createApp({
    rateLimit: false,
    authRateLimit: false,
    sessionResolver: () => user,
  });

describe('Role-based and resource-level authorization foundation', () => {
  it('enforces role boundaries across ADMIN, FACULTY, and STUDENT portals', async () => {
    const adminApp = appWithUser({ id: 'ADM-1', role: ROLES.ADMIN });
    const facultyApp = appWithUser({ id: 'FAC-1', facultyId: 'FAC-1', role: ROLES.FACULTY });
    const studentApp = appWithUser({ id: 'STU-1', studentId: 'STU-1', role: ROLES.STUDENT });

    expect(
      (await request(adminApp).get('/api/v1/reports/dashboard').set('Authorization', 'Bearer ok'))
        .status
    ).toBe(501);

    expect(
      (await request(facultyApp).get('/api/v1/reports/dashboard').set('Authorization', 'Bearer ok'))
        .status
    ).toBe(403);

    expect(
      (await request(studentApp).get('/api/v1/students').set('Authorization', 'Bearer ok')).status
    ).toBe(403);

    expect(
      (
        await request(studentApp)
          .post('/api/v1/attendance')
          .set('Authorization', 'Bearer ok')
          .send({})
      ).status
    ).toBe(403);

    expect(
      (
        await request(facultyApp)
          .post('/api/v1/students')
          .set('Authorization', 'Bearer ok')
          .send({})
      ).status
    ).toBe(403);
  });

  it('rejects unrecognized or forged roles securely and validates middleware setup', async () => {
    expect(() => authorizeRoles()).toThrow(TypeError);
    expect(() => authorizeRoles('SUPERADMIN')).toThrow(TypeError);

    const invalidRoleApp = appWithUser({ id: 'USR-9', role: 'SUPERADMIN' });
    const res = await request(invalidRoleApp)
      .get('/api/v1/courses')
      .set('Authorization', 'Bearer ok');

    expect(res.status).toBe(403);
    expect(res.body.code).toBe('FORBIDDEN');

    // Direct middleware call without req.user fails closed with 401
    let capturedError = null;
    authorizeRoles(ROLES.ADMIN)({}, {}, (err) => {
      capturedError = err;
    });
    expect(capturedError?.statusCode).toBe(401);

    let scopeError = null;
    authorizeResourceAccess(RESOURCE_TYPES.STUDENT)({}, {}, (err) => {
      scopeError = err;
    });
    expect(scopeError?.statusCode).toBe(401);
  });

  it('prevents cross-user access (IDOR) for STUDENT and FACULTY actors while permitting self access', async () => {
    const studentApp = appWithUser({ id: 'STU-10', studentId: 'STU-10', role: ROLES.STUDENT });
    const facultyApp = appWithUser({ id: 'FAC-20', facultyId: 'FAC-20', role: ROLES.FACULTY });

    const ownStudentRes = await request(studentApp)
      .get('/api/v1/students/STU-10')
      .set('Authorization', 'Bearer ok');
    const otherStudentRes = await request(studentApp)
      .get('/api/v1/students/STU-99')
      .set('Authorization', 'Bearer ok');
    const otherEnrollmentCreate = await request(studentApp)
      .post('/api/v1/enrollments')
      .set('Authorization', 'Bearer ok')
      .send({
        studentId: 'STU-99',
        courseId: 'CS101',
        academicYear: '2026-2027',
        semester: 'Fall',
        enrollmentDate: '2026-08-20',
      });

    const ownFacultyRes = await request(facultyApp)
      .get('/api/v1/faculty/FAC-20')
      .set('Authorization', 'Bearer ok');
    const otherFacultyRes = await request(facultyApp)
      .get('/api/v1/faculty/FAC-99')
      .set('Authorization', 'Bearer ok');

    expect(ownStudentRes.status).toBe(501);
    expect(otherStudentRes.status).toBe(403);
    expect(otherEnrollmentCreate.status).toBe(403);
    expect(ownFacultyRes.status).toBe(501);
    expect(otherFacultyRes.status).toBe(403);
  });

  it('returns consistent 501 pending response across all database-dependent modules for ADMIN', async () => {
    const adminApp = appWithUser({ id: 'ADM-1', role: ROLES.ADMIN });
    const pendingGetPaths = [
      '/api/v1/auth/me',
      '/api/v1/students',
      '/api/v1/faculty',
      '/api/v1/departments',
      '/api/v1/courses',
      '/api/v1/enrollments',
      '/api/v1/attendance',
      '/api/v1/academic-records',
      '/api/v1/notifications',
      '/api/v1/reports/dashboard',
      '/api/v1/reports/students',
      '/api/v1/reports/attendance',
      '/api/v1/reports/academic-performance',
    ];

    for (const endpoint of pendingGetPaths) {
      const res = await request(adminApp).get(endpoint).set('Authorization', 'Bearer ok');
      expect(res.status).toBe(501);
      expect(res.body).toEqual({
        success: false,
        message: 'This endpoint is awaiting database integration',
        errors: [],
        code: 'DATABASE_INTEGRATION_PENDING',
      });
    }
  });
});
