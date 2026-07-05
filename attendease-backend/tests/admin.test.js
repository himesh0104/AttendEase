import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import app from '../server';

describe('Admin API', () => {
  it('should return 401 for unauthorized access to admin route', async () => {
    const res = await request(app).get('/api/admin/detained-list');
    expect(res.status).toBe(401);
  });
});
