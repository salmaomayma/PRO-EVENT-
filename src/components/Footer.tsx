import React from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Footer: React.FC = () => {
  const { t, navigate, settings, openAuthModal, user } = useApp();

  return (
    <footer className="bg-[#101A35] text-white border-t border-[#D6A84F]/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded bg-[#D6A84F] text-[#101A35] font-display text-lg font-bold">
                E
              </span>
              <span className="font-display text-2xl font-bold tracking-wider">
                EVENT <span className="text-[#D6A84F]">PRO</span>
              </span>
            </div>
            <p className="text-sm text-[#D6A84F] font-medium">{t.slogan}</p>
            <p className="text-sm text-white/75 leading-relaxed">{t.footer.seoNote}</p>
          </div>

          {/* Navigation Column */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold tracking-wide text-[#D6A84F]">Navigation</h3>
            <ul className="space-y-2 text-sm text-white/80">
              <li>
                <button type="button" onClick={() => navigate('/')} className="hover:text-[#D6A84F] transition-colors cursor-pointer">
                  {t.nav.home}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/evenements')} className="hover:text-[#D6A84F] transition-colors cursor-pointer">
                  {t.nav.events}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/organiser')} className="hover:text-[#D6A84F] transition-colors cursor-pointer">
                  {t.nav.organize}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/services')} className="hover:text-[#D6A84F] transition-colors cursor-pointer">
                  {t.nav.services}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('/a-propos')} className="hover:text-[#D6A84F] transition-colors cursor-pointer">
                  {t.nav.about}
                </button>
              </li>
            </ul>
          </div>

          {/* Casablanca Contact Column */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold tracking-wide text-[#D6A84F]">Casablanca, Maroc</h3>
            <ul className="space-y-2.5 text-sm text-white/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D6A84F] mt-0.5 shrink-0" />
                <span>
                  {settings.address
                    ? `${settings.address}, ${settings.city}`
                    : `${settings.city} (${t.contact.toComplete})`}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#D6A84F] shrink-0" />
                <span className="tabular-nums">{settings.phone || t.contact.toComplete}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#D6A84F] shrink-0" />
                <span>{settings.email || t.contact.toComplete}</span>
              </li>
            </ul>
          </div>

          {/* Account & Admin Column */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold tracking-wide text-[#D6A84F]">Espaces dédiés</h3>
            <ul className="space-y-2 text-sm text-white/80">
              <li>
                <button
                  type="button"
                  onClick={() => (user ? navigate('/espace-client') : openAuthModal('login'))}
                  className="hover:text-[#D6A84F] transition-colors cursor-pointer"
                >
                  {t.nav.clientSpace}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => (user?.role === 'admin' ? navigate('/admin') : openAuthModal('admin'))}
                  className="hover:text-[#D6A84F] transition-colors cursor-pointer"
                >
                  {t.footer.adminAccess}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="hover:text-[#D6A84F] transition-colors cursor-pointer"
                >
                  {t.nav.contact}
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/60">
          <p>
            © {new Date().getFullYear()} EVENT PRO — Casablanca, Maroc. {t.footer.rights}
          </p>
          <p className="text-white/50">{t.slogan}</p>
        </div>
      </div>
    </footer>
  );
};
