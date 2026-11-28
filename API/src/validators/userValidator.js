const { z } = require('zod');
const avatarUrl = require('./avatarValidator').avatarUrl;

const profile = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(120).optional(),
    email: z
      .string()
      .trim()
      .email()
      .max(254)
      .transform((value) => value.toLowerCase())
      .optional(),
    phone: z.string().trim().max(30).nullable().optional(),
    address: z.string().trim().max(255).nullable().optional(),
    responsibleName: z.string().trim().max(120).nullable().optional(),
    avatarUrl: avatarUrl.nullable().optional(),
    locationLabel: z.string().trim().max(120).optional(),
    notificationsEnabled: z.boolean().optional(),
  }).strict().refine((body) => Object.keys(body).length > 0),
  params: z.object({}),
  query: z.object({}),
});

const interests = z.object({
  body: z.object({
    categories: z.array(z.string().trim().min(1).max(40)).max(30),
  }).strict(),
  params: z.object({}),
  query: z.object({}),
});

module.exports = { profile, interests };
