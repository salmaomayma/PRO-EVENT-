import React, { useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SERVICE_OFFERINGS } from '../data/servicesData';
import { CATEGORY_LABELS, EVENT_CATEGORIES } from '../i18n/translations';
import type { QuoteRequest } from '../shared/types';

export const OrganizePage: React.FC = () => {
  const { language, t, route, user } = useApp();

  const { preselectedService, preselectedVenue } = useMemo(() => {
    const params = new URLSearchParams(route.split('?')[1] || '');
    return {
      preselectedService: params.get('service') || '',
      preselectedVenue: params.get('venue') || '',
    };
  }, [route]);

  const [fullName, setFullName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [eventType, setEventType] = useState<string>('Événements professionnels');
  const [desiredDate, setDesiredDate] = useState('');
  const [guestCount, setGuestCount] = useState('120');
  const [city, setCity] = useState('Casablanca');
  const [desiredVenue, setDesiredVenue] = useState(preselectedVenue);
  const [estimatedBudgetMad, setEstimatedBudgetMad] = useState('80000');
  const [selectedServices, setSelectedServices] = useState<string[]>(
    preselectedService ? [preselectedService] : ['Organisation complète'],
  );
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedQuote, setSubmittedQuote] = useState<QuoteRequest | null>(null);

  const toggleService = (serviceTitle: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceTitle) ? prev.filter((s) => s !== serviceTitle) : [...prev, serviceTitle],
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          eventType,
          desiredDate,
          guestCount: Number(guestCount),
          city,
          desiredVenue,
          estimatedBudgetMad: Number(estimatedBudgetMad),
          services: selectedServices,
          description,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Envoi impossible.');
      setSubmittedQuote(data.quote);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la soumission.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#101A35] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <h1 className="font-display text-3xl sm:text-5xl font-bold">{t.organize.title}</h1>
          <p className="text-sm sm:text-base text-white/80 max-w-2xl">{t.organize.subtitle}</p>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {submittedQuote ? (
            <div className="p-8 rounded-xl bg-[#F5F6FA] border border-[#101A35]/15 space-y-5 text-center">
              <CheckCircle2 className="w-12 h-12 text-emerald-700 mx-auto" />
              <div className="space-y-2">
                <h2 className="font-display text-3xl font-bold text-[#101A35]">{t.organize.successTitle}</h2>
                <p className="text-sm font-semibold text-[#B68A35]">
                  {t.organize.successRef}: <span className="font-mono">{submittedQuote.reference}</span>
                </p>
                <p className="text-sm text-[#171717]/75 max-w-lg mx-auto">{t.organize.successBody}</p>
              </div>
              <button
                type="button"
                onClick={() => setSubmittedQuote(null)}
                className="px-6 py-3 rounded-md bg-[#101A35] text-white text-sm font-semibold cursor-pointer"
              >
                {t.organize.newQuoteBtn}
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="p-6 sm:p-8 rounded-xl bg-white border border-[#101A35]/15 shadow-sm space-y-6"
            >
              {error && (
                <div className="p-3 rounded-md bg-red-50 border border-red-200 text-sm text-red-800">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#101A35] mb-1.5">
                    {t.organize.fullName}
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-md border border-[#101A35]/20 text-sm focus:outline-none focus:border-[#D6A84F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#101A35] mb-1.5">
                    {t.organize.email}
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-md border border-[#101A35]/20 text-sm focus:outline-none focus:border-[#D6A84F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#101A35] mb-1.5">
                    {t.organize.phone}
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+212 6 ..."
                    className="w-full h-11 px-3.5 rounded-md border border-[#101A35]/20 text-sm focus:outline-none focus:border-[#D6A84F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#101A35] mb-1.5">
                    {t.organize.eventType}
                  </label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-md border border-[#101A35]/20 bg-white text-sm focus:outline-none focus:border-[#D6A84F]"
                  >
                    {EVENT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {CATEGORY_LABELS[language][cat]}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#101A35] mb-1.5">
                    {t.organize.desiredDate}
                  </label>
                  <input
                    type="date"
                    required
                    value={desiredDate}
                    onChange={(e) => setDesiredDate(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-md border border-[#101A35]/20 text-sm focus:outline-none focus:border-[#D6A84F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#101A35] mb-1.5">
                    {t.organize.guestCount}
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={50000}
                    required
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-md border border-[#101A35]/20 text-sm tabular-nums focus:outline-none focus:border-[#D6A84F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#101A35] mb-1.5">
                    {t.organize.city}
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-md border border-[#101A35]/20 text-sm focus:outline-none focus:border-[#D6A84F]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#101A35] mb-1.5">
                    {t.organize.desiredVenue}
                  </label>
                  <input
                    type="text"
                    value={desiredVenue}
                    onChange={(e) => setDesiredVenue(e.target.value)}
                    placeholder="Villa, hôtel, auditorium, domaine..."
                    className="w-full h-11 px-3.5 rounded-md border border-[#101A35]/20 text-sm focus:outline-none focus:border-[#D6A84F]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#101A35] mb-1.5">
                  {t.organize.budget}
                </label>
                <input
                  type="number"
                  min={0}
                  step={1000}
                  required
                  value={estimatedBudgetMad}
                  onChange={(e) => setEstimatedBudgetMad(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-md border border-[#101A35]/20 text-sm tabular-nums focus:outline-none focus:border-[#D6A84F]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#101A35] mb-2">
                  {t.organize.servicesLabel}
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {SERVICE_OFFERINGS.map((srv) => {
                    const label = srv.title[language];
                    const checked = selectedServices.includes(srv.title.fr) || selectedServices.includes(label);
                    return (
                      <label
                        key={srv.id}
                        className={`flex items-center gap-2.5 p-3 rounded-md border text-xs font-medium cursor-pointer transition-colors ${
                          checked
                            ? 'border-[#D6A84F] bg-[#D6A84F]/10 text-[#101A35]'
                            : 'border-[#101A35]/15 bg-[#F5F6FA] text-[#171717]/80'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleService(srv.title.fr)}
                          className="accent-[#101A35]"
                        />
                        <span>{label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#101A35] mb-1.5">
                  {t.organize.description}
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Précisez vos attentes, ambiance souhaitée, horaires et contraintes techniques..."
                  className="w-full p-3.5 rounded-md border border-[#101A35]/20 text-sm focus:outline-none focus:border-[#D6A84F]"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto px-8 py-3.5 rounded-md bg-[#101A35] text-white text-sm font-bold hover:bg-[#D6A84F] hover:text-[#101A35] transition-colors cursor-pointer"
              >
                {submitting ? '...' : t.organize.submitBtn}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};
