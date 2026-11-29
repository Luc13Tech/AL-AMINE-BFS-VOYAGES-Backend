import { v2 as cloudinary } from 'cloudinary';
import env, { cloudinaryReady } from './env.js';

if (cloudinaryReady()) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
    secure: true,
  });
}

export { cloudinary, cloudinaryReady };

/** Dossier Cloudinary autorisé pour une catégorie donnée (ex. "offres"). */
export function folderFor(sub) {
  const clean = String(sub || 'divers')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'divers';
  return `${env.cloudinary.folder}/${clean}`;
}

/** Miniature JPG d'une vidéo Cloudinary (image prise automatiquement dans la vidéo). */
export function videoPosterUrl(publicId) {
  return cloudinary.url(publicId, {
    resource_type: 'video',
    format: 'jpg',
    secure: true,
    transformation: [{ start_offset: 'auto' }, { width: 1080, crop: 'limit', quality: 'auto' }],
  });
}
