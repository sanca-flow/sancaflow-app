const express = require('express');
const controller = require('../controllers/userController');
const { authenticate } = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const validator = require('../validators/userValidator');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticate);
router.get('/me', asyncHandler(controller.show));
router.patch(
  '/me',
  validate(validator.profile),
  asyncHandler(controller.update),
);
router.put(
  '/me/interests',
  validate(validator.interests),
  asyncHandler(controller.interests),
);

module.exports = router;
