const actions = require('../actions/userActions');

async function show(req, res) {
  res.json({ data: await actions.getProfile(req.auth.userId) });
}

async function update(req, res) {
  const profile = await actions.updateProfile(
    req.auth.userId,
    req.validated.body,
  );

  res.json({ data: profile });
}

async function interests(req, res) {
  const categories = await actions.replaceInterests(
    req.auth.userId,
    req.validated.body.categories,
  );

  res.json({ data: { categories } });
}

module.exports = { show, update, interests };
