import { Router } from 'express';
import mongoose from 'mongoose';
import Reservation, { RESERVATION_STATUS, STEP_STATUS } from '../../models/Reservation.js';
import Settings from '../../models/Settings.js';
import ApiError from '../../utils/ApiError.js';
import { qs, qsInt } from '../../utils/sanitize.js';
import { escapeRegex } from '../../utils/text.js';
import { toCsv } from '../../utils/csv.js';
import { validate, paymentSchema, adminReservationSchema } from '../../validators/schemas.js';
import { audit } from '../../services/audit.js';
import { createReservation, publicTracking } from '../../services/reservations.js';
import { buildWhatsappLink } from '../../services/whatsapp.js';

const router = Router();

const STATUS_LABEL = {
  pending_payment: 'En attente de paiement',
  deposit_paid: 'Acompte reçu',
  paid: 'Soldée',
  cancelled: 'Annulée',
};
const METHOD_LABEL = {
  wave: 'Wave',
  orange_money: 'Orange Money',
  free_money: 'Free Money',
  especes: 'Espèces',
  virement: 'Virement',
  cheque: 'Chèque',
  carte: 'Carte bancaire',
  autre: 'Autre',
};

function listFilter(req) {
  const filter = {};
  const status = qs(req, 'status', 30);
  if (RESERVATION_STATUS.includes(status)) filter.status = status;
  const offer = qs(req, 'offer', 30);
  if (/^[a-f0-9]{24}$/i.test(offer)) filter.offer = new mongoose.Types.ObjectId(offer);
  const from = qs(req, 'from', 30);
  const to = qs(req, 'to', 30);
  if (from || to) {
    filter.createdAt = {};
    if (from && !Number.isNaN(Date.parse(from))) filter.createdAt.$gte = new Date(from);
    if (to && !Number.isNaN(Date.parse(to))) filter.createdAt.$lte = new Date(`${to.slice(0, 10)}T23:59:59.999Z`);
  }
  const q = qs(req, 'q', 80);
  if (q) {
    const rx = { $regex: escapeRegex(q), $options: 'i' };
    filter.$or = [
      { reference: rx },
      { 'contact.fullName': rx },
      { 'contact.phone': rx },
      { 'contact.email': rx },
      { 'snapshot.offerTitle': rx },
    ];
  }
  return filter;
}

async function load(id) {
  if (!mongoose.isValidObjectId(id)) throw ApiError.badRequest('Identifiant invalide.');
  const r = await Reservation.findById(id);
  if (!r) throw ApiError.notFound('Réservation introuvable.');
  return r;
}

router.get('/', async (req, res) => {
  const filter = listFilter(req);
  const page = qsInt(req, 'page', 1, 1, 10000);
  const limit = qsInt(req, 'limit', 30, 1, 200);
  const [items, total, sums] = await Promise.all([
    Reservation.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).select('-internalNotes'),
    Reservation.countDocuments(filter),
    Reservation.aggregate([
      { $match: { ...filter, status: { $ne: 'cancelled' }, ...(filter.status ? { status: filter.status } : {}) } },
      { $group: { _id: null, total: { $sum: '$total' }, paid: { $sum: '$amountPaid' }, balance: { $sum: '$balance' }, travelers: { $sum: '$travelersCount' } } },
    ]),
  ]);
  res.json({ ok: true, data: items, page, limit, total, pages: Math.ceil(total / limit), totals: sums[0] || null });
});

/** Export Excel (CSV) des réservations filtrées. */
router.get('/export.csv', async (req, res) => {
  const rows = await Reservation.find(listFilter(req)).sort({ createdAt: -1 }).limit(10000).lean();
  const csv = toCsv(rows, [
    { label: 'Référence', value: (r) => r.reference },
    { label: 'Date', value: (r) => r.createdAt },
    { label: 'Offre', value: (r) => r.snapshot?.offerTitle },
    { label: 'Package', value: (r) => r.snapshot?.packageName },
    { label: 'Départ', value: (r) => r.snapshot?.departureDate },
    { label: 'Client', value: (r) => r.contact?.fullName },
    { label: 'Téléphone', value: (r) => r.contact?.phone },
    { label: 'E-mail', value: (r) => r.contact?.email },
    { label: 'Pèlerins', value: (r) => r.travelersCount },
    { label: 'Total', value: (r) => r.total - (r.discount || 0) },
    { label: 'Payé', value: (r) => r.amountPaid },
    { label: 'Solde', value: (r) => r.balance },
    { label: 'Statut', value: (r) => STATUS_LABEL[r.status] || r.status },
    { label: 'Origine', value: (r) => r.source },
  ]);
  res.set('Content-Type', 'text/csv; charset=utf-8');
  res.set('Content-Disposition', `attachment; filename="reservations-${new Date().toISOString().slice(0, 10)}.csv"`);
  res.send(csv);
});

