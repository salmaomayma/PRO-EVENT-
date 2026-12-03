import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ContactPage: React.FC = () => {
  const { t, settings } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Envoi impossible.');
      setSent(true);
      setName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur lors de l’envoi.');
    } finally {
      setSubmitting(false);
    }
  };

  const cleanWhatsapp = settings.whatsapp.replace(/[^\d]/g, '');

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#101A35] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <h1 className="font-display text-3xl sm:text-5xl font-bold">{t.contact.title}</h1>
          <p className="text-sm sm:text-base text-white/80 max-w-2xl">{t.contact.subtitle}</p>
        </div>
      </section>

      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Contact Form */}
          <div className="lg:col-span-7">
            <div className="p-6 sm:p-8 rounded-xl border border-[#101A35]/15 bg-white shadow-xs">
              <h2 className="font-display text-2xl font-bold text-[#101A35] mb-5">{t.contact.formTitle}</h2>

              {sent ? (
                <div className="p-6 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 space-y-3">
                  <div className="flex items-center gap-2 font-semibold">
                    <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                    <span>{t.contact.sentSuccess}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSent(false)}
                    className="text-xs font-semibold underline cursor-pointer"
                  >
                    Envoyer un autre message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {error && (
                    <div className="p-3 rounded-md bg-red-50 border border-red-200 text-xs text-red-800">
                      {error}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#101A35] mb-1.5">
                        {t.contact.name}
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-md border border-[#101A35]/20 text-sm focus:outline-none focus:border-[#D6A84F]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#101A35] mb-1.5">
                        {t.contact.email}
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-md border border-[#101A35]/20 text-sm focus:outline-none focus:border-[#D6A84F]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#101A35] mb-1.5">
                        {t.contact.phone}
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-md border border-[#101A35]/20 text-sm focus:outline-none focus:border-[#D6A84F]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#101A35] mb-1.5">
                        {t.contact.subject}
                      </label>
                      <input
                        type="text"
                        required
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className="w-full h-11 px-3.5 rounded-md border border-[#101A35]/20 text-sm focus:outline-none focus:border-[#D6A84F]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#101A35] mb-1.5">
                      {t.contact.message}
                    </label>
                    <textarea
                      rows={5}
                      required
                      minLength={10}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full p-3.5 rounded-md border border-[#101A35]/20 text-sm focus:outline-none focus:border-[#D6A84F]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-3 rounded-md bg-[#101A35] text-white text-sm font-semibold hover:bg-[#D6A84F] hover:text-[#101A35] transition-colors cursor-pointer"
                  >
                    {submitting ? '...' : t.contact.sendBtn}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Casablanca Office Details (Never invent fake coordinates) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 rounded-xl bg-[#F5F6FA] border border-[#101A35]/10 space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#101A35]">{t.contact.infoTitle}</h2>

              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#D6A84F] mt-1 shrink-0" />
                  <div>
                    <p className="font-semibold text-[#101A35]">{t.contact.addressLabel}</p>
                    <p className="text-[#171717]/75">
                      {settings.address ? `${settings.address}, ${settings.city}` : `${settings.city} — (${t.contact.toComplete})`}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#D6A84F] mt-1 shrink-0" />
                  <div>
                    <p className="font-semibold text-[#101A35]">{t.contact.phoneLabel}</p>
                    <p className="text-[#171717]/75 tabular-nums">
                      {settings.phone || `(${t.contact.toComplete})`}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#D6A84F] mt-1 shrink-0" />
                  <div>
                    <p className="font-semibold text-[#101A35]">{t.contact.emailLabel}</p>
                    <p className="text-[#171717]/75">
                      {settings.email || `(${t.contact.toComplete})`}
                    </p>
                  </div>
                </div>
              </div>

              {/* WhatsApp Button */}
              <div className="pt-2">
                {cleanWhatsapp ? (
                  <a
                    href={`https://wa.me/${cleanWhatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 px-4 rounded-md bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>{t.contact.whatsappBtn}</span>
                  </a>
                ) : (
                  <div className="p-3 rounded-md border border-dashed border-[#101A35]/20 text-xs text-[#171717]/65 flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span>{t.contact.whatsappMissing}</span>
                  </div>
                )}
              </div>

              {/* Social Links (rendered when configured) */}
              {(settings.instagramUrl || settings.linkedinUrl || settings.facebookUrl) && (
                <div className="pt-3 border-t border-[#101A35]/10 flex flex-wrap gap-3 text-xs font-semibold text-[#101A35]">
                  {settings.instagramUrl && (
                    <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#B68A35]">
                      Instagram
                    </a>
                  )}
                  {settings.linkedinUrl && (
                    <a href={settings.linkedinUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#B68A35]">
                      LinkedIn
                    </a>
                  )}
                  {settings.facebookUrl && (
                    <a href={settings.facebookUrl} target="_blank" rel="noopener noreferrer" className="hover:text-[#B68A35]">
                      Facebook
                    </a>
                  )}
                </div>
              )}
            </div>

            {/* Real Google Map once configured */}
            <div className="p-6 rounded-xl border border-[#101A35]/10 bg-white space-y-3">
              <h3 className="text-sm font-bold text-[#101A35]">{t.contact.mapTitle}</h3>
              {settings.mapEmbedQuery ? (
                <div className="h-64 rounded-lg overflow-hidden border border-[#101A35]/10">
                  <iframe
                    title="EVENT PRO Casablanca"
                    src={`https://maps.google.com/maps?q=${encodeURIComponent(settings.mapEmbedQuery)}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                    className="w-full h-full border-0"
                    loading="lazy"
                  />
                </div>
              ) : (
                <div className="h-44 rounded-lg bg-[#F5F6FA] border border-dashed border-[#101A35]/20 p-5 flex items-center justify-center text-center text-xs text-[#171717]/70 leading-relaxed">
                  {t.contact.mapPending}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
