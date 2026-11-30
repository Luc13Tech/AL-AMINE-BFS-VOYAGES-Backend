/**
 * Reprise du contenu du site actuel (alaminebfsservices.com) dans la base.
 * Utilisée par le bouton « Importer le contenu du site actuel » de l'admin
 * et par la commande npm run seed:content.
 *
 * - N'efface jamais rien : un élément déjà présent (même slug / même fichier) est ignoré.
 * - Photos et vidéos : envoyées sur Cloudinary si les clés sont configurées,
 *   sinon le lien d'origine du site actuel est conservé.
 * - Les fichiers absents du site actuel sont signalés et ignorés.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import env from '../config/env.js';
import { cloudinary, cloudinaryReady, folderFor, videoPosterUrl } from '../config/cloudinary.js';
import Settings from '../models/Settings.js';
import Page from '../models/Page.js';
import Offer from '../models/Offer.js';
import Service from '../models/Service.js';
import Media from '../models/Media.js';
import { Testimonial, Faq, TeamMember } from '../models/Content.js';
import { scheduleRebuild } from './siteRebuild.js';
import * as content from '../data/legacy-content.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const legacy = JSON.parse(fs.readFileSync(path.join(here, '../data/legacy-media.json'), 'utf8'));
const translations = JSON.parse(fs.readFileSync(path.join(here, '../data/legacy-translations.json'), 'utf8'));

/** Texte en 3 langues : français d'origine + traductions anglaise et arabe. */
const L = (text = '') => {
  const t = translations[text] || {};
  return { fr: text || '', en: t.en || '', ar: t.ar || '' };
};

// État de l'import en cours (un seul à la fois).
let report;
let useCloudinary;
let cache;
let progress;

export const importState = {
  running: false,
  startedAt: null,
  finishedAt: null,
  step: '',
  error: null,
  report: null,
};


const legacyUrl = (p) => `${env.legacySiteUrl}/${p.replace(/^\/+/, '')}`;

async function exists(url) {
  try {
    const res = await fetch(url, { method: 'HEAD', redirect: 'follow' });
    return res.ok;
  } catch {
    return false;
  }
}

/** Fiche médiathèque pour un fichier du site actuel (créée une seule fois). */
async function legacyMedia(filePath, { type = 'image', meta = {}, folder = 'site', poster = '' } = {}) {
  if (cache.has(filePath)) return cache.get(filePath);
  const already = await Media.findOne({ originalName: filePath });
  if (already) {
    cache.set(filePath, already);
    return already;
  }
  const url = legacyUrl(filePath);
  if (!(await exists(url))) {
    report.missing.push(filePath);
    cache.set(filePath, null);
    return null;
  }
  let doc;
  if (useCloudinary) {
    const up = await cloudinary.uploader.upload(url, { folder: folderFor(folder), resource_type: type, unique_filename: true });
    let posterUrl = '';
    if (type === 'video') {
      if (poster && (await exists(legacyUrl(poster)))) {
        const p = await cloudinary.uploader.upload(legacyUrl(poster), { folder: folderFor('posters'), resource_type: 'image' });
        posterUrl = p.secure_url;
      } else posterUrl = videoPosterUrl(up.public_id);
    }
    doc = await Media.create({
      type,
      url: up.secure_url,
      publicId: up.public_id,
      poster: posterUrl,
      format: up.format,
      bytes: up.bytes,
      width: up.width,
      height: up.height,
      duration: up.duration,
      originalName: filePath,
      folder: folderFor(folder),
      source: 'cloudinary',
      ...meta,
    });
  } else {
    doc = await Media.create({
      type,
      url,
      poster: poster ? legacyUrl(poster) : '',
      originalName: filePath,
      source: 'legacy',
      ...meta,
    });
  }
  report.created.push(`média ${filePath}`);
  progress();
  cache.set(filePath, doc);
  return doc;
}

const item = (m, alt) =>
  m && {
    media: m._id,
    type: m.type,
    url: m.url,
    publicId: m.publicId,
    poster: m.poster,
    width: m.width,
    height: m.height,
    duration: m.duration,
    alt: L(alt || m.alt?.fr || ''),
    caption: L(alt || m.caption?.fr || ''),
  };

