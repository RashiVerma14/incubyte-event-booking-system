import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Calendar, MapPin, Users } from 'lucide-react';
import { EventItem } from '../../types/event.types';
import { formatCurrency, formatEventDate, formatEventTime } from '../../utils/formatters';

interface EventCardProps {
  event: EventItem;
}

const CATEGORY_COLORS: Record<string, string> = {
  Concert: 'bg-violet-100 text-violetPrimary',
  Festival: 'bg-orange-100 text-orange-700',
  Theatre: 'bg-rose-100 text-rose-700',
  Sports: 'bg-emerald-100 text-emerald-700',
  Conference: 'bg-sky-100 text-sky-700',
  Comedy: 'bg-amber-100 text-amber-800',
};

export const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const isSoldOut = event.availableSeats <= 0;
  const isLowSeats = event.availableSeats > 0 && event.availableSeats <= 20;
  const categoryBadge =
    CATEGORY_COLORS[event.category] ?? 'bg-lavenderSoft text-violetPrimary';

  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ type: 'spring', stiffness: 280, damping: 22 }}
      className="group rounded-3xl bg-white border border-slate-100 overflow-hidden shadow-card hover:shadow-glow transition-shadow flex flex-col"
    >
      <div className="relative h-52 overflow-hidden bg-slate-100">
        <img
          src={event.imageUrl}
          alt={event.name}
          loading="lazy"
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/60 via-transparent to-transparent" />
        <span
          className={`absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold shadow-sm ${categoryBadge}`}
        >
          {event.category}
        </span>

        {isSoldOut ? (
          <span className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold bg-navy text-white">
            Sold Out
          </span>
        ) : isLowSeats ? (
          <span className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-bold bg-coralAccent text-white">
            Only {event.availableSeats} left
          </span>
        ) : null}

        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white text-xs font-semibold">
          <span className="inline-flex items-center gap-1.5 bg-navy/60 backdrop-blur-sm px-2.5 py-1 rounded-lg">
            <Calendar className="h-3.5 w-3.5 text-orangeWarm" />
            {formatEventDate(event.dateTime)} · {formatEventTime(event.dateTime)}
          </span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <h3 className="text-lg font-extrabold text-navy line-clamp-1 group-hover:text-violetPrimary transition-colors">
          {event.name}
        </h3>

        <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500 line-clamp-1">
          <MapPin className="h-4 w-4 shrink-0 text-coralAccent" />
          <span className="truncate">{event.venue}</span>
        </p>

        <div className="mt-3 flex items-center gap-1.5 text-xs font-semibold text-slate-600">
          <Users className="h-4 w-4 text-violetElectric" />
          <span>
            {event.availableSeats.toLocaleString()} / {event.totalSeats.toLocaleString()} seats
            available
          </span>
        </div>

        <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Ticket Price
            </span>
            <span className="text-lg font-extrabold text-navy">
              {formatCurrency(event.price)}
            </span>
          </div>

          <Link
            to={`/events/${event._id}`}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-white gradient-primary hover:opacity-95 transition-opacity shadow-sm"
          >
            View Details
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
};
