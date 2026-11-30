import env from '../config/env.js';

/**
 * Reconstruction du site public (Vercel) après une modification dans l'administration.
 *
 * Le site est fait de pages statiques construites à partir de l'API : pour qu'une
 * modification apparaisse, Vercel doit reconstruire le site. On appelle pour cela
 * le « Deploy Hook » du projet Vercel (variable VERCEL_DEPLOY_HOOK).
 *
 * Les modifications rapprochées sont regroupées : la reconstruction part
 * SITE_REBUILD_DELAY secondes après la dernière modification (60 s par défaut),
 * ce qui évite une reconstruction par photo quand l'équipe en ajoute plusieurs.
 */
export const rebuildState = {
  configured: false,
  pending: false,
  scheduledFor: null,
  reasons: [],
  lastTriggeredAt: null,
  lastStatus: null,
  lastError: null,
  count: 0,
};

let timer = null;

const hookUrl = () => env.vercelDeployHook;
rebuildState.configured = Boolean(hookUrl());

async function trigger() {
  timer = null;
  const reasons = rebuildState.reasons.slice();
  Object.assign(rebuildState, { pending: false, scheduledFor: null, reasons: [] });
  if (!hookUrl()) return;
  try {
    const res = await fetch(hookUrl(), { method: 'POST', signal: AbortSignal.timeout(20000) });
    rebuildState.lastTriggeredAt = new Date();
    rebuildState.lastStatus = res.status;
    rebuildState.lastError = res.ok ? null : `Vercel a répondu ${res.status}`;
    rebuildState.count += 1;
    console.log(`[site] Reconstruction demandée (${res.status}) : ${reasons.join(', ') || 'manuelle'}`);
  } catch (err) {
    rebuildState.lastTriggeredAt = new Date();
    rebuildState.lastStatus = null;
    rebuildState.lastError = err.message;
    console.error('[site] Reconstruction impossible :', err.message);
  }
}

/**
 * Programme une reconstruction (regroupée).
 * @param {string} reason ce qui a changé, pour le journal (ex. « offre », « réglages »)
 * @param {{ now?: boolean }} [opts] now : lance tout de suite (bouton de l'admin)
 */
export function scheduleRebuild(reason, { now = false } = {}) {
  if (!hookUrl()) return rebuildState;
  if (reason && !rebuildState.reasons.includes(reason)) rebuildState.reasons.push(reason);
  if (timer) clearTimeout(timer);
  const delay = now ? 0 : env.siteRebuildDelay * 1000;
  rebuildState.pending = true;
  rebuildState.scheduledFor = new Date(Date.now() + delay);
  timer = setTimeout(trigger, delay);
  timer.unref?.();
  return rebuildState;
}

/** Libellé lisible de la partie modifiée, à partir de l'adresse appelée. */
const LABELS = {
  offers: 'offres',
  services: 'services',
  events: 'événements',
  testimonials: 'témoignages',
  faqs: 'FAQ',
  team: 'équipe',
  media: 'médias',
  pages: 'pages',
  settings: 'réglages',
};

/**
 * Middleware : après toute modification réussie d'un contenu public
 * (création, modification, suppression), programme une reconstruction du site.
 * Les réservations, devis et comptes ne changent pas le site : ils sont ignorés.
 */
export function rebuildOnContentChange(req, res, next) {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return next();
  const section = req.path.split('/')[1];
  if (!LABELS[section]) return next();
  // Une simple demande de signature d'envoi Cloudinary ne change rien.
  if (/^\/media\/signature\/?$/.test(req.path)) return next();
  res.on('finish', () => {
    if (res.statusCode < 400) scheduleRebuild(LABELS[section]);
  });
  next();
}
