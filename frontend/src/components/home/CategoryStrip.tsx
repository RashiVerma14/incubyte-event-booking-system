import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Laugh, Mic2, Music, Presentation, Theater, Trophy } from 'lucide-react';

const CATEGORY_CARDS = [
  {
    name: 'Concert',
    label: 'Live Concerts',
    description: 'Arena tours & intimate acoustics',
    icon: Music,
    gradient: 'from-violet-500 to-purple-600',
  },
  {
    name: 'Festival',
    label: 'Music Festivals',
    description: 'Multi-stage weekend escapes',
    icon: Mic2,
    gradient: 'from-orange-400 to-rose-500',
  },
  {
    name: 'Theatre',
    label: 'Theatre & Stage',
    description: 'Musicals, drama & repertory',
    icon: Theater,
    gradient: 'from-pink-500 to-rose-600',
  },
  {
    name: 'Sports',
    label: 'Stadium Sports',
    description: 'Cricket, football & championships',
    icon: Trophy,
    gradient: 'from-emerald-500 to-teal-600',
  },
  {
    name: 'Conference',
    label: 'Tech & Summits',
    description: 'Keynotes, workshops & networking',
    icon: Presentation,
    gradient: 'from-sky-500 to-indigo-600',
  },
  {
    name: 'Comedy',
    label: 'Comedy Nights',
    description: 'Stand-up specials & club gigs',
    icon: Laugh,
    gradient: 'from-amber-400 to-orange-500',
  },
];

export const CategoryStrip: React.FC = () => (
  <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-violetPrimary">
          Browse by Vibe
        </span>
        <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-navy">
          Popular Categories
        </h2>
      </div>
      <Link
        to="/events"
        className="text-sm font-bold text-violetPrimary hover:text-violet-700 transition-colors"
      >
        View all events →
      </Link>
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
      {CATEGORY_CARDS.map((item) => {
        const Icon = item.icon;
        return (
          <motion.div key={item.name} whileHover={{ y: -4 }} transition={{ duration: 0.2 }}>
            <Link
              to={`/events?category=${encodeURIComponent(item.name)}`}
              className="block rounded-2xl bg-white p-4 border border-slate-100 shadow-card hover:border-violet-200 transition-all h-full"
            >
              <div
                className={`h-11 w-11 rounded-xl bg-gradient-to-br ${item.gradient} text-white flex items-center justify-center shadow-sm`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3.5 text-sm font-extrabold text-navy">{item.label}</h3>
              <p className="mt-1 text-xs text-slate-500">{item.description}</p>
            </Link>
          </motion.div>
        );
      })}
    </div>
  </section>
);
