// Local development helper: starts MongoDB in memory so the API can run
// without installing MongoDB or creating an Atlas cluster.
const fs = require('fs');
const path = require('path');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');

const cachedBinary = path.join(
  __dirname,
  '..',
  'node_modules',
  '.cache',
  'mongodb-memory-server',
  'mongod-x64-win32-8.3.16.exe'
);

if (fs.existsSync(cachedBinary) && !process.env.MONGOMS_SYSTEM_BINARY) {
  process.env.MONGOMS_SYSTEM_BINARY = cachedBinary;
}

const start = async () => {
  const mongo = await MongoMemoryServer.create();
  process.env.MONGODB_URI = mongo.getUri('taskpilot');
  process.env.CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
  process.env.PORT = process.env.PORT || '5000';

  await mongoose.connect(process.env.MONGODB_URI);

  const Task = require('../models/Task');
  const count = await Task.countDocuments();

  if (count === 0 && process.env.SEED_SAMPLE_TASKS !== 'false') {
    const day = 24 * 60 * 60 * 1000;
    const now = Date.now();

    await Task.insertMany([
      {
        title: 'Finalize sprint demo script',
        description: 'Polish the walkthrough and rehearse the happy path.',
        status: 'in_progress',
        priority: 'high',
        category: 'Work',
        dueDate: new Date(now + day),
      },
      {
        title: 'Review pull requests',
        description: 'Check the pending feedback and merge after tests pass.',
        status: 'todo',
        priority: 'medium',
        category: 'Work',
        dueDate: new Date(now + 2 * day),
      },
      {
        title: 'Update portfolio case study',
        description: 'Add the MERN assessment project write-up.',
        status: 'todo',
        priority: 'low',
        category: 'Personal',
        dueDate: new Date(now + 5 * day),
      },
      {
        title: 'Submit expense report',
        description: 'Attach receipts for this month.',
        status: 'done',
        priority: 'medium',
        category: 'Work',
        dueDate: new Date(now - day),
      },
    ]);

    console.log('Seeded sample tasks.');
  }

  const app = require('../index');
  const port = Number(process.env.PORT);

  app.listen(port, () => {
    console.log(`MongoDB (in-memory) connected: ${process.env.MONGODB_URI}`);
    console.log(`Server running on http://localhost:${port}`);
    console.log('Data is temporary and resets when this process stops.');
  });
};

start().catch((error) => {
  console.error('Failed to start in-memory development server:', error);
  process.exit(1);
});
