import React from 'react';
import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';

export const EmptyState = ({ icon: Icon = Inbox, title, description, action, className = '' }) => (
  <div className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center ${className}`}>
    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
      <Icon className="h-5 w-5" />
    </span>
    <h3 className="mt-3 text-sm font-bold text-navy-900">{title}</h3>
    {description && <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const ErrorState = ({ title = 'Could not load this data', message, onRetry, className = '' }) => (
  <div className={`flex flex-col items-center justify-center rounded-2xl border border-rose-200 bg-rose-50/60 px-6 py-10 text-center ${className}`}>
    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-rose-600 shadow-sm">
      <AlertCircle className="h-5 w-5" />
    </span>
    <h3 className="mt-3 text-sm font-bold text-navy-900">{title}</h3>
    <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-600">
      {message || 'The server did not answer. Check that the backend is running, then try again.'}
    </p>
    {onRetry && (
      <button type="button" onClick={onRetry} className="btn-secondary btn-sm mt-4">
        <RefreshCw className="h-3.5 w-3.5" />
        Try again
      </button>
    )}
  </div>
);

export default EmptyState;
