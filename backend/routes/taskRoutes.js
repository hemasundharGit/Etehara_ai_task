const express = require('express');
const {
  createTask,
  deleteTask,
  getTask,
  listTasks,
  myTasks,
  overdueTasks,
  updateTask
} = require('../controllers/taskController');
const { authenticateToken } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');
const { validateRequest } = require('../middleware/validate');
const { createTaskValidation, listTasksValidation, taskIdParam, updateTaskValidation } = require('../validations/taskValidation');

const router = express.Router();

router.use(authenticateToken);

router.get('/', listTasksValidation, validateRequest, listTasks);
router.post('/', requireRole('admin'), createTaskValidation, validateRequest, createTask);
router.get('/my-tasks', myTasks);
router.get('/overdue', overdueTasks);
router.get('/:id', taskIdParam, validateRequest, getTask);
router.put('/:id', updateTaskValidation, validateRequest, updateTask);
router.delete('/:id', requireRole('admin'), taskIdParam, validateRequest, deleteTask);

module.exports = router;
