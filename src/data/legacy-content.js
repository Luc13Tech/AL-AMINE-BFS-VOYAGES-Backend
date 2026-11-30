/**
 * Contenu actuel du site alaminebfsservices.com, repris à l'identique (en français).
 * Les traductions anglaise et arabe se complètent ensuite depuis l'admin
 * (en attendant, le site affiche le texte français).
 *
 * Les images sont indiquées par leur chemin sur le site actuel ; le script de reprise
 * les envoie sur Cloudinary (ou garde le lien d'origine si Cloudinary n'est pas configuré).
 */

const img = (path, alt = '') => ({ path, alt });

export const settings = {
  agencyName: 'AL AMINE BFS VOYAGES',
  shortName: 'AL AMINE BFS',
  slogan: 'Oumra · Hajj · Voyages',
  address: 'Rond Point Pompiers-Central Park, Dakar, Sénégal',
  map: { lat: 14.6826, lng: -17.4403, zoom: 16 },
  hours: 'Lundi – Vendredi : 9h – 19h\nSamedi : 10h – 16h\nDimanche : sur rendez-vous',
  phones: [{ label: 'Téléphone & WhatsApp', number: '+221 77 463 72 12', whatsapp: true }],
  whatsappNumber: '+221 77 463 72 12',
  email: 'serignegora.nian2016@gmail.com',
  legal: {
    legalForm: 'Entreprise individuelle',
    ninea: '010363159',
    rccm: 'SN.DKR.2023.A.21318',
    publicationDirector: 'Seck Mamadou',
  },
  stats: [
    { value: 12, suffix: '', display: '', label: "Années d'expérience" },
    { value: 2800, suffix: '+', display: '', label: 'Pèlerins accompagnés' },
    { value: 98, suffix: ' %', display: '', label: 'Clients satisfaits' },
    { value: 0, suffix: '', display: '24/7', label: 'Assistance sur place' },
  ],
  logo: img('assets/img/photos/logo-al-amine.png', 'Logo AL AMINE BFS VOYAGES'),
  seo: {
    title: 'AL AMINE BFS VOYAGES — Oumra, Hajj et voyages depuis Dakar',
    description:
      "Agence de voyage à Dakar spécialisée dans l'Oumra et le Hajj : vols, visa, hôtels proches du Haram, guides francophones. Billets d'avion, visas Qatar et Dubaï, ziarra à Fès.",
  },
};

/* ------------------------------------------------------------------ */
/* Offres                                                              */
/* ------------------------------------------------------------------ */

const included = [
  'Vols internationaux au départ de Dakar',
  'Visa Oumra et formalités administratives',
  'Transferts aéroport et entre les deux villes',
  'Hébergement selon la formule choisie',
  'Repas mentionnés dans la formule',
  'Guide francophone et visites à Médine',
  'Assurance voyage et assistance 24h/24',
];
const excluded = [
  'Dépenses personnelles et souvenirs',
  'Repas non mentionnés dans la formule',
  'Pourboires et frais de service',
  'Frais de vaccination',
  'Excursions et visites optionnelles',
  'Supplément chambre individuelle',
  'Frais de passeport et de photos',
];
const program = [
  ['Départ de Dakar', 'Vol vers Djeddah, transfert à La Mecque et installation à l\'hôtel. Première nuit à proximité du Haram.'],
  ['La première Oumra', 'Tawaf, sa\'i et prières au Masjid al-Haram, accompagnés par notre guide pour accomplir les rites sereinement.'],
  ['Immersion à La Mecque', 'Prières au Haram, temps libre pour l\'invocation et visites des lieux historiques de la ville sainte.'],
  ['Route vers Médine', 'Transfert à Médine, installation puis première prière au Masjid an-Nabawi, la mosquée du Prophète ﷺ.'],
  ['Médine, ville de lumière', 'Prière dans la Rawdah selon les autorisations, visite de la mosquée de Quba, du mont Uhud et de la mosquée des deux qiblas.'],
  ['Retour à La Mecque', 'Tawaf d\'adieu et derniers moments de recueillement au Haram avant le départ.'],
  ['Vol retour', 'Transfert vers l\'aéroport de Djeddah et retour à Dakar, avec l\'accompagnement de notre équipe.'],
];
const programNote =
  "Programme donné à titre indicatif. L'ordre des visites et le nombre de jours peuvent varier selon la formule, les vols et les conditions locales.";
const pricingNote =
  'Tarifs par personne, en demi-pension. Le prix final dépend de la disponibilité aérienne et du nombre de participants. Un devis personnalisé vous est remis avant toute réservation.';

