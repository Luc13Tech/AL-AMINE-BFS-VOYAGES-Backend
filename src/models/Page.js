import mongoose from 'mongoose';
import { i18nField, MediaItem, Seo, baseOptions } from './_shared.js';

const { Schema } = mongoose;

/** Élément répétable d'une section : carte, étape, valeur, engagement, chiffre… */
const SectionItem = new Schema(
  {
    title: i18nField(),
    text: i18nField(),
    icon: { type: String, default: '', maxlength: 60 },
    value: { type: String, default: '', maxlength: 60 },
    link: { type: String, default: '', maxlength: 500 },
    media: { type: [MediaItem], default: [] },
    visible: { type: Boolean, default: true },
  },
  { _id: true }
);

const Cta = new Schema(
  {
    label: i18nField(),
    url: { type: String, default: '', maxlength: 500 },
    style: { type: String, default: 'primary' },
  },
  { _id: true }
);

/** Section d'une page, entièrement modifiable depuis l'admin. */
const Section = new Schema(
  {
    key: { type: String, required: true, trim: true, maxlength: 60 },
    type: { type: String, default: 'content', maxlength: 40 }, // hero, content, cards, steps, list, gallery, quote, cta, faq…
    kicker: i18nField(),
    title: i18nField(),
    subtitle: i18nField(),
    body: i18nField(),
    items: { type: [SectionItem], default: [] },
    media: { type: [MediaItem], default: [] },
    ctas: { type: [Cta], default: [] },
    note: i18nField(),
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { _id: true }
);

const PageSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 60 },
    name: i18nField(true),
    seo: { type: Seo, default: () => ({}) },
    sections: { type: [Section], default: [] },
    published: { type: Boolean, default: true },
  },
  baseOptions
);

export default mongoose.model('Page', PageSchema);
