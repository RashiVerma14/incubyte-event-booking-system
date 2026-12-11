import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, ArrowRight } from 'lucide-react';
import { StatsCards } from '../../components/admin/StatsCards';
import { adminService, getApiErrorMessage } from '../../services';
import { AdminStats, BookingRecord } from '../../types/booking.types';
import { EventItem } from '../../types/event.types';
import { formatCurrency, formatDateTimeFull } from '../../utils/formatters';

export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [recentEvents, setRecentEvents] = useState<EventItem[]>([]);
  const [recentBookings, setRecentBookings] = useState<BookingRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [statsData, eventsRes, bookingsRes] = await Promise.all([
        adminService.getStats(),
        adminService.getAllEvents({ page: 1, limit: 5 }),
        adminService.getAllBookings({ page: 1, limit: 5 }),
      ]);
      setStats(statsData);
      setRecentEvents(eventsRes.events);
      setRecentBookings(bookingsRes.bookings);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load admin overview'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-white border border-slate-100" />
          ))}
        </div>
        <div className="h-64 rounded-3xl bg-white border border-slate-100" />
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="rounded-3xl bg-white border border-rose-200 p-8 text-center">
        <p className="text-sm font-semibold text-rose-700">{error || 'Unable to load stats'}</p>
        <button
          type="button"
          onClick={() => void loadDashboard()}
          className="mt-4 px-5 py-2.5 rounded-xl text-sm font-bold text-white gradient-primary"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <StatsCards stats={stats} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Seat Utilization Snapshot */}
        <div className="rounded-3xl bg-white p-6 border border-slate-100 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-extrabold text-navy">Upcoming & Active Events</h2>
            <Link
              to="/admin/events"
              className="inline-flex items-center gap-1 text-xs font-bold text-violetPrimary hover:underline"
            >
              Manage Events
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentEvents.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-sm text-slate-500">No events created yet.</p>
              <Link
                to="/admin/events"
                className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white gradient-primary"
              >
                <CalendarPlus className="h-4 w-4" />
                Create First Event
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentEvents.map((ev) => (
                <div
                  key={ev._id}
                  className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-offwhite border border-slate-100"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-navy truncate">{ev.name}</p>
                    <p className="text-xs text-slate-500 truncate">
                      {ev.eventCode} · {formatDateTimeFull(ev.dateTime)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-extrabold text-violetPrimary">
                      {ev.availableSeats} / {ev.totalSeats} seats
                    </span>
                    <p className="text-xs text-slate-500">{formatCurrency(ev.price)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Bookings Snapshot */}
        <div className="rounded-3xl bg-white p-6 border border-slate-100 shadow-card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-extrabold text-navy">Recent Bookings</h2>
            <Link
              to="/admin/bookings"
              className="inline-flex items-center gap-1 text-xs font-bold text-violetPrimary hover:underline"
            >
              View All Bookings
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {recentBookings.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">No bookings recorded yet.</p>
          ) : (
            <div className="space-y-3">
              {recentBookings.map((bk) => {
                const userObj = typeof bk.user === 'object' ? bk.user : null;
                return (
                  <div
                    key={bk._id}
                    className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-offwhite border border-slate-100"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-navy truncate">
                        {bk.event?.name ?? 'Deleted Event'}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {userObj?.name ?? 'User'} · {bk.tickets} ticket(s)
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          bk.status === 'CONFIRMED'
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {bk.status}
                      </span>
                      <p className="mt-1 text-xs font-bold text-navy">
                        {formatCurrency(bk.totalAmount)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
