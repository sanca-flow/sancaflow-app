const express = require('express');
const controller = require('../controllers/userController');
const { authenticate } = require('../middleware/authenticate');
const validate = require('../middleware/validate');
const validator = require('../validators/userValidator');
const asyncHandler = require('../utils/asyncHandler');

const {sendStoredImage} = require('../utils/storedImage');
const {pool} = require('../config/database');
const router = express.Router();

router.use(authenticate);
router.get('/me', asyncHandler(controller.show));
router.get('/me/avatar', asyncHandler(async (req, res) => {
  const result = await pool.query('SELECT avatar_url FROM users WHERE id = $1', [req.auth.userId]);
  sendStoredImage(res, result.rows[0]?.avatar_url);
}));
router.patch(
  '/me',
  express.json({ limit: '7mb', strict: true }),
  validate(validator.profile),
  asyncHandler(controller.update),
);
router.put(
  '/me/interests',
  validate(validator.interests),
  asyncHandler(controller.interests),
);

module.exports = router;
