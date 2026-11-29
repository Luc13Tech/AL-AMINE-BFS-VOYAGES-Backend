import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif', 'image/heic', 'image/heif'];
const VIDEO_TYPES = ['video/mp4', 'video/quicktime', 'video/webm', 'video/x-m4v', 'video/3gpp', 'video/x-msvideo'];

export const ALLOWED_TYPES = [...IMAGE_TYPES, ...VIDEO_TYPES];
export const mediaTypeOf = (mime) => (VIDEO_TYPES.includes(mime) ? 'video' : 'image');

/** Fichiers écrits temporairement sur le disque (pas en mémoire), puis envoyés sur Cloudinary et supprimés. */
const storage = multer.diskStorage({
  destination: os.tmpdir(),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase().replace(/[^.a-z0-9]/g, '').slice(0, 8);
    cb(null, `abv-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  },
});

export const uploadMedia = multer({
  storage,
  limits: { fileSize: env.maxUploadMb * 1024 * 1024, files: 20 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) return cb(null, true);
    return cb(ApiError.badRequest(`Type de fichier non accepté : ${file.mimetype}. Photos (JPG, PNG, WEBP…) ou vidéos (MP4, MOV, WEBM) uniquement.`));
  },
});
