import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, MapPin, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ImageWithFallback } from './ImageWithFallback';
import type { Language } from '../shared/types';

interface VenueItem {
  id: string;
  image: string;
  district: Record<Language, string>;
  name: Record<Language, string>;
  capacity: number;
  style: Record<Language, string>;
  description: Record<Language, string>;
}

const RECEPTION_VENUES: VenueItem[] = [
  {
    id: 'palais-anfa',
    image: '/src/assets/images/hero_casablanca_gala_1796311611519.jpg',
    district: {
      fr: 'Anfa & Corniche, Casablanca',
      ar: 'أنفا والكورنيش، الدار البيضاء',
      en: 'Anfa & Corniche, Casablanca',
    },
    name: {
      fr: 'Grand Salon Panorama d’Anfa',
      ar: 'الصالون الكبير بانوراما أنفا',
      en: 'Anfa Grand Panorama Ballroom',
    },
    capacity: 450,
    style: {
      fr: 'Galas, dîners officiels & remises de prix',
      ar: 'حفلات العشاء الفاخرة والتتويجات',
      en: 'Black-tie galas & formal banquets',
    },
    description: {
      fr: 'Vaste nef vitrée ouverte sur l’océan et la silhouette d’Anfa, équipée d’un éclairage architectural doré et d’une acoustique de concert.',
      ar: 'قاعة رحبة بإطلالة زجاجية على المحيط، مجهزة بإضاءة معمارية دافئة وهندسة صوتية متكاملة.',
      en: 'Expansive glass-walled hall overlooking the Atlantic coastline, outfitted with golden architectural lighting and concert-grade acoustics.',
    },
  },
  {
    id: 'villa-jardins-anfa',
    image: '/src/assets/images/event_wedding_palace_1796311612642.jpg',
    district: {
      fr: 'Anfa Supérieur, Casablanca',
      ar: 'أنفا العليا، الدار البيضاء',
      en: 'Upper Anfa, Casablanca',
    },
    name: {
      fr: 'Patio & Jardins de la Villa Anfa',
      ar: 'فناء وحدائق فيلا أنفا',
      en: 'Villa Anfa Courtyard & Gardens',
    },
    capacity: 300,
    style: {
      fr: 'Mariages haute couture & réceptions privées',
      ar: 'حفلات الزفاف الراقية والاستقبالات الخاصة',
      en: 'Haute couture weddings & private receptions',
    },
    description: {
      fr: 'Arcades marocaines sculptées, fontaine centrale en zellige et voilages ivoire pour des réceptions en plein air baignées de lumière.',
      ar: 'أقواس مغربية منحوتة ونافورة تقليدية مع ستائر حريرية لاستقبال حفلات الزفاف والمناسبات في الهواء الطلق.',
      en: 'Sculpted Moroccan archways, central zellige courtyard fountain, and ivory drapery crafted for sunlit garden celebrations.',
    },
  },
  {
    id: 'auditorium-cfc',
    image: '/src/assets/images/event_conference_summit_1796311612714.jpg',
    district: {
      fr: 'Casablanca Finance City',
      ar: 'القطب المالي للدار البيضاء',
      en: 'Casablanca Finance City',
    },
    name: {
      fr: 'Auditorium Exécutif Finance City',
      ar: 'المدرج التنفيذي القطب المالي',
      en: 'Finance City Executive Auditorium',
    },
    capacity: 350,
    style: {
      fr: 'Conférences, congrès & sommets dirigeants',
      ar: 'المؤتمرات والندوات وقمم الأعمال',
      en: 'Conferences, summits & corporate forums',
    },
    description: {
      fr: 'Gradins ergonomiques en chêne architectural, écran LED grand format, cabines de traduction simultanée et foyer d’affaires attenant.',
      ar: 'مدرجات مريحة بخشب البلوط وشاشة عرض عملاقة ومقصورات للترجمة الفورية مع فضاء لاجتماعات الأعمال.',
      en: 'Architectural oak tiered seating, panoramic LED stage wall, simultaneous interpretation booths, and an executive networking foyer.',
    },
  },
  {
    id: 'terrasse-ain-diab',
    image: '/src/assets/images/event_concert_oceanfront_1796311612545.jpg',
    district: {
      fr: 'Corniche d’Ain Diab, Casablanca',
      ar: 'كورنيش عين الذئاب، الدار البيضاء',
      en: 'Ain Diab Coastline, Casablanca',
    },
    name: {
      fr: 'Terrasse Océanique d’Ain Diab',
      ar: 'شرفة عين الذئاب المطلة على المحيط',
      en: 'Ain Diab Oceanfront Terrace',
    },
    capacity: 220,
    style: {
      fr: 'Concerts privés, lancements & soirées d’été',
      ar: 'الحفلات الموسيقية وإطلاق العلامات التجارية',
      en: 'Private concerts, brand launches & twilight soirées',
    },
    description: {
      fr: 'Esplanade en pierre naturelle suspendue face aux vagues de l’Atlantique, idéale pour les scènes acoustiques au coucher du soleil.',
      ar: 'شرفة حجرية طبيعية بمحاذاة أمواج المحيط الأطلسي، مثالية للعروض الموسيقية وقت الغروب.',
      en: 'Natural stone coastal esplanade suspended above the Atlantic waves, tailored for sunset acoustic stages and open-air hospitality.',
    },
  },
  {
    id: 'sky-lounge-anfa',
    image: '/src/assets/images/event_private_soiree_1796311612702.jpg',
    district: {
      fr: 'Boulevard d’Anfa, Casablanca',
      ar: 'شارع أنفا، الدار البيضاء',
      en: 'Boulevard d’Anfa, Casablanca',
    },
    name: {
      fr: 'Sky Lounge Skyline Casablanca',
      ar: 'سكاي لاونج أفق الدار البيضاء',
      en: 'Casablanca Skyline Rooftop Lounge',
    },
    capacity: 160,
    style: {
      fr: 'Cocktails VIP, afterworks & anniversaires',
      ar: 'سهرات الكوكتيل الخاصة وأعياد الميلاد',
      en: 'VIP cocktails, private parties & milestones',
    },
    description: {
      fr: 'Toit-terrasse panoramique dominant la baie jusqu’à la Mosquée Hassan II, aménagé en salons velours et bar à mixologie sur mesure.',
      ar: 'سطح بانورامي يطل على خليج الدار البيضاء، مجهز بجلسات مخملية وركن ضيافة مسائي أنيق.',
      en: 'Panoramic rooftop overlooking the Casablanca bay toward Hassan II Mosque, styled with velvet lounge seating and bespoke bar service.',
    },
  },
  {
    id: 'pavillon-gastronomique',
    image: '/src/assets/images/service_catering_decor_1796311613305.jpg',
    district: {
      fr: 'Racine & Triangle d’Or, Casablanca',
      ar: 'راسين والمثلث الذهبي، الدار البيضاء',
      en: 'Racine & Golden Triangle, Casablanca',
    },
    name: {
      fr: 'Pavillon Privé & Salon Gastronomique',
      ar: 'الجناح الخاص وصالون فنون الطبخ',
      en: 'Private Dining Pavilion & Salon',
    },
    capacity: 90,
    style: {
      fr: 'Dîners protocolaires, conseils & réceptions intimes',
      ar: 'مآدب العشاء الرسمية واللقاءات الخاصة',
      en: 'Executive dinners, board retreats & intimate galas',
    },
    description: {
      fr: 'Salon feutré dédié aux réceptions d’affaires confidentielles et dîners d’anniversaire avec service à l’assiette et sommelier sans alcool.',
      ar: 'صالون هادئ مخصص لعشاء كبار الشخصيات والاجتماعات الخاصة مع خدمة طاولة رفيعة المستوى.',
      en: 'Intimate architectural dining room crafted for executive dinners and milestone celebrations with plated gastronomic service.',
    },
  },
];

