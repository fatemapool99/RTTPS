import React from 'react';

/**
 * Compact origin → destination route strip with optional progress.
 */
const RouteLine = ({ source, sourceName, destination, destName, progress = null, distanceKm, compact = false }) => (
  <div className={`rounded-xl border border-slate-200 bg-slate-50/70 ${compact ? 'p-3' : 'p-3.5'}`}>
    <div className="flex items-center justify-between gap-2">
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">From</p>
        <p className="mono text-sm font-bold text-navy-900">{source}</p>
        {sourceName && <p className="max-w-[96px] truncate text-[10px] text-slate-500">{sourceName}</p>}
      </div>

      <div className="flex flex-1 flex-col items-center px-2">
        {distanceKm != null && (
          <span className="mono text-[10px] font-semibold text-slate-500">{distanceKm} km</span>
        )}
        <div className="relative mt-1 flex w-full items-center">
          <span className="h-2 w-2 shrink-0 rounded-full border-2 border-navy-800 bg-white" />
          <div className="relative mx-1 h-0.5 flex-1 overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-navy-700 to-teal-500 transition-all duration-700"
              style={{ width: `${Math.min(100, Math.max(0, progress ?? 0))}%` }}
            />
          </div>
          <span className="h-2 w-2 shrink-0 rounded-full bg-teal-500" />
        </div>
        <span className="mt-1 text-[10px] text-slate-400">
          {progress != null ? `${Math.round(progress)}% complete` : 'Direct corridor'}
        </span>
      </div>

      <div className="min-w-0 text-right">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">To</p>
        <p className="mono text-sm font-bold text-navy-900">{destination}</p>
        {destName && <p className="ml-auto max-w-[96px] truncate text-[10px] text-slate-500">{destName}</p>}
      </div>
    </div>
  </div>
);

export default RouteLine;
