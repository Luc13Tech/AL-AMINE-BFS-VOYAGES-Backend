import mongoose from 'mongoose';
import { baseOptions } from './_shared.js';

const { Schema } = mongoose;

export const RESERVATION_STATUS = ['pending_payment', 'deposit_paid', 'paid', 'cancelled'];
export const PAYMENT_METHODS = ['wave', 'orange_money', 'free_money', 'especes', 'virement', 'cheque', 'carte', 'autre'];
export const STEP_STATUS = ['todo', 'in_progress', 'done', 'blocked'];

/** Étapes du dossier pèlerin, affichées dans le suivi sans compte. */
export const DEFAULT_STEPS = [
  { key: 'inscription', label: { fr: 'Inscription enregistrée', en: 'Booking registered', ar: 'تم تسجيل الحجز' } },
  { key: 'acompte', label: { fr: 'Acompte reçu', en: 'Deposit received', ar: 'تم استلام العربون' } },
  { key: 'documents', label: { fr: 'Passeport et documents reçus', en: 'Passport and documents received', ar: 'تم استلام جواز السفر والوثائق' } },
  { key: 'visa', label: { fr: 'Visa', en: 'Visa', ar: 'التأشيرة' } },
  { key: 'billets', label: { fr: "Billets d'avion", en: 'Plane tickets', ar: 'تذاكر الطيران' } },
  { key: 'solde', label: { fr: 'Solde réglé', en: 'Balance paid', ar: 'تم دفع المبلغ المتبقي' } },
  { key: 'preparation', label: { fr: 'Réunion de préparation', en: 'Preparation meeting', ar: 'اجتماع التحضير' } },
  { key: 'depart', label: { fr: 'Départ', en: 'Departure', ar: 'المغادرة' } },
];

const Step = new Schema(
  {
    key: { type: String, required: true, maxlength: 40 },
    label: {
      fr: { type: String, default: '' },
      en: { type: String, default: '' },
      ar: { type: String, default: '' },
    },
    status: { type: String, enum: STEP_STATUS, default: 'todo' },
    date: Date,
    note: { type: String, default: '', maxlength: 500 }, // visible par le pèlerin
  },
  { _id: false }
);

const Traveler = new Schema(
  {
    fullName: { type: String, trim: true, maxlength: 120 },
    passportNumber: { type: String, trim: true, maxlength: 40, default: '' },
    phone: { type: String, trim: true, maxlength: 30, default: '' },
  },
  { _id: true }
);

const Payment = new Schema(
  {
    amount: { type: Number, required: true, min: 1 },
    method: { type: String, enum: PAYMENT_METHODS, default: 'wave' },
    paidAt: { type: Date, default: Date.now },
    transactionRef: { type: String, trim: true, default: '', maxlength: 80 },
    note: { type: String, trim: true, default: '', maxlength: 500 },
    recordedBy: { type: Schema.Types.ObjectId, ref: 'Admin' },
    recordedByName: { type: String, default: '' },
  },
  { _id: true, timestamps: true }
);

const ReservationSchema = new Schema(
  {
    reference: { type: String, required: true, unique: true, uppercase: true, trim: true },

    offer: { type: Schema.Types.ObjectId, ref: 'Offer', required: true, index: true },
    packageId: { type: Schema.Types.ObjectId, required: true },
    /** Copie des informations au moment de la réservation (le prix ne change pas si l'offre est modifiée). */
    snapshot: {
      offerTitle: { type: String, default: '' },
      offerSlug: { type: String, default: '' },
      category: { type: String, default: '' },
      packageName: { type: String, default: '' },
      unitPrice: { type: Number, default: 0 },
      departureDate: Date,
      returnDate: Date,
      currency: { type: String, default: 'FCFA' },
    },

    contact: {
      fullName: { type: String, required: true, trim: true, maxlength: 120 },
      phone: { type: String, required: true, trim: true, maxlength: 30 },
      phoneDigits: { type: String, index: true },
      email: { type: String, trim: true, lowercase: true, default: '', maxlength: 160 },
      city: { type: String, trim: true, default: '', maxlength: 80 },
    },
    travelersCount: { type: Number, required: true, min: 1, max: 60 },
    travelers: { type: [Traveler], default: [] },
    message: { type: String, trim: true, default: '', maxlength: 2000 },

    total: { type: Number, required: true, min: 0 },
    depositPercent: { type: Number, default: 30 },
    depositDue: { type: Number, default: 0 },
    discount: { type: Number, default: 0, min: 0 },
    payments: { type: [Payment], default: [] },
    amountPaid: { type: Number, default: 0 },
    balance: { type: Number, default: 0 },

    status: { type: String, enum: RESERVATION_STATUS, default: 'pending_payment', index: true },
    steps: { type: [Step], default: () => DEFAULT_STEPS.map((s) => ({ ...s, status: 'todo' })) },
    publicNote: { type: String, default: '', maxlength: 1000 }, // message visible dans le suivi
    internalNotes: { type: String, default: '', maxlength: 5000 }, // réservé à l'équipe
    assignedTo: { type: Schema.Types.ObjectId, ref: 'Admin' },

    lang: { type: String, enum: ['fr', 'en', 'ar'], default: 'fr' },
    source: { type: String, enum: ['site', 'agence', 'telephone', 'whatsapp'], default: 'site' },
    cancelledAt: Date,
    cancelReason: { type: String, default: '', maxlength: 500 },
  },
  baseOptions
);

ReservationSchema.index({ createdAt: -1 });
ReservationSchema.index({ 'payments.paidAt': -1 });

/** Recalcule le montant payé, le solde et le statut à partir des paiements enregistrés. */
ReservationSchema.methods.recompute = function recompute() {
  const net = Math.max(0, (this.total || 0) - (this.discount || 0));
  this.amountPaid = (this.payments || []).reduce((s, p) => s + (p.amount || 0), 0);
  this.balance = Math.max(0, net - this.amountPaid);
  if (this.status !== 'cancelled') {
    if (this.amountPaid >= net && net > 0) this.status = 'paid';
    else if (this.amountPaid > 0) this.status = 'deposit_paid';
    else this.status = 'pending_payment';
  }
  const setStep = (key, done) => {
    const s = (this.steps || []).find((x) => x.key === key);
    if (s && done && s.status !== 'done') {
      s.status = 'done';
      s.date = s.date || new Date();
    }
  };
  setStep('inscription', true);
  setStep('acompte', this.amountPaid > 0);
  setStep('solde', this.status === 'paid');
};

ReservationSchema.pre('validate', function preValidate() {
  if (this.contact) this.contact.phoneDigits = String(this.contact.phone || '').replace(/\D/g, '').slice(-9);
});

export default mongoose.model('Reservation', ReservationSchema);
