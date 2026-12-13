import React, { useEffect, useMemo, useRef } from 'react';
import L from 'leaflet';

/**
 * Station coordinates used to draw the route corridor.
 * These are the same junctions loaded by the backend seed data.
 */
const STATION_COORDS = {
  NDLS: { lat: 28.6139, lng: 77.209, name: 'New Delhi' },
  GZB: { lat: 28.6679, lng: 77.4377, name: 'Ghaziabad Junction' },
  KOTA: { lat: 25.2238, lng: 75.8648, name: 'Kota Junction' },
  RTM: { lat: 23.3341, lng: 75.0376, name: 'Ratlam Junction' },
  BRC: { lat: 22.3106, lng: 73.1812, name: 'Vadodara Junction' },
  ST: { lat: 21.2049, lng: 72.8406, name: 'Surat' },
  BVI: { lat: 19.2294, lng: 72.8576, name: 'Borivali' },
  MMCT: { lat: 18.9696, lng: 72.8194, name: 'Mumbai Central' },
  CNB: { lat: 26.4537, lng: 80.3507, name: 'Kanpur Central' },
  LKO: { lat: 26.8315, lng: 80.9231, name: 'Lucknow Charbagh' },
  PRYJ: { lat: 25.4526, lng: 81.8349, name: 'Prayagraj Junction' },
  BSB: { lat: 25.3283, lng: 82.9868, name: 'Varanasi Junction' },
  HWH: { lat: 22.585, lng: 88.3426, name: 'Howrah Junction' },
  BBS: { lat: 20.2668, lng: 85.8436, name: 'Bhubaneswar' },
};

const createTrainIcon = (label = '', delayed = false) =>
  L.divIcon({
    className: 'rttps-train-marker',
    html: `
      <div style="position:relative;width:44px;height:44px;display:flex;align-items:center;justify-content:center;">
        <div class="train-marker-pulse" style="position:absolute;width:36px;height:36px;border-radius:9999px;background:${delayed ? 'rgba(217,119,6,0.25)' : 'rgba(13,148,136,0.25)'};"></div>
        <div style="width:28px;height:28px;border-radius:9999px;background:${delayed ? '#D97706' : '#0D9488'};border:2.5px solid #ffffff;box-shadow:0 4px 12px rgba(11,37,69,0.35);display:flex;align-items:center;justify-content:center;color:#fff;z-index:2;font-family:'JetBrains Mono',monospace;font-size:9px;font-weight:700;">
          ${label ? label.slice(-2) : ''}
        </div>
      </div>`,
    iconSize: [44, 44],
    iconAnchor: [22, 22],
    popupAnchor: [0, -18],
  });

const createStationIcon = (code, isTerminus = false, isNext = false) => {
  const bg = isTerminus ? '#0B2545' : isNext ? '#0D9488' : '#ffffff';
  const color = isTerminus || isNext ? '#ffffff' : '#0B2545';
  return L.divIcon({
    className: 'rttps-station-marker',
    html: `<div style="background:${bg};color:${color};font-family:'JetBrains Mono',monospace;font-weight:700;font-size:10px;letter-spacing:0.04em;padding:3px 7px;border-radius:6px;border:1px solid ${isTerminus || isNext ? bg : '#CBD5E1'};box-shadow:0 2px 6px rgba(11,37,69,0.18);white-space:nowrap;text-align:center;">${code}</div>`,
    iconSize: [42, 20],
    iconAnchor: [21, 10],
    popupAnchor: [0, -10],
  });
};

