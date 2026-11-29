const crypto = require('node:crypto');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/database');
const env = require('../config/env');
const HttpError = require('../utils/httpError');
const passwordResetMailer = require('../services/passwordResetMailer');

function publicUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    phone: row.phone,
    document: row.document,
    address: row.address,
    responsibleName: row.responsible_name,
    avatarUrl: row.avatar_url?.startsWith('data:image/')
      ? '/users/me/avatar?v=' + new Date(row.updated_at).getTime()
      : row.avatar_url,
    locationLabel: row.location_label,
    notificationsEnabled: row.notifications_enabled,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function issueToken(user) {
  return jwt.sign(
    { role: user.role },
    env.JWT_SECRET,
    {
      subject: user.id,
      expiresIn: env.JWT_EXPIRES_IN,
      algorithm: 'HS256',
    },
  );
}

async function register(data) {
  if (data.role === 'institution' && !env.ALLOW_INSTITUTION_SIGNUP) {
    throw new HttpError(
      403,
      'O cadastro institucional requer habilitação pelo responsável da API.',
      'INSTITUTION_SIGNUP_DISABLED',
    );
  }
  const passwordHash = await bcrypt.hash(data.password, 12);
  const result = await pool.query(
    `INSERT INTO users (
       name, email, password_hash, role, phone, document, address, responsible_name, avatar_url
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [
      data.name,
      data.email,
      passwordHash,
      data.role,
      data.phone || null,
      data.document || null,
      data.address || null,
      data.responsibleName || null,
      data.avatarUrl || null,
    ],
  );

  const user = publicUser(result.rows[0]);
  return { user, token: issueToken(user) };
}

async function login({ email, password }, requiredRole) {
  const result = await pool.query(
    'SELECT * FROM users WHERE email = $1',
    [email],
  );
  const userRow = result.rows[0];

  if (!userRow || !(await bcrypt.compare(password, userRow.password_hash)) ||
      (requiredRole && userRow.role !== requiredRole)) {
    throw new HttpError(401, 'Email ou senha incorretos.', 'INVALID_CREDENTIALS');
  }

  const user = publicUser(userRow);
  return { user, token: issueToken(user) };
}

async function requestPasswordReset(email) {
  // Fail consistently before looking up the email to avoid account enumeration.
  passwordResetMailer.assertConfigured();
  const result = await pool.query(
    'SELECT id FROM users WHERE email = $1',
    [email],
  );

  if (!result.rowCount) {
    return;
  }

  const rawToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = crypto
    .createHash('sha256')
    .update(rawToken)
    .digest('hex');

  await pool.query(
    `UPDATE password_reset_tokens
     SET used_at = NOW()
     WHERE user_id = $1 AND used_at IS NULL`,
    [result.rows[0].id],
  );
  await pool.query(
    `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
     VALUES ($1, $2, NOW() + INTERVAL '30 minutes')`,
    [result.rows[0].id, tokenHash],
  );

  try {
    await passwordResetMailer.sendPasswordReset(email, rawToken);
  } catch (error) {
    await pool.query(
      `UPDATE password_reset_tokens
       SET used_at = NOW()
       WHERE token_hash = $1 AND used_at IS NULL`,
      [tokenHash],
    );
    if (error instanceof HttpError) throw error;
    throw new HttpError(
      503,
      'Não foi possível enviar o e-mail de recuperação agora.',
      'PASSWORD_RESET_DELIVERY_FAILED',
    );
  }
}

async function resetPassword({ token, password }) {
  const tokenHash = crypto
    .createHash('sha256')
    .update(token)
    .digest('hex');
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    const found = await client.query(
      `SELECT id, user_id
       FROM password_reset_tokens
       WHERE token_hash = $1 AND used_at IS NULL AND expires_at > NOW()
       FOR UPDATE`,
      [tokenHash],
    );

    if (!found.rowCount) {
      throw new HttpError(
        400,
        'Solicitação de redefinição inválida ou expirada.',
        'INVALID_RESET_TOKEN',
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await client.query(
      'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
      [passwordHash, found.rows[0].user_id],
    );
    await client.query(
      `UPDATE password_reset_tokens
       SET used_at = NOW()
       WHERE user_id = $1 AND used_at IS NULL`,
      [found.rows[0].user_id],
    );
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

module.exports = {
  publicUser,
  register,
  login,
  requestPasswordReset,
  resetPassword,
};
