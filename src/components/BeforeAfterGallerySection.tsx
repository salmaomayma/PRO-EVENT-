import React, { useRef, useState } from 'react';
import { ArrowRight, MoveHorizontal } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ImageWithFallback } from './ImageWithFallback';
import type { Language } from '../shared/types';

interface TransformationPair {
  id: string;
  aspectClass: string;
  beforeImage: string;
  afterImage: string;
  title: Record<Language, string>;
  location: Record<Language, string>;
  summary: Record<Language, string>;
  highlights: Record<Language, string[]>;
}

const TRANSFORMATION_PAIRS: TransformationPair[] = [
  {
    id: 'gala-anfa',
    aspectClass: 'aspect-[16/9]',
    beforeImage: '/src/assets/images/venue_before_gala_1796312316391.jpg',
    afterImage: '/src/assets/images/hero_casablanca_gala_1796311611519.jpg',
    title: {
      fr: 'Grand Salon Panorama d’Anfa — Gala & Dîner Prestige',
      ar: 'الصالون الكبير بانوراما أنفا — حفل عشاء فاخر',
      en: 'Anfa Grand Panorama — Black-Tie Gala Staging',
    },
    location: {
      fr: 'Casablanca · 220 convives',
      ar: 'الدار البيضاء · 220 ضيفاً',
      en: 'Casablanca · 220 guests',
    },
    summary: {
      fr: 'Métamorphose d’un plateau architectural brut en salle de gala chaleureuse avec lustre monumental, tables dressées et compositions florales dorées.',
      ar: 'تحويل قاعة معمارية فارغة إلى فضاء احتفالي متكامل بثريا مركزية وطاولات مجهزة وتنسيقات زهور ذهبية.',
      en: 'Transforming a raw architectural hall into an atmospheric gala room with monumental chandeliers, linen banquets, and sculpted florals.',
    },
    highlights: {
      fr: ['Lustre central & éclairage d’ambiance', 'Compositions florales blanches & or', 'Service banquet 4 temps'],
      ar: ['ثريا مركزية وإضاءة دافئة', 'تنسيقات زهور بيضاء وذهبية', 'خدمة مأدبة فاخرة'],
      en: ['Monumental chandelier rigging', 'Ivory & gold floral centerpieces', 'Four-course plated service'],
    },
  },
  {
    id: 'villa-courtyard',
    aspectClass: 'aspect-[16/10] max-h-[580px]',
    beforeImage: '/src/assets/images/venue_before_villa_1796312316948.jpg',
    afterImage: '/src/assets/images/event_wedding_palace_1796311612642.jpg',
    title: {
      fr: 'Patio de la Villa Anfa — Mariage Haute Couture',
      ar: 'فناء فيلا أنفا — حفل زفاف راقٍ',
      en: 'Villa Anfa Courtyard — Haute Couture Wedding',
    },
    location: {
      fr: 'Anfa Supérieur · 180 convives',
      ar: 'أنفا العليا · 180 ضيفاً',
      en: 'Upper Anfa · 180 guests',
    },
    summary: {
      fr: 'Habillage complet du patio en zellige par des drapés de soie ivoire sur toute la hauteur, chandeliers en laiton et longues tables impériales fleuries.',
      ar: 'تزيين الفناء التقليدي بستائر حريرية بيضاء وشمعدانات نحاسية وطاولات ملكية مكسوة بالورود.',
      en: 'Dressing the traditional zellige courtyard with full-height ivory silk drapery, brass tapers, and floral banquet tables.',
    },
    highlights: {
      fr: ['Drapés soie ivoire sous arcades', 'Chemins de roses & bougies dorées', 'Assises dorées & cristallerie'],
      ar: ['ستائر حريرية تحت الأقواس', 'ممرات ورود وشموع ذهبية', 'كراسي ذهبية وأواني كريستال'],
      en: ['Full-height ivory silk drapery', 'White rose runners & brass tapers', 'Gold chairs & crystal stemware'],
    },
  },
];