const LiveMap = ({
  latitude,
  longitude,
  speed = 0,
  status = 'In transit',
  trainNumber = '',
  trainName = '',
  schedules = [],
  delayMinutes = 0,
  height = '460px',
  markers = [],
  fitMarkers = false,
  className = '',
  overlay = true,
}) => {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const trainLayerRef = useRef([]);
  const routeLayerRef = useRef([]);
  const didFitRef = useRef(false);

  const safeSchedules = Array.isArray(schedules) ? schedules : [];
  const safeMarkers = Array.isArray(markers) ? markers : [];

  const routePoints = useMemo(
    () =>
      safeSchedules
        .map((stop) => {
          const point = STATION_COORDS[stop.stationCode];
          return point ? { ...stop, lat: point.lat, lng: point.lng } : null;
        })
        .filter(Boolean),
    [safeSchedules]
  );

  // Create the Leaflet map once.
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return undefined;

    const map = L.map(containerRef.current, {
      center: [Number(latitude) || 22.5, Number(longitude) || 78.5],
      zoom: 5,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors',
      maxZoom: 18,
    }).addTo(map);

    mapRef.current = map;

    // The container can be resized by the responsive layout.
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(containerRef.current);

    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Draw station pins and the route polyline.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    routeLayerRef.current.forEach((layer) => layer.remove());
    routeLayerRef.current = [];

    if (routePoints.length > 0) {
      const line = L.polyline(
        routePoints.map((point) => [point.lat, point.lng]),
        { color: '#94A3B8', weight: 3, dashArray: '1, 0', lineCap: 'round' }
      ).addTo(map);
      routeLayerRef.current.push(line);

      routePoints.forEach((stop, index) => {
        const isTerminus = index === 0 || index === routePoints.length - 1;
        const marker = L.marker([stop.lat, stop.lng], {
          icon: createStationIcon(stop.stationCode, isTerminus),
        }).addTo(map);

        marker.bindPopup(`
          <div style="font-family:Inter,sans-serif;min-width:150px;">
            <strong style="color:#0B2545;font-size:13px;">${stop.stationName || stop.stationCode}</strong><br/>
            <span style="font-size:11px;color:#64748B;">${stop.stationCode} · Platform ${stop.platformNumber || 1}</span><br/>
            <span style="font-size:11px;color:#334155;">Scheduled ${stop.scheduledArrival} – ${stop.scheduledDeparture}</span>
          </div>
        `);

        routeLayerRef.current.push(marker);
      });

      if (!didFitRef.current) {
        map.fitBounds(line.getBounds(), { padding: [32, 32], maxZoom: 8 });
        didFitRef.current = true;
      }
    }
  }, [routePoints]);

  // Draw one or many live train markers.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    trainLayerRef.current.forEach((marker) => marker.remove());
    trainLayerRef.current = [];

    const points = [];

    if (safeMarkers.length > 0) {
      safeMarkers.forEach((item) => {
        const lat = Number(item.latitude);
        const lng = Number(item.longitude);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

        points.push([lat, lng]);
        const delayed = Number(item.delayMinutes) > 15;
        const marker = L.marker([lat, lng], {
          icon: createTrainIcon(item.trainNumber, delayed),
          zIndexOffset: 1000,
        }).addTo(map);

        marker.bindPopup(`
          <div style="font-family:Inter,sans-serif;min-width:160px;">
            <strong style="color:#0B2545;font-size:13px;">#${item.trainNumber} ${item.trainName || ''}</strong><br/>
            <span style="font-size:11px;color:#475569;">${item.sourceStation || ''} → ${item.destStation || ''}</span><br/>
            <span style="font-size:11px;color:#334155;">Speed ${Math.round(Number(item.speed) || 0)} km/h</span><br/>
            <span style="font-size:11px;color:${delayed ? '#B45309' : '#047857'};font-weight:600;">${item.currentStatus || item.trainStatus || 'In transit'}</span>
          </div>
        `);

        trainLayerRef.current.push(marker);
      });

      if (fitMarkers && !didFitRef.current && points.length > 0) {
        map.fitBounds(L.latLngBounds(points), { padding: [48, 48], maxZoom: 6 });
        didFitRef.current = true;
      }
    } else {
      const lat = Number(latitude);
      const lng = Number(longitude);
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        const delayed = Number(delayMinutes) > 15;
        const marker = L.marker([lat, lng], {
          icon: createTrainIcon(trainNumber, delayed),
          zIndexOffset: 1000,
        }).addTo(map);

        marker.bindPopup(`
          <div style="font-family:Inter,sans-serif;min-width:160px;">
            <strong style="color:#0B2545;font-size:13px;">#${trainNumber} ${trainName}</strong><br/>
            <span style="font-size:11px;color:#334155;">Speed ${Math.round(Number(speed) || 0)} km/h</span><br/>
            <span style="font-size:11px;color:#047857;font-weight:600;">${status}</span><br/>
            <span style="font-size:10px;color:#94A3B8;">Position from the train simulator</span>
          </div>
        `);

        trainLayerRef.current.push(marker);
      }
    }
  }, [latitude, longitude, speed, status, trainNumber, trainName, delayMinutes, safeMarkers, fitMarkers]);

  const hasPosition = safeMarkers.length > 0 || (Number.isFinite(Number(latitude)) && Number.isFinite(Number(longitude)));

  return (
    <div className={`relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100 ${className}`} style={{ height }}>
      <div ref={containerRef} className="h-full w-full" />

      {overlay && (
        <div className="pointer-events-none absolute left-3 top-3 z-[400] flex flex-col items-start gap-1.5">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white/95 px-2.5 py-1 text-[10px] font-semibold text-slate-600 shadow-sm backdrop-blur">
            <span className={`h-1.5 w-1.5 rounded-full ${hasPosition ? 'animate-pulse bg-emerald-500' : 'bg-slate-400'}`} />
            {hasPosition ? 'Simulated live position' : 'Waiting for telemetry'}
          </span>
          <span className="rounded-lg border border-navy-800/10 bg-navy-900/90 px-2.5 py-1 text-[10px] font-medium text-white shadow-sm backdrop-blur">
            Train simulator · not real GPS
          </span>
        </div>
      )}

      {routePoints.length > 0 && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-[400] flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white/95 px-2.5 py-1.5 text-[10px] font-medium text-slate-600 shadow-sm backdrop-blur">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-navy-800" /> Terminus
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-teal-500" /> Live train
          </span>
          <span className="flex items-center gap-1">
            <span className="h-0.5 w-4 rounded bg-slate-400" /> Route
          </span>
        </div>
      )}
    </div>
  );
};

export default LiveMap;
