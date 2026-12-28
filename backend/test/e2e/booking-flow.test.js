/**
 * End-to-End Tests - Complete Booking Flow
 * Tests the entire user journey from signup to booking cancellation
 */

const { expect, chai } = require('../setup');
const dbHelper = require('../helpers/dbHelper');
const { validUser, validRoom } = require('../helpers/testData');
const app = require('../../server');
const Room = require('../../models/Room');

describe('E2E - Complete Booking Flow', () => {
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

  it('should complete full booking lifecycle', async () => {
    // Step 1: User Signup
    const signupRes = await request
      .post('/api/auth/signup')
      .send(validUser);

    expect(signupRes).to.have.status(201);
    expect(signupRes.body).to.have.property('token');
    const userToken = signupRes.body.token;
    const userId = signupRes.body.data._id;

    // Step 2: Get user profile
    const profileRes = await request
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${userToken}`);

    expect(profileRes).to.have.status(200);
    expect(profileRes.body.data.email).to.equal(validUser.email);

    // Step 3: Create a room (simulating admin)
    const room = await Room.create(validRoom);

    // Step 4: Search for available rooms
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const searchRes = await request
      .get('/api/rooms')
      .query({
        date: tomorrow,
        time: '09:00 AM – 10:00 AM',
        block: validRoom.block
      });

    expect(searchRes).to.have.status(200);
    expect(searchRes.body.rooms.length).to.be.greaterThan(0);
    
    const selectedRoom = searchRes.body.rooms.find(r => r.roomNumber === validRoom.roomNumber);
    expect(selectedRoom).to.exist;

    // Step 5: Check room availability
    const availRes = await request
      .get(`/api/rooms/${selectedRoom._id}/availability`)
      .query({
        date: tomorrow,
        timeSlot: '09:00 AM – 10:00 AM'
      });

    expect(availRes).to.have.status(200);
    expect(availRes.body.available).to.be.true;

    // Step 6: Create booking
    const bookingRes = await request
      .post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        room: selectedRoom._id,
        date: tomorrow,
        timeSlot: '09:00 AM – 10:00 AM',
        startTime: '09:00',
        endTime: '10:00',
        purpose: 'Study / Group Work'
      });

    expect(bookingRes).to.have.status(201);
    expect(bookingRes.body.booking.status).to.equal('Confirmed');
    const bookingId = bookingRes.body.booking._id;

    // Step 7: Get upcoming bookings
    const upcomingRes = await request
      .get('/api/bookings/upcoming/all')
      .set('Authorization', `Bearer ${userToken}`);

    expect(upcomingRes).to.have.status(200);
    expect(upcomingRes.body.bookings).to.have.lengthOf(1);
    expect(upcomingRes.body.bookings[0]._id).to.equal(bookingId);

    // Step 8: Check room is no longer available at that time
    const availRes2 = await request
      .get(`/api/rooms/${selectedRoom._id}/availability`)
      .query({
        date: tomorrow,
        timeSlot: '09:00 AM – 10:00 AM'
      });

    expect(availRes2).to.have.status(200);
    expect(availRes2.body.available).to.be.false;
    expect(availRes2.body.reason).to.include('booked');

    // Step 9: Get booking details
    const bookingDetailsRes = await request
      .get(`/api/bookings/${bookingId}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(bookingDetailsRes).to.have.status(200);
    expect(bookingDetailsRes.body.booking._id).to.equal(bookingId);
    expect(bookingDetailsRes.body.booking.room.roomNumber).to.equal(validRoom.roomNumber);

    // Step 10: Update booking
    const updateRes = await request
      .put(`/api/bookings/${bookingId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ purpose: 'Project Discussion' });

    expect(updateRes).to.have.status(200);
    expect(updateRes.body.booking.purpose).to.equal('Project Discussion');

    // Step 11: Cancel booking
    const cancelRes = await request
      .delete(`/api/bookings/${bookingId}`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({ reason: 'Plans changed' });

    expect(cancelRes).to.have.status(200);
    expect(cancelRes.body.message).to.include('cancelled');

    // Step 12: Verify booking is cancelled
    const cancelledBookingRes = await request
      .get(`/api/bookings/${bookingId}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(cancelledBookingRes).to.have.status(200);
    expect(cancelledBookingRes.body.booking.status).to.equal('Cancelled');

    // Step 13: Verify room is available again
    const availRes3 = await request
      .get(`/api/rooms/${selectedRoom._id}/availability`)
      .query({
        date: tomorrow,
        timeSlot: '09:00 AM – 10:00 AM'
      });

    expect(availRes3).to.have.status(200);
    expect(availRes3.body.available).to.be.true;

    // Step 14: Check upcoming bookings (should be empty now)
    const upcomingRes2 = await request
      .get('/api/bookings/upcoming/all')
      .set('Authorization', `Bearer ${userToken}`);

    expect(upcomingRes2).to.have.status(200);
    expect(upcomingRes2.body.bookings).to.have.lengthOf(0);
  });

  it('should handle weekend booking restriction', async () => {
    // Step 1: Signup
    const signupRes = await request
      .post('/api/auth/signup')
      .send(validUser);

    const userToken = signupRes.body.token;

    // Step 2: Create room
    const room = await Room.create(validRoom);

    // Step 3: Get next Saturday
    const today = new Date();
    const daysUntilSaturday = (6 - today.getDay() + 7) % 7 || 7;
    const saturday = new Date(today);
    saturday.setDate(today.getDate() + daysUntilSaturday);
    const saturdayStr = saturday.toISOString().split('T')[0];

    // Step 4: Try to search rooms on Saturday
    const searchRes = await request
      .get('/api/rooms')
      .query({
        date: saturdayStr,
        time: '09:00 AM – 10:00 AM'
      });

    expect(searchRes).to.have.status(200);
    expect(searchRes.body.count).to.equal(0);
    expect(searchRes.body.message).to.include('weekend');

    // Step 5: Try to book on Saturday
    const bookingRes = await request
      .post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        room: room._id,
        date: saturdayStr,
        timeSlot: '09:00 AM – 10:00 AM',
        startTime: '09:00',
        endTime: '10:00',
        purpose: 'Study / Group Work'
      });

    expect(bookingRes).to.have.status(400);
    expect(bookingRes.body.message).to.include('weekend');
  });

  it('should handle concurrent booking attempts', async () => {
    // Step 1: Create two users
    const user1Res = await request
      .post('/api/auth/signup')
      .send(validUser);
    const user1Token = user1Res.body.token;

    const user2Res = await request
      .post('/api/auth/signup')
      .send({
        ...validUser,
        email: 'user2@example.com',
        studentId: 'STU999'
      });
    const user2Token = user2Res.body.token;

    // Step 2: Create room
    const room = await Room.create(validRoom);

    // Step 3: Both users try to book same slot
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    
    const booking1 = request
      .post('/api/bookings')
      .set('Authorization', `Bearer ${user1Token}`)
      .send({
        room: room._id,
        date: tomorrow,
        timeSlot: '09:00 AM – 10:00 AM',
        startTime: '09:00',
        endTime: '10:00',
        purpose: 'Study / Group Work'
      });

    const booking2 = request
      .post('/api/bookings')
      .set('Authorization', `Bearer ${user2Token}`)
      .send({
        room: room._id,
        date: tomorrow,
        timeSlot: '09:00 AM – 10:00 AM',
        startTime: '09:00',
        endTime: '10:00',
        purpose: 'Meeting'
      });

    const [res1, res2] = await Promise.all([booking1, booking2]);

    // One should succeed, one should fail
    const statuses = [res1.status, res2.status].sort();
    expect(statuses).to.deep.equal([201, 400]);

    const success = res1.status === 201 ? res1 : res2;
    const failure = res1.status === 400 ? res1 : res2;

    expect(success.body.booking.status).to.equal('Confirmed');
    expect(failure.body.message).to.include('already booked');
  });

  it('should handle multiple bookings for same user', async () => {
    // Step 1: Signup
    const signupRes = await request
      .post('/api/auth/signup')
      .send(validUser);

    const userToken = signupRes.body.token;

    // Step 2: Create multiple rooms
    const room1 = await Room.create(validRoom);
    const room2 = await Room.create({
      ...validRoom,
      roomNumber: 'Z-999',
      name: 'Room Z999'
    });

    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

    // Step 3: Create multiple bookings
    const booking1Res = await request
      .post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        room: room1._id,
        date: tomorrow,
        timeSlot: '09:00 AM – 10:00 AM',
        startTime: '09:00',
        endTime: '10:00',
        purpose: 'Study / Group Work'
      });

    expect(booking1Res).to.have.status(201);

    const booking2Res = await request
      .post('/api/bookings')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        room: room2._id,
        date: tomorrow,
        timeSlot: '10:00 AM – 11:00 AM',
        startTime: '10:00',
        endTime: '11:00',
        purpose: 'Meeting'
      });

    expect(booking2Res).to.have.status(201);

    // Step 4: Get all bookings
    const allBookingsRes = await request
      .get('/api/bookings/upcoming/all')
      .set('Authorization', `Bearer ${userToken}`);

    expect(allBookingsRes).to.have.status(200);
    expect(allBookingsRes.body.bookings).to.have.lengthOf(2);
  });
});
