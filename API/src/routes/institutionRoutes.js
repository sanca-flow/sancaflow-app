const express = require('express');
const controller = require('../controllers/institutionController');
const { authenticate, authorize } = require('../middleware/authenticate');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticate, authorize('institution'));
router.get('/dashboard', asyncHandler(controller.dashboard));

module.exports = router;
