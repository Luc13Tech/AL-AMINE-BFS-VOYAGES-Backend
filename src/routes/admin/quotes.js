import { Router } from 'express';
import mongoose from 'mongoose';
import Quote, { QUOTE_STATUS } from '../../models/Quote.js';
import ApiError from '../../utils/ApiError.js';
import { qs, qsInt } from '../../utils/sanitize.js';
import { escapeRegex } from '../../utils/text.js';
import { toCsv } from '../../utils/csv.js';
import { audit } from '../../services/audit.js';

const router = Router();

function listFilter(req) {
  const filter = {};
  const status = qs(req, 'status', 20);
  if (QUOTE_STATUS.includes(status)) filter.status = status;
  const type = qs(req, 'type', 40);
  if (type) filter.type = type;
  const q = qs(req, 'q', 80);
  if (q) {
    const rx = { $regex: escapeRegex(q), $options: 'i' };
    filter.$or = [{ reference: rx }, { fullName: rx }, { phone: rx }, { email: rx }, { subjectLabel: rx }];
  }
  return filter;
}

router.get('/', async (req, res) => {
  const filter = listFilter(req);
  const page = qsInt(req, 'page', 1, 1, 10000);
  const limit = qsInt(req, 'limit', 30, 1, 200);
  const [items, total] = await Promise.all([
    Quote.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Quote.countDocuments(filter),
  ]);
  res.json({ ok: true, data: items, page, limit, total, pages: Math.ceil(total / limit) });
});

router.get('/export.csv', async (req, res) => {
  const rows = await Quote.find(listFilter(req)).sort({ createdAt: -1 }).limit(10000).lean();
  const csv = toCsv(rows, [
    { label: 'Référence', value: (r) => r.reference },
    { label: 'Date', value: (r) => r.createdAt },
    { label: 'Objet', value: (r) => r.subjectLabel },
    { label: 'Nom', value: (r) => r.fullName },
    { label: 'Téléphone', value: (r) => r.phone },
    { label: 'E-mail', value: (r) => r.email },
    { label: 'Personnes', value: (r) => r.travelers },
    { label: 'Période', value: (r) => r.period },
    { label: 'Message', value: (r) => r.message },
    { label: 'Statut', value: (r) => r.status },
  ]);
  res.set('Content-Type', 'text/csv; charset=utf-8');
  res.set('Content-Disposition', `attachment; filename="demandes-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send(csv);
});

router.get('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw ApiError.badRequest('Identifiant invalide.');
  const q = await Quote.findById(req.params.id).populate('offer', 'title slug').populate('service', 'title slug').populate('handledBy', 'name');
  if (!q) throw ApiError.notFound('Demande introuvable.');
  res.json({ ok: true, data: q });
});

router.patch('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw ApiError.badRequest('Identifiant invalide.');
  const q = await Quote.findById(req.params.id);
  if (!q) throw ApiError.notFound('Demande introuvable.');
  const b = req.body || {};
  if (QUOTE_STATUS.includes(b.status)) q.status = b.status;
  if (typeof b.internalNotes === 'string') q.internalNotes = b.internalNotes.slice(0, 5000);
  q.handledBy = req.admin._id;
  await q.save();
  await audit(req, { action: 'update', entity: 'quote', entityId: q._id, label: q.reference, summary: `statut ${q.status}` });
  res.json({ ok: true, data: q, message: 'Demande mise à jour.' });
});

router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw ApiError.badRequest('Identifiant invalide.');
  const q = await Quote.findById(req.params.id);
  if (!q) throw ApiError.notFound('Demande introuvable.');
  await q.deleteOne();
  await audit(req, { action: 'delete', entity: 'quote', entityId: q._id, label: q.reference });
  res.json({ ok: true, message: 'Demande supprimée.' });
});

export default router;
