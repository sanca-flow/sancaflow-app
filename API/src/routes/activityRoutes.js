const express = require('express');
const controller = require('../controllers/activityController');
const {
  authenticate,
  authorize,
} = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const validator = require('../validators/activityValidator');
const asyncHandler = require('../utils/asyncHandler');

const {sendStoredImage} = require('../utils/storedImage');
const {pool} = require('../config/database');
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
router.get('/:id/image', validate(validator.image), asyncHandler(async (req, res) => {
  const result = await pool.query('SELECT image_url FROM activities WHERE id = $1', [req.params.id]);
  sendStoredImage(res, result.rows[0]?.image_url, true);
}));
router.post(
  '/',
  authenticate,
  authorize('institution'),
  express.json({ limit: '28mb', strict: true }),
  validate(validator.create),
  asyncHandler(controller.store),
);
router.patch(
  '/:id',
  authenticate,
  authorize('institution'),
  express.json({ limit: '28mb', strict: true }),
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
