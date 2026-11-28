const app = require('./app');
const env = require('./config/env');
const { pool, initializeDatabase } = require('./config/database');

async function start() {
  await initializeDatabase();
  const server = app.listen(env.PORT, () => console.log(`SancaFlow API disponível na porta ${env.PORT}`));
  const shutdown = (signal) => {
    console.log(`${signal} recebido; encerrando servidor.`);
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  };
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

start().catch((error) => {
  console.error('Não foi possível iniciar a API:', error);
  process.exit(1);
});
