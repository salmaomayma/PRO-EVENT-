import React, { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, CheckCircle2, Clock, CreditCard, MapPin, ShieldCheck, Users } from 'lucide-react';
import type { Booking, EventItem, PaymentMethod } from '../shared/types';
import { useApp } from '../context/AppContext';
import { CATEGORY_LABELS } from '../i18n/translations';
import { ImageWithFallback } from '../components/ImageWithFallback';

interface EventDetailPageProps {
  slug: string;
}

export const EventDetailPage: React.FC<EventDetailPageProps> = ({ slug }) => {
  const { language, t, navigate, user, authFetch, openAuthModal } = useApp();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);

  // Booking form state
  const [ticketTypeId, setTicketTypeId] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [participantName, setParticipantName] = useState(user?.name || '');
  const [participantEmail, setParticipantEmail] = useState(user?.email || '');
  const [participantPhone, setParticipantPhone] = useState(user?.phone || '');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card_cmi');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [gatewayConfigured, setGatewayConfigured] = useState(false);

  useEffect(() => {
    setLoading(true);
    setConfirmedBooking(null);
    fetch(`/api/events/${encodeURIComponent(slug)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.event) {
          setEvent(data.event);
          setTicketTypeId(data.event.ticketTypes?.[0]?.id || '');
        } else {
          setEvent(null);
        }
      })
      .finally(() => setLoading(false));
  }, [slug]);

  useEffect(() => {
    if (user) {
      if (!participantName) setParticipantName(user.name);
      if (!participantEmail) setParticipantEmail(user.email);
      if (!participantPhone && user.phone) setParticipantPhone(user.phone);
    }
  }, [user, participantName, participantEmail, participantPhone]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="h-96 rounded-xl bg-[#F5F6FA] animate-pulse" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-[#101A35]">Événement introuvable</h1>
        <button
          type="button"
          onClick={() => navigate('/evenements')}
          className="px-5 py-2.5 rounded-md bg-[#101A35] text-white text-sm font-semibold cursor-pointer"
        >
          {t.detail.back}
        </button>
      </div>
    );
  }

  const title =
    language === 'ar' ? event.titleAr || event.title : language === 'en' ? event.titleEn || event.title : event.title;
  const fullDesc =
    language === 'ar'
      ? event.fullDescAr || event.fullDesc
      : language === 'en'
        ? event.fullDescEn || event.fullDesc
        : event.fullDesc;
  const conditions =
    language === 'ar'
      ? event.conditionsAr || event.conditions
      : language === 'en'
        ? event.conditionsEn || event.conditions
        : event.conditions;

  const selectedTicket = event.ticketTypes.find((tt) => tt.id === ticketTypeId) || event.ticketTypes[0];
  const unitPrice = selectedTicket?.priceMad ?? event.priceMad;
  const maxBookable = Math.min(20, Math.max(0, event.availableSeats));
  const totalAmount = unitPrice * quantity;

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await authFetch('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          eventId: event.id,
          ticketTypeId: selectedTicket?.id,
          quantity,
          participantName,
          participantEmail,
          participantPhone,
          paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Réservation impossible.');
      setConfirmedBooking(data.booking);
      setGatewayConfigured(Boolean(data.gatewayConfigured));
      setEvent((prev) => (prev ? { ...prev, availableSeats: data.availableSeats } : prev));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de la réservation.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white min-h-screen py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <button
          type="button"
          onClick={() => navigate('/evenements')}
          className="inline-flex items-center gap-2 text-sm font-medium text-[#101A35] hover:text-[#B68A35] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          <span>{t.detail.back}</span>
        </button>

        {/* Title & Metadata Header */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#B68A35]">
            <span>{CATEGORY_LABELS[language][event.category]}</span>
            <span aria-hidden="true">·</span>
            <span>{event.city}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{event.date}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {event.time} – {event.endTime}
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#101A35] text-balance">
            {title}
          </h1>
        </div>

        {/* Main 2-column layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left column: Gallery + Info */}
          <div className="lg:col-span-7 space-y-8">
            {/* Gallery */}
            <div className="space-y-3">
              <div className="aspect-[16/10] rounded-xl overflow-hidden bg-[#F5F6FA] border border-[#101A35]/10">
                <ImageWithFallback
                  src={event.images[activeImage] || event.images[0]}
                  alt={title}
                  fallbackTitle={title}
                  className="w-full h-full object-cover"
                />
              </div>
              {event.images.length > 1 && (
                <div className="flex items-center gap-3">
                  {event.images.map((img, idx) => (
                    <button
                      key={img + idx}
                      type="button"
                      onClick={() => setActiveImage(idx)}
                      className={`w-24 h-16 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                        activeImage === idx ? 'border-[#D6A84F]' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <ImageWithFallback src={img} alt={`${title} ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Key Quick Specs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 rounded-xl bg-[#F5F6FA] border border-[#101A35]/10">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#171717]/60">
                  <Calendar className="w-3.5 h-3.5 text-[#D6A84F]" />
                  Date
                </span>
                <p className="text-sm font-bold text-[#101A35] tabular-nums">{event.date}</p>
              </div>
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#171717]/60">
                  <Clock className="w-3.5 h-3.5 text-[#D6A84F]" />
                  Horaires
                </span>
                <p className="text-sm font-bold text-[#101A35] tabular-nums">
                  {event.time} – {event.endTime}
                </p>
              </div>
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#171717]/60">
                  <Users className="w-3.5 h-3.5 text-[#D6A84F]" />
                  Disponibilité
                </span>
                <p className="text-sm font-bold text-[#101A35] tabular-nums">
                  {event.availableSeats} / {event.totalSeats}
                </p>
              </div>
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#171717]/60">
                  <MapPin className="w-3.5 h-3.5 text-[#D6A84F]" />
                  Ville
                </span>
                <p className="text-sm font-bold text-[#101A35]">{event.city}</p>
              </div>
            </div>

            {/* Full description */}
            <div className="space-y-3">
              <h2 className="font-display text-2xl font-bold text-[#101A35]">{t.detail.aboutEvent}</h2>
              <p className="text-base text-[#171717]/80 leading-relaxed">{fullDesc}</p>
            </div>

            {/* Detailed Schedule */}
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#101A35]">{t.detail.program}</h2>
              <div className="divide-y divide-[#101A35]/10 border border-[#101A35]/10 rounded-xl bg-white">
                {event.schedule.map((slot, idx) => {
                  const slotTitle =
                    language === 'ar'
                      ? slot.titleAr || slot.title
                      : language === 'en'
                        ? slot.titleEn || slot.title
                        : slot.title;
                  return (
                    <div key={idx} className="p-4 flex items-center gap-4">
                      <span className="font-mono text-sm font-semibold text-[#B68A35] tabular-nums w-16 shrink-0">
                        {slot.time}
                      </span>
                      <span className="text-sm font-medium text-[#101A35]">{slotTitle}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Venue & Geographic Map */}
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#101A35]">{t.detail.locationTitle}</h2>
              <div className="p-5 rounded-xl border border-[#101A35]/10 bg-[#F5F6FA] space-y-4">
                <div>
                  <p className="text-base font-bold text-[#101A35]">{event.venue}</p>
                  <p className="text-sm text-[#171717]/75">{event.address}</p>
                </div>
                {event.mapQuery ? (
                  <div className="rounded-lg overflow-hidden border border-[#101A35]/10 bg-white h-64">
                    <iframe
                      title={event.venue}
                      src={`https://maps.google.com/maps?q=${encodeURIComponent(event.mapQuery)}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
                      className="w-full h-full border-0"
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="h-40 rounded-lg border border-dashed border-[#101A35]/20 flex items-center justify-center text-sm text-[#171717]/60">
                    {event.address}
                  </div>
                )}
              </div>
            </div>

            {/* Organizer & Conditions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="p-5 rounded-xl border border-[#101A35]/10 space-y-2">
                <h3 className="text-sm font-bold text-[#101A35]">{t.detail.organizerTitle}</h3>
                <p className="text-base font-semibold text-[#B68A35]">{event.organizer}</p>
                <p className="text-sm text-[#171717]/75">{event.organizerDesc}</p>
              </div>
              <div className="p-5 rounded-xl border border-[#101A35]/10 space-y-2">
                <h3 className="text-sm font-bold text-[#101A35]">{t.detail.conditionsTitle}</h3>
                <p className="text-sm text-[#171717]/75 leading-relaxed">{conditions}</p>
              </div>
            </div>
          </div>

          {/* Right column: Sticky Booking Module */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24">
            <div className="bg-white rounded-xl border border-[#101A35]/15 shadow-lg overflow-hidden">
              <div className="bg-[#101A35] text-white px-6 py-5 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-2xl font-bold">{t.detail.bookingTitle}</h2>
                  <p className="text-xs text-[#D6A84F] tabular-nums">
                    {event.availableSeats} {t.detail.remaining}
                  </p>
                </div>
                <span className="text-xl font-bold text-white tabular-nums">
                  {unitPrice.toLocaleString()} MAD
                </span>
              </div>

              {confirmedBooking ? (
                <div className="p-6 space-y-5">
                  <div className="flex items-start gap-3 p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700 mt-0.5 shrink-0" />
                    <div className="space-y-1">
                      <p className="font-bold text-sm">{t.detail.bookingConfirmedTitle}</p>
                      <p className="text-xs">
                        {t.detail.bookingNumber}:{' '}
                        <span className="font-mono font-bold">{confirmedBooking.bookingNumber}</span>
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 text-sm border border-[#101A35]/10 rounded-lg p-4 bg-[#F5F6FA]">
                    <div className="flex justify-between">
                      <span className="text-[#171717]/70">{t.detail.ticketType}</span>
                      <span className="font-semibold text-[#101A35]">{confirmedBooking.ticketTypeName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#171717]/70">{t.detail.quantity}</span>
                      <span className="font-semibold tabular-nums">{confirmedBooking.quantity}</span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-[#101A35]/10">
                      <span className="font-bold text-[#101A35]">{t.detail.totalAmount}</span>
                      <span className="font-bold text-[#101A35] tabular-nums">
                        {confirmedBooking.totalMad.toLocaleString()} MAD
                      </span>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-[#101A35]/5 border border-[#101A35]/15 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#101A35]">
                      <ShieldCheck className="w-4 h-4 text-[#D6A84F]" />
                      <span>{t.detail.gatewayNoteTitle}</span>
                    </div>
                    <p className="text-xs text-[#171717]/80 leading-relaxed">
                      {confirmedBooking.paymentMethod === 'on_site'
                        ? t.detail.onsiteNoteBody
                        : t.detail.gatewayNoteBody}
                    </p>
                    {confirmedBooking.paymentMethod !== 'on_site' && !gatewayConfigured && (
                      <p className="text-[11px] font-medium text-[#B68A35]">
                        Passerelle marchande CMI en attente de clés commerçant côté serveur (CMI_MERCHANT_ID / CMI_SECRET_KEY).
                      </p>
                    )}
                  </div>

                  {user ? (
                    <button
                      type="button"
                      onClick={() => navigate('/espace-client')}
                      className="w-full py-3 rounded-md bg-[#101A35] text-white text-sm font-semibold hover:bg-[#19284F] cursor-pointer"
                    >
                      {t.detail.goToClient}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openAuthModal('login')}
                      className="w-full py-3 rounded-md border border-[#101A35]/20 text-[#101A35] text-sm font-semibold hover:bg-[#F5F6FA] cursor-pointer"
                    >
                      {t.nav.login}
                    </button>
                  )}
                </div>
              ) : (
                <form onSubmit={handleBookingSubmit} className="p-6 space-y-4">
                  {error && (
                    <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-800">
                      {error}
                    </div>
                  )}

                  {/* Ticket Type */}
                  <div>
                    <label className="block text-xs font-semibold text-[#101A35] mb-1.5">
                      {t.detail.ticketType}
                    </label>
                    <div className="space-y-2">
                      {event.ticketTypes.map((tt) => {
                        const ttName =
                          language === 'ar'
                            ? tt.nameAr || tt.name
                            : language === 'en'
                              ? tt.nameEn || tt.name
                              : tt.name;
                        const active = tt.id === selectedTicket?.id;
                        return (
                          <label
                            key={tt.id}
                            className={`flex items-start justify-between gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                              active
                                ? 'border-[#D6A84F] bg-[#D6A84F]/5'
                                : 'border-[#101A35]/15 hover:border-[#101A35]/30'
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              <input
                                type="radio"
                                name="ticketType"
                                checked={active}
                                onChange={() => setTicketTypeId(tt.id)}
                                className="mt-1 accent-[#101A35]"
                              />
                              <div>
                                <p className="text-sm font-semibold text-[#101A35]">{ttName}</p>
                                <p className="text-xs text-[#171717]/65">{tt.perks}</p>
                              </div>
                            </div>
                            <span className="text-sm font-bold text-[#101A35] tabular-nums whitespace-nowrap">
                              {tt.priceMad.toLocaleString()} MAD
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* Quantity */}
                  <div>
                    <label className="block text-xs font-semibold text-[#101A35] mb-1.5">
                      {t.detail.quantity}
                    </label>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        disabled={quantity <= 1 || maxBookable === 0}
                        className="w-10 h-10 rounded-md border border-[#101A35]/20 font-bold text-[#101A35] disabled:opacity-40 cursor-pointer"
                      >
                        -
                      </button>
                      <span className="w-12 text-center font-mono text-base font-bold tabular-nums">
                        {maxBookable === 0 ? 0 : quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(maxBookable, q + 1))}
                        disabled={quantity >= maxBookable || maxBookable === 0}
                        className="w-10 h-10 rounded-md border border-[#101A35]/20 font-bold text-[#101A35] disabled:opacity-40 cursor-pointer"
                      >
                        +
                      </button>
                      <span className="text-xs text-[#171717]/60 tabular-nums">
                        (Max {maxBookable})
                      </span>
                    </div>
                  </div>

                  {/* Participant Contact */}
                  <div>
                    <label className="block text-xs font-semibold text-[#101A35] mb-1.5">
                      {t.detail.participantName}
                    </label>
                    <input
                      type="text"
                      required
                      value={participantName}
                      onChange={(e) => setParticipantName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-md border border-[#101A35]/20 text-sm focus:outline-none focus:border-[#D6A84F]"
                      placeholder="Nom & prénom"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#101A35] mb-1.5">
                        {t.detail.email}
                      </label>
                      <input
                        type="email"
                        required
                        value={participantEmail}
                        onChange={(e) => setParticipantEmail(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-md border border-[#101A35]/20 text-sm focus:outline-none focus:border-[#D6A84F]"
                        placeholder="email@exemple.ma"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#101A35] mb-1.5">
                        {t.detail.phone}
                      </label>
                      <input
                        type="tel"
                        required
                        value={participantPhone}
                        onChange={(e) => setParticipantPhone(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-md border border-[#101A35]/20 text-sm focus:outline-none focus:border-[#D6A84F]"
                        placeholder="+212 6 ..."
                      />
                    </div>
                  </div>

                  {/* Moroccan Payment Options */}
                  <div>
                    <label className="block text-xs font-semibold text-[#101A35] mb-1.5">
                      {t.detail.paymentMethod}
                    </label>
                    <div className="space-y-2 text-xs">
                      <label className="flex items-center gap-2.5 p-2.5 rounded-md border border-[#101A35]/15 cursor-pointer">
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === 'card_cmi'}
                          onChange={() => setPaymentMethod('card_cmi')}
                          className="accent-[#101A35]"
                        />
                        <CreditCard className="w-4 h-4 text-[#D6A84F] shrink-0" />
                        <span className="font-medium text-[#101A35]">{t.detail.payCardCmi}</span>
                      </label>
                      <label className="flex items-center gap-2.5 p-2.5 rounded-md border border-[#101A35]/15 cursor-pointer">
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={paymentMethod === 'moroccan_wallet'}
                          onChange={() => setPaymentMethod('moroccan_wallet')}
                          className="accent-[#101A35]"
                        />
                        <ShieldCheck className="w-4 h-4 text-[#D6A84F] shrink-0" />
                        <span className="font-medium text-[#101A35]">{t.detail.payWallet}</span>
                      </label>
                      {event.allowOnSitePayment && (
                        <label className="flex items-center gap-2.5 p-2.5 rounded-md border border-[#101A35]/15 cursor-pointer">
                          <input
                            type="radio"
                            name="paymentMethod"
                            checked={paymentMethod === 'on_site'}
                            onChange={() => setPaymentMethod('on_site')}
                            className="accent-[#101A35]"
                          />
                          <span className="font-medium text-[#101A35]">{t.detail.payOnSite}</span>
                        </label>
                      )}
                    </div>
                  </div>

                  {/* Total */}
                  <div className="pt-3 border-t border-[#101A35]/10 flex items-center justify-between">
                    <span className="text-sm font-semibold text-[#101A35]">{t.detail.totalAmount}</span>
                    <span className="text-2xl font-bold text-[#101A35] tabular-nums">
                      {(maxBookable === 0 ? 0 : totalAmount).toLocaleString()} MAD
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting || maxBookable === 0}
                    className="w-full py-3.5 px-4 rounded-md bg-[#101A35] text-white text-sm font-bold hover:bg-[#D6A84F] hover:text-[#101A35] disabled:opacity-50 transition-colors cursor-pointer"
                  >
                    {maxBookable === 0 ? t.catalog.soldOut : submitting ? '...' : t.detail.confirmBtn}
                  </button>
                </form>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
