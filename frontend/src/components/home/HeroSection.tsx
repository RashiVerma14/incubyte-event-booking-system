import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Search, Sparkles, Tag } from 'lucide-react';

const FLOATING_GALLERY = [
  {
    title: 'Live Concerts',
    subtitle: 'Arena & stadium nights',
    image:
      'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?auto=format&fit=crop&w=700&q=80',
    delay: 0,
    offsetClass: 'lg:translate-y-0',
  },
  {
    title: 'Music Festivals',
    subtitle: 'Open-air stages',
    image:
      'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?auto=format&fit=crop&w=700&q=80',
    delay: 0.4,
    offsetClass: 'lg:translate-y-6',
  },
  {
    title: 'Theatre & Arts',
    subtitle: 'Premier stagecraft',
    image:
      'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=700&q=80',
    delay: 0.2,
    offsetClass: 'lg:-translate-y-2',
  },
  {
    title: 'Sports Stadiums',
    subtitle: 'Championship nights',
    image:
      'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=700&q=80',
    delay: 0.6,
    offsetClass: 'lg:translate-y-4',
  },
  {
    title: 'Tech Conferences',
    subtitle: 'Global summits',
    image:
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=700&q=80',
    delay: 0.3,
    offsetClass: 'lg:translate-y-1',
  },
  {
    title: 'Live Entertainment',
    subtitle: 'Comedy & jazz nights',
    image:
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=700&q=80',
    delay: 0.5,
    offsetClass: 'lg:translate-y-5',
  },
];

const CATEGORIES = ['All', 'Concert', 'Festival', 'Theatre', 'Sports', 'Conference', 'Comedy'];

export const HeroSection: React.FC = () => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (category !== 'All') params.set('category', category);
    navigate(`/events${params.toString() ? `?${params.toString()}` : ''}`);
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-lavenderSoft/70 via-offwhite to-offwhite pt-10 pb-16 sm:pt-14 sm:pb-24">
      {/* Subtle decorative gradient blobs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-violetElectric/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-10 -right-24 h-96 w-96 rounded-full bg-coralAccent/15 blur-3xl"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Hero Copy & Search */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6"
          >
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-violet-200 text-xs font-bold text-violetPrimary shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-orangeWarm" />
              Curated Live Experiences Across India
            </span>

            <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-navy leading-[1.1]">
              Discover Experiences.{' '}
              <span className="gradient-text">Create Memories.</span>
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              From live concerts to unforgettable festivals, discover the events happening around
              you and reserve verified seats in seconds.
            </p>

            {/* Search Bar */}
            <form
              onSubmit={handleSearch}
              className="mt-8 rounded-2xl bg-white p-2.5 shadow-card border border-slate-200/80 flex flex-col sm:flex-row gap-2.5"
            >
              <div className="flex-1 flex items-center gap-2.5 px-3 py-2 rounded-xl bg-offwhite">
                <Search className="h-5 w-5 text-violetPrimary shrink-0" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search concerts, venues, festivals..."
                  aria-label="Search events"
                  className="w-full bg-transparent text-sm text-navy placeholder:text-slate-400 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-offwhite sm:w-44">
                <Tag className="h-4 w-4 text-coralAccent shrink-0" />
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  aria-label="Filter by category"
                  className="w-full bg-transparent text-sm font-medium text-navy focus:outline-none"
                >
                  {CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {item === 'All' ? 'All Categories' : item}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="px-6 py-3 rounded-xl text-sm font-bold text-white gradient-primary shadow-sm hover:opacity-95 transition-opacity shrink-0"
              >
                Explore Events
              </button>
            </form>

            <div className="mt-6 flex flex-wrap items-center gap-6 text-xs font-semibold text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-violetPrimary" />
                Real-time seat availability
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Instant booking confirmation
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-coralAccent" />
                Hassle-free pre-event cancellation
              </span>
            </div>
          </motion.div>

          {/* Right Floating Real-World Event Photography Grid */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {FLOATING_GALLERY.map((card, index) => (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: [0, index % 2 === 0 ? -7 : 7, 0] }}
                  transition={{
                    opacity: { duration: 0.5, delay: card.delay },
                    y: {
                      duration: 5 + (index % 3),
                      repeat: Infinity,
                      repeatType: 'reverse',
                      ease: 'easeInOut',
                      delay: card.delay,
                    },
                  }}
                  className={`relative rounded-2xl overflow-hidden shadow-card border-2 border-white aspect-[4/5] ${card.offsetClass}`}
                >
                  <img
                    src={card.image}
                    alt={card.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/20 to-transparent" />
                  <div className="absolute bottom-2.5 left-2.5 right-2.5 text-white">
                    <p className="text-xs font-extrabold leading-tight">{card.title}</p>
                    <p className="text-[10px] text-slate-200">{card.subtitle}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
