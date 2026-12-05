const express = require('express');
const rateLimit = require('express-rate-limit');
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  changePasswordSchema,
} = require('../validators/authValidator');

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again in 15 minutes.',
  },
});

router.post('/register', authLimiter, validate(registerSchema, 'body'), authController.register);
router.post('/login', authLimiter, validate(loginSchema, 'body'), authController.login);

router.get('/me', authenticate, authController.getMe);
router.put('/me', authenticate, validate(updateProfileSchema, 'body'), authController.updateMe);
router.put(
  '/me/password',
  authenticate,
  validate(changePasswordSchema, 'body'),
  authController.changePassword
);

module.exports = router;

