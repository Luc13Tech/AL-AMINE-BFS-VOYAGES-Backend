# AL AMINE BFS VOYAGES — Backend (API)

API de la plateforme **AL AMINE BFS VOYAGES** (Oumra, Hajj, voyages — Dakar).
Elle fournit au site tous ses contenus (en **français, anglais et arabe**), enregistre les réservations et les demandes de devis, et alimente l'**espace administrateur**, depuis lequel tout est modifiable.

- **Paiement :** pas d'agrégateur. Le client est redirigé vers le WhatsApp de l'agence avec un message déjà rempli, puis l'équipe enregistre le paiement reçu dans l'admin.
- **Suivi du dossier sans compte :** le pèlerin saisit sa **référence** et son **numéro de téléphone**.
- **Photos et vidéos :** chaque formulaire de l'admin accepte une ou plusieurs photos, ou une ou plusieurs vidéos (Cloudinary).

## Technique

| Élément | Choix |
|---|---|
| Serveur | Node.js 24 LTS, Express 5 (modules ES) |
| Base de données | MongoDB Atlas (Mongoose 8) |
| Médias | Cloudinary (photos et vidéos) |
| Sécurité | Helmet, CORS limité aux domaines du site, limites de requêtes, mots de passe bcrypt, sessions JWT, nettoyage des données reçues, validation Zod |
| Hébergement | Render |

## Structure

```
src/
  server.js            démarrage (connexion MongoDB, création du super-admin)
  app.js               configuration Express, sécurité, routes
  config/              variables d'environnement, MongoDB, Cloudinary
  models/              Settings, Page, Offer, Service, Event, Media, Reservation, Quote,
                       Testimonial, Faq, TeamMember, Admin, AuditLog, Counter
  routes/public.js     API publique du site
  routes/admin/        API de l'espace administrateur
  services/            réservations, places, WhatsApp, médias, journal
  middleware/          authentification, erreurs, limites, envoi de fichiers
  validators/          contrôle des formulaires
  utils/               langues, textes, CSV, nettoyage
scripts/
  seed-content.js      reprise du contenu du site actuel
  data/                textes et médias du site actuel
```

## Variables d'environnement (Render → Environment)

| Variable | Obligatoire | Rôle |
|---|---|---|
| `MONGODB_URI` | oui | Chaîne de connexion MongoDB Atlas |
| `JWT_SECRET` | oui | Clé secrète des sessions admin (64 caractères aléatoires) |
| `CLOUDINARY_CLOUD_NAME` | oui pour les médias | Nom du compte Cloudinary |
| `CLOUDINARY_API_KEY` | oui pour les médias | Clé API Cloudinary |
| `CLOUDINARY_API_SECRET` | oui pour les médias | Secret API Cloudinary |
| `CLOUDINARY_FOLDER` | non | Dossier racine (défaut `al-amine-bfs`) |
| `SUPERADMIN_EMAIL` | oui (1er démarrage) | `alaminebfsvoyage@gmail.com` |
| `SUPERADMIN_PASSWORD` | oui (1er démarrage) | Mot de passe du premier super-admin (10 caractères min.) |
| `CORS_ORIGINS` | oui | Domaines autorisés, séparés par des virgules |
| `ALLOW_VERCEL_PREVIEWS` | non | `true` pour autoriser les aperçus `*.vercel.app` |
| `NODE_ENV` | oui | `production` |
| `JWT_EXPIRES_IN` | non | Durée d'une session (défaut `12h`) |
| `MAX_UPLOAD_MB` | non | Taille max. d'un fichier envoyé par le serveur (défaut 100) |
| `PUBLIC_SITE_URL` | non | Adresse du site public |
| `VERCEL_DEPLOY_HOOK` | non | « Deploy Hook » Vercel du site public : chaque modification de contenu dans l'admin met le site à jour |
| `SITE_REBUILD_DELAY` | non | Secondes d'attente après la dernière modification avant la mise à jour (60 par défaut) |
| `LEGACY_SITE_URL` | non | Adresse du site actuel pour la reprise des médias |
| `IMPORT_ON_START` | non | `true` : reprend automatiquement le contenu du site actuel au démarrage si la base est vide |

