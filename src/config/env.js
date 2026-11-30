import 'dotenv/config';

const list = (value) =>
  String(value || '')
    .split(',')
    .map((v) => v.trim().replace(/\/$/, ''))
    .filter(Boolean);

const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: (process.env.NODE_ENV || 'development') === 'production',
  port: Number(process.env.PORT) || 10000,

  mongoUri: process.env.MONGODB_URI || '',

  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
    folder: (process.env.CLOUDINARY_FOLDER || 'al-amine-bfs').replace(/^\/+|\/+$/g, ''),
  },

  jwtSecret: process.env.JWT_SECRET || '',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '12h',

  superAdmin: {
    email: (process.env.SUPERADMIN_EMAIL || '').trim().toLowerCase(),
    password: process.env.SUPERADMIN_PASSWORD || '',
    name: process.env.SUPERADMIN_NAME || 'Administrateur',
  },

  corsOrigins: list(process.env.CORS_ORIGINS),
  allowVercelPreviews: String(process.env.ALLOW_VERCEL_PREVIEWS || 'true') === 'true',

  maxUploadMb: Math.max(1, Number(process.env.MAX_UPLOAD_MB) || 100),

  publicSiteUrl: (process.env.PUBLIC_SITE_URL || 'https://www.alaminebfsservices.com').replace(/\/$/, ''),
  importOnStart: String(process.env.IMPORT_ON_START || 'false') === 'true',
  vercelDeployHook: (process.env.VERCEL_DEPLOY_HOOK || '').trim(),
  siteRebuildDelay: Math.min(900, Math.max(0, Number(process.env.SITE_REBUILD_DELAY ?? 60) || 0)),
  legacySiteUrl: (process.env.LEGACY_SITE_URL || 'https://www.alaminebfsservices.com').replace(/\/$/, ''),
};

export function assertEnv() {
  const missing = [];
  if (!env.mongoUri) missing.push('MONGODB_URI');
  if (!env.jwtSecret) missing.push('JWT_SECRET');
  if (missing.length) {
    throw new Error(`Variables d'environnement manquantes : ${missing.join(', ')}`);
  }
  if (env.jwtSecret.length < 32) {
    throw new Error('JWT_SECRET doit contenir au moins 32 caractères.');
  }
}

export const cloudinaryReady = () =>
  Boolean(env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret);

export default env;
