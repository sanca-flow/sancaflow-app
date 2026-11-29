const express = require('express');
const { z } = require('zod');
const controller = require('../controllers/institutionController');
const activities = require('../controllers/activityController');
const validate = require('../middleware/validate');
const activitySchema = require('../validators/activityValidator');
const { authenticate, authorize } = require('../middleware/authenticate');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticate, authorize('institution'));
router.get('/dashboard', asyncHandler(controller.dashboard));
router.get('/activities', validate(activitySchema.list), asyncHandler(controller.activities));

const json = express.json({ limit: '28mb', strict: true });
const eventType = z.literal('Atividades').optional();
router.post('/activities', json, validate(activitySchema.create.extend({
  body: activitySchema.create.shape.body.extend({ type: eventType }),
})), asyncHandler(activities.store));
router.patch('/activities/:id', json, validate(activitySchema.update.refine(
  ({ body }) => body.type === undefined || body.type === 'Atividades',
)), asyncHandler(controller.requireOwnedActivity), asyncHandler(activities.update));
router.delete('/activities/:id', validate(activitySchema.show),
  asyncHandler(controller.requireOwnedActivity), asyncHandler(activities.destroy));

module.exports = router;
