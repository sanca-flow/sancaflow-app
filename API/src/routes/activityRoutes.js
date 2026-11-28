const express = require('express');
const controller = require('../controllers/activityController');
const {
  authenticate,
  authorize,
} = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const validator = require('../validators/activityValidator');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get(
  '/',
  validate(validator.list),
  asyncHandler(controller.index),
);
router.get(
  '/:id',
  validate(validator.show),
  asyncHandler(controller.show),
);
router.post(
  '/',
  authenticate,
  authorize('institution'),
  validate(validator.create),
  asyncHandler(controller.store),
);
router.patch(
  '/:id',
  authenticate,
  authorize('institution'),
  validate(validator.update),
  asyncHandler(controller.update),
);
router.delete(
  '/:id',
  authenticate,
  authorize('institution'),
  validate(validator.show),
  asyncHandler(controller.destroy),
);

module.exports = router;
