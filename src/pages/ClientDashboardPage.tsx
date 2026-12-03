import React, { useCallback, useEffect, useState } from 'react';
import { Download, User, XCircle } from 'lucide-react';
import type { Booking } from '../shared/types';
import { useApp } from '../context/AppContext';

export const ClientDashboardPage: React.FC = () => {
  const { user, t, authFetch, refreshUser, openAuthModal, navigate } = useApp();
  const [tab, setTab] = useState<'bookings' | 'profile'>('bookings');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Profile fields
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [city, setCity] = useState(user?.city || 'Casablanca');
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone);
      setCity(user.city);
    }
  }, [user]);

  const loadBookings = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await authFetch('/api/my/bookings');
      if (res.ok) {
        const data = await res.json();
        setBookings(data.bookings || []);
      }
    } finally {
      setLoading(false);
    }
  }, [authFetch, user]);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center space-y-4">
        <User className="w-10 h-10 text-[#D6A84F] mx-auto" />
        <h1 className="font-display text-3xl font-bold text-[#101A35]">{t.client.title}</h1>
        <p className="text-sm text-[#171717]/75">{t.client.subtitle}</p>
        <button
          type="button"
          onClick={() => openAuthModal('login')}
          className="px-6 py-3 rounded-md bg-[#101A35] text-white text-sm font-semibold cursor-pointer"
        >
          {t.nav.login}
        </button>
      </div>
    );
  }

  const handleCancel = async (bookingId: string) => {
    setErrorMsg('');
    setActionMsg('');
    const res = await authFetch(`/api/my/bookings/${bookingId}/cancel`, { method: 'POST' });
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || 'Annulation impossible.');
      return;
    }
    setActionMsg(`Réservation ${data.booking.bookingNumber} annulée.`);
    await loadBookings();
  };

  const handleDownloadConfirmation = (b: Booking) => {
    const content = [
      'EVENT PRO — CONFIRMATION DE RÉSERVATION',
      'Vos événements, notre expertise. | Casablanca, Maroc',
      '------------------------------------------------------',
      `Numéro de réservation : ${b.bookingNumber}`,
      `Statut                : ${b.status.toUpperCase()}`,
      `Paiement              : ${b.paymentMethod} (${b.paymentStatus})`,
      '',
      `Événement             : ${b.eventTitle}`,
      `Date & Heure          : ${b.eventDate} à ${b.eventTime}`,
      `Lieu                  : ${b.eventVenue}, ${b.eventCity}`,
      '',
      `Participant           : ${b.participantName}`,
      `E-mail                : ${b.participantEmail}`,
      `Téléphone             : ${b.participantPhone}`,
      '',
      `Type de billet        : ${b.ticketTypeName}`,
      `Quantité              : ${b.quantity}`,
      `Montant total         : ${b.totalMad} MAD`,
      '------------------------------------------------------',
      `Émis le : ${new Date(b.createdAt).toLocaleString('fr-FR')}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `EVENTPRO-${b.bookingNumber}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setErrorMsg('');
    setActionMsg('');
    try {
      const res = await authFetch('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ name, phone, city }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Mise à jour impossible.');
      await refreshUser();
      setActionMsg(t.client.profileSaved);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Erreur');
    } finally {
      setSavingProfile(false);
    }
  };

  return (
    <div className="bg-[#F5F6FA] min-h-screen py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="bg-[#101A35] text-white p-6 sm:p-8 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold">{t.client.title}</h1>
            <p className="text-sm text-white/75 mt-1">
              {user.name} · {user.email}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('bookings')}
              className={`px-4 py-2 rounded-md text-xs font-semibold cursor-pointer ${
                tab === 'bookings' ? 'bg-[#D6A84F] text-[#101A35]' : 'bg-white/10 text-white'
              }`}
            >
              {t.client.tabBookings}
            </button>
            <button
              type="button"
              onClick={() => setTab('profile')}
              className={`px-4 py-2 rounded-md text-xs font-semibold cursor-pointer ${
                tab === 'profile' ? 'bg-[#D6A84F] text-[#101A35]' : 'bg-white/10 text-white'
              }`}
            >
              {t.client.tabProfile}
            </button>
          </div>
        </div>

        {actionMsg && (
          <div className="p-3.5 rounded-md bg-emerald-50 border border-emerald-200 text-sm text-emerald-900">
            {actionMsg}
          </div>
        )}
        {errorMsg && (
          <div className="p-3.5 rounded-md bg-red-50 border border-red-200 text-sm text-red-900">
            {errorMsg}
          </div>
        )}

        {tab === 'bookings' ? (
          loading ? (
            <div className="h-48 rounded-xl bg-white border border-[#101A35]/10 animate-pulse" />
          ) : bookings.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#101A35]/10 p-12 text-center space-y-4">
              <p className="text-sm text-[#171717]/75">{t.client.noBookings}</p>
              <button
                type="button"
                onClick={() => navigate('/evenements')}
                className="px-5 py-2.5 rounded-md bg-[#101A35] text-white text-sm font-semibold cursor-pointer"
              >
                {t.client.browseEvents}
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((b) => (
                <div
                  key={b.id}
                  className="bg-white p-5 sm:p-6 rounded-xl border border-[#101A35]/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#171717]/65">
                      <span className="font-mono font-bold text-[#101A35]">{b.bookingNumber}</span>
                      <span>·</span>
                      <span className="tabular-nums">{b.eventDate} {b.eventTime}</span>
                      <span>·</span>
                      <span
                        className={`font-semibold ${
                          b.status === 'confirmed'
                            ? 'text-emerald-700'
                            : b.status === 'cancelled'
                              ? 'text-red-700'
                              : 'text-[#B68A35]'
                        }`}
                      >
                        {b.status === 'confirmed'
                          ? 'Confirmée'
                          : b.status === 'cancelled'
                            ? 'Annulée'
                            : 'En attente'}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-[#101A35]">{b.eventTitle}</h2>
                    <p className="text-xs text-[#171717]/75">
                      {b.eventVenue}, {b.eventCity} · {b.ticketTypeName} × {b.quantity} ·{' '}
                      <strong className="tabular-nums text-[#101A35]">
                        {b.totalMad.toLocaleString()} MAD
                      </strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleDownloadConfirmation(b)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#101A35]/20 text-xs font-semibold text-[#101A35] hover:bg-[#F5F6FA] cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{t.client.downloadReceipt}</span>
                    </button>
                    {b.status !== 'cancelled' && (
                      <button
                        type="button"
                        onClick={() => handleCancel(b.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>{t.client.cancelBooking}</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <form
            onSubmit={handleSaveProfile}
            className="bg-white p-6 sm:p-8 rounded-xl border border-[#101A35]/10 max-w-xl space-y-4"
          >
            <div>
              <label className="block text-xs font-semibold text-[#101A35] mb-1.5">{t.auth.name}</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-md border border-[#101A35]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#101A35] mb-1.5">{t.auth.phone}</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-11 px-3.5 rounded-md border border-[#101A35]/20 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#101A35] mb-1.5">{t.auth.city}</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full h-11 px-3.5 rounded-md border border-[#101A35]/20 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="px-6 py-3 rounded-md bg-[#101A35] text-white text-sm font-semibold hover:bg-[#19284F] cursor-pointer"
            >
              {savingProfile ? '...' : t.client.saveProfile}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
