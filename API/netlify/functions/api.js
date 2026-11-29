const serverless = require('serverless-http');

const functionPrefix = '/.netlify/functions/api';
let dispatch;

exports.handler = async (event, context) => {
  if (!process.env.DATABASE_URL || !process.env.JWT_SECRET) {
    return {
      statusCode: 503,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ error: { code: 'API_NOT_CONFIGURED', message: 'API setup is pending.' } }),
    };
  }

  dispatch ??= serverless(require('../../src/app'));
  const path = event.path ?? '/';
  const isFunctionPath = path.startsWith(functionPrefix + '/');
  return dispatch({
    ...event,
    path: isFunctionPath ? path.slice(functionPrefix.length) : path,
  }, context);
};