Le modèle complet est dans `.env.example`. Aucune clé n'est écrite dans le code.

## Déploiement sur Render

1. **New → Web Service** → dépôt `Luc13Tech/AL-AMINE-BFS-VOYAGES-Backend`, branche `main`.
2. Runtime **Node** · Build `npm install --omit=dev` · Start `npm start` · Health check `/api/health`.
3. Renseigner les variables d'environnement ci-dessus.
4. Déployer. Au premier démarrage, le super-administrateur est créé automatiquement (voir les logs).
5. Vérifier : `https://<service>.onrender.com/api/health` doit répondre `"database": "connectée"`.
6. Reprendre le contenu du site actuel (avant de remplacer l'ancien site) : bouton **« Importer le contenu du site actuel »** dans l'admin (super-admin), ou `npm run seed:content` en ligne de commande, ou `IMPORT_ON_START=true` puis redémarrage. Les textes sont importés en français, anglais et arabe.
   L'import n'efface rien et ignore ce qui existe déjà ; il liste les fichiers absents du site actuel.
7. Plus tard : sous-domaine `api.alaminebfsservices.com` (Render → Settings → Custom Domains).

## API publique (`/api`)

Ajouter `?lang=fr`, `?lang=en` ou `?lang=ar` pour recevoir les textes dans une langue (repli sur le français si la traduction est vide). Sans `lang`, chaque texte est renvoyé sous la forme `{ fr, en, ar }`.

| Méthode | Route | Description |
|---|---|---|
| GET | `/api/health` | État du service |
| GET | `/api/settings` | Infos de l'agence, numéro et lien WhatsApp, réseaux, chiffres clés |
| GET | `/api/pages/:slug` | Textes et images d'une page : `accueil`, `omra`, `hajj`, `services`, `agence`, `contact`, `photos`, `videos`, `evenements`, `mentions-legales` |
| GET | `/api/offers?category=oumra&featured=true` | Offres publiées, avec les places restantes par package |
| GET | `/api/offers/:slug` | Détail d'une offre |
| GET | `/api/services` · `/api/services/:slug` | Services (billets, visas, ziarra…) |
| GET | `/api/events?type=pelerinage&page=1` · `/api/events/:slug` | Événements et pèlerinages, avec photos et vidéos |
| GET | `/api/gallery/photos` · `/api/gallery/videos` | Galeries |
| GET | `/api/testimonials` · `/api/faqs?pageKey=oumra` · `/api/team` | Témoignages, FAQ, équipe |
| POST | `/api/reservations` | Réservation → référence + lien WhatsApp pré-rempli |
| POST | `/api/reservations/track` | Suivi sans compte : `{ reference, phone }` |
| POST | `/api/quotes` | Demande de devis → référence + lien WhatsApp |

Exemple de réservation :

```json
POST /api/reservations
{ "offerId": "…", "packageId": "…", "travelersCount": 2, "fullName": "Fatou Sarr",
  "phone": "+221 77 000 00 00", "email": "", "lang": "fr" }
→ { "ok": true, "data": { "reference": "ABV-2027-0042", "total": 4600000, "depositDue": 1380000,
    "whatsappUrl": "https://wa.me/221…?text=…" } }
```

## API administrateur (`/api/admin`)

Connexion : `POST /api/admin/auth/login` `{ email, password }`. La réponse contient un `token`, à envoyer dans l'en-tête `Authorization: Bearer <token>`. Un cookie sécurisé est aussi posé.
Après 5 échecs, le compte est bloqué 15 minutes.

| Rôle | Accès |
|---|---|
| `superadmin` | Tout, y compris les comptes de l'équipe et la suppression définitive d'un dossier |
| `admin` | Contenus du site, médias, réglages, réservations, devis, journal |
| `conseiller` | Tableau de bord, réservations, demandes de devis |

| Route | Description |
|---|---|
| `GET /auth/me` · `POST /auth/logout` · `PATCH /auth/password` | Session et mot de passe |
| `GET /dashboard` | Indicateurs réels, séries sur 12 mois, prochains départs, activité |
| `/offers` · `/services` · `/events` · `/testimonials` · `/faqs` · `/team` | Pour chacun : `GET /` (`?q=`, filtres, `page`, `limit`), `GET /:id`, `POST /`, `PUT`/`PATCH /:id`, `DELETE /:id`, `POST /:id/duplicate`, `POST /reorder` |
| `GET/PUT /settings` · `GET /settings/whatsapp-test` | Réglages : nom, adresse, **numéro WhatsApp**, horaires, réseaux, modèles de messages, acompte, SEO |
| `GET /pages` · `GET/PUT /pages/:slug` · `PATCH/DELETE /pages/:slug/sections/:key` · `POST /pages/:slug/sections` | Textes et images de chaque page |
| `GET /media` · `POST /media/upload` · `POST /media/signature` · `POST /media/register` · `POST /media/link` · `PATCH/DELETE /media/:id` · `POST /media/reorder` | Médiathèque et galeries |
| `GET /reservations` (`status`, `offer`, `q`, `from`, `to`) · `GET /reservations/export.csv` | Liste, totaux et export Excel |
| `POST /reservations` · `GET/PATCH/DELETE /reservations/:id` | Saisie manuelle, détail, modification, annulation (`status: "cancelled"`) |
| `POST /reservations/:id/payments` · `DELETE /reservations/:id/payments/:paymentId` | Enregistrer ou retirer un paiement (Wave, Orange Money, espèces…) |
| `PATCH /reservations/:id/steps/:key` · `POST /reservations/:id/steps` | Étapes du dossier visibles par le pèlerin |
| `GET /reservations/:id/whatsapp` | Liens WhatsApp vers le client |
| `GET /quotes` · `GET /quotes/export.csv` · `GET/PATCH/DELETE /quotes/:id` | Demandes de devis |
| `GET/POST /users` · `PATCH/DELETE /users/:id` | Comptes de l'équipe (super-admin) |
| `GET /audit` | Journal de toutes les actions |
| `GET /system/site` · `POST /system/site/rebuild` | État de la mise à jour du site public · mise à jour immédiate (admin) |
| `GET/POST /system/import-legacy` | Import du contenu du site actuel, en arrière-plan, avec suivi (super-admin) |

### Ajouter des photos ou des vidéos depuis un formulaire

1. `POST /api/admin/media/upload` en `multipart/form-data` : un ou plusieurs fichiers dans le champ `files` (photos et/ou vidéos), plus `folder` (ex. `offres`, `evenements`) et, si besoin, `gallery` (`photos` ou `videos`).
2. La réponse contient `items` : la liste prête à être ajoutée au champ `media` du contenu (offre, événement, service, section de page…).
3. Enregistrer le contenu avec `media: [...items]`.

Pour les vidéos très lourdes, l'envoi direct du navigateur vers Cloudinary est possible : `POST /media/signature`, puis envoi sur Cloudinary, puis `POST /media/register` avec la réponse de Cloudinary.

## Messages WhatsApp

Le numéro et les modèles se règlent dans **Réglages**. Variables utilisables dans les modèles :
`{agence} {reference} {offre} {package} {pelerins} {total} {acompte} {solde} {devise} {nom} {telephone} {service} {periode} {message} {lien}`.
Si aucun modèle n'est saisi, un message par défaut est utilisé dans la langue du client.

## Commandes

```bash
npm install            # installation
npm run dev            # développement (redémarre à chaque modification)
npm start              # production
npm run check          # vérifie la syntaxe de tous les fichiers
npm run seed:content   # reprise du contenu du site actuel (sans rien effacer)
```
