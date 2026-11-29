import { Router } from 'express';
import mongoose from 'mongoose';
import Media from '../../models/Media.js';
import ApiError from '../../utils/ApiError.js';
import { qs, qsInt } from '../../utils/sanitize.js';
import { escapeRegex } from '../../utils/text.js';
import { uploadMedia } from '../../middleware/upload.js';
import { audit } from '../../services/audit.js';
import { cleanupTemp, destroyMedia, registerDirectUpload, signUpload, toMediaItem, uploadFile } from '../../services/media.js';

const router = Router();

const EDITABLE = ['title', 'caption', 'alt', 'place', 'tags', 'gallery', 'tall', 'visible', 'order', 'poster'];

/** Liste de la médiathèque (filtrable par type, galerie, recherche). */
router.get('/', async (req, res) => {
  const filter = {};
  const type = qs(req, 'type', 10);
  if (type === 'image' || type === 'video') filter.type = type;
  const gallery = qs(req, 'gallery', 10);
  if (['none', 'photos', 'videos'].includes(gallery)) filter.gallery = gallery;
  const q = qs(req, 'q', 80);
  if (q) {
    const rx = { $regex: escapeRegex(q), $options: 'i' };
    filter.$or = [{ 'title.fr': rx }, { 'caption.fr': rx }, { originalName: rx }, { tags: rx }];
  }
  const page = qsInt(req, 'page', 1, 1, 10000);
  const limit = qsInt(req, 'limit', 60, 1, 200);
  const [items, total] = await Promise.all([
    Media.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Media.countDocuments(filter),
  ]);
  res.json({ ok: true, data: items, page, limit, total, pages: Math.ceil(total / limit) });
});

/**
 * Envoi d'une ou plusieurs photos, ou d'une ou plusieurs vidéos (champ "files").
 * Champs optionnels : folder (offres, evenements, pages…), gallery (photos | videos | none).
 * Réponse : les fiches médiathèque et les objets prêts à être ajoutés à un contenu ("items").
 */
router.post('/upload', uploadMedia.array('files', 20), async (req, res) => {
  const files = req.files || [];
  if (!files.length) throw ApiError.badRequest('Aucun fichier reçu. Ajoutez au moins une photo ou une vidéo.');
  const folder = qs({ query: req.body }, 'folder', 40) || 'divers';
  const galleryRaw = qs({ query: req.body }, 'gallery', 10);
  const gallery = ['photos', 'videos'].includes(galleryRaw) ? galleryRaw : 'none';
  const created = [];
  try {
    for (const file of files) {
      // Les fichiers sont envoyés l'un après l'autre pour ménager la mémoire du serveur.
      const media = await uploadFile(file, {
        folder,
        adminId: req.admin._id,
        meta: { gallery: gallery === 'none' ? 'none' : file.mimetype.startsWith('video/') ? 'videos' : 'photos' },
      });
      created.push(media);
    }
  } catch (err) {
    await cleanupTemp(files);
    throw err;
  }
  await audit(req, {
    action: 'upload',
    entity: 'media',
    summary: `${created.length} fichier(s) : ${created.filter((m) => m.type === 'image').length} photo(s), ${created.filter((m) => m.type === 'video').length} vidéo(s)`,
  });
  res.status(201).json({ ok: true, data: created, items: created.map(toMediaItem), message: 'Fichier(s) envoyé(s).' });
});

/** Signature pour envoyer une grosse vidéo directement du navigateur vers Cloudinary. */
router.post('/signature', (req, res) => {
  res.json({ ok: true, data: signUpload(qs({ query: req.body || {} }, 'folder', 40) || 'divers') });
});

/** Enregistre un fichier envoyé directement sur Cloudinary. */
router.post('/register', async (req, res) => {
  const media = await registerDirectUpload(req.body || {}, req.admin._id);
  const gallery = req.body?.gallery;
  if (gallery === 'photos' || gallery === 'videos') {
    media.gallery = gallery;
    await media.save();
  }
  await audit(req, { action: 'upload', entity: 'media', entityId: media._id, label: media.originalName });
  res.status(201).json({ ok: true, data: media, item: toMediaItem(media) });
});

/** Ajoute une photo ou une vidéo par lien (fichier déjà en ligne). */
router.post('/link', async (req, res) => {
  const url = String(req.body?.url || '').trim();
  if (!/^https:\/\/[^\s]+$/i.test(url) || url.length > 1000) throw ApiError.badRequest('Lien invalide (https obligatoire).');
  const type = req.body?.type === 'video' ? 'video' : 'image';
  const media = await Media.create({
    type,
    url,
    poster: String(req.body?.poster || ''),
    source: 'external',
    gallery: ['photos', 'videos'].includes(req.body?.gallery) ? req.body.gallery : 'none',
    uploadedBy: req.admin._id,
  });
  await audit(req, { action: 'create', entity: 'media', entityId: media._id, label: url });
  res.status(201).json({ ok: true, data: media, item: toMediaItem(media) });
});

router.get('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw ApiError.badRequest('Identifiant invalide.');
  const media = await Media.findById(req.params.id);
  if (!media) throw ApiError.notFound('Fichier introuvable.');
  res.json({ ok: true, data: media, item: toMediaItem(media) });
});

/** Modification des informations (titre, légende, galerie, ordre, visibilité…). */
router.patch('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw ApiError.badRequest('Identifiant invalide.');
  const media = await Media.findById(req.params.id);
  if (!media) throw ApiError.notFound('Fichier introuvable.');
  for (const key of EDITABLE) if (req.body?.[key] !== undefined) media[key] = req.body[key];
  await media.save();
  await audit(req, { action: 'update', entity: 'media', entityId: media._id, label: media.title?.fr || media.originalName });
  res.json({ ok: true, data: media, message: 'Fichier mis à jour.' });
});

/** Réordonnancement des galeries : [{ id, order }, …] */
router.post('/reorder', async (req, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items.slice(0, 500) : [];
  const ops = items
    .filter((i) => mongoose.isValidObjectId(i.id) && Number.isFinite(Number(i.order)))
    .map((i) => ({ updateOne: { filter: { _id: i.id }, update: { $set: { order: Number(i.order) } } } }));
  if (ops.length) await Media.bulkWrite(ops);
  res.json({ ok: true, message: 'Ordre enregistré.' });
});

/** Suppression : le fichier est aussi supprimé de Cloudinary. */
router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw ApiError.badRequest('Identifiant invalide.');
  const media = await Media.findById(req.params.id);
  if (!media) throw ApiError.notFound('Fichier introuvable.');
  await destroyMedia(media);
  await audit(req, { action: 'delete', entity: 'media', entityId: media._id, label: media.title?.fr || media.originalName || media.url });
  res.json({ ok: true, message: 'Fichier supprimé.' });
});

export default router;
