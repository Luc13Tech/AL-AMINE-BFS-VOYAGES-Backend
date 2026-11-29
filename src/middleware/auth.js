import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import Admin from '../models/Admin.js';
import ApiError from '../utils/ApiError.js';

export const COOKIE_NAME = 'abv_admin';

export function signToken(admin) {
  return jwt.sign({ sub: String(admin._id), role: admin.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
    issuer: 'al-amine-bfs-api',
    audience: 'al-amine-bfs-admin',
  });
}

export function cookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? 'none' : 'lax',
    path: '/',
    maxAge: 12 * 60 * 60 * 1000,
  };
}

function readToken(req) {
  const header = req.headers.authorization || '';
  if (header.startsWith('Bearer ')) return header.slice(7).trim();
  return req.cookies?.[COOKIE_NAME] || '';
}

/** Exige un administrateur connecté et actif. */
export async function requireAuth(req, res, next) {
  const token = readToken(req);
  if (!token) throw ApiError.unauthorized();
  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { issuer: 'al-amine-bfs-api', audience: 'al-amine-bfs-admin' });
  } catch {
    throw ApiError.unauthorized('Session expirée, veuillez vous reconnecter.');
  }
  const admin = await Admin.findById(payload.sub);
  if (!admin || !admin.active) throw ApiError.unauthorized('Compte désactivé ou introuvable.');
  // Une session ouverte avant un changement de mot de passe n'est plus valable.
  if (admin.passwordChangedAt && payload.iat * 1000 < admin.passwordChangedAt.getTime() - 1000) {
    throw ApiError.unauthorized('Mot de passe modifié, veuillez vous reconnecter.');
  }
  req.admin = admin;
  next();
}

/** Limite une route à certains rôles. Le super-administrateur a toujours accès. */
export const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!req.admin) throw ApiError.unauthorized();
    if (req.admin.role === 'superadmin' || roles.includes(req.admin.role)) return next();
    throw ApiError.forbidden("Votre rôle ne permet pas cette action.");
  };
