const jwt = require('jsonwebtoken');
const env = require('../config/env');
const HttpError = require('../utils/httpError');

function authenticate(req, _res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new HttpError(401, 'Autenticação necessária.', 'UNAUTHENTICATED'));
  }

  try {
    const payload = jwt.verify(header.slice(7), env.JWT_SECRET, { algorithms: ['HS256'] });
    req.auth = { userId: payload.sub, role: payload.role };
    return next();
  } catch {
    return next(new HttpError(401, 'Token inválido ou expirado.', 'INVALID_TOKEN'));
  }
}

function authorize(...roles) {
  return (req, _res, next) => {
    if (!roles.includes(req.auth?.role)) {
      return next(new HttpError(403, 'Você não tem permissão para esta ação.', 'FORBIDDEN'));
    }
    return next();
  };
}

module.exports = { authenticate, authorize };
