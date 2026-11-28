const { z } = require('zod');
const avatarUrl = require('./avatarValidator').avatarUrl;

const email = z
  .string()
  .trim()
  .email()
  .max(254)
  .transform((value) => value.toLowerCase());
const password = z.string().min(8).max(72);

const register = z.object({
  body: z.object({
    name: z.string().trim().min(2).max(120),
    email,
    password,
    role: z.enum(['participant', 'institution']),
    phone: z.string().trim().max(30).optional(),
    document: z.string().trim().max(30).optional(),
    address: z.string().trim().max(255).optional(),
    responsibleName: z.string().trim().max(120).optional(),
    avatarUrl: avatarUrl.optional(),
  }).strict(),
  params: z.object({}),
  query: z.object({}),
});

const login = z.object({
  body: z.object({
    email,
    password: z.string().min(1).max(72),
  }).strict(),
  params: z.object({}),
  query: z.object({}),
});

const forgotPassword = z.object({
  body: z.object({ email }).strict(),
  params: z.object({}),
  query: z.object({}),
});

const resetPassword = z.object({
  body: z.object({
    token: z.string().min(32).max(200),
    password,
  }).strict(),
  params: z.object({}),
  query: z.object({}),
});

module.exports = { register, login, forgotPassword, resetPassword };
