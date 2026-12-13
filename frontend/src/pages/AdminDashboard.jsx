import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Clock,
  Gauge,
  LayoutDashboard,
  Pause,
  Play,
  RotateCcw,
  Sliders,
  TrainFront,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { analyticsService, predictionService, trackingService } from '../services/api';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import LiveMap from '../components/LiveMap';
import PageHeader from '../components/ui/PageHeader';
import StatCard from '../components/ui/StatCard';
import { Skeleton, StatsSkeleton } from '../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../components/ui/EmptyState';

const PIE_COLORS = ['#0D9488', '#0891B2', '#D97706', '#6D5CE7'];
const CHART_AXIS = { stroke: '#94A3B8', fontSize: 11 };
const TOOLTIP_STYLE = {
  backgroundColor: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: '10px',
  fontSize: '11px',
  color: '#0B2545',
  boxShadow: '0 12px 24px -16px rgba(11,37,69,0.35)',
};

const AdminDashboard = () => {
  const toast = useToast();
  const { liveTelemetry } = useSocket();

  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [fleet, setFleet] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [simRunning, setSimRunning] = useState(null);
  const [simBusy, setSimBusy] = useState(false);

  const [targetTrain, setTargetTrain] = useState('');
  const [eventType, setEventType] = useState('weather');
  const [weatherValue, setWeatherValue] = useState('Fog');
  const [congestionValue, setCongestionValue] = useState('High');
  const [delayValue, setDelayValue] = useState(20);
  const [speedValue, setSpeedValue] = useState(45);
  const [injecting, setInjecting] = useState(false);

  const load = async (quiet = false) => {
    if (!quiet) setLoading(true);
    try {
      const [statsRes, chartsRes, fleetRes] = await Promise.all([
        analyticsService.getDashboardStats(),
        analyticsService.getCharts(),
        trackingService.getFleetLocations(),
      ]);
      if (statsRes.data?.success) setStats(statsRes.data.stats);
      if (chartsRes.data?.success) setCharts(chartsRes.data.charts);
      if (fleetRes.data?.success) {
        setFleet(fleetRes.data.data || []);
        setTargetTrain((current) => current || fleetRes.data.data?.[0]?.trainNumber || '');
      }
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    const interval = setInterval(() => load(true), 10000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    predictionService
      .getModelMetrics()
      .then((res) => {
        if (res.data?.success) setMetrics(res.data);
      })
      .catch(() => setMetrics(null));
  }, []);

  const handleSimControl = async (action) => {
    setSimBusy(true);
    try {
      const res = await trackingService.controlSimulator({ action });
      if (res.data?.success) {
        setSimRunning(res.data.isRunning);
        toast.success(res.data.message || `Simulator ${action} command sent.`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Simulator control failed.');
    } finally {
      setSimBusy(false);
    }
  };

  const handleInject = async (event) => {
    event.preventDefault();
    if (!targetTrain) {
      toast.warning('Select a target train first.');
      return;
    }

    const payload = { trainNumber: targetTrain };
    if (eventType === 'weather') payload.weather = weatherValue;
    if (eventType === 'congestion') payload.congestion = congestionValue;
    if (eventType === 'delay') {
      payload.delayAdded = Number(delayValue);
      payload.speed = Number(speedValue);
    }

    setInjecting(true);
    try {
      const res = await trackingService.injectAnomaly(payload);
      if (res.data?.success) {
        toast.success(res.data.message || 'Condition injected into the simulator.');
        load(true);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Condition injection failed.');
    } finally {
      setInjecting(false);
    }
  };

  // Live fleet positions, merged with websocket updates when they arrive.
  const mapMarkers = useMemo(
    () =>
      fleet.map((item) => ({
        ...item,
        ...(liveTelemetry[item.trainNumber] || {}),
        trainName: item.trainName,
        trainStatus: liveTelemetry[item.trainNumber]?.currentStatus || item.trainStatus,
      })),
    [fleet, liveTelemetry]
  );

  const hourlyData = charts?.hourlyDelayTrend || [];
  const causeData = charts?.delayCauses || [];
  const routeData = charts?.routePunctuality || [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Railway operations control"
        icon={LayoutDashboard}
        title="Operations dashboard"
        description="Fleet status, corridor punctuality, prediction model health and simulator controls."
        actions={
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-1.5 shadow-card">
            <span className="flex items-center gap-1.5 px-2 text-[11px] font-semibold text-slate-500">
              <span className={`h-1.5 w-1.5 rounded-full ${simRunning === false ? 'bg-amber-500' : 'animate-pulse bg-emerald-500'}`} />
              Simulator {simRunning === false ? 'paused' : simRunning ? 'running' : 'live'}
            </span>
            {simRunning === false ? (
              <button type="button" onClick={() => handleSimControl('start')} disabled={simBusy} className="btn-secondary btn-sm">
                <Play className="h-3 w-3" /> Start
              </button>
            ) : (
              <button type="button" onClick={() => handleSimControl('stop')} disabled={simBusy} className="btn-secondary btn-sm">
                <Pause className="h-3 w-3" /> Pause
              </button>
            )}
            <button
              type="button"
              onClick={() => handleSimControl('restart')}
              disabled={simBusy}
              className="icon-btn h-7 w-7"
              title="Restart simulator"
              aria-label="Restart simulator"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        }
      />

      {error && <ErrorState message={error} onRetry={() => load()} />}

      {loading ? (
        <StatsSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <StatCard
            label="Fleet size"
            value={stats?.totalTrains ?? 0}
            hint={`${stats?.activeTrains ?? 0} trains on time`}
            icon={TrainFront}
            tone="navy"
          />
          <StatCard
            label="Punctuality"
            value={`${stats?.punctualityPercentage ?? 0}%`}
            hint={`${stats?.delayedTrains ?? 0} delayed · ${stats?.cancelledTrains ?? 0} cancelled`}
            icon={Gauge}
            tone="teal"
          />
          <StatCard
            label="Average delay"
            value={`${stats?.avgDelayMinutes ?? 0} min`}
            hint="Across all trains in the fleet"
            icon={Clock}
            tone="amber"
          />
          <StatCard
            label="Passengers"
            value={stats?.totalPassengers ?? 0}
            hint={`${stats?.trackedTrains ?? 0} trains with tracking records`}
            icon={Users}
            tone="violet"
          />
        </div>
      )}

      {/* Map and simulator */}
      <div className="grid gap-5 xl:grid-cols-12">
        <section className="panel xl:col-span-8">
          <header className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="h3 flex items-center gap-2">
                <Activity className="h-4 w-4 text-teal-600" /> Fleet positions
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Every tracking record from the simulator, with live socket updates.
              </p>
            </div>
            <span className="chip">{fleet.length} trains</span>
          </header>

          <div className="mt-3">
            {loading ? (
              <Skeleton className="h-[380px] w-full rounded-xl" />
            ) : mapMarkers.length === 0 ? (
              <EmptyState
                icon={TrainFront}
                title="No tracking records"
                description="Start the simulator to create live positions for the fleet."
                className="h-[380px]"
              />
            ) : (
              <LiveMap markers={mapMarkers} fitMarkers height="380px" />
            )}
          </div>

          {mapMarkers.length > 0 && (
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {mapMarkers.slice(0, 4).map((item) => (
                <div key={item.trainNumber} className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-[11px]">
                  <span className="min-w-0">
                    <span className="mono block font-bold text-navy-900">#{item.trainNumber}</span>
                    <span className="block truncate text-slate-500">{item.trainName}</span>
                  </span>
                  <span className="text-right">
                    <span className="mono block font-semibold text-navy-900">
                      {Math.round(Number(item.speed) || 0)} km/h
                    </span>
                    <span className={`block ${Number(item.delayMinutes) > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                      {Number(item.delayMinutes) > 0 ? `+${item.delayMinutes} min` : 'On time'}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="panel xl:col-span-4">
          <header className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Sliders className="h-4 w-4 text-navy-700" />
            <div>
              <h2 className="h3">Simulator conditions</h2>
              <p className="text-[11px] text-slate-500">Inject weather, congestion or a delay spike.</p>
            </div>
          </header>

          <form onSubmit={handleInject} className="mt-3 space-y-3">
            <div>
              <label htmlFor="target-train" className="label">
                Target train
              </label>
              <select
                id="target-train"
                value={targetTrain}
                onChange={(event) => setTargetTrain(event.target.value)}
                className="select"
              >
                <option value="">Select a train</option>
                {fleet.map((item) => (
                  <option key={item.trainNumber} value={item.trainNumber}>
                    #{item.trainNumber} {item.trainName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <span className="label">Event type</span>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { key: 'weather', label: 'Weather' },
                  { key: 'congestion', label: 'Congestion' },
                  { key: 'delay', label: 'Delay spike' },
                ].map((option) => (
                  <button
                    key={option.key}
                    type="button"
                    onClick={() => setEventType(option.key)}
                    aria-pressed={eventType === option.key}
                    className={`rounded-lg border px-2 py-2 text-[11px] font-semibold transition-colors ${
                      eventType === option.key
                        ? 'border-navy-800 bg-navy-800 text-white'
                        : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {eventType === 'weather' && (
              <div>
                <label htmlFor="weather-value" className="label">
                  Weather condition
                </label>
                <select
                  id="weather-value"
                  value={weatherValue}
                  onChange={(event) => setWeatherValue(event.target.value)}
                  className="select"
                >
                  <option value="Fog">Dense fog</option>
                  <option value="Heavy Rain">Heavy rain</option>
                  <option value="Thunderstorm">Thunderstorm</option>
                  <option value="Clear">Clear</option>
                </select>
              </div>
            )}

            {eventType === 'congestion' && (
              <div>
                <label htmlFor="congestion-value" className="label">
                  Track congestion
                </label>
                <select
                  id="congestion-value"
                  value={congestionValue}
                  onChange={(event) => setCongestionValue(event.target.value)}
                  className="select"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            )}

            {eventType === 'delay' && (
              <div className="space-y-3">
                <div>
                  <label htmlFor="delay-value" className="label flex items-center justify-between">
                    <span>Delay added</span>
                    <span className="mono text-amber-600">+{delayValue} min</span>
                  </label>
                  <input
                    id="delay-value"
                    type="range"
                    min="5"
                    max="60"
                    step="5"
                    value={delayValue}
                    onChange={(event) => setDelayValue(Number(event.target.value))}
                    className="w-full accent-amber-500"
                  />
                </div>
                <div>
                  <label htmlFor="speed-value" className="label flex items-center justify-between">
                    <span>Speed throttle</span>
                    <span className="mono text-teal-700">{speedValue} km/h</span>
                  </label>
                  <input
                    id="speed-value"
                    type="range"
                    min="20"
                    max="130"
                    step="5"
                    value={speedValue}
                    onChange={(event) => setSpeedValue(Number(event.target.value))}
                    className="w-full accent-teal-600"
                  />
                </div>
              </div>
            )}

            <button type="submit" disabled={injecting || !targetTrain} className="btn-primary w-full">
              <Zap className="h-4 w-4" />
              {injecting ? 'Sending…' : 'Inject condition'}
            </button>
            <p className="text-[10px] leading-relaxed text-slate-400">
              Injected conditions change the simulated telemetry and feed the prediction service.
            </p>
          </form>
        </section>
      </div>

      {/* Charts */}
      <div className="grid gap-5 lg:grid-cols-3">
        <section className="panel lg:col-span-2">
          <header className="flex items-center justify-between gap-2">
            <div>
              <h2 className="h3 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-navy-700" /> Hourly delay trend
              </h2>
              <p className="text-[11px] text-slate-500">Average delay by hour of day</p>
            </div>
            <Link to="/admin/reports" className="text-[11px] font-semibold text-navy-700 hover:text-teal-700">
              Reports
            </Link>
          </header>

          <div className="mt-3 h-64">
            {loading ? (
              <Skeleton className="h-full w-full" />
            ) : hourlyData.length === 0 ? (
              <EmptyState title="No chart data" description="The analytics endpoint returned no hourly rows." className="h-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={hourlyData} margin={{ top: 6, right: 8, bottom: 0, left: -18 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="hour" tick={{ ...CHART_AXIS }} axisLine={false} tickLine={false} />
                  <YAxis unit="m" tick={{ ...CHART_AXIS }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Line type="monotone" dataKey="avgDelay" name="Avg delay (min)" stroke="#0D9488" strokeWidth={2.5} dot={{ r: 3, fill: '#0D9488' }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className="panel">
          <header>
            <h2 className="h3 flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-amber-600" /> Delay causes
            </h2>
            <p className="text-[11px] text-slate-500">Share of historical delay records</p>
          </header>

          <div className="mt-2 h-48">
            {loading ? (
              <Skeleton className="h-full w-full" />
            ) : causeData.length === 0 ? (
              <EmptyState title="No chart data" className="h-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={causeData} dataKey="value" nameKey="name" innerRadius={42} outerRadius={72} paddingAngle={3}>
                    {causeData.map((entry, index) => (
                      <Cell key={entry.name || index} fill={entry.fill || PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          <ul className="mt-2 space-y-1.5">
            {causeData.map((item, index) => (
              <li key={item.name || index} className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5 text-slate-600">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: item.fill || PIE_COLORS[index % PIE_COLORS.length] }}
                  />
                  {item.name}
                </span>
                <span className="mono font-semibold text-navy-900">{item.value}%</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="panel">
          <header>
            <h2 className="h3 flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-navy-700" /> Punctuality by corridor
            </h2>
            <p className="text-[11px] text-slate-500">On-time score from analytics records</p>
          </header>

          <div className="mt-3 h-56">
            {loading ? (
              <Skeleton className="h-full w-full" />
            ) : routeData.length === 0 ? (
              <EmptyState title="No corridor data" className="h-full" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={routeData} margin={{ top: 4, right: 8, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="route" tick={{ stroke: '#94A3B8', fontSize: 9 }} interval={0} axisLine={false} tickLine={false} height={48} angle={-12} textAnchor="end" />
                  <YAxis unit="%" domain={[0, 100]} tick={{ ...CHART_AXIS }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar dataKey="onTimeScore" name="On-time score" fill="#0B2545" radius={[4, 4, 0, 0]} maxBarSize={34} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </section>

        <section className="panel">
          <header className="flex items-center justify-between">
            <div>
              <h2 className="h3 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600" /> Prediction service
              </h2>
              <p className="text-[11px] text-slate-500">Model metrics from the FastAPI service</p>
            </div>
            <Link to="/admin/monitoring" className="text-[11px] font-semibold text-navy-700 hover:text-teal-700">
              Monitor
            </Link>
          </header>

          {metrics?.metrics ? (
            <div className="mt-3 space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'MAE (min)', value: metrics.metrics.mae_minutes },
                  { label: 'RMSE (min)', value: metrics.metrics.rmse_minutes },
                  { label: 'R²', value: metrics.metrics.r2_score },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl bg-slate-50 px-3 py-2.5">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{item.label}</p>
                    <p className="mono mt-0.5 text-sm font-bold text-navy-900">
                      {item.value != null ? Number(item.value).toFixed(2) : '—'}
                    </p>
                  </div>
                ))}
              </div>

              <p className="text-[11px] leading-relaxed text-slate-500">
                {metrics.metrics.model_name || 'Gradient boosting model'}
                {metrics.metrics.sample_count ? ` · trained on ${metrics.metrics.sample_count} trips` : ''}
                {metrics.mlServiceHealth?.online ? ' · FastAPI online' : ' · FastAPI offline, cached metrics'}
              </p>

              {Array.isArray(metrics.metrics.top_feature_importances) && (
                <ul className="space-y-1.5">
                  {metrics.metrics.top_feature_importances.slice(0, 4).map((feature) => (
                    <li key={feature.feature} className="text-[11px]">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-600">{String(feature.feature).replace(/_/g, ' ')}</span>
                        <span className="mono font-semibold text-navy-900">
                          {Math.round(Number(feature.importance) * 100)}%
                        </span>
                      </div>
                      <div className="mt-1 h-1 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-teal-500"
                          style={{ width: `${Math.min(100, Number(feature.importance) * 100)}%` }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ) : (
            <EmptyState
              icon={Gauge}
              title="Model metrics unavailable"
              description="The prediction service did not return metrics. Start the FastAPI service on port 8000 to see them."
              className="mt-3"
            />
          )}
        </section>
      </div>
    </div>
  );
};

export default AdminDashboard;
