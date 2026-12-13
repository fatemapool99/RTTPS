import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Network, Search, TrainFront } from 'lucide-react';
import { trainService } from '../services/api';
import PageHeader from '../components/ui/PageHeader';
import { Skeleton, TableSkeleton } from '../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../components/ui/EmptyState';

const buildNetwork = (trains) => {
  const stations = new Map();
  const corridors = [];

  trains.forEach((train) => {
    const stops = Array.isArray(train.schedules) ? train.schedules : [];
    corridors.push({ train, stops });

    stops.forEach((stop) => {
      const code = stop.stationCode;
      if (!code) return;

      if (!stations.has(code)) {
        stations.set(code, {
          code,
          name: stop.stationName || code,
          platforms: new Set(),
          trains: new Set(),
          halts: [],
        });
      }

      const entry = stations.get(code);
      entry.platforms.add(Number(stop.platformNumber) || 1);
      entry.trains.add(train.trainNumber);
      entry.halts.push(Number(stop.haltMinutes) || 0);
    });
  });

  return {
    corridors,
    stations: [...stations.values()]
      .map((entry) => ({
        code: entry.code,
        name: entry.name,
        platformCount: entry.platforms.size,
        trainCount: entry.trains.size,
        trainNumbers: [...entry.trains],
        avgHalt:
          entry.halts.length > 0
            ? Math.round(entry.halts.reduce((sum, value) => sum + value, 0) / entry.halts.length)
            : 0,
      }))
      .sort((a, b) => b.trainCount - a.trainCount || a.name.localeCompare(b.name)),
  };
};

const AdminNetworkPage = () => {
  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('stations');
  const [search, setSearch] = useState('');

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await trainService.searchTrains({});
      if (res.data?.success) setTrains(res.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const network = useMemo(() => buildNetwork(trains), [trains]);

  const filteredStations = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return network.stations;
    return network.stations.filter(
      (station) =>
        station.code.toLowerCase().includes(term) || station.name.toLowerCase().includes(term)
    );
  }, [network.stations, search]);

  const filteredCorridors = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return network.corridors;
    return network.corridors.filter(
      (item) =>
        item.train.trainNumber?.includes(term) ||
        item.train.trainName?.toLowerCase().includes(term) ||
        item.stops.some(
          (stop) =>
            stop.stationCode?.toLowerCase().includes(term) ||
            stop.stationName?.toLowerCase().includes(term)
        )
    );
  }, [network.corridors, search]);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Network directory"
        icon={Network}
        title="Stations and routes"
        description="Every station and corridor that the timetable records contain. Open a corridor to edit its platforms in the schedule workspace."
        actions={<span className="chip">{network.stations.length} stations</span>}
      />

      <div className="card flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
          {[
            { key: 'stations', label: 'Stations' },
            { key: 'corridors', label: 'Corridors' },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              aria-pressed={tab === item.key}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                tab === item.key ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-500 hover:text-navy-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={tab === 'stations' ? 'Search a station' : 'Search a corridor or station'}
            aria-label="Search the network"
            className="input input-icon"
          />
        </div>
      </div>

      {error && <ErrorState message={error} onRetry={load} />}

      {loading ? (
        <div className="card p-4">
          <TableSkeleton rows={7} cols={5} />
        </div>
      ) : tab === 'stations' ? (
        filteredStations.length === 0 ? (
          <EmptyState
            icon={MapPin}
            title="No stations found"
            description={search ? 'Try another station code or name.' : 'Add a train with a timetable to build the station list.'}
          />
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Station</th>
                  <th>Code</th>
                  <th>Platforms used</th>
                  <th>Trains served</th>
                  <th>Average halt</th>
                  <th className="text-right">Open</th>
                </tr>
              </thead>
              <tbody>
                {filteredStations.map((station) => (
                  <tr key={station.code}>
                    <td className="text-xs font-semibold text-navy-900">{station.name}</td>
                    <td>
                      <span className="mono rounded-md bg-navy-50 px-1.5 py-0.5 text-[11px] font-bold text-navy-800">
                        {station.code}
                      </span>
                    </td>
                    <td className="mono text-xs">{station.platformCount}</td>
                    <td>
                      <span className="mono text-xs font-semibold text-navy-900">{station.trainCount}</span>
                      <p className="text-[10px] text-slate-500">#{station.trainNumbers.slice(0, 3).join(', #')}</p>
                    </td>
                    <td className="mono text-xs">{station.avgHalt} min</td>
                    <td className="text-right">
                      <Link
                        to={`/admin/schedules`}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-navy-700 hover:text-teal-700"
                      >
                        Timetable <ArrowRight className="h-3 w-3" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      ) : filteredCorridors.length === 0 ? (
        <EmptyState icon={TrainFront} title="No corridors found" description="Register a train to create a corridor." />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filteredCorridors.map(({ train, stops }) => (
            <article key={train.trainNumber} className="card p-5">
              <header className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="mono rounded-md bg-navy-900 px-2 py-0.5 text-[11px] font-bold text-white">
                      #{train.trainNumber}
                    </span>
                    <span className="text-[10px] uppercase tracking-wide text-slate-400">{train.trainType}</span>
                  </div>
                  <h2 className="mt-1 truncate text-sm font-bold text-navy-900">{train.trainName}</h2>
                  <p className="text-[11px] text-slate-500">
                    {train.sourceName || train.sourceStation} → {train.destName || train.destStation} ·{' '}
                    {train.totalDistanceKm} km
                  </p>
                </div>
                <Link to="/admin/schedules" className="btn-secondary btn-sm shrink-0">
                  Manage
                </Link>
              </header>

              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                {stops.length === 0 ? (
                  <span className="text-[11px] text-slate-400">No timetable stops recorded.</span>
                ) : (
                  stops.map((stop, index) => (
                    <span key={`${stop._id || stop.stationCode}-${index}`} className="flex items-center gap-1">
                      <span className="mono rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-navy-800">
                        {stop.stationCode}
                      </span>
                      {index < stops.length - 1 && <span className="text-[9px] text-slate-300">→</span>}
                    </span>
                  ))
                )}
              </div>

              <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-[11px]">
                <div>
                  <dt className="text-slate-400">Stops</dt>
                  <dd className="mono font-bold text-navy-900">{stops.length}</dd>
                </div>
                <div>
                  <dt className="text-slate-400">Platforms</dt>
                  <dd className="mono font-bold text-navy-900">
                    {new Set(stops.map((stop) => stop.platformNumber)).size}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400">Duration</dt>
                  <dd className="mono font-bold text-navy-900">
                    {stops[0]?.scheduledDeparture || '—'} → {stops[stops.length - 1]?.scheduledArrival || '—'}
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      )}

      <p className="text-[10px] leading-relaxed text-slate-400">
        This directory is built from the train and schedule records in the backend. Stations have no
        separate editor in this build; they are created through the timetable of a train.
      </p>
    </div>
  );
};

export default AdminNetworkPage;
