import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall.ts';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'card';
}

export function PWAInstallButton({ variant = 'card' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    if (variant === 'compact') return null;
    return (
      <p className="text-xs text-ink-muted">
        MUNer is already installed on this device.
      </p>
    );
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`tap-press inline-flex items-center justify-center gap-2 font-semibold cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
          variant === 'compact'
            ? 'h-9 px-4 rounded-full bg-surface-subtle text-ink text-xs hover:bg-hairline/60'
            : 'h-11 px-5 rounded-full bg-accent text-accent-ink text-sm hover:opacity-95'
        }`}
      >
        <Download className="w-4 h-4" aria-hidden="true" />
        Install App
      </button>
    );
  }

  if (isIOS || variant === 'card') {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`tap-press inline-flex items-center justify-center gap-2 font-medium cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
            variant === 'compact'
              ? 'h-9 px-3.5 rounded-full border border-hairline text-ink text-xs hover:bg-surface-subtle'
              : 'h-11 px-5 rounded-full bg-surface-subtle text-ink text-sm hover:bg-hairline/60'
          }`}
        >
          <Share className="w-4 h-4 text-ink-muted" aria-hidden="true" />
          {isIOS ? 'Install on iPhone / iPad' : 'How to install on phone'}
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-guide-title"
          >
            <div
              className="absolute inset-0 bg-black/45 backdrop-blur-[2px] animate-backdrop-in"
              onClick={() => setShowIOSGuide(false)}
              aria-hidden="true"
            />
            <div className="relative w-full sm:max-w-sm bg-surface border border-hairline rounded-t-3xl sm:rounded-3xl p-6 space-y-4 shadow-2xl shadow-black/30 animate-sheet-panel-in pb-safe">
              <div className="flex items-start justify-between gap-3">
                <h3 id="install-guide-title" className="text-base font-semibold text-ink">
                  Install MUNer on your phone
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install instructions"
                  className="tap-press min-h-[36px] min-w-[36px] flex items-center justify-center rounded-full text-ink-muted hover:text-ink hover:bg-surface-subtle cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <div className="space-y-3 text-sm text-ink-muted leading-relaxed">
                <p>
                  <strong className="text-ink">Android (Chrome):</strong> Open the browser menu (⋮) and tap{' '}
                  <strong className="text-ink">Install app</strong> or <strong className="text-ink">Add to Home screen</strong>.
                </p>
                <p>
                  <strong className="text-ink">iPhone / iPad (Safari):</strong> Tap the{' '}
                  <strong className="text-ink">Share</strong> button, then scroll down and tap{' '}
                  <strong className="text-ink">Add to Home Screen</strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="tap-press w-full h-11 rounded-full bg-accent text-accent-ink text-sm font-semibold hover:opacity-95 cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
