import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import app from '../server';

describe('Attendance API', () => {
  it('should return 401 for unauthorized scan attempt', async () => {
    const res = await request(app)
      .post('/api/student/scan-qr')
      .send({
        qrData: 'some-qr-data',
        courseId: '00000000-0000-0000-0000-000000000000',
        sig: 'signature',
        exp: 'expiry'
      });
    expect(res.status).toBe(401);
  });
});
