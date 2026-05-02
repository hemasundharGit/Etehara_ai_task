const { body, param } = require('express-validator');

const projectIdParam = [param('id').isInt({ min: 1 }).withMessage('Project id must be a positive integer.')];

const createProjectValidation = [
  body('name').trim().notEmpty().withMessage('Project name is required.').isLength({ max: 160 }).withMessage('Project name is too long.'),
  body('description').optional({ nullable: true }).trim().isLength({ max: 3000 }).withMessage('Description is too long.'),
  body('status').optional().isIn(['active', 'archived']).withMessage('Status must be active or archived.')
];

const updateProjectValidation = [
  ...projectIdParam,
  body('name').optional().trim().notEmpty().withMessage('Project name cannot be empty.').isLength({ max: 160 }).withMessage('Project name is too long.'),
  body('description').optional({ nullable: true }).trim().isLength({ max: 3000 }).withMessage('Description is too long.'),
  body('status').optional().isIn(['active', 'archived']).withMessage('Status must be active or archived.')
];

const memberValidation = [
  ...projectIdParam,
  body('userId').isInt({ min: 1 }).withMessage('User id must be a positive integer.'),
  body('role').optional().isIn(['admin', 'member']).withMessage('Role must be admin or member.')
];

const memberIdParam = [
  ...projectIdParam,
  param('userId').isInt({ min: 1 }).withMessage('User id must be a positive integer.')
];

module.exports = {
  projectIdParam,
  createProjectValidation,
  updateProjectValidation,
  memberValidation,
  memberIdParam
};
