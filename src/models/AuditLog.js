import mongoose from 'mongoose';

/** Journal : qui a fait quoi, sur quel élément et quand. */
const AuditLogSchema = new mongoose.Schema(
  {
    admin: { type: mongoose.Schema.Types.ObjectId, ref: 'Admin' },
    adminName: { type: String, default: '' },
    adminEmail: { type: String, default: '' },
    action: { type: String, required: true }, // create, update, delete, login, login_failed, status, payment…
    entity: { type: String, default: '' }, // offer, reservation, settings…
    entityId: { type: String, default: '' },
    label: { type: String, default: '' }, // ex. titre de l'offre ou référence de réservation
    summary: { type: String, default: '' },
    ip: { type: String, default: '' },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false }
);

AuditLogSchema.index({ createdAt: -1 });
AuditLogSchema.index({ entity: 1, entityId: 1 });

export default mongoose.model('AuditLog', AuditLogSchema);
