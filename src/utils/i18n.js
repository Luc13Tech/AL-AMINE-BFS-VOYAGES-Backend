/**
 * Gestion des trois langues de la plateforme : français (par défaut), anglais, arabe.
 * Chaque texte traduisible est stocké sous la forme { fr, en, ar }.
 */
export const LANGS = ['fr', 'en', 'ar'];
export const DEFAULT_LANG = 'fr';

export function pickLang(value) {
  const lang = String(value || '').toLowerCase().slice(0, 2);
  return LANGS.includes(lang) ? lang : null;
}

/** Langue demandée : ?lang=, puis en-tête Accept-Language, sinon null (réponse complète). */
export function requestLang(req) {
  return pickLang(req.query?.lang);
}

const isI18nObject = (v) =>
  v &&
  typeof v === 'object' &&
  !Array.isArray(v) &&
  Object.keys(v).length > 0 &&
  Object.keys(v).every((k) => LANGS.includes(k)) &&
  Object.values(v).every((x) => x == null || typeof x === 'string');

/**
 * Remplace récursivement chaque objet { fr, en, ar } par le texte de la langue demandée,
 * avec repli sur le français si la traduction est vide.
 */
export function localize(data, lang) {
  if (!lang) return data;
  const walk = (v) => {
    if (Array.isArray(v)) return v.map(walk);
    if (v instanceof Date) return v;
    if (v && typeof v === 'object') {
      if (isI18nObject(v)) return (v[lang] && v[lang].trim()) || v[DEFAULT_LANG] || '';
      const out = {};
      for (const [k, val] of Object.entries(v)) out[k] = walk(val);
      return out;
    }
    return v;
  };
  return walk(data);
}

/** Construit un objet { fr, en, ar } à partir d'un texte français. */
export const fr = (text = '') => ({ fr: text, en: '', ar: '' });
