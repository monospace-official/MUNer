import { Loader2 } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton.tsx';

interface SignInScreenProps {
  authBusy: boolean;
  errorMessage: string | null;
  onSignIn: () => void;
}

const BRIEF_OUTLINE = [
  'Stance Summary (4–10 crisp lines)',
  'Core Priorities & Red Lines',
  'Policies & Past Actions (for & against)',
  'Natural Allies / Blocs',
  'Likely Tensions & Voting Angles (filter absent states)',
  'One-line Opening Framing',
];

export function SignInScreen({
  authBusy,
  errorMessage,
  onSignIn,
}: SignInScreenProps) {
  return (
    <div className="min-h-dvh flex flex-col bg-canvas text-ink">
      <header className="h-14 border-b border-hairline bg-surface/85 backdrop-blur-md">
        <div className="max-w-5xl mx-auto h-full px-5 flex items-center justify-between gap-4">
          <div className="inline-flex items-baseline gap-2 whitespace-nowrap shrink-0">
            <span className="font-mono text-lg font-bold tracking-tight text-ink">MUNer</span>
            <span className="font-mono text-[11px] font-normal text-ink-soft">
              by monospace
            </span>
          </div>
          <PWAInstallButton variant="compact" />
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-5 py-12 sm:py-16">
        <div className="w-full max-w-xl animate-view-enter">
          <div className="bg-surface border border-hairline rounded-3xl p-7 sm:p-10 space-y-8">
            <div className="space-y-3">
              <div className="inline-flex items-baseline gap-2">
                <span className="font-mono text-sm font-semibold text-accent">MUNer</span>
                <span className="font-mono text-[11px] text-ink-soft">by monospace</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-ink text-balance leading-[1.12]">
                Floor-ready position briefs in seconds.
              </h1>
              <p className="text-sm sm:text-[15px] text-ink-muted leading-relaxed max-w-[46ch]">
                Sign in with Google to generate a custom 6-section brief tailored to your exact country, committee, and agenda—including firm framing for controversial stances.
              </p>
            </div>

            <ol className="space-y-2.5 border-y border-hairline py-6">
              {BRIEF_OUTLINE.map((item, idx) => (
                <li
                  key={item}
                  className="flex items-baseline gap-3 text-sm text-ink"
                >
                  <span className="font-mono text-xs text-ink-soft tabular-nums w-4 text-right shrink-0">
                    {idx + 1}
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ol>

            <div className="space-y-3">
              {errorMessage && (
                <p
                  role="alert"
                  className="text-xs text-danger bg-danger-soft rounded-2xl px-4 py-3 leading-relaxed animate-section-in"
                >
                  {errorMessage}
                </p>
              )}

              <button
                type="button"
                onClick={onSignIn}
                disabled={authBusy}
                className="tap-press w-full h-12 px-6 rounded-full bg-accent text-accent-ink text-sm font-semibold inline-flex items-center justify-center gap-2.5 hover:opacity-95 disabled:opacity-55 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              >
                {authBusy ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    Signing in…
                  </>
                ) : (
                  <>
                    <svg
                      className="w-4 h-4 shrink-0"
                      viewBox="0 0 24 24"
                      aria-hidden="true"
                    >
                      <path
                        fill="currentColor"
                        d="M21.35 11.1H12v2.98h5.35c-.24 1.38-1.45 4.05-5.35 4.05-3.22 0-5.85-2.66-5.85-5.95S8.78 6.23 12 6.23c1.83 0 3.06.78 3.76 1.45l2.57-2.48C16.69 3.66 14.55 2.7 12 2.7 6.86 2.7 2.7 6.86 2.7 12s4.16 9.3 9.3 9.3c5.37 0 8.92-3.77 8.92-9.08 0-.61-.07-1.08-.15-1.52z"
                      />
                    </svg>
                    Continue with Google
                  </>
                )}
              </button>

              <p className="text-[11px] text-ink-soft text-center leading-relaxed">
                Free daily live briefs per account · Saved briefs stay on your device
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
