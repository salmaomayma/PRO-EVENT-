import React, { useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { EventItem } from '../shared/types';
import { useApp } from '../context/AppContext';
import { CATEGORY_LABELS, EVENT_CATEGORIES } from '../i18n/translations';
import { EventCard } from '../components/EventCard';

export const EventsPage: React.FC = () => {
  const { language, t, route } = useApp();

  const initialParams = useMemo(() => new URLSearchParams(route.split('?')[1] || ''), [route]);

  const [keyword, setKeyword] = useState(initialParams.get('q') || '');
  const [category, setCategory] = useState(initialParams.get('category') || 'all');
  const [city, setCity] = useState(initialParams.get('city') || 'all');
  const [dateFrom, setDateFrom] = useState(initialParams.get('date') || '');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('popularity');
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [visibleCount, setVisibleCount] = useState(6);

  useEffect(() => {
    const params = new URLSearchParams(route.split('?')[1] || '');
    if (params.get('category')) setCategory(params.get('category') || 'all');
    if (params.get('city')) setCity(params.get('city') || 'all');
    if (params.get('date')) setDateFrom(params.get('date') || '');
  }, [route]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('q', keyword.trim());
    if (category !== 'all') params.set('category', category);
    if (city !== 'all') params.set('city', city);
    if (dateFrom) params.set('dateFrom', dateFrom);
    if (maxPrice) params.set('maxPrice', maxPrice);
    params.set('sort', sort);

    fetch(`/api/events?${params.toString()}`)
      .then((r) => r.json())
      .then((data) => {
        setEvents(data.events || []);
        setVisibleCount(6);
      })
      .finally(() => setLoading(false));
  }, [keyword, category, city, dateFrom, maxPrice, sort]);

  const resetFilters = () => {
    setKeyword('');
    setCategory('all');
    setCity('all');
    setDateFrom('');
    setMaxPrice('');
    setSort('popularity');
  };

  const visibleEvents = events.slice(0, visibleCount);

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <section className="bg-[#101A35] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <h1 className="font-display text-3xl sm:text-5xl font-bold">{t.catalog.title}</h1>
          <p className="text-sm sm:text-base text-white/80 max-w-2xl">{t.catalog.subtitle}</p>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="bg-[#F5F6FA] border-b border-[#101A35]/10 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
            <div className="lg:col-span-2 relative">
              <Search className="w-4 h-4 text-[#171717]/50 absolute top-3.5 start-3.5" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder={t.catalog.keywordPlaceholder}
                className="w-full h-11 ps-10 pe-3 rounded-md bg-white border border-[#101A35]/15 text-sm focus:outline-none focus:border-[#D6A84F]"
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-11 px-3 rounded-md bg-white border border-[#101A35]/15 text-sm focus:outline-none focus:border-[#D6A84F]"
            >
              <option value="all">{t.catalog.allCategories}</option>
              {EVENT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {CATEGORY_LABELS[language][cat]}
                </option>
              ))}
            </select>

            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="h-11 px-3 rounded-md bg-white border border-[#101A35]/15 text-sm focus:outline-none focus:border-[#D6A84F]"
            >
              <option value="all">{t.catalog.allCities}</option>
              <option value="Casablanca">Casablanca</option>
              <option value="Rabat">Rabat</option>
              <option value="Marrakech">Marrakech</option>
            </select>

            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              aria-label={t.catalog.dateFrom}
              className="h-11 px-3 rounded-md bg-white border border-[#101A35]/15 text-sm focus:outline-none focus:border-[#D6A84F]"
            />

            <input
              type="number"
              min={0}
              step={100}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder={t.catalog.maxBudget}
              className="h-11 px-3 rounded-md bg-white border border-[#101A35]/15 text-sm focus:outline-none focus:border-[#D6A84F]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
            <span className="text-[#171717]/70 tabular-nums">
              {events.length} événement(s)
            </span>

            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-[#101A35]">{t.catalog.sortBy}</label>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="h-9 px-3 rounded-md bg-white border border-[#101A35]/15 text-xs font-medium"
              >
                <option value="popularity">{t.catalog.sortPopularity}</option>
                <option value="date_asc">{t.catalog.sortDate}</option>
                <option value="price_asc">{t.catalog.sortPriceAsc}</option>
                <option value="price_desc">{t.catalog.sortPriceDesc}</option>
              </select>

              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-[#B68A35] hover:text-[#101A35] cursor-pointer"
              >
                {t.catalog.reset}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Grid */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-96 rounded-xl bg-[#F5F6FA] border border-[#101A35]/10 animate-pulse" />
              ))}
            </div>
          ) : visibleEvents.length === 0 ? (
            <div className="py-20 text-center space-y-4 bg-[#F5F6FA] rounded-xl border border-[#101A35]/10">
              <p className="text-base text-[#171717]/75">{t.catalog.noResults}</p>
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2.5 rounded-md bg-[#101A35] text-white text-sm font-semibold cursor-pointer"
              >
                {t.catalog.reset}
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {visibleEvents.map((evt) => (
                  <EventCard key={evt.id} event={evt} actionLabel={t.catalog.reserve} />
                ))}
              </div>

              {visibleCount < events.length && (
                <div className="mt-10 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((prev) => prev + 6)}
                    className="px-6 py-3 rounded-md border border-[#101A35]/20 bg-white text-[#101A35] text-sm font-semibold hover:bg-[#F5F6FA] transition-colors cursor-pointer"
                  >
                    {t.catalog.loadMore}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
};
