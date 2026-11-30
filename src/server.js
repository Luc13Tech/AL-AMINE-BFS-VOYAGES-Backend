import env, { assertEnv } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { bootstrap } from './services/bootstrap.js';
import Offer from './models/Offer.js';
import { runLegacyImport } from './services/legacyImport.js';
import app from './app.js';

async function start() {
  assertEnv();
  await connectDB();
  await bootstrap();

  // Reprise automatique du site actuel au démarrage (IMPORT_ON_START=true), seulement si la base est vide.
  if (env.importOnStart && (await Offer.countDocuments()) === 0) {
    console.log('[import] Base vide : reprise du contenu du site actuel en arrière-plan…');
    runLegacyImport({ onStep: (s) => console.log(`[import] ${s}`) })
      .then((r) => {
        console.log(`[import] Terminé (${r.mode}) : ${r.created.length} créé(s), ${r.skipped.length} déjà présent(s).`);
        if (r.missing.length) console.log(`[import] Fichiers absents du site actuel : ${r.missing.join(', ')}`);
      })
      .catch((err) => console.error('[import] échec :', err.message));
  }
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
