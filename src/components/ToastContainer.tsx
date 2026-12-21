import { CheckCircle2, AlertTriangle, Info, ShieldAlert, X } from 'lucide-react';
import type { ToastItem } from '../types/dashboard';

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

const TONE_STYLES: Record<ToastItem['tone'], { border: string; iconColor: string; bar: string }> = {
  cyan: {
    border: 'border-[#00F0FF]/40',
    iconColor: 'text-[#00F0FF]',
    bar: 'bg-[#00F0FF]',
  },
  success: {
    border: 'border-emerald-400/40',
    iconColor: 'text-emerald-400',
    bar: 'bg-emerald-400',
  },
  amber: {
    border: 'border-[#F59E0B]/40',
    iconColor: 'text-[#F59E0B]',
    bar: 'bg-[#F59E0B]',
  },
  danger: {
    border: 'border-rose-500/45',
    iconColor: 'text-rose-400',
    bar: 'bg-rose-500',
  },
};

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 lg:bottom-4 right-4 z-50 flex flex-col gap-2 w-[min(90vw,340px)] pointer-events-none"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const style = TONE_STYLES[toast.tone];
        const Icon =
          toast.tone === 'success'
            ? CheckCircle2
            : toast.tone === 'amber'
            ? AlertTriangle
            : toast.tone === 'danger'
            ? ShieldAlert
            : Info;

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto relative overflow-hidden rounded-xl bg-[#101625]/95 backdrop-blur-md border ${style.border} px-4 py-3 shadow-2xl shadow-black/50 transition-all duration-200`}
          >
            <div className="flex items-start gap-3">
              <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${style.iconColor}`} />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-slate-100 leading-snug">{toast.title}</p>
                {toast.description && (
                  <p className="mt-0.5 text-xs text-slate-400 leading-relaxed">{toast.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                className="text-slate-400 hover:text-slate-100 p-0.5 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]"
                aria-label="Dismiss notification"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className={`absolute bottom-0 left-0 right-0 h-[2px] opacity-60 ${style.bar}`} />
          </div>
        );
      })}
    </div>
  );
}
