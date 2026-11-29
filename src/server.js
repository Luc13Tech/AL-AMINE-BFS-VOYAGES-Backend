import env, { assertEnv } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { bootstrap } from './services/bootstrap.js';
import app from './app.js';

async function start() {
  assertEnv();
  await connectDB();
  await bootstrap();
  const server = app.listen(env.port, () => {
    console.log(`[api] AL AMINE BFS VOYAGES — en écoute sur le port ${env.port} (${env.nodeEnv})`);
  });
  // Envois de vidéos volumineuses : délai plus long que la valeur par défaut.
  server.requestTimeout = 15 * 60 * 1000;
  server.headersTimeout = 65 * 1000;

  const stop = async (signal) => {
    console.log(`[api] ${signal} reçu, arrêt propre…`);
    server.close(async () => {
      await disconnectDB().catch(() => {});
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on('SIGTERM', () => stop('SIGTERM'));
  process.on('SIGINT', () => stop('SIGINT'));
}

process.on('unhandledRejection', (err) => console.error('[api] promesse rejetée', err));

start().catch((err) => {
  console.error('[api] démarrage impossible :', err.message);
  process.exit(1);
});
