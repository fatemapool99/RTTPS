import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  BellRing,
  CalendarClock,
  ChevronRight,
  Clock,
  Compass,
  Cpu,
  Gauge,
  MapPin,
  Radio,
  Search,
  ShieldCheck,
  Sparkles,
  TrainFront,
  Users,
} from 'lucide-react';
import { analyticsService, trainService } from '../services/api';
import TrainCard from '../components/TrainCard';
import { StatsSkeleton, Skeleton, TrainRowSkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import heroImage from '../assets/hero-train.jpg';

const FEATURES = [
  {
    to: '/search',
    icon: Search,
    title: 'Train search',
    text: 'Find a train by number, name or station and compare departure and arrival times.',
    accent: 'bg-navy-50 text-navy-700',
  },
  {
    to: '/tracking/12951',
    icon: MapPin,
    title: 'Live route map',
    text: 'Follow the simulated train position on the corridor map with every station pin.',
    accent: 'bg-teal-50 text-teal-700',
  },
  {
    to: '/tracking/12951',
    icon: Cpu,
    title: 'Delay prediction',
    text: 'See the ML arrival estimate, the confidence score and the factors behind it.',
    accent: 'bg-amber-50 text-amber-700',
  },
  {
    to: '/notifications',
    icon: BellRing,
    title: 'Service alerts',
    text: 'Read delay advisories, platform changes and cancellation notices in one feed.',
    accent: 'bg-rose-50 text-rose-700',
  },
];

const LandingPage = () => {
  const [query, setQuery] = useState('');
  const [trains, setTrains] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const navigate = useNavigate();

  const load = async () => {
    setLoading(true);
    setFailed(false);
    try {
      const [trainsRes, statsRes] = await Promise.all([
        trainService.searchTrains({}),
        analyticsService.getDashboardStats(),
      ]);
      if (trainsRes.data?.success) setTrains(trainsRes.data.data || []);
      if (statsRes.data?.success) setStats(statsRes.data.stats || null);
    } catch (error) {
      setFailed(true);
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

  const featured = trains.slice(0, 4);
  const quickTrains = trains.slice(0, 3);

  return (
    <div className="bg-[#F5F7FB]">
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white bg-dotted">
        <div className="pointer-events-none absolute -right-24 top-0 h-72 w-72 rounded-full bg-teal-200/30 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)] lg:gap-12 lg:px-8 lg:py-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-navy-200 bg-navy-50 px-3 py-1 text-[11px] font-semibold text-navy-700">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal-500" />
              Railway Time Tracking and Prediction System
            </span>

            <h1 className="mt-4 text-3xl font-extrabold leading-[1.1] tracking-tight text-navy-900 sm:text-4xl lg:text-5xl">
              Every train,{' '}
              <span className="bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
                on one live map.
              </span>
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base">
              Search Indian Railways trains, follow their route progress stop by stop, read the
              station timetable, and check the estimated arrival from the prediction service.
            </p>

            <form onSubmit={handleSearch} className="mt-6 max-w-xl">
              <div className="flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-lift sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Train number, name or station (12951, Rajdhani, NDLS)"
                    aria-label="Search trains"
                    className="input input-icon border-0 shadow-none focus:ring-0"
                  />
                </div>
                <button type="submit" className="btn-primary sm:w-auto">
                  Search trains
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Popular
                </span>
                {loading && quickTrains.length === 0
                  ? [0, 1, 2].map((key) => <Skeleton key={key} className="h-6 w-24 rounded-md" />)
                  : quickTrains.map((train) => (
                      <button
                        key={train.trainNumber}
                        type="button"
                        onClick={() => navigate(`/tracking/${train.trainNumber}`)}
                        className="chip transition-colors hover:border-navy-300 hover:text-navy-900"
                      >
                        <TrainFront className="h-3 w-3 text-slate-400" />
                        {train.trainNumber} · {train.trainName?.split(' ')[0]}
                      </button>
                    ))}
              </div>
            </form>
          </div>

          {/* Hero visual */}
          <div className="relative">
            <div className="overflow-hidden rounded-2xl border border-white/60 bg-navy-900 shadow-lift">
              <img
                src={heroImage}
                alt="A high-speed train waits at a bright station platform"
                className="h-56 w-full object-cover sm:h-72 lg:h-80"
                loading="eager"
              />
              <div className="absolute inset-x-4 bottom-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold text-navy-900 shadow-sm backdrop-blur">
                  <Radio className="h-3 w-3 text-teal-600" /> Socket.IO live updates
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-navy-950/85 px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-sm backdrop-blur">
                  <Cpu className="h-3 w-3 text-teal-300" /> ML arrival estimates
                </span>
              </div>
            </div>

            <div className="absolute -left-3 -top-3 hidden rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-card sm:block">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Tracking source</p>
              <p className="text-xs font-bold text-navy-900">Built-in train simulator</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Service statistics ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <StatsSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {[
              {
                label: 'Trains in service',
                value: stats?.totalTrains ?? trains.length,
                hint: `${stats?.activeTrains ?? 0} running now`,
                icon: TrainFront,
              },
              {
                label: 'Punctuality',
                value: `${stats?.punctualityPercentage ?? 0}%`,
                hint: 'Trains within 5 minutes of schedule',
                icon: Gauge,
              },
              {
                label: 'Average delay',
                value: `${stats?.avgDelayMinutes ?? 0} min`,
                hint: `${stats?.delayedTrains ?? 0} trains delayed`,
                icon: Clock,
              },
              {
                label: 'Registered passengers',
                value: stats?.totalPassengers ?? 0,
                hint: 'Accounts on this deployment',
                icon: Users,
              },
            ].map((item) => (
              <div key={item.label} className="card card-hover p-4">
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    {item.label}
                  </span>
                  <item.icon className="h-4 w-4 text-slate-300" />
                </div>
                <p className="mono mt-2 text-2xl font-extrabold text-navy-900">{item.value}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">{item.hint}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ---------- Feature shortcuts ---------- */}
      <section className="mx-auto max-w-7xl px-4 pb-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-3">
          <div>
            <span className="eyebrow">
              <Sparkles className="h-3.5 w-3.5" /> What you can do
            </span>
            <h2 className="h2 mt-1">Plan and follow your journey</h2>
          </div>
          <Link to="/search" className="hidden items-center gap-1 text-xs font-semibold text-navy-700 hover:text-teal-700 sm:flex">
            Browse all trains <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <Link key={feature.title} to={feature.to} className="card card-hover group p-5">
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${feature.accent}`}>
                <feature.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-3 text-sm font-bold text-navy-900">{feature.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{feature.text}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 opacity-0 transition-opacity group-hover:opacity-100">
                Open <ArrowRight className="h-3 w-3" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* ---------- Featured trains ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <span className="eyebrow">
              <Radio className="h-3.5 w-3.5 text-teal-600" /> Live from the simulator
            </span>
            <h2 className="h2 mt-1">Trains running now</h2>
            <p className="muted mt-1 max-w-xl">
              Positions, speed and delay values on these cards come from the backend simulator. Open a
              card to see the full map and timetable.
            </p>
          </div>
          <Link to="/search" className="btn-secondary btn-sm self-start sm:self-auto">
            View all trains <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {loading ? (
            [0, 1, 2, 3].map((key) => <TrainRowSkeleton key={key} />)
          ) : failed ? (
            <div className="md:col-span-2">
              <EmptyState
                icon={Compass}
                title="Train data is not available"
                description="The backend did not answer. Start the backend and refresh this page."
                action={
                  <button type="button" onClick={load} className="btn-secondary btn-sm">
                    Try again
                  </button>
                }
              />
            </div>
          ) : featured.length === 0 ? (
            <div className="md:col-span-2">
              <EmptyState
                icon={TrainFront}
                title="No trains in the fleet yet"
                description="An administrator can add trains from the admin workspace."
              />
            </div>
          ) : (
            featured.map((train) => <TrainCard key={train.trainNumber} train={train} />)
          )}
        </div>
      </section>

      {/* ---------- Dark CTA band ---------- */}
      <section className="bg-rail-dark">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:items-center lg:px-8 lg:py-12">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-300">
              <BarChart3 className="h-3.5 w-3.5" /> For railway staff
            </span>
            <h2 className="mt-2 text-xl font-extrabold tracking-tight text-white sm:text-2xl">
              An operations workspace for the whole fleet
            </h2>
            <p className="mt-2 max-w-xl text-xs leading-relaxed text-slate-300 sm:text-sm">
              Administrators manage trains and timetables, reassign platforms, run the simulator,
              and review punctuality reports. Every change reaches passengers through Socket.IO alerts.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Link to="/login" className="btn-accent btn-sm">
                <ShieldCheck className="h-3.5 w-3.5" /> Open admin login
              </Link>
              <Link
                to="/search"
                className="btn btn-sm border border-white/20 text-white hover:bg-white/10"
              >
                <CalendarClock className="h-3.5 w-3.5" /> Check a timetable
              </Link>
            </div>
          </div>

          <ul className="grid gap-2 text-xs text-slate-300">
            {[
              'Fleet CRUD with schedule and platform control',
              'Simulator start, pause and anomaly injection',
              'Prediction overview for every active train',
              'CSV punctuality reports from historical records',
            ].map((line) => (
              <li key={line} className="flex items-start gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400" />
                {line}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
