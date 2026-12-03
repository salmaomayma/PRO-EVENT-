import React from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import type { EventItem } from '../shared/types';
import { useApp } from '../context/AppContext';
import { CATEGORY_LABELS } from '../i18n/translations';
import { ImageWithFallback } from './ImageWithFallback';

interface EventCardProps {
  event: EventItem;
  actionLabel: string;
}

export const EventCard: React.FC<EventCardProps> = ({ event, actionLabel }) => {
  const { language, navigate, t } = useApp();

  const title =
    language === 'ar' ? event.titleAr || event.title : language === 'en' ? event.titleEn || event.title : event.title;
  const shortDesc =
    language === 'ar'
      ? event.shortDescAr || event.shortDesc
      : language === 'en'
        ? event.shortDescEn || event.shortDesc
        : event.shortDesc;
  const categoryLabel = CATEGORY_LABELS[language][event.category] || event.category;

  const formattedDate = new Intl.DateTimeFormat(
    language === 'ar' ? 'ar-MA' : language === 'en' ? 'en-GB' : 'fr-FR',
    { day: 'numeric', month: 'short', year: 'numeric' },
  ).format(new Date(`${event.date}T00:00:00`));

  return (
    <article className="group bg-white rounded-xl border border-[#101A35]/10 overflow-hidden shadow-xs hover:shadow-md transition-all duration-200 flex flex-col">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F5F6FA]">
        <ImageWithFallback
          src={event.images[0]}
          alt={title}
          fallbackTitle={title}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
        />
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-2.5">
          {/* Zero-pill clean typographic metadata */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[#171717]/65">
            <span className="text-[#B68A35] font-semibold">{categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{formattedDate}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{event.time}</span>
          </div>

          <h3 className="font-display text-xl font-bold text-[#101A35] leading-snug line-clamp-2">
            {title}
          </h3>

          <p className="text-sm text-[#171717]/75 line-clamp-2 leading-relaxed">{shortDesc}</p>
        </div>

        <div className="space-y-3 pt-3 border-t border-[#101A35]/10">
          <div className="flex items-center justify-between gap-2 text-xs text-[#171717]/70">
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="w-3.5 h-3.5 text-[#D6A84F] shrink-0" />
              <span className="truncate">
                {event.venue}, {event.city}
              </span>
            </span>
            <span className="tabular-nums whitespace-nowrap shrink-0 font-medium">
              {event.availableSeats > 0
                ? `${event.availableSeats} ${t.home.seatsLeft}`
                : t.catalog.soldOut}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="block text-[11px] text-[#171717]/55">{t.home.fromPrice}</span>
              <span className="text-lg font-bold text-[#101A35] tabular-nums">
                {event.priceMad.toLocaleString()} MAD
              </span>
            </div>

            <button
              type="button"
              onClick={() => navigate(`/evenements/${event.slug}`)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md bg-[#101A35] text-white text-xs font-semibold hover:bg-[#D6A84F] hover:text-[#101A35] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{actionLabel}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
