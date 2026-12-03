/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AuthModal } from './components/AuthModal';
import { Footer } from './components/Footer';
import { LoadingSplash } from './components/LoadingSplash';
import { Navbar } from './components/Navbar';
import { WelcomePopup } from './components/WelcomePopup';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ClientDashboardPage } from './pages/ClientDashboardPage';
import { ContactPage } from './pages/ContactPage';
import { EventDetailPage } from './pages/EventDetailPage';
import { EventsPage } from './pages/EventsPage';
import { HomePage } from './pages/HomePage';
import { OrganizePage } from './pages/OrganizePage';
import { ServicesPage } from './pages/ServicesPage';

const AppRouter: React.FC = () => {
  const { route } = useApp();
  const pathname = route.split('?')[0];

  let page: React.ReactNode = <HomePage />;
  if (pathname === '/evenements') {
    page = <EventsPage />;
  } else if (pathname.startsWith('/evenements/')) {
    const slug = pathname.replace('/evenements/', '').split('/')[0];
    page = <EventDetailPage slug={slug} />;
  } else if (pathname === '/organiser') {
    page = <OrganizePage />;
  } else if (pathname === '/services') {
    page = <ServicesPage />;
  } else if (pathname === '/a-propos') {
    page = <AboutPage />;
  } else if (pathname === '/contact') {
    page = <ContactPage />;
  } else if (pathname === '/espace-client') {
    page = <ClientDashboardPage />;
  } else if (pathname === '/admin') {
    page = <AdminDashboardPage />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#171717]">
      <Navbar />
      <main className="flex-1">{page}</main>
      <Footer />
      <AuthModal />
    </div>
  );
};

export default function App() {
  const [splashDone, setSplashDone] = useState(false);
  const handleSplashComplete = useCallback(() => {
    setSplashDone(true);
  }, []);

  return (
    <AppProvider>
      {!splashDone && <LoadingSplash durationMs={8000} onComplete={handleSplashComplete} />}
      <WelcomePopup ready={splashDone} />
      <AppRouter />
    </AppProvider>
  );
}
