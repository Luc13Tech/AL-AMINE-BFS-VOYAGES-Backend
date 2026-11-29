import { Router } from 'express';
import mongoose from 'mongoose';
import Settings from '../models/Settings.js';
import Page from '../models/Page.js';
import Offer from '../models/Offer.js';
import Service from '../models/Service.js';
import Event from '../models/Event.js';
import Media from '../models/Media.js';
import Reservation from '../models/Reservation.js';
import Quote from '../models/Quote.js';
import { Testimonial, Faq, TeamMember } from '../models/Content.js';
import ApiError from '../utils/ApiError.js';
import { localize, requestLang } from '../utils/i18n.js';
import { qs, qsInt } from '../utils/sanitize.js';
import { samePhone } from '../utils/text.js';
import { validate, reservationSchema, trackSchema, quoteSchema } from '../validators/schemas.js';
import { formLimiter, trackLimiter } from '../middleware/rateLimits.js';
import { offersWithSeats } from '../services/seats.js';
import { createReservation, newReference, publicTracking } from '../services/reservations.js';
import { buildWhatsappLink, whatsappDigits } from '../services/whatsapp.js';

const router = Router();

/** Réponse JSON, traduite si ?lang=fr|en|ar est fourni. */
const send = (req, res, data, extra = {}) => {
  res.json({ ok: true, ...extra, data: localize(JSON.parse(JSON.stringify(data)), requestLang(req)) });
};

/** Petit cache navigateur/CDN pour les contenus publics. */
const cache = (seconds) => (req, res, next) => {
  res.set('Cache-Control', `public, max-age=${seconds}, stale-while-revalidate=${seconds * 4}`);
  next();
};

const isId = (v) => mongoose.isValidObjectId(v) && /^[a-f0-9]{24}$/i.test(v);
const bySlugOrId = (value) => (isId(value) ? { _id: value } : { slug: String(value).toLowerCase().slice(0, 90) });

/* ---------- Réglages publics de l'agence ---------- */
router.get('/settings', cache(60), async (req, res) => {
  const s = (await Settings.get()).toJSON();
  delete s.key;
  s.whatsappLink = buildWhatsappLink(s, 'general', {}, requestLang(req) || 'fr');
  s.whatsappNumber = whatsappDigits(s);
  send(req, res, s);
});

/* ---------- Pages (textes et images de chaque page) ---------- */
router.get('/pages/:slug', cache(60), async (req, res) => {
  const page = await Page.findOne({ slug: String(req.params.slug).toLowerCase().slice(0, 60), published: true }).lean();
  if (!page) throw ApiError.notFound('Page introuvable.');
  page.sections = (page.sections || []).filter((s) => s.visible !== false).sort((a, b) => a.order - b.order);
  send(req, res, page);
});

/* ---------- Offres (Oumra, Hajj, Ziarra…) ---------- */
router.get('/offers', cache(30), async (req, res) => {
  const filter = { status: { $in: ['published', 'full'] } };
  const category = qs(req, 'category', 20);
  if (category) filter.category = category;
  if (qs(req, 'featured') === 'true') filter.featured = true;
  const limit = qsInt(req, 'limit', 50, 1, 100);
  const offers = await Offer.find(filter).sort({ order: 1, departureDate: 1, createdAt: -1 }).limit(limit);
  send(req, res, await offersWithSeats(offers));
});

router.get('/offers/:slug', cache(30), async (req, res) => {
  const offer = await Offer.findOne({ ...bySlugOrId(req.params.slug), status: { $in: ['published', 'full'] } });
  if (!offer) throw ApiError.notFound('Offre introuvable.');
  const [data] = await offersWithSeats([offer]);
  data.packages = data.packages.filter((p) => p.active !== false).sort((a, b) => a.order - b.order);
  send(req, res, data);
});

/* ---------- Services ---------- */
router.get('/services', cache(60), async (req, res) => {
  const filter = { status: 'published' };
  if (qs(req, 'featured') === 'true') filter.featured = true;
  send(req, res, await Service.find(filter).sort({ order: 1, createdAt: 1 }).lean());
});

router.get('/services/:slug', cache(60), async (req, res) => {
  const service = await Service.findOne({ ...bySlugOrId(req.params.slug), status: 'published' }).lean();
  if (!service) throw ApiError.notFound('Service introuvable.');
  send(req, res, service);
});

