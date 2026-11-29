const { pool } = require('../config/database');
const HttpError = require('../utils/httpError');
const { parsePagination } = require('../utils/pagination');

function toActivity(row) {
  const date = row.date.toISOString
    ? row.date.toISOString().slice(0, 10)
    : String(row.date).slice(0, 10);

  return {
    id: row.id,
    ownerId: row.owner_id,
    title: row.title,
    category: row.category,
    type: row.type,
    institution: row.institution_name,
    date,
    time: row.time,
    address: row.address,
    schedule: row.schedule,
    latitude: row.latitude,
    longitude: row.longitude,
    capacity: row.capacity,
    minimumAge: row.minimum_age ?? null,
    maximumAge: row.maximum_age ?? null,
    imageUrl: row.image_url,
    participants: Number(row.participants || 0),
    reviewCount: Number(row.review_count || 0),
    averageRating: Number(row.average_rating || 0),
    description: row.description,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const selectActivity = `
  SELECT
    a.id, a.owner_id, a.title, a.category, a.type, a.date, a.time, a.address, a.schedule,
    a.latitude, a.longitude, a.capacity, a.minimum_age, a.maximum_age, a.description, a.created_at, a.updated_at,
    CASE WHEN a.image_url LIKE 'data:image/%'
      THEN '/activities/' || a.id::text || '/image?v=' || extract(epoch FROM a.updated_at)::text
      ELSE a.image_url END AS image_url,
    u.name AS institution_name,
    (SELECT COUNT(*)::int FROM enrollments e
     WHERE e.activity_id = a.id AND e.status = 'active') AS participants,
    (SELECT COUNT(*)::int FROM reviews r
     WHERE r.activity_id = a.id) AS review_count,
    (SELECT COALESCE(ROUND(AVG(r.rating)::numeric, 2), 0)::float
     FROM reviews r WHERE r.activity_id = a.id) AS average_rating
  FROM activities a
  JOIN users u ON u.id = a.owner_id
`;

function buildFilters(query) {
  const conditions = [];
  const values = [];
  const addCondition = (condition, value) => {
    values.push(value);
    conditions.push(condition.replace('?', `$${values.length}`));
  };

  if (query.category) {
    addCondition('a.category = ?', query.category);
  }
  if (query.type) {
    addCondition('a.type = ?', query.type);
  }
  if (query.ownerId) {
    addCondition('a.owner_id = ?', query.ownerId);
  }
  if (query.dateFrom) {
    addCondition('a.date >= ?::date', query.dateFrom);
  }
  if (query.dateTo) {
    addCondition('a.date <= ?::date', query.dateTo);
  }
  if (query.search) {
    const titleParam = values.length + 1;
    const addressParam = values.length + 2;
    const institutionParam = values.length + 3;

    values.push(query.search, query.search, query.search);
    conditions.push(
      `(a.title ILIKE '%' || $${titleParam} || '%'
        OR a.address ILIKE '%' || $${addressParam} || '%'
        OR u.name ILIKE '%' || $${institutionParam} || '%')`,
    );
  }

  return {
    values,
    where: conditions.length ? `WHERE ${conditions.join(' AND ')}` : '',
  };
}

async function listActivities(query) {
  const { page, limit, offset } = parsePagination(query);
  const { values, where } = buildFilters(query);
  const count = await pool.query(
    `SELECT COUNT(*)::int AS total
     FROM activities a
     JOIN users u ON u.id = a.owner_id
     ${where}`,
    values,
  );

  const pageValues = [...values, limit, offset];
  const result = await pool.query(
    `${selectActivity}
     ${where}
     ORDER BY a.date ASC, a.created_at DESC
     LIMIT $${pageValues.length - 1} OFFSET $${pageValues.length}`,
    pageValues,
  );

  return {
    data: result.rows.map(toActivity),
    pagination: {
      page,
      limit,
      total: count.rows[0].total,
      pages: Math.ceil(count.rows[0].total / limit),
    },
  };
}

async function getActivity(id) {
  const result = await pool.query(
    `${selectActivity}
     WHERE a.id = $1`,
    [id],
  );

  if (!result.rowCount) {
    throw new HttpError(404, 'Atividade não encontrada.', 'ACTIVITY_NOT_FOUND');
  }

  return toActivity(result.rows[0]);
}

const insertColumns = {
  title: 'title',
  category: 'category',
  type: 'type',
  date: 'date',
  time: 'time',
  address: 'address',
  schedule: 'schedule',
  latitude: 'latitude',
  longitude: 'longitude',
  capacity: 'capacity',
  minimumAge: 'minimum_age',
  maximumAge: 'maximum_age',
  imageUrl: 'image_url',
  description: 'description',
};

async function createActivity(ownerId, data) {
  const entries = Object.entries(data);
  const columns = ['owner_id', ...entries.map(([key]) => insertColumns[key])];
  const values = [ownerId, ...entries.map(([, value]) => value)];
  const placeholders = values.map((_, index) => `$${index + 1}`);
  const result = await pool.query(
    `INSERT INTO activities (${columns.join(', ')})
     VALUES (${placeholders.join(', ')})
     RETURNING id`,
    values,
  );

  return getActivity(result.rows[0].id);
}

async function updateActivity(id, ownerId, data) {
  const entries = Object.entries(data);
  const sets = entries.map(
    ([key], index) => `${insertColumns[key]} = $${index + 1}`,
  );
  const values = entries.map(([, value]) => value);

  values.push(id, ownerId);
  const result = await pool.query(
    `UPDATE activities
     SET ${sets.join(', ')}, updated_at = NOW()
     WHERE id = $${values.length - 1} AND owner_id = $${values.length}
     RETURNING id`,
    values,
  );

  if (!result.rowCount) {
    const exists = await pool.query(
      'SELECT 1 FROM activities WHERE id = $1',
      [id],
    );
    const isOwned = exists.rowCount > 0;

    throw new HttpError(
      isOwned ? 403 : 404,
      isOwned
        ? 'Somente a instituição responsável pode alterar esta atividade.'
        : 'Atividade não encontrada.',
      isOwned ? 'FORBIDDEN' : 'ACTIVITY_NOT_FOUND',
    );
  }

  return getActivity(id);
}

async function deleteActivity(id, ownerId) {
  const result = await pool.query(
    'DELETE FROM activities WHERE id = $1 AND owner_id = $2 RETURNING id',
    [id, ownerId],
  );

  if (result.rowCount) {
    return;
  }

  const exists = await pool.query(
    'SELECT 1 FROM activities WHERE id = $1',
    [id],
  );
  const isOwned = exists.rowCount > 0;

  throw new HttpError(
    isOwned ? 403 : 404,
    isOwned
      ? 'Somente a instituição responsável pode remover esta atividade.'
      : 'Atividade não encontrada.',
    isOwned ? 'FORBIDDEN' : 'ACTIVITY_NOT_FOUND',
  );
}

module.exports = {
  listActivities,
  getActivity,
  createActivity,
  updateActivity,
  deleteActivity,
};
