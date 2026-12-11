import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Sparkles, TrendingUp } from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';
import { SkeletonCard } from '../components/common/SkeletonCard';
import { EventCard } from '../components/events/EventCard';
import { CategoryStrip } from '../components/home/CategoryStrip';
import { HeroSection } from '../components/home/HeroSection';
import { eventService, getApiErrorMessage } from '../services';
import { EventItem } from '../types/event.types';

export const HomePage: React.FC = () => {
  const [featured, setFeatured] = useState<EventItem[]>([]);
  const [trending, setTrending] = useState<EventItem[]>([]);
  const [upcoming, setUpcoming] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadHomepageEvents = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [featuredRes, trendingRes, upcomingRes] = await Promise.all([
        eventService.listUpcoming({ featured: true, limit: 3, sortBy: 'dateTime', order: 'asc' }),
        eventService.listUpcoming({ limit: 3, sortBy: 'availableSeats', order: 'asc' }),
        eventService.listUpcoming({ limit: 6, sortBy: 'dateTime', order: 'asc' }),
      ]);
      setFeatured(featuredRes.events);
      setTrending(trendingRes.events);
      setUpcoming(upcomingRes.events);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load events'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadHomepageEvents();
  }, [loadHomepageEvents]);

  return (
    <div>
      <HeroSection />

      {/* Featured Upcoming Events */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-coralAccent">
              <Sparkles className="h-3.5 w-3.5" />
              Handpicked Spotlight
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-navy">
              Featured Upcoming Events
            </h2>
          </div>
          <Link
            to="/events"
            className="text-sm font-bold text-violetPrimary hover:text-violet-700 transition-colors"
          >
            Explore full lineup →
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : error ? (
          <div className="rounded-3xl bg-white border border-rose-200 p-8 text-center">
            <p className="text-sm font-semibold text-rose-700">{error}</p>
            <button
              type="button"
              onClick={() => void loadHomepageEvents()}
              className="mt-4 px-5 py-2.5 rounded-xl text-sm font-bold text-white gradient-primary"
            >
              Retry
            </button>
          </div>
        ) : (featured.length > 0 ? featured : upcoming.slice(0, 3)).length === 0 ? (
          <EmptyState
            title="No upcoming events published yet"
            description="Check back soon for new concerts, festivals, and live shows—or sign in as an admin to publish events."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(featured.length > 0 ? featured : upcoming.slice(0, 3)).map((event) => (
              <EventCard key={event._id} event={event} />
            ))}
          </div>
        )}
      </section>

      <CategoryStrip />

      {/* Trending Events */}
      {!isLoading && !error && trending.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="rounded-3xl bg-gradient-to-br from-lavenderSoft/80 via-white to-orange-50/70 border border-violet-100 p-6 sm:p-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orangeWarm">
                  <Flame className="h-4 w-4" />
                  Selling Fast
                </span>
                <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-navy flex items-center gap-2">
                  Trending Right Now
                  <TrendingUp className="h-6 w-6 text-violetPrimary" />
                </h2>
              </div>
              <Link
                to="/events?sortBy=availableSeats&order=asc"
                className="text-sm font-bold text-violetPrimary hover:text-violet-700"
              >
                See high-demand shows →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trending.map((event) => (
                <EventCard key={`trend-${event._id}`} event={event} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Upcoming Events */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-violetPrimary">
              On the Calendar
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-navy">
              Upcoming Events
            </h2>
          </div>
          <Link
            to="/events"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl text-sm font-bold text-white gradient-primary shadow-sm hover:opacity-95"
          >
            Browse All Events
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : upcoming.length === 0 ? null : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcoming.map((event) => (
              <EventCard key={`up-${event._id}`} event={event} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
