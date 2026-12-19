const mongoose = require('mongoose');

const notFound = (req, res, next) => {
  res.status(404).json({
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

// Centralized error handler so the API returns consistent JSON errors.
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  // Mongoose validation errors
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: 'Validation failed', details });
  }

  // Invalid ObjectId (e.g. /api/tasks/not-an-id)
  if (err instanceof mongoose.Error.CastError && err.path === '_id') {
    return res.status(400).json({ message: 'Invalid task ID' });
  }

  // Bad JSON body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON request body' });
  }

  const status = err.statusCode || 500;
  const message = status === 500 ? 'Internal server error' : err.message;

  if (status === 500) {
    console.error('Unhandled error:', err);
  }

  return res.status(status).json({ message });
};

module.exports = { notFound, errorHandler };
