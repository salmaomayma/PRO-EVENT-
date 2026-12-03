import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ImageWithFallback } from './ImageWithFallback';

interface WelcomePopupProps {
  ready: boolean;
}

const STORAGE_KEY = 'eventpro_welcome_seen';

export const WelcomePopup: React.FC<WelcomePopupProps> = ({ ready }) => {
  const { t, navigate } = useApp();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!ready) return;

    let alreadySeen = false;
    try {
      alreadySeen = window.localStorage.getItem(STORAGE_KEY) === '1';
    } catch {
      alreadySeen = false;
    }

    if (!alreadySeen) {
      const timer = window.setTimeout(() => {
        setOpen(true);
      }, 280);
      return () => window.clearTimeout(timer);
    }
  }, [ready]);

  const markSeenAndClose = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, '1');
    } catch {
      // Ignore storage failures in restricted contexts
    }
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        markSeenAndClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const handleAction = (path: string) => {
    markSeenAndClose();
    navigate(path);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="welcome-popup-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={markSeenAndClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#101A35]/75 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="welcome-popup-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-xl w-full overflow-hidden border border-[#D6A84F]/35 shadow-2xl"
          >
            {/* Visual Banner */}
            <div className="relative h-48 sm:h-56 bg-[#101A35] overflow-hidden">
              <ImageWithFallback
                src="/src/assets/images/hero_casablanca_gala_1796311611519.jpg"
                alt="EVENT PRO Casablanca"
                className="w-full h-full object-cover opacity-80"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#101A35] via-[#101A35]/45 to-transparent" />

              <button
                type="button"
                onClick={markSeenAndClose}
                aria-label={t.welcome.close}
                className="absolute top-4 end-4 w-9 h-9 rounded-full bg-[#101A35]/80 text-white hover:bg-[#D6A84F] hover:text-[#101A35] transition-colors flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="absolute bottom-5 inset-x-6 text-white space-y-1">
                <p className="text-[11px] font-semibold tracking-widest text-[#D6A84F] uppercase">
                  EVENT PRO · Casablanca, Maroc
                </p>
                <h2
                  id="welcome-popup-title"
                  className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight"
                >
                  {t.welcome.title}
                </h2>
              </div>
            </div>

            {/* Content & Actions */}
            <div className="p-6 sm:p-8 space-y-5">
              <p className="text-sm sm:text-base text-[#171717]/80 leading-relaxed">
                {t.welcome.message}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 py-3 border-y border-[#101A35]/10 text-xs">
                <div>
                  <p className="font-semibold text-[#101A35]">{t.welcome.pillar1Title}</p>
                  <p className="text-[#171717]/65 mt-0.5">{t.welcome.pillar1Sub}</p>
                </div>
                <div>
                  <p className="font-semibold text-[#101A35]">{t.welcome.pillar2Title}</p>
                  <p className="text-[#171717]/65 mt-0.5">{t.welcome.pillar2Sub}</p>
                </div>
                <div>
                  <p className="font-semibold text-[#101A35]">{t.welcome.pillar3Title}</p>
                  <p className="text-[#171717]/65 mt-0.5">{t.welcome.pillar3Sub}</p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleAction('/evenements')}
                  className="flex-1 py-3 px-5 rounded-md bg-[#101A35] text-white text-sm font-semibold hover:bg-[#D6A84F] hover:text-[#101A35] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>{t.welcome.ctaEvents}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={() => handleAction('/organiser')}
                  className="flex-1 py-3 px-5 rounded-md border border-[#101A35]/20 text-[#101A35] text-sm font-semibold hover:bg-[#F5F6FA] transition-colors cursor-pointer"
                >
                  {t.welcome.ctaOrganize}
                </button>
              </div>

              <button
                type="button"
                onClick={markSeenAndClose}
                className="w-full text-center text-xs font-medium text-[#171717]/55 hover:text-[#101A35] transition-colors cursor-pointer"
              >
                {t.welcome.dismiss}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
