import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  TrainFront,
  UserRound,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busyRole, setBusyRole] = useState(null);

  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const goAfterLogin = (role) => {
    const target = location.state?.from?.pathname;
    if (target) {
      navigate(target, { replace: true });
      return;
    }
    navigate(role === 'admin' ? '/admin/dashboard' : '/dashboard', { replace: true });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setBusyRole('form');

    try {
      const res = await login(email, password);
      if (res.success) goAfterLogin(res.user?.role);
      else setError(res.message || 'Email or password is not correct.');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Check that the backend is running.');
    } finally {
      setBusyRole(null);
    }
  };

  const handleDemo = async (role) => {
    setError('');
    setBusyRole(role);
    try {
      const res = await demoLogin(role);
      if (res.success) goAfterLogin(role);
      else setError(res.message || 'Demo login failed.');
    } catch {
      setError('Demo login failed. Make sure the backend is running.');
    } finally {
      setBusyRole(null);
    }
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:items-stretch lg:gap-8 lg:px-8 lg:py-14">
      {/* Form */}
      <div className="order-2 lg:order-1">
        <div className="card p-6 sm:p-8">
          <span className="eyebrow">
            <TrainFront className="h-3.5 w-3.5" /> RTTPS account
          </span>
          <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-navy-900">Sign in</h1>
          <p className="mt-1 text-xs text-slate-500">
            Access your passenger dashboard or the railway operations workspace.
          </p>

          {error && (
            <div className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-700" role="alert">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="label">
                Email address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="input input-icon"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="label">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Your password"
                  autoComplete="current-password"
                  className="input input-icon pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={busyRole === 'form'} className="btn-primary w-full">
              {busyRole === 'form' ? 'Signing in…' : 'Sign in'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-5 border-t border-slate-100 pt-4">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              Quick demo access
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleDemo('passenger')}
                disabled={Boolean(busyRole)}
                className="btn-secondary btn-sm"
              >
                <UserRound className="h-3.5 w-3.5" />
                {busyRole === 'passenger' ? 'Signing in…' : 'Passenger demo'}
              </button>
              <button
                type="button"
                onClick={() => handleDemo('admin')}
                disabled={Boolean(busyRole)}
                className="btn-secondary btn-sm"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {busyRole === 'admin' ? 'Signing in…' : 'Admin demo'}
              </button>
            </div>
          </div>

          <p className="mt-5 border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
            New to RTTPS?{' '}
            <Link to="/register" className="font-semibold text-navy-800 hover:text-teal-700">
              Create an account
            </Link>
          </p>
        </div>
      </div>

      {/* Brand panel */}
      <aside className="order-1 overflow-hidden rounded-2xl bg-rail-dark p-6 text-white shadow-card sm:p-8 lg:order-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-400 text-navy-950">
            <TrainFront className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-extrabold">RTTPS</p>
            <p className="text-[11px] text-slate-300">Railway time tracking & prediction</p>
          </div>
        </div>

        <h2 className="mt-6 text-xl font-extrabold leading-snug sm:text-2xl">
          One account for train search, live tracking and arrival estimates.
        </h2>

        <ul className="mt-5 space-y-2 text-xs text-slate-300">
          {[
            'Track route progress on an interactive map',
            'Read station-wise timetables and platforms',
            'Check ML delay predictions with confidence scores',
            'Get platform, delay and cancellation alerts',
          ].map((line) => (
            <li key={line} className="flex items-start gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2">
              <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-400" />
              {line}
            </li>
          ))}
        </ul>

        <div className="mt-6 rounded-xl border border-white/10 bg-navy-950/40 p-3 text-[11px] text-slate-300">
          <p className="font-semibold text-white">Demo credentials</p>
          <p className="mt-1">Passenger · passenger@rttps.com / Passenger@123</p>
          <p>Admin · admin@rttps.com / Admin@123</p>
        </div>

        <p className="mt-4 text-[10px] leading-relaxed text-slate-400">
          Train locations are simulated by the project backend. Arrival estimates come from the
          Python prediction service and are for academic use only.
        </p>
      </aside>
    </div>
  );
};

export default LoginPage;
