const dotenv = require('dotenv');
const { z } = require('zod');

dotenv.config();

const optionalEnv = (schema) => z.preprocess(
  (value) => typeof value === 'string' && value.trim() === '' ? undefined : value,
  schema.optional(),
);

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1),
  DATABASE_SSL: z
    .enum(['true', 'false'])
    .default('true')
    .transform((value) => value === 'true'),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default('30d'),
  CORS_ORIGIN: z.string().default('http://localhost:8081'),
  // Set this to the number of trusted reverse proxies in front of Express.
  // Keeping it disabled by default prevents clients spoofing X-Forwarded-For.
  TRUST_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(0),
  // Institutional accounts can publish and manage public activities.
  ALLOW_INSTITUTION_SIGNUP: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  API_RATE_LIMIT_MAX: z.coerce.number().int().min(1).max(10000).default(300),
  PASSWORD_RESET_REQUIRED: z.enum(['true', 'false']).default('true'),
  SMTP_HOST: z.string().trim().optional().transform((value) => value || undefined),
  SMTP_PORT: z.coerce.number().int().min(1).max(65535).default(587),
  SMTP_SECURE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((value) => value === 'true'),
  SMTP_USER: z.string().trim().optional().transform((value) => value || undefined),
  SMTP_PASSWORD: z.string().optional().transform((value) => value || undefined),
  SMTP_FROM: optionalEnv(z.string().email()),
  PASSWORD_RESET_URL: optionalEnv(z.string().url()),
}).superRefine((config, context) => {
  if (config.NODE_ENV === 'production' && !config.DATABASE_SSL) {
    context.addIssue({
      code: 'custom',
      path: ['DATABASE_SSL'],
      message: 'DATABASE_SSL precisa estar habilitado em produção.',
    });
  }
  const mailConfigured = Boolean(config.SMTP_HOST || config.SMTP_FROM);
  if (mailConfigured && (!config.SMTP_HOST || !config.SMTP_FROM || !config.PASSWORD_RESET_URL)) {
    context.addIssue({
      code: 'custom',
      path: ['SMTP_HOST'],
      message: 'Configure SMTP_HOST, SMTP_FROM e PASSWORD_RESET_URL em conjunto.',
    });
  }
  if (Boolean(config.SMTP_USER) !== Boolean(config.SMTP_PASSWORD)) {
    context.addIssue({
      code: 'custom',
      path: ['SMTP_PASSWORD'],
      message: 'SMTP_USER e SMTP_PASSWORD devem ser configurados juntos.',
    });
  }
  if (config.NODE_ENV === 'production' && config.PASSWORD_RESET_REQUIRED === 'true' && !config.SMTP_HOST) {
    context.addIssue({
      code: 'custom',
      path: ['SMTP_HOST'],
      message: 'Configure o SMTP em produção para habilitar a recuperação de senha.',
    });
  }
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error('Configuração inválida:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

module.exports = parsed.data;
