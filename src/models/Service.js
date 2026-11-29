import mongoose from 'mongoose';
import { i18nField, I18nList, MediaItem, Seo, baseOptions, PUBLISH_STATUS } from './_shared.js';

const { Schema } = mongoose;

/** Services complémentaires : billets d'avion, visas, ziarra… */
const ServiceSchema = new Schema(
  {
    title: i18nField(true),
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 90 },
    icon: { type: String, default: '', maxlength: 60 },
    summary: i18nField(),
    description: i18nField(),
    features: I18nList,
    requiredDocuments: I18nList,
    delayLabel: i18nField(), // ex. "Délai" / "Durée"
    delayValue: i18nField(), // ex. "5–10 jours ouvrés"
    price: { type: Number, min: 0 }, // vide = sur devis
    priceLabel: i18nField(), // ex. "À partir de"
    note: i18nField(),
    media: { type: [MediaItem], default: [] },
    /** Une demande pour ce service passe par le formulaire de devis et WhatsApp. */
    quoteEnabled: { type: Boolean, default: true },
    status: { type: String, enum: PUBLISH_STATUS, default: 'draft', index: true },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    seo: { type: Seo, default: () => ({}) },
  },
  baseOptions
);

export default mongoose.model('Service', ServiceSchema);
