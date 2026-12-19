const test = require('node:test');
const assert = require('node:assert/strict');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const request = require('supertest');

// Set before requiring app so dotenv doesn't override values.
process.env.MONGODB_URI = 'mongodb://127.0.0.1:27017/taskpilot-test';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';

const app = require('../index.js');

let mongoServer;

test.before(async () => {
  mongoServer = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongoServer.getUri('taskpilot-test');
  await mongoose.connect(process.env.MONGODB_URI);
});

test.after(async () => {
  await mongoose.disconnect();
  if (mongoServer) await mongoServer.stop();
});

test.beforeEach(async () => {
  await mongoose.connection.db.dropDatabase();
});

test('GET /api/health returns ok', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
});

const validTask = {
  title: 'Prepare demo',
  description: 'Slides and run-through',
  status: 'todo',
  priority: 'high',
  category: 'Work',
  dueDate: '2099-01-31',
};

test('create -> list -> get -> update -> delete workflow', async () => {
  const created = await request(app).post('/api/tasks').send(validTask).expect(201);
  assert.equal(created.body.title, validTask.title);
  assert.equal(created.body.status, 'todo');
  const id = created.body._id;

  const listed = await request(app).get('/api/tasks').expect(200);
  assert.equal(listed.body.length, 1);
  assert.equal(listed.body[0].title, validTask.title);

  const fetched = await request(app).get(`/api/tasks/${id}`).expect(200);
  assert.equal(fetched.body._id, id);

  const patched = await request(app).patch(`/api/tasks/${id}`).send({ status: 'in_progress' }).expect(200);
  assert.equal(patched.body.status, 'in_progress');

  const updated = await request(app).put(`/api/tasks/${id}`).send({ ...validTask, title: 'Prepare final demo' }).expect(200);
  assert.equal(updated.body.title, 'Prepare final demo');

  const deleted = await request(app).delete(`/api/tasks/${id}`).expect(200);
  assert.equal(deleted.body.id, id);

  const after = await request(app).get('/api/tasks').expect(200);
  assert.equal(after.body.length, 0);
});

test('validates create payload', async () => {
  const missingTitle = await request(app).post('/api/tasks').send({ description: 'no title' }).expect(400);
  assert.equal(missingTitle.body.message, 'Title is required');

  const shortTitle = await request(app).post('/api/tasks').send({ ...validTask, title: 'ab' }).expect(400);
  assert.match(shortTitle.body.message, /Validation failed/);

  const badEnum = await request(app).post('/api/tasks').send({ ...validTask, status: 'unknown' }).expect(400);
  assert.match(badEnum.body.message, /Validation failed/);

  const badDate = await request(app).post('/api/tasks').send({ ...validTask, dueDate: 'not-a-date' }).expect(400);
  assert.match(badDate.body.message, /dueDate/);
});

test('rejects invalid IDs and missing tasks', async () => {
  await request(app).get('/api/tasks/not-an-id').expect(400);
  await request(app).get('/api/tasks/507f1f77bcf86cd799439011').expect(404);
  await request(app).patch('/api/tasks/507f1f77bcf86cd799439011').send({ status: 'done' }).expect(404);
  await request(app).delete('/api/tasks/507f1f77bcf86cd799439011').expect(404);
});

test('search, filters, sort, and stats work', async () => {
  const now = new Date();
  const past = new Date(now);
  past.setDate(past.getDate() - 5);
  const soon = new Date(now);
  soon.setDate(soon.getDate() + 2);

  await request(app).post('/api/tasks').send({ ...validTask, title: 'Alpha task', status: 'todo', priority: 'high', category: 'Work', dueDate: past.toISOString() }).expect(201);
  await request(app).post('/api/tasks').send({ ...validTask, title: 'Beta task', status: 'in_progress', priority: 'low', category: 'Personal', dueDate: soon.toISOString() }).expect(201);
  await request(app).post('/api/tasks').send({ ...validTask, title: 'Gamma task', status: 'in_progress', priority: 'medium', category: 'Work', dueDate: null }).expect(201);

  const search = await request(app).get('/api/tasks?search=alpha').expect(200);
  assert.equal(search.body.length, 1);
  assert.equal(search.body[0].title, 'Alpha task');

  const statusFilter = await request(app).get('/api/tasks?status=in_progress').expect(200);
  assert.equal(statusFilter.body.length, 2);
  assert.ok(statusFilter.body.some((task) => task.title === 'Beta task'));

  const priorityFilter = await request(app).get('/api/tasks?priority=high').expect(200);
  assert.equal(priorityFilter.body.length, 1);

  const categoryFilter = await request(app).get('/api/tasks?category=work').expect(200);
  assert.equal(categoryFilter.body.length, 2);

  const regexSafeSearch = await request(app).get('/api/tasks?search=%5B').expect(200);
  assert.equal(regexSafeSearch.body.length, 0);

  const sorted = await request(app).get('/api/tasks?sort=dueDate').expect(200);
  assert.ok(sorted.body[0].dueDate !== null, 'due date tasks come first when sorting by dueDate');

  const stats = await request(app).get('/api/tasks/stats').expect(200);
  assert.equal(stats.body.total, 3);
  assert.equal(stats.body.todo, 1);
  assert.equal(stats.body.inProgress, 2);
  assert.equal(stats.body.done, 0);
  assert.equal(stats.body.overdue, 1);
  assert.equal(stats.body.dueSoon, 1);

  await request(app).get('/api/tasks?status=unknown').expect(400);
  await request(app).get('/api/tasks?priority=unknown').expect(400);
});

test('rejects empty PATCH payload', async () => {
  const created = await request(app).post('/api/tasks').send(validTask).expect(201);
  const patched = await request(app).patch(`/api/tasks/${created.body._id}`).send({ unknown: 'x' }).expect(400);
  assert.match(patched.body.message, /No valid fields/);
});

test('404 for unknown routes', async () => {
  const res = await request(app).get('/api/does-not-exist').expect(404);
  assert.match(res.body.message, /Route not found/);
});
