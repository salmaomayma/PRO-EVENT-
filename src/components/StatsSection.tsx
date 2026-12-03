import React, { useEffect, useRef, useState } from 'react';
import { CalendarCheck, Handshake, Ticket, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface StatConfig {
  id: string;
  target: number;
  suffix: string;
  label: string;
  sublabel: string;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

export const StatsSection: React.FC = () => {
  const { language, t } = useApp();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [hasStarted, setHasStarted] = useState(false);

  const stats: StatConfig[] = [
    {
      id: 'events',
      target: 340,
      suffix: '+',
      label: t.home.stats.items.eventsLabel,
      sublabel: t.home.stats.items.eventsSub,
      icon: CalendarCheck,
    },
    {
      id: 'clients',
      target: 1250,
      suffix: '+',
      label: t.home.stats.items.clientsLabel,
      sublabel: t.home.stats.items.clientsSub,
      icon: Users,
    },
    {
      id: 'vendors',
      target: 85,
      suffix: '+',
      label: t.home.stats.items.vendorsLabel,
      sublabel: t.home.stats.items.vendorsSub,
      icon: Handshake,
    },
    {
      id: 'bookings',
      target: 18500,
      suffix: '+',
      label: t.home.stats.items.bookingsLabel,
      sublabel: t.home.stats.items.bookingsSub,
      icon: Ticket,
    },
  ];

  const [counts, setCounts] = useState<number[]>(() => stats.map(() => 0));

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setHasStarted(true);
      setCounts(stats.map((s) => s.target));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setHasStarted(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!hasStarted) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setCounts(stats.map((s) => s.target));
      return;
    }

    const durationMs = 1700;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Ease-out cubic for smooth, luxury deceleration
      const eased = 1 - Math.pow(1 - progress, 3);

      setCounts(stats.map((item) => Math.round(item.target * eased)));

      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      } else {
        setCounts(stats.map((item) => item.target));
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasStarted]);

  const locale = language === 'ar' ? 'ar-MA' : language === 'en' ? 'en-US' : 'fr-FR';

  return (
    <section
      ref={sectionRef}
      aria-labelledby="eventpro-stats-heading"
      className="bg-[#171717] text-white py-16 lg:py-20 border-y border-white/15"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/15 pb-8">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-semibold tracking-widest text-[#D6A84F] uppercase">
              {t.home.stats.kicker}
            </p>
            <h2
              id="eventpro-stats-heading"
              className="font-display text-3xl sm:text-4xl font-bold text-white text-balance"
            >
              {t.home.stats.title}
            </h2>
          </div>
          <p className="text-sm text-white/70 max-w-md">{t.home.stats.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, idx) => {
            const Icon = stat.icon;
            const currentVal = counts[idx] ?? 0;
            return (
              <div
                key={stat.id}
                className="bg-white/[0.03] border border-white/15 rounded-xl p-6 sm:p-7 flex flex-col justify-between gap-6 transition-colors hover:border-[#D6A84F]/60"
              >
                <div className="flex items-center justify-between">
                  <div className="w-11 h-11 rounded-lg bg-[#D6A84F]/10 border border-[#D6A84F]/30 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-[#D6A84F]" strokeWidth={1.75} />
                  </div>
                  <span className="font-mono text-xs text-white/40 tabular-nums">
                    0{idx + 1}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <p className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight tabular-nums">
                    {currentVal.toLocaleString(locale)}
                    <span className="text-[#D6A84F]">{stat.suffix}</span>
                  </p>
                  <h3 className="text-base font-semibold text-white">{stat.label}</h3>
                  <p className="text-xs text-white/60 leading-relaxed">{stat.sublabel}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
