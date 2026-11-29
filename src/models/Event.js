import mongoose from 'mongoose';
import { i18nField, MediaItem, Seo, baseOptions, PUBLISH_STATUS } from './_shared.js';

const { Schema } = mongoose;

export const EVENT_TYPES = ['pelerinage', 'evenement', 'actualite', 'seminaire', 'depart', 'retour', 'autre'];

/**
 * Événements, pèlerinages passés, actualités et départs de l'agence,
 * chacun avec ses photos et/ou vidéos ajoutées depuis l'admin.
 */
const EventSchema = new Schema(
  {
    type: { type: String, enum: EVENT_TYPES, default: 'evenement', index: true },
    title: i18nField(true),
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 90 },
    date: Date,
    endDate: Date,
    location: i18nField(),
    excerpt: i18nField(),
    body: i18nField(),
    media: { type: [MediaItem], default: [] },
    offer: { type: Schema.Types.ObjectId, ref: 'Offer' },
    status: { type: String, enum: PUBLISH_STATUS, default: 'draft', index: true },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    seo: { type: Seo, default: () => ({}) },
  },
  baseOptions
);

EventSchema.index({ status: 1, date: -1 });

export default mongoose.model('Event', EventSchema);
