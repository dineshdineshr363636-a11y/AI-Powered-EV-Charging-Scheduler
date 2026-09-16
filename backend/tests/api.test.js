const request = require('supertest');
const app = require('../app');
const User = require('../models/User');
const { verifySignature } = require('../config/razorpay');
const { calculateDistance } = require('../utils/distance');

describe('Backend Core API Tests', () => {
  it('GET /health should return 200 and healthy status', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toEqual(200);
    expect(res.body.status).toEqual('healthy');
  });

  it('POST /api/auth/register should validate missing fields', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({});
    expect(res.statusCode).toEqual(400);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/auth/login should reject invalid credentials when user not found', async () => {
    jest.spyOn(User, 'findOne').mockReturnValue({
      select: jest.fn().mockResolvedValue(null)
    });

    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'nonexistent@evscheduler.com',
        password: 'wrongpassword'
      });
    expect(res.statusCode).toEqual(401);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toContain('Invalid email or password');
  });

  it('Payment signature verification should validate mock and HMAC signatures', () => {
    expect(verifySignature('order_123', 'pay_123', 'mock_sig_123')).toBe(true);
    expect(verifySignature('order_123', 'pay_123', 'invalid_signature')).toBe(false);
  });

  it('Distance utility should accurately calculate km between Bangalore coordinates', () => {
    const dist = calculateDistance(12.9719, 77.6412, 12.9352, 77.6245);
    expect(dist).toBeGreaterThan(3.5);
    expect(dist).toBeLessThan(5.5);
  });
});
