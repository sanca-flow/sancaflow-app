const actions = require('../actions/institutionActions');
const { listActivities } = require('../actions/activityActions');
const { pool } = require('../config/database');
const HttpError = require('../utils/httpError');

async function dashboard(req, res) {
  res.json({ data: await actions.getDashboard(req.auth.userId) });
}

async function activities(req, res) {
  res.json(await listActivities({ ...req.validated.query, ownerId: req.auth.userId, type: 'Atividades' }));
}

async function requireOwnedActivity(req, _res, next) {
  const result = await pool.query(
    'SELECT 1 FROM atividades WHERE id = $1 AND instituicao_id = $2',
    [req.params.id, req.auth.userId],
  );
  if (!result.rowCount) throw new HttpError(404, 'Atividade da instituição não encontrada.', 'ACTIVITY_NOT_FOUND');
  next();
}

module.exports = { dashboard, activities, requireOwnedActivity };
