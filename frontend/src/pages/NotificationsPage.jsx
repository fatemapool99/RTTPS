import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  BellRing,
  CheckCheck,
  Inbox,
  Info,
  MapPin,
  TrainFront,
} from 'lucide-react';
import { notificationService } from '../services/api';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/ui/PageHeader';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../components/ui/EmptyState';
import { formatDateTime } from '../utils/format';

const TYPE_META = {
  DELAY: {
    label: 'Delay',
    icon: AlertTriangle,
    tag: 'border-amber-200 bg-amber-50 text-amber-700',
    ring: 'bg-amber-100 text-amber-600',
  },
  PLATFORM_CHANGE: {
    label: 'Platform change',
    icon: MapPin,
    tag: 'border-violet-200 bg-violet-50 text-violet-700',
    ring: 'bg-violet-100 text-violet-600',
  },
  CANCELLATION: {
    label: 'Cancellation',
    icon: AlertOctagon,
    tag: 'border-rose-200 bg-rose-50 text-rose-700',
    ring: 'bg-rose-100 text-rose-600',
  },
  INFO: {
    label: 'Advisory',
    icon: Info,
    tag: 'border-slate-200 bg-slate-100 text-slate-600',
    ring: 'bg-slate-100 text-slate-500',
  },
};

const FILTERS = [
  { key: 'ALL', label: 'All alerts' },
  { key: 'DELAY', label: 'Delays' },
  { key: 'PLATFORM_CHANGE', label: 'Platform changes' },
  { key: 'CANCELLATION', label: 'Cancellations' },
  { key: 'INFO', label: 'Advisories' },
];

const NotificationsPage = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('ALL');
  const [markingAll, setMarkingAll] = useState(false);

  const { recentAlert } = useSocket();
  const toast = useToast();

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await notificationService.getNotifications();
      if (res.data?.success) setNotifications(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (!recentAlert) return;
    setNotifications((prev) => {
      if (prev.some((item) => item._id === recentAlert._id)) return prev;
      return [recentAlert, ...prev];
    });
    toast.info(recentAlert.title || 'New service alert', { title: 'Live alert received' });
  }, [recentAlert]);

  const markRead = async (id, alreadyRead) => {
    if (alreadyRead) return;
    setNotifications((prev) => prev.map((item) => (item._id === id ? { ...item, readStatus: true } : item)));
    try {
      await notificationService.markAsRead(id);
    } catch {
      setNotifications((prev) => prev.map((item) => (item._id === id ? { ...item, readStatus: false } : item)));
      toast.error('Could not mark this alert as read.');
    }
  };

  const markAllRead = async () => {
    setMarkingAll(true);
    try {
      await notificationService.markAllAsRead();
      setNotifications((prev) => prev.map((item) => ({ ...item, readStatus: true })));
      toast.success('All alerts are marked as read.');
    } catch {
      toast.error('Could not mark all alerts as read.');
    } finally {
      setMarkingAll(false);
    }
  };

  const counts = useMemo(() => {
    const base = { ALL: notifications.length };
    notifications.forEach((item) => {
      base[item.notificationType] = (base[item.notificationType] || 0) + 1;
    });
    return base;
  }, [notifications]);

  const unreadCount = notifications.filter((item) => !item.readStatus).length;
  const visible = notifications.filter((item) => filter === 'ALL' || item.notificationType === filter);

  return (
    <div className="page-wrap max-w-5xl space-y-5">
      <PageHeader
        eyebrow="Service advisories"
        icon={BellRing}
        title="Alerts and notifications"
        description="Delay advisories, platform changes and cancellation notices for the trains you follow. New alerts arrive in real time through Socket.IO."
        actions={
          <>
            <span className="chip">
              <span className={`h-1.5 w-1.5 rounded-full ${unreadCount ? 'bg-rose-500' : 'bg-emerald-500'}`} />
              {unreadCount} unread
            </span>
            <button
              type="button"
              onClick={markAllRead}
              disabled={markingAll || unreadCount === 0}
              className="btn-secondary btn-sm"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              {markingAll ? 'Marking…' : 'Mark all read'}
            </button>
          </>
        }
      />

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setFilter(item.key)}
            aria-pressed={filter === item.key}
            className={`chip ${filter === item.key ? 'chip-active' : 'hover:border-slate-300'}`}
          >
            {item.label}
            <span className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold ${filter === item.key ? 'bg-white/20' : 'bg-slate-100'}`}>
              {counts[item.key] || 0}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3].map((key) => (
            <div key={key} className="card p-4">
              <div className="flex items-start gap-3">
                <Skeleton className="h-9 w-9 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3 w-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <ErrorState title="Alerts could not be loaded" message={error} onRetry={load} />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={filter === 'ALL' ? Inbox : BellRing}
          title={filter === 'ALL' ? 'No alerts yet' : 'No alerts in this category'}
          description="When a delay, platform change or cancellation happens, the alert appears here."
        />
      ) : (
        <div className="space-y-2.5">
          {visible.map((item) => {
            const meta = TYPE_META[item.notificationType] || TYPE_META.INFO;
            const Icon = meta.icon;
            const read = Boolean(item.readStatus);

            return (
              <article
                key={item._id}
                className={`card flex gap-3 p-4 transition-colors ${read ? 'opacity-75' : 'border-slate-300'}`}
              >
                <span className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${meta.ring}`}>
                  <Icon className="h-4 w-4" />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`tag border ${meta.tag}`}>{meta.label}</span>
                    {item.trainNumber && (
                      <span className="chip border-slate-200 py-0.5 text-[10px] text-slate-600">
                        <TrainFront className="h-3 w-3 text-slate-400" /> #{item.trainNumber}
                      </span>
                    )}
                    {!read && (
                      <span className="flex items-center gap-1 text-[10px] font-semibold text-teal-700">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-teal-500" /> New
                      </span>
                    )}
                    <span className="ml-auto text-[10px] text-slate-400">{formatDateTime(item.timestamp)}</span>
                  </div>

                  <h2 className="mt-1.5 text-sm font-bold text-navy-900">{item.title}</h2>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{item.message}</p>

                  {!read && (
                    <button
                      type="button"
                      onClick={() => markRead(item._id, read)}
                      className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-navy-700 hover:text-teal-700"
                    >
                      <CheckCheck className="h-3 w-3" /> Mark as read
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      <p className="text-[10px] leading-relaxed text-slate-400">
        Alerts are generated by the RTTPS backend from simulator conditions and administrator actions.
        They are not official Indian Railways notices.
      </p>
    </div>
  );
};

export default NotificationsPage;
