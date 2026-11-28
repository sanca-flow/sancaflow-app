const actions = require('../actions/engagementActions');

async function myEnrollments(req, res) {
  const enrollments = await actions.listMyEnrollments(req.auth.userId);
  res.json({ data: enrollments });
}

async function enroll(req, res) {
  const enrollment = await actions.enroll(
    req.auth.userId,
    req.params.activityId,
  );

  res.status(201).json({ data: enrollment });
}

async function cancel(req, res) {
  const enrollment = await actions.cancelEnrollment(
    req.auth.userId,
    req.params.activityId,
  );

  res.json({ data: enrollment });
}

async function review(req, res) {
  const result = await actions.upsertReview(
    req.auth.userId,
    req.params.activityId,
    req.validated.body,
  );

  res.json({ data: result });
}

async function deleteReview(req, res) {
  await actions.deleteReview(req.auth.userId, req.params.activityId);
  res.status(204).send();
}

async function reviews(req, res) {
  const result = await actions.listReviews(
    req.params.activityId,
    req.validated.query,
  );
  res.json(result);
}

module.exports = { myEnrollments, enroll, cancel, review, deleteReview, reviews };
