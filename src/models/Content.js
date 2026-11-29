import mongoose from 'mongoose';
import { i18nField, MediaItem, baseOptions } from './_shared.js';

const { Schema } = mongoose;

/** Témoignages de pèlerins. */
const TestimonialSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    city: i18nField(),
    trip: i18nField(), // ex. "Hajj 1446"
    text: i18nField(true),
    rating: { type: Number, min: 1, max: 5 },
    media: { type: [MediaItem], default: [] },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  baseOptions
);

/** Questions fréquentes, rangées par page (accueil, oumra, hajj, services, contact…). */
const FaqSchema = new Schema(
  {
    page: { type: String, default: 'general', index: true, maxlength: 40 },
    question: i18nField(true),
    answer: i18nField(true),
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  baseOptions
);

/** Membres ou pôles de l'équipe. */
const TeamMemberSchema = new Schema(
  {
    name: i18nField(true),
    role: i18nField(),
    bio: i18nField(),
    photo: { type: MediaItem, default: null },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  baseOptions
);

export const Testimonial = mongoose.model('Testimonial', TestimonialSchema);
export const Faq = mongoose.model('Faq', FaqSchema);
export const TeamMember = mongoose.model('TeamMember', TeamMemberSchema);
