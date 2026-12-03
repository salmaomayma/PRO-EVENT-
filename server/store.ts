import fs from 'node:fs';
import path from 'node:path';
import type {
  Booking,
  ContactMessage,
  EventItem,
  NewsletterSubscriber,
  PublicUser,
  QuoteRequest,
  SiteSettings,
  Testimonial,
  UserRole,
} from '../src/shared/types.ts';

export interface StoredUser extends PublicUser {
  passwordHash: string;
  passwordSalt: string;
}

export interface PasswordResetEntry {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: number;
}

export interface DatabaseSchema {
  users: StoredUser[];
  events: EventItem[];
  bookings: Booking[];
  quotes: QuoteRequest[];
  testimonials: Testimonial[];
  newsletter: NewsletterSubscriber[];
  contactMessages: ContactMessage[];
  passwordResets: PasswordResetEntry[];
  siteSettings: SiteSettings;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_PATH = path.join(DATA_DIR, 'eventpro-db.json');

const SEED_EVENTS: EventItem[] = [
  {
    id: 'evt-gala-casablanca',
    slug: 'gala-prestige-casablanca-2026',
    title: 'Gala Prestige & Réseautage Exécutif Casablanca',
    titleAr: 'حفل العشاء الفاخر والتواصل التنفيذي الدار البيضاء',
    titleEn: 'Casablanca Prestige Gala & Executive Networking',
    category: 'Événements professionnels',
    city: 'Casablanca',
    venue: 'Palais des Congrès d’Anfa',
    address: 'Boulevard de la Corniche, Anfa, Casablanca',
    mapQuery: 'Anfa, Casablanca, Maroc',
    date: '2026-12-18',
    time: '19:30',
    endTime: '23:45',
    priceMad: 1450,
    totalSeats: 220,
    availableSeats: 68,
    popularity: 98,
    published: true,
    organizer: 'EVENT PRO Prestige',
    organizerDesc: 'Direction artistique et production événementielle haut de gamme à Casablanca.',
    shortDesc: 'Une soirée de gala d’exception réunissant dirigeants, créateurs et décideurs autour d’un dîner gastronomique.',
    shortDescAr: 'أمسية فاخرة تجمع كبار المسؤولين والمبدعين حول مأدبة عشاء راقية بالدار البيضاء.',
    shortDescEn: 'An exceptional black-tie gala gathering executives and leaders for fine dining and live acoustic music.',
    fullDesc:
      'Conçu par les équipes d’EVENT PRO, le Gala Prestige d’Anfa associe gastronomie marocaine contemporaine, scénographie lumineuse sur mesure et réseautage de haut niveau face à l’océan Atlantique.',
    fullDescAr:
      'بتنظيم كامل من فريق EVENT PRO، يجمع هذا الحفل بين فنون الضيافة المغربية المعاصرة والإضاءة المعمارية الراقية بإطلالة على المحيط الأطلسي.',
    fullDescEn:
      'Curated by EVENT PRO, the Anfa Prestige Gala blends contemporary Moroccan gastronomy, architectural lighting, and executive networking overlooking the Atlantic coast.',
    schedule: [
      { time: '19:30', title: 'Accueil tapis d’honneur & cocktail d’ouverture', titleAr: 'الاستقبال وكوكتيل الترحيب', titleEn: 'Red carpet welcome & cocktail reception' },
      { time: '20:45', title: 'Mot d’ouverture et remise des distinctions', titleAr: 'الكلمة الافتتاحية وتكريم الشخصيات', titleEn: 'Opening keynote & leadership awards' },
      { time: '21:30', title: 'Dîner gastronomique en 4 temps & orchestre live', titleAr: 'عشاء فاخر على أنغام الأوركسترا الحية', titleEn: 'Four-course gala dinner & live orchestra' },
      { time: '23:00', title: 'Salon lounge & rencontres privées', titleAr: 'جلسة تواصل حصرية', titleEn: 'Executive lounge & private networking' },
    ],
    ticketTypes: [
      { id: 'std', name: 'Accès Dîner Gala', nameAr: 'دعوة العشاء الرسمي', nameEn: 'Gala Dinner Pass', priceMad: 1450, perks: 'Cocktail d’accueil, dîner 4 temps, concert live' },
      { id: 'vip', name: 'Table VIP Carré Or', nameAr: 'طاولة كبار الشخصيات الذهبية', nameEn: 'VIP Gold Table Seat', priceMad: 2600, perks: 'Placement premier rang, accès salon privé & voiturier' },
    ],
    conditions: 'Tenue de soirée exigée. Annulation possible sans frais jusqu’à 72h avant l’événement.',
    conditionsAr: 'يرجى ارتداء الزي الرسمي. يمكن الإلغاء مجاناً قبل 72 ساعة من موعد الحفل.',
    conditionsEn: 'Black-tie or formal attire required. Free cancellation up to 72 hours prior to the event.',
    allowOnSitePayment: true,
    images: [
      '/src/assets/images/hero_casablanca_gala_1796311611519.jpg',
      '/src/assets/images/service_catering_decor_1796311613305.jpg',
    ],
    createdAt: '2026-11-01T10:00:00.000Z',
  },
  {
    id: 'evt-mariage-villa-anfa',
    slug: 'salon-mariage-haute-couture-anfa',
    title: 'Showcase Mariage Haute Couture — Villa Anfa',
    titleAr: 'عرض حفلات الزفاف الراقية — فيلا أنفا',
    titleEn: 'Haute Couture Wedding Showcase — Villa Anfa',
    category: 'Mariages',
    city: 'Casablanca',
    venue: 'Les Jardins d’Anfa',
    address: 'Quartier Anfa Supérieur, Casablanca',
    mapQuery: 'Anfa Superieur, Casablanca, Maroc',
    date: '2026-12-26',
    time: '16:00',
    endTime: '21:00',
    priceMad: 650,
    totalSeats: 140,
    availableSeats: 42,
    popularity: 94,
    published: true,
    organizer: 'EVENT PRO Mariages',
    organizerDesc: 'Atelier dédié à la mise en scène de mariages marocains et internationaux sur mesure.',
    shortDesc: 'Découvrez nos décors floraux, arts de la table et dégustations traiteur pour préparer votre mariage.',
    shortDescAr: 'اكتشفوا تصاميم الزهور وفنون المائدة وتذوق أرقى أطباق الضيافة لحفل زفافكم.',
    shortDescEn: 'Experience bespoke floral installations, luxury table styling, and signature wedding catering tastings.',
    fullDesc:
      'Une immersion privée dans une villa casablancaise mise en scène par nos décorateurs, fleuristes et chefs pâtissiers. Rencontrez nos maîtres d’hôtel et explorez nos formules clé en main.',
    fullDescAr:
      'تجربة حصرية في فيلا فاخرة بالدار البيضاء بتوقيع مصممينا وطهاتنا للتعرف على باقات تنظيم الأعراس المتكاملة.',
    fullDescEn:
      'A private immersion inside a Casablanca villa curated by our floral designers, stylists, and culinary directors.',
    schedule: [
      { time: '16:00', title: 'Visite des scénographies florales & art de la table', titleAr: 'جولة في تصاميم القاعة والورود', titleEn: 'Floral & table styling walkthrough' },
      { time: '17:30', title: 'Dégustation menu de réception & pâtisserie fine', titleAr: 'تذوق قائمة الضيافة والحلويات', titleEn: 'Culinary & patisserie tasting' },
      { time: '19:00', title: 'Consultations individuelles avec nos wedding planners', titleAr: 'استشارات خاصة مع منظمي الأعراس', titleEn: 'Private wedding planner consultations' },
    ],
    ticketTypes: [
      { id: 'couple', name: 'Pass Duo Futurs Mariés', nameAr: 'تذكرة ثنائية للعروسين', nameEn: 'Couple Showcase Pass', priceMad: 650, perks: 'Accès pour 2 personnes, dégustation complète et dossier sur mesure' },
      { id: 'famille', name: 'Pass Famille & Invités (4 pers.)', nameAr: 'باقة العائلة (4 أشخاص)', nameEn: 'Family Lounge Pass (4 guests)', priceMad: 1150, perks: 'Table réservée pour 4 personnes avec consultation privée' },
    ],
    conditions: 'Réservation nominative. Remboursement intégral sous forme d’avoir en cas de contrat mariage.',
    conditionsAr: 'الحجز اسمي، وتُحتسب قيمته ضمن باقة تنظيم حفل الزفاف عند التعاقد.',
    conditionsEn: 'Named pass. Full value credited toward any bespoke wedding production package.',
    allowOnSitePayment: true,
    images: [
      '/src/assets/images/event_wedding_palace_1796311612642.jpg',
      '/src/assets/images/service_catering_decor_1796311613305.jpg',
    ],
    createdAt: '2026-11-02T10:00:00.000Z',
  },
  {
    id: 'evt-sommet-leadership',
    slug: 'sommet-leadership-innovation-maroc-2027',
    title: 'Sommet Leadership & Innovation Économique Maroc',
    titleAr: 'قمة القيادة والابتكار الاقتصادي بالمغرب',
    titleEn: 'Morocco Leadership & Economic Innovation Summit',
    category: 'Conférences',
    city: 'Casablanca',
    venue: 'Auditorium Casablanca Finance City',
    address: 'Casablanca Finance City, Hay Hassani, Casablanca',
    mapQuery: 'Casablanca Finance City, Maroc',
    date: '2027-01-21',
    time: '08:45',
    endTime: '18:00',
    priceMad: 1900,
    totalSeats: 350,
    availableSeats: 112,
    popularity: 91,
    published: true,
    organizer: 'EVENT PRO Corporate',
    organizerDesc: 'Production complète de conférences, forums économiques et congrès internationaux.',
    shortDesc: 'Une journée de conférences plénières, tables rondes et ateliers dédiés à la transformation des entreprises.',
    shortDescAr: 'يوم كامل من الجلسات العامة وورش العمل المتخصصة في قيادة المؤسسات والابتكار.',
    shortDescEn: 'A full day of keynotes, executive panels, and strategic workshops for Moroccan business leaders.',
    fullDesc:
      'Réunissant plus de 20 intervenants marocains et internationaux, ce sommet offre un espace d’échange stratégique équipé de traduction simultanée, studio média et espaces B2B.',
    fullDescAr:
      'تجمع القمة أكثر من 20 متحدثاً مغربياً ودولياً مع ترجمة فورية ومساحات مخصصة لاجتماعات الأعمال.',
    fullDescEn:
      'Bringing together 20+ regional and international speakers with simultaneous interpretation, media stage, and curated B2B lounges.',
    schedule: [
      { time: '08:45', title: 'Accueil des participants & remise des badges', titleAr: 'التسجيل واستلام الشارات', titleEn: 'Delegate check-in & badge pickup' },
      { time: '09:30', title: 'Plénière d’ouverture : Cap 2030 & compétitivité', titleAr: 'الجلسة الافتتاحية: آفاق 2030', titleEn: 'Opening plenary: Horizon 2030 competitiveness' },
      { time: '12:45', title: 'Déjeuner d’affaires & networking dirigé', titleAr: 'غداء عمل وتواصل مهني', titleEn: 'Executive luncheon & curated networking' },
      { time: '14:30', title: 'Ateliers sectoriels & clôture', titleAr: 'ورش عمل قطاعية واختتام', titleEn: 'Industry breakout sessions & closing' },
    ],
    ticketTypes: [
      { id: 'delegate', name: 'Pass Délégué', nameAr: 'بطاقة مشارك', nameEn: 'Delegate Pass', priceMad: 1900, perks: 'Toutes les plénières, pauses café et déjeuner inclus' },
      { id: 'exec', name: 'Pass Exécutif & VIP Lounge', nameAr: 'بطاقة تنفيذية وكبار الشخصيات', nameEn: 'Executive VIP Pass', priceMad: 3200, perks: 'Accès salon intervenants, places réservées et dîner de clôture' },
    ],
    conditions: 'Facture TVA marocaine délivrée sur demande pour les entreprises.',
    conditionsAr: 'تُسلّم فاتورة ضريبية رسمية للشركات عند الطلب.',
    conditionsEn: 'Official corporate tax invoice issued upon request.',
    allowOnSitePayment: false,
    images: [
      '/src/assets/images/event_conference_summit_1796311612714.jpg',
    ],
    createdAt: '2026-11-04T09:00:00.000Z',
  },
  {
    id: 'evt-concert-atlantique',
    slug: 'nocturne-jazz-symphonique-corniche',
    title: 'Nocturne Jazz & Symphonique face à l’Atlantique',
    titleAr: 'أمسية الجاز والموسيقى السيمفونية على الكورنيش',
    titleEn: 'Atlantic Oceanfront Jazz & Symphonic Evening',
    category: 'Concerts',
    city: 'Casablanca',
    venue: 'Terrasse Panoramique Ain Diab',
    address: 'Corniche d’Ain Diab, Casablanca',
    mapQuery: 'Ain Diab, Casablanca, Maroc',
    date: '2027-02-06',
    time: '20:00',
    endTime: '23:15',
    priceMad: 550,
    totalSeats: 180,
    availableSeats: 29,
    popularity: 96,
    published: true,
    organizer: 'EVENT PRO Live',
    organizerDesc: 'Programmation musicale, acoustique de plein air et expériences scéniques à Casablanca.',
    shortDesc: 'Un concert acoustique en plein air réunissant un sextet jazz et quatuor à cordes au coucher du soleil.',
    shortDescAr: 'حفل موسيقي حي في الهواء الطلق يجمع فرقة جاز وعازفي أوتار مع غروب الشمس.',
    shortDescEn: 'An open-air twilight concert blending acoustic jazz and string quartet overlooking the ocean.',
    fullDesc:
      'Vivez une parenthèse musicale rare sur la corniche casablancaise avec une acoustique haute fidélité, un éclairage architectural chaleureux et un service de salon raffiné.',
    fullDescAr:
      'استمتعوا بأمسية موسيقية استثنائية على كورنيش الدار البيضاء مع هندسة صوتية متقنة وإضاءة دافئة.',
    fullDescEn:
      'Experience an intimate musical evening on the Casablanca coastline featuring audiophile sound design and warm hospitality.',
    schedule: [
      { time: '20:00', title: 'Ouverture des terrasses & accueil musical', titleAr: 'فتح الأبواب وموسيقى ترحيبية', titleEn: 'Doors open & ambient prelude' },
      { time: '20:45', title: 'Première partie : Quatuor Atlantique', titleAr: 'الفقرة الأولى: رباعي الأطلسي', titleEn: 'Part I: Atlantic String Quartet' },
      { time: '21:45', title: 'Concert principal : Ensemble Jazz Casablanca', titleAr: 'الحفل الرئيسي: فرقة الدار البيضاء للجاز', titleEn: 'Main set: Casablanca Jazz Ensemble' },
    ],
    ticketTypes: [
      { id: 'tribune', name: 'Place Assise Terrasse', nameAr: 'مقعد التراس', nameEn: 'Terrace Seated Ticket', priceMad: 550, perks: 'Place assise numérotée et boisson d’accueil' },
      { id: 'salon', name: 'Carré Salon Front de Scène', nameAr: 'مقصورة أمام المسرح', nameEn: 'Front-Row Lounge Table', priceMad: 950, perks: 'Placement privilégié face à la scène & service à table' },
    ],
    conditions: 'Billets non échangeables, transférables jusqu’à 24h avant le concert.',
    conditionsAr: 'التذاكر قابلة للتحويل لشخص آخر قبل 24 ساعة من موعد الحفل.',
    conditionsEn: 'Tickets are transferable up to 24 hours before doors open.',
    allowOnSitePayment: true,
    images: [
      '/src/assets/images/event_concert_oceanfront_1796311612545.jpg',
    ],
    createdAt: '2026-11-06T14:00:00.000Z',
  },
  {
    id: 'evt-soiree-rooftop',
    slug: 'soiree-privee-rooftop-skyline',
    title: 'Soirée Privée Skyline — Édition Hiver Casablanca',
    titleAr: 'سهرة خاصة على السطح — نسخة شتاء الدار البيضاء',
    titleEn: 'Skyline Private Rooftop Soirée — Casablanca Winter Edition',
    category: 'Soirées privées',
    city: 'Casablanca',
    venue: 'Sky Lounge Boulevard d’Anfa',
    address: 'Boulevard d’Anfa, Casablanca',
    mapQuery: 'Boulevard d Anfa, Casablanca, Maroc',
    date: '2027-01-15',
    time: '21:00',
    endTime: '02:00',
    priceMad: 780,
    totalSeats: 120,
    availableSeats: 18,
    popularity: 89,
    published: true,
    organizer: 'EVENT PRO Signature',
    organizerDesc: 'Expériences nocturnes confidentielles, scénographie lumière et accueil VIP.',
    shortDesc: 'Cocktail dînatoire, DJ set deep-lounge et vue panoramique sur la baie de Casablanca.',
    shortDescAr: 'كوكتيل عشاء وموسيقى حية مع إطلالة بانورامية على مدينة الدار البيضاء.',
    shortDescEn: 'Curated cocktail reception, live deep-lounge DJ set, and panoramic Casablanca skyline views.',
    fullDesc:
      'Réservée à un cercle limité de convives sur réservation confirmée, cette soirée met à l’honneur la mixologie botanique, les bouchées gastronomiques et une ambiance élégante.',
    fullDescAr:
      'سهرة محدودة المقاعد بالحجز المسبق، تجمع بين المأكولات الراقية والموسيقى المنتقاة في أجواء أنيقة.',
    fullDescEn:
      'Limited-capacity evening by confirmed reservation only, showcasing bespoke canapés, curated music, and skyline hospitality.',
    schedule: [
      { time: '21:00', title: 'Accueil privé & signature cocktails', titleAr: 'الاستقبال الخاص', titleEn: 'Private arrival & welcome drinks' },
      { time: '22:15', title: 'Dîner cocktail & live saxophoniste', titleAr: 'عشاء كوكتيل وعزف ساكسفون حي', titleEn: 'Cocktail dinner & live saxophonist' },
      { time: '23:30', title: 'DJ Set Lounge & piste panoramique', titleAr: 'فقرة موسيقية مسائية', titleEn: 'Curated lounge DJ set' },
    ],
    ticketTypes: [
      { id: 'access', name: 'Entrée Soirée & Cocktail', nameAr: 'دخول السهرة والكوكتيل', nameEn: 'Soirée Access Pass', priceMad: 780, perks: 'Accès complet et assortiment cocktail dînatoire' },
      { id: 'booth', name: 'Table Lounge (par pers.)', nameAr: 'طاولة خاصة (للفرد)', nameEn: 'Reserved Lounge Seat', priceMad: 1350, perks: 'Espace salon réservé avec service dédié' },
    ],
    conditions: 'Accès strictement réservé aux détenteurs de billets confirmés.',
    conditionsAr: 'الدخول حصري لحاملي التذاكر المؤكدة.',
    conditionsEn: 'Admission strictly limited to confirmed ticket holders.',
    allowOnSitePayment: false,
    images: [
      '/src/assets/images/event_private_soiree_1796311612702.jpg',
    ],
    createdAt: '2026-11-08T12:00:00.000Z',
  },
  {
    id: 'evt-seminaire-bouskoura',
    slug: 'seminaire-cohesion-bouskoura',
    title: 'Séminaire Direction & Team Building — Domaine Bouskoura',
    titleAr: 'ندوة الإدارة وبناء الفريق — بوسكورة',
    titleEn: 'Executive Seminar & Team Building Retreat — Bouskoura',
    category: 'Team building',
    city: 'Casablanca',
    venue: 'Domaine Verdoyant de Bouskoura',
    address: 'Route de la Forêt, Bouskoura, Grand Casablanca',
    mapQuery: 'Bouskoura, Casablanca, Maroc',
    date: '2027-02-19',
    time: '09:00',
    endTime: '17:30',
    priceMad: 1100,
    totalSeats: 90,
    availableSeats: 34,
    popularity: 85,
    published: true,
    organizer: 'EVENT PRO Corporate',
    organizerDesc: 'Séminaires immersifs, ateliers de cohésion et logistique d’entreprise au Maroc.',
    shortDesc: 'Une journée alliant ateliers stratégiques en salle équipée et défis collaboratifs en plein air.',
    shortDescAr: 'يوم يجمع بين ورش العمل الاستراتيجية وأنشطة تعزيز روح الفريق في أحضان الطبيعة.',
    shortDescEn: 'A full-day retreat combining strategic workshops and outdoor collaborative team challenges.',
    fullDesc:
      'Idéal pour les comités de direction et équipes projets souhaitant allier réflexion stratégique le matin et cohésion d’équipe l’après-midi dans un cadre naturel aux portes de Casablanca.',
    fullDescAr:
      'برنامج مثالي للفرق القيادية يجمع بين التخطيط الاستراتيجي صباحاً والأنشطة الجماعية في الهواء الطلق.',
    fullDescEn:
      'Designed for leadership and project teams combining morning strategy sessions with afternoon outdoor cohesion challenges.',
    schedule: [
      { time: '09:00', title: 'Petit-déjeuner d’accueil & cadrage', titleAr: 'إفطار ترحيبي وافتتاح', titleEn: 'Welcome breakfast & briefing' },
      { time: '10:00', title: 'Atelier intelligence collective', titleAr: 'ورشة الذكاء الجماعي', titleEn: 'Collective intelligence workshop' },
      { time: '13:00', title: 'Déjeuner champêtre gastronomique', titleAr: 'غداء في الحديقة', titleEn: 'Garden culinary luncheon' },
      { time: '14:30', title: 'Parcours cohésion & débriefing final', titleAr: 'تحديات الفريق والاختتام', titleEn: 'Team cohesion challenges & wrap-up' },
    ],
    ticketTypes: [
      { id: 'ind', name: 'Participation Individuelle', nameAr: 'مشاركة فردية', nameEn: 'Individual Participant', priceMad: 1100, perks: 'Accès complet journée, repas et encadrement coachs' },
      { id: 'team5', name: 'Pack Équipe (5 collaborateurs)', nameAr: 'باقة فريق (5 مشاركين)', nameEn: 'Team Pack (5 seats)', priceMad: 4950, perks: 'Tarif préférentiel équipe avec salle de sous-commission dédiée' },
    ],
    conditions: 'Report gratuit jusqu’à 7 jours avant la date.',
    conditionsAr: 'إمكانية التأجيل مجاناً قبل 7 أيام من الموعد.',
    conditionsEn: 'Complimentary rescheduling up to 7 days before the retreat.',
    allowOnSitePayment: true,
    images: [
      '/src/assets/images/event_conference_summit_1796311612714.jpg',
      '/src/assets/images/service_catering_decor_1796311613305.jpg',
    ],
    createdAt: '2026-11-10T10:00:00.000Z',
  },
  {
    id: 'evt-anniversaire-dar-el-beida',
    slug: 'atelier-art-de-recevoir-anniversaires',
    title: 'Masterclass Art de Recevoir & Anniversaires Privés',
    titleAr: 'ورشة فنون الضيافة وتنظيم أعياد الميلاد الخاصة',
    titleEn: 'Private Celebrations & Art of Hosting Masterclass',
    category: 'Anniversaires',
    city: 'Rabat',
    venue: 'Pavillon des Ambassadeurs',
    address: 'Quartier Souissi, Rabat',
    mapQuery: 'Souissi, Rabat, Maroc',
    date: '2027-03-05',
    time: '15:00',
    endTime: '19:00',
    priceMad: 490,
    totalSeats: 60,
    availableSeats: 24,
    popularity: 80,
    published: true,
    organizer: 'EVENT PRO Signature',
    organizerDesc: 'Création de célébrations privées, dîners d’anniversaire et décors éphémères.',
    shortDesc: 'Inspirez-vous auprès de nos scénographes pour orchestrer un anniversaire ou une réception mémorable.',
    shortDescAr: 'استلهموا أفكاراً راقية لتنظيم أعياد الميلاد والمناسبات العائلية الخاصة.',
    shortDescEn: 'Gather inspiration from our event stylists for milestone birthdays and intimate celebrations.',
    fullDesc:
      'Présentation de palettes chromatiques, compositions florales sculpturales, pâtisseries sur mesure et animations musicales pour célébrer vos moments clés.',
    fullDescAr:
      'عرض لتنسيقات الزهور والحلويات الفاخرة والأنشطة الترفيهية لإنجاح مناسباتكم الخاصة.',
    fullDescEn:
      'Live showcase of bespoke floral styling, couture patisserie, and curated entertainment for private milestone celebrations.',
    schedule: [
      { time: '15:00', title: 'Accueil thé marocain & mignardises', titleAr: 'استقبال بالشاي المغربي والحلويات', titleEn: 'Moroccan tea & patisserie welcome' },
      { time: '16:00', title: 'Atelier dressage de table & scénographie', titleAr: 'ورشة تنسيق المائدة', titleEn: 'Table styling & lighting workshop' },
      { time: '17:30', title: 'Conseils personnalisés & devis sur place', titleAr: 'استشارات وتقديم عروض مخصصة', titleEn: 'Bespoke celebration consultations' },
    ],
    ticketTypes: [
      { id: 'solo', name: 'Entrée Découverte', nameAr: 'بطاقة حضور', nameEn: 'Discovery Pass', priceMad: 490, perks: 'Atelier complet, dégustation et guide de planification' },
    ],
    conditions: 'Places limitées à 60 participants pour garantir un échange privilégié.',
    conditionsAr: 'المقاعد محدودة لـ 60 مشاركاً لضمان تجربة شخصية متميزة.',
    conditionsEn: 'Limited to 60 guests for personalized guidance.',
    allowOnSitePayment: true,
    images: [
      '/src/assets/images/service_catering_decor_1796311613305.jpg',
    ],
    createdAt: '2026-11-12T10:00:00.000Z',
  },
  {
    id: 'evt-festival-arts-maroc',
    slug: 'festival-lumieres-culture-casablanca',
    title: 'Festival Lumières & Arts Scéniques de Casablanca',
    titleAr: 'مهرجان الأضواء والفنون المسرحية بالدار البيضاء',
    titleEn: 'Casablanca Lights & Performing Arts Festival',
    category: 'Festivals',
    city: 'Casablanca',
    venue: 'Esplanade du Phare El Hank',
    address: 'Boulevard El Hank, Casablanca',
    mapQuery: 'Phare El Hank, Casablanca, Maroc',
    date: '2027-03-27',
    time: '18:00',
    endTime: '23:55',
    priceMad: 420,
    totalSeats: 450,
    availableSeats: 165,
    popularity: 95,
    published: true,
    organizer: 'EVENT PRO Culture',
    organizerDesc: 'Production technique, sonorisation grand format et festivals culturels au Maroc.',
    shortDesc: 'Installations lumineuses monumentales, performances musicales et gastronomie contemporaine en bord de mer.',
    shortDescAr: 'عروض ضوئية ضخمة وفقرات موسيقية وتجارب ذوقية معاصرة على واجهة المحيط.',
    shortDescEn: 'Monumental light installations, live music stages, and curated culinary pavilions by the sea.',
    fullDesc:
      'Une célébration culturelle ouverte sur l’Atlantique mêlant mapping architectural, concerts acoustiques et pavillons gastronomiques signés par des chefs marocains.',
    fullDescAr:
      'تظاهرة ثقافية وفنية تجمع بين الإسقاط الضوئي والموسيقى الحية وأجنحة فنون الطبخ المغربي المعاصر.',
    fullDescEn:
      'An open-air cultural gathering featuring architectural projection mapping, live stages, and Moroccan chef pavilions.',
    schedule: [
      { time: '18:00', title: 'Ouverture des pavillons artistiques', titleAr: 'افتتاح الأجنحة الفنية', titleEn: 'Art pavilions & culinary market open' },
      { time: '19:45', title: 'Lancement du spectacle de mapping lumineux', titleAr: 'انطلاق العرض الضوئي', titleEn: 'Architectural light mapping premiere' },
      { time: '21:15', title: 'Grande scène musicale & invités', titleAr: 'الحفل الموسيقي الكبير', titleEn: 'Main stage headline performance' },
    ],
    ticketTypes: [
      { id: 'gen', name: 'Billet Soirée Festival', nameAr: 'تذكرة المهرجان', nameEn: 'Festival Evening Pass', priceMad: 420, perks: 'Accès à l’ensemble des scènes et installations' },
      { id: 'vip_fest', name: 'Pass Terrace Privilège', nameAr: 'تذكرة الشرفة المميزة', nameEn: 'Privilege Terrace Pass', priceMad: 890, perks: 'Accès rapide, terrasse surélevée et rafraîchissements' },
    ],
    conditions: 'Événement maintenu en toutes saisons avec espaces couverts.',
    conditionsAr: 'تتوفر مساحات مغطاة ومهيأة لاستقبال الزوار في جميع الظروف.',
    conditionsEn: 'All-weather covered lounge areas provided.',
    allowOnSitePayment: true,
    images: [
      '/src/assets/images/event_concert_oceanfront_1796311612545.jpg',
      '/src/assets/images/hero_casablanca_gala_1796311611519.jpg',
    ],
    createdAt: '2026-11-15T10:00:00.000Z',
  },
  {
    id: 'evt-seminaire-marrakech',
    slug: 'seminaire-strategie-maroc-2027',
    title: 'Séminaire Stratégie & Croissance — Entreprises du Maroc',
    titleAr: 'ملتقى الاستراتيجية والنمو — المقاولات المغربية',
    titleEn: 'Morocco Corporate Strategy & Growth Seminar',
    category: 'Séminaires',
    city: 'Marrakech',
    venue: 'Centre des Conférences Palmeraie',
    address: 'Circuit de la Palmeraie, Marrakech',
    mapQuery: 'Palmeraie, Marrakech, Maroc',
    date: '2027-04-09',
    time: '09:00',
    endTime: '17:00',
    priceMad: 1650,
    totalSeats: 160,
    availableSeats: 74,
    popularity: 87,
    published: true,
    organizer: 'EVENT PRO Corporate',
    organizerDesc: 'Organisation de séminaires résidentiels et conventions d’entreprise partout au Maroc.',
    shortDesc: 'Un séminaire intensif dédié aux directions générales, RH et finance pour structurer l’expansion 2027.',
    shortDescAr: 'ملتقى مكثف للمديرين التنفيذيين والموارد البشرية لوضع خطط التوسع الاستراتيجية.',
    shortDescEn: 'An executive seminar tailored for leadership, HR, and finance directors across Morocco.',
    fullDesc:
      'Organisé avec prise en charge logistique intégrale (hébergement, transferts, plénières et dîner de gala), ce séminaire illustre le savoir-faire national d’EVENT PRO.',
    fullDescAr:
      'ملتقى منظم بعناية لوجستية متكاملة تشمل الاستقبال والجلسات الحوارية ومأدبة العشاء.',
    fullDescEn:
      'Delivered with full end-to-end logistics including executive sessions, breakouts, and evening hospitality.',
    schedule: [
      { time: '09:00', title: 'Accueil café & session inaugurale', titleAr: 'استقبال وجلسة افتتاحية', titleEn: 'Coffee welcome & opening session' },
      { time: '11:00', title: 'Tables rondes gouvernance et croissance', titleAr: 'موائد مستديرة حول الحكامة والنمو', titleEn: 'Governance & growth roundtables' },
      { time: '14:30', title: 'Ateliers pratiques & synthèse', titleAr: 'ورش عمل تطبيقية وخلاصة', titleEn: 'Practical workshops & executive summary' },
    ],
    ticketTypes: [
      { id: 'sem_std', name: 'Accès Séminaire Journée', nameAr: 'حضور الملتقى ليوم واحد', nameEn: 'Full-Day Seminar Pass', priceMad: 1650, perks: 'Plénières, documentation et déjeuner d’affaires' },
    ],
    conditions: 'Annulation sans frais jusqu’à 5 jours ouvrables avant le séminaire.',
    conditionsAr: 'إلغاء مجاني قبل 5 أيام عمل من تاريخ الملتقى.',
    conditionsEn: 'Free cancellation up to 5 business days before the seminar.',
    allowOnSitePayment: false,
    images: [
      '/src/assets/images/event_conference_summit_1796311612714.jpg',
    ],
    createdAt: '2026-11-18T10:00:00.000Z',
  },
];

const SEED_TESTIMONIALS: Testimonial[] = [
  {
    id: 'test-demo-1',
    authorName: 'Salma Bennani (Exemple)',
    authorRole: 'Directrice Communication',
    company: 'Groupe Atlas Immobilier — Casablanca',
    rating: 5,
    comment: 'Exemple de témoignage : EVENT PRO a orchestré notre convention annuelle pour 280 collaborateurs à Anfa avec une rigueur remarquable, de la scénographie jusqu’à la gestion des invitations.',
    commentAr: 'نموذج شهادة عميل: نظمت EVENT PRO مؤتمرنا السنوي لـ 280 مشاركاً في أنفا بدقة عالية من التصميم إلى استقبال الضيوف.',
    commentEn: 'Example testimonial: EVENT PRO delivered our 280-guest annual convention in Anfa with remarkable precision from stage design to guest check-in.',
    isDemoExample: true,
    published: true,
    createdAt: '2026-11-10T10:00:00.000Z',
  },
  {
    id: 'test-demo-2',
    authorName: 'Youssef & Nadia El Mansouri (Exemple)',
    authorRole: 'Mariés à Casablanca',
    company: 'Réception privée — Jardins d’Anfa',
    rating: 5,
    comment: 'Exemple de témoignage : Un accompagnement chaleureux et attentif à chaque détail floral et culinaire. Nos invités gardent un souvenir inoubliable de la soirée.',
    commentAr: 'نموذج شهادة عميل: مرافقة متميزة واهتمام بكل التفاصيل من الزهور إلى الضيافة. ليلة لا تُنسى لضيوفنا.',
    commentEn: 'Example testimonial: Warm guidance and extraordinary attention to floral and culinary detail. Our guests still speak of the evening.',
    isDemoExample: true,
    published: true,
    createdAt: '2026-11-14T10:00:00.000Z',
  },
  {
    id: 'test-demo-3',
    authorName: 'Karim Tazi (Exemple)',
    authorRole: 'Président Fondateur',
    company: 'Maghreb FinTech Forum',
    rating: 5,
    comment: 'Exemple de témoignage : Système de billetterie fluide, accueil fluide sur place et coordination audiovisuelle impeccable pour nos intervenants internationaux.',
    commentAr: 'نموذج شهادة عميل: نظام حجز سلس وتنسيق سمعي بصري احترافي لضيوفنا الدوليين.',
    commentEn: 'Example testimonial: Seamless ticketing workflow, smooth on-site badge check-in, and flawless AV coordination for our international speakers.',
    isDemoExample: true,
    published: true,
    createdAt: '2026-11-20T10:00:00.000Z',
  },
];

const DEFAULT_SITE_SETTINGS: SiteSettings = {
  companyName: 'EVENT PRO',
  address: '',
  city: 'Casablanca, Maroc',
  phone: '',
  email: '',
  whatsapp: '',
  mapEmbedQuery: '',
  instagramUrl: '',
  linkedinUrl: '',
  facebookUrl: '',
};

function createInitialDb(): DatabaseSchema {
  return {
    users: [],
    events: SEED_EVENTS,
    bookings: [],
    quotes: [],
    testimonials: SEED_TESTIMONIALS,
    newsletter: [],
    contactMessages: [],
    passwordResets: [],
    siteSettings: DEFAULT_SITE_SETTINGS,
  };
}

function ensureLoaded(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialDb();
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    return {
      users: parsed.users ?? [],
      events: parsed.events && parsed.events.length > 0 ? parsed.events : SEED_EVENTS,
      bookings: parsed.bookings ?? [],
      quotes: parsed.quotes ?? [],
      testimonials: parsed.testimonials ?? SEED_TESTIMONIALS,
      newsletter: parsed.newsletter ?? [],
      contactMessages: parsed.contactMessages ?? [],
      passwordResets: parsed.passwordResets ?? [],
      siteSettings: { ...DEFAULT_SITE_SETTINGS, ...(parsed.siteSettings ?? {}) },
    };
  } catch {
    const fallback = createInitialDb();
    fs.writeFileSync(DB_PATH, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
}

function saveAtomic(data: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tempPath = `${DB_PATH}.tmp-${process.pid}-${Date.now()}`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempPath, DB_PATH);
}

let writeQueue: Promise<unknown> = Promise.resolve();

export function readDb(): DatabaseSchema {
  return ensureLoaded();
}

export function mutateDb<T>(mutator: (db: DatabaseSchema) => T | Promise<T>): Promise<T> {
  const next = writeQueue.then(async () => {
    const db = ensureLoaded();
    const result = await mutator(db);
    saveAtomic(db);
    return result;
  });
  writeQueue = next.catch(() => undefined);
  return next;
}

export function toPublicUser(user: StoredUser): PublicUser {
  const { passwordHash: _ph, passwordSalt: _ps, ...pub } = user;
  return pub;
}

export function isValidRole(role: string): role is UserRole {
  return role === 'client' || role === 'admin';
}
