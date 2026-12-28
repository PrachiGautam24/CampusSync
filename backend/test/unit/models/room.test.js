/**
 * Unit Tests for Room Model
 */

const { expect } = require('../../setup');
const dbHelper = require('../../helpers/dbHelper');
const { validRoom, rooms } = require('../../helpers/testData');
const Room = require('../../../models/Room');

describe('Room Model - Unit Tests', () => {
  before(async () => {
    await dbHelper.connect();
  });

  afterEach(async () => {
    await dbHelper.clearDatabase();
  });

  after(async () => {
    await dbHelper.closeDatabase();
  });

  describe('Room Creation', () => {
    it('should create a valid room successfully', async () => {
      const room = new Room(validRoom);
      const savedRoom = await room.save();

      expect(savedRoom._id).to.exist;
      expect(savedRoom.roomNumber).to.equal(validRoom.roomNumber);
      expect(savedRoom.name).to.equal(validRoom.name);
      expect(savedRoom.block).to.equal(validRoom.block);
      expect(savedRoom.type).to.equal(validRoom.type);
      expect(savedRoom.status).to.equal('Available');
    });

    it('should fail without required fields', async () => {
      const room = new Room({ name: 'Test Room' });
      
      try {
        await room.save();
        expect.fail('Should have thrown validation error');
      } catch (error) {
        expect(error.name).to.equal('ValidationError');
        expect(error.errors).to.have.any.keys('roomNumber', 'block');
      }
    });

    it('should fail with duplicate roomNumber', async () => {
      await Room.create(validRoom);
      
      try {
        await Room.create(validRoom);
        expect.fail('Should have thrown duplicate key error');
      } catch (error) {
        expect(error.code).to.equal(11000);
      }
    });

    it('should create room with default status Available', async () => {
      const room = new Room({
        roomNumber: 'D-101',
        name: 'Room D101',
        block: 'D',
        floor: 1,
        type: 'Lecture Hall'
      });
      const savedRoom = await room.save();

      expect(savedRoom.status).to.equal('Available');
    });

    it('should validate room type enum', async () => {
      const room = new Room({
        ...validRoom,
        roomNumber: 'E-101',
        type: 'Invalid Type'
      });
      
      try {
        await room.save();
        expect.fail('Should have thrown validation error');
      } catch (error) {
        expect(error.name).to.equal('ValidationError');
        expect(error.errors.type).to.exist;
      }
    });

    it('should validate status enum', async () => {
      const room = new Room({
        ...validRoom,
        roomNumber: 'F-101',
        status: 'Invalid Status'
      });
      
      try {
        await room.save();
        expect.fail('Should have thrown validation error');
      } catch (error) {
        expect(error.name).to.equal('ValidationError');
        expect(error.errors.status).to.exist;
      }
    });

    it('should store facilities array correctly', async () => {
      const room = await Room.create(validRoom);
      
      expect(room.facilities).to.be.an('array');
      expect(room.facilities).to.have.lengthOf(validRoom.facilities.length);
      expect(room.facilities).to.include.members(validRoom.facilities);
    });

    it('should store capacity as number', async () => {
      const room = await Room.create(validRoom);
      
      expect(room.capacity).to.be.a('number');
      expect(room.capacity).to.equal(validRoom.capacity);
    });
  });

  describe('Room Queries', () => {
    beforeEach(async () => {
      await Room.insertMany(rooms);
    });

    it('should find room by roomNumber', async () => {
      const room = await Room.findOne({ roomNumber: 'A-101' });
      
      expect(room).to.exist;
      expect(room.roomNumber).to.equal('A-101');
    });

    it('should find rooms by block', async () => {
      const blockRooms = await Room.find({ block: 'A' });
      
      expect(blockRooms).to.have.lengthOf(1);
      expect(blockRooms[0].block).to.equal('A');
    });

    it('should find rooms by type', async () => {
      const labs = await Room.find({ type: 'Lab' });
      
      expect(labs.length).to.be.greaterThan(0);
      labs.forEach(lab => {
        expect(lab.type).to.equal('Lab');
      });
    });

    it('should find rooms by status', async () => {
      const available = await Room.find({ status: 'Available' });
      
      expect(available.length).to.be.greaterThan(0);
      available.forEach(room => {
        expect(room.status).to.equal('Available');
      });
    });

    it('should find rooms with capacity filter', async () => {
      const largeRooms = await Room.find({ capacity: { $gte: 50 } });
      
      largeRooms.forEach(room => {
        expect(room.capacity).to.be.at.least(50);
      });
    });

    it('should find rooms by floor', async () => {
      const firstFloor = await Room.find({ floor: 1 });
      
      firstFloor.forEach(room => {
        expect(room.floor).to.equal(1);
      });
    });

    it('should search rooms by name (case-insensitive)', async () => {
      const rooms = await Room.find({ 
        name: { $regex: 'lab', $options: 'i' } 
      });
      
      expect(rooms.length).to.be.greaterThan(0);
    });
  });

  describe('Room Updates', () => {
    let room;

    beforeEach(async () => {
      room = await Room.create(validRoom);
    });

    it('should update room status', async () => {
      room.status = 'Occupied';
      await room.save();

      const updatedRoom = await Room.findById(room._id);
      expect(updatedRoom.status).to.equal('Occupied');
    });

    it('should update room facilities', async () => {
      room.facilities.push('Smart Board');
      await room.save();

      const updatedRoom = await Room.findById(room._id);
      expect(updatedRoom.facilities).to.include('Smart Board');
    });

    it('should update room capacity', async () => {
      room.capacity = 50;
      await room.save();

      const updatedRoom = await Room.findById(room._id);
      expect(updatedRoom.capacity).to.equal(50);
    });

    it('should not allow duplicate roomNumber on update', async () => {
      const room2 = await Room.create({
        roomNumber: 'Z-999',
        name: 'Room Z999',
        block: 'Z',
        floor: 9,
        type: 'Lab'
      });

      room2.roomNumber = room.roomNumber;

      try {
        await room2.save();
        expect.fail('Should have thrown duplicate key error');
      } catch (error) {
        expect(error.code).to.equal(11000);
      }
    });
  });

  describe('Room Deletion', () => {
    it('should delete room successfully', async () => {
      const room = await Room.create(validRoom);
      await Room.findByIdAndDelete(room._id);

      const deletedRoom = await Room.findById(room._id);
      expect(deletedRoom).to.be.null;
    });
  });

  describe('Room Advanced Queries', () => {
    beforeEach(async () => {
      await Room.insertMany(rooms);
    });

    it('should filter rooms with multiple conditions', async () => {
      const filtered = await Room.find({
        block: 'B',
        type: 'Lab',
        status: 'Available'
      });
      
      filtered.forEach(room => {
        expect(room.block).to.equal('B');
        expect(room.type).to.equal('Lab');
        expect(room.status).to.equal('Available');
      });
    });

    it('should sort rooms by roomNumber', async () => {
      const sorted = await Room.find().sort({ roomNumber: 1 });
      
      for (let i = 1; i < sorted.length; i++) {
        expect(sorted[i].roomNumber >= sorted[i-1].roomNumber).to.be.true;
      }
    });

    it('should limit and paginate results', async () => {
      const page1 = await Room.find().limit(2).skip(0);
      const page2 = await Room.find().limit(2).skip(2);
      
      expect(page1).to.have.lengthOf(2);
      expect(page1[0]._id.toString()).to.not.equal(page2[0]._id.toString());
    });

    it('should count total rooms', async () => {
      const count = await Room.countDocuments();
      
      expect(count).to.equal(rooms.length);
    });

    it('should find rooms with specific facility', async () => {
      const withProjector = await Room.find({ 
        facilities: { $in: ['Projector'] } 
      });
      
      withProjector.forEach(room => {
        expect(room.facilities).to.include('Projector');
      });
    });
  });
});
