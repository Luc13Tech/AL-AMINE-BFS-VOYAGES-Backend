import { Router } from 'express';
import env from '../../config/env.js';
import { cloudinaryReady } from '../../config/cloudinary.js';
import ApiError from '../../utils/ApiError.js';
import { audit } from '../../services/audit.js';
import { requireRole } from '../../middleware/auth.js';
import { importState, runLegacyImport } from '../../services/legacyImport.js';
import { rebuildState, scheduleRebuild } from '../../services/siteRebuild.js';

/** Outils système : reconstruction du site (admin) et import du site actuel (super-administrateur). */
const router = Router();

/** État de la mise à jour du site public. */
router.get('/site', (req, res) => {
  res.json({ ok: true, data: { ...rebuildState, delaySeconds: env.siteRebuildDelay, site: env.publicSiteUrl } });
});

/** Bouton « Mettre le site à jour maintenant ». */
router.post('/site/rebuild', async (req, res) => {
  if (!rebuildState.configured) {
    throw ApiError.badRequest('Mise à jour automatique non configurée : ajoutez VERCEL_DEPLOY_HOOK sur Render.');
  }
  scheduleRebuild('manuelle', { now: true });
  await audit(req, { action: 'rebuild', entity: 'system', label: 'Mise à jour du site demandée' });
  res.status(202).json({ ok: true, message: 'Mise à jour lancée : le site sera à jour dans 1 à 2 minutes.', data: rebuildState });
});

const superadmin = requireRole();
router.use('/import-legacy', superadmin);

/** État de l'import du contenu du site actuel. */
router.get('/import-legacy', (req, res) => {
  res.json({
    ok: true,
    data: { ...importState, source: env.legacySiteUrl, cloudinary: cloudinaryReady() },
  });
});

/**
 * Bouton « Importer le contenu du site actuel ».
 * L'import tourne en arrière-plan (envoi des photos et vidéos sur Cloudinary) :
 * l'admin interroge ensuite GET /import-legacy pour suivre l'avancement et lire le rapport.
 * Rien n'est jamais supprimé ni remplacé : relancer l'import ne crée pas de doublon.
 */
router.post('/import-legacy', async (req, res) => {
  if (importState.running) throw ApiError.conflict('Un import est déjà en cours.');
  await audit(req, { action: 'import', entity: 'system', label: 'Import du contenu du site actuel', summary: env.legacySiteUrl });
  runLegacyImport()
    .then((report) =>
      audit(req, {
        action: 'import_done',
        entity: 'system',
        label: 'Import terminé',
        summary: `${report.created.length} créé(s), ${report.skipped.length} déjà présent(s), ${report.missing.length} absent(s)`,
      })
    )
    .catch((err) => {
      console.error('[import] échec', err);
      audit(req, { action: 'import_failed', entity: 'system', label: 'Import échoué', summary: err.message });
    });
  res.status(202).json({ ok: true, message: 'Import lancé. Suivez son avancement sur cette page.', data: importState });
});

export default router;
