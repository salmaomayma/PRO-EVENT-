import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useApp } from '../context/AppContext';

interface LoadingSplashProps {
  durationMs?: number;
  onComplete: () => void;
}

export const LoadingSplash: React.FC<LoadingSplashProps> = ({
  durationMs = 8000,
  onComplete,
}) => {
  const { language, t } = useApp();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  const radius = 96;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    const start = performance.now();
    let frameId = 0;

    const step = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / durationMs);
      setProgress(ratio);

      if (ratio < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        setVisible(false);
        const timer = window.setTimeout(onComplete, 450);
        return () => window.clearTimeout(timer);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [durationMs, onComplete]);

  const handleSkip = () => {
    setVisible(false);
    window.setTimeout(onComplete, 300);
  };

  const dashOffset = circumference * (1 - progress);
  const skipLabel = language === 'ar' ? 'تخطي' : language === 'en' ? 'Skip' : 'Passer';

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="eventpro-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 bg-[#0A0A0A] text-white flex flex-col items-center justify-center p-6 select-none"
          role="status"
          aria-live="polite"
          aria-label="EVENT PRO"
        >
          <div className="relative flex items-center justify-center w-60 h-60 sm:w-68 sm:h-68">
            <svg
              viewBox="0 0 220 220"
              className="w-full h-full -rotate-90"
              aria-hidden="true"
            >
              {/* Hairline dark-gold track */}
              <circle
                cx="110"
                cy="110"
                r={radius}
                fill="none"
                stroke="rgba(214, 168, 79, 0.16)"
                strokeWidth="1.5"
              />
              {/* Subtle outer accent hair-ring */}
              <circle
                cx="110"
                cy="110"
                r={radius + 9}
                fill="none"
                stroke="rgba(255, 255, 255, 0.06)"
                strokeWidth="1"
              />
              {/* Progressive golden circle */}
              <circle
                cx="110"
                cy="110"
                r={radius}
                fill="none"
                stroke="#D6A84F"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>

            {/* Centered Typographic Logo */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-0 flex flex-col items-center justify-center text-center px-6"
            >
              <span className="font-display text-2xl sm:text-3xl font-bold tracking-[0.2em] text-white whitespace-nowrap">
                EVENT <span className="text-[#D6A84F]">PRO</span>
              </span>
              <span className="mt-2 text-[11px] font-medium tracking-widest text-white/55">
                CASABLANCA
              </span>
            </motion.div>
          </div>

          <div className="mt-8 flex flex-col items-center gap-3 text-center">
            <p className="text-xs sm:text-sm text-[#D6A84F]/90 tracking-wide">
              {t.slogan}
            </p>
            <span className="font-mono text-xs text-white/45 tabular-nums">
              {Math.round(progress * 100)}%
            </span>
          </div>

          <button
            type="button"
            onClick={handleSkip}
            className="absolute bottom-8 right-8 text-xs font-medium text-white/45 hover:text-[#D6A84F] transition-colors cursor-pointer"
          >
            {skipLabel}
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
