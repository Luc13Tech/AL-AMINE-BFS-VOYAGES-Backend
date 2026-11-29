import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import mongoose from 'mongoose';
import env from './config/env.js';
import { cloudinaryReady } from './config/cloudinary.js';
import { sanitizeRequest } from './utils/sanitize.js';
import { publicLimiter } from './middleware/rateLimits.js';
import { errorHandler, notFound } from './middleware/error.js';
import publicRoutes from './routes/public.js';
import adminRoutes from './routes/admin/index.js';

const app = express();

// Render place l'application derrière un proxy : nécessaire pour l'adresse IP réelle et les limites.
app.set('trust proxy', 1);
app.disable('x-powered-by');

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false, // API JSON uniquement
  })
);

const isAllowedOrigin = (origin) => {
  if (!origin) return true; // outils serveur, applications mobiles, curl
  const clean = origin.replace(/\/$/, '');
  if (env.corsOrigins.includes(clean)) return true;
  if (env.allowVercelPreviews && /^https:\/\/[a-z0-9-]+\.vercel\.app$/i.test(clean)) return true;
  if (!env.isProd && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(clean)) return true;
  return false;
};

app.use(
  cors({
    origin: (origin, cb) => (isAllowedOrigin(origin) ? cb(null, true) : cb(new Error('CORS_NOT_ALLOWED'))),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    maxAge: 86400,
  })
);

app.use(compression());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: false, limit: '1mb' }));
app.use(cookieParser());
app.use(sanitizeRequest);

/** État du service (utilisé par Render pour vérifier que l'API répond). */
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'AL AMINE BFS VOYAGES API',
    database: mongoose.connection.readyState === 1 ? 'connectée' : 'déconnectée',
    cloudinary: cloudinaryReady() ? 'configuré' : 'non configuré',
    time: new Date().toISOString(),
  });
});

app.get('/', (req, res) => {
  res.json({ ok: true, service: 'AL AMINE BFS VOYAGES API', docs: '/api/health' });
});

app.use('/api/admin', adminRoutes);
app.use('/api', publicLimiter, publicRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
