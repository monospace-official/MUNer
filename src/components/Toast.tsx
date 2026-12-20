import { X } from 'lucide-react';

export interface ToastNotice {
  id: number;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface ToastProps {
  notice: ToastNotice | null;
  onDismiss: () => void;
}

export function Toast({ notice, onDismiss }: ToastProps) {
  if (!notice) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 md:left-auto md:right-6 md:translate-x-0 z-50 w-[calc(100%-2rem)] max-w-sm pointer-events-none"
    >
      <div
        key={notice.id}
        className="pointer-events-auto animate-toast-in flex items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-ink text-canvas shadow-lg shadow-black/15"
      >
        <span className="text-xs sm:text-sm font-medium leading-snug">
          {notice.message}
        </span>
        <div className="flex items-center gap-1 shrink-0">
          {notice.actionLabel && notice.onAction && (
            <button
              type="button"
              onClick={() => {
                notice.onAction?.();
                onDismiss();
              }}
              className="tap-press min-h-[32px] px-2.5 rounded-lg text-xs font-semibold text-accent-ink bg-accent hover:opacity-90 cursor-pointer whitespace-nowrap"
            >
              {notice.actionLabel}
            </button>
          )}
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="min-h-[32px] min-w-[32px] flex items-center justify-center rounded-lg text-canvas/70 hover:text-canvas hover:bg-canvas/10 cursor-pointer transition-colors"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
