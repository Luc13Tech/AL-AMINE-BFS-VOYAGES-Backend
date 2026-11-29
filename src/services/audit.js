import AuditLog from '../models/AuditLog.js';

/** Enregistre une action dans le journal. Ne bloque jamais la requête en cas d'échec. */
export async function audit(req, { action, entity = '', entityId = '', label = '', summary = '' }) {
  try {
    await AuditLog.create({
      admin: req.admin?._id,
      adminName: req.admin?.name || '',
      adminEmail: req.admin?.email || '',
      action,
      entity,
      entityId: entityId ? String(entityId) : '',
      label: String(label || '').slice(0, 200),
      summary: String(summary || '').slice(0, 1000),
      ip: req.ip || '',
    });
  } catch (err) {
    console.warn('[audit] échec', err.message);
  }
}

/** Liste lisible des champs modifiés, pour le journal. */
export function changedFields(body) {
  return Object.keys(body || {})
    .filter((k) => !['_id', 'createdAt', 'updatedAt'].includes(k))
    .slice(0, 15)
    .join(', ');
}
