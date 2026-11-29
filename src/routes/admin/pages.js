import { Router } from 'express';
import Page from '../../models/Page.js';
import ApiError from '../../utils/ApiError.js';
import { slugify } from '../../utils/text.js';
import { audit, changedFields } from '../../services/audit.js';

const router = Router();

const slugParam = (req) => String(req.params.slug || '').toLowerCase().slice(0, 60);

router.get('/', async (req, res) => {
  const pages = await Page.find().sort({ slug: 1 }).select('slug name published updatedAt sections.key sections.title sections.visible');
  res.json({ ok: true, data: pages });
});

router.get('/:slug', async (req, res) => {
  const page = await Page.findOne({ slug: slugParam(req) });
  if (!page) throw ApiError.notFound('Page introuvable.');
  res.json({ ok: true, data: page });
});

router.post('/', async (req, res) => {
  const slug = slugify(req.body?.slug || req.body?.name?.fr);
  if (!slug) throw ApiError.badRequest('Identifiant de page requis.');
  const page = await Page.create({ ...req.body, slug });
  await audit(req, { action: 'create', entity: 'page', entityId: page._id, label: slug });
  res.status(201).json({ ok: true, data: page, message: 'Page créée.' });
});

/** Remplace le contenu de la page (nom, SEO, sections). */
router.put('/:slug', async (req, res) => {
  const page = await Page.findOne({ slug: slugParam(req) });
  if (!page) throw ApiError.notFound('Page introuvable.');
  const body = { ...(req.body || {}) };
  delete body._id;
  delete body.slug;
  page.set(body);
  await page.save();
  await audit(req, { action: 'update', entity: 'page', entityId: page._id, label: page.slug, summary: changedFields(body) });
  res.json({ ok: true, data: page, message: 'Page enregistrée.' });
});

/** Modifie une seule section, repérée par sa clé (ex. "hero", "valeurs"). */
router.patch('/:slug/sections/:key', async (req, res) => {
  const page = await Page.findOne({ slug: slugParam(req) });
  if (!page) throw ApiError.notFound('Page introuvable.');
  const section = page.sections.find((s) => s.key === req.params.key);
  if (!section) throw ApiError.notFound('Section introuvable.');
  const body = { ...(req.body || {}) };
  delete body._id;
  delete body.key;
  section.set(body);
  await page.save();
  await audit(req, { action: 'update', entity: 'page', entityId: page._id, label: `${page.slug} / ${section.key}`, summary: changedFields(body) });
  res.json({ ok: true, data: page, message: 'Section enregistrée.' });
});

router.post('/:slug/sections', async (req, res) => {
  const page = await Page.findOne({ slug: slugParam(req) });
  if (!page) throw ApiError.notFound('Page introuvable.');
  const key = slugify(req.body?.key || req.body?.title?.fr) || `section-${Date.now().toString(36)}`;
  if (page.sections.some((s) => s.key === key)) throw ApiError.conflict('Une section porte déjà cette clé.');
  page.sections.push({ ...req.body, key, order: req.body?.order ?? page.sections.length });
  await page.save();
  await audit(req, { action: 'create', entity: 'page', entityId: page._id, label: `${page.slug} / ${key}` });
  res.status(201).json({ ok: true, data: page, message: 'Section ajoutée.' });
});

router.delete('/:slug/sections/:key', async (req, res) => {
  const page = await Page.findOne({ slug: slugParam(req) });
  if (!page) throw ApiError.notFound('Page introuvable.');
  const before = page.sections.length;
  page.sections = page.sections.filter((s) => s.key !== req.params.key);
  if (page.sections.length === before) throw ApiError.notFound('Section introuvable.');
  await page.save();
  await audit(req, { action: 'delete', entity: 'page', entityId: page._id, label: `${page.slug} / ${req.params.key}` });
  res.json({ ok: true, data: page, message: 'Section supprimée.' });
});

export default router;
