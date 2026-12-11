import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Mail, MapPin, Sparkles } from 'lucide-react';

export const Footer: React.FC = () => (
  <footer className="bg-navy text-slate-300 mt-20">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-2">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <span className="h-9 w-9 rounded-xl gradient-primary flex items-center justify-center text-white">
              <Sparkles className="h-5 w-5" />
            </span>
            <span className="text-xl font-extrabold text-white">VyBora</span>
          </Link>
          <p className="mt-4 text-sm text-slate-400 max-w-md leading-relaxed">
            Discover live concerts, electrifying festivals, theatre premieres, stadium sports, and
            tech summits—with instant atomic seat reservation and transparent booking management.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider">Explore</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/events" className="hover:text-white transition-colors">
                Upcoming Events
              </Link>
            </li>
            <li>
              <Link to="/events?category=Concert" className="hover:text-white transition-colors">
                Live Concerts
              </Link>
            </li>
            <li>
              <Link to="/events?category=Festival" className="hover:text-white transition-colors">
                Music Festivals
              </Link>
            </li>
            <li>
              <Link to="/bookings" className="hover:text-white transition-colors">
                My Bookings
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-bold text-white uppercase tracking-wider">Support</h4>
          <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-violetElectric" />
              support@vybora.events
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-coralAccent" />
              Mumbai · Bengaluru · Delhi · Goa
            </li>
            <li className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-orangeWarm" />
              Instant E-Ticket Confirmation
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <p>© {new Date().getFullYear()} VyBora Event Ticketing. All rights reserved.</p>
        <p>Built with React, TypeScript, Express & MongoDB.</p>
      </div>
    </div>
  </footer>
);
