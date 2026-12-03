import React from 'react';
import { useApp } from '../context/AppContext';
import { ImageWithFallback } from '../components/ImageWithFallback';

export const AboutPage: React.FC = () => {
  const { t, navigate } = useApp();

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#101A35] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <h1 className="font-display text-3xl sm:text-5xl font-bold">{t.about.title}</h1>
          <p className="text-sm sm:text-base text-white/80 max-w-2xl">{t.about.subtitle}</p>
        </div>
      </section>

      <section className="py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold tracking-widest text-[#B68A35] uppercase">
              Casablanca · {t.slogan}
            </p>
            <h2 className="font-display text-3xl font-bold text-[#101A35]">{t.about.storyTitle}</h2>
            <p className="text-base text-[#171717]/80 leading-relaxed">{t.about.storyBody}</p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/evenements')}
                className="px-5 py-3 rounded-md bg-[#101A35] text-white text-sm font-semibold hover:bg-[#19284F] cursor-pointer"
              >
                {t.hero.ctaDiscover}
              </button>
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="px-5 py-3 rounded-md border border-[#101A35]/20 text-[#101A35] text-sm font-semibold hover:bg-[#F5F6FA] cursor-pointer"
              >
                {t.nav.contact}
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 aspect-[4/3] rounded-xl overflow-hidden border border-[#101A35]/10 bg-[#F5F6FA]">
            <ImageWithFallback
              src="/src/assets/images/event_wedding_palace_1796311612642.jpg"
              alt="EVENT PRO Casablanca"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="py-14 bg-[#F5F6FA] border-t border-[#101A35]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <h2 className="font-display text-3xl font-bold text-[#101A35]">{t.about.valuesTitle}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.about.values.map((val, idx) => (
              <div key={val.title} className="p-6 rounded-xl bg-white border border-[#101A35]/10 space-y-2.5">
                <span className="font-mono text-xs font-semibold text-[#B68A35] tabular-nums">
                  0{idx + 1}.
                </span>
                <h3 className="text-lg font-bold text-[#101A35]">{val.title}</h3>
                <p className="text-sm text-[#171717]/75 leading-relaxed">{val.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
