/**
 * Reprise du contenu du site actuel en ligne de commande : npm run seed:content
 * (même traitement que le bouton « Importer le contenu du site actuel » de l'admin).
 */
import env from '../src/config/env.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { bootstrap } from '../src/services/bootstrap.js';
import { runLegacyImport } from '../src/services/legacyImport.js';

async function main() {
  console.log(`[reprise] Source : ${env.legacySiteUrl}`);
  await connectDB();
  await bootstrap();
  const report = await runLegacyImport({ onStep: (s) => console.log(`[reprise] ${s}…`) });
  console.log(`\n[reprise] Médias : ${report.mode}`);
  console.log('[reprise] Créé :');
  report.created.forEach((x) => console.log(`  + ${x}`));
  if (report.skipped.length) {
    console.log('[reprise] Déjà présent (non modifié) :');
    report.skipped.forEach((x) => console.log(`  = ${x}`));
  }
  if (report.missing.length) {
    console.log("[reprise] Fichiers absents du site actuel (à ajouter depuis l'admin) :");
    report.missing.forEach((x) => console.log(`  ! ${x}`));
  }
  await disconnectDB();
}

main().catch(async (err) => {
  console.error('[reprise] échec :', err);
  await disconnectDB().catch(() => {});
  process.exit(1);
});
