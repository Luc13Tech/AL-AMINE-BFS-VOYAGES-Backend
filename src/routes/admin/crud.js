import { Router } from 'express';
import mongoose from 'mongoose';
import ApiError from '../../utils/ApiError.js';
import { qs, qsInt } from '../../utils/sanitize.js';
import { escapeRegex, slugify } from '../../utils/text.js';
import { audit, changedFields } from '../../services/audit.js';

/** Champs jamais modifiables directement par le formulaire. */
const PROTECTED = ['_id', 'id', 'createdAt', 'updatedAt', '__v'];

const strip = (body) => {
  const out = { ...body };
  for (const k of PROTECTED) delete out[k];
  return out;
};

const labelOf = (doc, field) => {
  const v = field.split('.').reduce((o, k) => (o ? o[k] : undefined), doc);
  return typeof v === 'object' && v ? v.fr || '' : v || '';
};

/** Identifiant d'URL unique : ajoute -2, -3… si déjà pris. */
async function uniqueSlug(Model, base, excludeId) {
  const root = slugify(base) || 'element';
  let slug = root;
  for (let i = 2; i < 500; i += 1) {
    const exists = await Model.exists({ slug, ...(excludeId ? { _id: { $ne: excludeId } } : {}) });
    if (!exists) return slug;
    slug = `${root}-${i}`;
  }
  return `${root}-${Date.now()}`;
}

/**
 * Routes complètes d'administration pour un type de contenu :
 * liste (recherche, filtres, pagination), détail, création, modification,
 * suppression, duplication et réordonnancement.
 */
export function crudRouter(Model, opts) {
  const {
    entity,
    labelField = 'title',
    searchFields = ['title.fr'],
    filters = [],
    defaultSort = { order: 1, createdAt: -1 },
    slugFrom = null, // ex. 'title.fr' : le slug est généré à partir de ce champ
    beforeSave = null,
  } = opts;

  const router = Router();

  router.get('/', async (req, res) => {
    const filter = {};
    for (const f of filters) {
      // Un filtre peut être "champ" ou ["champ", "paramètre d'URL"] (ex. ["page", "pageKey"]).
      const [field, param] = Array.isArray(f) ? f : [f, f];
      const v = qs(req, param, 40);
      if (v === 'true' || v === 'false') filter[field] = v === 'true';
      else if (v) filter[field] = v;
    }
    const q = qs(req, 'q', 80);
    if (q) filter.$or = searchFields.map((field) => ({ [field]: { $regex: escapeRegex(q), $options: 'i' } }));
    const page = qsInt(req, 'page', 1, 1, 10000);
    const limit = qsInt(req, 'limit', 50, 1, 200);
    const [items, total] = await Promise.all([
      Model.find(filter).sort(defaultSort).skip((page - 1) * limit).limit(limit),
      Model.countDocuments(filter),
    ]);
    res.json({ ok: true, data: items, page, limit, total, pages: Math.ceil(total / limit) });
  });

  router.get('/:id', async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) throw ApiError.badRequest('Identifiant invalide.');
    const doc = await Model.findById(req.params.id);
    if (!doc) throw ApiError.notFound();
    res.json({ ok: true, data: doc });
  });

  router.post('/', async (req, res) => {
    const body = strip(req.body);
    if (slugFrom) {
      const base = body.slug || labelOf(body, slugFrom);
      if (!base) throw ApiError.badRequest('Le titre en français est obligatoire.');
      body.slug = await uniqueSlug(Model, base);
    }
    if (beforeSave) await beforeSave(body, req, null);
    const doc = await Model.create(body);
    await audit(req, { action: 'create', entity, entityId: doc._id, label: labelOf(doc, labelField) });
    res.status(201).json({ ok: true, data: doc, message: 'Élément créé.' });
  });

  const update = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) throw ApiError.badRequest('Identifiant invalide.');
    const doc = await Model.findById(req.params.id);
    if (!doc) throw ApiError.notFound();
    const body = strip(req.body);
    if (slugFrom && body.slug !== undefined) {
      body.slug = await uniqueSlug(Model, body.slug || labelOf({ ...doc.toObject(), ...body }, slugFrom), doc._id);
    }
    if (beforeSave) await beforeSave(body, req, doc);
    doc.set(body);
    await doc.save();
    await audit(req, { action: 'update', entity, entityId: doc._id, label: labelOf(doc, labelField), summary: changedFields(body) });
    res.json({ ok: true, data: doc, message: 'Modifications enregistrées.' });
  };
  router.put('/:id', update);
  router.patch('/:id', update);

  router.delete('/:id', async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) throw ApiError.badRequest('Identifiant invalide.');
    const doc = await Model.findById(req.params.id);
    if (!doc) throw ApiError.notFound();
    await doc.deleteOne();
    await audit(req, { action: 'delete', entity, entityId: doc._id, label: labelOf(doc, labelField) });
    res.json({ ok: true, message: 'Élément supprimé.' });
  });

  /** Copie d'un élément, enregistrée en brouillon. */
  router.post('/:id/duplicate', async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) throw ApiError.badRequest('Identifiant invalide.');
    const src = await Model.findById(req.params.id).lean();
    if (!src) throw ApiError.notFound();
    const copy = strip(src);
    if (copy.title && typeof copy.title === 'object') copy.title = { ...copy.title, fr: `${copy.title.fr || ''} (copie)` };
    if (slugFrom) copy.slug = await uniqueSlug(Model, `${src.slug || labelOf(src, slugFrom)}-copie`);
    if ('status' in src) copy.status = 'draft';
    if ('visible' in src) copy.visible = false;
    const doc = await Model.create(copy);
    await audit(req, { action: 'duplicate', entity, entityId: doc._id, label: labelOf(doc, labelField) });
    res.status(201).json({ ok: true, data: doc, message: 'Copie créée en brouillon.' });
  });

  /** Ordre d'affichage : [{ id, order }, …] */
  router.post('/reorder', async (req, res) => {
    const items = Array.isArray(req.body?.items) ? req.body.items.slice(0, 500) : [];
    const ops = items
      .filter((i) => mongoose.isValidObjectId(i.id) && Number.isFinite(Number(i.order)))
      .map((i) => ({ updateOne: { filter: { _id: i.id }, update: { $set: { order: Number(i.order) } } } }));
    if (ops.length) await Model.bulkWrite(ops);
    await audit(req, { action: 'reorder', entity, summary: `${ops.length} élément(s)` });
    res.json({ ok: true, message: 'Ordre enregistré.' });
  });

  return router;
}
