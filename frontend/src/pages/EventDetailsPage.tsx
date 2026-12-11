import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Tag,
  Ticket,
  Users,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { bookingService, eventService, getApiErrorMessage } from '../services';
import { EventItem } from '../types/event.types';
import {
  formatCurrency,
  formatEventDate,
  formatEventTime,
  isEventPast,
} from '../utils/formatters';

export const EventDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [tickets, setTickets] = useState<number>(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isBooking, setIsBooking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);

  const fetchEvent = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await eventService.getById(id);
      setEvent(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load event details'));
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void fetchEvent();
  }, [fetchEvent]);

  const handleBookTickets = async () => {
    if (!event) return;
    setBookingError(null);

    if (!isAuthenticated) {
      showToast('Please sign in to complete your ticket booking.', 'info');
      navigate('/login', { state: { from: `/events/${event._id}` } });
      return;
    }

    setIsBooking(true);
    try {
      const booking = await bookingService.bookTickets(event._id, tickets);
      showToast(
        `Confirmed ${booking.tickets} ticket${booking.tickets > 1 ? 's' : ''} for ${event.name}!`,
        'success',
      );
      setEvent((prev) =>
        prev ? { ...prev, availableSeats: Math.max(0, prev.availableSeats - tickets) } : prev,
      );
      navigate('/bookings');
    } catch (err) {
      const msg = getApiErrorMessage(err, 'Could not complete booking');
      setBookingError(msg);
      showToast(msg, 'error');
      void fetchEvent();
    } finally {
      setIsBooking(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-pulse">
        <div className="h-80 rounded-3xl bg-slate-200" />
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-4">
            <div className="h-8 w-2/3 bg-slate-200 rounded-xl" />
            <div className="h-24 bg-slate-100 rounded-2xl" />
          </div>
          <div className="h-64 bg-slate-200 rounded-3xl" />
        </div>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="rounded-3xl bg-white p-10 border border-slate-100 shadow-card">
          <h2 className="text-2xl font-extrabold text-navy">Event Unavailable</h2>
          <p className="mt-2 text-slate-600">{error || 'This event could not be found.'}</p>
          <Link
            to="/events"
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white gradient-primary"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Events
          </Link>
        </div>
      </div>
    );
  }

  const past = isEventPast(event.dateTime);
  const soldOut = event.availableSeats <= 0;
  const bookingDisabled = past || soldOut || isBooking;
  const maxSelectable = Math.max(1, Math.min(event.availableSeats, 50));
  const totalAmount = tickets * event.price;
  const seatPercent = Math.round(
    ((event.totalSeats - event.availableSeats) / Math.max(1, event.totalSeats)) * 100,
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Link
        to="/events"
        className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-violetPrimary mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to all events
      </Link>

      {/* Large Banner */}
      <div className="relative h-64 sm:h-96 rounded-3xl overflow-hidden shadow-card border border-slate-100">
        <img src={event.imageUrl} alt={event.name} className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/30 to-transparent" />
        <div className="absolute bottom-6 left-6 right-6 text-white">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-violetPrimary text-white">
              {event.category}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/20 backdrop-blur-sm">
              Code: {event.eventCode}
            </span>
            {past && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-700 text-white">
                Event Started / Ended
              </span>
            )}
            {!past && soldOut && (
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-coralAccent text-white">
                Sold Out
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight">{event.name}</h1>
        </div>
      </div>

      {/* Details & Booking Panel */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-100 shadow-card">
            <h2 className="text-xl font-extrabold text-navy">About This Experience</h2>
            <p className="mt-3 text-slate-600 leading-relaxed whitespace-pre-line">
              {event.description}
            </p>
          </div>

          <div className="rounded-3xl bg-white p-6 sm:p-8 border border-slate-100 shadow-card grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="flex items-start gap-3.5">
              <div className="h-11 w-11 rounded-2xl bg-lavenderSoft text-violetPrimary flex items-center justify-center shrink-0">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Date</p>
                <p className="mt-0.5 text-sm font-bold text-navy">
                  {formatEventDate(event.dateTime)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="h-11 w-11 rounded-2xl bg-orange-50 text-orangeWarm flex items-center justify-center shrink-0">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Time</p>
                <p className="mt-0.5 text-sm font-bold text-navy">
                  {formatEventTime(event.dateTime)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5 sm:col-span-2">
              <div className="h-11 w-11 rounded-2xl bg-rose-50 text-coralAccent flex items-center justify-center shrink-0">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Venue</p>
                <p className="mt-0.5 text-sm font-bold text-navy">{event.venue}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Booking Card */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-3xl bg-white p-6 sm:p-8 border border-slate-100 shadow-card">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Price per Ticket
                </span>
                <p className="text-3xl font-extrabold text-navy mt-0.5">
                  {formatCurrency(event.price)}
                </p>
              </div>
              <div className="h-12 w-12 rounded-2xl bg-lavenderSoft text-violetPrimary flex items-center justify-center">
                <Ticket className="h-6 w-6" />
              </div>
            </div>

            {/* Availability bar */}
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <Users className="h-4 w-4 text-violetPrimary" />
                  Available Seats
                </span>
                <span className="font-bold text-navy">
                  {event.availableSeats.toLocaleString()} / {event.totalSeats.toLocaleString()}
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full gradient-primary transition-all"
                  style={{ width: `${Math.min(100, Math.max(4, seatPercent))}%` }}
                />
              </div>
            </div>

            {/* Quantity selector */}
            <div className="mt-6 pt-6 border-t border-slate-100">
              <label
                htmlFor="ticket-quantity"
                className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3"
              >
                Select Ticket Quantity
              </label>

              <div className="flex items-center justify-between rounded-2xl bg-offwhite border border-slate-200 p-2">
                <button
                  type="button"
                  aria-label="Decrease tickets"
                  disabled={bookingDisabled || tickets <= 1}
                  onClick={() => setTickets((prev) => Math.max(1, prev - 1))}
                  className="h-10 w-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-navy hover:bg-slate-50 disabled:opacity-40"
                >
                  <Minus className="h-4 w-4" />
                </button>

                <input
                  id="ticket-quantity"
                  type="number"
                  min={1}
                  max={maxSelectable}
                  disabled={bookingDisabled}
                  value={tickets}
                  onChange={(e) => {
                    const val = Math.floor(Number(e.target.value));
                    if (!Number.isNaN(val)) {
                      setTickets(Math.max(1, Math.min(maxSelectable, val)));
                    }
                  }}
                  className="w-20 text-center bg-transparent text-lg font-extrabold text-navy focus:outline-none"
                />

                <button
                  type="button"
                  aria-label="Increase tickets"
                  disabled={bookingDisabled || tickets >= maxSelectable}
                  onClick={() => setTickets((prev) => Math.min(maxSelectable, prev + 1))}
                  className="h-10 w-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-navy hover:bg-slate-50 disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Total calculation */}
            <div className="mt-6 rounded-2xl bg-lavenderSoft/60 p-4 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-navy">
                <Tag className="h-4 w-4 text-violetPrimary" />
                <span>
                  Total ({tickets} {tickets === 1 ? 'ticket' : 'tickets'})
                </span>
              </div>
              <span className="text-xl font-extrabold text-violetPrimary">
                {formatCurrency(totalAmount)}
              </span>
            </div>

            {bookingError && (
              <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700 font-medium">
                {bookingError}
              </div>
            )}

            <button
              type="button"
              disabled={bookingDisabled}
              onClick={() => void handleBookTickets()}
              className="mt-6 w-full py-3.5 px-6 rounded-2xl text-base font-bold text-white gradient-primary shadow-glow hover:opacity-95 transition-opacity disabled:opacity-45 disabled:cursor-not-allowed"
            >
              {past
                ? 'Event Has Already Started'
                : soldOut
                  ? 'Sold Out'
                  : isBooking
                    ? 'Confirming Reservation...'
                    : 'Book Tickets'}
            </button>

            <div className="mt-4 flex items-center justify-center gap-4 text-xs text-slate-500 font-medium">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Atomic seat lock
              </span>
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="h-4 w-4 text-violetPrimary" />
                Free pre-event cancel
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
