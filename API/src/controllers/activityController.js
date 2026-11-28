const actions = require('../actions/activityActions');

async function index(req, res) {
  res.json(await actions.listActivities(req.validated.query));
}

async function show(req, res) {
  res.json({ data: await actions.getActivity(req.params.id) });
}

async function store(req, res) {
  const activity = await actions.createActivity(
    req.auth.userId,
    req.validated.body,
  );

  res.status(201).json({ data: activity });
}

async function update(req, res) {
  const activity = await actions.updateActivity(
    req.params.id,
    req.auth.userId,
    req.validated.body,
  );

  res.json({ data: activity });
}

async function destroy(req, res) {
  await actions.deleteActivity(req.params.id, req.auth.userId);
  res.status(204).send();
}

module.exports = { index, show, store, update, destroy };
