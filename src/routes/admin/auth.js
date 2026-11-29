import { Router } from 'express';
import Admin from '../../models/Admin.js';
import ApiError from '../../utils/ApiError.js';
import { validate, loginSchema, passwordSchema } from '../../validators/schemas.js';
import { loginLimiter } from '../../middleware/rateLimits.js';
import { COOKIE_NAME, cookieOptions, requireAuth, signToken } from '../../middleware/auth.js';
import { audit } from '../../services/audit.js';

const router = Router();

const MAX_FAILS = 5;
const LOCK_MINUTES = 15;

const publicAdmin = (a) => ({ _id: a._id, name: a.name, email: a.email, role: a.role, lastLoginAt: a.lastLoginAt });

router.post('/login', loginLimiter, validate(loginSchema), async (req, res) => {
  const { email, password } = req.body;
  const admin = await Admin.findOne({ email }).select('+passwordHash +failedLogins +lockUntil');
  const fail = 'E-mail ou mot de passe incorrect.';

  if (!admin || !admin.active) {
    await audit(req, { action: 'login_failed', entity: 'admin', label: email });
    throw ApiError.unauthorized(fail);
  }
  if (admin.isLocked()) {
    throw ApiError.unauthorized(`Compte temporairement bloqué après plusieurs échecs. Réessayez dans ${LOCK_MINUTES} minutes.`);
  }
  if (!(await admin.checkPassword(password))) {
    admin.failedLogins = (admin.failedLogins || 0) + 1;
    if (admin.failedLogins >= MAX_FAILS) {
      admin.lockUntil = new Date(Date.now() + LOCK_MINUTES * 60 * 1000);
      admin.failedLogins = 0;
    }
    await admin.save();
    await audit(req, { action: 'login_failed', entity: 'admin', entityId: admin._id, label: email });
    throw ApiError.unauthorized(fail);
  }

  admin.failedLogins = 0;
  admin.lockUntil = undefined;
  admin.lastLoginAt = new Date();
  await admin.save();

  const token = signToken(admin);
  res.cookie(COOKIE_NAME, token, cookieOptions());
  req.admin = admin;
  await audit(req, { action: 'login', entity: 'admin', entityId: admin._id, label: admin.email });
  res.json({ ok: true, data: { token, admin: publicAdmin(admin) } });
});

router.post('/logout', (req, res) => {
  res.clearCookie(COOKIE_NAME, { ...cookieOptions(), maxAge: undefined });
  res.json({ ok: true, message: 'Déconnecté.' });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ ok: true, data: publicAdmin(req.admin) });
});

router.patch('/password', requireAuth, validate(passwordSchema), async (req, res) => {
  const admin = await Admin.findById(req.admin._id).select('+passwordHash');
  if (!(await admin.checkPassword(req.body.currentPassword))) throw ApiError.badRequest('Mot de passe actuel incorrect.');
  await admin.setPassword(req.body.newPassword);
  await admin.save();
  await audit(req, { action: 'password_change', entity: 'admin', entityId: admin._id, label: admin.email });
  const token = signToken(admin);
  res.cookie(COOKIE_NAME, token, cookieOptions());
  res.json({ ok: true, data: { token }, message: 'Mot de passe modifié.' });
});

export default router;
