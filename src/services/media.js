import fs from 'node:fs/promises';
import { cloudinary, cloudinaryReady, folderFor, videoPosterUrl } from '../config/cloudinary.js';
import Media from '../models/Media.js';
import ApiError from '../utils/ApiError.js';
import { mediaTypeOf } from '../middleware/upload.js';

function ensureCloudinary() {
  if (!cloudinaryReady()) {
    throw new ApiError(503, "Cloudinary n'est pas configuré (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET).");
  }
}

/** Envoie un fichier temporaire sur Cloudinary et crée la fiche dans la médiathèque. */
export async function uploadFile(file, { folder = 'divers', adminId, meta = {} } = {}) {
  ensureCloudinary();
  const type = mediaTypeOf(file.mimetype);
  const options = {
    folder: folderFor(folder),
    resource_type: type,
    use_filename: false,
    unique_filename: true,
    overwrite: false,
  };
  let result;
  try {
    result =
      type === 'video' && file.size > 20 * 1024 * 1024
        ? await cloudinary.uploader.upload_large(file.path, { ...options, chunk_size: 20 * 1024 * 1024 })
        : await cloudinary.uploader.upload(file.path, options);
  } finally {
    await fs.unlink(file.path).catch(() => {});
  }
  return Media.create({
    type,
    url: result.secure_url,
    publicId: result.public_id,
    poster: type === 'video' ? videoPosterUrl(result.public_id) : '',
    format: result.format || '',
    bytes: result.bytes,
    width: result.width,
    height: result.height,
    duration: result.duration,
    originalName: String(file.originalname || '').slice(0, 255),
    folder: options.folder,
    uploadedBy: adminId,
    ...meta,
  });
}

/** Supprime les fichiers temporaires restants (en cas d'erreur au milieu d'un envoi multiple). */
export async function cleanupTemp(files = []) {
  await Promise.all(files.map((f) => fs.unlink(f.path).catch(() => {})));
}

/** Signature pour un envoi direct du navigateur vers Cloudinary (recommandé pour les grosses vidéos). */
export function signUpload(folder = 'divers') {
  ensureCloudinary();
  const timestamp = Math.round(Date.now() / 1000);
  const params = { timestamp, folder: folderFor(folder) };
  const signature = cloudinary.utils.api_sign_request(params, cloudinary.config().api_secret);
  return {
    ...params,
    signature,
    apiKey: cloudinary.config().api_key,
    cloudName: cloudinary.config().cloud_name,
    uploadUrl: `https://api.cloudinary.com/v1_1/${cloudinary.config().cloud_name}/auto/upload`,
  };
}

/** Enregistre dans la médiathèque un fichier envoyé directement sur Cloudinary par le navigateur. */
export async function registerDirectUpload(data, adminId) {
  ensureCloudinary();
  const cloudName = cloudinary.config().cloud_name;
  const url = String(data.secure_url || data.url || '');
  const publicId = String(data.public_id || data.publicId || '');
  const root = folderFor('x').split('/')[0];
  if (!url.startsWith(`https://res.cloudinary.com/${cloudName}/`) || !publicId.startsWith(`${root}/`)) {
    throw ApiError.badRequest('Fichier Cloudinary non reconnu.');
  }
  // Vérifie auprès de Cloudinary que le fichier existe vraiment.
  const type = data.resource_type === 'video' ? 'video' : 'image';
  const info = await cloudinary.api.resource(publicId, { resource_type: type }).catch(() => null);
  if (!info) throw ApiError.badRequest('Fichier introuvable sur Cloudinary.');
  return Media.create({
    type,
    url: info.secure_url,
    publicId: info.public_id,
    poster: type === 'video' ? videoPosterUrl(info.public_id) : '',
    format: info.format || '',
    bytes: info.bytes,
    width: info.width,
    height: info.height,
    duration: info.duration,
    originalName: String(data.original_filename || '').slice(0, 255),
    folder: publicId.split('/').slice(0, -1).join('/'),
    uploadedBy: adminId,
  });
}

/** Supprime le fichier sur Cloudinary (si c'en est un) puis la fiche. */
export async function destroyMedia(media) {
  if (media.source === 'cloudinary' && media.publicId && cloudinaryReady()) {
    await cloudinary.uploader
      .destroy(media.publicId, { resource_type: media.type, invalidate: true })
      .catch((err) => console.warn('[cloudinary] suppression impossible', err.message));
  }
  await media.deleteOne();
}

/** Copie d'une fiche médiathèque au format attendu dans les contenus (offres, événements…). */
export function toMediaItem(m) {
  return {
    media: m._id,
    type: m.type,
    url: m.url,
    publicId: m.publicId,
    poster: m.poster,
    width: m.width,
    height: m.height,
    duration: m.duration,
    alt: m.alt,
    caption: m.caption,
  };
}
