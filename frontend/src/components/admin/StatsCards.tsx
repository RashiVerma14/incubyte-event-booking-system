import React from 'react';
import { CalendarDays, CheckCircle2, IndianRupee, Ticket } from 'lucide-react';
import { AdminStats } from '../../types/booking.types';
import { formatCurrency } from '../../utils/formatters';

interface StatsCardsProps {
  stats: AdminStats;
}

export const StatsCards: React.FC<StatsCardsProps> = ({ stats }) => {
  const cards = [
    {
      label: 'Total Events',
      value: stats.totalEvents.toLocaleString(),
      sub: `${stats.upcomingEvents} upcoming · ${stats.pastEvents} past`,
      icon: CalendarDays,
      tint: 'bg-lavenderSoft text-violetPrimary',
    },
    {
      label: 'Confirmed Bookings',
      value: stats.confirmedBookings.toLocaleString(),
      sub: `${stats.cancelledBookings} cancelled · ${stats.totalBookings} total`,
      icon: CheckCircle2,
      tint: 'bg-emerald-50 text-emerald-600',
    },
    {
      label: 'Ticket Revenue',
      value: formatCurrency(stats.totalRevenue),
      sub: 'Across active confirmed bookings',
      icon: IndianRupee,
      tint: 'bg-orange-50 text-orangeWarm',
    },
    {
      label: 'Seat Availability',
      value: `${stats.availableSeats.toLocaleString()} / ${stats.totalSeats.toLocaleString()}`,
      sub: `${stats.bookedSeats.toLocaleString()} seats booked`,
      icon: Ticket,
      tint: 'bg-rose-50 text-coralAccent',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-2xl bg-white p-5 border border-slate-100 shadow-card"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {card.label}
              </span>
              <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${card.tint}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-navy">{card.value}</p>
            <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
          </div>
        );
      })}
    </div>
  );
};
