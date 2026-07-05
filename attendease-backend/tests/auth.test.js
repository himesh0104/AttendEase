import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import app from '../server';

describe('Auth API', () => {
  it('should return 401 for unauthorized access to protected route', async () => {
    const res = await request(app).get('/api/student/profile');
    expect(res.status).toBe(401);
  });
  
  it('should validate login input', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'invalid-email', password: '' });
    expect(res.status).toBe(422);
  });
});
