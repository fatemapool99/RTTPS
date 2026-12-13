import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  TrainFront,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const STATIONS = [
  { code: 'NDLS', name: 'New Delhi' },
  { code: 'MMCT', name: 'Mumbai Central' },
  { code: 'KOTA', name: 'Kota Junction' },
  { code: 'HWH', name: 'Howrah Junction' },
  { code: 'BSB', name: 'Varanasi Junction' },
  { code: 'CNB', name: 'Kanpur Central' },
];

const RegisterPage = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phoneNumber: '',
    preferredStation: 'NDLS',
    role: 'passenger',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [touched, setTouched] = useState({});

  const { register } = useAuth();
  const navigate = useNavigate();

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const passwordError =
    form.password && form.password.length < 6 ? 'Use at least 6 characters.' : '';
  const confirmError =
    form.confirmPassword && form.confirmPassword !== form.password ? 'Passwords do not match.' : '';

  const canSubmit =
    form.name.trim() &&
    form.email.trim() &&
    form.password.length >= 6 &&
    form.password === form.confirmPassword &&
    !submitting;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await register(
        form.name.trim(),
        form.email.trim(),
        form.password,
        form.role,
        form.phoneNumber.trim(),
        form.preferredStation
      );
      if (res.success) {
        navigate(res.user?.role === 'admin' ? '/admin/dashboard' : '/dashboard', { replace: true });
      } else {
        setError(res.message || 'Registration failed.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Check that the backend is running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="mb-6 text-center">
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-navy-900 text-teal-300 shadow-card">
          <TrainFront className="h-5 w-5" />
        </span>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-navy-900">Create your RTTPS account</h1>
        <p className="mt-1 text-xs text-slate-500">
          Save your home station and get personalised delay and platform alerts.
        </p>
      </div>

      <div className="card p-6 sm:p-8">
        {error && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700" role="alert">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <span className="label">Account type</span>
            <div className="grid grid-cols-2 gap-2">
              {[
                { key: 'passenger', label: 'Passenger', icon: User },
                { key: 'admin', label: 'Administrator', icon: ShieldCheck },
              ].map((option) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => update('role', option.key)}
                  aria-pressed={form.role === option.key}
                  className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition-colors ${
                    form.role === option.key
                      ? 'border-navy-800 bg-navy-50 text-navy-900'
                      : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                  }`}
                >
                  <option.icon className="h-3.5 w-3.5" />
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="name" className="label">
              Full name
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="name"
                type="text"
                required
                value={form.name}
                onChange={(event) => update('name', event.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
                placeholder="Aditi Sharma"
                autoComplete="name"
                className="input input-icon"
              />
            </div>
          </div>

          <div>
            <label htmlFor="register-email" className="label">
              Email address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="register-email"
                type="email"
                required
                value={form.email}
                onChange={(event) => update('email', event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                className="input input-icon"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="register-password" className="label">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="register-password"
                  type="password"
                  required
                  value={form.password}
                  onChange={(event) => update('password', event.target.value)}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                  className={`input input-icon ${passwordError ? 'border-rose-300' : ''}`}
                />
              </div>
              {passwordError ? (
                <p className="field-error">{passwordError}</p>
              ) : (
                form.password.length >= 6 && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-emerald-600">
                    <CheckCircle2 className="h-3 w-3" /> Strong enough
                  </p>
                )
              )}
            </div>

            <div>
              <label htmlFor="register-confirm" className="label">
                Confirm password
              </label>
              <input
                id="register-confirm"
                type="password"
                required
                value={form.confirmPassword}
                onChange={(event) => update('confirmPassword', event.target.value)}
                onBlur={() => setTouched((prev) => ({ ...prev, confirm: true }))}
                placeholder="Repeat the password"
                autoComplete="new-password"
                className={`input ${confirmError ? 'border-rose-300' : ''}`}
              />
              {confirmError && <p className="field-error">{confirmError}</p>}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="station" className="label">
                Preferred station
              </label>
              <div className="relative">
                <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <select
                  id="station"
                  value={form.preferredStation}
                  onChange={(event) => update('preferredStation', event.target.value)}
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

            <div>
              <label htmlFor="phone" className="label">
                Phone number <span className="font-normal normal-case text-slate-400">(optional)</span>
              </label>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="phone"
                  type="tel"
                  value={form.phoneNumber}
                  onChange={(event) => update('phoneNumber', event.target.value)}
                  placeholder="9876543210"
                  autoComplete="tel"
                  className="input input-icon mono"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={!canSubmit || (touched.confirm && Boolean(confirmError))}
            className="btn-primary w-full"
          >
            {submitting ? 'Creating account…' : 'Create account'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-5 border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-navy-800 hover:text-teal-700">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
