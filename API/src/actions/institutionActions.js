const { pool } = require('../config/database');
const { listActivities } = require('./activityActions');

async function getDashboard(ownerId) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date());
  const activityStats = await pool.query(
    `SELECT
       COUNT(*)::int AS "activityCount",
       COUNT(*) FILTER (WHERE data_atividade::date >= $2::date)::int AS "upcomingActivityCount"
     FROM atividades
     WHERE instituicao_id = $1`,
    [ownerId, today],
  );
  const participationStats = await pool.query(
    `SELECT COUNT(*)::int AS "activeEnrollmentCount"
     FROM participantes_atividade p
     JOIN atividades a ON a.id = p.atividade_id
     WHERE a.instituicao_id = $1`,
    [ownerId],
  );
  const reviewStats = await pool.query(
    `SELECT
       COUNT(*)::int AS "reviewCount",
       COALESCE(ROUND(AVG(r.rating)::numeric, 2), 0)::float AS "averageRating"
     FROM reviews r
     JOIN activities a ON a.id = r.activity_id
     WHERE a.owner_id = $1`,
    [ownerId],
  );
  const categories = await pool.query(
    `SELECT
       a.category,
       COUNT(DISTINCT a.id)::int AS "activityCount",
       COUNT(e.id) FILTER (WHERE e.status = 'active')::int AS "activeEnrollmentCount"
     FROM activities a
     LEFT JOIN enrollments e ON e.activity_id = a.id
     WHERE a.owner_id = $1 AND a.type = 'Atividades'
     GROUP BY a.category
     ORDER BY a.category`,
    [ownerId],
  );
  const upcoming = await listActivities({ ownerId, type: 'Atividades', dateFrom: today, page: 1, limit: 5 });

  return {
    metrics: {
      ...activityStats.rows[0],
      ...participationStats.rows[0],
      ...reviewStats.rows[0],
    },
    categories: categories.rows,
    upcomingActivities: upcoming.data,
  };
}

module.exports = { getDashboard };
