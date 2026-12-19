const express = require('express');
const {
  getTasks,
  getTaskStats,
  getTaskById,
  createTask,
  updateTask,
  patchTask,
  deleteTask,
} = require('../controllers/taskController');

const router = express.Router();

router.get('/stats', getTaskStats);
router.get('/', getTasks);
router.get('/:id', getTaskById);
router.post('/', createTask);
router.put('/:id', updateTask);
router.patch('/:id', patchTask);
router.delete('/:id', deleteTask);

module.exports = router;
