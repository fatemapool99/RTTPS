import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ChevronDown,
  Clock,
  Cpu,
  Info,
  MapPin,
  Radio,
  RefreshCw,
  SearchX,
  Sparkles,
  TrainFront,
} from 'lucide-react';
import { predictionService, trackingService, trainService } from '../services/api';
import { useSocket } from '../context/SocketContext';
import LiveMap from '../components/LiveMap';
import Speedometer from '../components/Speedometer';
import StationTimeline from '../components/StationTimeline';
import DelayBadge from '../components/DelayBadge';
import PageHeader from '../components/ui/PageHeader';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../components/ui/EmptyState';
import { addMinutesToClock, formatClock, formatRelative } from '../utils/format';

const LiveTrackingPage = () => {
  const { trainNumber = '' } = useParams();
  const navigate = useNavigate();
  const { subscribeTrain, unsubscribeTrain, liveTelemetry, connected } = useSocket();

  const [data, setData] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [fleet, setFleet] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [recalculating, setRecalculating] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const pickerRef = useRef(null);

  useEffect(() => {
    let active = true;
    trainService
      .searchTrains({})
      .then((res) => {
        if (active && res.data?.success) setFleet(res.data.data || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const onOutside = (event) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target)) setPickerOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const load = async (showSpinner = true) => {
    if (showSpinner) setLoading(true);
    setError(null);
    try {
      const [trackingRes, predictionRes] = await Promise.all([
        trackingService.getTrainTracking(trainNumber),
        predictionService.getTrainPrediction(trainNumber),
      ]);

      if (trackingRes.data?.success) setData(trackingRes.data.data);
      setPrediction(predictionRes.data?.success ? predictionRes.data.data : null);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      setData(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    load();
    subscribeTrain(trainNumber);
    return () => unsubscribeTrain(trainNumber);
  }, [trainNumber]);

  const live = liveTelemetry[trainNumber];
  const tracking = data?.tracking || {};
  const train = data?.train;
  const schedules = data?.schedules || [];

  const latitude = live?.latitude ?? tracking.latitude;
  const longitude = live?.longitude ?? tracking.longitude;
  const speed = live?.speed ?? tracking.speed ?? 0;
  const status = live?.currentStatus ?? tracking.currentStatus ?? train?.trainStatus ?? 'In transit';
  const distanceRemaining = live?.distanceRemainingKm ?? tracking.distanceRemainingKm;
  const weather = live?.weatherCondition ?? tracking.weatherCondition ?? 'Clear';
  const congestion = live?.trackCongestion ?? tracking.trackCongestion ?? 'Low';
  const nextStationCode = live?.nextStationCode ?? tracking.nextStationCode ?? '';
  const nextStationName = live?.nextStationName ?? tracking.nextStationName ?? '';
  const lastStationCode = live?.lastStationCode ?? tracking.lastStationCode ?? '';

  const delay = Math.round(
    Number(live?.delayMinutes ?? train?.delayMinutes ?? prediction?.estimatedDelayMinutes ?? 0)
  );

  const nextStop = useMemo(() => {
    if (!schedules.length) return null;
    return schedules.find((stop) => stop.stationCode === nextStationCode) || schedules[0];
  }, [schedules, nextStationCode]);

  const lastStop = useMemo(() => {
    if (!schedules.length) return null;
    return schedules.find((stop) => stop.stationCode === lastStationCode) || null;
  }, [schedules, lastStationCode]);

  const totalKm = Number(train?.totalDistanceKm || 0);
  const coveredKm = Number.isFinite(Number(distanceRemaining)) && totalKm
    ? Math.max(0, totalKm - Number(distanceRemaining))
    : null;

  const estimatedArrival =
    prediction?.predictedArrival
      ? formatClock(prediction.predictedArrival)
      : addMinutesToClock(nextStop?.scheduledArrival, delay);

  const handleRecalculate = async () => {
    setRecalculating(true);
    try {
      const res = await predictionService.calculatePrediction({
        trainNumber,
        currentSpeed: speed,
        distanceRemaining: distanceRemaining ?? 200,
        previousDelay: delay,
        weather,
        congestion,
      });
      if (res.data?.success) setPrediction(res.data.data);
    } catch {
      /* keep the previous prediction */
    } finally {
      setRecalculating(false);
    }
  };

  if (loading) {
    return (
      <div className="page-wrap space-y-5">
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-8 w-72" />
          <Skeleton className="h-4 w-96" />
        </div>
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-8">
            <Skeleton className="h-[420px] rounded-2xl" />
            <Skeleton className="h-48 rounded-2xl" />
          </div>
          <div className="space-y-5 lg:col-span-4">
            <Skeleton className="h-72 rounded-2xl" />
            <Skeleton className="h-64 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !train) {
    return (
      <div className="page-wrap">
        <PageHeader
          eyebrow="Live tracking"
          icon={Radio}
          title="Train tracking"
          description="Follow the simulated position of a train and read its estimated arrival."
          actions={
            <Link to="/search" className="btn-secondary btn-sm">
              <ArrowLeft className="h-3.5 w-3.5" /> Back to search
            </Link>
          }
        />
        {error ? (
          <ErrorState
            className="mt-6"
            title={`Could not load train ${trainNumber}`}
            message={error}
            onRetry={() => load()}
          />
        ) : (
          <EmptyState
            className="mt-6"
            icon={SearchX}
            title="Train not found"
            description="This train number is not in the fleet. Search for a train and open it from the results."
            action={
              <Link to="/search" className="btn-primary btn-sm">
                <TrainFront className="h-3.5 w-3.5" /> Search trains
              </Link>
            }
          />
        )}
      </div>
    );
  }

  return (
    <div className="page-wrap space-y-5">
      <PageHeader
        eyebrow="Live tracking · simulator feed"
        icon={Radio}
        title={train.trainName}
        description={`Train #${train.trainNumber} · ${train.sourceName || train.sourceStation} to ${train.destName || train.destStation}. Positions come from the built-in simulator, not from real GPS hardware.`}
        actions={
          <>
            <div className="relative" ref={pickerRef}>
              <button
                type="button"
                onClick={() => setPickerOpen((open) => !open)}
                aria-expanded={pickerOpen}
                className="btn-secondary btn-sm"
              >
                <TrainFront className="h-3.5 w-3.5" /> Switch train
                <ChevronDown className={`h-3 w-3 transition-transform ${pickerOpen ? 'rotate-180' : ''}`} />
              </button>

              {pickerOpen && (
                <div className="absolute right-0 z-30 mt-2 w-72 animate-fade-up rounded-xl border border-slate-200 bg-white p-1.5 shadow-lift">
                  <p className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Fleet
                  </p>
                  {fleet.length === 0 ? (
                    <p className="px-2 py-2 text-xs text-slate-500">No other trains loaded.</p>
                  ) : (
                    fleet.map((item) => (
                      <button
                        key={item.trainNumber}
                        type="button"
                        onClick={() => {
                          setPickerOpen(false);
                          navigate(`/tracking/${item.trainNumber}`);
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-lg px-2 py-2 text-left transition-colors ${
                          item.trainNumber === trainNumber ? 'bg-navy-50' : 'hover:bg-slate-50'
                        }`}
                      >
                        <span className="min-w-0">
                          <span className="mono block text-xs font-bold text-navy-900">
                            #{item.trainNumber}
                          </span>
                          <span className="block truncate text-[11px] text-slate-500">{item.trainName}</span>
                        </span>
                        <span className="mono shrink-0 text-[10px] text-slate-400">
                          {item.sourceStation}–{item.destStation}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setRefreshing(true);
                load(false);
              }}
              className="btn-secondary btn-sm"
              disabled={refreshing}
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} /> Refresh
            </button>

            <DelayBadge delayMinutes={delay} status={train.trainStatus} />
          </>
        }
      />

      {/* Status strip */}
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card flex items-center gap-3 p-3.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
            <Radio className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Live feed</p>
            <p className="flex items-center gap-1.5 truncate text-xs font-bold text-navy-900">
              <span className={`h-1.5 w-1.5 rounded-full ${connected ? 'animate-pulse bg-emerald-500' : 'bg-amber-500'}`} />
              {connected ? 'Socket connected' : 'Reconnecting'}
            </p>
          </div>
        </div>

        <div className="card flex items-center gap-3 p-3.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
            <MapPin className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Next station</p>
            <p className="truncate text-xs font-bold text-navy-900">
              {nextStationName || nextStop?.stationName || '—'}
            </p>
          </div>
        </div>

        <div className="card flex items-center gap-3 p-3.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <Clock className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Running status</p>
            <p className="truncate text-xs font-bold text-navy-900">{status}</p>
          </div>
        </div>

        <div className="card flex items-center gap-3 p-3.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
            <RefreshCw className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Last updated</p>
            <p className="truncate text-xs font-bold text-navy-900">
              {lastUpdated ? formatRelative(lastUpdated) : '—'}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Map + speed */}
        <div className="space-y-5 lg:col-span-8">
          <section className="panel">
            <header className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="h3 flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-navy-700" /> Live route map
                </h2>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {schedules.length} stations · live marker updates through Socket.IO
                </p>
              </div>
              <span className="mono text-[10px] text-slate-400">
                {latitude != null && longitude != null
                  ? `${Number(latitude).toFixed(3)}°, ${Number(longitude).toFixed(3)}°`
                  : 'No position yet'}
              </span>
            </header>

            <div className="mt-3">
              <LiveMap
                latitude={latitude}
                longitude={longitude}
                speed={speed}
                status={status}
                delayMinutes={delay}
                trainNumber={train.trainNumber}
                trainName={train.trainName}
                schedules={schedules}
                height="430px"
              />
            </div>

            {coveredKm != null && (
              <div className="mt-3 flex items-center gap-3">
                <span className="mono text-[10px] font-semibold text-slate-500">{coveredKm} km covered</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-navy-700 to-teal-500 transition-all duration-700"
                    style={{ width: `${Math.min(100, Math.round((coveredKm / totalKm) * 100))}%` }}
                  />
                </div>
                <span className="mono text-[10px] font-semibold text-slate-500">{totalKm} km total</span>
              </div>
            )}
          </section>

          <Speedometer
            speed={speed}
            distanceRemainingKm={distanceRemaining}
            weather={weather}
            congestion={congestion}
          />

          <div className="flex items-start gap-3 rounded-xl border border-navy-200 bg-navy-50/60 p-4">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-navy-600" />
            <p className="text-[11px] leading-relaxed text-navy-800">
              <span className="font-bold">Simulator notice.</span> The train position, speed and route
              progress on this page are generated by the RTTPS train simulator along real Indian
              Railways station coordinates. They are not live GPS readings and are not official train
              running information.
            </p>
          </div>
        </div>

        {/* Arrival + timeline */}
        <div className="space-y-5 lg:col-span-4">
          <section className="panel">
            <header className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h2 className="h3 flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-navy-700" /> Estimated arrival
                </h2>
                <p className="mt-0.5 text-[11px] text-slate-500">ML prediction service</p>
              </div>
              <button
                type="button"
                onClick={handleRecalculate}
                disabled={recalculating}
                className="btn-secondary btn-sm"
                title="Ask the prediction service for a fresh estimate"
              >
                <RefreshCw className={`h-3 w-3 ${recalculating ? 'animate-spin' : ''}`} /> Recalculate
              </button>
            </header>

            <div className="mt-3">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                Next station
              </p>
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-sm font-bold text-navy-900">
                  {prediction?.stationName || nextStationName || nextStop?.stationName || '—'}
                  {(prediction?.stationCode || nextStationCode) && (
                    <span className="mono ml-1 text-[11px] font-semibold text-slate-400">
                      {prediction?.stationCode || nextStationCode}
                    </span>
                  )}
                </p>
                <DelayBadge delayMinutes={delay} size="sm" />
              </div>

              <div className="mt-3 space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500">Scheduled arrival</span>
                  <span className="mono font-semibold text-navy-900">
                    {prediction?.scheduledArrival || nextStop?.scheduledArrival || '—'}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-slate-200 pt-1.5">
                  <span className="flex items-center gap-1.5 font-semibold text-teal-700">
                    <Sparkles className="h-3.5 w-3.5" /> Estimated arrival
                  </span>
                  <span className="mono text-base font-extrabold text-navy-900">{estimatedArrival || '—'}</span>
                </div>
                <div className="flex items-center justify-between border-t border-slate-200 pt-1.5">
                  <span className="text-slate-500">Estimated delay</span>
                  <span className={`mono font-bold ${delay > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                    {delay > 0 ? `+${delay} min` : 'On time'}
                  </span>
                </div>
              </div>

              {prediction?.isOverridden && (
                <div className="mt-2 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-[11px] text-amber-800">
                  <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>
                    <b>Official timing update.</b> {prediction.overrideReason}
                  </span>
                </div>
              )}

              <div className="mt-3">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-500">Model confidence</span>
                  <span className="mono font-bold text-navy-900">
                    {prediction?.confidenceScore != null
                      ? `${Math.round(Number(prediction.confidenceScore) * 100)}%`
                      : '—'}
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-teal-500"
                    style={{ width: `${Math.min(100, Math.round((Number(prediction?.confidenceScore) || 0) * 100))}%` }}
                  />
                </div>
              </div>

              {Array.isArray(prediction?.delayFactors) && prediction.delayFactors.length > 0 && (
                <div className="mt-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Factors considered
                  </p>
                  <ul className="mt-1.5 space-y-1">
                    {prediction.delayFactors.map((factor, index) => (
                      <li key={index} className="flex items-start gap-1.5 rounded-lg bg-slate-50 px-2 py-1.5 text-[11px] text-slate-600">
                        <span className="mt-1 h-1 w-1 shrink-0 rounded-full bg-teal-500" />
                        {factor}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <p className="mt-3 text-[10px] leading-relaxed text-slate-400">
                The estimate is calculated from speed, remaining distance, weather and congestion by the
                FastAPI prediction service. It is not an official railway announcement.
              </p>
            </div>
          </section>

          {lastStop && (
            <div className="card flex items-center justify-between px-4 py-3 text-xs">
              <span className="flex items-center gap-1.5 text-slate-500">
                <MapPin className="h-3.5 w-3.5" /> Last reported stop
              </span>
              <span className="font-bold text-navy-900">
                {lastStop.stationName} <span className="mono text-slate-400">{lastStop.stationCode}</span>
              </span>
            </div>
          )}

          <StationTimeline schedules={schedules} nextStationCode={nextStationCode} delayMinutes={delay} />
        </div>
      </div>
    </div>
  );
};

export default LiveTrackingPage;
