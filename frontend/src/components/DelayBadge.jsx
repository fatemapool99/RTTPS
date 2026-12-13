import React from 'react';
import { AlertOctagon, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';

/**
 * Delay / running-state pill. Colour follows the delay severity:
 * green on time, amber for a short delay, rose for a long delay.
 */
const TONES = {
  onTime: {
    wrap: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    dot: 'bg-emerald-500',
    Icon: CheckCircle2,
    label: 'On time',
  },
  early: {
    wrap: 'border-amber-200 bg-amber-50 text-amber-700',
    dot: 'bg-amber-400',
    Icon: Clock,
    label: 'Slight delay',
  },
  delayed: {
    wrap: 'border-orange-200 bg-orange-50 text-orange-700',
    dot: 'bg-orange-500',
    Icon: AlertTriangle,
    label: 'Delayed',
  },
  severe: {
    wrap: 'border-rose-200 bg-rose-50 text-rose-700',
    dot: 'bg-rose-500',
    Icon: AlertOctagon,
    label: 'Severe delay',
  },
  cancelled: {
    wrap: 'border-rose-200 bg-rose-50 text-rose-700',
    dot: 'bg-rose-500',
    Icon: AlertOctagon,
    label: 'Cancelled',
  },
};

const DelayBadge = ({ delayMinutes = 0, status, size = 'md', showIcon = true }) => {
  const delay = Math.round(Number(delayMinutes || 0));
  const cancelled = status === 'Cancelled';

  let tone = 'onTime';
  if (cancelled) tone = 'cancelled';
  else if (delay >= 45) tone = 'severe';
  else if (delay >= 15) tone = 'delayed';
  else if (delay > 0) tone = 'early';

  const style = TONES[tone];
  const Icon = style.Icon;

  let text = style.label;
  if (cancelled) text = 'Cancelled';
  else if (delay > 0) text = `Delayed ${delay} min`;
  else if (status === 'Running') text = 'On time';

  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${style.wrap} ${sizeClass}`}
      title={text}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot} ${delay > 0 && !cancelled ? 'animate-pulse' : ''}`} />
      {showIcon && <Icon className={size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} />}
      <span className="whitespace-nowrap">{text}</span>
    </span>
  );
};

export default DelayBadge;
