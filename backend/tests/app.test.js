import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { getSafeEnvSummary, parseEnv } from '../src/config/env.js';

describe('Application foundation & environment configuration', () => {
  it('initializes root metadata cleanly and disables x-powered-by', async () => {
    const app = createApp({ rateLimit: false });
    const res = await request(app).get('/');

    expect(res.status).toBe(200);
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-request-id']).toBeTruthy();
    expect(res.body).toEqual({
      success: true,
      message: expect.stringContaining('Student Management System API'),
      data: {
        service: 'Student Management System API',
        status: 'running',
        apiPrefix: '/api/v1',
        databaseEnabled: false,
      },
      meta: null,
    });
  });

  it('serves API v1 discovery index without claiming database connectivity', async () => {
    const app = createApp({ rateLimit: false });
    const res = await request(app).get('/api/v1');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      success: true,
      message: 'Student Management System API v1',
      data: {
        service: 'Student Management System API',
        version: 'v1',
        databaseIntegrated: false,
      },
      meta: null,
    });
  });

  it('returns standardized 404 error payloads for unknown routes', async () => {
    const app = createApp({ rateLimit: false });
    const res = await request(app).get('/api/v1/nonexistent-endpoint');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({
      success: false,
      message: 'Route GET /api/v1/nonexistent-endpoint was not found',
      errors: [],
      code: 'NOT_FOUND',
    });
  });

  it('validates environment constraints strictly', () => {
    const devEnv = parseEnv({ NODE_ENV: 'development', PORT: '5050' });
    expect(devEnv.PORT).toBe(5050);
    expect(getSafeEnvSummary(devEnv)).not.toHaveProperty('SESSION_SECRET');

    expect(() =>
      parseEnv({ DATABASE_ENABLED: 'true' })
    ).toThrow(/DATABASE_ENABLED must remain false/);

    expect(() =>
      parseEnv({
        NODE_ENV: 'production',
        CORS_ALLOWED_ORIGINS: '*',
        SESSION_SECRET: 'a-very-long-random-production-secret-key-over-32-chars',
      })
    ).toThrow(/CORS_ALLOWED_ORIGINS/);

    expect(() =>
      parseEnv({
        NODE_ENV: 'production',
        CORS_ALLOWED_ORIGINS: 'https://sms.example.edu',
        SESSION_SECRET: 'replace-with-32-plus-char-random-secret-before-production',
      })
    ).toThrow(/SESSION_SECRET/);
  });
});
