import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import {
  ArrowRight,
  Award,
  ClipboardCheck,
  Compass,
  SlidersHorizontal,
  UtensilsCrossed,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const STEP_ICONS = [
  ClipboardCheck,
  Compass,
  UtensilsCrossed,
  SlidersHorizontal,
  Award,
];

export const EventTimelineSection: React.FC = () => {
  const { t, navigate } = useApp();
  const prefersReducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ['start 75%', 'end 65%'],
  });

  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const steps = t.home.timeline.steps;

  return (
    <section
      aria-labelledby="eventpro-timeline-heading"
      className="py-16 lg:py-24 bg-white border-b border-[#101A35]/10"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-12 mb-12 border-b border-[#101A35]/10">
          <div className="space-y-3 max-w-2xl">
            <p className="text-xs font-semibold tracking-widest text-[#B68A35] uppercase">
              {t.home.timeline.kicker}
            </p>
            <h2
              id="eventpro-timeline-heading"
              className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-[#101A35] text-balance leading-[1.12]"
            >
              {t.home.timeline.title}
            </h2>
            <p className="text-sm sm:text-base text-[#171717]/75 leading-relaxed">
              {t.home.timeline.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate('/organiser')}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#101A35] hover:bg-[#1a2952] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{t.home.timeline.cta}</span>
            <ArrowRight className="w-4 h-4 text-[#D6A84F] rtl:rotate-180" />
          </button>
        </div>

        {/* Chronological Animated Timeline */}
        <div ref={trackRef} className="relative">
          {/* Base vertical rail */}
          <div
            aria-hidden="true"
            className="absolute top-5 bottom-5 start-5 md:start-1/2 -translate-x-1/2 rtl:translate-x-1/2 w-0.5 bg-[#101A35]/10 rounded-full"
          />

          {/* Scroll-driven progressive golden rail */}
          <motion.div
            aria-hidden="true"
            style={prefersReducedMotion ? { scaleY: 1 } : { scaleY: lineScaleY }}
            className="absolute top-5 bottom-5 start-5 md:start-1/2 -translate-x-1/2 rtl:translate-x-1/2 w-0.5 bg-gradient-to-b from-[#D6A84F] via-[#D6A84F] to-[#101A35] origin-top rounded-full"
          />

          <ol className="space-y-10 md:space-y-14">
            {steps.map((step, idx) => {
              const Icon = STEP_ICONS[idx % STEP_ICONS.length];
              const isEven = idx % 2 === 0;
              const isFinalDay = idx === steps.length - 1;

              return (
                <li
                  key={step.code}
                  className="relative grid grid-cols-[40px_1fr] md:grid-cols-[1fr_64px_1fr] gap-4 md:gap-8 items-start md:items-center"
                >
                  {/* Center / Start Timeline Medallion */}
                  <div className="col-start-1 row-start-1 md:col-start-2 flex justify-center pt-1 md:pt-0">
                    <motion.div
                      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.75 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true, amount: 0.35 }}
                      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                      className={`relative z-10 w-10 h-10 md:w-12 md:h-12 rounded-full flex items-center justify-center border-2 transition-colors ${
                        isFinalDay
                          ? 'bg-[#D6A84F] border-[#101A35] text-[#101A35] shadow-md'
                          : 'bg-[#101A35] border-[#D6A84F] text-[#D6A84F] shadow-sm'
                      }`}
                    >
                      <Icon className="w-4 h-4 md:w-5 md:h-5" strokeWidth={1.75} />
                    </motion.div>
                  </div>

                  {/* Step Detail Card */}
                  <motion.article
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{
                      duration: 0.55,
                      delay: 0.05,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`col-start-2 row-start-1 ${
                      isEven ? 'md:col-start-1' : 'md:col-start-3'
                    } bg-[#F5F6FA] border rounded-xl p-6 sm:p-7 space-y-4 transition-colors ${
                      isFinalDay
                        ? 'border-[#D6A84F]/60 bg-gradient-to-br from-[#F5F6FA] to-[#D6A84F]/10'
                        : 'border-[#101A35]/10 hover:border-[#D6A84F]/50'
                    }`}
                  >
                    <p className="font-mono text-xs font-semibold tracking-wider text-[#B68A35] uppercase tabular-nums">
                      {step.code} · {step.timeframe}
                    </p>

                    <h3 className="font-display text-2xl font-bold text-[#101A35] leading-snug">
                      {step.title}
                    </h3>

                    <p className="text-sm text-[#171717]/80 leading-relaxed">
                      {step.description}
                    </p>

                    <div className="pt-3 border-t border-[#101A35]/10 flex flex-wrap items-baseline justify-between gap-2 text-xs">
                      <span className="font-medium text-[#171717]/55 uppercase tracking-wider">
                        {t.home.timeline.deliverableLabel}
                      </span>
                      <span className="font-semibold text-[#101A35]">{step.deliverable}</span>
                    </div>
                  </motion.article>

                  {/* Opposing Editorial Timeframe Callout (Desktop) */}
                  <motion.div
                    aria-hidden="true"
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{
                      duration: 0.5,
                      delay: 0.1,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`hidden md:flex flex-col justify-center row-start-1 ${
                      isEven
                        ? 'md:col-start-3 md:items-start md:text-start'
                        : 'md:col-start-1 md:items-end md:text-end'
                    }`}
                  >
                    <span className="font-mono text-xs font-semibold tracking-widest uppercase text-[#B68A35] tabular-nums">
                      {step.code}
                    </span>
                    <span
                      className={`font-display text-4xl lg:text-5xl font-bold tabular-nums tracking-tight ${
                        isFinalDay ? 'text-[#B68A35]' : 'text-[#101A35]/15'
                      }`}
                    >
                      {step.timeframe}
                    </span>
                  </motion.div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
};
