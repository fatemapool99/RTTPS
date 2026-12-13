import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  Clock,
  Gauge,
  MapPin,
  Radio,
} from 'lucide-react';
import DelayBadge from './DelayBadge';
import RouteLine from './RouteLine';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const formatDistance = (value) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return null;
  return `${number} km`;
};

/**
 * Train information card used by search, dashboard and landing screens.
 * Every value comes from the API payload; no placeholder numbers are shown.
 */
const TrainCard = ({ train, defaultExpanded = false, showDays = true }) => {
  const [expanded, setExpanded] = useState(defaultExpanded);

  const schedules = Array.isArray(train?.schedules) ? train.schedules : [];
  const firstStop = schedules[0];
  const lastStop = schedules[schedules.length - 1];
  const tracking = train?.tracking || {};
  const prediction = train?.prediction || {};

  const totalKm = Number(train?.totalDistanceKm || 0);
  const remainingKm = Number(tracking?.distanceRemainingKm);
  const progress = Number.isFinite(remainingKm) && totalKm > 0
    ? Math.min(100, Math.max(0, ((totalKm - remainingKm) / totalKm) * 100))
    : null;

  const delay = Math.round(
    Number(tracking?.delayMinutes ?? prediction?.estimatedDelayMinutes ?? train?.delayMinutes ?? 0)
  );
  const speed = Number(tracking?.speed);
  const nextStation = tracking?.nextStationName || prediction?.stationName;

  return (
    <article className="card card-hover overflow-hidden">
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mono rounded-md bg-navy-900 px-2 py-0.5 text-[11px] font-bold text-white">
                #{train?.trainNumber}
              </span>
              <span className="text-[11px] font-medium uppercase tracking-wide text-slate-400">
                {train?.trainType || 'Express'}
              </span>
            </div>
            <h3 className="mt-1.5 truncate text-base font-bold text-navy-900">{train?.trainName}</h3>
            <p className="mt-0.5 flex items-center gap-1 text-[11px] text-slate-500">
              <MapPin className="h-3 w-3 text-slate-400" />
              {train?.sourceName || train?.sourceStation} → {train?.destName || train?.destStation}
            </p>
          </div>
          <DelayBadge delayMinutes={delay} status={train?.trainStatus} size="sm" />
        </div>

        <div className="mt-4">
          <RouteLine
            source={train?.sourceStation}
            sourceName={firstStop?.scheduledDeparture ? `Dep ${firstStop.scheduledDeparture}` : train?.sourceName}
            destination={train?.destStation}
            destName={lastStop?.scheduledArrival ? `Arr ${lastStop.scheduledArrival}` : train?.destName}
            progress={progress}
            distanceKm={totalKm || undefined}
            compact
          />
        </div>

        <dl className="mt-4 grid grid-cols-3 gap-2 text-[11px]">
          <div className="rounded-lg bg-slate-50 px-2.5 py-2">
            <dt className="flex items-center gap-1 text-slate-400">
              <Gauge className="h-3 w-3" /> Speed
            </dt>
            <dd className="mono mt-0.5 font-bold text-navy-900">
              {Number.isFinite(speed) ? `${Math.round(speed)} km/h` : '—'}
            </dd>
          </div>
          <div className="rounded-lg bg-slate-50 px-2.5 py-2">
            <dt className="flex items-center gap-1 text-slate-400">
              <Clock className="h-3 w-3" /> Delay
            </dt>
            <dd className="mono mt-0.5 font-bold text-navy-900">{delay > 0 ? `+${delay} min` : 'None'}</dd>
          </div>
          <div className="rounded-lg bg-slate-50 px-2.5 py-2">
            <dt className="flex items-center gap-1 text-slate-400">
              <MapPin className="h-3 w-3" /> Stops
            </dt>
            <dd className="mono mt-0.5 font-bold text-navy-900">{schedules.length || '—'}</dd>
          </div>
        </dl>

        {nextStation && (
          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500">
            <Radio className="h-3 w-3 animate-pulse text-emerald-500" />
            Next stop: <span className="font-semibold text-navy-900">{nextStation}</span>
          </p>
        )}

        {showDays && Array.isArray(train?.runningDays) && train.runningDays.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-1">
            <span className="mr-1 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              <CalendarDays className="h-3 w-3" /> Runs
            </span>
            {DAYS.map((day) => {
              const runs = train.runningDays.includes(day);
              return (
                <span
                  key={day}
                  className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                    runs ? 'bg-teal-50 text-teal-700' : 'bg-slate-50 text-slate-300'
                  }`}
                >
                  {day}
                </span>
              );
            })}
          </div>
        )}
      </div>

      {expanded && schedules.length > 0 && (
        <div className="animate-fade-in border-t border-slate-100 bg-slate-50/60 px-5 py-3">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Station halts and platforms
          </p>
          <ol className="max-h-52 space-y-1 overflow-y-auto pr-1">
            {schedules.map((stop, index) => (
              <li
                key={stop._id || `${stop.stationCode}-${index}`}
                className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 text-[11px]"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span className="mono flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[10px] font-bold text-slate-500">
                    {stop.stopSequence || index + 1}
                  </span>
                  <span className="mono font-bold text-navy-900">{stop.stationCode}</span>
                  <span className="truncate text-slate-500">{stop.stationName}</span>
                </span>
                <span className="flex shrink-0 items-center gap-2">
                  <span className="mono text-slate-500">
                    {stop.scheduledArrival} – {stop.scheduledDeparture}
                  </span>
                  <span className="mono rounded bg-amber-50 px-1.5 py-0.5 font-semibold text-amber-700">
                    PF {stop.platformNumber || 1}
                  </span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-5 py-3">
        <button
          type="button"
          onClick={() => setExpanded((open) => !open)}
          disabled={schedules.length === 0}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 transition-colors hover:text-navy-900 disabled:opacity-40"
        >
          {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
          {expanded ? 'Hide halts' : 'View halts'}
        </button>

        <Link to={`/tracking/${train?.trainNumber}`} className="btn-accent btn-sm">
          <Radio className="h-3.5 w-3.5" />
          Track live
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </article>
  );
};

export default TrainCard;
