const { pool } = require('../config/database');
const HttpError = require('../utils/httpError');
const { parsePagination } = require('../utils/pagination');

async function enroll(userId, activityId) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');
    const activity = await client.query(
      `SELECT capacity
       FROM activities
       WHERE id = $1 AND type = 'Atividades'
       FOR UPDATE`,
      [activityId],
    );

    if (!activity.rowCount) {
      throw new HttpError(404, 'Atividade não encontrada.', 'ACTIVITY_NOT_FOUND');
    }

    const existing = await client.query(
      `SELECT
         id,
         user_id AS "userId",
         activity_id AS "activityId",
         status,
         created_at AS "createdAt",
         updated_at AS "updatedAt"
       FROM enrollments
       WHERE user_id = $1 AND activity_id = $2 AND status = 'active'`,
      [userId, activityId],
    );

    // Make repeated enrollment requests idempotent, even when the event is full.
    if (existing.rowCount) {
      await client.query('COMMIT');
      return existing.rows[0];
    }

    if (activity.rows[0].capacity !== null) {
      const count = await client.query(
        `SELECT COUNT(*)::int AS total
         FROM enrollments
         WHERE activity_id = $1 AND status = 'active'`,
        [activityId],
      );

      if (count.rows[0].total >= activity.rows[0].capacity) {
        throw new HttpError(
          409,
          'Esta atividade atingiu o limite de participantes.',
          'ACTIVITY_FULL',
        );
      }
    }

    const result = await client.query(
      `INSERT INTO enrollments (user_id, activity_id, status)
       VALUES ($1, $2, 'active')
       ON CONFLICT (user_id, activity_id)
       DO UPDATE SET status = 'active', updated_at = NOW()
       RETURNING
         id,
         user_id AS "userId",
         activity_id AS "activityId",
         status,
         created_at AS "createdAt",
         updated_at AS "updatedAt"`,
      [userId, activityId],
    );

    await client.query('COMMIT');
    return result.rows[0];
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

async function cancelEnrollment(userId, activityId) {
  const result = await pool.query(
    `UPDATE enrollments
     SET status = 'cancelled', updated_at = NOW()
     WHERE user_id = $1 AND activity_id = $2 AND status = 'active'
     RETURNING
       id,
       user_id AS "userId",
       activity_id AS "activityId",
       status,
       updated_at AS "updatedAt"`,
    [userId, activityId],
  );

  if (!result.rowCount) {
    throw new HttpError(
      404,
      'Inscrição ativa não encontrada.',
      'ENROLLMENT_NOT_FOUND',
    );
  }

  return result.rows[0];
}

async function listMyEnrollments(userId) {
  const result = await pool.query(
    `SELECT
       e.id,
       e.status,
       e.created_at AS "createdAt",
       a.id AS "activityId",
       a.title,
       a.category,
       a.date::text AS date,
       a.time,
       a.address,
       a.schedule,
       a.description,
       u.name AS institution
     FROM enrollments e
     JOIN activities a ON a.id = e.activity_id
     JOIN users u ON u.id = a.owner_id
     WHERE e.user_id = $1 AND e.status = 'active'
     ORDER BY a.date ASC`,
    [userId],
  );

  return result.rows;
}

async function upsertReview(userId, activityId, { rating, comment }) {
  const exists = await pool.query(
    `SELECT 1
     FROM activities
     WHERE id = $1 AND type = 'Atividades'`,
    [activityId],
  );

  if (!exists.rowCount) {
    throw new HttpError(404, 'Atividade não encontrada.', 'ACTIVITY_NOT_FOUND');
  }

  const result = await pool.query(
    `INSERT INTO reviews (user_id, activity_id, rating, comment)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id, activity_id)
     DO UPDATE SET
       rating = EXCLUDED.rating,
       comment = EXCLUDED.comment,
       updated_at = NOW()
     RETURNING
       id,
       user_id AS "userId",
       activity_id AS "activityId",
       rating,
       comment,
       created_at AS "createdAt",
       updated_at AS "updatedAt"`,
    [userId, activityId, rating, comment || null],
  );

  return result.rows[0];
}

async function deleteReview(userId, activityId) {
  const result = await pool.query(
    'DELETE FROM reviews WHERE user_id = $1 AND activity_id = $2 RETURNING id',
    [userId, activityId],
  );

  if (!result.rowCount) {
    throw new HttpError(404, 'Avaliação não encontrada.', 'REVIEW_NOT_FOUND');
  }
}

async function listReviews(activityId, query) {
  const activity = await pool.query(
    "SELECT 1 FROM activities WHERE id = $1 AND type = 'Atividades'",
    [activityId],
  );

  if (!activity.rowCount) {
    throw new HttpError(404, 'Atividade não encontrada.', 'ACTIVITY_NOT_FOUND');
  }

  const { page, limit, offset } = parsePagination(query);
  const count = await pool.query(
    'SELECT COUNT(*)::int AS total FROM reviews WHERE activity_id = $1',
    [activityId],
  );
  const result = await pool.query(
    `SELECT rating, comment, created_at AS "createdAt", updated_at AS "updatedAt"
     FROM reviews
     WHERE activity_id = $1
     ORDER BY created_at DESC
     LIMIT $2 OFFSET $3`,
    [activityId, limit, offset],
  );

  return {
    data: result.rows,
    pagination: {
      page,
      limit,
      total: count.rows[0].total,
      pages: Math.ceil(count.rows[0].total / limit),
    },
  };
}

module.exports = {
  enroll,
  cancelEnrollment,
  listMyEnrollments,
  upsertReview,
  deleteReview,
  listReviews,
};
