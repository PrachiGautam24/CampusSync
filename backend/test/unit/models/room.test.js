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
      expect(savedRoom.block).to.equal(validRoom.block);
      expect(savedRoom.type).to.equal(validRoom.type);
      expect(savedRoom.isAvailable).to.equal(true);
    });

    it('should fail without required fields', async () => {
      const room = new Room({ roomNumber: 'TEST-01' });
      
      try {
        await room.save();
        expect.fail('Should have thrown validation error');
      } catch (error) {
        expect(error.name).to.equal('ValidationError');
        expect(error.errors).to.have.any.keys('block', 'type', 'capacity', 'floor');
      }
    });

    it('should fail with duplicate roomNumber', async () => {
      // Ensure unique index is created
      await Room.init();
      
      await Room.create(validRoom);
      
      try {
        await Room.create(validRoom);
        expect.fail('Should have thrown duplicate key error');
      } catch (error) {
        expect(error.code).to.equal(11000);
      }
    });

    it('should create room with default isAvailable true', async () => {
      const room = new Room({
        roomNumber: 'D-101',
        block: 'Block D',
        floor: '1',
        type: 'Lecture Hall',
        capacity: 100
      });
      const savedRoom = await room.save();

      expect(savedRoom.isAvailable).to.equal(true);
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

    it('should validate block enum', async () => {
      const room = new Room({
        roomNumber: 'F-101',
        block: 'Invalid Block',
        floor: '1',
        type: 'Lab',
        capacity: 30
      });
      
      try {
        await room.save();
        expect.fail('Should have thrown validation error');
      } catch (error) {
        expect(error.name).to.equal('ValidationError');
        expect(error.errors.block).to.exist;
      }
    });

    it('should store amenities array correctly', async () => {
      const room = await Room.create(validRoom);
      
      expect(room.amenities).to.be.an('array');
      expect(room.amenities).to.have.lengthOf(validRoom.amenities.length);
      expect(room.amenities).to.include.members(validRoom.amenities);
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
      const blockRooms = await Room.find({ block: 'Block A' });
      
      expect(blockRooms).to.have.lengthOf(1);
      expect(blockRooms[0].block).to.equal('Block A');
    });

    it('should find rooms by type', async () => {
      const labs = await Room.find({ type: 'Lab' });
      
      expect(labs.length).to.be.greaterThan(0);
      labs.forEach(lab => {
        expect(lab.type).to.equal('Lab');
      });
    });

    it('should find available rooms', async () => {
      const available = await Room.find({ isAvailable: true });
      
      expect(available.length).to.be.greaterThan(0);
      available.forEach(room => {
        expect(room.isAvailable).to.equal(true);
      });
    });

    it('should find rooms with capacity filter', async () => {
      const largeRooms = await Room.find({ capacity: { $gte: 50 } });
      
      largeRooms.forEach(room => {
        expect(room.capacity).to.be.at.least(50);
      });
    });

    it('should find rooms by floor', async () => {
      const firstFloor = await Room.find({ floor: '1' });
      
      firstFloor.forEach(room => {
        expect(room.floor).to.equal('1');
      });
    });
  });

  describe('Room Updates', () => {
    let room;

    beforeEach(async () => {
      room = await Room.create(validRoom);
    });

    it('should update room availability', async () => {
      room.isAvailable = false;
      await room.save();

      const updatedRoom = await Room.findById(room._id);
      expect(updatedRoom.isAvailable).to.equal(false);
    });

    it('should update room amenities', async () => {
      room.amenities.push('Smart Board');
      await room.save();

      const updatedRoom = await Room.findById(room._id);
      expect(updatedRoom.amenities).to.include('Smart Board');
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
        block: 'Block A',
        floor: '9',
        type: 'Lab',
        capacity: 30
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
        block: 'Block B',
        type: 'Lab',
        isAvailable: true
      });
      
      filtered.forEach(room => {
        expect(room.block).to.equal('Block B');
        expect(room.type).to.equal('Lab');
        expect(room.isAvailable).to.equal(true);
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

    it('should find rooms with specific amenity', async () => {
      const withProjector = await Room.find({ 
        amenities: { $in: ['Projector'] } 
      });
      
      withProjector.forEach(room => {
        expect(room.amenities).to.include('Projector');
      });
    });
  });
});
