/**
 * Integration Tests for Bookings API
 */

const { expect, chai } = require('../setup');
const dbHelper = require('../helpers/dbHelper');
const { validUser, validRoom, validBooking, weekendBooking, getTomorrowDate } = require('../helpers/testData');
const app = require('../../server');
const User = require('../../models/User');
const Room = require('../../models/Room');
const Booking = require('../../models/Booking');

describe('Bookings API - Integration Tests', () => {
  let request;
  let userToken, userId, roomId;

  before(async () => {
    await dbHelper.connect();
    request = chai.request(app).keepOpen();
  });

  beforeEach(async () => {
    // Create user
    const userRes = await request
      .post('/api/auth/signup')
      .send(validUser);
    userToken = userRes.body.token;
    userId = userRes.body.user.id; // ✅ Fixed: user.id instead of data._id

    // Create room
    const room = await Room.create(validRoom);
    roomId = room._id;
  });

  afterEach(async () => {
    await dbHelper.clearDatabase();
  });

  after(async () => {
    request.close();
    await dbHelper.closeDatabase();
  });

  describe('POST /api/bookings', () => {
    it('should create booking successfully with valid data', async () => {
      const res = await request
        .post('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          ...validBooking,
          room: roomId
        });

      expect(res).to.have.status(201);
      expect(res.body).to.have.property('success', true);
      expect(res.body.booking).to.have.property('status', 'Confirmed');
      expect(res.body.booking.room).to.equal(roomId.toString());
    });

    it('should fail without authentication', async () => {
      const res = await request
        .post('/api/bookings')
        .send({
          ...validBooking,
          room: roomId
        });

      expect(res).to.have.status(401);
      expect(res.body).to.have.property('success', false);
    });

    it('should fail with missing required fields', async () => {
      const res = await request
        .post('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          room: roomId
          // Missing date, timeSlot, etc.
        });

      expect(res).to.have.status(400);
      expect(res.body).to.have.property('success', false);
    });

    it('should fail with invalid purpose', async () => {
      const res = await request
        .post('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          ...validBooking,
          room: roomId,
          purpose: 'Invalid Purpose'
        });

      expect(res).to.have.status(400);
      expect(res.body).to.have.property('success', false);
    });

    it('should fail booking on Saturday', async () => {
      const res = await request
        .post('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          ...weekendBooking,
          room: roomId
        });

      expect(res).to.have.status(400);
      expect(res.body).to.have.property('success', false);
      expect(res.body.message).to.include('weekend');
    });

    it('should fail with conflicting booking', async () => {
      // Create first booking
      await request
        .post('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          ...validBooking,
          room: roomId
        });

      // Try to create conflicting booking
      const res = await request
        .post('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          ...validBooking,
          room: roomId
        });

      expect(res).to.have.status(400);
      expect(res.body).to.have.property('success', false);
      expect(res.body.message).to.include('already booked');
    });

    it('should fail with non-existent room', async () => {
      const fakeRoomId = '507f1f77bcf86cd799439011';
      const res = await request
        .post('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          ...validBooking,
          room: fakeRoomId
        });

      expect(res).to.have.status(404);
      expect(res.body).to.have.property('success', false);
    });

    it('should fail booking past date', async () => {
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
      
      const res = await request
        .post('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          ...validBooking,
          date: yesterday,
          room: roomId
        });

      expect(res).to.have.status(400);
      expect(res.body).to.have.property('success', false);
      expect(res.body.message).to.include('past');
    });
  });

  describe('GET /api/bookings', () => {
    beforeEach(async () => {
      // Create multiple bookings
      await Booking.create({
        ...validBooking,
        user: userId,
        room: roomId,
        status: 'Confirmed'
      });

      await Booking.create({
        ...validBooking,
        date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
        user: userId,
        room: roomId,
        status: 'Pending'
      });
    });

    it('should get user bookings', async () => {
      const res = await request
        .get('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);
      expect(res.body.bookings).to.be.an('array');
      expect(res.body.count).to.equal(2);
    });

    it('should filter bookings by status', async () => {
      const res = await request
        .get('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .query({ status: 'Confirmed' });

      expect(res).to.have.status(200);
      res.body.bookings.forEach(booking => {
        expect(booking.status).to.equal('Confirmed');
      });
    });

    it('should fail without authentication', async () => {
      const res = await request.get('/api/bookings');

      expect(res).to.have.status(401);
      expect(res.body).to.have.property('success', false);
    });
  });

  describe('GET /api/bookings/upcoming/all', () => {
    beforeEach(async () => {
      const tomorrow = getTomorrowDate();
      await Booking.create({
        date: tomorrow,
        timeSlot: '09:00 AM – 10:00 AM',
        startTime: '09:00',
        endTime: '10:00',
        purpose: 'Study / Group Work',
        user: userId,
        room: roomId,
        status: 'Confirmed'
      });
    });

    it('should get upcoming bookings', async () => {
      const res = await request
        .get('/api/bookings/upcoming/all')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);
      expect(res.body.bookings).to.be.an('array');
      expect(res.body.bookings.length).to.be.greaterThan(0);
    });

    it('should populate room and user data', async () => {
      const res = await request
        .get('/api/bookings/upcoming/all')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res).to.have.status(200);
      const booking = res.body.bookings[0];
      expect(booking.room).to.have.property('roomNumber');
      expect(booking.user).to.have.property('email');
    });
  });

  describe('GET /api/bookings/past/all', () => {
    beforeEach(async () => {
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
      await Booking.create({
        date: yesterday,
        timeSlot: '09:00 AM – 10:00 AM',
        startTime: '09:00',
        endTime: '10:00',
        purpose: 'Meeting',
        user: userId,
        room: roomId,
        status: 'Completed'
      });
    });

    it('should get past bookings', async () => {
      const res = await request
        .get('/api/bookings/past/all')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);
      expect(res.body.bookings).to.be.an('array');
    });
  });

  describe('GET /api/bookings/:id', () => {
    let bookingId;

    beforeEach(async () => {
      const booking = await Booking.create({
        ...validBooking,
        user: userId,
        room: roomId
      });
      bookingId = booking._id;
    });

    it('should get booking by ID', async () => {
      const res = await request
        .get(`/api/bookings/${bookingId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);
      expect(res.body.booking._id).to.equal(bookingId.toString());
    });

    it('should return 404 for non-existent booking', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const res = await request
        .get(`/api/bookings/${fakeId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res).to.have.status(404);
      expect(res.body).to.have.property('success', false);
    });

    it('should fail without authentication', async () => {
      const res = await request.get(`/api/bookings/${bookingId}`);

      expect(res).to.have.status(401);
      expect(res.body).to.have.property('success', false);
    });
  });

  describe('PUT /api/bookings/:id', () => {
    let bookingId;

    beforeEach(async () => {
      const booking = await Booking.create({
        ...validBooking,
        user: userId,
        room: roomId
      });
      bookingId = booking._id;
    });

    it('should update booking purpose', async () => {
      const res = await request
        .put(`/api/bookings/${bookingId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ purpose: 'Meeting' });

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);
      expect(res.body.booking.purpose).to.equal('Meeting');
    });

    it('should fail to update another user booking', async () => {
      // Create another user
      const anotherUser = await User.create({
        ...validUser,
        email: 'another@example.com',
        studentId: 'STU999'
      });
      const anotherToken = anotherUser.getSignedJwtToken();

      const res = await request
        .put(`/api/bookings/${bookingId}`)
        .set('Authorization', `Bearer ${anotherToken}`)
        .send({ purpose: 'Meeting' });

      expect(res).to.have.status(403);
      expect(res.body).to.have.property('success', false);
    });
  });

  describe('DELETE /api/bookings/:id', () => {
    let bookingId;

    beforeEach(async () => {
      const booking = await Booking.create({
        ...validBooking,
        user: userId,
        room: roomId
      });
      bookingId = booking._id;
    });

    it('should cancel booking successfully', async () => {
      const res = await request
        .delete(`/api/bookings/${bookingId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ reason: 'No longer needed' });

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);

      // Verify status changed to Cancelled
      const booking = await Booking.findById(bookingId);
      expect(booking.status).to.equal('Cancelled');
    });

    it('should fail to cancel another user booking', async () => {
      // Create another user
      const anotherUser = await User.create({
        ...validUser,
        email: 'another@example.com',
        studentId: 'STU999'
      });
      const anotherToken = anotherUser.getSignedJwtToken();

      const res = await request
        .delete(`/api/bookings/${bookingId}`)
        .set('Authorization', `Bearer ${anotherToken}`);

      expect(res).to.have.status(403);
      expect(res.body).to.have.property('success', false);
    });

    it('should fail to cancel completed booking', async () => {
      const booking = await Booking.findById(bookingId);
      booking.status = 'Completed';
      await booking.save();

      const res = await request
        .delete(`/api/bookings/${bookingId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res).to.have.status(400);
      expect(res.body).to.have.property('success', false);
      expect(res.body.message).to.include('completed');
    });

    it('should fail to cancel already cancelled booking', async () => {
      // Cancel once
      await request
        .delete(`/api/bookings/${bookingId}`)
        .set('Authorization', `Bearer ${userToken}`);

      // Try to cancel again
      const res = await request
        .delete(`/api/bookings/${bookingId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res).to.have.status(400);
      expect(res.body).to.have.property('success', false);
    });
  });
});
