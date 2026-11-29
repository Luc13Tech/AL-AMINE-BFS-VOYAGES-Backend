import { z } from 'zod';
import ApiError from '../utils/ApiError.js';

const objectId = z.string().regex(/^[a-f0-9]{24}$/i, 'Identifiant invalide.');
const phone = z
  .string()
  .trim()
  .min(7, 'Numéro de téléphone invalide.')
  .max(30)
  .regex(/^[+0-9 ().-]+$/, 'Numéro de téléphone invalide.');
const email = z.string().trim().toLowerCase().email('Adresse e-mail invalide.').max(160);
const lang = z.enum(['fr', 'en', 'ar']).default('fr');

/** Valide req.body (ou une autre source) et remplace par les données nettoyées. */
export const validate =
  (schema, source = 'body') =>
  (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      const details = {};
      for (const issue of result.error.issues) details[issue.path.join('.') || 'form'] = issue.message;
      throw ApiError.badRequest('Certaines informations sont invalides.', details);
    }
    if (source === 'body') req.body = result.data;
    else req.valid = result.data;
    next();
  };

export const reservationSchema = z.object({
  offerId: objectId,
  packageId: objectId,
  travelersCount: z.coerce.number().int().min(1).max(60),
  fullName: z.string().trim().min(2, 'Nom trop court.').max(120),
  phone,
  email: email.optional().or(z.literal('')),
  city: z.string().trim().max(80).optional().default(''),
  travelers: z
    .array(z.object({ fullName: z.string().trim().max(120), passportNumber: z.string().trim().max(40).optional().default('') }))
    .max(60)
    .optional()
    .default([]),
  message: z.string().trim().max(2000).optional().default(''),
  lang,
  website: z.string().max(0).optional(), // champ piège anti-robots : doit rester vide
});

export const trackSchema = z.object({
  reference: z.string().trim().toUpperCase().min(6).max(30),
  phone,
  lang,
});

export const quoteSchema = z.object({
  type: z.string().trim().max(40).optional().default('autre'),
  offerId: objectId.optional(),
  serviceId: objectId.optional(),
  subject: z.string().trim().max(200).optional().default(''),
  fullName: z.string().trim().min(2, 'Nom trop court.').max(120),
  phone,
  email: email.optional().or(z.literal('')),
  travelers: z.coerce.number().int().min(1).max(200).optional().default(1),
  period: z.string().trim().max(120).optional().default(''),
  message: z.string().trim().max(3000).optional().default(''),
  lang,
  website: z.string().max(0).optional(),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Mot de passe requis.').max(200),
});

export const passwordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z
    .string()
    .min(10, 'Le mot de passe doit contenir au moins 10 caractères.')
    .max(200)
    .regex(/[A-Za-z]/, 'Le mot de passe doit contenir des lettres.')
    .regex(/[0-9]/, 'Le mot de passe doit contenir au moins un chiffre.'),
});

export const adminUserSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email,
  role: z.enum(['superadmin', 'admin', 'conseiller']).default('conseiller'),
  active: z.boolean().optional().default(true),
  password: passwordSchema.shape.newPassword.optional(),
});

export const paymentSchema = z.object({
  amount: z.coerce.number().int().min(1).max(1_000_000_000),
  method: z.enum(['wave', 'orange_money', 'free_money', 'especes', 'virement', 'cheque', 'carte', 'autre']).default('wave'),
  paidAt: z.coerce.date().optional(),
  transactionRef: z.string().trim().max(80).optional().default(''),
  note: z.string().trim().max(500).optional().default(''),
});

export const adminReservationSchema = reservationSchema
  .omit({ website: true })
  .extend({
    source: z.enum(['site', 'agence', 'telephone', 'whatsapp']).default('agence'),
    unitPrice: z.coerce.number().int().min(0).optional(),
    discount: z.coerce.number().int().min(0).optional().default(0),
    ignoreSeats: z.boolean().optional().default(false),
  });
