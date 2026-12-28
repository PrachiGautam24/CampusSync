/**
 * Integration Tests for Tasks API (Help Hub)
 */

const { expect, chai } = require('../setup');
const dbHelper = require('../helpers/dbHelper');
const { validUser, validTask } = require('../helpers/testData');
const app = require('../../server');
const Task = require('../../models/Task');

describe('Tasks API - Integration Tests', () => {
  let request;
  let userToken, userId;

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
  });

  afterEach(async () => {
    await dbHelper.clearDatabase();
  });

  after(async () => {
    request.close();
    await dbHelper.closeDatabase();
  });

  describe('POST /api/tasks', () => {
    it('should create task successfully', async () => {
      const res = await request
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send(validTask);

      expect(res).to.have.status(201);
      expect(res.body).to.have.property('success', true);
      expect(res.body.task).to.have.property('title', validTask.title);
      expect(res.body.task).to.have.property('status', 'Open');
    });

    it('should fail without authentication', async () => {
      const res = await request
        .post('/api/tasks')
        .send(validTask);

      expect(res).to.have.status(401);
      expect(res.body).to.have.property('success', false);
    });

    it('should fail with invalid category', async () => {
      const res = await request
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          ...validTask,
          category: 'Invalid Category'
        });

      expect(res).to.have.status(400);
      expect(res.body).to.have.property('success', false);
    });

    it('should fail with invalid priority', async () => {
      const res = await request
        .post('/api/tasks')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          ...validTask,
          priority: 'Invalid Priority'
        });

      expect(res).to.have.status(400);
      expect(res.body).to.have.property('success', false);
    });
  });

  describe('GET /api/tasks', () => {
    beforeEach(async () => {
      // Create multiple tasks
      await Task.create({
        ...validTask,
        createdBy: userId,
        status: 'Open'
      });

      await Task.create({
        ...validTask,
        title: 'Another Task',
        category: 'Maintenance',
        createdBy: userId,
        status: 'In Progress'
      });
    });

    it('should get all tasks', async () => {
      const res = await request.get('/api/tasks');

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);
      expect(res.body.tasks).to.be.an('array');
      expect(res.body.count).to.equal(2);
    });

    it('should filter tasks by category', async () => {
      const res = await request
        .get('/api/tasks')
        .query({ category: 'Technical' });

      expect(res).to.have.status(200);
      res.body.tasks.forEach(task => {
        expect(task.category).to.equal('Technical');
      });
    });

    it('should filter tasks by status', async () => {
      const res = await request
        .get('/api/tasks')
        .query({ status: 'Open' });

      expect(res).to.have.status(200);
      res.body.tasks.forEach(task => {
        expect(task.status).to.equal('Open');
      });
    });

    it('should filter tasks by priority', async () => {
      const res = await request
        .get('/api/tasks')
        .query({ priority: 'Medium' });

      expect(res).to.have.status(200);
      res.body.tasks.forEach(task => {
        expect(task.priority).to.equal('Medium');
      });
    });
  });

  describe('GET /api/tasks/my-tasks', () => {
    beforeEach(async () => {
      // Create task created by user
      await Task.create({
        ...validTask,
        createdBy: userId
      });

      // Create task assigned to user
      const task2 = await Task.create({
        ...validTask,
        title: 'Assigned Task',
        createdBy: userId
      });
      task2.assignedTo = userId;
      task2.status = 'In Progress';
      await task2.save();
    });

    it('should get user tasks', async () => {
      const res = await request
        .get('/api/tasks/my-tasks')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);
      expect(res.body.tasks).to.be.an('array');
    });

    it('should fail without authentication', async () => {
      const res = await request.get('/api/tasks/my-tasks');

      expect(res).to.have.status(401);
      expect(res.body).to.have.property('success', false);
    });
  });

  describe('GET /api/tasks/:id', () => {
    let taskId;

    beforeEach(async () => {
      const task = await Task.create({
        ...validTask,
        createdBy: userId
      });
      taskId = task._id;
    });

    it('should get task by ID', async () => {
      const res = await request.get(`/api/tasks/${taskId}`);

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);
      expect(res.body.task._id).to.equal(taskId.toString());
    });

    it('should return 404 for non-existent task', async () => {
      const fakeId = '507f1f77bcf86cd799439011';
      const res = await request.get(`/api/tasks/${fakeId}`);

      expect(res).to.have.status(404);
      expect(res.body).to.have.property('success', false);
    });
  });

  describe('PUT /api/tasks/:id', () => {
    let taskId;

    beforeEach(async () => {
      const task = await Task.create({
        ...validTask,
        createdBy: userId
      });
      taskId = task._id;
    });

    it('should update task', async () => {
      const res = await request
        .put(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ priority: 'High' });

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);
      expect(res.body.task.priority).to.equal('High');
    });

    it('should fail without authentication', async () => {
      const res = await request
        .put(`/api/tasks/${taskId}`)
        .send({ priority: 'High' });

      expect(res).to.have.status(401);
      expect(res.body).to.have.property('success', false);
    });
  });

  describe('POST /api/tasks/:id/accept', () => {
    let taskId;

    beforeEach(async () => {
      const task = await Task.create({
        ...validTask,
        createdBy: userId
      });
      taskId = task._id;
    });

    it('should accept task', async () => {
      const res = await request
        .post(`/api/tasks/${taskId}/accept`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);
      expect(res.body.task.status).to.equal('In Progress');
      expect(res.body.task.assignedTo).to.equal(userId.toString());
    });

    it('should fail if already assigned', async () => {
      // Accept once
      await request
        .post(`/api/tasks/${taskId}/accept`)
        .set('Authorization', `Bearer ${userToken}`);

      // Try to accept again
      const res = await request
        .post(`/api/tasks/${taskId}/accept`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res).to.have.status(400);
      expect(res.body).to.have.property('success', false);
      expect(res.body.message).to.include('already assigned');
    });
  });

  describe('POST /api/tasks/:id/complete', () => {
    let taskId;

    beforeEach(async () => {
      const task = await Task.create({
        ...validTask,
        createdBy: userId,
        assignedTo: userId,
        status: 'In Progress'
      });
      taskId = task._id;
    });

    it('should complete task', async () => {
      const res = await request
        .post(`/api/tasks/${taskId}/complete`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ completionNotes: 'Task completed successfully' });

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);
      expect(res.body.task.status).to.equal('Completed');
      expect(res.body.task.completionNotes).to.equal('Task completed successfully');
      expect(res.body.task.completedAt).to.exist;
    });

    it('should fail if not assigned to user', async () => {
      // Create another task not assigned to user
      const task2 = await Task.create({
        ...validTask,
        title: 'Other Task',
        createdBy: userId
      });

      const res = await request
        .post(`/api/tasks/${task2._id}/complete`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ completionNotes: 'Done' });

      expect(res).to.have.status(403);
      expect(res.body).to.have.property('success', false);
    });
  });

  describe('POST /api/tasks/:id/comments', () => {
    let taskId;

    beforeEach(async () => {
      const task = await Task.create({
        ...validTask,
        createdBy: userId
      });
      taskId = task._id;
    });

    it('should add comment to task', async () => {
      const res = await request
        .post(`/api/tasks/${taskId}/comments`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ comment: 'This is a test comment' });

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);
      expect(res.body.task.comments).to.have.lengthOf(1);
      expect(res.body.task.comments[0].text).to.equal('This is a test comment');
    });

    it('should fail without authentication', async () => {
      const res = await request
        .post(`/api/tasks/${taskId}/comments`)
        .send({ comment: 'Test comment' });

      expect(res).to.have.status(401);
      expect(res.body).to.have.property('success', false);
    });
  });

  describe('DELETE /api/tasks/:id', () => {
    let taskId;

    beforeEach(async () => {
      const task = await Task.create({
        ...validTask,
        createdBy: userId
      });
      taskId = task._id;
    });

    it('should delete task', async () => {
      const res = await request
        .delete(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(res).to.have.status(200);
      expect(res.body).to.have.property('success', true);

      // Verify deletion
      const deletedTask = await Task.findById(taskId);
      expect(deletedTask).to.be.null;
    });

    it('should fail to delete if not creator', async () => {
      // Create another user
      const anotherUser = await request
        .post('/api/auth/signup')
        .send({
          ...validUser,
          email: 'another@example.com',
          studentId: 'STU999'
        });

      const res = await request
        .delete(`/api/tasks/${taskId}`)
        .set('Authorization', `Bearer ${anotherUser.body.token}`);

      expect(res).to.have.status(403);
      expect(res.body).to.have.property('success', false);
    });
  });
});
