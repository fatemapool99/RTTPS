import React from 'react';
import { Navigate } from 'react-router-dom';
import { LogIn, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Spinner } from './ui/Skeleton';

const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Spinner />
        <p className="text-xs font-medium text-slate-500">Checking your session…</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          <ShieldAlert className="h-5 w-5" />
        </span>
        <h1 className="mt-3 text-lg font-bold text-navy-900">Administrator access only</h1>
        <p className="mt-1 text-xs text-slate-500">
          Your account does not have the administrator role. Sign in with an admin account to open this page.
        </p>
        <a href="/login" className="btn-secondary btn-sm mt-4">
          <LogIn className="h-3.5 w-3.5" /> Switch account
        </a>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
