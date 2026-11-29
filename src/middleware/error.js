import multer from 'multer';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

export function notFound(req, res) {
  res.status(404).json({ ok: false, message: 'Route introuvable.' });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let status = err.status || err.statusCode || 500;
  let message = err.message || 'Erreur interne du serveur.';
  let details = err.details;

  if (err instanceof ApiError) {
    // déjà prêt
  } else if (err.name === 'ValidationError' && err.errors) {
    status = 400;
    message = 'Certaines informations sont invalides.';
    details = Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v.message]));
  } else if (err.name === 'CastError') {
    status = 400;
    message = 'Identifiant invalide.';
  } else if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'champ';
    message = `Cette valeur existe déjà (${field}).`;
  } else if (err instanceof multer.MulterError) {
    status = 400;
    message =
      err.code === 'LIMIT_FILE_SIZE'
        ? `Fichier trop lourd (maximum ${env.maxUploadMb} Mo).`
        : err.code === 'LIMIT_FILE_COUNT'
          ? 'Trop de fichiers envoyés en une fois.'
          : 'Envoi de fichier invalide.';
  } else if (err.type === 'entity.too.large') {
    status = 413;
    message = 'Données envoyées trop volumineuses.';
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Format JSON invalide.';
  } else if (err.message === 'CORS_NOT_ALLOWED') {
    status = 403;
    message = 'Origine non autorisée.';
  }

  if (status >= 500) {
    console.error('[erreur]', err);
    if (env.isProd) message = 'Erreur interne du serveur.';
  }

  res.status(status).json({ ok: false, message, ...(details ? { details } : {}) });
}
