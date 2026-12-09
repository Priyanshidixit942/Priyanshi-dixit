import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import type { ToastMessage } from '../types';

interface ToastBannerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastBanner({ toasts, onDismiss }: ToastBannerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed top-20 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
    >
      {toasts.map((toast) => {
        const styleMap = {
          success: {
            bg: 'bg-[#DDF3E4] dark:bg-[#1E3B2D]',
            icon: (
              <CheckCircle2 className="w-5 h-5 text-[#1F5E38] dark:text-[#9BE3B6] shrink-0" />
            ),
          },
          error: {
            bg: 'bg-[#F9E1EB] dark:bg-[#442331]',
            icon: (
              <XCircle className="w-5 h-5 text-[#8A2346] dark:text-[#F6A6BF] shrink-0" />
            ),
          },
          warning: {
            bg: 'bg-[#FFE3D5] dark:bg-[#462A20]',
            icon: (
              <AlertTriangle className="w-5 h-5 text-[#8B421A] dark:text-[#F6BA99] shrink-0" />
            ),
          },
          info: {
            bg: 'bg-[#E9DDFB] dark:bg-[#2F2746]',
            icon: (
              <Info className="w-5 h-5 text-[#4A3670] dark:text-[#D5C3FA] shrink-0" />
            ),
          },
        }[toast.type];

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto ${styleMap.bg} text-[#393444] dark:text-[#F4EFE6] border border-[#393444]/15 dark:border-[#F4EFE6]/15 rounded-2xl p-3.5 pastel-soft-shadow flex items-start gap-3`}
          >
            {styleMap.icon}
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold leading-snug">{toast.title}</p>
              <p className="text-xs text-[#393444]/85 dark:text-[#F4EFE6]/85 mt-0.5 leading-relaxed">
                {toast.message}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="p-1 rounded-lg hover:bg-[#393444]/10 dark:hover:bg-white/10 text-[#393444]/70 dark:text-[#F4EFE6]/70 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
