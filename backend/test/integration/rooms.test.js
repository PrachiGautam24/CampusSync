/**
 * Integration Tests for Rooms API
 */

const { expect, chai } = require('../setup');
const dbHelper = require('../helpers/dbHelper');
const { validUser, adminUser, validRoom, rooms } = require('../helpers/testData');
const app = require('../../server');
const User = require('../../models/User');
const Room = require('../../models/Room');

describe('Rooms API - Integration Tests', () => {
  let request;
  let userToken, adminToken;

  before(async () => {
    await dbHelper.connect();
    request = chai.request(app).keepOpen();
  });

  beforeEach(async () => {
    // Create regular user
    const userRes = await request
      .post('/api/auth/signup')
      .send(validUser);
    userToken = userRes.body.token;

    // Create admin user via signup
    const adminRes = await request
      .post('/api/auth/signup')
      .send({ ...adminUser, email: 'admin@test.com' }); // ✅ Use different email
    adminToken = adminRes.body.token;

    // Seed some rooms
    await Room.insertMany(rooms);
  });

  afterEach(async () => {
    await dbHelper.clearDatabase();
  });

  after(async () => {
    request.close();
    await dbHelper.closeDatabase();
  });

  describe('GET /api/rooms', () => {
    it('should get all rooms without authentication', async () => {
      const res = await request.get('/api/rooms');

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);
      expect(res.body.rooms).to.be.an('array');
      expect(res.body.count).to.equal(rooms.length);
    });

    it('should filter rooms by block', async () => {
      const res = await request
        .get('/api/rooms')
        .query({ block: 'A' });

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);
      res.body.rooms.forEach(room => {
        expect(room.block).to.equal('A');
      });
    });

    it('should filter rooms by type', async () => {
      const res = await request
        .get('/api/rooms')
        .query({ type: 'Lab' });

      expect(res).to.have.status(200);
      res.body.rooms.forEach(room => {
        expect(room.type).to.equal('Lab');
      });
    });

    it('should filter rooms by status', async () => {
      const res = await request
        .get('/api/rooms')
        .query({ status: 'Available' });

      expect(res).to.have.status(200);
      res.body.rooms.forEach(room => {
        expect(room.status).to.equal('Available');
      });
    });

    it('should filter rooms by capacity', async () => {
      const res = await request
        .get('/api/rooms')
        .query({ minCapacity: 50 });

      expect(res).to.have.status(200);
      res.body.rooms.forEach(room => {
        expect(room.capacity).to.be.at.least(50);
      });
    });

    it('should filter rooms by date and time', async () => {
      const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
      
      const res = await request
        .get('/api/rooms')
        .query({
          date: tomorrow,
          time: '09:00 AM – 10:00 AM'
        });

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);
      expect(res.body.rooms).to.be.an('array');
    });

    it('should return 0 rooms for Saturday', async () => {
      // Get next Saturday
      const today = new Date();
      const daysUntilSaturday = (6 - today.getDay() + 7) % 7 || 7;
      const saturday = new Date(today);
      saturday.setDate(today.getDate() + daysUntilSaturday);
      const saturdayStr = saturday.toISOString().split('T')[0];

      const res = await request
        .get('/api/rooms')
        .query({
          date: saturdayStr,
          time: '09:00 AM – 10:00 AM'
        });

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);
      expect(res.body.count).to.equal(0);
      expect(res.body.message).to.include('weekend');
    });

    it('should return 0 rooms for Sunday', async () => {
      // Get next Sunday
      const today = new Date();
      const daysUntilSunday = (7 - today.getDay()) % 7 || 7;
      const sunday = new Date(today);
      sunday.setDate(today.getDate() + daysUntilSunday);
      const sundayStr = sunday.toISOString().split('T')[0];

      const res = await request
        .get('/api/rooms')
        .query({
          date: sundayStr,
          time: '09:00 AM – 10:00 AM'
        });

      expect(res).to.have.status(200);
      expect(res.body.count).to.equal(0);
      expect(res.body.message).to.include('weekend');
    });

    it('should search rooms by name', async () => {
      const res = await request
        .get('/api/rooms')
        .query({ search: 'Lab' });

      expect(res).to.have.status(200);
      res.body.rooms.forEach(room => {
        expect(room.name.toLowerCase()).to.include('lab');
      });
    });

    it('should sort rooms by roomNumber', async () => {
      const res = await request
        .get('/api/rooms')
        .query({ sort: 'roomNumber' });

      expect(res).to.have.status(200);
      const roomNumbers = res.body.rooms.map(r => r.roomNumber);
      const sorted = [...roomNumbers].sort();
      expect(roomNumbers).to.deep.equal(sorted);
    });

    it('should paginate results', async () => {
      const res = await request
        .get('/api/rooms')
        .query({ limit: 2, page: 1 });

      expect(res).to.have.status(200);
      expect(res.body.rooms).to.have.lengthOf.at.most(2);
      expect(res.body.pagination).to.exist;
    });
  });

  describe('GET /api/rooms/:id', () => {
    let roomId;

    beforeEach(async () => {
      const room = await Room.findOne({ roomNumber: 'A-101' });
      roomId = room._id;
    });

    it('should get room by ID', async () => {
      const res = await request.get(`/api/rooms/${roomId}`);

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);
      expect(res.body.room).to.have.property('roomNumber', 'A-101');
    });

    it('should return 404 for non-existent room', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const res = await request.get(`/api/rooms/${fakeId}`);

      expect(res).to.have.status(404);
      expect(res.body).to.have.property('success', false);
    });

    it('should return 400 for invalid room ID format', async () => {
      const res = await request.get('/api/rooms/invalid-id');

      expect(res).to.have.status(400);
      expect(res.body).to.have.property('success', false);
    });
  });

  describe('POST /api/rooms', () => {
    it('should create room with admin token', async () => {
      const res = await request
        .post('/api/rooms')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(validRoom);

      expect(res).to.have.status(201);
      expect(res.body).to.have.property('success', true);
      expect(res.body.room).to.have.property('roomNumber', validRoom.roomNumber);
    });

    it('should fail without admin privileges', async () => {
      const res = await request
        .post('/api/rooms')
        .set('Authorization', `Bearer ${userToken}`)
        .send(validRoom);

      expect(res).to.have.status(403);
      expect(res.body).to.have.property('success', false);
    });

    it('should fail without authentication', async () => {
      const res = await request
        .post('/api/rooms')
        .send(validRoom);

      expect(res).to.have.status(401);
      expect(res.body).to.have.property('success', false);
    });

    it('should fail with invalid data', async () => {
      const res = await request
        .post('/api/rooms')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Invalid Room' });

      expect(res).to.have.status(400);
      expect(res.body).to.have.property('success', false);
    });

    it('should fail with duplicate roomNumber', async () => {
      const existingRoom = rooms[0];
      const res = await request
        .post('/api/rooms')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(existingRoom);

      expect(res).to.have.status(400);
      expect(res.body).to.have.property('success', false);
    });
  });

  describe('PUT /api/rooms/:id', () => {
    let roomId;

    beforeEach(async () => {
      const room = await Room.findOne({ roomNumber: 'A-101' });
      roomId = room._id;
    });

    it('should update room with admin token', async () => {
      const res = await request
        .put(`/api/rooms/${roomId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ capacity: 120 });

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);
      expect(res.body.room).to.have.property('capacity', 120);
    });

    it('should fail without admin privileges', async () => {
      const res = await request
        .put(`/api/rooms/${roomId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ capacity: 120 });

      expect(res).to.have.status(403);
      expect(res.body).to.have.property('success', false);
    });

    it('should return 404 for non-existent room', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const res = await request
        .put(`/api/rooms/${fakeId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ capacity: 120 });

      expect(res).to.have.status(404);
      expect(res.body).to.have.property('success', false);
    });
  });

  describe('DELETE /api/rooms/:id', () => {
    let roomId;

    beforeEach(async () => {
      const room = await Room.findOne({ roomNumber: 'C-301' });
      roomId = room._id;
    });

    it('should delete room with admin token', async () => {
      const res = await request
        .delete(`/api/rooms/${roomId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);

      // Verify deletion
      const deletedRoom = await Room.findById(roomId);
      expect(deletedRoom).to.be.null;
    });

    it('should fail without admin privileges', async () => {
      const res = await request
        .delete(`/api/rooms/${roomId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res).to.have.status(403);
      expect(res.body).to.have.property('success', false);
    });

    it('should return 404 for non-existent room', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const res = await request
        .delete(`/api/rooms/${fakeId}`)
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res).to.have.status(404);
      expect(res.body).to.have.property('success', false);
    });
  });

  describe('GET /api/rooms/:id/availability', () => {
    let roomId;

    beforeEach(async () => {
      const room = await Room.findOne({ roomNumber: 'A-101' });
      roomId = room._id;
    });

    it('should check room availability', async () => {
      const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
      
      const res = await request
        .get(`/api/rooms/${roomId}/availability`)
        .query({
          date: tomorrow,
          timeSlot: '09:00 AM – 10:00 AM'
        });

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);
      expect(res.body).to.have.property('available');
    });

    it('should require date and timeSlot parameters', async () => {
      const res = await request
        .get(`/api/rooms/${roomId}/availability`);

      expect(res).to.have.status(400);
      expect(res.body).to.have.property('success', false);
    });
  });
});
