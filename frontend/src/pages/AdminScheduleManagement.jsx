import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Calendar,
  Clock,
  MapPin,
  PencilLine,
  Search,
  TrainFront,
} from 'lucide-react';
import { scheduleService, trainService } from '../services/api';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import DelayBadge from '../components/DelayBadge';
import { Skeleton, TableSkeleton } from '../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../components/ui/EmptyState';

const AdminScheduleManagement = () => {
  const toast = useToast();

  const [trains, setTrains] = useState([]);
  const [trainNumber, setTrainNumber] = useState('');
  const [schedules, setSchedules] = useState([]);
  const [loadingTrains, setLoadingTrains] = useState(true);
  const [loadingSchedules, setLoadingSchedules] = useState(false);
  const [error, setError] = useState(null);
  const [stationFilter, setStationFilter] = useState('');

  const [platformStop, setPlatformStop] = useState(null);
  const [platformValue, setPlatformValue] = useState('1');
  const [notifyPassengers, setNotifyPassengers] = useState(true);
  const [savingPlatform, setSavingPlatform] = useState(false);

  const [overrideStop, setOverrideStop] = useState(null);
  const [overrideForm, setOverrideForm] = useState({
    overrideArrival: '',
    overrideDelayMinutes: 15,
    reason: 'Signal regulation and track clearance priority',
  });
  const [savingOverride, setSavingOverride] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await trainService.getAllTrains();
        if (active && res.data?.success) {
          const list = res.data.data || [];
          setTrains(list);
          setTrainNumber((current) => current || list[0]?.trainNumber || '');
        }
      } catch (err) {
        if (active) setError(err.response?.data?.message || err.message);
      } finally {
        if (active) setLoadingTrains(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const loadSchedules = async (number) => {
    if (!number) return;
    setLoadingSchedules(true);
    setError(null);
    try {
      const res = await scheduleService.getTrainSchedule(number);
      if (res.data?.success) setSchedules(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      setSchedules([]);
    } finally {
      setLoadingSchedules(false);
    }
  };

  useEffect(() => {
    if (trainNumber) loadSchedules(trainNumber);
  }, [trainNumber]);

  const train = trains.find((item) => item.trainNumber === trainNumber);

  const visibleStops = useMemo(() => {
    const term = stationFilter.trim().toLowerCase();
    if (!term) return schedules;
    return schedules.filter(
      (stop) =>
        stop.stationCode?.toLowerCase().includes(term) ||
        stop.stationName?.toLowerCase().includes(term)
    );
  }, [schedules, stationFilter]);

  const openPlatform = (stop) => {
    setPlatformStop(stop);
    setPlatformValue(String(stop.platformNumber || 1));
    setNotifyPassengers(true);
  };

  const savePlatform = async () => {
    if (!platformStop) return;
    const value = Number(platformValue);
    if (!Number.isInteger(value) || value < 1 || value > 24) {
      toast.warning('Platform number must be between 1 and 24.');
      return;
    }

    setSavingPlatform(true);
    try {
      const res = await scheduleService.updatePlatform(platformStop._id, {
        platformNumber: value,
        notifyPassengers,
      });
      if (res.data?.success) {
        toast.success(res.data.message || 'Platform updated.');
        setPlatformStop(null);
        loadSchedules(trainNumber);
        if (notifyPassengers) {
          toast.info('A platform change alert was sent to passengers.');
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Platform could not be updated.');
    } finally {
      setSavingPlatform(false);
    }
  };

  const openOverride = (stop) => {
    setOverrideStop(stop);
    setOverrideForm({
      overrideArrival: stop.scheduledArrival || '',
      overrideDelayMinutes: 15,
      reason: 'Signal regulation and track clearance priority',
    });
  };

  const saveOverride = async (event) => {
    event.preventDefault();
    if (!overrideStop) return;

    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(String(overrideForm.overrideArrival))) {
      toast.warning('Enter the arrival time as HH:MM (24-hour clock).');
      return;
    }
    if (Number(overrideForm.overrideDelayMinutes) < 0) {
      toast.warning('Delay cannot be negative.');
      return;
    }

    setSavingOverride(true);
    try {
      const res = await scheduleService.overrideEta({
        trainNumber,
        stationCode: overrideStop.stationCode,
        overrideArrival: overrideForm.overrideArrival,
        overrideDelayMinutes: Number(overrideForm.overrideDelayMinutes),
        reason: overrideForm.reason,
      });
      if (res.data?.success) {
        toast.success(res.data.message || 'Timing override saved.');
        setOverrideStop(null);
        loadSchedules(trainNumber);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Timing override failed.');
    } finally {
      setSavingOverride(false);
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Timetable and dispatch"
        icon={Calendar}
        title="Schedules and platforms"
        description="Review the station halts of a train, reassign platforms and apply an official timing override with a reason."
        actions={
          <select
            value={trainNumber}
            onChange={(event) => setTrainNumber(event.target.value)}
            aria-label="Select a train"
            disabled={loadingTrains || trains.length === 0}
            className="select w-64"
          >
            {trains.length === 0 && <option value="">No trains available</option>}
            {trains.map((item) => (
              <option key={item.trainNumber} value={item.trainNumber}>
                #{item.trainNumber} {item.trainName}
              </option>
            ))}
          </select>
        }
      />

      {error && <ErrorState message={error} onRetry={() => loadSchedules(trainNumber)} />}

      {/* Train summary */}
      {loadingTrains ? (
        <Skeleton className="h-24 rounded-2xl" />
      ) : train ? (
        <section className="card flex flex-wrap items-center justify-between gap-4 p-4">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Selected train</p>
            <p className="truncate text-sm font-bold text-navy-900">
              #{train.trainNumber} {train.trainName}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-500">
              {train.sourceStation} → {train.destStation} · {train.totalDistanceKm} km · {train.trainType}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl bg-slate-50 px-3 py-2 text-center">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Halts</p>
              <p className="mono text-sm font-bold text-navy-900">{schedules.length}</p>
            </div>
            <div className="rounded-xl bg-slate-50 px-3 py-2 text-center">
              <p className="text-[10px] uppercase tracking-wider text-slate-400">Avg speed</p>
              <p className="mono text-sm font-bold text-navy-900">{train.averageSpeedKmh} km/h</p>
            </div>
            <DelayBadge delayMinutes={train.delayMinutes} status={train.trainStatus} />
          </div>
        </section>
      ) : (
        <EmptyState icon={TrainFront} title="No trains available" description="Register a train first." />
      )}

      {/* Stops table */}
      <div className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={stationFilter}
              onChange={(event) => setStationFilter(event.target.value)}
              placeholder="Filter by station"
              aria-label="Filter stops by station"
              className="input input-icon"
            />
          </div>
          <p className="text-[11px] text-slate-500">
            {visibleStops.length} of {schedules.length} stops
          </p>
        </div>

        <div className="table-wrap">
          {loadingSchedules ? (
            <TableSkeleton rows={6} cols={7} />
          ) : visibleStops.length === 0 ? (
            <EmptyState
              icon={MapPin}
              title="No stops found"
              description={
                schedules.length === 0
                  ? 'This train has no schedule records. Add halts when the train is created.'
                  : 'No station matches the filter.'
              }
              className="border-0"
            />
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Station</th>
                  <th>Distance</th>
                  <th>Arrival</th>
                  <th>Departure</th>
                  <th>Platform</th>
                  <th className="text-right">Dispatch actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleStops.map((stop) => (
                  <tr key={stop._id || stop.stopSequence}>
                    <td className="mono text-[11px] font-bold text-slate-400">{stop.stopSequence}</td>
                    <td>
                      <p className="text-xs font-semibold text-navy-900">{stop.stationName}</p>
                      <p className="mono text-[10px] text-slate-500">{stop.stationCode}</p>
                    </td>
                    <td className="mono text-xs">{stop.distanceFromSourceKm} km</td>
                    <td className="mono text-xs font-semibold text-navy-900">{stop.scheduledArrival}</td>
                    <td className="mono text-xs font-semibold text-navy-900">{stop.scheduledDeparture}</td>
                    <td>
                      <span className="mono inline-flex items-center gap-1 rounded-md border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
                        PF {stop.platformNumber || 1}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1.5">
                        <button type="button" onClick={() => openPlatform(stop)} className="btn-secondary btn-sm">
                          <PencilLine className="h-3 w-3" /> Platform
                        </button>
                        <button type="button" onClick={() => openOverride(stop)} className="btn-secondary btn-sm">
                          <Clock className="h-3 w-3" /> Override
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <p className="text-[10px] leading-relaxed text-slate-400">
        Platform changes create a passenger notification. Timing overrides update the prediction record and
        are marked as an official timing update on the passenger tracking screen.
      </p>

      {/* Platform modal */}
      <Modal
        open={Boolean(platformStop)}
        onClose={() => setPlatformStop(null)}
        title="Reassign platform"
        subtitle={platformStop ? `${platformStop.stationName} (${platformStop.stationCode})` : ''}
        icon={PencilLine}
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setPlatformStop(null)} className="btn-secondary">
              Cancel
            </button>
            <button type="button" onClick={savePlatform} disabled={savingPlatform} className="btn-primary">
              {savingPlatform ? 'Saving…' : 'Save platform'}
            </button>
          </>
        }
      >
        {platformStop && (
          <div className="space-y-3">
            <div>
              <label htmlFor="platform-number" className="label">
                New platform number
              </label>
              <input
                id="platform-number"
                type="number"
                min="1"
                max="24"
                value={platformValue}
                onChange={(event) => setPlatformValue(event.target.value)}
                className="input mono"
              />
              <p className="mt-1 text-[11px] text-slate-400">Current platform: {platformStop.platformNumber || 1}</p>
            </div>

            <label className="flex items-start gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
              <input
                type="checkbox"
                checked={notifyPassengers}
                onChange={(event) => setNotifyPassengers(event.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
              />
              <span>
                <span className="flex items-center gap-1 font-semibold text-navy-900">
                  <Bell className="h-3 w-3" /> Notify passengers
                </span>
                Send a platform change alert to every passenger.
              </span>
            </label>
          </div>
        )}
      </Modal>

      {/* Override modal */}
      <Modal
        open={Boolean(overrideStop)}
        onClose={() => setOverrideStop(null)}
        title="Official timing override"
        subtitle={overrideStop ? `${overrideStop.stationName} (${overrideStop.stationCode})` : ''}
        icon={Clock}
        footer={
          <>
            <button type="button" onClick={() => setOverrideStop(null)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" form="override-form" disabled={savingOverride} className="btn-primary">
              {savingOverride ? 'Saving…' : 'Broadcast override'}
            </button>
          </>
        }
      >
        {overrideStop && (
          <form id="override-form" onSubmit={saveOverride} className="space-y-3" noValidate>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="override-arrival" className="label">
                  New arrival time (HH:MM)
                </label>
                <input
                  id="override-arrival"
                  type="text"
                  value={overrideForm.overrideArrival}
                  onChange={(event) =>
                    setOverrideForm((prev) => ({ ...prev, overrideArrival: event.target.value }))
                  }
                  placeholder="21:30"
                  className="input mono"
                />
              </div>
              <div>
                <label htmlFor="override-delay" className="label">
                  Delay (minutes)
                </label>
                <input
                  id="override-delay"
                  type="number"
                  min="0"
                  max="180"
                  value={overrideForm.overrideDelayMinutes}
                  onChange={(event) =>
                    setOverrideForm((prev) => ({ ...prev, overrideDelayMinutes: event.target.value }))
                  }
                  className="input mono"
                />
              </div>
            </div>

            <div>
              <label htmlFor="override-reason" className="label">
                Reason (shown to passengers)
              </label>
              <textarea
                id="override-reason"
                rows={3}
                value={overrideForm.reason}
                onChange={(event) => setOverrideForm((prev) => ({ ...prev, reason: event.target.value }))}
                className="input resize-none"
                placeholder="Explain why the timetable estimate changed"
              />
            </div>

            <p className="rounded-xl bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-800">
              The override replaces the ML estimate for this train and sends an advisory to passengers.
            </p>
          </form>
        )}
      </Modal>
    </div>
  );
};

export default AdminScheduleManagement;
