import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';
export type ToastPosition = 'top-right' | 'bottom-right' | 'top-left' | 'bottom-left';

export interface ToastOptions {
  type?: ToastType;
  title: string;
  message?: string;
  durationMs?: number;
}

interface ToastItem extends Required<Pick<ToastOptions, 'type' | 'title' | 'durationMs'>> {
  id: string;
  message?: string;
  createdAt: number;
}

interface ToastContextValue {
  showToast: (options: ToastOptions) => string;
  dismissToast: (id: string) => void;
  clearToasts: () => void;
  position: ToastPosition;
  setPosition: (pos: ToastPosition) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const POSITION_CLASSES: Record<ToastPosition, string> = {
  'top-right': 'top-4 right-4 items-end',
  'bottom-right': 'bottom-4 right-4 items-end',
  'top-left': 'top-4 left-4 items-start',
  'bottom-left': 'bottom-4 left-4 items-start'
};

const TYPE_STYLES: Record<ToastType, { border: string; iconBg: string; bar: string; label: string; Icon: React.FC<{ className?: string }> }> = {
  success: {
    border: 'border-emerald-500/40',
    iconBg: 'bg-emerald-500/15 text-emerald-400',
    bar: 'bg-emerald-400',
    label: 'Success',
    Icon: CheckCircle2
  },
  error: {
    border: 'border-rose-500/40',
    iconBg: 'bg-rose-500/15 text-rose-400',
    bar: 'bg-rose-400',
    label: 'Error',
    Icon: AlertCircle
  },
  warning: {
    border: 'border-amber-500/40',
    iconBg: 'bg-amber-500/15 text-amber-400',
    bar: 'bg-amber-400',
    label: 'Warning',
    Icon: AlertTriangle
  },
  info: {
    border: 'border-blue-500/40',
    iconBg: 'bg-blue-500/15 text-blue-400',
    bar: 'bg-blue-400',
    label: 'Info',
    Icon: Info
  }
};

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [position, setPosition] = useState<ToastPosition>('top-right');
  const timersRef = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const scheduleAutoClose = useCallback(
    (id: string, durationMs: number) => {
      if (durationMs <= 0) return;
      const existing = timersRef.current.get(id);
      if (existing) window.clearTimeout(existing);
      const handle = window.setTimeout(() => dismissToast(id), durationMs);
      timersRef.current.set(id, handle);
    },
    [dismissToast]
  );

  const pauseToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
  }, []);

  const showToast = useCallback(
    ({ type = 'info', title, message, durationMs = 4200 }: ToastOptions) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const item: ToastItem = { id, type, title, message, durationMs, createdAt: Date.now() };
      setToasts((prev) => [...prev.slice(-4), item]);
      scheduleAutoClose(id, durationMs);
      return id;
    },
    [scheduleAutoClose]
  );

  const clearToasts = useCallback(() => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer));
    timersRef.current.clear();
    setToasts([]);
  }, []);

  const isTop = position.startsWith('top');

  return (
    <ToastContext.Provider value={{ showToast, dismissToast, clearToasts, position, setPosition }}>
      {children}

      {/* Stacked Toast Region */}
      <div
        className={`fixed z-[100] pointer-events-none flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm ${POSITION_CLASSES[position]}`}
        aria-live="polite"
        aria-relevant="additions text"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const meta = TYPE_STYLES[toast.type];
            const Icon = meta.Icon;

            return (
              <motion.div
                key={toast.id}
                layout
                initial={{ opacity: 0, y: isTop ? -18 : 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: position.includes('right') ? 40 : -40, scale: 0.95 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                onMouseEnter={() => pauseToast(toast.id)}
                onMouseLeave={() => scheduleAutoClose(toast.id, 2200)}
                role={toast.type === 'error' ? 'alert' : 'status'}
                className={`pointer-events-auto relative overflow-hidden w-full rounded-xl bg-slate-900/95 text-slate-100 border ${meta.border} shadow-2xl backdrop-blur-md`}
              >
                <div className="p-3.5 pr-10 flex items-start gap-3">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${meta.iconBg}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-medium text-slate-400">{meta.label}</span>
                    </div>
                    <p className="text-xs font-semibold text-white leading-snug">{toast.title}</p>
                    {toast.message && (
                      <p className="text-[11px] text-slate-300 leading-relaxed">{toast.message}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => dismissToast(toast.id)}
                    className="absolute top-2.5 right-2.5 p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                    aria-label="Close notification"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {toast.durationMs > 0 && (
                  <motion.div
                    initial={{ scaleX: 1 }}
                    animate={{ scaleX: 0 }}
                    transition={{ duration: toast.durationMs / 1000, ease: 'linear' }}
                    style={{ transformOrigin: 'left center' }}
                    className={`h-[2px] w-full ${meta.bar} opacity-75`}
                  />
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
