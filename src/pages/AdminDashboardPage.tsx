import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Download,
  Eye,
  EyeOff,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import type {
  AdminStats,
  Booking,
  ContactMessage,
  EventCategory,
  EventItem,
  PublicUser,
  QuoteRequest,
  QuoteStatus,
  SiteSettings,
  Testimonial,
} from '../shared/types';
import { useApp } from '../context/AppContext';
import { EVENT_CATEGORIES } from '../i18n/translations';

type AdminTab = 'overview' | 'events' | 'bookings' | 'clients' | 'quotes' | 'testimonials' | 'settings';

export const AdminDashboardPage: React.FC = () => {
  const { user, token, authFetch, openAuthModal, t, refreshSettings } = useApp();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [clients, setClients] = useState<PublicUser[]>([]);
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [newsletterCount, setNewsletterCount] = useState(0);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [feedback, setFeedback] = useState('');

  // Filters & Forms
  const [bookingQuery, setBookingQuery] = useState('');
  const [showNewEventForm, setShowNewEventForm] = useState(false);
  const [newEvt, setNewEvt] = useState({
    title: '',
    category: 'Événements professionnels' as EventCategory,
    city: 'Casablanca',
    venue: '',
    address: '',
    date: '2027-05-15',
    time: '19:00',
    priceMad: 900,
    totalSeats: 150,
    shortDesc: '',
    images: '/src/assets/images/hero_casablanca_gala_1796311611519.jpg',
    allowOnSitePayment: true,
  });

  const [newTesti, setNewTesti] = useState({
    authorName: '',
    authorRole: '',
    company: '',
    rating: 5,
    comment: '',
    isDemoExample: false,
  });

  const [quoteReplyDraft, setQuoteReplyDraft] = useState<Record<string, string>>({});

  const loadOverview = useCallback(async () => {
    if (!user || user.role !== 'admin') return;
    setLoading(true);
    try {
      const res = await authFetch('/api/admin/overview');
      if (res.ok) {
        const data = await res.json();
        setStats(data.stats);
        setEvents(data.events || []);
        setBookings(data.bookings || []);
        setClients(data.clients || []);
        setQuotes(data.quotes || []);
        setTestimonials(data.testimonials || []);
        setMessages(data.contactMessages || []);
        setNewsletterCount(data.newsletterCount || 0);
        setSiteSettings(data.siteSettings || null);
      }
    } finally {
      setLoading(false);
    }
  }, [authFetch, user]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-lg mx-auto px-4 py-24 text-center space-y-4">
        <ShieldCheck className="w-10 h-10 text-[#D6A84F] mx-auto" />
        <h1 className="font-display text-3xl font-bold text-[#101A35]">{t.admin.title}</h1>
        <p className="text-sm text-[#171717]/75">
          Accès réservé aux administrateurs autorisés d’EVENT PRO.
        </p>
        <button
          type="button"
          onClick={() => openAuthModal('admin')}
          className="px-6 py-3 rounded-md bg-[#101A35] text-white text-sm font-semibold cursor-pointer"
        >
          Connexion Administrateur
        </button>
      </div>
    );
  }

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/events', {
      method: 'POST',
      body: JSON.stringify({
        ...newEvt,
        images: newEvt.images.split(',').map((s) => s.trim()).filter(Boolean),
      }),
    });
    if (res.ok) {
      setShowNewEventForm(false);
      setFeedback('Événement ajouté avec succès.');
      await loadOverview();
    }
  };

  const handleTogglePublish = async (evt: EventItem) => {
    await authFetch(`/api/admin/events/${evt.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ published: !evt.published }),
    });
    await loadOverview();
  };

  const handleUpdateSeatsOrPrice = async (evt: EventItem, priceMad: number, availableSeats: number) => {
    await authFetch(`/api/admin/events/${evt.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ priceMad, availableSeats }),
    });
    setFeedback(`Tarif / places mis à jour pour "${evt.title}".`);
    await loadOverview();
  };

  const handleDeleteEvent = async (id: string) => {
    await authFetch(`/api/admin/events/${id}`, { method: 'DELETE' });
    setFeedback('Événement supprimé.');
    await loadOverview();
  };

  const handleBookingStatus = async (id: string, status: 'confirmed' | 'cancelled') => {
    await authFetch(`/api/admin/bookings/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    setFeedback('Statut de réservation mis à jour.');
    await loadOverview();
  };

  const handleExportCsv = async () => {
    if (!token) return;
    const res = await fetch('/api/admin/bookings/export', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'eventpro-reservations.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleToggleClientActive = async (client: PublicUser) => {
    await authFetch(`/api/admin/clients/${client.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ active: !client.active }),
    });
    await loadOverview();
  };

  const handleUpdateQuote = async (id: string, status: QuoteStatus) => {
    await authFetch(`/api/admin/quotes/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, adminReply: quoteReplyDraft[id] || '' }),
    });
    setFeedback('Demande de devis mise à jour.');
    await loadOverview();
  };

  const handleAddTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/testimonials', {
      method: 'POST',
      body: JSON.stringify(newTesti),
    });
    if (res.ok) {
      setNewTesti({ authorName: '', authorRole: '', company: '', rating: 5, comment: '', isDemoExample: false });
      setFeedback('Témoignage ajouté.');
      await loadOverview();
    }
  };

  const handleDeleteTestimonial = async (id: string) => {
    await authFetch(`/api/admin/testimonials/${id}`, { method: 'DELETE' });
    await loadOverview();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!siteSettings) return;
    const res = await authFetch('/api/admin/settings', {
      method: 'PATCH',
      body: JSON.stringify(siteSettings),
    });
    if (res.ok) {
      await refreshSettings();
      setFeedback('Coordonnées et paramètres Casablanca enregistrés.');
    }
  };

  const filteredBookings = bookings.filter((b) => {
    const q = bookingQuery.toLowerCase();
    if (!q) return true;
    return (
      b.bookingNumber.toLowerCase().includes(q) ||
      b.participantName.toLowerCase().includes(q) ||
      b.participantEmail.toLowerCase().includes(q) ||
      b.eventTitle.toLowerCase().includes(q)
    );
  });

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'overview', label: 'Vue générale' },
    { id: 'events', label: `Événements (${events.length})` },
    { id: 'bookings', label: `Réservations (${bookings.length})` },
    { id: 'quotes', label: `Devis (${quotes.length})` },
    { id: 'clients', label: `Clients (${clients.length})` },
    { id: 'testimonials', label: `Avis (${testimonials.length})` },
    { id: 'settings', label: 'Paramètres & Messages' },
  ];

  return (
    <div className="bg-[#F5F6FA] min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="bg-[#101A35] text-white p-6 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold">{t.admin.title}</h1>
            <p className="text-xs sm:text-sm text-white/75 mt-1">{t.admin.subtitle}</p>
          </div>
          <span className="text-xs font-medium text-[#D6A84F]">
            Connecté : {user.email}
          </span>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-1.5 bg-white p-1.5 rounded-lg border border-[#101A35]/10">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === item.id
                  ? 'bg-[#101A35] text-white'
                  : 'text-[#171717]/75 hover:bg-[#F5F6FA]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {feedback && (
          <div className="p-3 rounded-md bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-900 flex items-center justify-between">
            <span>{feedback}</span>
            <button type="button" onClick={() => setFeedback('')} className="cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {loading || !stats ? (
          <div className="h-64 rounded-xl bg-white border border-[#101A35]/10 animate-pulse" />
        ) : (
          <>
            {/* OVERVIEW TAB */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                  <div className="bg-white p-5 rounded-xl border border-[#101A35]/10">
                    <p className="text-xs text-[#171717]/60">Total événements</p>
                    <p className="text-2xl font-bold text-[#101A35] tabular-nums mt-1">
                      {stats.totalEvents}
                    </p>
                    <p className="text-[11px] text-[#171717]/55 tabular-nums">
                      {stats.publishedEvents} publiés
                    </p>
                  </div>
                  <div className="bg-white p-5 rounded-xl border border-[#101A35]/10">
                    <p className="text-xs text-[#171717]/60">Réservations</p>
                    <p className="text-2xl font-bold text-[#101A35] tabular-nums mt-1">
                      {stats.totalBookings}
                    </p>
                    <p className="text-[11px] text-[#171717]/55 tabular-nums">
                      {stats.confirmedBookings} confirmées
                    </p>
                  </div>
                  <div className="bg-white p-5 rounded-xl border border-[#101A35]/10">
                    <p className="text-xs text-[#171717]/60">Clients inscrits</p>
                    <p className="text-2xl font-bold text-[#101A35] tabular-nums mt-1">
                      {stats.totalClients}
                    </p>
                    <p className="text-[11px] text-[#171717]/55 tabular-nums">
                      {newsletterCount} abonnés newsletter
                    </p>
                  </div>
                  <div className="bg-white p-5 rounded-xl border border-[#101A35]/10">
                    <p className="text-xs text-[#171717]/60">CA vérifié (MAD)</p>
                    <p className="text-2xl font-bold text-[#101A35] tabular-nums mt-1">
                      {stats.verifiedRevenueMad.toLocaleString()}
                    </p>
                    <p className="text-[11px] text-[#B68A35] tabular-nums">
                      +{stats.pendingRevenueMad.toLocaleString()} MAD en attente
                    </p>
                  </div>
                  <div className="bg-white p-5 rounded-xl border border-[#101A35]/10">
                    <p className="text-xs text-[#171717]/60">Demandes de devis</p>
                    <p className="text-2xl font-bold text-[#101A35] tabular-nums mt-1">
                      {stats.totalQuotes}
                    </p>
                    <p className="text-[11px] text-[#B68A35] tabular-nums">
                      {stats.newQuotes} nouvelle(s)
                    </p>
                  </div>
                </div>

                {/* Recent Bookings */}
                <div className="bg-white rounded-xl border border-[#101A35]/10 overflow-hidden">
                  <div className="px-6 py-4 border-b border-[#101A35]/10 flex items-center justify-between">
                    <h2 className="font-display text-xl font-bold text-[#101A35]">Réservations récentes</h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('bookings')}
                      className="text-xs font-semibold text-[#B68A35] cursor-pointer"
                    >
                      Tout voir
                    </button>
                  </div>
                  {bookings.length === 0 ? (
                    <p className="p-6 text-sm text-[#171717]/60">Aucune réservation enregistrée pour le moment.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-start">
                        <thead className="bg-[#F5F6FA] text-xs text-[#171717]/70">
                          <tr>
                            <th className="px-4 py-3 text-start">Réf.</th>
                            <th className="px-4 py-3 text-start">Participant</th>
                            <th className="px-4 py-3 text-start">Événement</th>
                            <th className="px-4 py-3 text-end">Total</th>
                            <th className="px-4 py-3 text-start">Statut</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#101A35]/10">
                          {bookings.slice(0, 6).map((b) => (
                            <tr key={b.id}>
                              <td className="px-4 py-3 font-mono text-xs">{b.bookingNumber}</td>
                              <td className="px-4 py-3">{b.participantName}</td>
                              <td className="px-4 py-3 max-w-xs truncate">{b.eventTitle}</td>
                              <td className="px-4 py-3 text-end font-semibold tabular-nums">
                                {b.totalMad.toLocaleString()} MAD
                              </td>
                              <td className="px-4 py-3 text-xs font-semibold">{b.status}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* EVENTS TAB */}
            {activeTab === 'events' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h2 className="font-display text-2xl font-bold text-[#101A35]">Gestion des événements</h2>
                  <button
                    type="button"
                    onClick={() => setShowNewEventForm((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#101A35] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Plus className="w-4 h-4 text-[#D6A84F]" />
                    <span>Ajouter un événement</span>
                  </button>
                </div>

                {showNewEventForm && (
                  <form
                    onSubmit={handleCreateEvent}
                    className="bg-white p-6 rounded-xl border border-[#101A35]/15 grid grid-cols-1 md:grid-cols-3 gap-4"
                  >
                    <input
                      type="text"
                      required
                      placeholder="Titre de l’événement"
                      value={newEvt.title}
                      onChange={(e) => setNewEvt({ ...newEvt, title: e.target.value })}
                      className="h-10 px-3 rounded-md border border-[#101A35]/20 text-sm md:col-span-2"
                    />
                    <select
                      value={newEvt.category}
                      onChange={(e) => setNewEvt({ ...newEvt, category: e.target.value as EventCategory })}
                      className="h-10 px-3 rounded-md border border-[#101A35]/20 text-sm bg-white"
                    >
                      {EVENT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      placeholder="Ville"
                      value={newEvt.city}
                      onChange={(e) => setNewEvt({ ...newEvt, city: e.target.value })}
                      className="h-10 px-3 rounded-md border border-[#101A35]/20 text-sm"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Lieu (ex. Villa Anfa)"
                      value={newEvt.venue}
                      onChange={(e) => setNewEvt({ ...newEvt, venue: e.target.value })}
                      className="h-10 px-3 rounded-md border border-[#101A35]/20 text-sm"
                    />
                    <input
                      type="date"
                      required
                      value={newEvt.date}
                      onChange={(e) => setNewEvt({ ...newEvt, date: e.target.value })}
                      className="h-10 px-3 rounded-md border border-[#101A35]/20 text-sm"
                    />
                    <input
                      type="number"
                      min={0}
                      required
                      placeholder="Prix MAD"
                      value={newEvt.priceMad}
                      onChange={(e) => setNewEvt({ ...newEvt, priceMad: Number(e.target.value) })}
                      className="h-10 px-3 rounded-md border border-[#101A35]/20 text-sm tabular-nums"
                    />
                    <input
                      type="number"
                      min={1}
                      required
                      placeholder="Places totales"
                      value={newEvt.totalSeats}
                      onChange={(e) => setNewEvt({ ...newEvt, totalSeats: Number(e.target.value) })}
                      className="h-10 px-3 rounded-md border border-[#101A35]/20 text-sm tabular-nums"
                    />
                    <input
                      type="text"
                      placeholder="URL image"
                      value={newEvt.images}
                      onChange={(e) => setNewEvt({ ...newEvt, images: e.target.value })}
                      className="h-10 px-3 rounded-md border border-[#101A35]/20 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Description courte"
                      value={newEvt.shortDesc}
                      onChange={(e) => setNewEvt({ ...newEvt, shortDesc: e.target.value })}
                      className="h-10 px-3 rounded-md border border-[#101A35]/20 text-sm md:col-span-3"
                    />
                    <div className="md:col-span-3 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowNewEventForm(false)}
                        className="px-4 py-2 rounded-md border border-[#101A35]/20 text-xs font-semibold cursor-pointer"
                      >
                        Annuler
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 rounded-md bg-[#101A35] text-white text-xs font-semibold cursor-pointer"
                      >
                        Créer l’événement
                      </button>
                    </div>
                  </form>
                )}

                <div className="bg-white rounded-xl border border-[#101A35]/10 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-[#F5F6FA] text-xs text-[#171717]/70">
                      <tr>
                        <th className="px-4 py-3 text-start">Événement</th>
                        <th className="px-4 py-3 text-start">Date · Ville</th>
                        <th className="px-4 py-3 text-end">Tarif (MAD)</th>
                        <th className="px-4 py-3 text-end">Places dispo.</th>
                        <th className="px-4 py-3 text-start">Visibilité</th>
                        <th className="px-4 py-3 text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#101A35]/10">
                      {events.map((evt) => (
                        <tr key={evt.id}>
                          <td className="px-4 py-3 font-semibold text-[#101A35]">
                            <div>{evt.title}</div>
                            <div className="text-xs font-normal text-[#171717]/60">{evt.category}</div>
                          </td>
                          <td className="px-4 py-3 text-xs tabular-nums">
                            {evt.date} · {evt.city}
                          </td>
                          <td className="px-4 py-3 text-end tabular-nums">
                            <input
                              type="number"
                              defaultValue={evt.priceMad}
                              onBlur={(e) => handleUpdateSeatsOrPrice(evt, Number(e.target.value), evt.availableSeats)}
                              className="w-24 text-end px-2 py-1 rounded border border-[#101A35]/15 text-xs tabular-nums"
                            />
                          </td>
                          <td className="px-4 py-3 text-end tabular-nums">
                            <input
                              type="number"
                              defaultValue={evt.availableSeats}
                              onBlur={(e) => handleUpdateSeatsOrPrice(evt, evt.priceMad, Number(e.target.value))}
                              className="w-20 text-end px-2 py-1 rounded border border-[#101A35]/15 text-xs tabular-nums"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              onClick={() => handleTogglePublish(evt)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#101A35] cursor-pointer"
                            >
                              {evt.published ? (
                                <>
                                  <Eye className="w-3.5 h-3.5 text-emerald-700" />
                                  <span>Publié</span>
                                </>
                              ) : (
                                <>
                                  <EyeOff className="w-3.5 h-3.5 text-[#171717]/50" />
                                  <span>Masqué</span>
                                </>
                              )}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-end">
                            <button
                              type="button"
                              onClick={() => handleDeleteEvent(evt.id)}
                              className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                              aria-label="Supprimer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* BOOKINGS TAB */}
            {activeTab === 'bookings' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <input
                    type="text"
                    value={bookingQuery}
                    onChange={(e) => setBookingQuery(e.target.value)}
                    placeholder="Rechercher par numéro, nom, e-mail ou événement..."
                    className="h-10 px-3.5 rounded-md bg-white border border-[#101A35]/20 text-sm w-full sm:w-80"
                  />
                  <button
                    type="button"
                    onClick={handleExportCsv}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#101A35] text-white text-xs font-semibold cursor-pointer"
                  >
                    <Download className="w-4 h-4 text-[#D6A84F]" />
                    <span>Exporter CSV</span>
                  </button>
                </div>

                <div className="bg-white rounded-xl border border-[#101A35]/10 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-[#F5F6FA] text-xs text-[#171717]/70">
                      <tr>
                        <th className="px-4 py-3 text-start">N° Réf.</th>
                        <th className="px-4 py-3 text-start">Client</th>
                        <th className="px-4 py-3 text-start">Événement</th>
                        <th className="px-4 py-3 text-end">Qté · Total</th>
                        <th className="px-4 py-3 text-start">Paiement</th>
                        <th className="px-4 py-3 text-start">Statut</th>
                        <th className="px-4 py-3 text-end">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#101A35]/10">
                      {filteredBookings.map((b) => (
                        <tr key={b.id}>
                          <td className="px-4 py-3 font-mono text-xs">{b.bookingNumber}</td>
                          <td className="px-4 py-3 text-xs">
                            <div className="font-semibold text-[#101A35]">{b.participantName}</div>
                            <div className="text-[#171717]/60">{b.participantEmail} · {b.participantPhone}</div>
                          </td>
                          <td className="px-4 py-3 text-xs max-w-xs truncate">{b.eventTitle}</td>
                          <td className="px-4 py-3 text-end text-xs tabular-nums">
                            {b.quantity} × {b.unitPriceMad} = <strong>{b.totalMad.toLocaleString()} MAD</strong>
                          </td>
                          <td className="px-4 py-3 text-xs">{b.paymentMethod} ({b.paymentStatus})</td>
                          <td className="px-4 py-3 text-xs font-semibold">{b.status}</td>
                          <td className="px-4 py-3 text-end space-x-2">
                            {b.status !== 'confirmed' && (
                              <button
                                type="button"
                                onClick={() => handleBookingStatus(b.id, 'confirmed')}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-700 text-white text-xs cursor-pointer"
                              >
                                <Check className="w-3 h-3" />
                                <span>Confirmer</span>
                              </button>
                            )}
                            {b.status !== 'cancelled' && (
                              <button
                                type="button"
                                onClick={() => handleBookingStatus(b.id, 'cancelled')}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-red-700 text-white text-xs cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                                <span>Annuler</span>
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* QUOTES TAB */}
            {activeTab === 'quotes' && (
              <div className="space-y-4">
                {quotes.length === 0 ? (
                  <div className="bg-white p-8 rounded-xl border border-[#101A35]/10 text-sm text-[#171717]/65">
                    Aucune demande de devis enregistrée.
                  </div>
                ) : (
                  quotes.map((q) => (
                    <div key={q.id} className="bg-white p-6 rounded-xl border border-[#101A35]/10 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="font-mono text-xs font-bold text-[#B68A35]">{q.reference}</span>
                          <h3 className="text-lg font-bold text-[#101A35]">
                            {q.fullName} · {q.eventType} ({q.city})
                          </h3>
                          <p className="text-xs text-[#171717]/70">
                            {q.email} · {q.phone} · Date souhaitée : {q.desiredDate} · {q.guestCount} invités · Budget :{' '}
                            <span className="tabular-nums font-semibold">{q.estimatedBudgetMad.toLocaleString()} MAD</span>
                          </p>
                        </div>
                        <select
                          value={q.status}
                          onChange={(e) => handleUpdateQuote(q.id, e.target.value as QuoteStatus)}
                          className="h-9 px-3 rounded-md border border-[#101A35]/20 text-xs font-semibold bg-[#F5F6FA]"
                        >
                          <option value="new">Nouveau</option>
                          <option value="in_review">En étude</option>
                          <option value="quoted">Devis envoyé</option>
                          <option value="accepted">Accepté</option>
                          <option value="declined">Refusé</option>
                        </select>
                      </div>
                      <p className="text-xs text-[#171717]/80">
                        <strong>Services :</strong> {q.services.join(', ')}
                      </p>
                      {q.description && <p className="text-sm text-[#171717]/80">{q.description}</p>}
                      <div className="flex flex-col sm:flex-row gap-2 pt-2">
                        <input
                          type="text"
                          value={quoteReplyDraft[q.id] ?? q.adminReply ?? ''}
                          onChange={(e) => setQuoteReplyDraft({ ...quoteReplyDraft, [q.id]: e.target.value })}
                          placeholder="Note interne ou réponse envoyée au client..."
                          className="flex-1 h-9 px-3 rounded-md border border-[#101A35]/20 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleUpdateQuote(q.id, 'quoted')}
                          className="px-4 py-2 rounded-md bg-[#101A35] text-white text-xs font-semibold cursor-pointer"
                        >
                          Enregistrer réponse
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* CLIENTS TAB */}
            {activeTab === 'clients' && (
              <div className="bg-white rounded-xl border border-[#101A35]/10 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-[#F5F6FA] text-xs text-[#171717]/70">
                    <tr>
                      <th className="px-4 py-3 text-start">Nom</th>
                      <th className="px-4 py-3 text-start">E-mail</th>
                      <th className="px-4 py-3 text-start">Téléphone · Ville</th>
                      <th className="px-4 py-3 text-start">Rôle</th>
                      <th className="px-4 py-3 text-end">Accès</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#101A35]/10">
                    {clients.map((c) => (
                      <tr key={c.id}>
                        <td className="px-4 py-3 font-semibold text-[#101A35]">{c.name}</td>
                        <td className="px-4 py-3 text-xs">{c.email}</td>
                        <td className="px-4 py-3 text-xs">{c.phone || '—'} · {c.city}</td>
                        <td className="px-4 py-3 text-xs font-semibold">{c.role}</td>
                        <td className="px-4 py-3 text-end">
                          {c.role !== 'admin' && (
                            <button
                              type="button"
                              onClick={() => handleToggleClientActive(c)}
                              className={`px-3 py-1 rounded text-xs font-semibold cursor-pointer ${
                                c.active ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-800'
                              }`}
                            >
                              {c.active ? 'Actif (Suspendre)' : 'Suspendu (Réactiver)'}
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* TESTIMONIALS TAB */}
            {activeTab === 'testimonials' && (
              <div className="space-y-6">
                <form
                  onSubmit={handleAddTestimonial}
                  className="bg-white p-6 rounded-xl border border-[#101A35]/10 grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  <input
                    type="text"
                    required
                    placeholder="Nom du client"
                    value={newTesti.authorName}
                    onChange={(e) => setNewTesti({ ...newTesti, authorName: e.target.value })}
                    className="h-10 px-3 rounded-md border border-[#101A35]/20 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Fonction / Occasion"
                    value={newTesti.authorRole}
                    onChange={(e) => setNewTesti({ ...newTesti, authorRole: e.target.value })}
                    className="h-10 px-3 rounded-md border border-[#101A35]/20 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Entreprise / Lieu"
                    value={newTesti.company}
                    onChange={(e) => setNewTesti({ ...newTesti, company: e.target.value })}
                    className="h-10 px-3 rounded-md border border-[#101A35]/20 text-sm"
                  />
                  <select
                    value={newTesti.rating}
                    onChange={(e) => setNewTesti({ ...newTesti, rating: Number(e.target.value) })}
                    className="h-10 px-3 rounded-md border border-[#101A35]/20 text-sm bg-white"
                  >
                    {[5, 4, 3, 2, 1].map((r) => (
                      <option key={r} value={r}>{r} / 5 étoiles</option>
                    ))}
                  </select>
                  <textarea
                    required
                    rows={2}
                    placeholder="Commentaire du client"
                    value={newTesti.comment}
                    onChange={(e) => setNewTesti({ ...newTesti, comment: e.target.value })}
                    className="p-3 rounded-md border border-[#101A35]/20 text-sm sm:col-span-2"
                  />
                  <div className="sm:col-span-2 flex items-center justify-between">
                    <label className="inline-flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={newTesti.isDemoExample}
                        onChange={(e) => setNewTesti({ ...newTesti, isDemoExample: e.target.checked })}
                      />
                      <span>Marquer comme exemple de démonstration</span>
                    </label>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-md bg-[#101A35] text-white text-xs font-semibold cursor-pointer"
                    >
                      Ajouter l’avis
                    </button>
                  </div>
                </form>

                <div className="space-y-3">
                  {testimonials.map((item) => (
                    <div
                      key={item.id}
                      className="bg-white p-5 rounded-xl border border-[#101A35]/10 flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-[#101A35]">
                          {item.authorName} · {item.rating}/5 {item.isDemoExample && '(Exemple)'}
                        </p>
                        <p className="text-sm text-[#171717]/80">{item.comment}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteTestimonial(item.id)}
                        className="p-1.5 text-red-700 hover:bg-red-50 rounded cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* SETTINGS & MESSAGES TAB */}
            {activeTab === 'settings' && siteSettings && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <form
                  onSubmit={handleSaveSettings}
                  className="bg-white p-6 rounded-xl border border-[#101A35]/10 space-y-4"
                >
                  <h2 className="font-display text-2xl font-bold text-[#101A35]">
                    Coordonnées officielles Casablanca
                  </h2>
                  <p className="text-xs text-[#171717]/70">
                    Renseignez ici les coordonnées réelles d’EVENT PRO pour les afficher sur la page Contact et activer le lien WhatsApp ainsi que Google Maps.
                  </p>
                  <input
                    type="text"
                    placeholder="Adresse complète à Casablanca"
                    value={siteSettings.address}
                    onChange={(e) => setSiteSettings({ ...siteSettings, address: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-[#101A35]/20 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Téléphone officiel"
                    value={siteSettings.phone}
                    onChange={(e) => setSiteSettings({ ...siteSettings, phone: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-[#101A35]/20 text-sm"
                  />
                  <input
                    type="email"
                    placeholder="E-mail professionnel"
                    value={siteSettings.email}
                    onChange={(e) => setSiteSettings({ ...siteSettings, email: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-[#101A35]/20 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Numéro WhatsApp (ex. +2126...)"
                    value={siteSettings.whatsapp}
                    onChange={(e) => setSiteSettings({ ...siteSettings, whatsapp: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-[#101A35]/20 text-sm"
                  />
                  <input
                    type="text"
                    placeholder="Requête ou adresse exacte Google Maps (ex. Boulevard d'Anfa, Casablanca)"
                    value={siteSettings.mapEmbedQuery}
                    onChange={(e) => setSiteSettings({ ...siteSettings, mapEmbedQuery: e.target.value })}
                    className="w-full h-10 px-3 rounded-md border border-[#101A35]/20 text-sm"
                  />
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-md bg-[#101A35] text-white text-xs font-semibold cursor-pointer"
                  >
                    Enregistrer les coordonnées
                  </button>
                </form>

                <div className="bg-white p-6 rounded-xl border border-[#101A35]/10 space-y-4">
                  <h2 className="font-display text-2xl font-bold text-[#101A35]">
                    Messages reçus ({messages.length})
                  </h2>
                  {messages.length === 0 ? (
                    <p className="text-sm text-[#171717]/60">Aucun message reçu via le formulaire de contact.</p>
                  ) : (
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {messages.map((m) => (
                        <div key={m.id} className="p-4 rounded-lg bg-[#F5F6FA] border border-[#101A35]/10 space-y-1">
                          <p className="text-xs font-bold text-[#101A35]">
                            {m.name} · {m.email} {m.phone ? `· ${m.phone}` : ''}
                          </p>
                          <p className="text-xs font-semibold text-[#B68A35]">{m.subject}</p>
                          <p className="text-xs text-[#171717]/80">{m.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
