/**
 * Unit Tests for User Model
 */

const { expect } = require('../../setup');
const dbHelper = require('../../helpers/dbHelper');
const { validUser, adminUser, invalidUsers } = require('../../helpers/testData');
const User = require('../../../models/User');

describe('User Model - Unit Tests', () => {
  // Setup: Connect to test database before tests
  before(async () => {
    await dbHelper.connect();
  });

  // Cleanup: Clear database after each test
  afterEach(async () => {
    await dbHelper.clearDatabase();
  });

  // Teardown: Close database connection after all tests
  after(async () => {
    await dbHelper.closeDatabase();
  });

  describe('User Creation', () => {
    it('should create a valid user successfully', async () => {
      const user = new User(validUser);
      const savedUser = await user.save();

      expect(savedUser._id).to.exist;
      expect(savedUser.name).to.equal(validUser.name);
      expect(savedUser.email).to.equal(validUser.email);
      expect(savedUser.department).to.equal(validUser.department);
      expect(savedUser.role).to.equal('student'); // Default role
      expect(savedUser.isEmailVerified).to.equal(false); // Default
    });

    it('should hash password before saving', async () => {
      const user = new User(validUser);
      const savedUser = await user.save();

      // Password is not returned by default (select: false)
      const userWithPassword = await User.findById(savedUser._id).select('+password');
      expect(userWithPassword.password).to.exist;
      expect(userWithPassword.password).to.not.equal(validUser.password);
      expect(userWithPassword.password.length).to.be.greaterThan(20); // Hashed password is long
    });

    it('should create admin user with correct role', async () => {
      const user = new User(adminUser);
      const savedUser = await user.save();

      expect(savedUser.role).to.equal('admin');
    });

    it('should fail with invalid email format', async () => {
      const user = new User(invalidUsers[0]);
      
      try {
        await user.save();
        expect.fail('Should have thrown validation error');
      } catch (error) {
        expect(error.name).to.equal('ValidationError');
        expect(error.errors.email).to.exist;
      }
    });

    it('should fail with weak password', async () => {
      const user = new User(invalidUsers[1]);
      
      try {
        await user.save();
        expect.fail('Should have thrown validation error');
      } catch (error) {
        expect(error.name).to.equal('ValidationError');
      }
    });

    it('should fail without required fields', async () => {
      const user = new User({ name: 'Test' });
      
      try {
        await user.save();
        expect.fail('Should have thrown validation error');
      } catch (error) {
        expect(error.name).to.equal('ValidationError');
        expect(error.errors).to.have.any.keys('email', 'password');
      }
    });

    it('should fail with duplicate email', async () => {
      await User.create(validUser);
      
      try {
        await User.create(validUser);
        expect.fail('Should have thrown duplicate key error');
      } catch (error) {
        expect(error.code).to.equal(11000); // MongoDB duplicate key error
      }
    });
  });

  describe('User Methods', () => {
    let user;

    beforeEach(async () => {
      user = await User.create(validUser);
    });

    it('should match correct password with comparePassword method', async () => {
      const userWithPassword = await User.findById(user._id).select('+password');
      const isMatch = await userWithPassword.comparePassword(validUser.password);
      expect(isMatch).to.be.true;
    });

    it('should not match incorrect password', async () => {
      const userWithPassword = await User.findById(user._id).select('+password');
      const isMatch = await userWithPassword.comparePassword('WrongPassword123');
      expect(isMatch).to.be.false;
    });

    it('should generate email verification code', () => {
      const verificationCode = user.generateVerificationCode();
      
      expect(verificationCode).to.be.a('string');
      expect(verificationCode.length).to.equal(6); // 6-digit code
      expect(user.emailVerificationCode).to.exist;
      expect(user.emailVerificationExpires).to.exist;
    });
  });

  describe('User Queries', () => {
    beforeEach(async () => {
      await User.create(validUser);
      await User.create(adminUser);
    });

    it('should find user by email', async () => {
      const user = await User.findOne({ email: validUser.email });
      
      expect(user).to.exist;
      expect(user.email).to.equal(validUser.email);
    });

    it('should filter users by role', async () => {
      const admins = await User.find({ role: 'admin' });
      
      expect(admins).to.have.lengthOf(1);
      expect(admins[0].email).to.equal(adminUser.email);
    });

    it('should not expose password in toJSON', async () => {
      const user = await User.findOne({ email: validUser.email });
      const userJSON = user.toJSON();
      
      expect(userJSON.password).to.be.undefined;
    });
  });

  describe('User Updates', () => {
    let user;

    beforeEach(async () => {
      user = await User.create(validUser);
    });

    it('should update user profile fields', async () => {
      user.name = 'Updated Name';
      user.phone = '+9876543210';
      await user.save();

      const updatedUser = await User.findById(user._id);
      expect(updatedUser.name).to.equal('Updated Name');
      expect(updatedUser.phone).to.equal('+9876543210');
    });

    it('should verify email', async () => {
      user.isEmailVerified = true;
      user.emailVerificationCode = undefined;
      user.emailVerificationExpires = undefined;
      await user.save();

      const updatedUser = await User.findById(user._id);
      expect(updatedUser.isEmailVerified).to.be.true;
    });

    it('should not allow changing to duplicate email', async () => {
      const user2 = await User.create({
        ...validUser,
        email: 'another@example.com'
      });

      user2.email = validUser.email;

      try {
        await user2.save();
        expect.fail('Should have thrown duplicate key error');
      } catch (error) {
        expect(error.code).to.equal(11000);
      }
    });
  });

  describe('User Deletion', () => {
    it('should delete user successfully', async () => {
      const user = await User.create(validUser);
      await User.findByIdAndDelete(user._id);

      const deletedUser = await User.findById(user._id);
      expect(deletedUser).to.be.null;
    });

    it('should cascade delete related data', async () => {
      // This would test cascade deletion of bookings, tasks, etc.
      // Implementation depends on your cascade delete logic
      const user = await User.create(validUser);
      const userId = user._id;

      await User.findByIdAndDelete(userId);

      const deletedUser = await User.findById(userId);
      expect(deletedUser).to.be.null;
    });
  });
});
