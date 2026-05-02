const { body } = require('express-validator');
const { User } = require('../models');

const signupValidation = [
  body('name').trim().notEmpty().withMessage('Name is required.').isLength({ max: 120 }).withMessage('Name is too long.'),
  body('email')
    .trim()
    .isEmail()
    .withMessage('A valid email is required.')
    .normalizeEmail()
    .custom(async (email) => {
      const existingUser = await User.scope('withPassword').findOne({ where: { email } });
      if (existingUser) {
        throw new Error('Email is already registered.');
      }
      return true;
    }),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters.'),
  body('role').optional().isIn(['admin', 'member']).withMessage('Role must be admin or member.')
];

const loginValidation = [
  body('email').trim().isEmail().withMessage('A valid email is required.').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required.')
];

module.exports = {
  signupValidation,
  loginValidation
};
