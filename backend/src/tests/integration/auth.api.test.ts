import request from 'supertest';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import app from '../../app';
import { env } from '../../config/env';
import { UserModel } from '../../models/user.model';
import { clearTestDb, connectTestDb, disconnectTestDb } from '../setup/testDb';

describe('Auth & Authorization API (Integration)', () => {
  beforeAll(async () => {
    await connectTestDb();
  });

  afterEach(async () => {
    await clearTestDb();
  });

  afterAll(async () => {
    await disconnectTestDb();
  });

  describe('POST /api/auth/register', () => {
    it('creates a user account with role USER and ignores role escalation attempts', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'Priya Nair',
        email: 'priya@example.com',
        password: 'Password123!',
        role: 'ADMIN',
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.role).toBe('USER');
      expect(res.body.data.user.passwordHash).toBeUndefined();
      expect(res.body.data.token).toBeDefined();
    });

    it('returns 400 on invalid registration payload', async () => {
      const res = await request(app).post('/api/auth/register').send({
        name: 'A',
        email: 'not-an-email',
        password: '123',
      });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe('POST /api/auth/login & GET /api/auth/me', () => {
    it('logs in an existing user and accesses /api/auth/me with JWT', async () => {
      await request(app).post('/api/auth/register').send({
        name: 'Rohan Sharma',
        email: 'rohan@example.com',
        password: 'Password123!',
      });

      const loginRes = await request(app).post('/api/auth/login').send({
        email: 'rohan@example.com',
        password: 'Password123!',
      });

      expect(loginRes.status).toBe(200);
      const token = loginRes.body.data.token as string;
      expect(token).toBeTruthy();

      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(meRes.status).toBe(200);
      expect(meRes.body.data.user.email).toBe('rohan@example.com');
      expect(meRes.body.data.user.role).toBe('USER');
    });

    it('returns 401 when accessing /api/auth/me without or with invalid token', async () => {
      const noToken = await request(app).get('/api/auth/me');
      expect(noToken.status).toBe(401);

      const badToken = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid.jwt.token');
      expect(badToken.status).toBe(401);

      const expiredToken = jwt.sign(
        { sub: '507f1f77bcf86cd799439011', email: 'exp@example.com', role: 'USER' },
        env.JWT_SECRET,
        { expiresIn: -10 },
      );
      const expiredRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${expiredToken}`);
      expect(expiredRes.status).toBe(401);

      const wrongLogin = await request(app).post('/api/auth/login').send({
        email: 'rohan@example.com',
        password: 'WrongPassword!',
      });
      expect(wrongLogin.status).toBe(401);
    });

    it('returns 401 when JWT belongs to a deleted user', async () => {
      const reg = await request(app).post('/api/auth/register').send({
        name: 'Temp User',
        email: 'temp@example.com',
        password: 'Password123!',
      });
      const token = reg.body.data.token as string;
      await UserModel.deleteOne({ email: 'temp@example.com' });

      const meRes = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);
      expect(meRes.status).toBe(401);
    });
  });

  describe('Role-based authorization on admin routes', () => {
    it('returns 403 for normal USER accessing admin endpoint and 200 for ADMIN', async () => {
      const userRes = await request(app).post('/api/auth/register').send({
        name: 'Normal User',
        email: 'normal@example.com',
        password: 'Password123!',
      });

      const userToken = userRes.body.data.token as string;
      const forbiddenRes = await request(app)
        .get('/api/admin/stats')
        .set('Authorization', `Bearer ${userToken}`);

      expect(forbiddenRes.status).toBe(403);

      const passwordHash = await bcrypt.hash('AdminPass123!', 10);
      await UserModel.create({
        name: 'Platform Admin',
        email: 'admin@example.com',
        passwordHash,
        role: 'ADMIN',
      });

      const adminLoginRes = await request(app).post('/api/auth/login').send({
        email: 'admin@example.com',
        password: 'AdminPass123!',
      });

      const adminToken = adminLoginRes.body.data.token as string;
      const allowedRes = await request(app)
        .get('/api/admin/stats')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(allowedRes.status).toBe(200);
      expect(allowedRes.body.success).toBe(true);
    });
  });
});
