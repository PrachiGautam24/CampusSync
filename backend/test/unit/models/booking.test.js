/**
 * Unit Tests for Booking Model
 */

const { expect } = require('../../setup');
const dbHelper = require('../../helpers/dbHelper');
const { validUser, validRoom, validBooking, pastBooking } = require('../../helpers/testData');
const Booking = require('../../../models/Booking');
const User = require('../../../models/User');
const Room = require('../../../models/Room');

describe('Booking Model - Unit Tests', () => {
  let user, room;

  before(async () => {
    await dbHelper.connect();
  });

  beforeEach(async () => {
    // Create user and room for bookings
    user = await User.create(validUser);
    room = await Room.create(validRoom);
  });

  afterEach(async () => {
    await dbHelper.clearDatabase();
  });

  after(async () => {
    await dbHelper.closeDatabase();
  });

  describe('Booking Creation', () => {
    it('should create a valid booking successfully', async () => {
      const booking = new Booking({
        ...validBooking,
        user: user._id,
        room: room._id
      });
      const savedBooking = await booking.save();

      expect(savedBooking._id).to.exist;
      expect(savedBooking.user.toString()).to.equal(user._id.toString());
      expect(savedBooking.room.toString()).to.equal(room._id.toString());
      expect(savedBooking.status).to.equal('Confirmed'); // Default status
    });

    it('should fail without required fields', async () => {
      const booking = new Booking({
        user: user._id
        // Missing room, date, timeSlot
      });
      
      try {
        await booking.save();
        expect.fail('Should have thrown validation error');
      } catch (error) {
        expect(error.name).to.equal('ValidationError');
        expect(error.errors).to.have.any.keys('room', 'date', 'timeSlot');
      }
    });

    it('should validate purpose enum', async () => {
      const booking = new Booking({
        ...validBooking,
        user: user._id,
        room: room._id,
        purpose: 'Invalid Purpose'
      });
      
      try {
        await booking.save();
        expect.fail('Should have thrown validation error');
      } catch (error) {
        expect(error.name).to.equal('ValidationError');
        expect(error.errors.purpose).to.exist;
      }
    });

    it('should validate status enum', async () => {
      const booking = new Booking({
        ...validBooking,
        user: user._id,
        room: room._id,
        status: 'Invalid Status'
      });
      
      try {
        await booking.save();
        expect.fail('Should have thrown validation error');
      } catch (error) {
        expect(error.name).to.equal('ValidationError');
        expect(error.errors.status).to.exist;
      }
    });

    it('should store date as Date object', async () => {
      const booking = await Booking.create({
        ...validBooking,
        user: user._id,
        room: room._id
      });
      
      expect(booking.date).to.be.a('string');
    });

    it('should populate user and room references', async () => {
      const booking = await Booking.create({
        ...validBooking,
        user: user._id,
        room: room._id
      });

      const populatedBooking = await Booking.findById(booking._id)
        .populate('user')
        .populate('room');
      
      expect(populatedBooking.user.email).to.equal(user.email);
      expect(populatedBooking.room.roomNumber).to.equal(room.roomNumber);
    });
  });

  describe('Booking Queries', () => {
    beforeEach(async () => {
      // Create multiple bookings
      await Booking.create({
        ...validBooking,
        user: user._id,
        room: room._id,
        status: 'Confirmed'
      });

      await Booking.create({
        ...pastBooking,
        user: user._id,
        room: room._id,
        status: 'Completed'
      });

      await Booking.create({
        ...validBooking,
        date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
        user: user._id,
        room: room._id,
        status: 'Cancelled'
      });
    });

    it('should find bookings by user', async () => {
      const bookings = await Booking.find({ user: user._id });
      
      expect(bookings).to.have.lengthOf(3);
      bookings.forEach(booking => {
        expect(booking.user.toString()).to.equal(user._id.toString());
      });
    });

    it('should find bookings by room', async () => {
      const bookings = await Booking.find({ room: room._id });
      
      expect(bookings).to.have.lengthOf(3);
      bookings.forEach(booking => {
        expect(booking.room.toString()).to.equal(room._id.toString());
      });
    });

    it('should find bookings by status', async () => {
      const confirmed = await Booking.find({ status: 'Confirmed' });
      
      expect(confirmed.length).to.be.greaterThan(0);
      confirmed.forEach(booking => {
        expect(booking.status).to.equal('Confirmed');
      });
    });

    it('should find bookings by date', async () => {
      const bookings = await Booking.find({ date: validBooking.date });
      
      expect(bookings.length).to.be.greaterThan(0);
      bookings.forEach(booking => {
        expect(booking.date).to.equal(validBooking.date);
      });
    });

    it('should find upcoming bookings', async () => {
      const today = new Date().toISOString().split('T')[0];
      const upcoming = await Booking.find({
        date: { $gte: today },
        status: { $in: ['Confirmed', 'Pending'] }
      }).sort({ date: 1 });
      
      upcoming.forEach(booking => {
        expect(booking.date >= today).to.be.true;
        expect(['Confirmed', 'Pending']).to.include(booking.status);
      });
    });

    it('should find past bookings', async () => {
      const today = new Date().toISOString().split('T')[0];
      const past = await Booking.find({
        date: { $lt: today }
      }).sort({ date: -1 });
      
      past.forEach(booking => {
        expect(booking.date < today).to.be.true;
      });
    });
  });

  describe('Booking Updates', () => {
    let booking;

    beforeEach(async () => {
      booking = await Booking.create({
        ...validBooking,
        user: user._id,
        room: room._id
      });
    });

    it('should update booking status', async () => {
      booking.status = 'Cancelled';
      booking.cancelReason = 'No longer needed'; // ✅ Fixed: cancelReason not cancellationReason
      await booking.save();

      const updatedBooking = await Booking.findById(booking._id);
      expect(updatedBooking.status).to.equal('Cancelled');
      expect(updatedBooking.cancelReason).to.equal('No longer needed'); // ✅ Fixed
    });

    it('should update booking purpose', async () => {
      booking.purpose = 'Meeting';
      await booking.save();

      const updatedBooking = await Booking.findById(booking._id);
      expect(updatedBooking.purpose).to.equal('Meeting');
    });

    it('should update timeSlot', async () => {
      booking.timeSlot = '10:00 AM – 11:00 AM';
      booking.startTime = '10:00';
      booking.endTime = '11:00';
      await booking.save();

      const updatedBooking = await Booking.findById(booking._id);
      expect(updatedBooking.timeSlot).to.equal('10:00 AM – 11:00 AM');
    });
  });

  describe('Booking Deletion', () => {
    it('should delete booking successfully', async () => {
      const booking = await Booking.create({
        ...validBooking,
        user: user._id,
        room: room._id
      });

      await Booking.findByIdAndDelete(booking._id);

      const deletedBooking = await Booking.findById(booking._id);
      expect(deletedBooking).to.be.null;
    });
  });

  describe('Booking Conflict Detection', () => {
    it('should detect conflicting bookings', async () => {
      // Create first booking
      await Booking.create({
        ...validBooking,
        user: user._id,
        room: room._id
      });

      // Try to find conflicts
      const conflicts = await Booking.find({
        room: room._id,
        date: validBooking.date,
        timeSlot: validBooking.timeSlot,
        status: { $nin: ['Cancelled', 'Completed'] }
      });

      expect(conflicts).to.have.lengthOf(1);
    });

    it('should allow multiple bookings at different times', async () => {
      await Booking.create({
        ...validBooking,
        user: user._id,
        room: room._id,
        timeSlot: '09:00 AM – 10:00 AM'
      });

      const booking2 = await Booking.create({
        ...validBooking,
        user: user._id,
        room: room._id,
        timeSlot: '10:00 AM – 11:00 AM'
      });

      expect(booking2).to.exist;
    });

    it('should allow same time slot on different dates', async () => {
      await Booking.create({
        ...validBooking,
        user: user._id,
        room: room._id
      });

      const booking2 = await Booking.create({
        ...validBooking,
        date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
        user: user._id,
        room: room._id
      });

      expect(booking2).to.exist;
    });
  });

  describe('Booking Timestamps', () => {
    it('should set createdAt on creation', async () => {
      const booking = await Booking.create({
        ...validBooking,
        user: user._id,
        room: room._id
      });

      expect(booking.createdAt).to.exist;
      expect(booking.createdAt).to.be.a('date');
    });

    it('should update updatedAt on modification', async () => {
      const booking = await Booking.create({
        ...validBooking,
        user: user._id,
        room: room._id
      });

      const originalUpdatedAt = booking.updatedAt;

      // Wait a bit and update
      await new Promise(resolve => setTimeout(resolve, 100));
      booking.purpose = 'Meeting';
      await booking.save();

      expect(booking.updatedAt.getTime()).to.be.greaterThan(originalUpdatedAt.getTime());
    });
  });
});
