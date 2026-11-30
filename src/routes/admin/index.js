import { Router } from 'express';
import { requireAuth, requireRole } from '../../middleware/auth.js';
import AuditLog from '../../models/AuditLog.js';
import Offer from '../../models/Offer.js';
import Service from '../../models/Service.js';
import Event from '../../models/Event.js';
import { Testimonial, Faq, TeamMember } from '../../models/Content.js';
import { qs, qsInt } from '../../utils/sanitize.js';
import { crudRouter } from './crud.js';
import authRoutes from './auth.js';
import reservationRoutes from './reservations.js';
import quoteRoutes from './quotes.js';
import mediaRoutes from './media.js';
import settingsRoutes from './settings.js';
import pageRoutes from './pages.js';
import userRoutes from './users.js';
import dashboardRoutes from './dashboard.js';
import systemRoutes from './system.js';
import { rebuildOnContentChange } from '../../services/siteRebuild.js';

const router = Router();

// Aucune donnée d'administration n'est mise en cache.
router.use((req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

router.use('/auth', authRoutes);

// Tout le reste exige une session administrateur.
router.use(requireAuth);

// Toute modification d'un contenu public reconstruit le site (regroupé, voir siteRebuild.js).
router.use(rebuildOnContentChange);

const content = requireRole('admin'); // contenus du site : admin et super-admin
const team = requireRole('admin', 'conseiller'); // dossiers clients : toute l'équipe

router.use('/dashboard', team, dashboardRoutes);
router.use('/reservations', team, reservationRoutes);
router.use('/quotes', team, quoteRoutes);

router.use(
  '/offers',
  content,
  crudRouter(Offer, {
    entity: 'offer',
    filters: ['status', 'category', 'featured'],
    searchFields: ['title.fr', 'title.en', 'title.ar', 'slug'],
    defaultSort: { order: 1, departureDate: 1, createdAt: -1 },
    slugFrom: 'title.fr',
  })
);
router.use(
  '/services',
  content,
  crudRouter(Service, { entity: 'service', filters: ['status', 'featured'], searchFields: ['title.fr', 'slug'], slugFrom: 'title.fr' })
);
router.use(
  '/events',
  content,
  crudRouter(Event, {
    entity: 'event',
    filters: ['status', 'type', 'featured'],
    searchFields: ['title.fr', 'slug'],
    defaultSort: { date: -1, createdAt: -1 },
    slugFrom: 'title.fr',
  })
);
router.use('/testimonials', content, crudRouter(Testimonial, { entity: 'testimonial', labelField: 'name', searchFields: ['name', 'text.fr'], filters: ['visible'] }));
router.use('/faqs', content, crudRouter(Faq, { entity: 'faq', labelField: 'question', searchFields: ['question.fr', 'answer.fr'], filters: [['page', 'pageKey'], 'visible'], defaultSort: { page: 1, order: 1 } }));
router.use('/team', content, crudRouter(TeamMember, { entity: 'team', labelField: 'name', searchFields: ['name.fr', 'role.fr'], filters: ['visible'] }));
router.use('/media', content, mediaRoutes);
router.use('/pages', content, pageRoutes);
router.use('/settings', content, settingsRoutes);
router.use('/users', requireRole(), userRoutes); // super-administrateur uniquement
router.use('/system', requireRole('admin'), systemRoutes); // reconstruction du site : admin ; import : super-administrateur

/** Journal des actions. */
router.get('/audit', requireRole('admin'), async (req, res) => {
  const filter = {};
  const entity = qs(req, 'entity', 30);
  if (entity) filter.entity = entity;
  const action = qs(req, 'action', 30);
  if (action) filter.action = action;
  const page = qsInt(req, 'page', 1, 1, 10000);
  const limit = qsInt(req, 'limit', 50, 1, 200);
  const [items, total] = await Promise.all([
    AuditLog.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    AuditLog.countDocuments(filter),
  ]);
  res.json({ ok: true, data: items, page, limit, total, pages: Math.ceil(total / limit) });
});

export default router;
