import React, { useEffect, useMemo, useState } from 'react';
import {
  Edit2,
  Plus,
  RotateCcw,
  Search,
  TrainFront,
  Trash2,
  TriangleAlert,
} from 'lucide-react';
import { trainService } from '../services/api';
import { useToast } from '../context/ToastContext';
import DelayBadge from '../components/DelayBadge';
import PageHeader from '../components/ui/PageHeader';
import Modal from '../components/ui/Modal';
import { TableSkeleton } from '../components/ui/Skeleton';
import { EmptyState, ErrorState } from '../components/ui/EmptyState';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const TRAIN_TYPES = ['Rajdhani Express', 'Vande Bharat Express', 'Shatabdi Express', 'Superfast Express', 'Express'];
const PAGE_SIZE = 8;

const emptyForm = {
  trainNumber: '',
  trainName: '',
  trainType: 'Superfast Express',
  sourceStation: '',
  destStation: '',
  sourceName: '',
  destName: '',
  totalDistanceKm: 850,
  averageSpeedKmh: 80,
  priority: 2,
  runningDays: [...DAYS],
};

const AdminTrainManagement = () => {
  const toast = useToast();

  const [trains, setTrains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await trainService.getAllTrains();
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

  useEffect(() => {
    setPage(1);
  }, [search, statusFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (train) => {
    setEditing(train);
    setForm({
      trainNumber: train.trainNumber || '',
      trainName: train.trainName || '',
      trainType: train.trainType || 'Superfast Express',
      sourceStation: train.sourceStation || '',
      destStation: train.destStation || '',
      sourceName: train.sourceName || '',
      destName: train.destName || '',
      totalDistanceKm: train.totalDistanceKm ?? 0,
      averageSpeedKmh: train.averageSpeedKmh ?? 0,
      priority: train.priority ?? 2,
      runningDays: Array.isArray(train.runningDays) ? train.runningDays : [...DAYS],
    });
    setFormError('');
    setFormOpen(true);
  };

  const updateField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const toggleDay = (day) =>
    setForm((prev) => ({
      ...prev,
      runningDays: prev.runningDays.includes(day)
        ? prev.runningDays.filter((item) => item !== day)
        : [...prev.runningDays, day],
    }));

  const validate = () => {
    if (!form.trainNumber.trim() || !/^[0-9]{4,5}$/.test(form.trainNumber.trim())) {
      return 'Train number must be 4 or 5 digits.';
    }
    if (!form.trainName.trim()) return 'Enter the train name.';
    if (!form.sourceStation.trim() || !form.destStation.trim()) return 'Enter origin and destination codes.';
    if (form.sourceStation.trim().toUpperCase() === form.destStation.trim().toUpperCase()) {
      return 'Origin and destination must be different.';
    }
    if (!Number(form.totalDistanceKm) || Number(form.totalDistanceKm) <= 0) return 'Enter a distance above zero.';
    if (!Number(form.averageSpeedKmh) || Number(form.averageSpeedKmh) <= 0) return 'Enter an average speed above zero.';
    if (form.runningDays.length === 0) return 'Select at least one running day.';
    return '';
  };

  const handleSave = async (event) => {
    event.preventDefault();
    const message = validate();
    if (message) {
      setFormError(message);
      return;
    }

    const payload = {
      ...form,
      trainNumber: form.trainNumber.trim(),
      trainName: form.trainName.trim(),
      sourceStation: form.sourceStation.trim().toUpperCase(),
      destStation: form.destStation.trim().toUpperCase(),
      sourceName: form.sourceName.trim() || form.sourceStation.trim().toUpperCase(),
      destName: form.destName.trim() || form.destStation.trim().toUpperCase(),
      totalDistanceKm: Number(form.totalDistanceKm),
      averageSpeedKmh: Number(form.averageSpeedKmh),
      priority: Number(form.priority),
    };

    setSaving(true);
    setFormError('');
    try {
      const res = editing
        ? await trainService.updateTrain(editing._id || editing.trainNumber, payload)
        : await trainService.createTrain(payload);

      if (res.data?.success) {
        toast.success(res.data.message || 'Train saved.');
        setFormOpen(false);
        load();
      } else {
        setFormError(res.data?.message || 'The train could not be saved.');
      }
    } catch (err) {
      const message2 = err.response?.data?.message || 'The train could not be saved.';
      setFormError(message2);
      toast.error(message2);
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await trainService.deleteTrain(deleteTarget._id || deleteTarget.trainNumber);
      if (res.data?.success) {
        toast.success(res.data.message || 'Train removed.');
        setDeleteTarget(null);
        load();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'The train could not be removed.');
    } finally {
      setDeleting(false);
    }
  };

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return trains.filter((train) => {
      const matchesTerm =
        !term ||
        train.trainNumber?.toLowerCase().includes(term) ||
        train.trainName?.toLowerCase().includes(term) ||
        train.sourceStation?.toLowerCase().includes(term) ||
        train.destStation?.toLowerCase().includes(term);
      const matchesStatus = !statusFilter || train.trainStatus === statusFilter;
      return matchesTerm && matchesStatus;
    });
  }, [trains, search, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Fleet directory"
        icon={TrainFront}
        title="Train management"
        description="Register trains, edit corridor details and remove services. Changes appear immediately for passengers."
        actions={
          <button type="button" onClick={openCreate} className="btn-primary">
            <Plus className="h-4 w-4" /> Register train
          </button>
        }
      />

      <div className="card flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by number, name or station code"
            aria-label="Search trains"
            className="input input-icon"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by status"
            className="select w-40"
          >
            <option value="">Any status</option>
            <option value="Running">Running</option>
            <option value="On Time">On time</option>
            <option value="Delayed">Delayed</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          <span className="hidden text-[11px] text-slate-500 sm:inline">
            {filtered.length} of {trains.length}
          </span>
        </div>
      </div>

      {error && <ErrorState message={error} onRetry={load} />}

      <div className="table-wrap">
        {loading ? (
          <TableSkeleton rows={6} cols={6} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={TrainFront}
            title={trains.length === 0 ? 'No trains registered' : 'No trains match the filter'}
            description={
              trains.length === 0
                ? 'Register the first train to start building the fleet.'
                : 'Change the search term or reset the status filter.'
            }
            action={
              trains.length === 0 ? (
                <button type="button" onClick={openCreate} className="btn-primary btn-sm">
                  <Plus className="h-3.5 w-3.5" /> Register train
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setStatusFilter('');
                  }}
                  className="btn-secondary btn-sm"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Clear filters
                </button>
              )
            }
            className="border-0"
          />
        ) : (
          <>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Train</th>
                  <th>Corridor</th>
                  <th>Distance</th>
                  <th>Status</th>
                  <th>Runs on</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((train) => (
                  <tr key={train._id || train.trainNumber}>
                    <td>
                      <div className="flex items-center gap-2">
                        <span className="mono rounded-md bg-navy-900 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          #{train.trainNumber}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-navy-900">{train.trainName}</p>
                          <p className="text-[10px] text-slate-500">{train.trainType}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="mono text-xs font-semibold text-navy-900">
                        {train.sourceStation} → {train.destStation}
                      </span>
                      <p className="text-[10px] text-slate-500">
                        {train.sourceName} to {train.destName}
                      </p>
                    </td>
                    <td>
                      <p className="mono text-xs font-semibold text-navy-900">{train.totalDistanceKm} km</p>
                      <p className="text-[10px] text-slate-500">Avg {train.averageSpeedKmh} km/h</p>
                    </td>
                    <td>
                      <DelayBadge delayMinutes={train.delayMinutes} status={train.trainStatus} size="sm" />
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {DAYS.map((day) => (
                          <span
                            key={day}
                            className={`rounded px-1 py-0.5 text-[9px] font-semibold ${
                              train.runningDays?.includes(day)
                                ? 'bg-teal-50 text-teal-700'
                                : 'bg-slate-50 text-slate-300'
                            }`}
                          >
                            {day.slice(0, 1)}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(train)}
                          className="icon-btn h-7 w-7"
                          title="Edit train"
                          aria-label={`Edit train ${train.trainNumber}`}
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(train)}
                          className="icon-btn h-7 w-7 text-rose-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                          title="Delete train"
                          aria-label={`Delete train ${train.trainNumber}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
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

      {/* Create / edit dialog */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Edit train #${editing.trainNumber}` : 'Register a new train'}
        subtitle="Train number, corridor and running details"
        icon={TrainFront}
        size="lg"
        footer={
          <>
            <button type="button" onClick={() => setFormOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" form="train-form" disabled={saving} className="btn-primary">
              {saving ? 'Saving…' : editing ? 'Save changes' : 'Create train'}
            </button>
          </>
        }
      >
        <form id="train-form" onSubmit={handleSave} className="space-y-3.5" noValidate>
          {formError && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700" role="alert">
              {formError}
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="train-number" className="label">
                Train number
              </label>
              <input
                id="train-number"
                type="text"
                inputMode="numeric"
                value={form.trainNumber}
                onChange={(event) => updateField('trainNumber', event.target.value.replace(/[^0-9]/g, ''))}
                disabled={Boolean(editing)}
                placeholder="12951"
                className="input mono disabled:bg-slate-50 disabled:text-slate-500"
              />
            </div>
            <div>
              <label htmlFor="train-type" className="label">
                Train type
              </label>
              <select
                id="train-type"
                value={form.trainType}
                onChange={(event) => updateField('trainType', event.target.value)}
                className="select"
              >
                {TRAIN_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="train-name" className="label">
              Train name
            </label>
            <input
              id="train-name"
              type="text"
              value={form.trainName}
              onChange={(event) => updateField('trainName', event.target.value)}
              placeholder="Mumbai Tejas Rajdhani Express"
              className="input"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="source-code" className="label">
                Origin code
              </label>
              <input
                id="source-code"
                type="text"
                value={form.sourceStation}
                onChange={(event) => updateField('sourceStation', event.target.value.toUpperCase())}
                placeholder="NDLS"
                maxLength={5}
                className="input mono uppercase"
              />
            </div>
            <div>
              <label htmlFor="dest-code" className="label">
                Destination code
              </label>
              <input
                id="dest-code"
                type="text"
                value={form.destStation}
                onChange={(event) => updateField('destStation', event.target.value.toUpperCase())}
                placeholder="MMCT"
                maxLength={5}
                className="input mono uppercase"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="source-name" className="label">
                Origin station name
              </label>
              <input
                id="source-name"
                type="text"
                value={form.sourceName}
                onChange={(event) => updateField('sourceName', event.target.value)}
                placeholder="New Delhi"
                className="input"
              />
            </div>
            <div>
              <label htmlFor="dest-name" className="label">
                Destination station name
              </label>
              <input
                id="dest-name"
                type="text"
                value={form.destName}
                onChange={(event) => updateField('destName', event.target.value)}
                placeholder="Mumbai Central"
                className="input"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="distance" className="label">
                Distance (km)
              </label>
              <input
                id="distance"
                type="number"
                min="1"
                value={form.totalDistanceKm}
                onChange={(event) => updateField('totalDistanceKm', event.target.value)}
                className="input mono"
              />
            </div>
            <div>
              <label htmlFor="avg-speed" className="label">
                Average speed (km/h)
              </label>
              <input
                id="avg-speed"
                type="number"
                min="1"
                value={form.averageSpeedKmh}
                onChange={(event) => updateField('averageSpeedKmh', event.target.value)}
                className="input mono"
              />
            </div>
            <div>
              <label htmlFor="priority" className="label">
                Priority
              </label>
              <select
                id="priority"
                value={form.priority}
                onChange={(event) => updateField('priority', Number(event.target.value))}
                className="select"
              >
                <option value={1}>1 · Highest</option>
                <option value={2}>2 · Normal</option>
                <option value={3}>3 · Low</option>
              </select>
            </div>
          </div>

          <div>
            <span className="label">Running days</span>
            <div className="flex flex-wrap gap-1.5">
              {DAYS.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  aria-pressed={form.runningDays.includes(day)}
                  className={`chip ${form.runningDays.includes(day) ? 'chip-active' : ''}`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete this train?"
        subtitle="This also removes its schedule, tracking and prediction records."
        icon={TriangleAlert}
        size="sm"
        footer={
          <>
            <button type="button" onClick={() => setDeleteTarget(null)} className="btn-secondary">
              Keep train
            </button>
            <button type="button" onClick={confirmDelete} disabled={deleting} className="btn-danger">
              <Trash2 className="h-3.5 w-3.5" />
              {deleting ? 'Deleting…' : 'Delete train'}
            </button>
          </>
        }
      >
        <p className="text-xs leading-relaxed text-slate-600">
          Train <b>#{deleteTarget?.trainNumber} {deleteTarget?.trainName}</b> will be removed from the
          fleet. This action cannot be undone.
        </p>
      </Modal>
    </div>
  );
};

export default AdminTrainManagement;
