import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, CheckCircle2, Search, Star } from 'lucide-react';
import type { EventCategory, EventItem, Testimonial } from '../shared/types';
import { useApp } from '../context/AppContext';
import { CATEGORY_LABELS, EVENT_CATEGORIES } from '../i18n/translations';
import { EventCard } from '../components/EventCard';
import { ImageWithFallback } from '../components/ImageWithFallback';
import { StatsSection } from '../components/StatsSection';
import { VenuesCarouselSection } from '../components/VenuesCarouselSection';
import { BeforeAfterGallerySection } from '../components/BeforeAfterGallerySection';
import { EventTimelineSection } from '../components/EventTimelineSection';

export const HomePage: React.FC = () => {
  const { language, t, navigate } = useApp();
  const [events, setEvents] = useState<EventItem[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  // Hero search state
  const [searchCategory, setSearchCategory] = useState<string>('all');
  const [searchCity, setSearchCity] = useState<string>('all');
  const [searchDate, setSearchDate] = useState<string>('');

  // Newsletter state
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'loading' | 'success' | 'already' | 'error'>('idle');
  const [newsletterMsg, setNewsletterMsg] = useState('');

  useEffect(() => {
    Promise.all([
      fetch('/api/events?sort=popularity').then((r) => r.json()),
      fetch('/api/testimonials').then((r) => r.json()),
    ])
      .then(([evtData, testData]) => {
        setEvents((evtData.events || []).slice(0, 6));
        setTestimonials(testData.testimonials || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchCategory !== 'all') params.set('category', searchCategory);
    if (searchCity !== 'all') params.set('city', searchCity);
    if (searchDate) params.set('date', searchDate);
    const qs = params.toString();
    navigate(qs ? `/evenements?${qs}` : '/evenements');
  };

  const handleNewsletter = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterStatus('loading');
    setNewsletterMsg('');
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail, language }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erreur');
      if (data.alreadySubscribed) {
        setNewsletterStatus('already');
        setNewsletterMsg(t.home.newsletterAlready);
      } else {
        setNewsletterStatus('success');
        setNewsletterMsg(t.home.newsletterSuccess);
        setNewsletterEmail('');
      }
    } catch (err) {
      setNewsletterStatus('error');
      setNewsletterMsg(err instanceof Error ? err.message : 'Erreur');
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-[#101A35] text-white overflow-hidden">
        <div className="absolute inset-0">
          <ImageWithFallback
            src="/src/assets/images/hero_casablanca_gala_1796311611519.jpg"
            alt="Événement prestigieux EVENT PRO à Casablanca"
            className="w-full h-full object-cover opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101A35] via-[#101A35]/70 to-[#101A35]/40" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 lg:pt-24 lg:pb-24">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="max-w-3xl space-y-6"
          >
            <p className="text-xs sm:text-sm font-semibold tracking-widest text-[#D6A84F] uppercase">
              {t.hero.location} · {t.slogan}
            </p>

            <h1
              className="font-display font-bold text-white leading-[1.08] text-balance"
              style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.85rem)' }}
            >
              {t.hero.title}
            </h1>

            <p className="text-base sm:text-lg text-white/85 leading-relaxed max-w-2xl">
              {t.hero.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => navigate('/evenements')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md bg-[#D6A84F] text-[#101A35] text-sm font-bold hover:bg-[#e0b869] transition-colors cursor-pointer"
              >
                <span>{t.hero.ctaDiscover}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/organiser')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-md border border-white/35 bg-white/10 text-white text-sm font-semibold hover:bg-white/20 transition-colors cursor-pointer"
              >
                <span>{t.hero.ctaOrganize}</span>
              </button>
            </div>
          </motion.div>

          {/* Integrated Search Bar */}
          <form
            onSubmit={handleHeroSearch}
            className="mt-12 bg-white text-[#171717] rounded-xl p-4 sm:p-5 shadow-xl border border-[#101A35]/10 grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="block text-xs font-semibold text-[#101A35] mb-1.5">{t.hero.searchType}</label>
              <select
                value={searchCategory}
                onChange={(e) => setSearchCategory(e.target.value)}
                className="w-full h-11 px-3 rounded-md border border-[#101A35]/20 bg-[#F5F6FA] text-sm focus:outline-none focus:border-[#D6A84F]"
              >
                <option value="all">{t.hero.allTypes}</option>
                {EVENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {CATEGORY_LABELS[language][cat]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#101A35] mb-1.5">{t.hero.searchCity}</label>
              <select
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
                className="w-full h-11 px-3 rounded-md border border-[#101A35]/20 bg-[#F5F6FA] text-sm focus:outline-none focus:border-[#D6A84F]"
              >
                <option value="all">{t.hero.allCities}</option>
                <option value="Casablanca">Casablanca</option>
                <option value="Rabat">Rabat</option>
                <option value="Marrakech">Marrakech</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#101A35] mb-1.5">{t.hero.searchDate}</label>
              <input
                type="date"
                value={searchDate}
                onChange={(e) => setSearchDate(e.target.value)}
                className="w-full h-11 px-3 rounded-md border border-[#101A35]/20 bg-[#F5F6FA] text-sm focus:outline-none focus:border-[#D6A84F]"
              />
            </div>

            <button
              type="submit"
              className="h-11 px-5 rounded-md bg-[#101A35] text-white text-sm font-semibold hover:bg-[#19284F] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4 text-[#D6A84F]" />
              <span>{t.hero.searchBtn}</span>
            </button>
          </form>
        </div>
      </section>

      {/* Categories Strip */}
      <section className="bg-[#F5F6FA] border-b border-[#101A35]/10 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <h2 className="text-sm font-semibold text-[#101A35] tracking-wide">{t.home.categoriesTitle}</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {EVENT_CATEGORIES.map((cat: EventCategory) => (
              <button
                key={cat}
                type="button"
                onClick={() => navigate(`/evenements?category=${encodeURIComponent(cat)}`)}
                className="px-3.5 py-2 rounded-md bg-white border border-[#101A35]/12 text-xs sm:text-sm font-medium text-[#101A35] hover:border-[#D6A84F] hover:bg-[#101A35] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
              >
                {CATEGORY_LABELS[language][cat]}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Events */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#101A35]">
                {t.home.popularTitle}
              </h2>
              <p className="text-sm sm:text-base text-[#171717]/75 max-w-xl">{t.home.popularSubtitle}</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/evenements')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101A35] hover:text-[#B68A35] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.home.viewAllEvents}</span>
              <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-96 rounded-xl bg-[#F5F6FA] border border-[#101A35]/10 animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((evt) => (
                <EventCard key={evt.id} event={evt} actionLabel={t.home.viewDetails} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Horizontal Reception Venues Carousel */}
      <VenuesCarouselSection />

      {/* Interactive Before & After Transformation Gallery */}
      <BeforeAfterGallerySection />

      {/* Why Choose EVENT PRO */}
      <section className="py-16 lg:py-20 bg-[#F5F6FA] border-y border-[#101A35]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12 space-y-2">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#101A35]">
              {t.home.whyTitle}
            </h2>
            <p className="text-base text-[#171717]/75">{t.home.whySubtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {t.home.whyItems.map((item, idx) => (
              <div
                key={item.title}
                className="bg-white p-6 rounded-xl border border-[#101A35]/10 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-[#B68A35] tabular-nums">
                    0{idx + 1}.
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-[#D6A84F]" />
                </div>
                <h3 className="text-lg font-bold text-[#101A35]">{item.title}</h3>
                <p className="text-sm text-[#171717]/75 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Chronological Event Timeline */}
      <EventTimelineSection />

      {/* Premium Black & White Animated Statistics Section */}
      <StatsSection />

      {/* Client Testimonials (Demo clearly identified) */}
      <section className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="space-y-2">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#101A35]">
                {t.home.testimonialsTitle}
              </h2>
              <p className="text-xs font-medium text-[#171717]/60">{t.home.testimonialsNotice}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((item) => {
              const comment =
                language === 'ar'
                  ? item.commentAr || item.comment
                  : language === 'en'
                    ? item.commentEn || item.comment
                    : item.comment;
              return (
                <div
                  key={item.id}
                  className="p-6 rounded-xl bg-[#F5F6FA] border border-[#101A35]/10 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 text-[#D6A84F]" aria-label={`${item.rating}/5`}>
                        {Array.from({ length: item.rating }).map((_, idx) => (
                          <Star key={idx} className="w-4 h-4 fill-[#D6A84F]" />
                        ))}
                      </div>
                      {item.isDemoExample && (
                        <span className="text-[11px] font-medium text-[#171717]/55">
                          {t.home.demoLabel}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#171717]/85 leading-relaxed">“{comment}”</p>
                  </div>

                  <div className="pt-3 border-t border-[#101A35]/10">
                    <p className="text-sm font-bold text-[#101A35]">{item.authorName}</p>
                    <p className="text-xs text-[#171717]/65">
                      {item.authorRole}
                      {item.company ? ` · ${item.company}` : ''}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Newsletter Section */}
      <section className="py-16 bg-[#101A35] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
            {t.home.newsletterTitle}
          </h2>
          <p className="text-sm sm:text-base text-white/80 max-w-2xl mx-auto">
            {t.home.newsletterSubtitle}
          </p>

          <form
            onSubmit={handleNewsletter}
            className="max-w-xl mx-auto flex flex-col sm:flex-row gap-3"
          >
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder={t.home.newsletterPlaceholder}
              className="flex-1 h-12 px-4 rounded-md bg-white text-[#171717] text-sm focus:outline-none focus:ring-2 focus:ring-[#D6A84F]"
            />
            <button
              type="submit"
              disabled={newsletterStatus === 'loading'}
              className="h-12 px-6 rounded-md bg-[#D6A84F] text-[#101A35] text-sm font-bold hover:bg-[#e0b869] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.home.newsletterBtn}
            </button>
          </form>

          {newsletterMsg && (
            <p
              className={`text-sm font-medium ${
                newsletterStatus === 'error' ? 'text-red-300' : 'text-[#D6A84F]'
              }`}
            >
              {newsletterMsg}
            </p>
          )}
        </div>
      </section>
    </div>
  );
};
