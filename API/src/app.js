const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const env = require('./config/env');
const { pool } = require('./config/database');
const HttpError = require('./utils/httpError');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const activityRoutes = require('./routes/activityRoutes');
const engagementRoutes = require('./routes/engagementRoutes');
const categoryRoutes = require('./routes/categoryRoutes');
const institutionRoutes = require('./routes/institutionRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');
const asyncHandler = require('./utils/asyncHandler');

const app = express();
const allowedOrigins = env.CORS_ORIGIN
  .split(',')
  .map((origin) => origin.trim());

app.disable('x-powered-by');
app.set('trust proxy', env.TRUST_PROXY_HOPS);
app.use(helmet());
app.use(cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Authorization', 'Content-Type'],
}));
const regularJson = express.json({ limit: '100kb', strict: true });
app.use((req, res, next) => {
  const upload = /^(POST \/api\/v1\/(auth\/register|(?:institution\/)?activities)|PATCH \/api\/v1\/(users\/me|(?:institution\/)?activities\/[^/]+))\/?$/i.test(req.method + ' ' + req.path);
  return upload ? next() : regularJson(req, res, next);
});
app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: env.API_RATE_LIMIT_MAX,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
      error: {
        code: 'RATE_LIMITED',
        message: 'Muitas requisições. Tente novamente mais tarde.',
      },
    },
  }),
);

app.get('/health', (_req, res) => {
  res.json({ status: 'ok' });
});
app.get(
  '/health/ready',
  asyncHandler(async (_req, res) => {
    try {
      await pool.query('SELECT 1');
    } catch (error) {
      console.error('Verificação do PostgreSQL falhou:', error);
      throw new HttpError(
        503,
        'Serviço temporariamente indisponível.',
        'DATABASE_UNAVAILABLE',
      );
    }
    res.json({ status: 'ready', database: 'ok' });
  }),
);

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/activities', activityRoutes);
app.use('/api/v1/categories', categoryRoutes);
app.use('/api/v1/institution', institutionRoutes);
app.use('/api/v1', engagementRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
