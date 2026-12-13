import React from 'react';
import { AlertTriangle, CloudFog, CloudRain, Gauge, Navigation, Sun } from 'lucide-react';
import { percent } from '../utils/format';

const Speedometer = ({
  speed = 0,
  maxSpeed = 160,
  distanceRemainingKm,
  weather = 'Clear',
  congestion = 'Low',
}) => {
  const currentSpeed = Math.max(0, Math.round(Number(speed) || 0));
  const utilization = percent(currentSpeed, maxSpeed);

  const radius = 70;
  const circumference = Math.PI * radius;
  const offset = circumference - (utilization / 100) * circumference;

  const weatherText = String(weather || 'Clear');
  const WeatherIcon = weatherText.toLowerCase().includes('rain')
    ? CloudRain
    : weatherText.toLowerCase().includes('fog')
    ? CloudFog
    : Sun;

  const congestionText = String(congestion || 'Low');
  const congested = ['high', 'peak'].includes(congestionText.toLowerCase());
  const medium = congestionText.toLowerCase().includes('medium');

  return (
    <section className="panel">
      <header className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <h3 className="h3 flex items-center gap-2">
            <Gauge className="h-4 w-4 text-navy-700" /> Speed and route progress
          </h3>
          <p className="mt-0.5 text-[11px] text-slate-500">Live values from the train simulator feed</p>
        </div>
        <span className="chip border-teal-200 bg-teal-50 text-teal-700">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal-500" /> Live
        </span>
      </header>

      <div className="mt-4 grid items-center gap-5 sm:grid-cols-2">
        <div className="relative flex flex-col items-center">
          <svg viewBox="0 0 160 92" className="h-28 w-48 overflow-visible">
            <defs>
              <linearGradient id="speedGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#0D9488" />
                <stop offset="65%" stopColor="#0891B2" />
                <stop offset="100%" stopColor="#D97706" />
              </linearGradient>
            </defs>
            <path d="M 10 85 A 70 70 0 0 1 150 85" fill="none" stroke="#EEF2F7" strokeWidth="12" strokeLinecap="round" />
            <path
              d="M 10 85 A 70 70 0 0 1 150 85"
              fill="none"
              stroke="url(#speedGradient)"
              strokeWidth="12"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              className="transition-all duration-700 ease-out"
            />
          </svg>

          <div className="absolute bottom-0 flex flex-col items-center">
            <div className="flex items-baseline gap-1">
              <span className="mono text-3xl font-extrabold tracking-tight text-navy-900">{currentSpeed}</span>
              <span className="text-[11px] font-semibold text-slate-500">km/h</span>
            </div>
            <span className="text-[10px] uppercase tracking-widest text-slate-400">Current speed</span>
          </div>
        </div>

        <dl className="space-y-2 text-xs">
          <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5">
            <dt className="flex items-center gap-1.5 text-slate-500">
              <Navigation className="h-3.5 w-3.5" /> Distance left
            </dt>
            <dd className="mono font-bold text-navy-900">
              {distanceRemainingKm != null ? `${distanceRemainingKm} km` : '—'}
            </dd>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5">
            <dt className="text-slate-500">Speed limit</dt>
            <dd className="mono font-bold text-navy-900">{maxSpeed} km/h</dd>
          </div>
          <div className="rounded-xl bg-slate-50 px-3 py-2.5">
            <div className="flex items-center justify-between">
              <dt className="text-slate-500">Limit used</dt>
              <dd className="mono font-bold text-teal-700">{utilization}%</dd>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-200">
              <div className="h-full rounded-full bg-teal-500 transition-all duration-700" style={{ width: `${utilization}%` }} />
            </div>
          </div>
        </dl>
      </div>

      <div className="mt-4 grid gap-2 border-t border-slate-100 pt-3 sm:grid-cols-2">
        <div className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-50 text-sky-600">
            <WeatherIcon className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Weather</p>
            <p className="text-xs font-bold text-navy-900">{weatherText}</p>
          </div>
        </div>

        <div
          className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 ${
            congested
              ? 'border-rose-200 bg-rose-50/60'
              : medium
              ? 'border-amber-200 bg-amber-50/60'
              : 'border-emerald-200 bg-emerald-50/60'
          }`}
        >
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-lg bg-white ${
              congested ? 'text-rose-600' : medium ? 'text-amber-600' : 'text-emerald-600'
            }`}
          >
            <AlertTriangle className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-400">Track congestion</p>
            <p className="text-xs font-bold text-navy-900">{congestionText}</p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Speedometer;