export const offers = [
  {
    category: 'oumra',
    slug: 'oumra-chaabane-1448',
    title: 'Oumra Chaabane',
    kicker: 'Le voyage du cœur',
    season: '1448',
    summary:
      'Un séjour spirituel en package Confort, demi-pension : hébergement proche du Haram, visites guidées à Médine et accompagnement francophone.',
    departureDate: '2027-01-25',
    returnDate: '2027-02-03',
    dateLabel: '25 jan – 3 fév 2027',
    durationLabel: '10 jours',
    destinations: 'La Mecque & Médine',
    packages: [
      {
        name: 'Confort',
        description: 'Package Confort · demi-pension',
        price: 1600000,
        priceLabel: '/ personne',
        board: 'demi-pension',
        features: ['Visa Oumra et transferts inclus', 'Visites guidées à Médine', 'Accompagnement de groupe francophone'],
      },
    ],
    included,
    excluded,
    program,
    programNote,
    pricingNote,
    media: [img('assets/img/photos/kaaba-2.jpg', 'Vue de la Kaaba et de la cour du Masjid al-Haram à La Mecque')],
    featured: true,
    order: 1,
  },
  {
    category: 'oumra',
    slug: 'oumra-ramadan-1448',
    title: 'Oumra Ramadan',
    kicker: 'Les nuits bénies',
    badge: 'Ramadan 1448',
    season: '1448',
    summary:
      'Vivez le mois béni à La Mecque, dans un groupe à taille humaine, avec un encadrement attentif. Packages Confort ou VIP, en demi-pension.',
    description:
      'Priez, accomplissez le tawaf et recueillez-vous au cœur du mois béni. Un départ encadré, en petit groupe, pour vivre pleinement la baraka de Ramadan. Packages Confort et VIP, en demi-pension.',
    departureDate: '2027-02-11',
    returnDate: '2027-02-21',
    dateLabel: '11–21 février 2027',
    durationLabel: '11 jours',
    destinations: 'La Mecque & Médine',
    highlights: ['Du 11 au 21 février 2027', '11 jours · La Mecque & Médine', 'Groupe limité · accompagnement renforcé'],
    packages: [
      {
        name: 'Confort',
        description: 'Package Confort · demi-pension',
        price: 2300000,
        priceLabel: '/ personne',
        board: 'demi-pension',
        features: ['Groupe limité · accompagnement renforcé', 'Visa Oumra et transferts inclus', 'Visites guidées à Médine'],
        highlighted: true,
      },
      {
        name: 'VIP',
        description: 'Package VIP · demi-pension',
        price: 3900000,
        priceLabel: '/ personne',
        board: 'demi-pension',
        features: ['Accompagnement personnalisé', 'Assistance 24h/24', 'Visa Oumra et transferts inclus'],
      },
    ],
    included,
    excluded,
    program,
    programNote,
    pricingNote,
    media: [img('assets/img/photos/tawaf.jpg', 'Pèlerins autour de la Kaaba pendant une nuit du Ramadan')],
    featured: true,
    order: 2,
  },
  {
    category: 'hajj',
    slug: 'hajj-1448',
    title: 'Hajj',
    kicker: "L'appel d'une vie",
    season: '1448',
    summary:
      'Le pèlerinage d\'une vie, encadré de bout en bout : préparation aux rites, tentes à Mina, transferts et guide religieux.',
    dateLabel: 'Saison 1448 H',
    durationLabel: '18 à 21 jours',
    destinations: 'Mecque & Médine',
    packages: [{ name: 'Hajj 1448', price: 5600000, priceLabel: 'À partir de' }],
    media: [img('assets/img/photos/nabawi-1.jpg', 'Vue aérienne de la mosquée du Prophète à Médine et de son dôme vert')],
    featured: true,
    order: 3,
  },
];

/* ------------------------------------------------------------------ */
/* Services                                                            */
/* ------------------------------------------------------------------ */

export const services = [
  {
    slug: 'ziarra-fes',
    title: 'Ziarra à Fès',
    icon: 'mosque',
    summary: 'Un séjour spirituel et culturel au Maroc, organisé selon vos dates et votre groupe.',
    description:
      'Un séjour spirituel et culturel à Fès, au cœur du Maroc : découverte de la médina, des lieux historiques et des traditions de la cité, avec un accompagnement francophone.',
    features: ['Groupes, familles et séjours sur mesure', 'Programme adapté à vos dates', 'Accompagnement pendant le séjour'],
    delayLabel: 'Durée',
    delayValue: '7 jours',
    price: 850000,
    priceLabel: 'À partir de',
    order: 1,
  },
  {
    slug: 'billets-avion',
    title: "Billets d'avion",
    icon: 'plane',
    summary: 'Des vols au départ de Dakar, en régulier ou en groupe, avec les options les plus adaptées.',
    description:
      "Réservation de billets au départ de Dakar ou vers le Sénégal : nous comparons les compagnies, les escales et les conditions pour trouver l'option la plus adaptée.",
    features: ['Vols réguliers et groupes', 'Dates flexibles et escales maîtrisées', 'Émission et suivi de la réservation'],
    delayLabel: 'Émission',
    delayValue: '24–48 h',
    price: 250000,
    priceLabel: 'À partir de',
    note: 'selon destination',
    order: 2,
  },
  {
    slug: 'visa-qatar',
    title: 'Visa Qatar',
    icon: 'passport',
    summary: 'Nous préparons et suivons votre dossier de visa pour le Qatar, de la vérification des pièces au dépôt.',
    description:
      'Nous vous accompagnons dans la préparation de votre demande de visa pour le Qatar : vérification des pièces, formulaire, réservation et suivi du dossier.',
    features: ['Documents vérifiés avant dépôt', 'Formulaire et démarches accompagnés', "Suivi jusqu'à la décision"],
    delayLabel: 'Délai',
    delayValue: '5–10 jours ouvrés',
    price: 170000,
    priceLabel: 'À partir de',
    order: 3,
  },
  {
    slug: 'visa-dubai',
    title: 'Visa Dubaï',
    icon: 'passport',
    summary: 'Un accompagnement complet pour votre visa pour Dubaï et les Émirats arabes unis.',
    description:
      'Assistance pour votre demande de visa pour Dubaï et les Émirats arabes unis : constitution du dossier, photos, assurance voyage et conseils sur les délais.',
    features: ['Dossier constitué selon votre profil', 'Conseils sur les pièces à fournir', 'Suivi des délais et de la réponse'],
    delayLabel: 'Délai',
    delayValue: '3–7 jours ouvrés',
    price: 160000,
    priceLabel: 'À partir de',
    order: 4,
  },
];

/* ------------------------------------------------------------------ */
/* FAQ, témoignages, équipe                                            */
/* ------------------------------------------------------------------ */

