/**
 * Integration Tests for Authentication API
 */

const { expect, chai } = require('../setup');
const dbHelper = require('../helpers/dbHelper');
const { validUser, adminUser } = require('../helpers/testData');
const app = require('../../server');
const User = require('../../models/User');

describe('Authentication API - Integration Tests', () => {
  let request;

  before(async () => {
    await dbHelper.connect();
    request = chai.request(app).keepOpen();
  });

  afterEach(async () => {
    await dbHelper.clearDatabase();
  });

  after(async () => {
    request.close();
    await dbHelper.closeDatabase();
  });

  describe('POST /api/auth/signup', () => {
    it('should register a new user successfully', async () => {
      const res = await request
        .post('/api/auth/signup')
        .send(validUser);

      expect(res).to.have.status(201);
      expect(res.body).to.have.property('success', true);
      expect(res.body).to.have.property('token');
      expect(res.body.user).to.have.property('email', validUser.email);
      expect(res.body.user).to.not.have.property('password');
    });

    it('should fail with invalid email', async () => {
      const res = await request
        .post('/api/auth/signup')
        .send({
          ...validUser,
          email: 'invalid-email'
        });

      expect(res).to.have.status(400); // ✅ Bad Request
      expect(res.body).to.have.property('success', false);
    });

    it('should fail with weak password', async () => {
      const res = await request
        .post('/api/auth/signup')
        .send({
          ...validUser,
          password: '123'
        });

      expect(res).to.have.status(400); // ✅ Bad Request
      expect(res.body).to.have.property('success', false);
    });

    it('should fail with missing required fields', async () => {
      const res = await request
        .post('/api/auth/signup')
        .send({
          name: 'Test User'
          // Missing email, password, etc.
        });

      expect(res).to.have.status(400); // ✅ Bad Request
      expect(res.body).to.have.property('success', false);
    });

    it('should fail with duplicate email', async () => {
      await request.post('/api/auth/signup').send(validUser);

      const res = await request
        .post('/api/auth/signup')
        .send(validUser);

      expect(res).to.have.status(400);
      expect(res.body).to.have.property('success', false);
      expect(res.body.message).to.include('already exists');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request.post('/api/auth/signup').send(validUser);
    });

    it('should login with valid credentials', async () => {
      const res = await request
        .post('/api/auth/login')
        .send({
          email: validUser.email,
          password: validUser.password
        });

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);
      expect(res.body).to.have.property('token');
      expect(res.body.user).to.have.property('email', validUser.email);
    });

    it('should fail with incorrect password', async () => {
      const res = await request
        .post('/api/auth/login')
        .send({
          email: validUser.email,
          password: 'WrongPassword123'
        });

      expect(res).to.have.status(401);
      expect(res.body).to.have.property('success', false);
      expect(res.body.message).to.include('Invalid credentials');
    });

    it('should fail with non-existent email', async () => {
      const res = await request
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'Password123'
        });

      expect(res).to.have.status(401);
      expect(res.body).to.have.property('success', false);
    });

    it('should fail with missing credentials', async () => {
      const res = await request
        .post('/api/auth/login')
        .send({});

      expect(res).to.have.status(400); // ✅ Bad Request or 401
      expect(res.body).to.have.property('success', false);
    });
  });

  describe('GET /api/auth/me', () => {
    let token;

    beforeEach(async () => {
      const signupRes = await request.post('/api/auth/signup').send(validUser);
      token = signupRes.body.token;
    });

    it('should get current user profile with valid token', async () => {
      const res = await request
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);
      expect(res.body.user).to.have.property('email', validUser.email);
    });

    it('should fail without token', async () => {
      const res = await request
        .get('/api/auth/me');

      expect(res).to.have.status(401);
    });

    it('should fail with invalid token', async () => {
      const res = await request
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token');

      expect(res).to.have.status(401);
    });

    it('should fail with malformed authorization header', async () => {
      const res = await request
        .get('/api/auth/me')
        .set('Authorization', 'InvalidFormat');

      expect(res).to.have.status(401);
    });
  });

  describe('POST /api/auth/forgot-password', () => {
    beforeEach(async () => {
      await request.post('/api/auth/signup').send(validUser);
    });

    it('should send password reset email for valid email', async () => {
      const res = await request
        .post('/api/auth/forgot-password')
        .send({ email: validUser.email });

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);
      expect(res.body).to.have.property('resetToken'); // Remove in production
    });

    it('should fail for non-existent email', async () => {
      const res = await request
        .post('/api/auth/forgot-password')
        .send({ email: 'nonexistent@example.com' });

      expect(res).to.have.status(404);
      expect(res.body).to.have.property('success', false);
    });

    it('should fail without email', async () => {
      const res = await request
        .post('/api/auth/forgot-password')
        .send({});

      expect(res).to.have.status(400); // ✅ Bad Request
      expect(res.body).to.have.property('success', false);
    });
  });

  describe('PUT /api/auth/update-password', () => {
    let token;

    beforeEach(async () => {
      const signupRes = await request.post('/api/auth/signup').send(validUser);
      token = signupRes.body.token;
    });

    it('should update password with correct current password', async () => {
      const res = await request
        .put('/api/auth/update-password')
        .set('Authorization', `Bearer ${token}`)
        .send({
          currentPassword: validUser.password,
          newPassword: 'NewPassword@123'
        });

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);

      // Verify can login with new password
      const loginRes = await request
        .post('/api/auth/login')
        .send({
          email: validUser.email,
          password: 'NewPassword@123'
        });

      expect(loginRes).to.have.status(200);
    });

    it('should fail with incorrect current password', async () => {
      const res = await request
        .put('/api/auth/update-password')
        .set('Authorization', `Bearer ${token}`)
        .send({
          currentPassword: 'WrongPassword',
          newPassword: 'NewPassword@123'
        });

      expect(res).to.have.status(401);
      expect(res.body).to.have.property('success', false);
    });

    it('should fail with weak new password', async () => {
      const res = await request
        .put('/api/auth/update-password')
        .set('Authorization', `Bearer ${token}`)
        .send({
          currentPassword: validUser.password,
          newPassword: '123' // Weak password
        });

      expect(res).to.have.status(400); // ✅ Bad Request (validation error)
      expect(res.body).to.have.property('success', false);
    });

    it('should fail without authentication', async () => {
      const res = await request
        .put('/api/auth/update-password')
        .send({
          currentPassword: validUser.password,
          newPassword: 'NewPassword@123'
        });

      expect(res).to.have.status(401);
    });
  });

  describe('POST /api/auth/logout', () => {
    let token;

    beforeEach(async () => {
      const signupRes = await request.post('/api/auth/signup').send(validUser);
      token = signupRes.body.token;
    });

    it('should logout successfully', async () => {
      const res = await request
        .post('/api/auth/logout')
        .set('Authorization', `Bearer ${token}`);

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);
    });
  });
});
