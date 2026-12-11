import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';
import { SkeletonCard } from '../components/common/SkeletonCard';
import { EventCard } from '../components/events/EventCard';
import { Pagination } from '../components/events/Pagination';
import { useDebounce } from '../hooks/useDebounce';
import { eventService, getApiErrorMessage } from '../services';
import { EventItem, PaginationMeta } from '../types/event.types';

const CATEGORIES = ['All', 'Concert', 'Festival', 'Theatre', 'Sports', 'Conference', 'Comedy'];

export const EventsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [q, setQ] = useState(() => searchParams.get('q') || '');
  const [venue, setVenue] = useState(() => searchParams.get('venue') || '');
  const [category, setCategory] = useState(() => searchParams.get('category') || 'All');
  const [startDate, setStartDate] = useState(() => searchParams.get('startDate') || '');
  const [endDate, setEndDate] = useState(() => searchParams.get('endDate') || '');
  const [minPrice, setMinPrice] = useState(() => searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(() => searchParams.get('maxPrice') || '');
  const [sortBy, setSortBy] = useState<'dateTime' | 'price' | 'availableSeats' | 'name'>(
    () =>
      (searchParams.get('sortBy') as 'dateTime' | 'price' | 'availableSeats' | 'name') ||
      'dateTime',
  );
  const [order, setOrder] = useState<'asc' | 'desc'>(
    () => (searchParams.get('order') as 'asc' | 'desc') || 'asc',
  );
  const [page, setPage] = useState<number>(() => Number(searchParams.get('page')) || 1);

  const [events, setEvents] = useState<EventItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    page: 1,
    limit: 9,
    total: 0,
    totalPages: 1,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const debouncedQ = useDebounce(q, 350);
  const debouncedVenue = useDebounce(venue, 350);
  const debouncedMinPrice = useDebounce(minPrice, 350);
  const debouncedMaxPrice = useDebounce(maxPrice, 350);

  const fetchEvents = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await eventService.searchUpcoming({
        q: debouncedQ,
        venue: debouncedVenue,
        category: category === 'All' ? undefined : category,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        minPrice: debouncedMinPrice || undefined,
        maxPrice: debouncedMaxPrice || undefined,
        sortBy,
        order,
        page,
        limit: 9,
      });
      setEvents(res.events);
      setMeta(res.meta);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to fetch events'));
    } finally {
      setIsLoading(false);
    }
  }, [
    debouncedQ,
    debouncedVenue,
    category,
    startDate,
    endDate,
    debouncedMinPrice,
    debouncedMaxPrice,
    sortBy,
    order,
    page,
  ]);

  useEffect(() => {
    void fetchEvents();
  }, [fetchEvents]);

  const handleReset = () => {
    setQ('');
    setVenue('');
    setCategory('All');
    setStartDate('');
    setEndDate('');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('dateTime');
    setOrder('asc');
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-violetPrimary">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Event Discovery
        </span>
        <h1 className="mt-1 text-3xl sm:text-4xl font-extrabold text-navy">
          Discover Upcoming Events
        </h1>
        <p className="mt-2 text-slate-600 text-sm sm:text-base">
          Filter by category, venue, date window, or ticket budget—only active upcoming shows appear
          here.
        </p>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2 mb-6">
        {CATEGORIES.map((cat) => {
          const active = category.toLowerCase() === cat.toLowerCase();
          return (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setPage(1);
              }}
              className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all ${
                active
                  ? 'gradient-primary text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-violet-300 hover:text-violetPrimary'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <div className="rounded-3xl bg-white p-5 border border-slate-100 shadow-card mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
          <div className="lg:col-span-2 relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search by event name or code..."
              aria-label="Search by event name"
              className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm focus:border-violetPrimary focus:outline-none"
            />
          </div>

          <div>
            <input
              type="text"
              value={venue}
              onChange={(e) => {
                setVenue(e.target.value);
                setPage(1);
              }}
              placeholder="Venue or city..."
              aria-label="Filter by venue"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violetPrimary focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              value={minPrice}
              onChange={(e) => {
                setMinPrice(e.target.value);
                setPage(1);
              }}
              placeholder="Min ₹"
              aria-label="Minimum price"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-violetPrimary focus:outline-none"
            />
            <input
              type="number"
              min={0}
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                setPage(1);
              }}
              placeholder="Max ₹"
              aria-label="Maximum price"
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm focus:border-violetPrimary focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(1);
              }}
              aria-label="Start date"
              className="w-full rounded-xl border border-slate-200 px-2.5 py-2.5 text-xs focus:border-violetPrimary focus:outline-none"
            />
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(1);
              }}
              aria-label="End date"
              className="w-full rounded-xl border border-slate-200 px-2.5 py-2.5 text-xs focus:border-violetPrimary focus:outline-none"
            />
          </div>

          <div className="flex gap-2">
            <select
              value={`${sortBy}:${order}`}
              onChange={(e) => {
                const [nextSort, nextOrder] = e.target.value.split(':') as [
                  'dateTime' | 'price' | 'availableSeats' | 'name',
                  'asc' | 'desc',
                ];
                setSortBy(nextSort);
                setOrder(nextOrder);
                setPage(1);
              }}
              aria-label="Sort events"
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-navy focus:border-violetPrimary focus:outline-none"
            >
              <option value="dateTime:asc">Date: Soonest</option>
              <option value="dateTime:desc">Date: Latest</option>
              <option value="price:asc">Price: Low → High</option>
              <option value="price:desc">Price: High → Low</option>
              <option value="availableSeats:asc">Seats: Selling Fast</option>
              <option value="name:asc">Name: A → Z</option>
            </select>

            <button
              type="button"
              onClick={handleReset}
              title="Reset filters"
              aria-label="Reset filters"
              className="px-3 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Filter className="h-3.5 w-3.5 text-violetPrimary" />
            Showing {events.length} of {meta.total} upcoming event{meta.total === 1 ? '' : 's'}
          </span>
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : error ? (
        <div className="rounded-3xl bg-white border border-rose-200 p-8 text-center">
          <p className="text-sm font-semibold text-rose-700">{error}</p>
          <button
            type="button"
            onClick={() => void fetchEvents()}
            className="mt-4 px-5 py-2.5 rounded-xl text-sm font-bold text-white gradient-primary"
          >
            Try Again
          </button>
        </div>
      ) : events.length === 0 ? (
        <EmptyState
          title="No matching events found"
          description="Try broadening your search keywords, changing the price range, or clearing the selected filters."
          action={
            <button
              type="button"
              onClick={handleReset}
              className="px-5 py-2.5 rounded-xl text-sm font-bold text-white gradient-primary"
            >
              Clear All Filters
            </button>
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
          <Pagination meta={meta} onPageChange={(next) => setPage(next)} />
        </>
      )}
    </div>
  );
};
