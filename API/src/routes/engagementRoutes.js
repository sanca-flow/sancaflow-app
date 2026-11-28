const express = require('express');
const controller = require('../controllers/engagementController');
const {
  authenticate,
  authorize,
} = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const validator = require('../validators/engagementValidator');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticate);
router.get(
  '/me/enrollments',
  authorize('participant'),
  asyncHandler(controller.myEnrollments),
);
router.post(
  '/:activityId/enrollments',
  authorize('participant'),
  validate(validator.activityParam),
  asyncHandler(controller.enroll),
);
router.delete(
  '/:activityId/enrollments/me',
  authorize('participant'),
  validate(validator.activityParam),
  asyncHandler(controller.cancel),
);
router.get(
  '/:activityId/reviews',
  validate(validator.reviewList),
  asyncHandler(controller.reviews),
);
router.put(
  '/:activityId/review',
  authorize('participant'),
  validate(validator.review),
  asyncHandler(controller.review),
);
router.delete(
  '/:activityId/review',
  authorize('participant'),
  validate(validator.activityParam),
  asyncHandler(controller.deleteReview),
);

module.exports = router;
