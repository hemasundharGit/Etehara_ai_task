const express = require('express');
const { login, me, signup } = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');
const { validateRequest } = require('../middleware/validate');
const { loginValidation, signupValidation } = require('../validations/authValidation');

const router = express.Router();

router.post('/signup', signupValidation, validateRequest, signup);
router.post('/login', loginValidation, validateRequest, login);
router.get('/me', authenticateToken, me);

module.exports = router;