router.get('/:id', async (req, res) => {
  const r = await load(req.params.id);
  await r.populate([{ path: 'offer', select: 'title slug category status' }, { path: 'assignedTo', select: 'name email' }]);
  const settings = await Settings.get();
  res.json({ ok: true, data: r, tracking: publicTracking(r, settings, r.lang) });
});

/** Réservation saisie par l'équipe (téléphone, agence, WhatsApp). */
router.post('/', validate(adminReservationSchema), async (req, res) => {
  const { reservation } = await createReservation(req.body, { source: req.body.source, admin: req.admin });
  await audit(req, { action: 'create', entity: 'reservation', entityId: reservation._id, label: reservation.reference });
  res.status(201).json({ ok: true, data: reservation, message: 'Réservation créée.' });
});

/** Mise à jour des informations du dossier (contact, pèlerins, notes, remise, statut d'annulation). */
router.patch('/:id', async (req, res) => {
  const r = await load(req.params.id);
  const b = req.body || {};
  const changed = [];
  if (b.contact && typeof b.contact === 'object') {
    for (const k of ['fullName', 'phone', 'email', 'city']) {
      if (typeof b.contact[k] === 'string') r.contact[k] = b.contact[k].slice(0, 160);
    }
    changed.push('contact');
  }
  if (Array.isArray(b.travelers)) {
    r.travelers = b.travelers.slice(0, 60).map((t) => ({
      fullName: String(t.fullName || '').slice(0, 120),
      passportNumber: String(t.passportNumber || '').slice(0, 40),
      phone: String(t.phone || '').slice(0, 30),
    }));
    changed.push('pèlerins');
  }
  if (Number.isInteger(b.travelersCount) && b.travelersCount >= 1 && b.travelersCount <= 60) {
    r.travelersCount = b.travelersCount;
    r.total = r.snapshot.unitPrice * b.travelersCount;
    r.depositDue = Math.round(((r.total - (r.discount || 0)) * r.depositPercent) / 100);
    changed.push('nombre de pèlerins');
  }
  if (Number.isFinite(b.discount) && b.discount >= 0) {
    r.discount = Math.min(b.discount, r.total);
    r.depositDue = Math.round(((r.total - r.discount) * r.depositPercent) / 100);
    changed.push('remise');
  }
  if (typeof b.publicNote === 'string') {
    r.publicNote = b.publicNote.slice(0, 1000);
    changed.push('message au pèlerin');
  }
  if (typeof b.internalNotes === 'string') {
    r.internalNotes = b.internalNotes.slice(0, 5000);
    changed.push('notes internes');
  }
  if (b.assignedTo === null || mongoose.isValidObjectId(b.assignedTo)) {
    r.assignedTo = b.assignedTo || undefined;
    changed.push('conseiller');
  }
  if (b.status === 'cancelled' && r.status !== 'cancelled') {
    r.status = 'cancelled';
    r.cancelledAt = new Date();
    r.cancelReason = String(b.cancelReason || '').slice(0, 500);
    changed.push('annulation');
  } else if (b.status === 'reopen' && r.status === 'cancelled') {
    r.status = 'pending_payment';
    r.cancelledAt = undefined;
    changed.push('réouverture');
  }
  r.recompute();
  await r.save();
  await audit(req, { action: 'update', entity: 'reservation', entityId: r._id, label: r.reference, summary: changed.join(', ') });
  res.json({ ok: true, data: r, message: 'Dossier mis à jour.' });
});

