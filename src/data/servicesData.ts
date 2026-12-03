import type { Language } from '../shared/types';

export interface ServiceOffering {
  id: string;
  image: string;
  title: Record<Language, string>;
  description: Record<Language, string>;
  benefits: Record<Language, string[]>;
}

export const SERVICE_OFFERINGS: ServiceOffering[] = [
  {
    id: 'organisation-complete',
    image: '/src/assets/images/hero_casablanca_gala_1796311611519.jpg',
    title: {
      fr: 'Organisation complète',
      ar: 'التنظيم الشامل للفعاليات',
      en: 'Full-Service Event Production',
    },
    description: {
      fr: 'Pilotage intégral de votre événement à Casablanca et au Maroc, de la conception stratégique à la régie générale le jour J.',
      ar: 'إدارة متكاملة لفعاليتكم من التخطيط الاستراتيجي واختيار الموردين إلى الإشراف الميداني يوم الحدث.',
      en: 'End-to-end event management in Casablanca and across Morocco, from concept architecture to on-site direction.',
    },
    benefits: {
      fr: ['Chef de projet unique dédié', 'Rétroplanning & gestion budgétaire', 'Coordination complète des prestataires'],
      ar: ['مدير مشروع مخصص', 'تتبع دقيق للميزانية والجدول الزمني', 'تنسيق شامل لجميع الشركاء'],
      en: ['Dedicated lead producer', 'Detailed timeline & budget control', 'Single-point vendor coordination'],
    },
  },
  {
    id: 'decoration',
    image: '/src/assets/images/event_wedding_palace_1796311612642.jpg',
    title: {
      fr: 'Décoration & scénographie',
      ar: 'الديكور وتصميم الفضاءات',
      en: 'Bespoke Decor & Scenography',
    },
    description: {
      fr: 'Création d’univers visuels sur mesure alliant compositions florales architecturales, textiles nobles et arts de la table.',
      ar: 'ابتكار تصاميم بصرية مخصصة تجمع بين تنسيقات الزهور الراقية وفنون المائدة والإضاءة الجمالية.',
      en: 'Custom visual direction combining architectural floral artistry, fine linens, and elevated table styling.',
    },
    benefits: {
      fr: ['Planches d’inspiration et vues 3D', 'Atelier floral interne', 'Mise en scène adaptée au lieu'],
      ar: ['تصاميم أولية واضحة', 'ورشة تنسيق زهور خاصة', 'تكييف الديكور مع طبيعة القاعة'],
      en: ['Tailored moodboards & layouts', 'In-house floral styling', 'Venue-specific spatial design'],
    },
  },
  {
    id: 'traiteur',
    image: '/src/assets/images/service_catering_decor_1796311613305.jpg',
    title: {
      fr: 'Traiteur & gastronomie',
      ar: 'خدمات الضيافة وفنون الطبخ',
      en: 'Fine Catering & Culinary Arts',
    },
    description: {
      fr: 'Menus gastronomiques marocains et internationaux, cocktails dînatoires, pauses café exécutives et service en salle protocolaire.',
      ar: 'قوائم طعام مغربية وعالمية فاخرة، حفلات كوكتيل، وخدمة ضيافة وفق أعلى المعايير.',
      en: 'Refined Moroccan and international plated menus, executive receptions, and white-glove table service.',
    },
    benefits: {
      fr: ['Dégustation préalable sur rendez-vous', 'Brigade de maîtres d’hôtel qualifiés', 'Adaptation régimes & allergies'],
      ar: ['جلسات تذوق مسبقة', 'طاقم خدمة محترف', 'مراعاة الأنظمة الغذائية الخاصة'],
      en: ['Private menu tastings', 'Trained hospitality captains', 'Dietary & halal customization'],
    },
  },
  {
    id: 'photo-video',
    image: '/src/assets/images/event_private_soiree_1796311612702.jpg',
    title: {
      fr: 'Photographie et vidéographie',
      ar: 'التصوير الفوتوغرافي والفيديو',
      en: 'Photography & Cinematography',
    },
    description: {
      fr: 'Captation éditoriale multi-caméras, aftermovies cinématographiques et reportages corporate prêts pour vos réseaux.',
      ar: 'توثيق احترافي بالكاميرات المتعددة وإنتاج أفلام ملخصة بجودة سينمائية.',
      en: 'Editorial multi-camera coverage, cinematic highlight reels, and same-day corporate press assets.',
    },
    benefits: {
      fr: ['Livraison galerie privée haute définition', 'Captation aérienne autorisée', 'Montage rapide sous 48h pour entreprises'],
      ar: ['معرض صور رقمي عالي الدقة', 'تصوير جوي مرخص', 'مونتاج سريع للمؤسسات خلال 48 ساعة'],
      en: ['High-res private digital gallery', 'Licensed aerial coverage', '48h corporate highlight delivery'],
    },
  },
  {
    id: 'sonorisation-eclairage',
    image: '/src/assets/images/event_concert_oceanfront_1796311612545.jpg',
    title: {
      fr: 'Sonorisation et éclairage',
      ar: 'هندسة الصوت والإضاءة',
      en: 'Sound Engineering & Lighting',
    },
    description: {
      fr: 'Ingénierie acoustique haute fidélité, éclairage architectural d’ambiance, écrans LED et régie technique de conférence.',
      ar: 'أنظمة صوتية عالية النقاء وإضاءة معمارية دافئة وشاشات عرض للمؤتمرات والحفلات.',
      en: 'Audiophile acoustic reinforcement, architectural uplighting, LED walls, and conference AV control.',
    },
    benefits: {
      fr: ['Techniciens son & lumière sur place', 'Équipement certifié concerts & congrès', 'Redondance technique sécurisée'],
      ar: ['مهندسو صوت وإضاءة مرافقون', 'معدات معتمدة للمؤتمرات والحفلات', 'تجهيزات احتياطية لضمان الاستمرارية'],
      en: ['On-site AV engineers', 'Tour-grade audio & LED rigs', 'Built-in technical redundancy'],
    },
  },
  {
    id: 'animation-dj',
    image: '/src/assets/images/event_concert_oceanfront_1796311612545.jpg',
    title: {
      fr: 'Animation et DJ',
      ar: 'التنشيط الموسيقي والدي جي',
      en: 'Live Entertainment & Curated DJs',
    },
    description: {
      fr: 'Programmation artistique sur mesure : orchestres acoustiques, ensembles jazz, troupes traditionnelles et DJ sets élégants.',
      ar: 'برمجة فنية متنوعة تشمل الفرق الموسيقية الحية، فرق الجاز، الفنون المغربية ومنسقي الموسيقى.',
      en: 'Curated live bands, acoustic ensembles, Moroccan heritage performers, and sophisticated lounge DJs.',
    },
    benefits: {
      fr: ['Direction musicale adaptée au public', 'Balances acoustiques avant arrivée', 'Maîtres de cérémonie bilingues/trilingues'],
      ar: ['اختيارات موسيقية تناسب طبيعة الجمهور', 'ضبط الصوت قبل وصول الضيوف', 'منشطون متعددو اللغات'],
      en: ['Audience-tailored playlists', 'Pre-doors soundchecks', 'Multilingual MCs & hosts'],
    },
  },
  {
    id: 'location-salles',
    image: '/src/assets/images/hero_casablanca_gala_1796311611519.jpg',
    title: {
      fr: 'Location de salles prestigieuses',
      ar: 'كراء القاعات والفضاءات الراقية',
      en: 'Prestigious Venue Sourcing',
    },
    description: {
      fr: 'Accès privilégié aux villas d’Anfa, rooftops panoramiques, auditoriums d’affaires et domaines autour de Casablanca.',
      ar: 'انتقاء وحجز أرقى الفيلات في أنفا، التراسات المطلة على البحر وقاعات المؤتمرات بالدار البيضاء.',
      en: 'Privileged access to Anfa villas, oceanfront terraces, business auditoriums, and private estates.',
    },
    benefits: {
      fr: ['Visites organisées sous 48h', 'Vérification capacités & accès VIP', 'Négociation directe des créneaux'],
      ar: ['تنظيم زيارات ميدانية سريعة', 'التحقق من السعة ومواقف السيارات', 'تنسيق مباشر لشروط الحجز'],
      en: ['48h guided venue tours', 'Capacity & VIP access audits', 'Direct schedule coordination'],
    },
  },
  {
    id: 'mobilier-materiel',
    image: '/src/assets/images/service_catering_decor_1796311613305.jpg',
    title: {
      fr: 'Mobilier et matériel événementiel',
      ar: 'الأثاث والمعدات اللوجستية',
      en: 'Event Furniture & Staging Gear',
    },
    description: {
      fr: 'Location de salons lounge, tables de banquet, chapiteaux architecturaux, pupitres et signalétique directionnelle.',
      ar: 'توفير جلسات الصالون، طاولات الضيافة، الخيام المعمارية، ومنصات الخطابة.',
      en: 'Lounge seating collections, banquet tables, architectural marquees, podiums, and custom signage.',
    },
    benefits: {
      fr: ['Livraison, montage et démontage inclus', 'Matériel inspecté avant chaque sortie', 'Finitions cohérentes avec votre charte'],
      ar: ['توصيل وتركيب وتفكيك شامل', 'فحص جودة المعدات قبل كل فعالية', 'تناسق الألوان مع هوية الحدث'],
      en: ['White-glove delivery & strike', 'Pre-event quality inspection', 'Brand-aligned finishes'],
    },
  },
  {
    id: 'gestion-invites',
    image: '/src/assets/images/event_conference_summit_1796311612714.jpg',
    title: {
      fr: 'Gestion des invités & protocole',
      ar: 'إدارة الضيوف والاستقبال البروتوكولي',
      en: 'Guest Management & Protocol',
    },
    description: {
      fr: 'Invitations digitales, suivi des confirmations RSVP, accueil hôtesses bilingues, badges et placement VIP.',
      ar: 'دعوات رقمية، تتبع تأكيدات الحضور، طاقم استقبال متعدد اللغات وتنظيم جلوس كبار الشخصيات.',
      en: 'Digital invitations, RSVP tracking, multilingual hospitality hosts, badging, and VIP seating.',
    },
    benefits: {
      fr: ['Liste d’émargement temps réel', 'Accueil fluide sans file d’attente', 'Service voiturier & sécurité coordonnés'],
      ar: ['تسجيل حضور فوري وسلس', 'تفادي الازدحام عند البوابة', 'تنسيق خدمة ركن السيارات والأمن'],
      en: ['Real-time check-in manifests', 'Zero-queue guest arrival', 'Valet & security coordination'],
    },
  },
];