async function mediaList(list = [], folder = 'site') {
  const out = [];
  for (const { path: p, alt } of list) {
    const m = await legacyMedia(p, { folder, meta: { alt: L(alt) } });
    if (m) out.push(item(m, alt));
  }
  return out;
}

const i18nList = (arr = []) => arr.map((t) => L(t));
const toSeconds = (d) => {
  const [m, s] = String(d || '').split(':').map(Number);
  return Number.isFinite(m) && Number.isFinite(s) ? m * 60 + s : undefined;
};

async function seedSettings() {
  const s = await Settings.get();
  const c = content.settings;
  const isEmpty = (v) => {
    if (v === undefined || v === null || v === '') return true;
    if (Array.isArray(v)) return v.length === 0;
    if (typeof v === 'object' && 'fr' in v) return !v.fr;
    return false;
  };
  const setIfEmpty = (key, value) => {
    if (isEmpty(s.get(key))) s.set(key, value);
  };
  setIfEmpty('slogan', L(c.slogan));
  setIfEmpty('address', L(c.address));
  setIfEmpty('hours', L(c.hours));
  setIfEmpty('phones', c.phones.map((p) => ({ ...p, label: L(p.label) })));
  setIfEmpty('whatsappNumber', c.whatsappNumber);
  setIfEmpty('email', c.email);
  setIfEmpty('stats', c.stats.map((x) => ({ ...x, label: L(x.label) })));
  for (const [k, v] of Object.entries(c.legal)) if (!s.legal?.[k]) s.set(`legal.${k}`, v);
  if (!s.seo?.title?.fr) s.set('seo', { title: L(c.seo.title), description: L(c.seo.description) });
  if (!s.logo?.url) {
    const logo = await legacyMedia(c.logo.path, { folder: 'identite', meta: { alt: L(c.logo.alt) } });
    if (logo) s.logo = item(logo, c.logo.alt);
  }
  await s.save();
  report.created.push('réglages (champs vides complétés)');
}

async function seedPages() {
  for (const p of content.pages) {
    if (await Page.exists({ slug: p.slug })) {
      report.skipped.push(`page ${p.slug}`);
      continue;
    }
    const sections = [];
    for (const [i, sec] of p.sections.entries()) {
      sections.push({
        key: sec.key,
        type: sec.type || 'content',
        kicker: L(sec.kicker),
        title: L(sec.title),
        subtitle: L(sec.subtitle),
        body: L(sec.body),
        note: L(sec.note),
        items: (sec.items || []).map((it) => ({ title: L(it.title), text: L(it.text), value: it.value || '' })),
        ctas: (sec.ctas || []).map((c) => ({ label: L(c.label), url: c.url, style: c.style })),
        media: await mediaList(sec.media, `pages/${p.slug}`),
        order: i,
      });
    }
    await Page.create({
      slug: p.slug,
      name: L(p.name),
      seo: { title: L(p.seo?.title), description: L(p.seo?.description) },
      sections,
    });
    report.created.push(`page ${p.slug}`);
  }
}

async function seedOffers() {
  for (const o of content.offers) {
    if (await Offer.exists({ slug: o.slug })) {
      report.skipped.push(`offre ${o.slug}`);
      continue;
    }
    await Offer.create({
      category: o.category,
      slug: o.slug,
      title: L(o.title),
      kicker: L(o.kicker),
      badge: L(o.badge),
      season: o.season,
      summary: L(o.summary),
      description: L(o.description),
      departureDate: o.departureDate ? new Date(`${o.departureDate}T00:00:00Z`) : undefined,
      returnDate: o.returnDate ? new Date(`${o.returnDate}T00:00:00Z`) : undefined,
      dateLabel: L(o.dateLabel),
      durationLabel: L(o.durationLabel),
      destinations: L(o.destinations),
      highlights: i18nList(o.highlights),
      packages: (o.packages || []).map((p, i) => ({
        name: L(p.name),
        description: L(p.description),
        price: p.price,
        priceLabel: L(p.priceLabel),
        board: L(p.board),
        features: i18nList(p.features),
        highlighted: Boolean(p.highlighted),
        order: i,
      })),
      included: i18nList(o.included),
      excluded: i18nList(o.excluded),
      program: (o.program || []).map(([title, text], i) => ({ label: { fr: `Étape ${i + 1}`, en: `Step ${i + 1}`, ar: `المرحلة ${i + 1}` }, title: L(title), text: L(text) })),
      programNote: L(o.programNote),
      pricingNote: L(o.pricingNote),
      media: await mediaList(o.media, 'offres'),
      status: 'published',
      featured: Boolean(o.featured),
      order: o.order || 0,
    });
    report.created.push(`offre ${o.slug}`);
  }
}

