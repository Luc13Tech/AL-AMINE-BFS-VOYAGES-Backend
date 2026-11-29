/** Transforme un texte en identifiant d'URL : "Oumra Ramadan 1448" → "oumra-ramadan-1448". */
export function slugify(text) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '-')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/** Garde uniquement les chiffres d'un numéro de téléphone. */
export const digitsOnly = (value) => String(value || '').replace(/\D/g, '');

/** Compare deux numéros sur leurs 9 derniers chiffres (format sénégalais, avec ou sans +221). */
export function samePhone(a, b) {
  const x = digitsOnly(a);
  const y = digitsOnly(b);
  if (x.length < 7 || y.length < 7) return false;
  return x.slice(-9) === y.slice(-9);
}

/** Échappe un texte pour une recherche par expression régulière. */
export const escapeRegex = (value) => String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Format monétaire : 2300000 → "2 300 000". */
export const formatAmount = (n) =>
  new Intl.NumberFormat('fr-FR').format(Math.round(Number(n) || 0)).replace(/ | /g, ' ');

/** Remplace les variables {nom} d'un modèle de message. */
export function fillTemplate(template, vars) {
  return String(template || '').replace(/\{(\w+)\}/g, (m, key) =>
    vars[key] === undefined || vars[key] === null ? '' : String(vars[key])
  );
}
