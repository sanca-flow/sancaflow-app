const express = require('express');
const rateLimit = require('express-rate-limit');
const controller = require('../controllers/authController');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/authenticate');
const validator = require('../validators/authValidator');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    error: {
      code: 'RATE_LIMITED',
      message: 'Muitas tentativas. Tente novamente mais tarde.',
    },
  },
});

router.post(
  '/register',
  authLimiter,
  express.json({ limit: '7mb', strict: true }),
  validate(validator.register),
  asyncHandler(controller.register),
);
router.post(
  '/login',
  authLimiter,
  validate(validator.login),
  asyncHandler(controller.login),
);
router.post('/institution/login', authLimiter, validate(validator.login), asyncHandler(controller.institutionLogin));
router.get('/me', authenticate, asyncHandler(controller.me));
router.post(
  '/forgot-password',
  authLimiter,
  validate(validator.forgotPassword),
  asyncHandler(controller.forgotPassword),
);
router.post(
  '/reset-password',
  authLimiter,
  validate(validator.resetPassword),
  asyncHandler(controller.resetPassword),
);

module.exports = router;
