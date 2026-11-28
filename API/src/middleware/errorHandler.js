const HttpError = require('../utils/httpError');

function notFound(_req, _res, next) {
  next(new HttpError(404, 'Rota não encontrada.', 'NOT_FOUND'));
}

function errorHandler(error, _req, res, _next) {
  if (error instanceof SyntaxError && error.status === 400 && 'body' in error) {
    return res.status(400).json({
      error: {
        code: 'INVALID_JSON',
        message: 'O corpo da requisição contém JSON inválido.',
      },
    });
  }

  if (error.code === '23505') {
    return res.status(409).json({
      error: {
        code: 'CONFLICT',
        message: 'Já existe um registro com esses dados.',
      },
    });
  }

  if (error.code === '23503') {
    return res.status(404).json({
      error: {
        code: 'RELATED_RESOURCE_NOT_FOUND',
        message: 'Registro relacionado não encontrado.',
      },
    });
  }

  const status = error.status || 500;
  // Never return database, filesystem, or dependency errors to API clients.
  const message = status >= 500 ? 'Erro interno do servidor.' : error.message;

  if (status >= 500) {
    console.error(error);
  }

  return res.status(status).json({
    error: {
      code: error.code || 'INTERNAL_ERROR',
      message,
    },
  });
}

module.exports = { notFound, errorHandler };
