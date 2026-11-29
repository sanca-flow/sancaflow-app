const { z } = require('zod');
const {imageValidator} = require('./avatarValidator');
const activityImage=imageValidator(20);

const id = z.string().uuid();
const dateOnly = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((date) => {
  const parsed = new Date(`${date}T12:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
});
const activityFields = {
  title: z.string().trim().min(2).max(140),
  category: z.string().trim().min(1).max(40),
  type: z.enum(['Atividades', 'Instituições', 'Parques']).default('Atividades'),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine((date) => {
      const parsed = new Date(`${date}T12:00:00Z`);
      return (
        !Number.isNaN(parsed.getTime()) &&
        parsed.toISOString().slice(0, 10) === date
      );
    }),
  time: z.string().trim().min(1).max(80),
  address: z.string().trim().min(2).max(255),
  schedule: z.string().trim().max(180).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  capacity: z.number().int().min(0).nullable().optional(),
  minimumAge: z.number().int().min(0).max(130).nullable().optional(),
  maximumAge: z.number().int().min(0).max(130).nullable().optional(),
  imageUrl: activityImage.nullable().optional(),
  description: z.string().max(5000).default(''),
};

const show = z.object({
  body: z.object({}),
  params: z.object({ id }),
  query: z.object({}),
});

const image = show.extend({query:z.object({v:z.string().max(40).optional()})});

const create = z.object({
  body: z.object(activityFields).strict(),
  params: z.object({}),
  query: z.object({}),
});

const updateFields = Object.fromEntries(
  Object.entries(activityFields).map(([key, value]) => [key, value.optional()]),
);
const update = z.object({
  body: z.object(updateFields).strict().refine((body) => {
    return Object.keys(body).length > 0;
  }),
  params: z.object({ id }),
  query: z.object({}),
});

const list = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    page: z.coerce.number().int().min(1).optional(),
    limit: z.coerce.number().int().min(1).max(100).optional(),
    category: z.string().max(40).optional(),
    type: z.enum(['Atividades', 'Instituições', 'Parques']).optional(),
    search: z.string().max(120).optional(),
    dateFrom: dateOnly.optional(),
    dateTo: dateOnly.optional(),
    ownerId: id.optional(),
  }).strict().refine((query) => !query.dateFrom || !query.dateTo || query.dateFrom <= query.dateTo),
});

module.exports = { id, show, image, create, update, list };
