/**
 * RTTPS - Toast notification provider.
 * Small, dependency-free toast stack used for API success and error feedback.
 */

import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';

const ToastContext = createContext(null);

const TONES = {
  success: {
    icon: CheckCircle2,
    ring: 'border-emerald-200',
    bar: 'bg-emerald-500',
    iconColor: 'text-emerald-600',
  },
  error: {
    icon: XCircle,
    ring: 'border-rose-200',
    bar: 'bg-rose-500',
    iconColor: 'text-rose-600',
  },
  warning: {
    icon: AlertTriangle,
    ring: 'border-amber-200',
    bar: 'bg-amber-500',
    iconColor: 'text-amber-600',
  },
  info: {
    icon: Info,
    ring: 'border-slate-200',
    bar: 'bg-navy-700',
    iconColor: 'text-navy-700',
  },
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const counter = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (message, options = {}) => {
      const id = ++counter.current;
      const toast = {
        id,
        message,
        title: options.title,
        type: options.type || 'info',
        duration: options.duration ?? 4200,
      };
      setToasts((prev) => [...prev.slice(-2), toast]);
      if (toast.duration > 0) {
        window.setTimeout(() => dismiss(id), toast.duration);
      }
      return id;
    },
    [dismiss]
  );

  const toast = useMemo(
    () => ({
      success: (message, options) => push(message, { ...options, type: 'success' }),
      error: (message, options) => push(message, { ...options, type: 'error' }),
      warning: (message, options) => push(message, { ...options, type: 'warning' }),
      info: (message, options) => push(message, { ...options, type: 'info' }),
    }),
    [push]
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 top-4 z-[200] flex flex-col items-center gap-2 px-4 sm:items-end sm:px-6"
        role="status"
        aria-live="polite"
      >
        {toasts.map((item) => {
          const tone = TONES[item.type] || TONES.info;
          const Icon = tone.icon;
          return (
            <div
              key={item.id}
              className={`pointer-events-auto flex w-full max-w-sm animate-slide-in items-start gap-3 overflow-hidden rounded-xl border ${tone.ring} bg-white p-3.5 shadow-lift`}
            >
              <span className={`mt-0.5 ${tone.iconColor}`}>
                <Icon className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                {item.title && (
                  <p className="text-xs font-bold text-navy-900">{item.title}</p>
                )}
                <p className="text-xs leading-relaxed text-slate-600">{item.message}</p>
              </div>
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                className="rounded-md p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used within a ToastProvider');
  return context;
};
