import env from '../config/env.js';
import Admin from '../models/Admin.js';
import Settings from '../models/Settings.js';

/** Crée le premier super-administrateur et les réglages s'ils n'existent pas encore. */
export async function bootstrap() {
  await Settings.get();

  const count = await Admin.countDocuments({ role: 'superadmin' });
  if (count > 0) return;

  if (!env.superAdmin.email || !env.superAdmin.password) {
    console.warn('[bootstrap] Aucun super-administrateur : renseignez SUPERADMIN_EMAIL et SUPERADMIN_PASSWORD puis redémarrez.');
    return;
  }
  if (env.superAdmin.password.length < 10) {
    console.warn('[bootstrap] SUPERADMIN_PASSWORD doit contenir au moins 10 caractères. Compte non créé.');
    return;
  }

  const existing = await Admin.findOne({ email: env.superAdmin.email });
  if (existing) {
    existing.role = 'superadmin';
    existing.active = true;
    await existing.save();
    console.log(`[bootstrap] ${existing.email} promu super-administrateur.`);
    return;
  }

  const admin = new Admin({ name: env.superAdmin.name, email: env.superAdmin.email, role: 'superadmin' });
  await admin.setPassword(env.superAdmin.password);
  await admin.save();
  console.log(`[bootstrap] Super-administrateur créé : ${admin.email}`);
}
