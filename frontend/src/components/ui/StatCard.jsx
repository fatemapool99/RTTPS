import React from 'react';

const TONES = {
  navy: 'bg-navy-50 text-navy-700',
  teal: 'bg-teal-50 text-teal-700',
  amber: 'bg-amber-50 text-amber-700',
  rose: 'bg-rose-50 text-rose-700',
  green: 'bg-emerald-50 text-emerald-700',
  violet: 'bg-violet-50 text-violet-700',
};

const StatCard = ({ label, value, hint, icon: Icon, tone = 'navy', trend, loading = false }) => (
  <div className="card card-hover p-4 sm:p-5">
    <div className="flex items-start justify-between gap-2">
      <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</span>
      {Icon && (
        <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${TONES[tone] || TONES.navy}`}>
          <Icon className="h-4 w-4" />
        </span>
      )}
    </div>

    {loading ? (
      <div className="skeleton mt-3 h-7 w-20" />
    ) : (
      <div className="mt-2 flex items-baseline gap-2">
        <span className="mono text-2xl font-extrabold tracking-tight text-navy-900">{value}</span>
        {trend && <span className="text-[11px] font-semibold text-slate-500">{trend}</span>}
      </div>
    )}

    {hint && <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{hint}</p>}
  </div>
);

export default StatCard;
