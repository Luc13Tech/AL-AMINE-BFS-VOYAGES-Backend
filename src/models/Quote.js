import mongoose from 'mongoose';
import { baseOptions } from './_shared.js';

const { Schema } = mongoose;

export const QUOTE_STATUS = ['new', 'in_progress', 'done', 'archived'];

/** Demandes de devis et messages envoyés depuis le formulaire de contact. */
const QuoteSchema = new Schema(
  {
    reference: { type: String, unique: true, sparse: true },
    type: { type: String, default: 'oumra', maxlength: 40 },
    offer: { type: Schema.Types.ObjectId, ref: 'Offer' },
    service: { type: Schema.Types.ObjectId, ref: 'Service' },
    subjectLabel: { type: String, default: '', maxlength: 200 },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    phone: { type: String, required: true, trim: true, maxlength: 30 },
    email: { type: String, trim: true, lowercase: true, default: '', maxlength: 160 },
    travelers: { type: Number, min: 1, max: 200, default: 1 },
    period: { type: String, trim: true, default: '', maxlength: 120 },
    message: { type: String, trim: true, default: '', maxlength: 3000 },
    status: { type: String, enum: QUOTE_STATUS, default: 'new', index: true },
    internalNotes: { type: String, default: '', maxlength: 5000 },
    handledBy: { type: Schema.Types.ObjectId, ref: 'Admin' },
    lang: { type: String, enum: ['fr', 'en', 'ar'], default: 'fr' },
  },
  baseOptions
);

QuoteSchema.index({ createdAt: -1 });

export default mongoose.model('Quote', QuoteSchema);
