import { Router } from 'express';
import Reservation from '../../models/Reservation.js';
import Quote from '../../models/Quote.js';
import Offer from '../../models/Offer.js';
import Media from '../../models/Media.js';
import Event from '../../models/Event.js';
import AuditLog from '../../models/AuditLog.js';
import { offersWithSeats } from '../../services/seats.js';

const router = Router();

/** Chiffres du tableau de bord : uniquement des données réelles, calculées depuis la base. */
router.get('/', async (req, res) => {
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const yearAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1);

  const [
    reservationsMonth,
    reservationsTotal,
    collectedMonthAgg,
    balanceAgg,
    quotesNew,
    perMonth,
    paymentsPerMonth,
    byStatus,
    recent,
    activity,
    openOffers,
    mediaCount,
    eventsCount,
  ] = await Promise.all([
    Reservation.countDocuments({ createdAt: { $gte: monthStart }, status: { $ne: 'cancelled' } }),
    Reservation.countDocuments({ status: { $ne: 'cancelled' } }),
    Reservation.aggregate([
      { $unwind: '$payments' },
      { $match: { 'payments.paidAt': { $gte: monthStart } } },
      { $group: { _id: null, sum: { $sum: '$payments.amount' } } },
    ]),
    Reservation.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, balance: { $sum: '$balance' }, paid: { $sum: '$amountPaid' }, travelers: { $sum: '$travelersCount' } } },
    ]),
    Quote.countDocuments({ status: 'new' }),
    Reservation.aggregate([
      { $match: { createdAt: { $gte: yearAgo }, status: { $ne: 'cancelled' } } },
      { $group: { _id: { y: { $year: '$createdAt' }, m: { $month: '$createdAt' } }, count: { $sum: 1 }, travelers: { $sum: '$travelersCount' } } },
    ]),
    Reservation.aggregate([
      { $unwind: '$payments' },
      { $match: { 'payments.paidAt': { $gte: yearAgo } } },
      { $group: { _id: { y: { $year: '$payments.paidAt' }, m: { $month: '$payments.paidAt' } }, sum: { $sum: '$payments.amount' } } },
    ]),
    Reservation.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Reservation.find().sort({ createdAt: -1 }).limit(8).select('reference contact.fullName snapshot travelersCount total amountPaid balance status createdAt'),
    AuditLog.find({ action: { $nin: ['login_failed'] } }).sort({ createdAt: -1 }).limit(12),
    Offer.find({ status: { $in: ['published', 'full'] } }).sort({ departureDate: 1 }).limit(20),
    Media.countDocuments(),
    Event.countDocuments({ status: 'published' }),
  ]);

  // Série des 12 derniers mois (mois sans activité = 0).
  const months = [];
  for (let i = 11; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const y = d.getFullYear();
    const m = d.getMonth() + 1;
    const r = perMonth.find((x) => x._id.y === y && x._id.m === m);
    const p = paymentsPerMonth.find((x) => x._id.y === y && x._id.m === m);
    months.push({ month: `${y}-${String(m).padStart(2, '0')}`, reservations: r?.count || 0, travelers: r?.travelers || 0, collected: p?.sum || 0 });
  }

  const offers = await offersWithSeats(openOffers);
  const seatsLeft = offers.reduce((s, o) => s + (o.seatsLeft || 0), 0);

  res.json({
    ok: true,
    data: {
      kpis: {
        reservationsMonth,
        reservationsTotal,
        collectedMonth: collectedMonthAgg[0]?.sum || 0,
        collectedTotal: balanceAgg[0]?.paid || 0,
        outstandingBalance: balanceAgg[0]?.balance || 0,
        travelersTotal: balanceAgg[0]?.travelers || 0,
        quotesNew,
        seatsLeft,
        offersOpen: offers.length,
        mediaCount,
        eventsCount,
      },
      byStatus: Object.fromEntries(byStatus.map((s) => [s._id, s.count])),
      months,
      upcoming: offers
        .filter((o) => !o.departureDate || new Date(o.departureDate) >= now)
        .slice(0, 6)
        .map((o) => ({ _id: o._id, title: o.title, departureDate: o.departureDate, seatsLeft: o.seatsLeft, status: o.status })),
      recent,
      activity,
    },
  });
});

export default router;
