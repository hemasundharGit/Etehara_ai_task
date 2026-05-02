const { body, param, query } = require('express-validator');

const taskIdParam = [param('id').isInt({ min: 1 }).withMessage('Task id must be a positive integer.')];

const listTasksValidation = [
  query('projectId').optional().isInt({ min: 1 }).withMessage('Project id must be a positive integer.')
];

const createTaskValidation = [
  body('title').trim().notEmpty().withMessage('Task title is required.').isLength({ max: 180 }).withMessage('Task title is too long.'),
  body('description').optional({ nullable: true }).trim().isLength({ max: 4000 }).withMessage('Description is too long.'),
  body('project_id').isInt({ min: 1 }).withMessage('Project id is required.'),
  body('assigned_to').optional({ nullable: true }).isInt({ min: 1 }).withMessage('Assignee id must be a positive integer.'),
  body('status').optional().isIn(['todo', 'in_progress', 'done']).withMessage('Status must be todo, in_progress or done.'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Priority must be low, medium or high.'),
  body('due_date').optional({ nullable: true }).isISO8601().withMessage('Due date must be a valid date.')
];

const updateTaskValidation = [
  ...taskIdParam,
  body('title').optional().trim().notEmpty().withMessage('Task title cannot be empty.').isLength({ max: 180 }).withMessage('Task title is too long.'),
  body('description').optional({ nullable: true }).trim().isLength({ max: 4000 }).withMessage('Description is too long.'),
  body('assigned_to').optional({ nullable: true }).isInt({ min: 1 }).withMessage('Assignee id must be a positive integer.'),
  body('status').optional().isIn(['todo', 'in_progress', 'done']).withMessage('Status must be todo, in_progress or done.'),
  body('priority').optional().isIn(['low', 'medium', 'high']).withMessage('Priority must be low, medium or high.'),
  body('due_date').optional({ nullable: true }).isISO8601().withMessage('Due date must be a valid date.')
];

module.exports = {
  taskIdParam,
  listTasksValidation,
  createTaskValidation,
  updateTaskValidation
};
