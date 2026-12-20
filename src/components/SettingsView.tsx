import { Loader2, LogOut, Moon, Sun, Trash2 } from 'lucide-react';
import type { QuotaStatus } from '../lib/briefClient.ts';
import type { ConferencePreset, ThemeMode } from '../types/brief.ts';
import { PWAInstallButton } from './PWAInstallButton.tsx';

interface SettingsViewProps {
  theme: ThemeMode;
  presets: ConferencePreset[];
  userEmail: string | null;
  quota?: QuotaStatus | null;
  authBusy: boolean;
  onSignOut: () => void;
  onChangeTheme: (theme: ThemeMode) => void;
  onDeletePreset: (id: string) => void;
}

export function SettingsView({
  theme,
  presets,
  userEmail,
  quota = null,
  authBusy,
  onSignOut,
  onChangeTheme,
  onDeletePreset,
}: SettingsViewProps) {

  return (
    <section aria-label="Settings" className="max-w-2xl mx-auto space-y-6 animate-view-enter">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Settings</h1>
        <p className="text-sm text-ink-muted mt-1">
          Manage your account, install MUNer on your phone, and switch appearance.
        </p>
      </div>

      {/* Account & daily quota */}
      <div className="bg-surface border border-hairline rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-ink">Account</h2>
          <p className="text-xs text-ink-muted mt-1 truncate">
            {userEmail || 'Signed in with Google'}
          </p>
          {quota && (
            <p className="text-xs text-ink-soft mt-1 tabular-nums">
              {quota.exempt
                ? 'Unlimited live briefs on this account · cached topics are instant'
                : `${quota.remaining} of ${quota.limit} live briefs remaining today · cached topics are free`}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onSignOut}
          disabled={authBusy}
          className="tap-press inline-flex items-center justify-center gap-1.5 h-10 px-4.5 rounded-full border border-hairline text-xs font-medium text-ink hover:bg-surface-subtle disabled:opacity-50 shrink-0 self-start sm:self-center cursor-pointer whitespace-nowrap"
        >
          {authBusy ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <LogOut className="w-3.5 h-3.5 text-ink-muted" aria-hidden="true" />
          )}
          Sign out
        </button>
      </div>

      {/* Install App (PWA) */}
      <div className="bg-surface border border-hairline rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-ink">Install on Phone</h2>
          <p className="text-xs text-ink-muted mt-1 leading-relaxed max-w-sm">
            Save MUNer to your home screen for quick offline access inside committee rooms.
          </p>
        </div>
        <div className="shrink-0 self-start sm:self-center">
          <PWAInstallButton variant="card" />
        </div>
      </div>

      {/* Appearance */}
      <div className="bg-surface border border-hairline rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-ink">Appearance</h2>
          <p className="text-xs text-ink-muted mt-0.5">
            Switch between daylight committee sheet and low-glare reading mode.
          </p>
        </div>
        <div
          role="group"
          aria-label="Theme selection"
          className="inline-flex items-center p-1 rounded-full bg-surface-subtle shrink-0 self-start sm:self-auto"
        >
          <button
            type="button"
            onClick={() => onChangeTheme('light')}
            className={`tap-press inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-xs font-medium cursor-pointer whitespace-nowrap ${
              theme === 'light'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Sun className="w-3.5 h-3.5" aria-hidden="true" />
            Light
          </button>
          <button
            type="button"
            onClick={() => onChangeTheme('dark')}
            className={`tap-press inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-xs font-medium cursor-pointer whitespace-nowrap ${
              theme === 'dark'
                ? 'bg-surface text-ink shadow-sm'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            <Moon className="w-3.5 h-3.5" aria-hidden="true" />
            Dark
          </button>
        </div>
      </div>

      {/* Saved Conference Presets */}
      <div className="bg-surface border border-hairline rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex items-baseline justify-between gap-2">
          <h2 className="text-base font-semibold text-ink">Saved Conference Presets</h2>
          <span className="text-xs text-ink-soft tabular-nums">{presets.length}</span>
        </div>
        {presets.length === 0 ? (
          <p className="text-xs text-ink-muted">
            Save a conference preset directly inside the Brief Composer to reuse committee and agenda setups across sessions.
          </p>
        ) : (
          <div className="divide-y divide-hairline">
            {presets.map((preset) => (
              <div
                key={preset.id}
                className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink truncate">{preset.name}</p>
                  <p className="text-xs text-ink-muted mt-0.5 truncate">{preset.committee}</p>
                  <p className="text-xs text-ink-soft mt-0.5 line-clamp-1">{preset.agenda}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeletePreset(preset.id)}
                  aria-label={`Delete preset ${preset.name}`}
                  className="tap-press min-h-[38px] min-w-[38px] flex items-center justify-center rounded-full text-ink-soft hover:text-danger hover:bg-danger-soft cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-center font-mono text-[11px] text-ink-soft pt-2">
        MUNer by monospace
      </p>
    </section>
  );
}
