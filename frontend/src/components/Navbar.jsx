import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Bell,
  Calendar,
  ChevronDown,
  FileText,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Radio,
  Search,
  ShieldCheck,
  Train,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { notificationService } from '../services/api';

const PASSENGER_LINKS = [
  { to: '/search', label: 'Search trains', icon: Search },
  { to: '/tracking/12951', label: 'Live tracking', icon: MapPin, match: '/tracking' },
  { to: '/notifications', label: 'Alerts', icon: Bell },
  { to: '/dashboard', label: 'My dashboard', icon: LayoutDashboard, authOnly: true },
];

const ADMIN_LINKS = [
  { to: '/admin/dashboard', label: 'Operations dashboard', icon: LayoutDashboard },
  { to: '/admin/trains', label: 'Train management', icon: Train },
  { to: '/admin/schedules', label: 'Schedules & platforms', icon: Calendar },
  { to: '/admin/network', label: 'Stations & routes', icon: MapPin },
  { to: '/admin/monitoring', label: 'Live monitoring', icon: Radio },
  { to: '/admin/reports', label: 'Reports', icon: FileText },
];

const Navbar = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { connected } = useSocket();
  const location = useLocation();
  const userMenuRef = useRef(null);

  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [adminMenuOpen, setAdminMenuOpen] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchUnread = async () => {
      try {
        const res = await notificationService.getNotifications();
        if (active && res.data?.success) setUnreadCount(res.data.unreadCount || 0);
      } catch {
        /* quiet: the bell is not critical */
      }
    };

    fetchUnread();
    const interval = setInterval(fetchUnread, 15000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [location.pathname]);

  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
    setAdminMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onClick = (event) => {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const isActive = (item) => {
    if (item.match) return location.pathname.startsWith(item.match);
    return location.pathname === item.to;
  };

  const links = PASSENGER_LINKS.filter((item) => !item.authOnly || isAuthenticated);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-navy-900/95 text-white backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <Link to={isAdmin ? '/admin/dashboard' : '/'} className="group flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-400 to-cyan-600 text-navy-950 shadow-lg shadow-teal-500/25 transition-transform group-hover:scale-105">
              <Train className="h-5 w-5" strokeWidth={2.4} />
            </span>
            <span className="leading-tight">
              <span className="block text-base font-extrabold tracking-tight">RTTPS</span>
              <span className="hidden text-[10px] font-medium text-slate-300 sm:block">
                Railway tracking & prediction
              </span>
            </span>
          </Link>

          <span className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10px] font-semibold text-slate-200 lg:inline-flex">
            <span className={`h-1.5 w-1.5 rounded-full ${connected ? 'animate-pulse bg-emerald-400' : 'bg-amber-400'}`} />
            {connected ? 'Live feed connected' : 'Reconnecting'}
          </span>
        </div>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={() =>
                `flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  isActive(item)
                    ? 'bg-white/10 text-white'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`
              }
            >
              <item.icon className="h-3.5 w-3.5" />
              {item.label}
            </NavLink>
          ))}

          {isAdmin && (
            <div className="relative ml-2 border-l border-white/10 pl-2">
              <button
                type="button"
                onClick={() => setAdminMenuOpen((open) => !open)}
                aria-expanded={adminMenuOpen}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                  location.pathname.startsWith('/admin')
                    ? 'bg-teal-400/15 text-teal-200'
                    : 'text-teal-300 hover:bg-white/5'
                }`}
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Admin
                <ChevronDown className={`h-3 w-3 transition-transform ${adminMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {adminMenuOpen && (
                <div className="absolute right-0 mt-2 w-64 animate-fade-up rounded-xl border border-slate-200 bg-white p-2 text-slate-700 shadow-lift">
                  <p className="px-2 pb-1.5 pt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Admin workspace
                  </p>
                  {ADMIN_LINKS.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      className={({ isActive: active }) =>
                        `flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                          active ? 'bg-navy-50 text-navy-900' : 'text-slate-600 hover:bg-slate-50'
                        }`
                      }
                    >
                      <item.icon className="h-3.5 w-3.5 text-navy-600" />
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          )}
        </nav>

        {/* Right side */}
        <div className="hidden items-center gap-2 md:flex">
          <Link
            to="/notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
            aria-label={`Alerts${unreadCount ? `, ${unreadCount} unread` : ''}`}
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen((open) => !open)}
                aria-expanded={userMenuOpen}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 py-1.5 pl-1.5 pr-2.5 text-xs font-semibold transition-colors hover:bg-white/10"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-teal-500 text-[11px] font-bold text-navy-950">
                  {user?.name?.[0]?.toUpperCase() || 'U'}
                </span>
                <span className="max-w-[92px] truncate text-white">{user?.name?.split(' ')[0] || 'Account'}</span>
                <ChevronDown className={`h-3 w-3 text-slate-300 transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 animate-fade-up rounded-xl border border-slate-200 bg-white p-2 text-slate-700 shadow-lift">
                  <div className="border-b border-slate-100 px-2.5 pb-2 pt-1">
                    <p className="truncate text-xs font-bold text-navy-900">{user?.name}</p>
                    <p className="truncate text-[11px] text-slate-500">{user?.email}</p>
                  </div>
                  <NavLink
                    to="/profile"
                    className="mt-1 flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    <User className="h-3.5 w-3.5 text-navy-600" />
                    Profile & preferences
                  </NavLink>
                  {isAdmin && (
                    <NavLink
                      to="/admin/dashboard"
                      className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                    >
                      <ShieldCheck className="h-3.5 w-3.5 text-navy-600" />
                      Admin workspace
                    </NavLink>
                  )}
                  <button
                    type="button"
                    onClick={logout}
                    className="mt-1 flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-200 hover:text-white">
                Sign in
              </Link>
              <Link
                to="/register"
                className="rounded-lg bg-teal-500 px-3.5 py-2 text-xs font-bold text-navy-950 shadow-sm transition-colors hover:bg-teal-400"
              >
                Create account
              </Link>
            </>
          )}
        </div>

        {/* Mobile controls */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            to="/notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200"
            aria-label="Alerts"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold">
                {unreadCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="animate-fade-in border-t border-white/10 bg-navy-900 px-4 pb-5 pt-3 md:hidden">
          <nav className="space-y-1">
            {links.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive: active }) =>
                  `flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium ${
                    active ? 'bg-white/10 text-white' : 'text-slate-300'
                  }`
                }
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            ))}

            {isAdmin && (
              <div className="mt-2 border-t border-white/10 pt-2">
                <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-teal-300">
                  Admin workspace
                </p>
                {ADMIN_LINKS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive: active }) =>
                      `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium ${
                        active ? 'bg-white/10 text-white' : 'text-slate-300'
                      }`
                    }
                  >
                    <item.icon className="h-4 w-4" />
                    {item.label}
                  </NavLink>
                ))}
              </div>
            )}
          </nav>

          <div className="mt-3 border-t border-white/10 pt-3">
            {isAuthenticated ? (
              <div className="grid grid-cols-2 gap-2">
                <Link to="/profile" className="rounded-lg bg-white/10 px-3 py-2 text-center text-xs font-semibold text-white">
                  Profile
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-lg bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-300"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link to="/login" className="rounded-lg bg-white/10 px-3 py-2 text-center text-xs font-semibold text-white">
                  Sign in
                </Link>
                <Link to="/register" className="rounded-lg bg-teal-500 px-3 py-2 text-center text-xs font-bold text-navy-950">
                  Create account
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
