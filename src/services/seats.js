import mongoose from 'mongoose';
import Reservation from '../models/Reservation.js';

/**
 * Places réservées par package, calculées à partir des réservations non annulées.
 * Retourne une Map "offerId:packageId" → nombre de pèlerins.
 */
export async function bookedSeats(offerIds) {
  const ids = offerIds.map((id) => new mongoose.Types.ObjectId(String(id)));
  if (!ids.length) return new Map();
  const rows = await Reservation.aggregate([
    { $match: { offer: { $in: ids }, status: { $ne: 'cancelled' } } },
    { $group: { _id: { offer: '$offer', pkg: '$packageId' }, seats: { $sum: '$travelersCount' } } },
  ]);
  return new Map(rows.map((r) => [`${r._id.offer}:${r._id.pkg}`, r.seats]));
}

/** Ajoute à chaque package : seatsBooked, seatsLeft (null si places non suivies), soldOut. */
export function withSeats(offer, booked) {
  const o = typeof offer.toJSON === 'function' ? offer.toJSON() : offer;
  let totalLeft = 0;
  let tracked = false;
  o.packages = (o.packages || []).map((p) => {
    const used = (booked.get(`${o._id}:${p._id}`) || 0) + (p.seatsAdjust || 0);
    const left = p.seatsTotal > 0 ? Math.max(0, p.seatsTotal - used) : null;
    if (left !== null) {
      tracked = true;
      totalLeft += left;
    }
    return { ...p, seatsBooked: used, seatsLeft: left, soldOut: left === 0 };
  });
  o.seatsLeft = tracked ? totalLeft : null;
  return o;
}

export async function offersWithSeats(offers) {
  const booked = await bookedSeats(offers.map((o) => o._id));
  return offers.map((o) => withSeats(o, booked));
}
