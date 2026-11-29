import mongoose from 'mongoose';
import { i18nField, MediaItem, Seo, baseOptions } from './_shared.js';

const { Schema } = mongoose;

const Phone = new Schema(
  {
    label: i18nField(),
    number: { type: String, trim: true, maxlength: 40 },
    whatsapp: { type: Boolean, default: false },
  },
  { _id: true }
);

const Stat = new Schema(
  {
    value: { type: Number, default: 0 },
    suffix: { type: String, default: '', maxlength: 10 },
    display: { type: String, default: '', maxlength: 20 }, // ex. "24/7" quand ce n'est pas un nombre
    label: i18nField(),
  },
  { _id: true }
);

const SettingsSchema = new Schema(
  {
    key: { type: String, default: 'main', unique: true },

    agencyName: { type: String, trim: true, default: 'AL AMINE BFS VOYAGES', maxlength: 120 },
    shortName: { type: String, trim: true, default: 'AL AMINE BFS', maxlength: 60 },
    slogan: i18nField(),
    logo: { type: MediaItem, default: null },
    favicon: { type: String, default: '' },

    address: i18nField(),
    city: { type: String, default: 'Dakar' },
    country: { type: String, default: 'Sénégal' },
    map: {
      lat: { type: Number, default: 14.6826 },
      lng: { type: Number, default: -17.4403 },
      zoom: { type: Number, default: 16 },
    },
    hours: i18nField(),

    phones: { type: [Phone], default: [] },
    /** Numéro WhatsApp utilisé pour toutes les redirections (réservation, paiement, devis). */
    whatsappNumber: { type: String, trim: true, default: '', maxlength: 30 },
    email: { type: String, trim: true, lowercase: true, default: '', maxlength: 160 },

    socials: {
      facebook: { type: String, default: '' },
      instagram: { type: String, default: '' },
      tiktok: { type: String, default: '' },
      youtube: { type: String, default: '' },
      snapchat: { type: String, default: '' },
      x: { type: String, default: '' },
    },

    legal: {
      legalForm: { type: String, default: '' },
      ninea: { type: String, default: '' },
      rccm: { type: String, default: '' },
      publicationDirector: { type: String, default: '' },
      host: i18nField(),
    },

    stats: { type: [Stat], default: [] },

    /**
     * Modèles des messages WhatsApp pré-remplis. Variables disponibles :
     * {agence} {reference} {offre} {package} {pelerins} {total} {acompte} {solde} {devise} {nom} {telephone} {lien} {service} {message}
     */
    whatsappTemplates: {
      reservation: i18nField(),
      payment: i18nField(),
      quote: i18nField(),
      general: i18nField(),
    },

    currency: { type: String, default: 'FCFA', maxlength: 10 },
    depositPercent: { type: Number, default: 30, min: 0, max: 100 },

    seo: { type: Seo, default: () => ({}) },
    languages: { type: [String], default: ['fr', 'en', 'ar'] },
    defaultLanguage: { type: String, default: 'fr' },

    announcement: {
      active: { type: Boolean, default: false },
      text: i18nField(),
      link: { type: String, default: '' },
    },

    maintenance: {
      active: { type: Boolean, default: false },
      message: i18nField(),
    },
  },
  baseOptions
);

/** Retourne les réglages (et les crée s'ils n'existent pas encore). */
SettingsSchema.statics.get = async function get() {
  let s = await this.findOne({ key: 'main' });
  if (!s) s = await this.create({ key: 'main' });
  return s;
};

export default mongoose.model('Settings', SettingsSchema);
