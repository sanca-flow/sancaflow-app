// Small black-box checks for a running API; uses only Node's built-in fetch.
const baseUrl = (process.env.API_URL || 'http://localhost:3000').replace(/\/$/, '');

async function check(name, path, options, expectedStatus, expectedCode) {
  const response = await fetch(`${baseUrl}${path}`, options);
  let body;
  try {
    body = await response.json();
  } catch {
    throw new Error(`${name}: expected a JSON response (received ${response.status})`);
  }

  if (response.status !== expectedStatus) {
    throw new Error(`${name}: expected HTTP ${expectedStatus}, received ${response.status}`);
  }
  if (expectedCode && body.error?.code !== expectedCode) {
    throw new Error(`${name}: expected error code ${expectedCode}`);
  }
  console.log(`PASS ${name} (${response.status})`);
}

async function main() {
  await check('liveness', '/health', undefined, 200);
  await check('unknown route response', '/route-inexistente', undefined, 404, 'NOT_FOUND');
  await check(
    'invalid JSON response',
    '/api/v1/auth/login',
    { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{' },
    400,
    'INVALID_JSON',
  );
  await check(
    'institution signup disabled by default',
    '/api/v1/auth/register',
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        name: 'Instituição de teste',
        email: 'instituicao-teste@example.com',
        password: 'senha-temporaria-forte',
        role: 'institution',
      }),
    },
    403,
    'INSTITUTION_SIGNUP_DISABLED',
  );
  await check(
    'invalid activity date range',
    '/api/v1/activities?dateFrom=2026-12-20&dateTo=2026-12-01',
    undefined,
    422,
    'VALIDATION_ERROR',
  );

  const ready = await fetch(`${baseUrl}/health/ready`);
  if (ready.status === 200) {
    console.log('PASS database readiness (200)');
  } else if (ready.status === 503) {
    console.error('FAIL database readiness (503): check the PostgreSQL connection');
    process.exitCode = 1;
  } else {
    throw new Error(`database readiness: expected HTTP 200 or 500, received ${ready.status}`);
  }
}

main().catch((error) => {
  console.error(`FAIL ${error.message}`);
  process.exitCode = 1;
});
