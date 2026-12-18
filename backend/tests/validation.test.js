import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const createAdminTestApp = () =>
  createApp({
    rateLimit: false,
    authRateLimit: false,
    sessionResolver: () => ({ id: 'ADM-TEST-1', role: 'ADMIN' }),
  });

describe('Zod validation middleware and module request schemas', () => {
  it('rejects malformed :id route parameters cleanly with 400 VALIDATION_ERROR', async () => {
    const app = createAdminTestApp();
    const res = await request(app)
      .get('/api/v1/students/invalid$id!')
      .set('Authorization', 'Bearer test-context');

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.code).toBe('VALIDATION_ERROR');
    expect(res.body.errors[0]).toMatchObject({
      field: 'id',
      location: 'params',
    });
  });

  it('validates student creation body constraints and date relationships before DB boundary', async () => {
    const app = createAdminTestApp();
    const invalidRes = await request(app)
      .post('/api/v1/students')
      .set('Authorization', 'Bearer test-context')
      .send({
        studentId: 'STU-101',
        registrationNumber: 'REG-2026-101',
        fullName: 'Student Applicant',
        dateOfBirth: '2005-05-10',
        gender: 'female',
        email: 'not-an-email',
        phone: '123',
        address: '100 Academic Avenue',
        departmentId: 'DEPT-CS',
        courseId: 'CRS-101',
        admissionDate: '2004-01-01',
        academicYear: '2026-2027',
        status: 'active',
      });

    expect(invalidRes.status).toBe(400);
    expect(invalidRes.body.code).toBe('VALIDATION_ERROR');
    const fields = invalidRes.body.errors.map((e) => e.field);
    expect(fields).toEqual(expect.arrayContaining(['email', 'phone', 'admissionDate']));

    const validRes = await request(app)
      .post('/api/v1/students')
      .set('Authorization', 'Bearer test-context')
      .send({
        studentId: 'STU-101',
        registrationNumber: 'REG-2026-101',
        fullName: 'Student Applicant',
        dateOfBirth: '2005-05-10',
        gender: 'female',
        email: 'applicant@university.edu',
        phone: '+1 555 234 5678',
        address: '100 Academic Avenue',
        departmentId: 'DEPT-CS',
        courseId: 'CRS-101',
        admissionDate: '2026-08-15',
        academicYear: '2026-2027',
        status: 'active',
      });

    expect(validRes.status).toBe(501);
    expect(validRes.body).toEqual({
      success: false,
      message: 'This endpoint is awaiting database integration',
      errors: [],
      code: 'DATABASE_INTEGRATION_PENDING',
    });
  });

  it('validates course duration/credits bounds and query pagination cleanly', async () => {
    const app = createAdminTestApp();

    const invalidCourse = await request(app)
      .post('/api/v1/courses')
      .set('Authorization', 'Bearer test-context')
      .send({
        code: 'CS101',
        name: 'Computer Architecture',
        departmentId: 'DEPT-CS',
        level: 'undergraduate',
        durationYears: 12,
        credits: 5,
      });

    expect(invalidCourse.status).toBe(400);
    expect(invalidCourse.body.errors.map((e) => e.field)).toEqual(
      expect.arrayContaining(['durationYears', 'credits'])
    );

    const invalidQuery = await request(app)
      .get('/api/v1/courses?page=0&sortOrder=sideways')
      .set('Authorization', 'Bearer test-context');

    expect(invalidQuery.status).toBe(400);
    expect(invalidQuery.body.errors.map((e) => e.location)).toContain('query');
  });

  it('validates attendance and academic record payloads cleanly before returning 501', async () => {
    const app = createAdminTestApp();

    const badRecord = await request(app)
      .post('/api/v1/academic-records')
      .set('Authorization', 'Bearer test-context')
      .send({
        studentId: 'STU-101',
        courseId: 'CS101',
        academicYear: '2026-2027',
        semester: 'Fall',
        marks: 150,
        grade: 'A',
        resultStatus: 'pass',
      });

    expect(badRecord.status).toBe(400);
    expect(badRecord.body.errors[0].field).toBe('marks');

    const validAttendance = await request(app)
      .post('/api/v1/attendance')
      .set('Authorization', 'Bearer test-context')
      .send({
        courseId: 'CS101',
        studentId: 'STU-101',
        sessionDate: '2026-09-01',
        sessionType: 'lecture',
        status: 'present',
      });

    expect(validAttendance.status).toBe(501);
    expect(validAttendance.body.code).toBe('DATABASE_INTEGRATION_PENDING');
  });

  it('validates department, faculty, enrollment, and change-password schemas consistently', async () => {
    const app = createAdminTestApp();

    const invalidDept = await request(app)
      .post('/api/v1/departments')
      .set('Authorization', 'Bearer test-context')
      .send({ code: 'X', name: 'A', headName: 'B', officeEmail: 'bad' });
    expect(invalidDept.status).toBe(400);

    const invalidFaculty = await request(app)
      .post('/api/v1/faculty')
      .set('Authorization', 'Bearer test-context')
      .send({ facultyId: 'F-1', fullName: 'Professor', email: 'prof@university.edu' });
    expect(invalidFaculty.status).toBe(400);

    const validEnrollment = await request(app)
      .post('/api/v1/enrollments')
      .set('Authorization', 'Bearer test-context')
      .send({
        studentId: 'STU-101',
        courseId: 'CS101',
        academicYear: '2026-2027',
        semester: 'Fall 2026',
        enrollmentDate: '2026-08-20',
      });
    expect(validEnrollment.status).toBe(501);

    const mismatchedPassword = await request(app)
      .post('/api/v1/auth/change-password')
      .set('Authorization', 'Bearer test-context')
      .send({
        currentPassword: 'OldPassword#1',
        newPassword: 'NewPassword#2',
        confirmPassword: 'DifferentPassword#3',
      });
    expect(mismatchedPassword.status).toBe(400);
    expect(mismatchedPassword.body.errors[0].field).toBe('confirmPassword');
  });
});
