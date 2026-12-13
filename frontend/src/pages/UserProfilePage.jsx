import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import PageHeader from '../components/ui/PageHeader';

const STATIONS = [
  { code: 'NDLS', name: 'New Delhi' },
  { code: 'MMCT', name: 'Mumbai Central' },
  { code: 'KOTA', name: 'Kota Junction' },
  { code: 'HWH', name: 'Howrah Junction' },
  { code: 'BSB', name: 'Varanasi Junction' },
  { code: 'CNB', name: 'Kanpur Central' },
];

const UserProfilePage = () => {
  const { user, logout, updateProfile } = useAuth();
  const toast = useToast();

  const [name, setName] = useState(user?.name || '');
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || '');
  const [preferredStation, setPreferredStation] = useState(user?.preferredStation || 'NDLS');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async (event) => {
    event.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Enter your name.');
      return;
    }
    if (phoneNumber && !/^[0-9+\-\s]{6,15}$/.test(phoneNumber.trim())) {
      setError('Enter a valid phone number.');
      return;
    }

    setSaving(true);
    try {
      const res = await updateProfile({
        name: name.trim(),
        phoneNumber: phoneNumber.trim(),
        preferredStation,
      });
      if (res.data?.success) {
        toast.success('Your profile preferences are saved.');
      } else {
        setError(res.data?.message || 'Profile update failed.');
      }
    } catch (err) {
      const message = err.response?.data?.message || 'Profile update failed. Check the backend.';
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-wrap max-w-4xl space-y-5">
      <PageHeader
        eyebrow="Account"
        icon={UserRound}
        title="Profile and travel preferences"
        description="Keep your contact details and home station up to date. Alerts and quick links use this information."
        actions={
          <button type="button" onClick={logout} className="btn-secondary btn-sm text-rose-600">
            <LogOut className="h-3.5 w-3.5" /> Sign out
          </button>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
        {/* Summary */}
        <aside className="card h-fit p-5">
          <div className="flex items-center gap-3">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-900 text-xl font-extrabold text-teal-300">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-navy-900">{user?.name || 'Passenger'}</p>
              <span
                className={`mt-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                  user?.role === 'admin'
                    ? 'border-violet-200 bg-violet-50 text-violet-700'
                    : 'border-teal-200 bg-teal-50 text-teal-700'
                }`}
              >
                {user?.role === 'admin' ? <ShieldCheck className="h-3 w-3" /> : <BadgeCheck className="h-3 w-3" />}
                {user?.role === 'admin' ? 'Railway administrator' : 'Passenger'}
              </span>
            </div>
          </div>

          <dl className="mt-4 space-y-2.5 border-t border-slate-100 pt-4 text-xs">
            <div className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              <dt className="sr-only">Email</dt>
              <dd className="truncate text-slate-600">{user?.email}</dd>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-slate-400" />
              <dt className="sr-only">Phone</dt>
              <dd className="text-slate-600">{user?.phoneNumber || 'No phone number saved'}</dd>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-slate-400" />
              <dt className="sr-only">Preferred station</dt>
              <dd className="mono text-slate-600">{user?.preferredStation || 'Not set'}</dd>
            </div>
          </dl>

          <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
            <Link to="/dashboard" className="btn-secondary btn-sm w-full">
              Open passenger dashboard
            </Link>
            {user?.role === 'admin' && (
              <Link to="/admin/dashboard" className="btn-secondary btn-sm w-full">
                <ShieldCheck className="h-3.5 w-3.5" /> Admin workspace
              </Link>
            )}
          </div>
        </aside>

        {/* Form */}
        <section className="card p-5 sm:p-6">
          <h2 className="h2">Edit details</h2>
          <p className="muted mt-0.5">These fields are saved to your account on the backend.</p>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700" role="alert">
              {error}
            </div>
          )}

          <form onSubmit={handleSave} className="mt-4 space-y-4" noValidate>
            <div>
              <label htmlFor="profile-name" className="label">
                Full name
              </label>
              <div className="relative">
                <UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="profile-name"
                  type="text"
                  required
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="input input-icon"
                />
              </div>
            </div>

            <div>
              <label htmlFor="profile-email" className="label">
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="profile-email"
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="input input-icon bg-slate-50 text-slate-500"
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-400">The email address is the account identifier.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="profile-phone" className="label">
                  Phone number
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="profile-phone"
                    type="tel"
                    value={phoneNumber}
                    onChange={(event) => setPhoneNumber(event.target.value)}
                    placeholder="9876543210"
                    className="input input-icon mono"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="profile-station" className="label">
                  Preferred station
                </label>
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <select
                    id="profile-station"
                    value={preferredStation}
                    onChange={(event) => setPreferredStation(event.target.value)}
                    className="select input-icon"
                  >
                    {STATIONS.map((station) => (
                      <option key={station.code} value={station.code}>
                        {station.name} ({station.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end border-t border-slate-100 pt-4">
              <button type="submit" disabled={saving} className="btn-primary">
                <Save className="h-4 w-4" />
                {saving ? 'Saving…' : 'Save changes'}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
};

export default UserProfilePage;