/** Mise à jour d'une étape du dossier (visa, billets…). */
router.patch('/:id/steps/:key', async (req, res) => {
  const r = await load(req.params.id);
  const step = r.steps.find((s) => s.key === req.params.key);
  if (!step) throw ApiError.notFound('Étape introuvable.');
  const b = req.body || {};
  if (STEP_STATUS.includes(b.status)) step.status = b.status;
  if (b.date === null) step.date = undefined;
  else if (b.date && !Number.isNaN(Date.parse(b.date))) step.date = new Date(b.date);
  else if (b.status === 'done' && !step.date) step.date = new Date();
  if (typeof b.note === 'string') step.note = b.note.slice(0, 500);
  await r.save();
  await audit(req, { action: 'step', entity: 'reservation', entityId: r._id, label: r.reference, summary: `${step.key} → ${step.status}` });
  res.json({ ok: true, data: r, message: 'Étape mise à jour.' });
});

/** Ajout d'une étape personnalisée au dossier. */
router.post('/:id/steps', async (req, res) => {
  const r = await load(req.params.id);
  const label = String(req.body?.label || '').trim().slice(0, 120);
  if (!label) throw ApiError.badRequest("Libellé de l'étape requis.");
  const key = `perso-${Date.now().toString(36)}`;
  r.steps.push({ key, label: { fr: label, en: String(req.body?.labelEn || ''), ar: String(req.body?.labelAr || '') }, status: 'todo' });
  await r.save();
  await audit(req, { action: 'step', entity: 'reservation', entityId: r._id, label: r.reference, summary: `ajout étape ${label}` });
  res.status(201).json({ ok: true, data: r });
});

/** Enregistrement d'un paiement reçu (Wave, Orange Money, espèces…). */
router.post('/:id/payments', validate(paymentSchema), async (req, res) => {
  const r = await load(req.params.id);
  if (r.status === 'cancelled') throw ApiError.badRequest('Réservation annulée : paiement impossible.');
  r.payments.push({ ...req.body, paidAt: req.body.paidAt || new Date(), recordedBy: req.admin._id, recordedByName: req.admin.name });
  r.recompute();
  await r.save();
  await audit(req, {
    action: 'payment',
    entity: 'reservation',
    entityId: r._id,
    label: r.reference,
    summary: `${req.body.amount} ${r.snapshot.currency} (${METHOD_LABEL[req.body.method] || req.body.method})`,
  });
  res.status(201).json({ ok: true, data: r, message: 'Paiement enregistré.' });
});

router.delete('/:id/payments/:paymentId', async (req, res) => {
  const r = await load(req.params.id);
  const p = r.payments.id(req.params.paymentId);
  if (!p) throw ApiError.notFound('Paiement introuvable.');
  const summary = `${p.amount} ${r.snapshot.currency} supprimé`;
  p.deleteOne();
  r.recompute();
  await r.save();
  await audit(req, { action: 'payment_delete', entity: 'reservation', entityId: r._id, label: r.reference, summary });
  res.json({ ok: true, data: r, message: 'Paiement supprimé.' });
});

/** Lien WhatsApp vers le client, avec le récapitulatif de son dossier. */
router.get('/:id/whatsapp', async (req, res) => {
  const r = await load(req.params.id);
  const settings = await Settings.get();
  const tracking = publicTracking(r, settings, r.lang);
  const clientNumber = String(r.contact.phone || '').replace(/\D/g, '');
  const to = clientNumber.length === 9 ? `221${clientNumber}` : clientNumber;
  const text = [
    `Assalamou alaykoum ${r.contact.fullName},`,
    `Votre dossier ${r.reference} (${r.snapshot.offerTitle} – ${r.snapshot.packageName}).`,
    `Total : ${tracking.total} ${tracking.currency} · Payé : ${r.amountPaid} · Solde : ${r.balance}.`,
    settings.agencyName,
  ].join('\n');
  res.json({
    ok: true,
    data: {
      toClient: to ? `https://wa.me/${to}?text=${encodeURIComponent(text)}` : null,
      paymentLink: buildWhatsappLink(settings, 'payment', { reference: r.reference, offre: r.snapshot.offerTitle, solde: r.balance, nom: r.contact.fullName }, r.lang),
    },
  });
});

/** Suppression définitive : réservée au super-administrateur (préférer l'annulation). */
router.delete('/:id', async (req, res) => {
  if (req.admin.role !== 'superadmin') throw ApiError.forbidden("Seul le super-administrateur peut supprimer un dossier. Utilisez l'annulation.");
  const r = await load(req.params.id);
  await r.deleteOne();
  await audit(req, { action: 'delete', entity: 'reservation', entityId: r._id, label: r.reference });
  res.json({ ok: true, message: 'Réservation supprimée.' });
});

export default router;
