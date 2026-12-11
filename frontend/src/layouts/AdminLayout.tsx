import React from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ArrowLeft, CalendarDays, LayoutDashboard, Sparkles, Ticket } from 'lucide-react';
import { Navbar } from '../components/common/Navbar';

export const AdminLayout: React.FC = () => {
  const tabClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
      isActive
        ? 'bg-violetPrimary text-white shadow-sm'
        : 'text-slate-600 hover:bg-lavenderSoft hover:text-violetPrimary'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-offwhite">
      <Navbar />
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8 pb-6 border-b border-slate-200">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-violetPrimary bg-lavenderSoft px-3 py-1 rounded-full">
              <Sparkles className="h-3.5 w-3.5" />
              Admin Control Center
            </div>
            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-navy">
              Events & Bookings Management
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <NavLink to="/admin" end className={tabClass}>
              <LayoutDashboard className="h-4 w-4" />
              Overview
            </NavLink>
            <NavLink to="/admin/events" className={tabClass}>
              <CalendarDays className="h-4 w-4" />
              Manage Events
            </NavLink>
            <NavLink to="/admin/bookings" className={tabClass}>
              <Ticket className="h-4 w-4" />
              All Bookings
            </NavLink>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 border border-slate-200 hover:bg-white transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Public Site
            </Link>
          </div>
        </div>

        <Outlet />
      </div>
    </div>
  );
};
