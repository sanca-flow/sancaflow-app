const actions = require('../actions/institutionActions');

async function dashboard(req, res) {
  res.json({ data: await actions.getDashboard(req.auth.userId) });
}

module.exports = { dashboard };
