import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { hashPassword, needsRehash, verifyPassword } from '../src/utils/password.js';

describe('Authentication foundation & password security utility', () => {
  it('hashes and verifies passwords with Argon2id without storing plaintext', async () => {
    const plain = 'University#2026!';
    const digestA = await hashPassword(plain);
    const digestB = await hashPassword(plain);

    expect(digestA).toMatch(/^\$argon2id\$/);
    expect(digestA).not.toBe(digestB);
    expect(await verifyPassword(digestA, plain)).toBe(true);
    expect(await verifyPassword(digestA, 'WrongPassword#1')).toBe(false);
    expect(await verifyPassword('malformed-hash', plain)).toBe(false);
    expect(needsRehash(digestA)).toBe(false);
    expect(needsRehash('$2b$10$legacy')).toBe(true);
  });

  it('rejects client role selection fields on the common login endpoint', async () => {
    const app = createApp({ rateLimit: false, authRateLimit: false });
    const res = await request(app).post('/api/v1/auth/login').send({
      identifier: 'member@university.edu',
      password: 'Password123!',
      role: 'ADMIN',
    });

    expect(res.status).toBe(400);
    expect(res.body.code).toBe('VALIDATION_ERROR');
  });

  it('returns honest 501 pending response on valid common login without fake tokens', async () => {
    const app = createApp({ rateLimit: false, authRateLimit: false });
    const res = await request(app).post('/api/v1/auth/login').send({
      identifier: 'member@university.edu',
      password: 'Password123!',
    });

    expect(res.status).toBe(501);
    expect(res.body).toEqual({
      success: false,
      message: 'This endpoint is awaiting database integration',
      errors: [],
      code: 'DATABASE_INTEGRATION_PENDING',
    });
    expect(res.headers['set-cookie']).toBeUndefined();
    expect(res.body.data).toBeUndefined();
  });

  it('enforces login-specific rate limiting on repeated attempts', async () => {
    const app = createApp({
      rateLimit: false,
      authRateLimit: { windowMs: 60_000, max: 2 },
    });

    const payload = { identifier: 'member@university.edu', password: 'Password123!' };
    const r1 = await request(app).post('/api/v1/auth/login').send(payload);
    const r2 = await request(app).post('/api/v1/auth/login').send(payload);
    const r3 = await request(app).post('/api/v1/auth/login').send(payload);

    expect(r1.status).toBe(501);
    expect(r2.status).toBe(501);
    expect(r3.status).toBe(429);
    expect(r3.body.code).toBe('RATE_LIMIT_EXCEEDED');
  });

  it('fails closed (401) on protected auth and resource endpoints even with forged headers', async () => {
    const app = createApp({ rateLimit: false, authRateLimit: false });

    const meNoCreds = await request(app).get('/api/v1/auth/me');
    const meSpoofed = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', 'Bearer forged-token')
      .set('x-user-role', 'ADMIN');
    const studentsNoAuth = await request(app)
      .get('/api/v1/students')
      .set('x-user-role', 'ADMIN');
    const logoutNoAuth = await request(app).post('/api/v1/auth/logout');

    expect(meNoCreds.status).toBe(401);
    expect(meSpoofed.status).toBe(401);
    expect(studentsNoAuth.status).toBe(401);
    expect(logoutNoAuth.status).toBe(401);
  });

  it('extracts cookie or Bearer credentials safely for sessionResolver integration', async () => {
    const resolvedTokens = [];
    const app = createApp({
      rateLimit: false,
      authRateLimit: false,
      sessionResolver: (token) => {
        resolvedTokens.push(token);
        return null;
      },
    });

    const cookieRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Cookie', 'sms_session=cookie-session-value');

    expect(cookieRes.status).toBe(401);
    expect(resolvedTokens).toEqual(['cookie-session-value']);
  });
});
