const nodemailer = require('nodemailer');
const env = require('../config/env');
const HttpError = require('../utils/httpError');

const transporter = env.SMTP_HOST
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      ...(env.SMTP_USER && {
        auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD },
      }),
    })
  : null;

function assertConfigured() {
  if (!transporter) {
    throw new HttpError(
      503,
      'Recuperação de senha temporariamente indisponível.',
      'PASSWORD_RESET_UNAVAILABLE',
    );
  }
}

async function sendPasswordReset(email, token) {
  assertConfigured();

  const resetUrl = new URL(env.PASSWORD_RESET_URL);
  resetUrl.searchParams.set('token', token);
  const link = resetUrl.toString();

  await transporter.sendMail({
    from: env.SMTP_FROM,
    to: email,
    subject: 'Redefina sua senha do SancaFlow',
    text: `Use este link para redefinir sua senha. Ele expira em 30 minutos:\n\n${link}`,
    html: `<p>Solicitamos a redefinição da sua senha.</p><p><a href="${link}">Redefinir senha</a></p><p>O link expira em 30 minutos. Se você não fez esta solicitação, ignore este e-mail.</p>`,
  });
}

module.exports = { assertConfigured, sendPasswordReset };
