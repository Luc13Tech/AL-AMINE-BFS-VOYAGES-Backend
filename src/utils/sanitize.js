/**
 * Protection contre l'injection d'opérateurs MongoDB ($gt, $where…) et la pollution de prototype :
 * supprime toute clé commençant par "$", contenant un ".", ou nommée __proto__/constructor/prototype.
 */
const FORBIDDEN = new Set(['__proto__', 'constructor', 'prototype']);

export function cleanObject(value, depth = 0) {
  if (depth > 20) return undefined;
  if (Array.isArray(value)) return value.map((v) => cleanObject(v, depth + 1));
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const out = {};
    for (const [key, val] of Object.entries(value)) {
      if (key.startsWith('$') || key.includes('.') || FORBIDDEN.has(key)) continue;
      out[key] = cleanObject(val, depth + 1);
    }
    return out;
  }
  return value;
}

export function sanitizeRequest(req, res, next) {
  if (req.body && typeof req.body === 'object') req.body = cleanObject(req.body);
  next();
}

/** Lecture sûre d'un paramètre de requête : toujours une chaîne courte, jamais un objet. */
export function qs(req, key, max = 120) {
  const v = req.query?.[key];
  if (v === undefined || v === null) return '';
  const s = Array.isArray(v) ? String(v[0]) : typeof v === 'object' ? '' : String(v);
  return s.slice(0, max).trim();
}

export function qsInt(req, key, def, min, max) {
  const n = parseInt(qs(req, key, 12), 10);
  if (Number.isNaN(n)) return def;
  return Math.min(max, Math.max(min, n));
}
