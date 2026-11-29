import rateLimit from 'express-rate-limit';

const message = (text) => ({ ok: false, message: text });

/** Limite générale de l'API publique. */
export const publicLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 300,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: message('Trop de requêtes, réessayez dans un instant.'),
});

/** Formulaires : réservation et demande de devis. */
export const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: message('Trop de demandes envoyées. Réessayez dans quelques minutes ou contactez-nous sur WhatsApp.'),
});

/** Suivi de dossier : empêche de deviner des références. */
export const trackLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: message('Trop de tentatives de suivi. Réessayez dans 15 minutes.'),
});

/** Connexion à l'administration. */
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: message('Trop de tentatives de connexion. Réessayez dans 15 minutes.'),
});
