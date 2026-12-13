import React, { useEffect, useMemo, useState } from 'react';
import { Download, FileText, Filter, RotateCcw, TriangleAlert } from 'lucide-react';
import { analyticsService, trainService } from '../services/api';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/ui/PageHeader';
import { Skeleton, TableSkeleton } from '../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../components/ui/EmptyState';

const PAGE_SIZE = 10;

const AdminReportsPage = () => {
  const toast = useToast();

  const [records, setRecords] = useState([]);
  const [trains, setTrains] = useState([]);
  const [trainFilter, setTrainFilter] = useState('');
  const [minDelay, setMinDelay] = useState('');
  const [date, setDate] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (trainFilter) params.trainNumber = trainFilter;
      if (minDelay) params.minDelay = minDelay;
      if (date) params.date = date;

      const [recordsRes, trainsRes] = await Promise.all([
        analyticsService.getHistoricalRecords(params),
        trainService.getAllTrains(),
      ]);

      if (recordsRes.data?.success) setRecords(recordsRes.data.data || []);
      if (trainsRes.data?.success) setTrains(trainsRes.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [trainFilter, minDelay, date]);

  useEffect(() => {
    setPage(1);
  }, [trainFilter, minDelay, date]);

  const summary = useMemo(() => {
    if (records.length === 0) return null;
    const delays = records.map((item) => Number(item.delayDurationMinutes) || 0);
    const total = delays.reduce((sum, value) => sum + value, 0);
    return {
      count: records.length,
      average: Math.round(total / records.length),
      worst: Math.max(...delays),
      onTime: delays.filter((value) => value <= 5).length,
    };
  }, [records]);

  const totalPages = Math.max(1, Math.ceil(records.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = records.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const exportCsv = () => {
    if (records.length === 0) return;

    const headers = [
      'Date',
      'Train Number',
      'Station Code',
      'Station Name',
      'Scheduled Arrival',
      'Actual Arrival',
      'Delay (minutes)',
      'Weather',
      'Congestion',
    ];

    const rows = records.map((record) => [
      record.date,
      record.trainNumber,
      record.stationCode,
      `"${record.stationName || ''}"`,
      record.scheduledArrival,
      record.actualArrival,
      record.delayDurationMinutes,
      record.weatherCondition,
      record.trackCongestion,
    ]);

    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `RTTPS_delay_report_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success(`${records.length} records exported to CSV.`);
  };

  const hasFilters = Boolean(trainFilter || minDelay || date);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Historical audit"
        icon={FileText}
        title="Punctuality reports"
        description="Review historical arrival records, filter by train, date or delay, and export the result as a CSV file."
        actions={
          <button type="button" onClick={exportCsv} disabled={records.length === 0} className="btn-primary">
            <Download className="h-4 w-4" /> Export CSV
          </button>
        }
      />

      {/* Filters */}
      <div className="card flex flex-col gap-3 p-3 lg:flex-row lg:items-end">
        <div className="lg:w-64">
          <label htmlFor="report-train" className="label">
            Train
          </label>
          <select
            id="report-train"
            value={trainFilter}
            onChange={(event) => setTrainFilter(event.target.value)}
            className="select"
          >
            <option value="">All trains</option>
            {trains.map((train) => (
              <option key={train.trainNumber} value={train.trainNumber}>
                #{train.trainNumber} {train.trainName}
              </option>
            ))}
          </select>
        </div>

        <div className="lg:w-44">
          <label htmlFor="report-delay" className="label">
            Minimum delay
          </label>
          <select
            id="report-delay"
            value={minDelay}
            onChange={(event) => setMinDelay(event.target.value)}
            className="select"
          >
            <option value="">Any delay</option>
            <option value="15">Over 15 min</option>
            <option value="30">Over 30 min</option>
            <option value="60">Over 60 min</option>
          </select>
        </div>

        <div className="lg:w-48">
          <label htmlFor="report-date" className="label">
            Date
          </label>
          <input
            id="report-date"
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="input mono"
          />
        </div>

        <div className="flex items-center gap-2 lg:ml-auto">
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setTrainFilter('');
                setMinDelay('');
                setDate('');
              }}
              className="btn-secondary btn-sm"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          )}
          <span className="chip">
            <Filter className="h-3 w-3 text-slate-400" /> {records.length} records
          </span>
        </div>
      </div>

      {error && <ErrorState message={error} onRetry={load} />}

      {/* Summary */}
      {loading ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((key) => (
            <div key={key} className="card p-4">
              <Skeleton className="h-3 w-20" />
              <Skeleton className="mt-2 h-6 w-14" />
            </div>
          ))}
        </div>
      ) : summary ? (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: 'Records', value: summary.count },
            { label: 'Average delay', value: `${summary.average} min` },
            { label: 'Worst delay', value: `${summary.worst} min` },
            { label: 'On time (≤5 min)', value: `${Math.round((summary.onTime / summary.count) * 100)}%` },
          ].map((item) => (
            <div key={item.label} className="card p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{item.label}</p>
              <p className="mono mt-1.5 text-xl font-extrabold text-navy-900">{item.value}</p>
            </div>
          ))}
        </div>
      ) : null}

      {/* Table */}
      <div className="table-wrap">
        {loading ? (
          <TableSkeleton rows={8} cols={7} />
        ) : records.length === 0 ? (
          <EmptyState
            icon={TriangleAlert}
            title="No historical records"
            description={
              hasFilters
                ? 'No records match these filters. Reset them to see all historical trips.'
                : 'Historical trip records are created as the simulator runs.'
            }
            action={
              hasFilters ? (
                <button
                  type="button"
                  onClick={() => {
                    setTrainFilter('');
                    setMinDelay('');
                    setDate('');
                  }}
                  className="btn-secondary btn-sm"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset filters
                </button>
              ) : undefined
            }
            className="border-0"
          />
        ) : (
          <>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Train</th>
                  <th>Station</th>
                  <th>Scheduled</th>
                  <th>Actual</th>
                  <th>Delay</th>
                  <th>Conditions</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((record, index) => {
                  const delay = Number(record.delayDurationMinutes) || 0;
                  return (
                    <tr key={record._id || `${record.trainNumber}-${record.date}-${index}`}>
                      <td className="mono text-xs text-slate-500">{record.date}</td>
                      <td className="mono text-xs font-bold text-navy-900">#{record.trainNumber}</td>
                      <td>
                        <p className="text-xs font-semibold text-navy-900">{record.stationName}</p>
                        <p className="mono text-[10px] text-slate-500">{record.stationCode}</p>
                      </td>
                      <td className="mono text-xs">{record.scheduledArrival}</td>
                      <td className="mono text-xs font-semibold text-navy-900">{record.actualArrival}</td>
                      <td>
                        <span
                          className={`tag border ${
                            delay > 15
                              ? 'border-rose-200 bg-rose-50 text-rose-700'
                              : delay > 0
                              ? 'border-amber-200 bg-amber-50 text-amber-700'
                              : 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {delay > 0 ? `+${delay} min` : 'On time'}
                        </span>
                      </td>
                      <td>
                        <p className="text-[11px] text-slate-600">{record.weatherCondition}</p>
                        <p className="text-[10px] text-slate-400">{record.trackCongestion}</p>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-[11px] text-slate-500">
                <span>
                  Page {currentPage} of {totalPages}
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPage((value) => Math.max(1, value - 1))}
                    disabled={currentPage === 1}
                    className="btn-secondary btn-sm"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
                    disabled={currentPage === totalPages}
                    className="btn-secondary btn-sm"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default AdminReportsPage;
