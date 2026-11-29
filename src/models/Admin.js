import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { baseOptions } from './_shared.js';

export const ROLES = ['superadmin', 'admin', 'conseiller'];

const AdminSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 160 },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ROLES, default: 'conseiller' },
    active: { type: Boolean, default: true },
    lastLoginAt: Date,
    failedLogins: { type: Number, default: 0, select: false },
    lockUntil: { type: Date, select: false },
    passwordChangedAt: Date,
  },
  baseOptions
);

AdminSchema.methods.setPassword = async function setPassword(password) {
  this.passwordHash = await bcrypt.hash(password, 12);
  this.passwordChangedAt = new Date();
};

AdminSchema.methods.checkPassword = function checkPassword(password) {
  return bcrypt.compare(String(password || ''), this.passwordHash || '');
};

AdminSchema.methods.isLocked = function isLocked() {
  return Boolean(this.lockUntil && this.lockUntil > new Date());
};

export default mongoose.model('Admin', AdminSchema);
