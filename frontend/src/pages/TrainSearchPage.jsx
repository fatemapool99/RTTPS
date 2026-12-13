import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeftRight,
  CalendarDays,
  Filter,
  MapPin,
  RotateCcw,
  Search,
  SearchX,
  SlidersHorizontal,
  TrainFront,
  X,
} from 'lucide-react';
import { trainService } from '../services/api';
import TrainCard from '../components/TrainCard';
import PageHeader from '../components/ui/PageHeader';
import { TrainRowSkeleton } from '../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../components/ui/EmptyState';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const STATUS_OPTIONS = ['Running', 'On Time', 'Delayed', 'Cancelled'];

const TrainSearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('query') || '');
  const [source, setSource] = useState(searchParams.get('source') || '');
  const [destination, setDestination] = useState(searchParams.get('destination') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [day, setDay] = useState(searchParams.get('day') || '');
  const [sortBy, setSortBy] = useState('default');
  const [showFilters, setShowFilters] = useState(true);

  const [trains, setTrains] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);

  const suggestionsRef = useRef(null);

  useEffect(() => {
    const onOutside = (event) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target)) {
        setSuggestionsOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  useEffect(() => {
    let active = true;
    trainService
      .getAllTrains()
      .then((res) => {
        if (active && res.data?.success) setCatalog(res.data.data || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const buildParams = () => {
    const params = {};
    if (query.trim()) params.query = query.trim();
    if (source.trim()) params.source = source.trim();
    if (destination.trim()) params.destination = destination.trim();
    if (status) params.status = status;
    if (day) params.day = day;
    return params;
  };

  const runSearch = async (params, isActiveRef) => {
    setLoading(true);
    setError(null);
    try {
      const res = await trainService.searchTrains(params);
      if (res.data?.success) {
        if (!isActiveRef || isActiveRef()) setTrains(res.data.data || []);
      } else if (!isActiveRef || isActiveRef()) {
        setTrains([]);
      }
    } catch (err) {
      if (!isActiveRef || isActiveRef()) {
        setError(err.response?.data?.message || err.message);
        setTrains([]);
      }
    } finally {
      if (!isActiveRef || isActiveRef()) setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const params = Object.fromEntries(searchParams.entries());
    runSearch(params, () => active);
    return () => {
      active = false;
    };
  }, [searchParams]);

  const toParams = (state) => {
    const params = {};
    if (state.query?.trim()) params.query = state.query.trim();
    if (state.source?.trim()) params.source = state.source.trim();
    if (state.destination?.trim()) params.destination = state.destination.trim();
    if (state.status) params.status = state.status;
    if (state.day) params.day = state.day;
    return params;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSuggestionsOpen(false);
    setSearchParams(toParams({ query, source, destination, status, day }));
  };

  const clearFilter = (key) => {
    const next = { query, source, destination, status, day, [key]: '' };
    setQuery(next.query);
    setSource(next.source);
    setDestination(next.destination);
    setStatus(next.status);
    setDay(next.day);
    setSearchParams(toParams(next));
  };

  const handleReset = () => {
    setQuery('');
    setSource('');
    setDestination('');
    setStatus('');
    setDay('');
    setSortBy('default');
    setSearchParams({});
  };

  const swapStations = () => {
    setSource(destination);
    setDestination(source);
  };

  // Suggestions from the train catalogue (real backend data).
  const suggestions = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return [];

    const stations = new Map();
    catalog.forEach((train) => {
      if (train.sourceStation) stations.set(train.sourceStation, train.sourceName || train.sourceStation);
      if (train.destStation) stations.set(train.destStation, train.destName || train.destStation);
    });

    const stationHits = [...stations.entries()]
      .filter(([code, name]) => code.toLowerCase().includes(term) || name.toLowerCase().includes(term))
      .slice(0, 3)
      .map(([code, name]) => ({ type: 'station', code, label: name, value: code }));

    const trainHits = catalog
      .filter(
        (train) =>
          train.trainNumber?.toLowerCase().includes(term) ||
          train.trainName?.toLowerCase().includes(term)
      )
      .slice(0, 4)
      .map((train) => ({
        type: 'train',
        code: train.trainNumber,
        label: train.trainName,
        value: train.trainNumber,
      }));

    return [...trainHits, ...stationHits].slice(0, 6);
  }, [query, catalog]);

  const sortedTrains = useMemo(() => {
    const list = [...trains];
    if (sortBy === 'delay') {
      list.sort((a, b) => Number(a.delayMinutes || 0) - Number(b.delayMinutes || 0));
    } else if (sortBy === 'distance') {
      list.sort((a, b) => Number(a.totalDistanceKm || 0) - Number(b.totalDistanceKm || 0));
    } else if (sortBy === 'name') {
      list.sort((a, b) => String(a.trainName || '').localeCompare(String(b.trainName || '')));
    }
    return list;
  }, [trains, sortBy]);

  const activeFilters = [
    query && { key: 'query', label: `“${query}”`, clear: () => setQuery('') },
    source && { key: 'source', label: `From ${source}`, clear: () => setSource('') },
    destination && { key: 'destination', label: `To ${destination}`, clear: () => setDestination('') },
    status && { key: 'status', label: status, clear: () => setStatus('') },
    day && { key: 'day', label: day, clear: () => setDay('') },
  ].filter(Boolean);

  return (
    <div className="page-wrap space-y-6">
      <PageHeader
        eyebrow="Plan a journey"
        icon={TrainFront}
        title="Train search and schedules"
        description="Search by train number, train name, origin or destination. Each result shows the running status, the corridor and the full list of halts."
        actions={
          <span className="chip">
            <span className={`h-1.5 w-1.5 rounded-full ${loading ? 'bg-slate-300' : 'bg-emerald-500'}`} />
            {loading ? 'Searching…' : `${trains.length} trains found`}
          </span>
        }
      />

      {/* Search panel */}
      <section className="card p-4 sm:p-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-3 lg:grid-cols-12 lg:items-end">
            <div className="relative lg:col-span-4" ref={suggestionsRef}>
              <label className="label" htmlFor="train-query">
                Train number or name
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="train-query"
                  type="text"
                  value={query}
                  onChange={(event) => {
                    setQuery(event.target.value);
                    setSuggestionsOpen(true);
                  }}
                  onFocus={() => setSuggestionsOpen(true)}
                  placeholder="12951, Rajdhani, Shatabdi…"
                  autoComplete="off"
                  className="input input-icon pr-9"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
                    aria-label="Clear train search"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {suggestionsOpen && suggestions.length > 0 && (
                <ul className="absolute z-30 mt-1 w-full animate-fade-up overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lift">
                  {suggestions.map((item) => (
                    <li key={`${item.type}-${item.code}`}>
                      <button
                        type="button"
                        onClick={() => {
                          setQuery(item.value);
                          setSuggestionsOpen(false);
                          setSearchParams({ query: item.value });
                        }}
                        className="flex w-full items-center gap-2.5 px-3 py-2 text-left transition-colors hover:bg-slate-50"
                      >
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                          {item.type === 'train' ? (
                            <TrainFront className="h-3.5 w-3.5" />
                          ) : (
                            <MapPin className="h-3.5 w-3.5" />
                          )}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-semibold text-navy-900">{item.label}</span>
                          <span className="mono block text-[10px] text-slate-500">
                            {item.type === 'train' ? `Train ${item.code}` : `Station ${item.code}`}
                          </span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="lg:col-span-3">
              <label className="label" htmlFor="source">
                Origin station
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="source"
                  type="text"
                  value={source}
                  onChange={(event) => setSource(event.target.value.toUpperCase())}
                  placeholder="NDLS or Delhi"
                  className="input input-icon mono"
                />
              </div>
            </div>

            <div className="hidden items-end lg:col-span-1 lg:flex">
              <button
                type="button"
                onClick={swapStations}
                className="icon-btn mb-0.5"
                title="Swap origin and destination"
                aria-label="Swap origin and destination"
              >
                <ArrowLeftRight className="h-4 w-4" />
              </button>
            </div>

            <div className="lg:col-span-3">
              <label className="label" htmlFor="destination">
                Destination station
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="destination"
                  type="text"
                  value={destination}
                  onChange={(event) => setDestination(event.target.value.toUpperCase())}
                  placeholder="MMCT or Mumbai"
                  className="input input-icon mono"
                />
              </div>
            </div>

            <div className="lg:col-span-1">
              <button type="submit" className="btn-primary w-full">
                Search
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => setShowFilters((open) => !open)}
              className="inline-flex items-center gap-1.5 self-start text-[11px] font-semibold uppercase tracking-wider text-slate-500 hover:text-navy-900"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {showFilters ? 'Hide filters' : 'Show filters'}
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={handleReset} className="btn-secondary btn-sm">
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </button>
              <button type="submit" className="btn-accent btn-sm">
                <Filter className="h-3.5 w-3.5" /> Apply filters
              </button>
            </div>
          </div>

          {showFilters && (
            <div className="animate-fade-in space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="mr-1 flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <CalendarDays className="h-3.5 w-3.5" /> Running day
                </span>
                <button
                  type="button"
                  onClick={() => setDay('')}
                  className={`chip ${day === '' ? 'chip-active' : ''}`}
                >
                  Any day
                </button>
                {DAYS.map((label) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setDay(day === label ? '' : label)}
                    className={`chip ${day === label ? 'chip-active' : ''}`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                  <label htmlFor="status-filter" className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Status
                  </label>
                  <select
                    id="status-filter"
                    value={status}
                    onChange={(event) => setStatus(event.target.value)}
                    className="select w-36"
                  >
                    <option value="">Any status</option>
                    {STATUS_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="sort-filter" className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Sort
                  </label>
                  <select
                    id="sort-filter"
                    value={sortBy}
                    onChange={(event) => setSortBy(event.target.value)}
                    className="select w-40"
                  >
                    <option value="default">Default order</option>
                    <option value="delay">Lowest delay</option>
                    <option value="distance">Shortest distance</option>
                    <option value="name">Train name</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeFilters.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Active</span>
              {activeFilters.map((filter) => (
                <button
                  key={filter.key}
                  type="button"
                  onClick={() => clearFilter(filter.key)}
                  className="chip border-navy-200 bg-navy-50 text-navy-700 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                >
                  {filter.label}
                  <X className="h-3 w-3" />
                </button>
              ))}
            </div>
          )}
        </form>
      </section>

      {/* Results */}
      <section className="space-y-4">
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[0, 1, 2, 3].map((key) => (
              <TrainRowSkeleton key={key} />
            ))}
          </div>
        ) : error ? (
          <ErrorState
            title="Train search failed"
            message={error}
            onRetry={() => runSearch(Object.fromEntries(searchParams.entries()))}
          />
        ) : sortedTrains.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No trains match these filters"
            description="Try a 5-digit train number such as 12951, a station code such as NDLS, or reset the filters."
            action={
              <button type="button" onClick={handleReset} className="btn-secondary btn-sm">
                <RotateCcw className="h-3.5 w-3.5" /> Reset filters
              </button>
            }
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {sortedTrains.map((train) => (
              <TrainCard
                key={train._id || train.trainNumber}
                train={train}
                defaultExpanded={sortedTrains.length === 1}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default TrainSearchPage;
