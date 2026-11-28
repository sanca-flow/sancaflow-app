const { z } = require('zod');

const id = z.string().uuid();

const activityParam = z.object({
  body: z.object({}),
  params: z.object({ activityId: id }),
  query: z.object({}),
});

const review = z.object({
  body: z.object({
    rating: z.number().int().min(1).max(5),
    comment: z.string().trim().max(1000).optional(),
  }).strict(),
  params: z.object({ activityId: id }),
  query: z.object({}),
});

const reviewList = z.object({
  body: z.object({}),
  params: z.object({ activityId: id }),
  query: z.object({
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
  }).strict(),
});

module.exports = { activityParam, review, reviewList };
