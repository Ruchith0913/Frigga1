const mongoose = require('mongoose');
const Task = require('../models/Task');
const { TASK_STATUSES, TASK_PRIORITIES } = require('../models/Task');
const asyncHandler = require('../middleware/asyncHandler');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const parseDueDate = (value) => {
  if (value === undefined) return undefined; // not provided
  if (value === null || value === '') return null; // explicit clear

  // <input type="date"> sends YYYY-MM-DD. Parse that as a local calendar date
  // instead of UTC midnight, which can shift the date in negative time zones.
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.exec(String(value));
  const date = dateOnly
    ? new Date(`${value}T00:00:00`)
    : new Date(value);

  if (Number.isNaN(date.getTime())) {
    const err = new Error('dueDate must be a valid date (YYYY-MM-DD or ISO date)');
    err.statusCode = 400;
    throw err;
  }
  return date;
};

// Escape user-supplied text so it cannot be interpreted as a regex pattern.
const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const pickTaskFields = (body, { partial = false } = {}) => {
  const data = {};
  const has = (key) => Object.prototype.hasOwnProperty.call(body, key);

  if (!partial || has('title')) data.title = typeof body.title === 'string' ? body.title.trim() : body.title;
  if (!partial || has('description')) data.description = typeof body.description === 'string' ? body.description.trim() : body.description;
  if (!partial || has('status')) data.status = body.status;
  if (!partial || has('priority')) data.priority = body.priority;
  if (!partial || has('category')) data.category = typeof body.category === 'string' ? body.category.trim() : body.category;
  if (!partial || has('dueDate')) data.dueDate = parseDueDate(body.dueDate);

  // Remove undefined entries so partial updates don't overwrite with undefined.
  Object.keys(data).forEach((key) => data[key] === undefined && delete data[key]);
  return data;
};

// GET /api/tasks
const getTasks = asyncHandler(async (req, res) => {
  const { status, priority, category, search, sort } = req.query;
  const filter = {};

  if (status) {
    if (!TASK_STATUSES.includes(status)) {
      return res.status(400).json({ message: `Invalid status. Use one of: ${TASK_STATUSES.join(', ')}` });
    }
    filter.status = status;
  }

  if (priority) {
    if (!TASK_PRIORITIES.includes(priority)) {
      return res.status(400).json({ message: `Invalid priority. Use one of: ${TASK_PRIORITIES.join(', ')}` });
    }
    filter.priority = priority;
  }

  if (category) {
    filter.category = { $regex: `^${escapeRegex(category.trim())}$`, $options: 'i' };
  }

  if (search) {
    const q = escapeRegex(String(search).trim());
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } },
      ];
    }
  }

  let query = Task.find(filter).sort({ createdAt: -1 });

  if (sort === 'dueDate') {
    // Keep tasks without a due date at the end instead of letting
    // MongoDB's natural null ordering put them first.
    query = Task.aggregate([
      { $match: filter },
      {
        $addFields: {
          hasDueDate: { $cond: [{ $ne: ['$dueDate', null] }, 1, 0] },
        },
      },
      { $sort: { hasDueDate: -1, dueDate: 1, createdAt: -1 } },
      { $project: { hasDueDate: 0 } },
    ]);
  } else if (sort === 'priority') {
    query = Task.find(filter).sort({ priority: -1, createdAt: -1 });
  } else if (sort === 'oldest') {
    query = Task.find(filter).sort({ createdAt: 1 });
  }

  const tasks = await query;
  res.json(tasks);
});

// GET /api/tasks/stats
const getTaskStats = asyncHandler(async (req, res) => {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfSoon = new Date(startOfToday);
  endOfSoon.setDate(endOfSoon.getDate() + 3); // next 3 days (inclusive of today)

  const [total, todo, inProgress, done, overdue, dueSoon] = await Promise.all([
    Task.countDocuments(),
    Task.countDocuments({ status: 'todo' }),
    Task.countDocuments({ status: 'in_progress' }),
    Task.countDocuments({ status: 'done' }),
    Task.countDocuments({ status: { $ne: 'done' }, dueDate: { $ne: null, $lt: startOfToday } }),
    Task.countDocuments({ status: { $ne: 'done' }, dueDate: { $ne: null, $gte: startOfToday, $lt: endOfSoon } }),
  ]);

  res.json({ total, todo, inProgress, done, overdue, dueSoon });
});

// GET /api/tasks/:id
const getTaskById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ message: 'Invalid task ID' });
  }

  const task = await Task.findById(id);
  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }

  res.json(task);
});

// POST /api/tasks
const createTask = asyncHandler(async (req, res) => {
  const data = pickTaskFields(req.body || {}, { partial: false });

  if (!data.title || typeof data.title !== 'string' || !data.title.trim()) {
    return res.status(400).json({ message: 'Title is required' });
  }

  const task = await Task.create(data);
  res.status(201).json(task);
});

// PUT /api/tasks/:id
const updateTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ message: 'Invalid task ID' });
  }

  const data = pickTaskFields(req.body || {}, { partial: false });
  if (!data.title || typeof data.title !== 'string' || !data.title.trim()) {
    return res.status(400).json({ message: 'Title is required' });
  }

  const task = await Task.findByIdAndUpdate(id, data, {
    returnDocument: 'after',
    runValidators: true,
  });

  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }

  res.json(task);
});

// PATCH /api/tasks/:id (partial update, useful for status toggles)
const patchTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ message: 'Invalid task ID' });
  }

  const data = pickTaskFields(req.body || {}, { partial: true });
  if (Object.keys(data).length === 0) {
    return res.status(400).json({ message: 'No valid fields provided for update' });
  }

  // If title is being updated, it cannot be empty.
  if (Object.prototype.hasOwnProperty.call(data, 'title') && !data.title) {
    return res.status(400).json({ message: 'Title cannot be empty' });
  }

  const task = await Task.findByIdAndUpdate(id, data, {
    returnDocument: 'after',
    runValidators: true,
  });

  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }

  res.json(task);
});

// DELETE /api/tasks/:id
const deleteTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!isValidId(id)) {
    return res.status(400).json({ message: 'Invalid task ID' });
  }

  const task = await Task.findByIdAndDelete(id);
  if (!task) {
    return res.status(404).json({ message: 'Task not found' });
  }

  res.json({ message: 'Task deleted successfully', id: task._id });
});

module.exports = {
  getTasks,
  getTaskStats,
  getTaskById,
  createTask,
  updateTask,
  patchTask,
  deleteTask,
};
