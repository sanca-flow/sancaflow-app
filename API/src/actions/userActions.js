const { pool } = require('../config/database');
const { publicUser } = require('./authActions');
const HttpError = require('../utils/httpError');

async function getProfile(userId) {
  const [userResult, interestResult] = await Promise.all([
    pool.query('SELECT * FROM users WHERE id = $1', [userId]),
    pool.query(
      'SELECT category FROM user_interests WHERE user_id = $1 ORDER BY category',
      [userId],
    ),
  ]);

  if (!userResult.rowCount) {
    throw new HttpError(404, 'Usuário não encontrado.', 'USER_NOT_FOUND');
  }

  return {
    ...publicUser(userResult.rows[0]),
    interests: interestResult.rows.map((row) => row.category),
  };
}

const profileColumns = {
  name: 'name',
  email: 'email',
  phone: 'phone',
  address: 'address',
  responsibleName: 'responsible_name',
  avatarUrl: 'avatar_url',
  locationLabel: 'location_label',
  notificationsEnabled: 'notifications_enabled',
};

async function updateProfile(userId, data) {
  const entries = Object.entries(data);
  const sets = entries.map(
    ([key], index) => `${profileColumns[key]} = $${index + 1}`,
  );
  const values = entries.map(([, value]) => value);

  values.push(userId);
  const result = await pool.query(
    `UPDATE users
     SET ${sets.join(', ')}, updated_at = NOW()
     WHERE id = $${values.length}
     RETURNING *`,
    values,
  );

  if (!result.rowCount) {
    throw new HttpError(404, 'Usuário não encontrado.', 'USER_NOT_FOUND');
  }

  return publicUser(result.rows[0]);
}

async function replaceInterests(userId, categories) {
  const uniqueCategories = [...new Set(categories)];
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    await client.query(
      'DELETE FROM user_interests WHERE user_id = $1',
      [userId],
    );

    for (const category of uniqueCategories) {
      await client.query(
        'INSERT INTO user_interests (user_id, category) VALUES ($1, $2)',
        [userId, category],
      );
    }

    await client.query('COMMIT');
    return uniqueCategories;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

module.exports = { getProfile, updateProfile, replaceInterests };
