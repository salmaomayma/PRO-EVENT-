import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SERVICE_OFFERINGS } from '../data/servicesData';
import { ImageWithFallback } from '../components/ImageWithFallback';

export const ServicesPage: React.FC = () => {
  const { language, t, navigate } = useApp();

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#101A35] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <h1 className="font-display text-3xl sm:text-5xl font-bold">{t.services.title}</h1>
          <p className="text-sm sm:text-base text-white/80 max-w-2xl">{t.services.subtitle}</p>
        </div>
      </section>

      <section className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {SERVICE_OFFERINGS.map((service, idx) => (
            <article
              key={service.id}
              className="rounded-xl border border-[#101A35]/10 bg-white overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
            >
              <div className="aspect-[4/3] bg-[#F5F6FA] overflow-hidden">
                <ImageWithFallback
                  src={service.image}
                  alt={service.title[language]}
                  fallbackTitle={service.title[language]}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <span className="font-mono text-xs font-semibold text-[#B68A35] tabular-nums">
                    0{idx + 1}.
                  </span>
                  <h2 className="font-display text-2xl font-bold text-[#101A35]">
                    {service.title[language]}
                  </h2>
                  <p className="text-sm text-[#171717]/75 leading-relaxed">
                    {service.description[language]}
                  </p>

                  <div className="pt-2 space-y-1.5">
                    <p className="text-xs font-semibold text-[#101A35]">{t.services.benefitsLabel}</p>
                    <ul className="space-y-1.5">
                      {service.benefits[language].map((b) => (
                        <li key={b} className="flex items-start gap-2 text-xs text-[#171717]/80">
                          <Check className="w-3.5 h-3.5 text-[#D6A84F] mt-0.5 shrink-0" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/organiser?service=${encodeURIComponent(service.title.fr)}`)}
                  className="w-full py-2.5 px-4 rounded-md bg-[#101A35] text-white text-xs font-semibold hover:bg-[#D6A84F] hover:text-[#101A35] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{t.services.ctaQuote}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
