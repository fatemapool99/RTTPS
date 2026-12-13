import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Cpu, RefreshCw, Radio, SearchX, TrainFront } from 'lucide-react';
import { predictionService, trackingService, trainService } from '../services/api';
import { useSocket } from '../context/SocketContext';
import LiveMap from '../components/LiveMap';
import DelayBadge from '../components/DelayBadge';
import PageHeader from '../components/ui/PageHeader';
import { Skeleton, TableSkeleton } from '../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../components/ui/EmptyState';
import { formatClock, formatRelative } from '../utils/format';

const AdminMonitoringPage = () => {
  const { liveTelemetry, connected } = useSocket();

  const [fleet, setFleet] = useState([]);
  const [trains, setTrains] = useState([]);
  const [predictions, setPredictions] = useState({});
  const [loading, setLoading] = useState(true);
  const [predictionsLoading, setPredictionsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadFleet = async (quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      const [fleetRes, trainsRes] = await Promise.all([
        trackingService.getFleetLocations(),
        trainService.getAllTrains(),
      ]);
      if (fleetRes.data?.success) setFleet(fleetRes.data.data || []);
      if (trainsRes.data?.success) setTrains(trainsRes.data.data || []);
      setError(null);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadPredictions = async () => {
    if (trains.length === 0) return;
    setPredictionsLoading(true);
    try {
      const results = await Promise.all(
        trains.map(async (train) => {
          try {
            const res = await predictionService.getTrainPrediction(train.trainNumber);
            return [train.trainNumber, res.data?.success ? res.data.data : null];
          } catch {
            return [train.trainNumber, null];
          }
        })
      );
      setPredictions(Object.fromEntries(results));
    } finally {
      setPredictionsLoading(false);
    }
  };

  useEffect(() => {
    loadFleet();
    const interval = setInterval(() => loadFleet(true), 12000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    loadPredictions();
  }, [trains.length]);

  const merged = useMemo(
    () =>
      fleet.map((item) => {
        const live = liveTelemetry[item.trainNumber] || {};
        const train = trains.find((row) => row.trainNumber === item.trainNumber) || {};
        return {
          ...item,
          ...live,
          trainName: train.trainName || item.trainName,
          sourceStation: train.sourceStation || item.sourceStation,
          destStation: train.destStation || item.destStation,
          trainStatus: live.currentStatus || train.trainStatus || item.trainStatus,
          delayMinutes: Math.round(Number(live.delayMinutes ?? train.delayMinutes ?? item.delayMinutes ?? 0)),
          prediction: predictions[item.trainNumber] || null,
        };
      }),
    [fleet, liveTelemetry, trains, predictions]
  );

  const visible = useMemo(() => {
    if (statusFilter === 'delayed') return merged.filter((item) => Number(item.delayMinutes) > 0);
    if (statusFilter === 'ontime') return merged.filter((item) => Number(item.delayMinutes) === 0);
    return merged;
  }, [merged, statusFilter]);

  const delayedCount = merged.filter((item) => Number(item.delayMinutes) > 0).length;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Live operations"
        icon={Radio}
        title="Live monitoring and predictions"
        description="Follow every simulated train position and read the current ML arrival estimate for each service."
        actions={
          <>
            <span className="chip">
              <span className={`h-1.5 w-1.5 rounded-full ${connected ? 'animate-pulse bg-emerald-500' : 'bg-amber-500'}`} />
              {connected ? 'Socket connected' : 'Reconnecting'}
            </span>
            <button
              type="button"
              onClick={() => {
                loadFleet(true);
                loadPredictions();
              }}
              className="btn-secondary btn-sm"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Refresh
            </button>
          </>
        }
      />

      {error && <ErrorState message={error} onRetry={() => loadFleet()} />}

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {[
          { label: 'Tracked trains', value: merged.length },
          { label: 'Delayed now', value: delayedCount },
          { label: 'On time', value: merged.length - delayedCount },
          { label: 'Last update', value: lastUpdated ? formatRelative(lastUpdated) : '—' },
        ].map((item) => (
          <div key={item.label} className="card p-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{item.label}</p>
            {loading ? (
              <Skeleton className="mt-2 h-6 w-16" />
            ) : (
              <p className="mono mt-1.5 text-xl font-extrabold text-navy-900">{item.value}</p>
            )}
          </div>
        ))}
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        <section className="panel lg:col-span-7">
          <header className="flex items-center justify-between">
            <div>
              <h2 className="h3 flex items-center gap-2">
                <Radio className="h-4 w-4 text-teal-600" /> Fleet map
              </h2>
              <p className="text-[11px] text-slate-500">Positions from the simulator feed</p>
            </div>
            <span className="chip">{merged.length} trains</span>
          </header>

          <div className="mt-3">
            {loading ? (
              <Skeleton className="h-[360px] w-full rounded-xl" />
            ) : merged.length === 0 ? (
              <EmptyState
                icon={TrainFront}
                title="No live positions"
                description="Start the simulator from the operations dashboard to create positions."
                className="h-[360px]"
              />
            ) : (
              <LiveMap markers={merged} fitMarkers height="360px" />
            )}
          </div>
        </section>

        <section className="panel lg:col-span-5">
          <header className="flex items-center justify-between">
            <div>
              <h2 className="h3 flex items-center gap-2">
                <Cpu className="h-4 w-4 text-navy-700" /> Prediction overview
              </h2>
              <p className="text-[11px] text-slate-500">From the FastAPI prediction service</p>
            </div>
            {predictionsLoading && <span className="spinner" />}
          </header>

          <div className="mt-3 space-y-2">
            {loading || predictionsLoading ? (
              [0, 1, 2, 3].map((key) => <Skeleton key={key} className="h-14 w-full rounded-xl" />)
            ) : merged.length === 0 ? (
              <EmptyState icon={Cpu} title="No predictions" description="Prediction records appear when tracking data exists." />
            ) : (
              merged.map((item) => (
                <div key={item.trainNumber} className="rounded-xl border border-slate-200 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="min-w-0">
                      <span className="mono block text-xs font-bold text-navy-900">#{item.trainNumber}</span>
                      <span className="block truncate text-[11px] text-slate-500">{item.trainName}</span>
                    </span>
                    <DelayBadge delayMinutes={item.prediction?.estimatedDelayMinutes ?? item.delayMinutes} size="sm" />
                  </div>

                  <dl className="mt-2 grid grid-cols-3 gap-2 text-[10px]">
                    <div>
                      <dt className="text-slate-400">Est. arrival</dt>
                      <dd className="mono font-bold text-navy-900">
                        {item.prediction?.predictedArrival
                          ? formatClock(item.prediction.predictedArrival)
                          : '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-400">Confidence</dt>
                      <dd className="mono font-bold text-navy-900">
                        {item.prediction?.confidenceScore != null
                          ? `${Math.round(Number(item.prediction.confidenceScore) * 100)}%`
                          : '—'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-slate-400">Station</dt>
                      <dd className="truncate font-semibold text-navy-900">
                        {item.prediction?.stationCode || item.nextStationCode || '—'}
                      </dd>
                    </div>
                  </dl>

                  {item.prediction?.isOverridden && (
                    <p className="mt-2 rounded-md bg-amber-50 px-2 py-1 text-[10px] font-medium text-amber-800">
                      Overridden: {item.prediction.overrideReason}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Fleet table */}
      <section className="space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="h2 flex items-center gap-2">
            <Clock className="h-4 w-4 text-navy-700" /> Running status
          </h2>
          <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
            {[
              { key: 'all', label: 'All' },
              { key: 'delayed', label: 'Delayed' },
              { key: 'ontime', label: 'On time' },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => setStatusFilter(item.key)}
                aria-pressed={statusFilter === item.key}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  statusFilter === item.key ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-500'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="table-wrap">
          {loading ? (
            <TableSkeleton rows={5} cols={7} />
          ) : visible.length === 0 ? (
            <EmptyState
              icon={SearchX}
              title="No trains match this filter"
              description="Change the filter to see other trains."
              className="border-0"
            />
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Train</th>
                  <th>Status</th>
                  <th>Speed</th>
                  <th>Next station</th>
                  <th>Delay</th>
                  <th>Predicted arrival</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((item) => (
                  <tr key={item.trainNumber}>
                    <td>
                      <span className="mono text-xs font-bold text-navy-900">#{item.trainNumber}</span>
                      <p className="truncate text-[10px] text-slate-500">{item.trainName}</p>
                    </td>
                    <td>
                      <span className="text-xs font-medium text-slate-700">{item.trainStatus || '—'}</span>
                    </td>
                    <td className="mono text-xs">{Math.round(Number(item.speed) || 0)} km/h</td>
                    <td>
                      <span className="mono text-xs font-semibold text-navy-900">
                        {item.nextStationCode || '—'}
                      </span>
                      <p className="truncate text-[10px] text-slate-500">{item.nextStationName || ''}</p>
                    </td>
                    <td>
                      <DelayBadge delayMinutes={item.delayMinutes} size="sm" />
                    </td>
                    <td className="mono text-xs">
                      {item.prediction?.predictedArrival ? formatClock(item.prediction.predictedArrival) : '—'}
                    </td>
                    <td className="text-right">
                      <Link to={`/tracking/${item.trainNumber}`} className="btn-secondary btn-sm">
                        Track
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <p className="text-[10px] leading-relaxed text-slate-400">
        All positions are produced by the RTTPS train simulator. Arrival estimates are ML predictions and
        are not official Indian Railways information.
      </p>
    </div>
  );
};

export default AdminMonitoringPage;