export const faqs = [
  ['oumra', 'Quels documents faut-il pour l\'Oumra ?', 'Un passeport valide au moins six mois après la date de retour, des photos d\'identité récentes, le formulaire de demande de visa et votre carnet de vaccination. Nous vérifions chaque pièce avec vous avant le dépôt du dossier.'],
  ['oumra', 'La vaccination est-elle obligatoire ?', 'Le vaccin contre la méningite ACWY est exigé par les autorités saoudiennes. D\'autres vaccins peuvent être recommandés selon votre profil de santé. Nous vous orientons vers un centre agréé et vous accompagnons dans la constitution du carnet.'],
  ['oumra', 'Le visa est-il inclus dans vos formules ?', 'Oui, les frais de visa Oumra sont inclus dans nos formules, sauf mention contraire. Nous nous occupons de la demande et du suivi auprès des autorités compétentes.'],
  ['oumra', 'Puis-je partir avec des enfants ou des personnes âgées ?', 'Oui. Nous adaptons l\'hébergement, les transferts et le rythme du programme, avec un accompagnement renforcé pour les familles et les aînés. Parlez-nous de votre situation dès le premier échange afin que nous puissions tout prévoir.'],
  ['oumra', 'Peut-on payer en plusieurs fois ?', 'Oui, un acompte est demandé à l\'inscription, puis un échéancier est établi jusqu\'au départ. Les modalités précises figurent dans votre contrat de voyage.'],
  ['oumra', 'Que se passe-t-il en cas d\'imprévu sur place ?', 'Une assistance téléphonique est disponible 24h/24 pendant le séjour. Notre équipe à Dakar reste également votre point de contact avant et après le voyage.'],
  ['services', 'Quels documents faut-il pour un visa Qatar ?', 'En général : un passeport valide au moins six mois après l\'entrée, une photo d\'identité récente, une réservation de vol et d\'hébergement, une assurance voyage et, selon votre profil, des justificatifs financiers. Les exigences peuvent évoluer : nous vérifions la liste à jour avec vous avant le dépôt.'],
  ['services', 'Quels documents faut-il pour un visa Dubaï ?', 'Le dossier comprend généralement le passeport, une photo aux normes, le billet d\'avion, une preuve d\'hébergement et une assurance voyage. Les Émirats peuvent demander des pièces complémentaires selon la nationalité et le type de visa. Nous vous remettons une liste personnalisée.'],
  ['services', 'Quels sont les délais d\'obtention ?', 'Ils varient selon la destination, la période et le profil du demandeur : de quelques jours à plusieurs semaines. Nous vous conseillons de déposer votre dossier le plus tôt possible et vous indiquons un délai réaliste avant toute réservation non remboursable.'],
  ['services', 'Puis-je réserver mon billet avant d\'obtenir le visa ?', 'Oui, mais nous privilégions les options flexibles ou remboursables lorsque le visa n\'est pas encore accordé. Nous vous expliquons clairement les conditions du tarif choisi avant l\'émission du billet.'],
  ['services', 'La Ziarra à Fès, comment ça se passe ?', 'Nous organisons un séjour spirituel et culturel de 7 jours à Fès, pour des groupes, des familles ou sur mesure. Le programme et l\'hébergement sont affinés ensemble selon vos attentes. Contactez-nous pour recevoir une proposition détaillée.'],
  ['services', 'Le visa est-il garanti ?', 'Non. La décision appartient exclusivement aux autorités du pays de destination. Notre rôle est de vous aider à présenter un dossier complet et conforme, puis d\'en suivre l\'instruction. Aucune agence ne peut garantir la délivrance d\'un visa.'],
  ['contact', 'Comment se déroule une demande de devis ?', 'Vous nous indiquez votre projet via le formulaire, WhatsApp ou par téléphone. Un conseiller vous recontacte pour préciser vos besoins, puis vous transmet une proposition détaillée : dates, hôtels, prestations incluses et tarif. Vous décidez ensuite en toute liberté.'],
  ['contact', 'Puis-je passer directement à l\'agence ?', 'Oui, nous vous accueillons avec plaisir. Nous vous conseillons de prendre rendez-vous au préalable par téléphone ou WhatsApp, afin qu\'un conseiller soit disponible pour vous consacrer le temps nécessaire.'],
  ['contact', 'Sous quel délai vais-je recevoir une réponse ?', 'Nous répondons généralement sous 24h ouvrées. En période de forte demande (Ramadan, approche du Hajj), un délai légèrement plus long est possible : WhatsApp reste le canal le plus rapide.'],
  ['contact', 'Mes données sont-elles conservées ?', 'Vos informations servent uniquement à traiter votre demande et à vous recontacter. Elles ne sont ni revendues ni transmises à des tiers à des fins publicitaires. Vous pouvez demander leur suppression à tout moment. Voir notre politique de confidentialité.'],
];

export const testimonials = [
  { name: 'Aminata D.', text: "Un voyage organisé avec beaucoup de soin. Le guide était disponible et bienveillant, et l'hôtel vraiment proche du Haram. Je repars avec l'agence, incha'Allah." },
  { name: 'Cheikh M.', text: "C'était mon premier Hajj. Tout était clair dès le départ, sans frais cachés. L'équipe nous a accompagnés jusqu'au retour à Dakar." },
  { name: 'Fatou S.', text: "Nous sommes partis en famille, avec mes parents âgés. L'accompagnement a fait toute la différence : rien n'était laissé au hasard." },
];

export const team = [
  { name: 'Conseillers voyage', bio: 'Votre interlocuteur unique pour le devis, le dossier, le paiement et toutes vos questions avant le départ.' },
  { name: 'Guides religieux', bio: 'Des guides expérimentés, francophones, qui accompagnent les rites, les invocations et les rappels tout au long du séjour.' },
  { name: 'Coordination sur place', bio: "Notre équipe locale gère les transferts, l'hébergement et les imprévus, pour que vous n'ayez qu'à vous recueillir." },
];

/* ------------------------------------------------------------------ */
/* Pages : sections et textes                                          */
/* ------------------------------------------------------------------ */

const cta = (label, url, style = 'primary') => ({ label, url, style });

