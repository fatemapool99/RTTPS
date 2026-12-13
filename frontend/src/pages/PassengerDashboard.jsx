import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  CalendarClock,
  Clock,
  Gauge,
  MapPin,
  Radio,
  Search,
  Sparkles,
  TrainFront,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { analyticsService, notificationService, trainService } from '../services/api';
import TrainCard from '../components/TrainCard';
import { Skeleton, StatsSkeleton, TrainRowSkeleton } from '../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../components/ui/EmptyState';
import { formatRelative } from '../utils/format';

const TYPE_STYLES = {
  DELAY: 'border-amber-200 bg-amber-50 text-amber-700',
  CANCELLATION: 'border-rose-200 bg-rose-50 text-rose-700',
  PLATFORM_CHANGE: 'border-violet-200 bg-violet-50 text-violet-700',
  INFO: 'border-slate-200 bg-slate-100 text-slate-600',
};

const PassengerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [trains, setTrains] = useState([]);
  const [stats, setStats] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [trainsRes, statsRes, notifRes] = await Promise.all([
        trainService.searchTrains({}),
        analyticsService.getDashboardStats(),
        notificationService.getNotifications(),
      ]);

      if (trainsRes.data?.success) setTrains(trainsRes.data.data || []);
      if (statsRes.data?.success) setStats(statsRes.data.stats || null);
      if (notifRes.data?.success) setNotifications((notifRes.data.data || []).slice(0, 4));
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    const value = query.trim();
    navigate(value ? `/search?query=${encodeURIComponent(value)}` : '/search');
  };

  const liveTrains = trains.slice(0, 4);
  const unread = notifications.filter((item) => !item.readStatus).length;

  return (
    <div className="page-wrap space-y-6">
      {/* Welcome */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-7">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-teal-100/60 blur-2xl" />
        <div className="relative grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)] lg:items-center">
          <div>
            <span className="eyebrow">
              <Sparkles className="h-3.5 w-3.5" /> Passenger dashboard
            </span>
            <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
              Welcome back, {user?.name?.split(' ')[0] || 'traveller'}
            </h1>
            <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-slate-500 sm:text-sm">
              Search a train to follow its simulated position, read the station timetable, and check
              the arrival estimate from the prediction service.
            </p>

            <form onSubmit={handleSearch} className="mt-4 flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Train number, name or station code"
                  aria-label="Search a train"
                  className="input input-icon"
                />
              </div>
              <button type="submit" className="btn-primary">
                Search trains <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <div className="mt-3 flex flex-wrap gap-1.5">
              <Link to="/tracking/12951" className="chip hover:border-navy-300 hover:text-navy-900">
                <MapPin className="h-3 w-3 text-slate-400" /> Live map
              </Link>
              <Link to="/notifications" className="chip hover:border-navy-300 hover:text-navy-900">
                <BellRing className="h-3 w-3 text-slate-400" /> Alerts
                {unread > 0 && <span className="rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">{unread}</span>}
              </Link>
              <Link to="/profile" className="chip hover:border-navy-300 hover:text-navy-900">
                <UserRound className="h-3 w-3 text-slate-400" /> Profile
              </Link>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Your home station
            </p>
            <p className="mono mt-0.5 text-lg font-extrabold text-navy-900">
              {user?.preferredStation || 'Not set'}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
              Set a preferred station in your profile to keep it close at hand.
            </p>
            <Link to="/profile" className="btn-secondary btn-sm mt-3 w-full">
              Edit preferences
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      {loading ? (
        <StatsSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {[
            { label: 'Trains tracked', value: stats?.trackedTrains ?? trains.length, icon: TrainFront },
            { label: 'On schedule', value: stats?.activeTrains ?? 0, icon: Gauge },
            { label: 'Average delay', value: `${stats?.avgDelayMinutes ?? 0} min`, icon: Clock },
            { label: 'Unread alerts', value: unread, icon: BellRing },
          ].map((item) => (
            <div key={item.label} className="card p-4">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  {item.label}
                </span>
                <item.icon className="h-4 w-4 text-slate-300" />
              </div>
              <p className="mono mt-2 text-2xl font-extrabold text-navy-900">{item.value}</p>
            </div>
          ))}
        </div>
      )}

      {error && <ErrorState message={error} onRetry={load} />}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Live trains */}
        <div className="space-y-4 lg:col-span-2">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="h2 flex items-center gap-2">
                <Radio className="h-4 w-4 text-teal-600" /> Trains in the network
              </h2>
              <p className="muted mt-0.5">Live status from the simulator and prediction service.</p>
            </div>
            <Link to="/search" className="text-xs font-semibold text-navy-700 hover:text-teal-700">
              View all
            </Link>
          </div>

          {loading ? (
            <div className="grid gap-4">
              {[0, 1].map((key) => (
                <TrainRowSkeleton key={key} />
              ))}
            </div>
          ) : liveTrains.length === 0 ? (
            <EmptyState
              icon={TrainFront}
              title="No trains available"
              description="The fleet is empty. An administrator can add trains from the admin workspace."
            />
          ) : (
            <div className="grid gap-4">
              {liveTrains.map((train) => (
                <TrainCard key={train.trainNumber} train={train} />
              ))}
            </div>
          )}
        </div>

        {/* Alerts */}
        <div className="space-y-4">
          <div className="flex items-end justify-between gap-2">
            <h2 className="h2 flex items-center gap-2">
              <BellRing className="h-4 w-4 text-amber-600" /> Recent alerts
            </h2>
            <Link to="/notifications" className="text-xs font-semibold text-navy-700 hover:text-teal-700">
              All
            </Link>
          </div>

          <div className="card divide-y divide-slate-100">
            {loading ? (
              <div className="space-y-3 p-4">
                {[0, 1, 2].map((key) => (
                  <div key={key} className="space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-2/3" />
                  </div>
                ))}
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-6 text-center">
                <CalendarClock className="mx-auto h-6 w-6 text-slate-300" />
                <p className="mt-2 text-xs font-semibold text-navy-900">No advisories right now</p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Delay, platform and cancellation alerts appear here.
                </p>
              </div>
            ) : (
              notifications.map((item) => (
                <article key={item._id} className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`tag border ${TYPE_STYLES[item.notificationType] || TYPE_STYLES.INFO}`}>
                      {String(item.notificationType || 'INFO').replace('_', ' ')}
                    </span>
                    <span className="text-[10px] text-slate-400">{formatRelative(item.timestamp)}</span>
                  </div>
                  <h3 className="mt-1.5 text-xs font-bold text-navy-900">{item.title}</h3>
                  <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-slate-500">
                    {item.message}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PassengerDashboard;
