import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Language, PublicUser, SiteSettings } from '../shared/types';
import { UI_COPY } from '../i18n/translations';

interface AppContextValue {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (typeof UI_COPY)[Language];
  route: string;
  navigate: (path: string) => void;
  user: PublicUser | null;
  token: string | null;
  authLoading: boolean;
  authModalOpen: boolean;
  authModalMode: 'login' | 'register' | 'forgot' | 'admin';
  openAuthModal: (mode?: 'login' | 'register' | 'forgot' | 'admin') => void;
  closeAuthModal: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (data: { name: string; email: string; phone: string; city: string; password: string }) => Promise<void>;
  adminLogin: (data: { email?: string; password?: string; passcode?: string }) => Promise<void>;
  adminBootstrap: (data: { name: string; email: string; password: string }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  authFetch: (url: string, options?: RequestInit) => Promise<Response>;
  settings: SiteSettings;
  refreshSettings: () => Promise<void>;
}

const DEFAULT_SETTINGS: SiteSettings = {
  companyName: 'EVENT PRO',
  address: '',
  city: 'Casablanca, Maroc',
  phone: '',
  email: '',
  whatsapp: '',
  mapEmbedQuery: '',
  instagramUrl: '',
  linkedinUrl: '',
  facebookUrl: '',
};

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('fr');
  const [route, setRoute] = useState<string>(() => window.location.pathname + window.location.search);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'forgot' | 'admin'>('login');
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname + window.location.search);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((path: string) => {
    if (path !== window.location.pathname + window.location.search) {
      window.history.pushState({}, '', path);
      setRoute(path);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const refreshSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        if (data.settings) setSettings(data.settings);
      }
    } catch {
      // Keep defaults on transient offline
    }
  }, []);

  useEffect(() => {
    void refreshSettings();
  }, [refreshSettings]);

  // Dynamic SEO title & meta description updates
  useEffect(() => {
    const pathname = route.split('?')[0];
    const titles: Record<string, Record<Language, string>> = {
      '/': {
        fr: 'EVENT PRO – Organisation & Réservation d’Événements à Casablanca',
        ar: 'EVENT PRO – تنظيم وحجز الفعاليات في الدار البيضاء',
        en: 'EVENT PRO – Event Planning & Booking in Casablanca, Morocco',
      },
      '/evenements': {
        fr: 'Catalogue des Événements à Casablanca & Maroc | EVENT PRO',
        ar: 'كتالوج الفعاليات في الدار البيضاء والمغرب | EVENT PRO',
        en: 'Events Catalog in Casablanca & Morocco | EVENT PRO',
      },
      '/organiser': {
        fr: 'Organiser un Événement à Casablanca – Devis Sur Mesure | EVENT PRO',
        ar: 'نظم فعاليتك في الدار البيضاء – طلب عرض سعر | EVENT PRO',
        en: 'Organize an Event in Casablanca – Custom Quote | EVENT PRO',
      },
      '/services': {
        fr: 'Nos Services Événementiels à Casablanca | EVENT PRO',
        ar: 'خدمات تنظيم الفعاليات بالدار البيضاء | EVENT PRO',
        en: 'Event Production Services in Casablanca | EVENT PRO',
      },
      '/a-propos': {
        fr: 'À Propos d’EVENT PRO – Organisateur Événement Maroc',
        ar: 'من نحن – EVENT PRO الدار البيضاء',
        en: 'About EVENT PRO – Casablanca Event Agency',
      },
      '/contact': {
        fr: 'Contact & WhatsApp – EVENT PRO Casablanca',
        ar: 'اتصل بنا – EVENT PRO الدار البيضاء',
        en: 'Contact & WhatsApp – EVENT PRO Casablanca',
      },
      '/espace-client': {
        fr: 'Espace Client & Réservations | EVENT PRO',
        ar: 'فضاء العميل والحجوزات | EVENT PRO',
        en: 'Client Dashboard | EVENT PRO',
      },
      '/admin': {
        fr: 'Administration | EVENT PRO',
        ar: 'لوحة الإدارة | EVENT PRO',
        en: 'Admin Dashboard | EVENT PRO',
      },
    };
    const matched = titles[pathname]?.[language] || titles['/'][language];
    document.title = matched;
  }, [route, language]);

  const authFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const headers = new Headers(options.headers || {});
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      if (options.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      return fetch(url, { ...options, headers });
    },
    [token],
  );

  const refreshUser = useCallback(async () => {
    if (!token) return;
    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        setToken(null);
        setUser(null);
      }
    } finally {
      setAuthLoading(false);
    }
  }, [token]);

  const login = useCallback(async (email: string, password: string) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Connexion impossible.');
    setToken(data.token);
    setUser(data.user);
    setAuthModalOpen(false);
  }, []);

  const register = useCallback(
    async (payload: { name: string; email: string; phone: string; city: string; password: string }) => {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Inscription impossible.');
      setToken(data.token);
      setUser(data.user);
      setAuthModalOpen(false);
    },
    [],
  );

  const adminLogin = useCallback(
    async (payload: { email?: string; password?: string; passcode?: string }) => {
      const res = await fetch('/api/auth/admin-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Accès administrateur refusé.');
      setToken(data.token);
      setUser(data.user);
      setAuthModalOpen(false);
      navigate('/admin');
    },
    [navigate],
  );

  const adminBootstrap = useCallback(
    async (payload: { name: string; email: string; password: string }) => {
      const res = await fetch('/api/auth/admin-bootstrap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Initialisation administrateur impossible.');
      setToken(data.token);
      setUser(data.user);
      setAuthModalOpen(false);
      navigate('/admin');
    },
    [navigate],
  );

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    const pathname = route.split('?')[0];
    if (pathname === '/espace-client' || pathname === '/admin') {
      navigate('/');
    }
  }, [navigate, route]);

  const openAuthModal = useCallback((mode: 'login' | 'register' | 'forgot' | 'admin' = 'login') => {
    setAuthModalMode(mode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        t: UI_COPY[language],
        route,
        navigate,
        user,
        token,
        authLoading,
        authModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        login,
        register,
        adminLogin,
        adminBootstrap,
        logout,
        refreshUser,
        authFetch,
        settings,
        refreshSettings,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
