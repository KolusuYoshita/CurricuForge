import request from 'supertest';
import mongoose from 'mongoose';
import app from '../server';
import { User } from '../models/User';
import { Curriculum } from '../models/Curriculum';

let token: string;
let curriculumId: string;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGO_URI_TEST || 'mongodb://localhost:27017/curricuforge_test');
  // Create test user and login
  await User.deleteMany({ email: 'currtest@curricuforge.com' });
  await request(app).post('/api/auth/register').send({
    fullName: 'Curr Test',
    email: 'currtest@curricuforge.com',
    password: 'Test@1234',
    confirmPassword: 'Test@1234',
  });
  const loginRes = await request(app).post('/api/auth/login').send({
    email: 'currtest@curricuforge.com',
    password: 'Test@1234',
  });
  token = loginRes.body.token;
});

afterAll(async () => {
  await User.deleteMany({ email: 'currtest@curricuforge.com' });
  await Curriculum.deleteMany({ courseName: /^Test Course/ });
  await mongoose.disconnect();
});

describe('Curriculum API', () => {
  it('GET /api/curriculum - should return empty list initially', async () => {
    const res = await request(app)
      .get('/api/curriculum')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.curricula)).toBe(true);
  });

  it('GET /api/curriculum - should require authentication', async () => {
    const res = await request(app).get('/api/curriculum');
    expect(res.status).toBe(401);
  });

  it('GET /api/curriculum/:id - should return 404 for non-existent', async () => {
    const fakeId = new mongoose.Types.ObjectId();
    const res = await request(app)
      .get(`/api/curriculum/${fakeId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});
