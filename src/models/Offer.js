import mongoose from 'mongoose';
import { i18nField, I18nList, MediaItem, Seo, baseOptions, PUBLISH_STATUS } from './_shared.js';

const { Schema } = mongoose;

export const OFFER_CATEGORIES = ['oumra', 'hajj', 'ziarra', 'circuit', 'autre'];

/** Package d'une offre : Confort, VIP… avec son prix et ses places. */
const Package = new Schema(
  {
    name: i18nField(true),
    description: i18nField(),
    price: { type: Number, required: true, min: 0 },
    /** Prix barré éventuel (promotion). */
    oldPrice: { type: Number, min: 0 },
    priceLabel: i18nField(), // ex. "par personne", "à partir de"
    board: i18nField(), // ex. "demi-pension"
    hotelMakkah: i18nField(),
    hotelMadinah: i18nField(),
    features: I18nList,
    /** 0 = places illimitées / non suivies. */
    seatsTotal: { type: Number, default: 0, min: 0 },
    /** Places vendues hors plateforme (agence, téléphone) à déduire. */
    seatsAdjust: { type: Number, default: 0 },
    highlighted: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { _id: true }
);

const ProgramDay = new Schema(
  {
    label: i18nField(), // ex. "Jour 1" ou "Jours 2 à 4"
    title: i18nField(true),
    text: i18nField(),
    media: { type: [MediaItem], default: [] },
  },
  { _id: true }
);

const OfferSchema = new Schema(
  {
    category: { type: String, enum: OFFER_CATEGORIES, default: 'oumra', index: true },
    title: i18nField(true),
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 90 },
    kicker: i18nField(), // ex. "Le voyage du cœur"
    badge: i18nField(), // ex. "Ramadan 1448"
    season: { type: String, default: '', maxlength: 40 }, // ex. "1448"
    summary: i18nField(),
    description: i18nField(),

    departureDate: Date,
    returnDate: Date,
    dateLabel: i18nField(), // texte libre si les dates ne sont pas fixées : "Saison 1448 H"
    durationLabel: i18nField(), // ex. "10 jours", "18 à 21 jours"
    destinations: i18nField(), // ex. "La Mecque & Médine"
    departureCity: { type: String, default: 'Dakar', maxlength: 60 },

    packages: { type: [Package], default: [] },
    included: I18nList,
    excluded: I18nList,
    highlights: I18nList,
    program: { type: [ProgramDay], default: [] },
    programNote: i18nField(),
    pricingNote: i18nField(),

    media: { type: [MediaItem], default: [] },

    depositPercent: { type: Number, min: 0, max: 100 }, // vide = valeur des réglages
    bookingOpen: { type: Boolean, default: true },
    status: { type: String, enum: [...PUBLISH_STATUS, 'full'], default: 'draft', index: true },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    seo: { type: Seo, default: () => ({}) },
  },
  baseOptions
);

OfferSchema.index({ status: 1, order: 1, departureDate: 1 });

/** Prix le plus bas parmi les packages actifs. */
OfferSchema.virtual('priceFrom').get(function priceFrom() {
  const prices = (this.packages || []).filter((p) => p.active !== false).map((p) => p.price);
  return prices.length ? Math.min(...prices) : null;
});

export default mongoose.model('Offer', OfferSchema);
