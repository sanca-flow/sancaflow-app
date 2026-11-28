const { pool } = require('../config/database');
const { listActivities } = require('./activityActions');

async function getDashboard(ownerId) {
  const today = new Date().toISOString().slice(0, 10);
  const activityStats = await pool.query(
    `SELECT
       COUNT(*)::int AS "activityCount",
       COUNT(*) FILTER (WHERE date >= CURRENT_DATE)::int AS "upcomingActivityCount"
     FROM activities
     WHERE owner_id = $1 AND type = 'Atividades'`,
    [ownerId],
  );
  const participationStats = await pool.query(
    `SELECT COUNT(*)::int AS "activeEnrollmentCount"
     FROM enrollments e
     JOIN activities a ON a.id = e.activity_id
     WHERE a.owner_id = $1 AND e.status = 'active'`,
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
  const upcoming = await listActivities({ ownerId, dateFrom: today, page: 1, limit: 5 });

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
