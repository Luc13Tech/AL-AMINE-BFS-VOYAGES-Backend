import { Router } from 'express';
import Settings from '../../models/Settings.js';
import { audit, changedFields } from '../../services/audit.js';
import { DEFAULT_TEMPLATES, buildWhatsappLink, whatsappDigits } from '../../services/whatsapp.js';

const router = Router();

router.get('/', async (req, res) => {
  const s = await Settings.get();
  res.json({ ok: true, data: s, defaults: { whatsappTemplates: DEFAULT_TEMPLATES } });
});

/** Modifie les réglages : nom, adresse, numéro WhatsApp, horaires, réseaux, modèles de messages… */
const update = async (req, res) => {
  const s = await Settings.get();
  const body = { ...(req.body || {}) };
  delete body._id;
  delete body.key;
  delete body.createdAt;
  delete body.updatedAt;
  s.set(body);
  await s.save();
  await audit(req, { action: 'update', entity: 'settings', entityId: s._id, label: 'Réglages', summary: changedFields(body) });
  res.json({ ok: true, data: s, message: 'Réglages enregistrés.' });
};
router.put('/', update);
router.patch('/', update);

/** Aperçu du lien WhatsApp avec le numéro et le modèle actuels. */
router.get('/whatsapp-test', async (req, res) => {
  const s = await Settings.get();
  res.json({
    ok: true,
    data: {
      number: whatsappDigits(s) || null,
      link: buildWhatsappLink(s, 'reservation', {
        reference: 'ABV-2027-0000',
        offre: 'Oumra Ramadan',
        package: 'Confort',
        pelerins: 2,
        total: 4600000,
        acompte: 1380000,
        nom: 'Exemple',
        telephone: '+221 77 000 00 00',
      }),
    },
  });
});

export default router;
