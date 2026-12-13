import React from 'react';
import { CheckCircle2, Clock, MapPin, Radio } from 'lucide-react';
import { addMinutesToClock } from '../utils/format';

/**
 * Vertical station stepper: completed, current and upcoming stops.
 * Estimated times are the scheduled time plus the live delay, and are labelled as estimates.
 */
const StationTimeline = ({ schedules = [], nextStationCode = '', delayMinutes = 0, isLoading = false }) => {
  if (isLoading) {
    return (
      <div className="panel space-y-3">
        <div className="skeleton h-4 w-40" />
        {[0, 1, 2, 3].map((row) => (
          <div key={row} className="flex gap-3">
            <div className="skeleton h-8 w-8 rounded-full" />
            <div className="flex-1 space-y-2">
              <div className="skeleton h-3 w-1/2" />
              <div className="skeleton h-3 w-1/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!schedules || schedules.length === 0) {
    return (
      <div className="panel">
        <h3 className="h3 flex items-center gap-2">
          <MapPin className="h-4 w-4 text-slate-400" /> Station timeline
        </h3>
        <p className="mt-2 text-xs text-slate-500">No timetable stops were found for this train.</p>
      </div>
    );
  }

  const nextIndex = schedules.findIndex((stop) => stop.stationCode === nextStationCode);
  const activeIndex = nextIndex === -1 ? 0 : nextIndex;
  const delay = Number(delayMinutes || 0);

  return (
    <section className="panel">
      <header className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <h3 className="h3 flex items-center gap-2">
            <MapPin className="h-4 w-4 text-navy-700" /> Station timeline
          </h3>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {schedules.length} stops · {nextStationCode ? `next ${nextStationCode}` : 'live order'}
          </p>
        </div>
        <span className="chip border-teal-200 bg-teal-50 text-teal-700">Live progress</span>
      </header>

      <ol className="relative mt-4 space-y-1 border-l border-slate-200 pl-6">
        {schedules.map((stop, index) => {
          const passed = index < activeIndex;
          const current = index === activeIndex;
          const estimate = current || index > activeIndex
            ? addMinutesToClock(stop.scheduledArrival, delay)
            : null;

          return (
            <li key={stop._id || `${stop.stationCode}-${index}`} className="relative">
              <span
                className={`absolute -left-[31px] top-3 flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                  passed
                    ? 'border-emerald-500 bg-emerald-500 text-white'
                    : current
                    ? 'border-teal-500 bg-white'
                    : 'border-slate-300 bg-white'
                }`}
              >
                {passed ? (
                  <CheckCircle2 className="h-3 w-3" />
                ) : current ? (
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal-500" />
                ) : (
                  <span className="h-1.5 w-1.5 rounded-full bg-slate-300" />
                )}
              </span>

              <div
                className={`rounded-xl border px-3 py-2.5 transition-colors ${
                  current
                    ? 'border-teal-200 bg-teal-50/60'
                    : passed
                    ? 'border-transparent bg-slate-50/60'
                    : 'border-transparent hover:bg-slate-50'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className={`truncate text-xs font-bold ${passed ? 'text-slate-500' : 'text-navy-900'}`}>
                      {stop.stationName}
                    </p>
                    <p className="mono mt-0.5 flex items-center gap-1.5 text-[10px] text-slate-500">
                      {stop.stationCode}
                      <span className="rounded bg-amber-50 px-1 py-0.5 font-semibold text-amber-700">
                        PF {stop.platformNumber || 1}
                      </span>
                      {stop.distanceFromSourceKm != null && <span>{stop.distanceFromSourceKm} km</span>}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="mono text-[11px] text-slate-500">
                      Arr {stop.scheduledArrival} · Dep {stop.scheduledDeparture}
                    </p>
                    {passed ? (
                      <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600">
                        <CheckCircle2 className="h-3 w-3" /> Departed
                      </span>
                    ) : current ? (
                      <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-teal-700">
                        <Radio className="h-3 w-3 animate-pulse" /> Approaching
                        {estimate && <span className="mono">· est. {estimate}</span>}
                      </span>
                    ) : (
                      <span className="mono mt-1 inline-flex items-center gap-1 text-[10px] text-slate-400">
                        <Clock className="h-3 w-3" /> est. {estimate || '—'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <p className="mt-4 rounded-xl bg-slate-50 px-3 py-2 text-[10px] leading-relaxed text-slate-500">
        Estimated arrival times add the live simulated delay to the timetable. They are academic estimates,
        not official Indian Railways announcements.
      </p>
    </section>
  );
};

export default StationTimeline;
