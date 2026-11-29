const fs = require('node:fs/promises');
const path = require('node:path');
const { Pool } = require('pg');
const env = require('./env');

function databaseConnectionString() {
  if (process.platform === 'win32') return env.DATABASE_URL;

  const url = new URL(env.DATABASE_URL);
  const certificate = url.searchParams.get('sslrootcert');
  const isSupabase = /\.(?:supabase\.co|pooler\.supabase\.com)$/i.test(url.hostname);
  if (isSupabase && certificate && path.win32.isAbsolute(certificate) &&
      path.win32.basename(certificate) === 'supabase-ca.crt') {
    url.searchParams.set('sslrootcert', path.join(__dirname, '../../database/supabase-ca.crt'));
    return url.toString();
  }

  return env.DATABASE_URL;
}

const pool = new Pool({
  connectionString: databaseConnectionString(),
  ssl: env.DATABASE_SSL ? { rejectUnauthorized: true } : false,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

async function initializeDatabase() {
  const schemaPath = path.join(__dirname, '../../database/schema.sql');
  const schema = await fs.readFile(schemaPath, 'utf8');
  await pool.query(schema);
  const institutions = await fs.readFile(path.join(__dirname, '../../database/institutions.sql'), 'utf8');
  await pool.query(institutions);
}

module.exports = { pool, initializeDatabase };
