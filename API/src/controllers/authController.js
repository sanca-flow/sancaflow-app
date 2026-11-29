const actions = require('../actions/authActions');
const { pool } = require('../config/database');
const HttpError = require('../utils/httpError');

async function register(req, res) {
  const result = await actions.register(req.validated.body);
  res.status(201).json({ data: result });
}

async function login(req, res) {
  const result = await actions.login(req.validated.body);
  res.json({ data: result });
}

async function institutionLogin(req, res) {
  res.json({ data: await actions.login(req.validated.body, 'institution') });
}

async function me(req, res) {
  const result = await pool.query(
    'SELECT * FROM users WHERE id = $1',
    [req.auth.userId],
  );

  if (!result.rowCount) {
    throw new HttpError(404, 'Usuário não encontrado.', 'USER_NOT_FOUND');
  }

  res.json({ data: { user: actions.publicUser(result.rows[0]) } });
}

async function forgotPassword(req, res) {
  await actions.requestPasswordReset(req.validated.body.email);
  res.status(202).json({
    data: {
      message:
        'Se o email estiver cadastrado, enviaremos instruções para redefinir a senha.',
    },
  });
}

async function resetPassword(req, res) {
  await actions.resetPassword(req.validated.body);
  res.json({ data: { message: 'Senha alterada com sucesso.' } });
}

module.exports = { register, login, institutionLogin, me, forgotPassword, resetPassword };
