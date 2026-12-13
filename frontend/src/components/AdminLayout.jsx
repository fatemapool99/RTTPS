import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Calendar,
  FileText,
  LayoutDashboard,
  MapPin,
  Radio,
  ShieldCheck,
  Train,
  TrainFront,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Operations dashboard', icon: LayoutDashboard, hint: 'KPIs and simulator' },
  { to: '/admin/trains', label: 'Train management', icon: Train, hint: 'Fleet CRUD' },
  { to: '/admin/schedules', label: 'Schedules & platforms', icon: Calendar, hint: 'Timetable and ETA' },
  { to: '/admin/network', label: 'Stations & routes', icon: MapPin, hint: 'Corridor directory' },
  { to: '/admin/monitoring', label: 'Live monitoring', icon: Radio, hint: 'Positions and predictions' },
  { to: '/admin/reports', label: 'Reports', icon: FileText, hint: 'Historical audit' },
];

/**
 * Two-column admin shell: fixed workspace sidebar on desktop,
 * horizontally scrollable workspace tabs on mobile.
 */
const AdminLayout = ({ children }) => {
  const { user } = useAuth();

  return (
    <div className="bg-[#F5F7FB]">
      <div className="mx-auto grid max-w-[1500px] gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[248px_minmax(0,1fr)] lg:gap-8 lg:px-8">
        {/* Sidebar */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="hidden overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card lg:block">
            <div className="border-b border-slate-200 bg-navy-900 px-4 py-4 text-white">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-teal-300">
                <ShieldCheck className="h-3.5 w-3.5" /> Admin workspace
              </p>
              <p className="mt-1 truncate text-sm font-bold">{user?.name || 'Railway administrator'}</p>
              <p className="truncate text-[11px] text-slate-400">{user?.email}</p>
            </div>

            <nav className="space-y-0.5 p-2">
              {ADMIN_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `group flex items-start gap-2.5 rounded-xl px-2.5 py-2 transition-colors ${
                      isActive ? 'bg-navy-50 text-navy-900' : 'text-slate-600 hover:bg-slate-50'
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span
                        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                          isActive ? 'bg-navy-900 text-teal-300' : 'bg-slate-100 text-slate-500 group-hover:bg-white'
                        }`}
                      >
                        <item.icon className="h-3.5 w-3.5" />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-semibold">{item.label}</span>
                        <span className="block truncate text-[10px] text-slate-400">{item.hint}</span>
                      </span>
                    </>
                  )}
                </NavLink>
              ))}
            </nav>

            <div className="border-t border-slate-100 p-2">
              <Link
                to="/search"
                className="flex items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <TrainFront className="h-3.5 w-3.5 text-slate-400" />
                Passenger view
                <ExternalLink className="ml-auto h-3 w-3 text-slate-300" />
              </Link>
            </div>
          </div>

          {/* Mobile tabs */}
          <div className="-mx-4 overflow-x-auto px-4 pb-1 lg:hidden">
            <div className="flex w-max gap-2">
              {ADMIN_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 whitespace-nowrap rounded-xl border px-3 py-2 text-[11px] font-semibold ${
                      isActive
                        ? 'border-navy-900 bg-navy-900 text-white'
                        : 'border-slate-200 bg-white text-slate-600'
                    }`
                  }
                >
                  <item.icon className="h-3.5 w-3.5" />
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        </aside>

        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
};

export default AdminLayout;
