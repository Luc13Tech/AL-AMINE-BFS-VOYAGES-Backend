import mongoose from 'mongoose';

const { Schema } = mongoose;

/** Texte traduit : français (obligatoire en pratique), anglais, arabe. */
export const I18n = new Schema(
  {
    fr: { type: String, trim: true, default: '', maxlength: 20000 },
    en: { type: String, trim: true, default: '', maxlength: 20000 },
    ar: { type: String, trim: true, default: '', maxlength: 20000 },
  },
  { _id: false }
);

export const i18nField = (required = false) => ({
  type: I18n,
  default: () => ({}),
  ...(required
    ? {
        validate: {
          validator: (v) => Boolean(v && v.fr && v.fr.trim()),
          message: 'Le texte en français est obligatoire.',
        },
      }
    : {}),
});

/**
 * Photo ou vidéo attachée à un contenu (offre, événement, service, section de page…).
 * Chaque formulaire de l'admin accepte une ou plusieurs photos, ou une ou plusieurs vidéos.
 */
export const MediaItem = new Schema(
  {
    media: { type: Schema.Types.ObjectId, ref: 'Media' },
    type: { type: String, enum: ['image', 'video'], required: true },
    url: { type: String, required: true, trim: true, maxlength: 1000 },
    publicId: { type: String, trim: true, default: '' },
    poster: { type: String, trim: true, default: '' },
    width: Number,
    height: Number,
    duration: Number,
    alt: i18nField(),
    caption: i18nField(),
  },
  { _id: true }
);

export const Seo = new Schema(
  {
    title: i18nField(),
    description: i18nField(),
    image: { type: String, trim: true, default: '' },
  },
  { _id: false }
);

/** Liste de textes traduits (ex. prestations incluses). */
export const I18nList = { type: [I18n], default: [] };

export const PUBLISH_STATUS = ['draft', 'published', 'archived'];

/** Options communes : dates automatiques et sortie JSON propre. */
export const baseOptions = {
  timestamps: true,
  toJSON: {
    virtuals: true,
    versionKey: false,
    transform(doc, ret) {
      delete ret.id;
      return ret;
    },
  },
  toObject: { virtuals: true },
};
