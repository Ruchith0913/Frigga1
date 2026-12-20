const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const taskRoutes = require('./routes/taskRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

dotenv.config();

const app = express();

// Allow configuring one or more origins via comma-separated CLIENT_ORIGIN.
// Default to allowing requests so same-origin Vercel deployments and local
// development work without extra setup.
const configuredOrigin = process.env.CLIENT_ORIGIN;
const origin = configuredOrigin
  ? configuredOrigin.split(',').map((s) => s.trim()).filter(Boolean)
  : true;
app.use(cors({ origin }));
app.use(express.json({ limit: '100kb' }));

// Ensure MongoDB is connected for every request. This supports serverless
// runtimes (where the app is imported, not started with app.listen()) while
// staying a no-op when a connection already exists (local dev/tests).
let dbReady;
const ensureDB = async () => {
  if (mongoose.connection.readyState === 1) return;
  if (!dbReady) {
    dbReady = connectDB().catch((error) => {
      // Allow the next request to retry if the initial connection fails.
      dbReady = null;
      throw error;
    });
  }
  return dbReady;
};

app.use(async (req, res, next) => {
  try {
    await ensureDB();
    next();
  } catch (error) {
    next(error);
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'TaskPilot API is running' });
});

app.use('/api/tasks', taskRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// `app` is exported so tests can start the API without binding a port.
// The server only starts automatically when this file is run directly.
if (require.main === module) {
  const startServer = async () => {
    try {
      await ensureDB();
      app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
      });
    } catch (error) {
      console.error('Failed to start server:', error.message);
      process.exit(1);
    }
  };

  startServer();
}

module.exports = app;
