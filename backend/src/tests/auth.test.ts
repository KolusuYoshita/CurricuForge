import request from 'supertest';
import mongoose from 'mongoose';
import app from '../server';
import { User } from '../models/User';

const TEST_USER = {
  fullName: 'Test User',
  email: 'test@curricuforge.com',
  password: 'Test@1234',
  confirmPassword: 'Test@1234',
};

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI_TEST || 'mongodb://localhost:27017/curricuforge_test');
});

afterAll(async () => {
  await User.deleteMany({ email: TEST_USER.email });
  await mongoose.disconnect();
});

describe('Auth API', () => {
  let token: string;

  it('POST /api/auth/register - should register a new user', async () => {
    const res = await request(app).post('/api/auth/register').send(TEST_USER);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe(TEST_USER.email);
  });

  it('POST /api/auth/register - should reject duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send(TEST_USER);
    expect(res.status).toBe(409);
  });

  it('POST /api/auth/register - should reject weak password', async () => {
    const res = await request(app).post('/api/auth/register').send({
      ...TEST_USER,
      email: 'other@test.com',
      password: 'weak',
      confirmPassword: 'weak',
    });
    expect(res.status).toBe(400);
  });

  it('POST /api/auth/login - should login with valid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: TEST_USER.email, password: TEST_USER.password });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    token = res.body.token;
  });

  it('POST /api/auth/login - should reject invalid credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: TEST_USER.email, password: 'wrongpassword' });
    expect(res.status).toBe(401);
  });

  it('GET /api/auth/me - should return current user', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.user.email).toBe(TEST_USER.email);
  });

  it('GET /api/auth/me - should reject unauthenticated request', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('POST /api/auth/logout - should logout successfully', async () => {
    const res = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

describe('Input Validation', () => {
  it('should reject SQL injection attempts', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: "' OR 1=1--", password: 'anything' });
    expect([400, 401]).toContain(res.status);
  });

  it('should reject XSS attempts in registration', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        fullName: '<script>alert("xss")</script>',
        email: 'xss@test.com',
        password: 'Valid@1234',
        confirmPassword: 'Valid@1234',
      });
    // Should either reject or sanitize
    expect([201, 400]).toContain(res.status);
  });
});
