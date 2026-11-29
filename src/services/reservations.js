import Offer from '../models/Offer.js';
import Reservation, { DEFAULT_STEPS } from '../models/Reservation.js';
import Settings from '../models/Settings.js';
import { nextSequence } from '../models/Counter.js';
import ApiError from '../utils/ApiError.js';
import { bookedSeats } from './seats.js';
import { buildWhatsappLink } from './whatsapp.js';

const tr = (v, lang = 'fr') => (v && ((v[lang] && v[lang].trim()) || v.fr)) || '';

/** Nouvelle référence : ABV-2027-0042 (compteur annuel). */
export async function newReference(prefix = 'ABV') {
  const year = new Date().getFullYear();
  const seq = await nextSequence(`${prefix}-${year}`);
  return `${prefix}-${year}-${String(seq).padStart(4, '0')}`;
}

/**
 * Crée une réservation après vérification de l'offre, du package et des places.
 * Utilisée par le site (source "site") et par l'admin (saisie manuelle).
 */
export async function createReservation(data, { source = 'site', admin = null } = {}) {
  const offer = await Offer.findById(data.offerId);
  const fromAdmin = Boolean(admin);
  if (!offer || (!fromAdmin && offer.status !== 'published')) throw ApiError.notFound('Offre introuvable ou indisponible.');
  if (!fromAdmin && !offer.bookingOpen) throw ApiError.badRequest('Les réservations en ligne sont fermées pour cette offre.');

  const pkg = offer.packages.id(data.packageId);
  if (!pkg || (!fromAdmin && pkg.active === false)) throw ApiError.badRequest('Package introuvable pour cette offre.');

  if (pkg.seatsTotal > 0 && !(fromAdmin && data.ignoreSeats)) {
    const booked = await bookedSeats([offer._id]);
    const used = (booked.get(`${offer._id}:${pkg._id}`) || 0) + (pkg.seatsAdjust || 0);
    const left = Math.max(0, pkg.seatsTotal - used);
    if (data.travelersCount > left) {
      throw ApiError.conflict(
        left === 0 ? 'Ce package est complet.' : `Il ne reste que ${left} place(s) pour ce package.`
      );
    }
  }

  const settings = await Settings.get();
  const unitPrice = fromAdmin && Number.isFinite(data.unitPrice) ? data.unitPrice : pkg.price;
  const total = unitPrice * data.travelersCount;
  const depositPercent = Number.isFinite(offer.depositPercent) ? offer.depositPercent : settings.depositPercent;
  const discount = fromAdmin ? data.discount || 0 : 0;
  const depositDue = Math.round(((total - discount) * depositPercent) / 100);
  const lang = data.lang || 'fr';

  const reservation = new Reservation({
    reference: await newReference(),
    offer: offer._id,
    packageId: pkg._id,
    snapshot: {
      offerTitle: tr(offer.title),
      offerSlug: offer.slug,
      category: offer.category,
      packageName: tr(pkg.name),
      unitPrice,
      departureDate: offer.departureDate,
      returnDate: offer.returnDate,
      currency: settings.currency,
    },
    contact: { fullName: data.fullName, phone: data.phone, email: data.email || '', city: data.city || '' },
    travelersCount: data.travelersCount,
    travelers: (data.travelers || []).filter((t) => t.fullName),
    message: data.message || '',
    total,
    discount,
    depositPercent,
    depositDue,
    lang,
    source,
    assignedTo: admin?._id,
    steps: DEFAULT_STEPS.map((s) => ({ ...s, status: 'todo' })),
  });
  reservation.recompute();
  await reservation.save();

  const whatsappUrl = buildWhatsappLink(
    settings,
    'reservation',
    {
      reference: reservation.reference,
      offre: tr(offer.title, lang),
      package: tr(pkg.name, lang),
      pelerins: reservation.travelersCount,
      total: total - discount,
      acompte: depositDue,
      nom: reservation.contact.fullName,
      telephone: reservation.contact.phone,
    },
    lang
  );

  return { reservation, whatsappUrl };
}

/** Informations visibles par le pèlerin dans le suivi sans compte. */
export function publicTracking(r, settings, lang = 'fr') {
  const whatsappUrl =
    r.status !== 'cancelled' && r.balance > 0
      ? buildWhatsappLink(
          settings,
          r.amountPaid > 0 ? 'payment' : 'reservation',
          {
            reference: r.reference,
            offre: r.snapshot.offerTitle,
            package: r.snapshot.packageName,
            pelerins: r.travelersCount,
            total: r.total - (r.discount || 0),
            acompte: Math.max(0, r.depositDue - r.amountPaid),
            solde: r.balance,
            nom: r.contact.fullName,
            telephone: r.contact.phone,
          },
          lang
        )
      : null;
  return {
    reference: r.reference,
    status: r.status,
    offer: {
      title: r.snapshot.offerTitle,
      slug: r.snapshot.offerSlug,
      package: r.snapshot.packageName,
      departureDate: r.snapshot.departureDate,
      returnDate: r.snapshot.returnDate,
    },
    fullName: r.contact.fullName,
    travelersCount: r.travelersCount,
    currency: r.snapshot.currency,
    total: r.total - (r.discount || 0),
    depositDue: r.depositDue,
    amountPaid: r.amountPaid,
    balance: r.balance,
    payments: r.payments.map((p) => ({ amount: p.amount, method: p.method, paidAt: p.paidAt })),
    steps: r.steps.map((s) => ({ key: s.key, label: s.label?.[lang] || s.label?.fr || s.key, status: s.status, date: s.date, note: s.note })),
    note: r.publicNote,
    createdAt: r.createdAt,
    whatsappUrl,
  };
}
