import React, { useState } from 'react';
import { Menu, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Language } from '../shared/types';

export const Navbar: React.FC = () => {
  const { language, setLanguage, t, route, navigate, user, openAuthModal, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const currentPath = route.split('?')[0];

  const navItems = [
    { path: '/', label: t.nav.home },
    { path: '/evenements', label: t.nav.events },
    { path: '/organiser', label: t.nav.organize },
    { path: '/services', label: t.nav.services },
    { path: '/a-propos', label: t.nav.about },
    { path: '/contact', label: t.nav.contact },
  ];

  const handleNav = (path: string) => {
    setMobileOpen(false);
    navigate(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#101A35]/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-6">
        {/* Zone 1: Clean single-line typographic brand wordmark */}
        <button
          type="button"
          onClick={() => handleNav('/')}
          className="flex items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-[#D6A84F] rounded-sm whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span
            aria-hidden="true"
            className="inline-flex items-center justify-center w-8 h-8 rounded bg-[#101A35] text-[#D6A84F] font-display text-lg font-bold tracking-tight"
          >
            E
          </span>
          <span className="font-display text-xl sm:text-2xl font-bold tracking-wider text-[#101A35] whitespace-nowrap">
            EVENT <span className="text-[#D6A84F]">PRO</span>
          </span>
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden xl:flex items-center gap-6" aria-label="Main navigation">
          {navItems.map((item) => {
            const active =
              item.path === '/'
                ? currentPath === '/'
                : currentPath === item.path || currentPath.startsWith(`${item.path}/`);
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'text-[#101A35]' : 'text-[#171717]/75 hover:text-[#101A35]'
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute bottom-0 inset-x-0 h-0.5 bg-[#D6A84F]" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language selector + auth + primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <div
            className="hidden sm:flex items-center border border-[#101A35]/15 rounded-md p-0.5 bg-[#F5F6FA]"
            role="group"
            aria-label="Language selector"
          >
            {(['fr', 'ar', 'en'] as Language[]).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => setLanguage(lang)}
                className={`px-2 py-1 text-xs font-semibold rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  language === lang
                    ? 'bg-[#101A35] text-white'
                    : 'text-[#171717]/70 hover:text-[#101A35]'
                }`}
              >
                {lang.toUpperCase()}
              </button>
            ))}
          </div>

          {user ? (
            <div className="hidden md:flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleNav(user.role === 'admin' ? '/admin' : '/espace-client')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-[#101A35] hover:text-[#B68A35] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <User className="w-4 h-4 text-[#D6A84F]" />
                <span className="max-w-[120px] truncate">
                  {user.role === 'admin' ? t.nav.adminSpace : user.name.split(' ')[0]}
                </span>
              </button>
              <button
                type="button"
                onClick={logout}
                className="text-xs font-medium text-[#171717]/60 hover:text-[#101A35] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.nav.logout}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal('login')}
              className="hidden md:inline-flex items-center px-3 py-2 text-sm font-medium text-[#101A35] hover:text-[#B68A35] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.nav.login}
            </button>
          )}

          <button
            type="button"
            onClick={() => handleNav('/evenements')}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2.5 text-xs sm:text-sm font-semibold rounded-md bg-[#101A35] text-white hover:bg-[#19284F] border border-[#D6A84F]/40 transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.nav.bookNow}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="xl:hidden inline-flex items-center justify-center w-11 h-11 rounded-md border border-[#101A35]/15 text-[#101A35] hover:bg-[#F5F6FA] cursor-pointer"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="xl:hidden bg-white border-t border-[#101A35]/10 px-4 py-4 space-y-2">
          <div className="flex items-center justify-between pb-3 border-b border-[#101A35]/10 sm:hidden">
            <span className="text-xs font-medium text-[#171717]/60">Langue / اللغة</span>
            <div className="flex items-center gap-1">
              {(['fr', 'ar', 'en'] as Language[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLanguage(lang)}
                  className={`px-2.5 py-1.5 text-xs font-semibold rounded cursor-pointer ${
                    language === lang ? 'bg-[#101A35] text-white' : 'bg-[#F5F6FA] text-[#171717]'
                  }`}
                >
                  {lang.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-1">
            {navItems.map((item) => {
              const active = currentPath === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNav(item.path)}
                  className={`w-full text-start px-3 py-3 rounded-md text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#F5F6FA] text-[#101A35] font-semibold'
                      : 'text-[#171717]/80 hover:bg-[#F5F6FA]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#101A35]/10 flex flex-col gap-2">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNav(user.role === 'admin' ? '/admin' : '/espace-client')}
                  className="w-full py-3 px-4 rounded-md bg-[#F5F6FA] text-[#101A35] text-sm font-semibold text-start cursor-pointer"
                >
                  {user.role === 'admin' ? t.nav.adminSpace : t.nav.clientSpace} ({user.name})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className="w-full py-3 px-4 rounded-md border border-[#101A35]/15 text-sm font-medium text-[#171717] cursor-pointer"
                >
                  {t.nav.logout}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  openAuthModal('login');
                }}
                className="w-full py-3 px-4 rounded-md border border-[#101A35]/20 text-sm font-semibold text-[#101A35] cursor-pointer"
              >
                {t.nav.login}
              </button>
            )}
            <button
              type="button"
              onClick={() => handleNav('/evenements')}
              className="w-full py-3 px-4 rounded-md bg-[#101A35] text-white text-sm font-semibold cursor-pointer"
            >
              {t.nav.bookNow}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