/* ---------- Événements, pèlerinages et actualités ---------- */
router.get('/events', cache(60), async (req, res) => {
  const filter = { status: 'published' };
  const type = qs(req, 'type', 20);
  if (type) filter.type = type;
  if (qs(req, 'featured') === 'true') filter.featured = true;
  const page = qsInt(req, 'page', 1, 1, 1000);
  const limit = qsInt(req, 'limit', 12, 1, 50);
  const [items, total] = await Promise.all([
    Event.find(filter).sort({ date: -1, order: 1, createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    Event.countDocuments(filter),
  ]);
  send(req, res, items, { page, limit, total, pages: Math.ceil(total / limit) });
});

router.get('/events/:slug', cache(60), async (req, res) => {
  const event = await Event.findOne({ ...bySlugOrId(req.params.slug), status: 'published' }).lean();
  if (!event) throw ApiError.notFound('Événement introuvable.');
  send(req, res, event);
});

/* ---------- Galeries photos et vidéos ---------- */
router.get('/gallery/:kind', cache(60), async (req, res) => {
  const kind = req.params.kind === 'videos' ? 'videos' : req.params.kind === 'photos' ? 'photos' : null;
  if (!kind) throw ApiError.notFound('Galerie introuvable.');
  const limit = qsInt(req, 'limit', 100, 1, 200);
  const items = await Media.find({ gallery: kind, visible: true })
    .sort({ order: 1, createdAt: -1 })
    .limit(limit)
    .select('-uploadedBy -folder -originalName -bytes')
    .lean();
  send(req, res, items);
});

/* ---------- Témoignages, FAQ, équipe ---------- */
router.get('/testimonials', cache(120), async (req, res) => {
  send(req, res, await Testimonial.find({ visible: true }).sort({ order: 1, createdAt: -1 }).lean());
});

router.get('/faqs', cache(120), async (req, res) => {
  const filter = { visible: true };
  const pageKey = qs(req, 'pageKey', 40) || qs(req, 'page', 40);
  if (pageKey) filter.page = pageKey;
  send(req, res, await Faq.find(filter).sort({ page: 1, order: 1 }).lean());
});

router.get('/team', cache(120), async (req, res) => {
  send(req, res, await TeamMember.find({ visible: true }).sort({ order: 1 }).lean());
});

/* ---------- Réservation : enregistrement puis redirection WhatsApp ---------- */
router.post('/reservations', formLimiter, validate(reservationSchema), async (req, res) => {
  if (req.body.website) throw ApiError.badRequest('Demande refusée.');
  const { reservation, whatsappUrl } = await createReservation(req.body, { source: 'site' });
  res.status(201).json({
    ok: true,
    data: {
      reference: reservation.reference,
      total: reservation.total,
      depositDue: reservation.depositDue,
      currency: reservation.snapshot.currency,
      offer: reservation.snapshot.offerTitle,
      package: reservation.snapshot.packageName,
      travelersCount: reservation.travelersCount,
      whatsappUrl,
    },
    message: whatsappUrl
      ? 'Réservation enregistrée. Finalisez le paiement sur WhatsApp.'
      : "Réservation enregistrée. L'agence vous contactera pour le paiement.",
  });
});

/* ---------- Suivi de dossier sans compte : référence + téléphone ---------- */
router.post('/reservations/track', trackLimiter, validate(trackSchema), async (req, res) => {
  const { reference, phone, lang } = req.body;
  const r = await Reservation.findOne({ reference });
  // Message identique dans les deux cas pour ne pas révéler l'existence d'une référence.
  if (!r || !samePhone(r.contact.phone, phone)) {
    throw ApiError.notFound('Aucun dossier ne correspond à cette référence et ce numéro.');
  }
  const settings = await Settings.get();
  res.json({ ok: true, data: publicTracking(r, settings, lang) });
});

/* ---------- Demande de devis / contact ---------- */
router.post('/quotes', formLimiter, validate(quoteSchema), async (req, res) => {
  const b = req.body;
  if (b.website) throw ApiError.badRequest('Demande refusée.');
  let subject = b.subject;
  const tr = (v) => (v && ((v[b.lang] && v[b.lang].trim()) || v.fr)) || '';
  let offer;
  let service;
  if (b.offerId) {
    offer = await Offer.findOne({ _id: b.offerId, status: { $in: ['published', 'full'] } }).select('title');
    if (offer && !subject) subject = tr(offer.title);
  }
  if (b.serviceId) {
    service = await Service.findOne({ _id: b.serviceId, status: 'published' }).select('title');
    if (service && !subject) subject = tr(service.title);
  }
  const quote = await Quote.create({
    reference: await newReference('DEV'),
    type: b.type,
    offer: offer?._id,
    service: service?._id,
    subjectLabel: subject || b.type,
    fullName: b.fullName,
    phone: b.phone,
    email: b.email || '',
    travelers: b.travelers,
    period: b.period,
    message: b.message,
    lang: b.lang,
  });
  const settings = await Settings.get();
  const whatsappUrl = buildWhatsappLink(
    settings,
    'quote',
    {
      reference: quote.reference,
      service: quote.subjectLabel,
      pelerins: quote.travelers,
      periode: quote.period || '-',
      nom: quote.fullName,
      telephone: quote.phone,
      message: quote.message || '-',
    },
    b.lang
  );
  res.status(201).json({
    ok: true,
    data: { reference: quote.reference, whatsappUrl, email: settings.email || '' },
    message: 'Demande enregistrée.',
  });
});

export default router;
