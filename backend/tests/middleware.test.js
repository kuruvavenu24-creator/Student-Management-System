import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

describe('Security, parsing, error, CORS, and rate-limit middleware', () => {
  it('applies hardened Helmet security headers', async () => {
    const app = createApp({ rateLimit: false });
    const res = await request(app).get('/api/v1/health');

    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('DENY');
    expect(res.headers['referrer-policy']).toBe('no-referrer');
    expect(res.headers['content-security-policy']).toContain("default-src 'none'");
    expect(res.headers['x-powered-by']).toBeUndefined();
  });

  it('rejects malformed JSON bodies cleanly without leaking internals', async () => {
    const app = createApp({ rateLimit: false, authRateLimit: false });
    const res = await request(app)
      .post('/api/v1/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"identifier": "broken-json"');

    expect(res.status).toBe(400);
    expect(res.body).toEqual({
      success: false,
      message: 'Malformed JSON request payload',
      errors: [],
      code: 'INVALID_JSON',
    });
    expect(res.body).not.toHaveProperty('stack');
  });

  it('enforces configured request size limits cleanly with 413', async () => {
    const app = createApp({
      bodyLimit: '200b',
      rateLimit: false,
      authRateLimit: false,
    });
    const oversizedPayload = {
      identifier: 'student.user',
      password: 'x'.repeat(500),
    };

    const res = await request(app).post('/api/v1/auth/login').send(oversizedPayload);

    expect(res.status).toBe(413);
    expect(res.body).toEqual({
      success: false,
      message: 'Request payload exceeds the maximum allowed size',
      errors: [],
      code: 'PAYLOAD_TOO_LARGE',
    });
  });

  it('allows allowlisted CORS origins and blocks unauthorized origins with 403', async () => {
    const app = createApp({
      rateLimit: false,
      corsOrigins: ['https://portal.university.edu'],
    });

    const allowedRes = await request(app)
      .get('/api/v1/health')
      .set('Origin', 'https://portal.university.edu');

    expect(allowedRes.status).toBe(200);
    expect(allowedRes.headers['access-control-allow-origin']).toBe('https://portal.university.edu');

    const deniedRes = await request(app)
      .get('/api/v1/health')
      .set('Origin', 'https://untrusted.example.com');

    expect(deniedRes.status).toBe(403);
    expect(deniedRes.body).toEqual({
      success: false,
      message: 'Origin is not allowed by CORS policy',
      errors: [],
      code: 'CORS_ORIGIN_DENIED',
    });
  });

  it('masks unexpected unhandled errors cleanly in production mode without stack traces', async () => {
    const app = createApp({
      rateLimit: false,
      isProduction: true,
      mountExtraRoutes(expressApp) {
        expressApp.get('/_boom', () => {
          throw new Error('Sensitive internal failure detail');
        });
      },
    });

    const res = await request(app).get('/_boom');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({
      success: false,
      message: 'An unexpected internal error occurred',
      errors: [],
      code: 'INTERNAL_SERVER_ERROR',
    });
    expect(JSON.stringify(res.body)).not.toContain('Sensitive internal failure detail');
    expect(res.body).not.toHaveProperty('stack');
  });

  it('enforces API rate limits and returns standard 429 error response', async () => {
    const app = createApp({
      rateLimit: { windowMs: 60_000, max: 2 },
    });

    const first = await request(app).get('/api/v1/health');
    const second = await request(app).get('/api/v1/health');
    const third = await request(app).get('/api/v1/health');

    expect(first.status).toBe(200);
    expect(second.status).toBe(200);
    expect(third.status).toBe(429);
    expect(third.body).toEqual({
      success: false,
      message: 'Too many API requests, please try again later',
      errors: [],
      code: 'RATE_LIMIT_EXCEEDED',
    });
  });
});
