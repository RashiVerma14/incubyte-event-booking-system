import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Ticket, XCircle } from 'lucide-react';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { useToast } from '../hooks/useToast';
import { bookingService, getApiErrorMessage } from '../services';
import { BookingRecord } from '../types/booking.types';
import { formatCurrency, formatDateTimeFull, isEventPast } from '../utils/formatters';

export const MyBookingsPage: React.FC = () => {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<BookingRecord | null>(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const loadBookings = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await bookingService.getMyBookings();
      setBookings(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load your bookings'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  const handleConfirmCancel = async () => {
    if (!cancelTarget) return;
    setIsCancelling(true);
    try {
      const updated = await bookingService.cancelBooking(cancelTarget._id);
      setBookings((prev) =>
        prev.map((item) =>
          item._id === cancelTarget._id
            ? { ...item, status: updated.status, cancelledAt: updated.cancelledAt }
            : item,
        ),
      );
      showToast('Booking cancelled and seats restored successfully.', 'success');
      setCancelTarget(null);
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Failed to cancel booking'), 'error');
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-violetPrimary">
          Your Passes
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-navy">My Bookings</h1>
        <p className="mt-1.5 text-sm text-slate-600">
          View your confirmed tickets, booking timestamps, and manage pre-event cancellations.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="h-36 rounded-3xl bg-white border border-slate-100 animate-pulse"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-3xl bg-white border border-rose-200 p-8 text-center">
          <p className="text-sm font-semibold text-rose-700">{error}</p>
          <button
            type="button"
            onClick={() => void loadBookings()}
            className="mt-4 px-5 py-2.5 rounded-xl text-sm font-bold text-white gradient-primary"
          >
            Retry
          </button>
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState
          title="No bookings yet"
          description="You haven't reserved any event tickets yet. Explore upcoming concerts, festivals, and shows!"
          action={
            <Link
              to="/events"
              className="inline-block px-6 py-2.5 rounded-xl text-sm font-bold text-white gradient-primary"
            >
              Browse Events
            </Link>
          }
        />
      ) : (
        <div className="space-y-5">
          {bookings.map((booking) => {
            const event = booking.event;
            const eventStarted = event ? isEventPast(event.dateTime) : true;
            const canCancel = booking.status === 'CONFIRMED' && !eventStarted;

            return (
              <div
                key={booking._id}
                className="rounded-3xl bg-white border border-slate-100 shadow-card overflow-hidden flex flex-col sm:flex-row"
              >
                <div className="sm:w-52 h-44 sm:h-auto bg-slate-100 shrink-0">
                  {event?.imageUrl ? (
                    <img
                      src={event.imageUrl}
                      alt={event.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-slate-400">
                      <Ticket className="h-8 w-8" />
                    </div>
                  )}
                </div>

                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold ${
                            booking.status === 'CONFIRMED'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {booking.status}
                        </span>
                        <span className="text-xs font-mono text-slate-400">
                          ID: {booking._id}
                        </span>
                      </div>

                      <h2 className="mt-2 text-xl font-extrabold text-navy">
                        {event ? (
                          <Link
                            to={`/events/${event._id}`}
                            className="hover:text-violetPrimary transition-colors"
                          >
                            {event.name}
                          </Link>
                        ) : (
                          'Event Removed'
                        )}
                      </h2>

                      {event && (
                        <div className="mt-2 flex flex-wrap gap-4 text-xs font-medium text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-violetPrimary" />
                            {formatDateTimeFull(event.dateTime)}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-coralAccent" />
                            {event.venue}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="sm:text-right">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Total Paid
                      </span>
                      <p className="text-xl font-extrabold text-navy">
                        {formatCurrency(booking.totalAmount)}
                      </p>
                      <p className="text-xs text-slate-500 font-semibold">
                        {booking.tickets} {booking.tickets === 1 ? 'ticket' : 'tickets'} ×{' '}
                        {formatCurrency(booking.ticketPriceAtBooking)}
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs text-slate-500">
                      Booked on {formatDateTimeFull(booking.bookedAt)}
                    </span>

                    {canCancel ? (
                      <button
                        type="button"
                        onClick={() => setCancelTarget(booking)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-coralAccent bg-rose-50 hover:bg-rose-100 transition-colors"
                      >
                        <XCircle className="h-4 w-4" />
                        Cancel Booking
                      </button>
                    ) : booking.status === 'CONFIRMED' && eventStarted ? (
                      <span className="text-xs font-semibold text-slate-400">
                        Cancellation closed (event started)
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        title="Cancel this booking?"
        description={`Are you sure you want to cancel your ${cancelTarget?.tickets ?? 0} ticket(s) for "${cancelTarget?.event?.name ?? 'this event'}"? Seats will be released immediately.`}
        confirmLabel="Yes, Cancel Booking"
        cancelLabel="Keep Tickets"
        isLoading={isCancelling}
        onConfirm={() => void handleConfirmCancel()}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
};