export const pages = [
  {
    slug: 'accueil',
    name: 'Accueil',
    seo: settings.seo,
    sections: [
      {
        key: 'hero',
        type: 'hero',
        kicker: 'Oumra & Hajj · Saison 1448',
        title: "Votre voyage vers la Maison d'Allah, en toute sérénité.",
        body: 'De Dakar à La Mecque, AL AMINE BFS VOYAGES vous accompagne à chaque étape de votre pèlerinage : vols, visa, hôtels proches du Haram, guides francophones et une équipe disponible jour et nuit.',
        items: [{ title: 'Accompagnement francophone' }, { title: 'Hôtels à proximité du Haram' }, { title: 'Départs garantis en groupe' }],
        ctas: [cta('Découvrir nos formules Oumra', '/omra'), cta('Parler à un conseiller', '/contact', 'outline')],
        media: [img('assets/img/photos/tawaf.jpg', 'Pèlerins effectuant le tawaf autour de la Kaaba, la nuit à La Mecque')],
      },
      { key: 'chiffres', type: 'stats', title: 'Chiffres clés' },
      {
        key: 'offres',
        type: 'offers',
        kicker: 'Nos formules',
        title: 'Un pèlerinage à la mesure de votre foi.',
        body: "Des séjours pensés pour vous permettre de vous consacrer pleinement à vos rites, sans souci d'organisation. Chaque formule inclut l'essentiel : vols, visa, transferts et hébergement.",
      },
      {
        key: 'pourquoi',
        type: 'cards',
        kicker: 'Pourquoi AL AMINE BFS VOYAGES',
        title: 'La confiance se construit à chaque détail.',
        body: "Un pèlerinage ne s'improvise pas. Nous mettons notre expérience et notre réseau à votre service pour que vous n'ayez qu'une seule préoccupation : votre foi.",
        ctas: [cta('Découvrir notre agence', '/agence', 'ghost')],
        items: [
          { title: 'Un accompagnement de proximité', text: 'Un conseiller dédié répond à vos questions avant, pendant et après le voyage.' },
          { title: 'Des hébergements vérifiés', text: 'Des hôtels sélectionnés pour leur confort et leur distance du Haram.' },
          { title: 'Des guides francophones', text: 'Un accompagnement spirituel et pratique, dans votre langue, tout au long du séjour.' },
          { title: 'Une organisation transparente', text: 'Des prix clairs, des documents suivis et aucune mauvaise surprise.' },
        ],
      },
      {
        key: 'parcours',
        type: 'steps',
        kicker: 'Comment ça se passe',
        title: 'De la première question au retour à Dakar.',
        body: 'Un parcours simple, balisé et humain. Vous savez toujours où vous en êtes.',
        items: [
          { title: 'Échange & conseil', text: 'Nous définissons ensemble la formule adaptée à votre budget et à vos dates.' },
          { title: 'Dossier & visa', text: 'Nous constituons votre dossier et suivons les démarches administratives.' },
          { title: 'Préparation', text: 'Formation aux rites, liste de bagages, vaccinations et conseils pratiques.' },
          { title: 'Départ accompagné', text: 'Vol, transferts et installation : vous êtes pris en charge de bout en bout.' },
          { title: 'Sur place & retour', text: 'Un guide vous accompagne pendant les rites et reste joignable 24h/24.' },
        ],
      },
      {
        key: 'promesse',
        type: 'feature',
        kicker: 'Notre promesse',
        title: 'Vous n\'êtes jamais seul.',
        subtitle: '« Là-bas, on ne compte plus les pas. On compte les bénédictions. »',
        body: 'De la préparation spirituelle à votre retour, une équipe expérimentée veille sur les détails pour que vous puissiez vivre pleinement votre pèlerinage. Nous accompagnons aussi bien les personnes qui partent pour la première fois que les familles et les personnes âgées.',
        items: [
          { title: 'Un guide religieux pour accomplir les rites sereinement' },
          { title: 'Des groupes à taille humaine, 25 personnes maximum' },
          { title: 'Une assistance téléphonique 24h/24 sur place' },
          { title: 'Un suivi personnalisé des familles et des aînés' },
        ],
        ctas: [cta("Découvrir l'agence", '/agence', 'dark')],
        media: [img('assets/img/photos/pilgrim.jpg', 'Un pèlerin en invocation face à la Kaaba au Masjid al-Haram')],
      },
      {
        key: 'galerie',
        type: 'gallery',
        kicker: 'En images',
        title: 'Des lieux qui marquent une vie.',
        body: 'La Mecque et Médine, entre recueillement et lumière. Cliquez sur une photo pour l\'agrandir.',
        media: [
          img('assets/img/photos/kaaba-1.jpg', 'Le Masjid al-Haram, La Mecque'),
          img('assets/img/photos/nabawi-dome.jpg', 'Le dôme vert, Médine'),
          img('assets/img/photos/pilgrim.jpg', 'Un pèlerin en invocation'),
          img('assets/img/photos/kaaba-2.jpg', 'La Kaaba, cœur des Lieux saints'),
          img('assets/img/photos/worshipper.jpg', 'Moments de recueillement'),
        ],
      },
      {
        key: 'services',
        type: 'services',
        kicker: 'Nos services',
        title: 'Billets, visas et ziarra.',
        body: "En complément de l'Oumra et du Hajj, nous vous accompagnons pour vos billets d'avion, vos visas Qatar et Dubaï et vos séjours de ziarra à Fès.",
        ctas: [cta('Tous nos services', '/services', 'link')],
      },
      {
        key: 'videos',
        type: 'videos',
        kicker: 'Vidéos',
        title: 'Le voyage, en mouvement.',
        body: 'Ihram, Haram, prière à Médine : quelques instants filmés par nos pèlerins, pour approcher ce que vous vivrez à votre tour.',
        ctas: [cta('Toutes nos vidéos', '/videos', 'link')],
      },
      {
        key: 'temoignages',
        type: 'testimonials',
        kicker: 'Témoignages',
        title: 'Ils sont partis avec AL AMINE BFS VOYAGES.',
        body: 'Des pèlerins de Dakar, Thiès ou Rufisque nous confient leurs plus beaux voyages. Voici ce qu\'ils en retiennent.',
      },
      {
        key: 'cta',
        type: 'cta',
        kicker: 'Votre projet',
        title: 'Votre pèlerinage commence par une conversation.',
        body: 'Parlons de vos dates, de votre budget et de la formule qui vous convient. Nos conseillers vous répondent avec attention, sans engagement.',
        ctas: [cta('Demander un devis gratuit', '/contact#devis'), cta('Discuter sur WhatsApp', 'whatsapp', 'outline')],
      },
    ],
  },
  {
    slug: 'omra',
    name: 'Oumra',
    seo: { title: 'Oumra — La Mecque & Médine depuis Dakar | AL AMINE BFS VOYAGES', description: "Oumra Chaabane & Ramadan : deux départs encadrés depuis Dakar, en demi-pension. Chaque package inclut les vols, le visa, les transferts et l'accompagnement." },
    sections: [
      {
        key: 'accompagnement',
        type: 'feature',
        items: [
          { title: 'Un conseiller dédié du premier échange jusqu\'au retour' },
          { title: 'Une préparation aux rites avant le départ' },
          { title: 'Une assistance joignable 24h/24 sur place' },
        ],
        subtitle: 'لَبَّيْكَ اللَّهُمَّ لَبَّيْكَ',
        body: '« Me voici, ô Allah, me voici. »',
        note: 'La Talbiyah · Invocation du pèlerin',
      },
      {
        key: 'formules',
        type: 'offers',
        kicker: 'Nos départs 2027',
        title: 'Oumra Chaabane & Ramadan.',
        body: "Deux départs encadrés depuis Dakar, en demi-pension. Chaque package inclut les vols, le visa, les transferts et l'accompagnement.",
        note: pricingNote,
      },
      {
        key: 'ramadan',
        type: 'feature',
        kicker: 'Oumra Ramadan 1448',
        title: 'Vivez le mois béni à La Mecque.',
        body: 'Priez, accomplissez le tawaf et recueillez-vous au cœur du mois béni. Un départ encadré, en petit groupe, pour vivre pleinement la baraka de Ramadan. Packages Confort et VIP, en demi-pension.',
        items: [{ title: 'Du 11 au 21 février 2027' }, { title: '11 jours · La Mecque & Médine' }, { title: 'Groupe limité · accompagnement renforcé' }],
        ctas: [cta('Réserver ma place', '/offres/oumra-ramadan-1448')],
        media: [img('assets/img/photos/tawaf.jpg', 'Pèlerins autour de la Kaaba pendant une nuit du Ramadan')],
      },
      {
        key: 'inclus',
        type: 'included',
        kicker: 'En toute transparence',
        title: 'Ce que comprend votre séjour.',
        body: 'Chaque formule fait l\'objet d\'un contrat détaillé. Voici les prestations généralement incluses et celles qui restent à votre charge.',
        items: [
          { title: 'Inclus dans nos formules', text: included.join('\n') },
          { title: 'Non inclus', text: excluded.join('\n') },
        ],
      },
      {
        key: 'programme',
        type: 'steps',
        kicker: 'Programme indicatif',
        title: 'Votre séjour entre La Mecque et Médine.',
        body: 'Un rythme équilibré, qui laisse du temps pour l\'adoration tout en découvrant les lieux marquants de la vie du Prophète ﷺ.',
        items: program.map(([title, text]) => ({ title, text })),
        note: programNote,
      },
      { key: 'faq', type: 'faq', kicker: 'Questions fréquentes', title: 'Tout ce qu\'il faut savoir avant de partir.' },
      {
        key: 'cta',
        type: 'cta',
        kicker: 'Votre projet',
        title: 'Prêt à accomplir votre Oumra ?',
        body: 'Dites-nous vos dates et le nombre de personnes : nous vous préparons une proposition claire et personnalisée, sans engagement.',
        ctas: [cta('Demander un devis', '/contact#devis'), cta('WhatsApp', 'whatsapp', 'outline')],
      },
    ],
  },
  {
    slug: 'hajj',
    name: 'Hajj',
    seo: { title: 'Hajj 1448 depuis Dakar | AL AMINE BFS VOYAGES', description: "Le pèlerinage d'une vie, encadré de bout en bout : préparation aux rites, tentes à Mina, transferts et guide religieux." },
    sections: [
      {
        key: 'hero',
        type: 'hero',
        kicker: "L'appel d'une vie",
        title: 'Hajj',
        body: "Le pèlerinage d'une vie, encadré de bout en bout : préparation aux rites, tentes à Mina, transferts et guide religieux.",
        media: [img('assets/img/photos/nabawi-1.jpg', 'Vue aérienne de la mosquée du Prophète à Médine et de son dôme vert')],
      },
      { key: 'formules', type: 'offers', kicker: 'Saison 1448 H', title: 'Nos formules Hajj.' },
      { key: 'faq', type: 'faq', kicker: 'Questions fréquentes', title: 'Tout ce qu\'il faut savoir avant de partir.' },
      {
        key: 'cta',
        type: 'cta',
        kicker: 'Votre projet',
        title: 'Votre pèlerinage commence par une conversation.',
        body: 'Parlons de vos dates, de votre budget et de la formule qui vous convient. Nos conseillers vous répondent avec attention, sans engagement.',
        ctas: [cta('Demander un devis gratuit', '/contact#devis'), cta('Discuter sur WhatsApp', 'whatsapp', 'outline')],
      },
    ],
  },
  {
    slug: 'services',
    name: 'Services',
    seo: { title: "Billets, visas et ziarra | AL AMINE BFS VOYAGES", description: "Ziarra à Fès, réservation de billets d'avion et accompagnement pour vos visas Qatar et Dubaï, depuis Dakar." },
    sections: [
      {
        key: 'hero',
        type: 'hero',
        title: 'Billets, visas et ziarra : nos services.',
        body: "Ziarra à Fès, réservation de billets d'avion et accompagnement pour vos visas Qatar et Dubaï. Des prestations préparées depuis Dakar, avec la même exigence que pour votre pèlerinage.",
        media: [img('assets/img/photos/pilgrim.jpg', 'Un pèlerin en prière face à la Kaaba à La Mecque')],
      },
      {
        key: 'liste',
        type: 'services',
        kicker: 'Nos services',
        title: 'Quatre prestations, un même accompagnement.',
        body: 'En complément de l\'Oumra et du Hajj, nous vous aidons à préparer vos autres voyages et démarches, avec des conseils clairs et un suivi personnalisé.',
        note: 'Tarifs indicatifs par personne, hors périodes de forte demande et sous réserve de disponibilité. Pour les billets, le montant dépend de la destination, de la compagnie et de la date de réservation. Pour les visas, il comprend nos frais de dossier et les frais officiels en vigueur ; il peut varier selon la nationalité, le motif et la durée du séjour. Un devis détaillé vous est remis avant tout engagement.',
        items: [
          {
            title: 'Les visas dépendent des autorités compétentes.',
            text: "L'instruction et la délivrance des visas relèvent exclusivement des autorités du Qatar et des Émirats arabes unis. Les pièces demandées, les frais et les délais varient selon la nationalité et le motif du séjour. Notre accompagnement facilite votre démarche mais ne garantit pas l'obtention du visa.",
          },
        ],
      },
      {
        key: 'process',
        type: 'steps',
        kicker: 'Comment ça marche',
        title: 'Simple, clair, suivi.',
        body: 'De la première question à la remise de votre billet ou de votre visa, vous savez toujours où en est votre dossier.',
        items: [
          { title: 'Vous nous contactez', text: 'Par téléphone, WhatsApp ou via le formulaire : précisez votre destination, vos dates et le nombre de voyageurs.' },
          { title: 'Nous vérifions', text: 'Nous confirmons les pièces nécessaires, les délais et le budget, sans engagement de votre part.' },
          { title: 'Nous préparons', text: 'Billet, formulaire de visa ou programme de ziarra : nous prenons en charge les démarches avec vous.' },
          { title: 'Nous suivons', text: 'Vous êtes informé à chaque étape, jusqu\'à la réponse des autorités ou jusqu\'à votre départ.' },
        ],
      },
      { key: 'faq', type: 'faq', kicker: 'Questions fréquentes', title: 'Vos démarches, en pratique.' },
      {
        key: 'cta',
        type: 'cta',
        kicker: 'Votre projet',
        title: 'Un billet, un visa ou une ziarra à préparer ?',
        body: 'Décrivez-nous votre projet : nous vous répondons avec les pièces à fournir, les délais et un budget clair, sans engagement.',
        ctas: [cta('Demander un devis gratuit', '/contact#devis'), cta('Discuter sur WhatsApp', 'whatsapp', 'outline')],
      },
    ],
  },
  {
    slug: 'agence',
    name: "L'agence",
    seo: { title: "L'agence | AL AMINE BFS VOYAGES", description: "Depuis Dakar, nous mettons notre expérience et notre exigence au service de ceux qui répondent à l'appel de La Mecque." },
    sections: [
      {
        key: 'hero',
        type: 'hero',
        title: "Une agence née d'un engagement.",
        body: "Depuis Dakar, nous mettons notre expérience et notre exigence au service de ceux qui répondent à l'appel de La Mecque.",
        media: [img('assets/img/photos/nabawi-dome.jpg', 'La mosquée du Prophète et son dôme vert à Médine')],
      },
      {
        key: 'histoire',
        type: 'content',
        kicker: 'Notre histoire',
        title: 'Depuis Dakar, au service des pèlerins.',
        body: [
          "AL AMINE BFS VOYAGES est né d'une conviction simple : le voyage vers les Lieux saints ne doit laisser aucune place à l'incertitude. Une agence sénégalaise, ancrée à Dakar, qui connaît les attentes des familles d'ici et les exigences d'un pèlerinage réussi.",
          "Depuis plus de dix ans, nous accompagnons des pèlerins de Dakar et de tout le pays, de l'inscription jusqu'au retour. Notre équipe — conseillers, guides religieux et coordinateurs sur place — travaille ensemble pour que chaque détail soit réglé, afin que vous puissiez vous consacrer entièrement à l'essentiel.",
          "Nous croyons qu'une agence ne se juge pas à ses promesses, mais à la sérénité qu'elle offre à ses pèlerins. C'est cette confiance, renouvelée chaque saison, qui fait notre plus grande fierté.",
        ].join('\n\n'),
        media: [img('assets/img/photos/nabawi-1.jpg', 'Les minarets de la mosquée du Prophète à Médine')],
      },
      {
        key: 'valeurs',
        type: 'cards',
        kicker: 'Nos valeurs',
        title: 'Ce qui guide chacune de nos décisions.',
        body: 'Quatre principes simples, hérités de nos convictions et appliqués à chaque voyage, du premier appel jusqu\'au retour à Dakar.',
        items: [
          { title: 'Al-Amanah · La confiance', text: 'Chaque engagement pris est tenu. Vous confiez à notre agence les économies d\'une vie : nous la traitons avec la plus grande rigueur.' },
          { title: "Al-Ihsan · L'excellence", text: "Faire les choses avec soin, au-delà de l'attendu : des hôtels vérifiés, une logistique éprouvée et une attention portée à chaque pèlerin." },
          { title: 'Al-Qurb · La proximité', text: "Une agence à Dakar, un conseiller que vous pouvez joindre, des échanges en français ou en wolof : vous n'êtes jamais seul face à l'organisation." },
          { title: 'Ash-Shafafiya · La transparence', text: 'Des tarifs détaillés, un contrat clair et aucune surprise : vous savez exactement ce qui est inclus avant de vous engager.' },
        ],
      },
      {
        key: 'engagements',
        type: 'list',
        kicker: 'Nos engagements',
        title: 'Ce que vous pouvez attendre de nous.',
        body: 'Un voyage spirituel réussi repose sur des promesses concrètes. Voici celles que nous nous engageons à tenir pour chaque pèlerin.',
        items: [
          { title: 'Un devis détaillé et un contrat de voyage avant toute signature' },
          { title: 'Des hôtels vérifiés et des distances annoncées avec honnêteté' },
          { title: 'Un guide francophone présent à chaque étape du séjour' },
          { title: 'Une assistance joignable 24h/24 pendant le voyage' },
          { title: 'Une préparation spirituelle avant le départ' },
          { title: 'Un suivi après le retour, pour recueillir vos impressions' },
        ],
        ctas: [cta('Échanger avec un conseiller', '/contact', 'dark')],
        media: [img('assets/img/photos/kaaba-1.jpg', 'La Kaaba entourée de pèlerins dans la cour du Masjid al-Haram')],
      },
      {
        key: 'equipe',
        type: 'team',
        kicker: 'Notre équipe',
        title: 'Des visages derrière chaque départ.',
        body: 'Une équipe soudée, joignable et présente à vos côtés, de la première question jusqu\'au retour à Dakar.',
      },
      {
        key: 'galerie',
        type: 'gallery',
        kicker: 'En images',
        title: 'Les Lieux saints, entre lumière et recueillement.',
        body: 'Quelques images de La Mecque et de Médine. Cliquez sur une photo pour l\'agrandir.',
        media: [
          img('assets/img/photos/kaaba-1.jpg', 'Le Masjid al-Haram, La Mecque'),
          img('assets/img/photos/nabawi-dome.jpg', 'Le dôme vert, Médine'),
          img('assets/img/photos/worshipper.jpg', 'Moments de recueillement'),
          img('assets/img/photos/tawaf.jpg', 'Le tawaf autour de la Kaaba'),
          img('assets/img/photos/nabawi-1.jpg', 'La mosquée du Prophète'),
        ],
      },
      {
        key: 'cta',
        type: 'cta',
        kicker: 'Faisons connaissance',
        title: 'Une question, un projet de voyage ?',
        body: 'Passez nous voir à Dakar ou contactez-nous : nous serons heureux de vous accompagner dans votre projet spirituel.',
        ctas: [cta('Nous contacter', '/contact'), cta('WhatsApp', 'whatsapp', 'outline')],
      },
    ],
  },
  {
    slug: 'contact',
    name: 'Contact',
    seo: { title: 'Contact & devis | AL AMINE BFS VOYAGES', description: 'Une question sur les formules, les formalités ou les dates de départ ? Un conseiller vous répond rapidement, sans engagement.' },
    sections: [
      {
        key: 'hero',
        type: 'hero',
        title: 'Parlons de votre voyage.',
        body: 'Une question sur les formules, les formalités ou les dates de départ ? Écrivez-nous : un conseiller vous répond rapidement, sans engagement.',
      },
      {
        key: 'devis',
        type: 'form',
        title: 'Demander un devis',
        body: 'Remplissez ce formulaire : votre demande sera préparée et transmise via WhatsApp, avec la possibilité de l\'envoyer par e-mail.',
        note: 'Réponse sous 24h ouvrées · Sans engagement',
      },
      {
        key: 'application',
        type: 'content',
        title: 'Application & partage',
        body: 'Installez notre application sur votre téléphone, votre tablette ou votre ordinateur, et partagez le lien du site en quelques clics.',
      },
      {
        key: 'carte',
        type: 'map',
        kicker: 'Nous trouver',
        title: "Bienvenue à l'agence, à Dakar.",
        body: 'Nos bureaux sont situés au Rond Point Pompiers-Central Park, à Dakar. Nous vous recevons sur rendez-vous pour parler de votre projet autour d\'un thé.',
        note: 'Emplacement indicatif.',
      },
      { key: 'faq', type: 'faq', kicker: 'Questions fréquentes', title: 'Avant de nous écrire.' },
    ],
  },
  {
    slug: 'photos',
    name: 'Photos',
    seo: { title: 'Photos du voyage | AL AMINE BFS VOYAGES', description: 'La Mecque, Médine et les étapes du pèlerinage, en images.' },
    sections: [
      { key: 'hero', type: 'hero', title: 'Le voyage, en images.' },
      {
        key: 'galerie',
        type: 'gallery',
        kicker: 'Galerie photos',
        title: 'Des visages, des lieux, des souvenirs pour la vie.',
        body: 'Des photos rapportées des voyages AL AMINE BFS VOYAGES : La Mecque, Médine et les étapes du pèlerinage. Cliquez sur une photo pour l\'agrandir.',
        ctas: [cta('Voir les vidéos du voyage', '/videos', 'outline')],
      },
    ],
  },
  {
    slug: 'videos',
    name: 'Vidéos',
    seo: { title: 'Vidéos du voyage | AL AMINE BFS VOYAGES', description: 'Des vidéos courtes, prises sur place par les pèlerins accompagnés par l\'agence.' },
    sections: [
      { key: 'hero', type: 'hero', title: 'Le voyage, en vidéo.' },
      {
        key: 'galerie',
        type: 'videos',
        kicker: 'Galerie vidéos',
        title: 'Des instants vrais, rapportés des Lieux saints.',
        body: "Des vidéos courtes, sans mise en scène, prises sur place par les pèlerins accompagnés par l'agence. Cliquez sur une image pour lancer la lecture.",
        note: "Vidéos partagées par des pèlerins accompagnés par l'agence. Vous apparaissez dans l'une d'elles et souhaitez son retrait ? Écrivez-nous.",
      },
    ],
  },
  {
    slug: 'evenements',
    name: 'Événements',
    seo: { title: 'Événements et pèlerinages | AL AMINE BFS VOYAGES', description: "Les pèlerinages, départs et événements de l'agence, en photos et en vidéos." },
    sections: [{ key: 'hero', type: 'hero', title: 'Nos événements et pèlerinages.' }],
  },
  {
    slug: 'mentions-legales',
    name: 'Mentions légales',
    seo: { title: 'Mentions légales & confidentialité | AL AMINE BFS VOYAGES', description: "Informations relatives à l'éditeur du site, au traitement de vos données personnelles et aux crédits photographiques." },
    sections: [
      { key: 'hero', type: 'hero', title: 'Mentions légales & confidentialité.', body: "Informations relatives à l'éditeur du site, au traitement de vos données personnelles et aux crédits photographiques." },
      { key: 'editeur', type: 'content', title: 'Éditeur du site', body: "Le site alaminebfsservices.com est édité par AL AMINE BFS VOYAGES, agence de voyage spécialisée dans l'organisation de l'Oumra et du Hajj.\n\nDénomination : AL AMINE BFS VOYAGES\nForme juridique : Entreprise individuelle\nSiège social : Rond Point Pompiers-Central Park, Dakar, Sénégal\nTéléphone : +221 77 463 72 12\nE-mail : serignegora.nian2016@gmail.com\nNINEA : 010363159\nRCCM : SN.DKR.2023.A.21318\nDirecteur de la publication : Seck Mamadou" },
      { key: 'hebergement', type: 'content', title: 'Hébergement', body: 'Le site est hébergé par LWS (Ligne Web Services), 10 rue de Penthièvre, 75008 Paris, France. Téléphone : +33 1 77 62 30 03. Site web : www.lws.fr.' },
      { key: 'propriete', type: 'content', title: 'Propriété intellectuelle', body: "L'ensemble des contenus de ce site — textes, marques, logos, éléments graphiques et mise en page — est protégé par le droit de la propriété intellectuelle. Toute reproduction ou représentation, totale ou partielle, sans autorisation écrite préalable de AL AMINE BFS VOYAGES est interdite.\n\nLes photographies utilisées proviennent de Wikimedia Commons et sont soumises aux licences indiquées dans la section « Crédits photographiques » ci-dessous." },
      {
        key: 'donnees',
        type: 'content',
        title: 'Données personnelles',
        body: 'AL AMINE BFS VOYAGES accorde une grande importance à la protection de vos données personnelles. Cette section décrit les informations collectées via ce site et l\'usage qui en est fait.',
        items: [
          { title: 'Données collectées', text: 'Le formulaire de demande de devis collecte les informations que vous choisissez de nous transmettre : nom, numéro de téléphone, adresse e-mail, type de voyage souhaité, nombre de participants, date de départ envisagée et message.' },
          { title: 'Finalité du traitement', text: 'Ces données sont utilisées uniquement pour répondre à votre demande, vous transmettre une proposition de voyage et assurer le suivi de votre dossier. Elles ne sont ni vendues ni cédées à des tiers à des fins commerciales.' },
          { title: 'Base légale et conservation', text: 'Le traitement repose sur votre consentement, exprimé lors de l\'envoi du formulaire. Les données sont conservées pendant la durée nécessaire au traitement de votre demande, puis archivées ou supprimées selon les obligations légales applicables.' },
          { title: 'Vos droits', text: 'Vous disposez d\'un droit d\'accès, de rectification, d\'opposition et de suppression de vos données. Pour exercer ces droits, écrivez à serignegora.nian2016@gmail.com en précisant votre demande. Vous pouvez également saisir la Commission de protection des données personnelles (CDP) compétente au Sénégal.' },
          { title: 'Services tiers', text: 'Le formulaire prépare un message destiné à WhatsApp. L\'envoi effectif via WhatsApp implique l\'application de la politique de confidentialité de WhatsApp, éditée par Meta. La carte de localisation est fournie par OpenStreetMap et peut entraîner le dépôt de cookies techniques par ce service.' },
        ],
      },
      { key: 'cookies', type: 'content', title: 'Cookies', body: 'Ce site n\'utilise pas de cookies publicitaires ni d\'outils de suivi comportemental. Certains services externes intégrés (OpenStreetMap, polices Google Fonts) peuvent toutefois déposer des cookies techniques ou mesurer la disponibilité de leurs ressources, selon leurs propres politiques.' },
      {
        key: 'credits',
        type: 'list',
        title: 'Crédits photographiques',
        body: 'Les photographies des Lieux saints utilisées sur ce site proviennent de Wikimedia Commons. Elles ont été redimensionnées et compressées pour les besoins du site, sans modification de leur contenu. Les licences applicables sont les suivantes :',
        items: [
          { title: 'Tawaf autour de la Kaaba — photographie de Basheer Olakara, licence CC BY 2.0.' },
          { title: 'Masjid al-Haram — photographie de GusJuned, licence CC BY-SA 3.0.' },
          { title: "La Kaaba vue de haut — photographie d'Adli Wahid, modifications de Basile Morin, licence CC BY-SA 4.0." },
          { title: 'Mosquée du Prophète, vue aérienne — photographie de Konevi, licence CC0 1.0.' },
          { title: 'Le dôme vert de Médine — photographie de TheHadiRahim, licence CC0 1.0.' },
          { title: 'Minarets de la mosquée du Prophète — photographie de Meshari Alawfi, licence CC BY 4.0.' },
          { title: "Pèlerin en invocation — photographie d'Ali Mansuri, licence CC BY-SA 2.5." },
          { title: "Recueillement à Médine — photographie d'Ali, licence CC BY-SA 2.5." },
        ],
        note: 'Les licences Creative Commons imposent le respect des conditions d\'attribution. En cas de remplacement des photographies, pensez à mettre à jour cette liste.',
      },
      { key: 'reclamations', type: 'content', title: 'Réclamations et médiation', body: 'Pour toute réclamation relative à un voyage, contactez notre agence par écrit à l\'adresse indiquée ci-dessus ou par e-mail à serignegora.nian2016@gmail.com. Nous nous engageons à vous répondre dans les meilleurs délais.' },
      { key: 'droit', type: 'content', title: 'Droit applicable', body: 'Le présent site est soumis au droit sénégalais. Tout litige relatif à son utilisation relève des juridictions compétentes de Dakar, sous réserve des règles impératives applicables aux consommateurs.' },
    ],
  },
];
