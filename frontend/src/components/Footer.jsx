import React from 'react';
import { Link } from 'react-router-dom';
import { Info, MapPin, Radio, Search, ShieldCheck, Train } from 'lucide-react';

const Footer = () => (
  <footer className="mt-auto border-t border-slate-200 bg-white">
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 text-teal-300">
              <Train className="h-4.5 w-4.5" />
            </span>
            <span>
              <span className="block text-sm font-extrabold text-navy-900">RTTPS</span>
              <span className="block text-[11px] text-slate-500">Railway Time Tracking and Prediction System</span>
            </span>
          </div>
          <p className="mt-3 max-w-md text-xs leading-relaxed text-slate-500">
            Search trains, follow route progress on a live map, read station-wise timetables, and check
            estimated arrival times for major Indian Railways corridors.
          </p>
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Quick links</p>
          <ul className="mt-3 space-y-2 text-xs text-slate-600">
            <li>
              <Link to="/search" className="inline-flex items-center gap-1.5 hover:text-navy-900">
                <Search className="h-3.5 w-3.5 text-slate-400" /> Search trains
              </Link>
            </li>
            <li>
              <Link to="/tracking/12951" className="inline-flex items-center gap-1.5 hover:text-navy-900">
                <MapPin className="h-3.5 w-3.5 text-slate-400" /> Live route map
              </Link>
            </li>
            <li>
              <Link to="/notifications" className="inline-flex items-center gap-1.5 hover:text-navy-900">
                <Radio className="h-3.5 w-3.5 text-slate-400" /> Delay alerts
              </Link>
            </li>
            <li>
              <Link to="/admin/dashboard" className="inline-flex items-center gap-1.5 hover:text-navy-900">
                <ShieldCheck className="h-3.5 w-3.5 text-slate-400" /> Administrator portal
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <Info className="h-3.5 w-3.5" /> Data notice
          </p>
          <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
            Train positions come from the built-in train simulator. Arrival estimates come from the ML
            prediction service. This is an academic project, not an official Indian Railways feed.
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-1 border-t border-slate-200 pt-4 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between">
        <span>© {new Date().getFullYear()} RTTPS · B.Tech Computer Science capstone project</span>
        <span>Train search · Live route map · ML arrival estimates</span>
      </div>
    </div>
  </footer>
);

export default Footer;
