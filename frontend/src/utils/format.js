/**
 * Small formatting helpers shared by passenger and admin screens.
 */

export const addMinutesToClock = (clock, minutes) => {
  if (!clock || typeof clock !== 'string') return null;
  const match = clock.match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;

  const total = Number(match[1]) * 60 + Number(match[2]) + Number(minutes || 0);
  const dayOffset = Math.floor(total / 1440);
  const inDay = ((total % 1440) + 1440) % 1440;
  const hh = String(Math.floor(inDay / 60)).padStart(2, '0');
  const mm = String(inDay % 60).padStart(2, '0');

  return dayOffset > 0 ? `${hh}:${mm} (+${dayOffset}d)` : `${hh}:${mm}`;
};

export const formatClock = (value) => {
  if (!value) return '—';
  const asDate = new Date(value);
  if (!Number.isNaN(asDate.getTime()) && typeof value === 'string' && value.includes('T')) {
    return asDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  }
  return String(value);
};

export const formatDateTime = (value) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString([], {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
};

export const formatRelative = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
  const abs = Math.abs(diffSeconds);
  if (abs < 60) return 'just now';
  if (abs < 3600) return `${Math.round(abs / 60)} min ago`;
  if (abs < 86400) return `${Math.round(abs / 3600)} h ago`;
  return date.toLocaleDateString([], { day: '2-digit', month: 'short' });
};

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export const percent = (part, whole) => {
  const p = Number(part);
  const w = Number(whole);
  if (!Number.isFinite(p) || !Number.isFinite(w) || w === 0) return 0;
  return clamp(Math.round((p / w) * 100), 0, 100);
};
