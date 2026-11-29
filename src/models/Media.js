import mongoose from 'mongoose';
import { i18nField, baseOptions } from './_shared.js';

const { Schema } = mongoose;

/**
 * Médiathèque : chaque photo ou vidéo envoyée sur Cloudinary.
 * gallery = "photos" ou "videos" : le fichier apparaît sur la page Photos ou Vidéos du site.
 */
const MediaSchema = new Schema(
  {
    type: { type: String, enum: ['image', 'video'], required: true, index: true },
    url: { type: String, required: true, trim: true, maxlength: 1000 },
    publicId: { type: String, trim: true, default: '', index: true },
    poster: { type: String, trim: true, default: '' },
    format: { type: String, default: '' },
    bytes: Number,
    width: Number,
    height: Number,
    duration: Number,
    originalName: { type: String, default: '', maxlength: 255 },
    folder: { type: String, default: '' },

    title: i18nField(),
    caption: i18nField(),
    alt: i18nField(),
    place: i18nField(), // ex. "La Mecque", "Médine"
    tags: { type: [String], default: [] },

    gallery: { type: String, enum: ['none', 'photos', 'videos'], default: 'none', index: true },
    tall: { type: Boolean, default: false },
    visible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },

    source: { type: String, enum: ['cloudinary', 'legacy', 'external'], default: 'cloudinary' },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'Admin' },
  },
  baseOptions
);

MediaSchema.index({ gallery: 1, visible: 1, order: 1 });

export default mongoose.model('Media', MediaSchema);
