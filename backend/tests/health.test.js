import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

describe('Health endpoint', () => {
  it('returns structured healthy status without claiming database connectivity', async () => {
    const app = createApp({ rateLimit: false });
    const res = await request(app).get('/api/v1/health');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('Backend is running');
    expect(res.body.meta).toBeNull();
    expect(res.body.data).toMatchObject({
      service: 'Student Management System API',
      status: 'healthy',
    });
    expect(typeof res.body.data.uptimeSeconds).toBe('number');
    expect(typeof res.body.data.timestamp).toBe('string');
    expect(res.body.data).not.toHaveProperty('database');
    expect(res.body.data).not.toHaveProperty('mysql');
  });
});