async function seedServices() {
  for (const s of content.services) {
    if (await Service.exists({ slug: s.slug })) {
      report.skipped.push(`service ${s.slug}`);
      continue;
    }
    await Service.create({
      slug: s.slug,
      title: L(s.title),
      icon: s.icon,
      summary: L(s.summary),
      description: L(s.description),
      features: i18nList(s.features),
      delayLabel: L(s.delayLabel),
      delayValue: L(s.delayValue),
      price: s.price,
      priceLabel: L(s.priceLabel),
      note: L(s.note),
      status: 'published',
      featured: true,
      order: s.order,
    });
    report.created.push(`service ${s.slug}`);
  }
}

async function seedSimple() {
  if (!(await Faq.countDocuments())) {
    await Faq.insertMany(content.faqs.map(([page, q, a], i) => ({ page, question: L(q), answer: L(a), order: i })));
    report.created.push(`${content.faqs.length} questions fréquentes`);
  } else report.skipped.push('FAQ (déjà présentes)');

  if (!(await Testimonial.countDocuments())) {
    await Testimonial.insertMany(content.testimonials.map((t, i) => ({ name: t.name, text: L(t.text), order: i })));
    report.created.push(`${content.testimonials.length} témoignages`);
  } else report.skipped.push('témoignages (déjà présents)');

  if (!(await TeamMember.countDocuments())) {
    await TeamMember.insertMany(content.team.map((t, i) => ({ name: L(t.name), bio: L(t.bio), order: i })));
    report.created.push(`${content.team.length} pôles de l'équipe`);
  } else report.skipped.push('équipe (déjà présente)');
}

async function seedGalleries() {
  for (const [i, p] of legacy.photos.entries()) {
    const m = await legacyMedia(p.image, { folder: 'galerie-photos', meta: { gallery: 'photos', caption: L(p.caption), alt: L(p.alt), title: L(p.caption), tall: p.tall, order: i } });
    if (m && m.gallery === 'none') {
      m.gallery = 'photos';
      m.caption = L(p.caption);
      m.alt = L(p.alt);
      m.title = L(p.caption);
      m.tall = p.tall;
      m.order = i;
      await m.save();
    }
  }
  for (const [i, v] of legacy.videos.entries()) {
    await legacyMedia(v.video, {
      type: 'video',
      folder: 'galerie-videos',
      poster: v.poster,
      meta: { gallery: 'videos', title: L(v.title), alt: L(v.alt), place: L(v.place), duration: toSeconds(v.duration), order: i },
    });
  }
}


/** Lance l'import complet. Retourne le rapport : créé, déjà présent, fichiers absents. */
export async function runLegacyImport({ onStep } = {}) {
  if (importState.running) throw new Error('Un import est déjà en cours.');
  report = { created: [], skipped: [], missing: [] };
  useCloudinary = cloudinaryReady();
  cache = new Map();
  let mediaDone = 0;
  progress = () => {
    mediaDone += 1;
    importState.step = `Médias importés : ${mediaDone}`;
  };
  Object.assign(importState, { running: true, startedAt: new Date(), finishedAt: null, error: null, report: null });
  const step = (label) => {
    importState.step = label;
    if (onStep) onStep(label);
  };
  try {
    step('Réglages de l\'agence');
    await seedSettings();
    step('Galeries photos et vidéos');
    await seedGalleries();
    step('Pages');
    await seedPages();
    step('Offres');
    await seedOffers();
    step('Services');
    await seedServices();
    step('FAQ, témoignages, équipe');
    await seedSimple();
    step('Terminé');
    scheduleRebuild('import', { now: true });
    importState.report = { ...report, mode: useCloudinary ? 'cloudinary' : 'liens du site actuel', source: env.legacySiteUrl };
    return importState.report;
  } catch (err) {
    importState.error = err.message;
    throw err;
  } finally {
    importState.running = false;
    importState.finishedAt = new Date();
  }
}
