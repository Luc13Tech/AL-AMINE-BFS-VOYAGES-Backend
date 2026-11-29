import { Router } from 'express';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import Admin from '../../models/Admin.js';
import ApiError from '../../utils/ApiError.js';
import { validate, adminUserSchema } from '../../validators/schemas.js';
import { audit } from '../../services/audit.js';

/** Gestion des comptes de l'équipe : réservée au super-administrateur. */
const router = Router();

const out = (a) => ({ _id: a._id, name: a.name, email: a.email, role: a.role, active: a.active, lastLoginAt: a.lastLoginAt, createdAt: a.createdAt });
const tempPassword = () => `${crypto.randomBytes(6).toString('base64url')}${Math.floor(10 + Math.random() * 89)}`;

router.get('/', async (req, res) => {
  const admins = await Admin.find().sort({ createdAt: 1 });
  res.json({ ok: true, data: admins.map(out) });
});

router.post('/', validate(adminUserSchema), async (req, res) => {
  const password = req.body.password || tempPassword();
  const admin = new Admin({ name: req.body.name, email: req.body.email, role: req.body.role, active: req.body.active });
  await admin.setPassword(password);
  await admin.save();
  await audit(req, { action: 'create', entity: 'admin', entityId: admin._id, label: admin.email, summary: admin.role });
  res.status(201).json({
    ok: true,
    data: out(admin),
    ...(req.body.password ? {} : { temporaryPassword: password }),
    message: 'Compte créé.',
  });
});

router.patch('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw ApiError.badRequest('Identifiant invalide.');
  const admin = await Admin.findById(req.params.id);
  if (!admin) throw ApiError.notFound('Compte introuvable.');
  const b = req.body || {};
  const isSelf = String(admin._id) === String(req.admin._id);
  if (typeof b.name === 'string' && b.name.trim()) admin.name = b.name.trim().slice(0, 120);
  if (['superadmin', 'admin', 'conseiller'].includes(b.role) && !isSelf) admin.role = b.role;
  if (typeof b.active === 'boolean' && !isSelf) admin.active = b.active;
  let temporaryPassword;
  if (b.resetPassword === true) {
    temporaryPassword = tempPassword();
    await admin.setPassword(temporaryPassword);
  }
  if (admin.role !== 'superadmin' || !admin.active) {
    const others = await Admin.countDocuments({ role: 'superadmin', active: true, _id: { $ne: admin._id } });
    if (!others) throw ApiError.badRequest('Il doit toujours rester au moins un super-administrateur actif.');
  }
  await admin.save();
  await audit(req, { action: 'update', entity: 'admin', entityId: admin._id, label: admin.email, summary: Object.keys(b).join(', ') });
  res.json({ ok: true, data: out(admin), ...(temporaryPassword ? { temporaryPassword } : {}), message: 'Compte mis à jour.' });
});

router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw ApiError.badRequest('Identifiant invalide.');
  if (String(req.params.id) === String(req.admin._id)) throw ApiError.badRequest('Vous ne pouvez pas supprimer votre propre compte.');
  const admin = await Admin.findById(req.params.id);
  if (!admin) throw ApiError.notFound('Compte introuvable.');
  if (admin.role === 'superadmin') {
    const others = await Admin.countDocuments({ role: 'superadmin', active: true, _id: { $ne: admin._id } });
    if (!others) throw ApiError.badRequest('Impossible de supprimer le dernier super-administrateur.');
  }
  await admin.deleteOne();
  await audit(req, { action: 'delete', entity: 'admin', entityId: admin._id, label: admin.email });
  res.json({ ok: true, message: 'Compte supprimé.' });
});

export default router;