export const BeforeAfterGallerySection: React.FC = () => {
  const { language, t, navigate } = useApp();
  const [selectedPairIndex, setSelectedPairIndex] = useState(0);
  const [position, setPosition] = useState(52);
  const [isDragging, setIsDragging] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const pair = TRANSFORMATION_PAIRS[selectedPairIndex];

  const updateFromClientX = (clientX: number) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const rawPct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.max(2, Math.min(98, rawPct)));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      setIsDragging(false);
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPosition((p) => Math.max(2, p - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPosition((p) => Math.min(98, p + 5));
    }
  };

  const handleSelectPair = (idx: number) => {
    setSelectedPairIndex(idx);
    setPosition(52);
  };

  const transitionClass = isDragging
    ? 'transition-none'
    : 'transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]';

  return (
    <section className="py-16 lg:py-22 bg-[#F5F6FA] border-b border-[#101A35]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header & Pair Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold tracking-widest text-[#B68A35] uppercase">
              {t.home.beforeAfter.kicker}
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#101A35] text-balance">
              {t.home.beforeAfter.title}
            </h2>
            <p className="text-sm sm:text-base text-[#171717]/75">
              {t.home.beforeAfter.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 bg-white p-1.5 rounded-lg border border-[#101A35]/10 self-start lg:self-auto">
            {TRANSFORMATION_PAIRS.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectPair(idx)}
                className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  selectedPairIndex === idx
                    ? 'bg-[#101A35] text-white'
                    : 'text-[#171717]/75 hover:text-[#101A35]'
                }`}
              >
                {item.title[language].split('—')[0].trim()}
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Before & After Comparison Stage */}
        <div className="bg-white p-3 sm:p-4 rounded-2xl border border-[#101A35]/12 shadow-sm space-y-4">
          <div
            ref={stageRef}
            dir="ltr"
            role="slider"
            tabIndex={0}
            aria-label={t.home.beforeAfter.sliderLabel}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(position)}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={handleKeyDown}
            className={`relative w-full ${pair.aspectClass} rounded-xl overflow-hidden bg-[#101A35] select-none touch-none cursor-ew-resize focus-visible:outline-2 focus-visible:outline-[#D6A84F]`}
          >
            {/* Base Layer: AFTER (Decorated by EVENT PRO) */}
            <ImageWithFallback
              src={pair.afterImage}
              alt={`${pair.title[language]} — ${t.home.beforeAfter.afterLabel}`}
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />

            {/* Top Clipped Layer: BEFORE (Raw Empty Venue) */}
            <div
              className={`absolute inset-0 ${transitionClass}`}
              style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
            >
              <ImageWithFallback
                src={pair.beforeImage}
                alt={`${pair.title[language]} — ${t.home.beforeAfter.beforeLabel}`}
                className="w-full h-full object-cover pointer-events-none"
              />
            </div>

            {/* Subtle Corner Labels */}
            <div
              className={`pointer-events-none absolute top-4 left-4 z-10 px-3 py-1.5 rounded bg-[#171717]/80 text-white text-xs font-semibold tracking-wide transition-opacity duration-200 ${
                position < 16 ? 'opacity-0' : 'opacity-100'
              }`}
            >
              {t.home.beforeAfter.beforeLabel}
            </div>

            <div
              className={`pointer-events-none absolute top-4 right-4 z-10 px-3 py-1.5 rounded bg-[#101A35]/90 border border-[#D6A84F]/40 text-white text-xs font-semibold tracking-wide transition-opacity duration-200 ${
                position > 84 ? 'opacity-0' : 'opacity-100'
              }`}
            >
              {t.home.beforeAfter.afterLabel}
            </div>

            {/* Golden Reveal Line & Interactive Handle */}
            <div
              className={`pointer-events-none absolute inset-y-0 z-20 -translate-x-1/2 ${transitionClass}`}
              style={{ left: `${position}%` }}
            >
              <div className="h-full w-0.5 bg-[#D6A84F] shadow-[0_0_24px_4px_rgba(214,168,79,0.65)]" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-[#101A35] border-2 border-[#D6A84F] text-[#D6A84F] shadow-xl flex items-center justify-center">
                <MoveHorizontal className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Preset Controls + Transformation Details */}
          <div className="px-2 pb-2 pt-1 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#B68A35]">
                <span>{pair.location[language]}</span>
                {pair.highlights[language].map((h) => (
                  <React.Fragment key={h}>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#171717]/70 font-medium">{h}</span>
                  </React.Fragment>
                ))}
              </div>
              <h3 className="font-display text-2xl font-bold text-[#101A35]">
                {pair.title[language]}
              </h3>
              <p className="text-sm text-[#171717]/75 leading-relaxed">{pair.summary[language]}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <div className="flex items-center gap-1 p-1 rounded-md bg-[#F5F6FA] border border-[#101A35]/10">
                <button
                  type="button"
                  onClick={() => setPosition(92)}
                  className="px-3 py-1.5 rounded text-xs font-semibold text-[#101A35] hover:bg-white cursor-pointer"
                >
                  {t.home.beforeAfter.presetBefore}
                </button>
                <button
                  type="button"
                  onClick={() => setPosition(50)}
                  className="px-3 py-1.5 rounded text-xs font-semibold text-[#101A35] hover:bg-white cursor-pointer"
                >
                  50 / 50
                </button>
                <button
                  type="button"
                  onClick={() => setPosition(8)}
                  className="px-3 py-1.5 rounded text-xs font-semibold text-[#101A35] hover:bg-white cursor-pointer"
                >
                  {t.home.beforeAfter.presetAfter}
                </button>
              </div>

              <button
                type="button"
                onClick={() =>
                  navigate(
                    `/organiser?service=${encodeURIComponent('Décoration & scénographie')}&venue=${encodeURIComponent(pair.title[language])}`,
                  )
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#101A35] text-white text-xs sm:text-sm font-semibold hover:bg-[#D6A84F] hover:text-[#101A35] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>{t.home.beforeAfter.cta}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