export const VenuesCarouselSection: React.FC = () => {
  const { language, t, navigate } = useApp();
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);

  const activeVenue = RECEPTION_VENUES[activeIndex];

  const selectSlide = (nextIdx: number) => {
    const normalized = (nextIdx + RECEPTION_VENUES.length) % RECEPTION_VENUES.length;
    setActiveIndex(normalized);
    const track = trackRef.current;
    if (track) {
      const card = track.children[normalized] as HTMLElement | undefined;
      card?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  };

  const handleBookVenue = (venue: VenueItem) => {
    const venueLabel = `${venue.name[language]} (${venue.district[language]})`;
    navigate(
      `/organiser?service=${encodeURIComponent('Location de salles prestigieuses')}&venue=${encodeURIComponent(venueLabel)}`,
    );
  };

  return (
    <section className="py-16 lg:py-22 bg-white border-b border-[#101A35]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold tracking-widest text-[#B68A35] uppercase">
              {t.home.venues.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#101A35] text-balance">
              {t.home.venues.title}
            </h2>
            <p className="text-sm sm:text-base text-[#171717]/75">
              {t.home.venues.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="font-mono text-xs font-semibold text-[#101A35]/70 tabular-nums me-2">
              0{activeIndex + 1} / 0{RECEPTION_VENUES.length}
            </span>
            <button
              type="button"
              onClick={() => selectSlide(activeIndex - 1)}
              aria-label={t.home.venues.prev}
              className="w-11 h-11 rounded-md border border-[#101A35]/20 bg-white text-[#101A35] hover:bg-[#101A35] hover:text-white transition-colors inline-flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5 rtl:rotate-180" />
            </button>
            <button
              type="button"
              onClick={() => selectSlide(activeIndex + 1)}
              aria-label={t.home.venues.next}
              className="w-11 h-11 rounded-md border border-[#101A35]/20 bg-white text-[#101A35] hover:bg-[#101A35] hover:text-white transition-colors inline-flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-5 h-5 rtl:rotate-180" />
            </button>
          </div>
        </div>

        {/* Large Featured Stage with Smooth Crossfade & Scale Transition */}
        <div className="relative rounded-2xl overflow-hidden bg-[#101A35] border border-[#101A35]/15 aspect-[16/10] sm:aspect-[16/8] min-h-[380px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeVenue.id}
              initial={{ opacity: 0.25, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.25 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0"
            >
              <ImageWithFallback
                src={activeVenue.image}
                alt={activeVenue.name[language]}
                fallbackTitle={activeVenue.name[language]}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101A35]/95 via-[#101A35]/40 to-transparent" />
            </motion.div>
          </AnimatePresence>

          <div className="relative z-10 h-full flex flex-col justify-end p-6 sm:p-10 lg:p-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={`info-${activeVenue.id}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col lg:flex-row lg:items-end justify-between gap-6"
              >
                <div className="space-y-3 max-w-2xl text-white">
                  <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-[#D6A84F]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {activeVenue.district[language]}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Users className="w-3.5 h-3.5" />
                      {t.home.venues.upTo} {activeVenue.capacity} {t.home.venues.guests}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-white/85">{activeVenue.style[language]}</span>
                  </div>

                  <h3 className="font-display text-2xl sm:text-4xl font-bold text-white leading-tight">
                    {activeVenue.name[language]}
                  </h3>

                  <p className="text-sm sm:text-base text-white/85 leading-relaxed max-w-xl">
                    {activeVenue.description[language]}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleBookVenue(activeVenue)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-md bg-[#D6A84F] text-[#101A35] text-sm font-bold hover:bg-[#e4ba67] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{t.home.venues.cta}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </button>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Horizontal Scrollable Thumbnails Track */}
        <div
          ref={trackRef}
          className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 scroll-smooth"
          role="region"
          aria-label={t.home.venues.title}
        >
          {RECEPTION_VENUES.map((venue, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={venue.id}
                type="button"
                onClick={() => selectSlide(idx)}
                className={`group snap-center shrink-0 w-64 sm:w-72 text-start rounded-xl overflow-hidden border transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'border-[#D6A84F] shadow-md bg-[#101A35] text-white'
                    : 'border-[#101A35]/12 bg-[#F5F6FA] text-[#101A35] hover:border-[#101A35]/35'
                }`}
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#101A35]/10">
                  <ImageWithFallback
                    src={venue.image}
                    alt={venue.name[language]}
                    fallbackTitle={venue.name[language]}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4 space-y-1">
                  <div
                    className={`flex items-center justify-between text-[11px] font-medium tabular-nums ${
                      isActive ? 'text-[#D6A84F]' : 'text-[#171717]/60'
                    }`}
                  >
                    <span className="truncate">{venue.district[language]}</span>
                    <span className="shrink-0 ms-2">
                      {venue.capacity} {t.home.venues.guestsShort}
                    </span>
                  </div>
                  <p className="font-display text-lg font-bold leading-snug truncate">
                    {venue.name[language]}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
