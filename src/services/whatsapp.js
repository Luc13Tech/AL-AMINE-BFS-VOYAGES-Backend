import env from '../config/env.js';
import { digitsOnly, fillTemplate, formatAmount } from '../utils/text.js';

/** Modèles par défaut si l'agence n'a rien saisi dans l'admin. */
export const DEFAULT_TEMPLATES = {
  reservation: {
    fr: "Assalamou alaykoum {agence},\nJe souhaite finaliser ma réservation.\n\nRéférence : {reference}\nOffre : {offre}\nPackage : {package}\nNombre de pèlerins : {pelerins}\nMontant total : {total} {devise}\nAcompte à régler : {acompte} {devise}\n\nNom : {nom}\nTéléphone : {telephone}\n\nMerci de m'indiquer comment procéder au paiement.",
    en: 'Assalamu alaykum {agence},\nI would like to complete my booking.\n\nReference: {reference}\nOffer: {offre}\nPackage: {package}\nNumber of pilgrims: {pelerins}\nTotal amount: {total} {devise}\nDeposit to pay: {acompte} {devise}\n\nName: {nom}\nPhone: {telephone}\n\nPlease let me know how to make the payment.',
    ar: 'السلام عليكم {agence}،\nأرغب في إتمام حجزي.\n\nالمرجع: {reference}\nالعرض: {offre}\nالباقة: {package}\nعدد الحجاج: {pelerins}\nالمبلغ الإجمالي: {total} {devise}\nالعربون المطلوب: {acompte} {devise}\n\nالاسم: {nom}\nالهاتف: {telephone}\n\nيرجى إعلامي بطريقة الدفع.',
  },
  payment: {
    fr: "Assalamou alaykoum {agence},\nJe souhaite régler le solde de ma réservation.\n\nRéférence : {reference}\nOffre : {offre}\nSolde restant : {solde} {devise}\n\nNom : {nom}",
    en: 'Assalamu alaykum {agence},\nI would like to pay the balance of my booking.\n\nReference: {reference}\nOffer: {offre}\nRemaining balance: {solde} {devise}\n\nName: {nom}',
    ar: 'السلام عليكم {agence}،\nأرغب في دفع المبلغ المتبقي من حجزي.\n\nالمرجع: {reference}\nالعرض: {offre}\nالمبلغ المتبقي: {solde} {devise}\n\nالاسم: {nom}',
  },
  quote: {
    fr: "Assalamou alaykoum {agence},\nJe souhaite recevoir un devis.\n\nRéférence de la demande : {reference}\nObjet : {service}\nNombre de personnes : {pelerins}\nPériode souhaitée : {periode}\n\nNom : {nom}\nTéléphone : {telephone}\n\nMessage : {message}",
    en: 'Assalamu alaykum {agence},\nI would like to receive a quote.\n\nRequest reference: {reference}\nSubject: {service}\nNumber of people: {pelerins}\nPreferred period: {periode}\n\nName: {nom}\nPhone: {telephone}\n\nMessage: {message}',
    ar: 'السلام عليكم {agence}،\nأرغب في الحصول على عرض سعر.\n\nمرجع الطلب: {reference}\nالموضوع: {service}\nعدد الأشخاص: {pelerins}\nالفترة المطلوبة: {periode}\n\nالاسم: {nom}\nالهاتف: {telephone}\n\nالرسالة: {message}',
  },
  general: {
    fr: 'Assalamou alaykoum {agence}, je souhaite avoir des informations.',
    en: 'Assalamu alaykum {agence}, I would like some information.',
    ar: 'السلام عليكم {agence}، أرغب في الحصول على معلومات.',
  },
};

/** Numéro WhatsApp au format international sans "+" (ex. 221774637212). */
export function whatsappDigits(settings) {
  let n = digitsOnly(settings?.whatsappNumber);
  if (!n) {
    const wa = (settings?.phones || []).find((p) => p.whatsapp && p.number);
    n = digitsOnly(wa?.number);
  }
  if (n.startsWith('00')) n = n.slice(2);
  if (n.length === 9) n = `221${n}`; // numéro sénégalais saisi sans indicatif
  return n;
}

function template(settings, kind, lang) {
  const t = settings?.whatsappTemplates?.[kind] || {};
  const value = (t[lang] && t[lang].trim()) || (t.fr && t.fr.trim());
  return value || DEFAULT_TEMPLATES[kind][lang] || DEFAULT_TEMPLATES[kind].fr;
}

/** Construit le lien wa.me avec le message pré-rempli. Retourne null si aucun numéro n'est configuré. */
export function buildWhatsappLink(settings, kind, vars = {}, lang = 'fr') {
  const number = whatsappDigits(settings);
  if (!number) return null;
  const money = (v) => (v === undefined || v === null || v === '' ? '' : formatAmount(v));
  const text = fillTemplate(template(settings, kind, lang), {
    agence: settings?.agencyName || 'AL AMINE BFS VOYAGES',
    devise: settings?.currency || 'FCFA',
    lien: env.publicSiteUrl,
    ...vars,
    total: money(vars.total),
    acompte: money(vars.acompte),
    solde: money(vars.solde),
  });
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
