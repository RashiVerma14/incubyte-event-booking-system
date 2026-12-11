import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, LogOut, Menu, Sparkles, Ticket, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const Navbar: React.FC = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-semibold transition-colors ${
      isActive ? 'text-violetPrimary' : 'text-slate-600 hover:text-navy'
    }`;

  return (
    <header className="sticky top-0 z-40 glass-nav border-b border-slate-200/70">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <span className="h-9 w-9 rounded-xl gradient-primary flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
            <Sparkles className="h-5 w-5" />
          </span>
          <span className="text-xl font-extrabold tracking-tight text-navy">
            Vy<span className="gradient-text">Bora</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/events" className={navLinkClass}>
            Discover Events
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/bookings" className={navLinkClass}>
              My Bookings
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              Admin Dashboard
            </NavLink>
          )}
        </div>

        {/* Desktop Auth Actions */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated && user ? (
            <>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-lavenderSoft text-violetPrimary text-xs font-bold">
                <Ticket className="h-3.5 w-3.5" />
                <span>{user.name}</span>
                {isAdmin && (
                  <span className="px-1.5 py-0.5 rounded-full bg-violetPrimary text-white text-[10px]">
                    ADMIN
                  </span>
                )}
              </div>
              {isAdmin && (
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold text-violetPrimary hover:bg-lavenderSoft transition-colors"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Console
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:text-navy hover:bg-slate-100 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-navy hover:bg-slate-100 transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white gradient-primary shadow-sm hover:opacity-95 transition-opacity"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="md:hidden p-2 rounded-xl text-navy hover:bg-slate-100"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
          <div className="flex flex-col space-y-2">
            <NavLink
              to="/"
              end
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-xl text-sm font-semibold text-navy hover:bg-slate-50"
            >
              Home
            </NavLink>
            <NavLink
              to="/events"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-xl text-sm font-semibold text-navy hover:bg-slate-50"
            >
              Discover Events
            </NavLink>
            {isAuthenticated && (
              <NavLink
                to="/bookings"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-xl text-sm font-semibold text-navy hover:bg-slate-50"
              >
                My Bookings
              </NavLink>
            )}
            {isAdmin && (
              <NavLink
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-xl text-sm font-semibold text-violetPrimary hover:bg-lavenderSoft"
              >
                Admin Dashboard
              </NavLink>
            )}
          </div>
          <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
            {isAuthenticated && user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="w-full px-4 py-2.5 rounded-xl text-sm font-semibold text-coralAccent bg-rose-50 text-left"
              >
                Logout ({user.name})
              </button>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full px-4 py-2.5 rounded-xl text-sm font-semibold text-center text-navy border border-slate-200"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="w-full px-4 py-2.5 rounded-xl text-sm font-semibold text-center text-white gradient-primary"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
