import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { AlertCircle, Bookmark, FileText, Loader2, Settings } from 'lucide-react';
import { BriefComposer } from './components/BriefComposer.tsx';
import { BriefDocument } from './components/BriefDocument.tsx';
import { MyPrepView } from './components/MyPrepView.tsx';
import { OfflineBanner } from './components/OfflineBanner.tsx';
import { RosterFilterSheet } from './components/RosterFilterSheet.tsx';
import { SettingsView } from './components/SettingsView.tsx';
import { SignInScreen } from './components/SignInScreen.tsx';
import { Toast } from './components/Toast.tsx';
import type { ToastNotice } from './components/Toast.tsx';
import { buildOfflineSampleBrief } from './data/offlineSamples.ts';
import { useOnlineStatus } from './hooks/useOnlineStatus.ts';
import { requestLiveBrief, verifyUserSession } from './lib/briefClient.ts';
import type { QuotaStatus } from './lib/briefClient.ts';
import { isCountryEliminated, toggleEliminatedCountry } from './lib/briefFormat.ts';
import { auth, signInWithGoogle, signOutUser } from './lib/firebase.ts';
import {
  DEFAULT_PROXY_SETTINGS,
  loadPresets,
  loadSavedBriefs,
  loadTheme,
  saveBriefsList,
  savePresetsList,
  saveTheme,
} from './lib/storage.ts';
import type {
  ActiveTab,
  ConferencePreset,
  PositionBrief,
  ThemeMode,
} from './types/brief.ts';

const NAV_ITEMS: Array<{ id: ActiveTab; label: string }> = [
  { id: 'brief', label: 'Brief' },
  { id: 'prep', label: 'My Prep' },
  { id: 'settings', label: 'Settings' },
];

type AuthState = 'checking' | 'signed_out' | 'signed_in';

export default function App() {
  const isOnline = useOnlineStatus();
  const [activeTab, setActiveTab] = useState<ActiveTab>('brief');
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [savedBriefs, setSavedBriefs] = useState<PositionBrief[]>(() => loadSavedBriefs());
  const [presets, setPresets] = useState<ConferencePreset[]>(() => loadPresets());
  const [activePresetId, setActivePresetId] = useState<string | null>(null);

  // Clean empty inputs — users enter their assignment or tap a Quick Fill example
  const [country, setCountry] = useState('');
  const [committee, setCommittee] = useState('');
  const [agenda, setAgenda] = useState('');
  const [conferenceName, setConferenceName] = useState('');

  // Never auto-load an offline sample brief; start on a clean desk
  const [currentBrief, setCurrentBrief] = useState<PositionBrief | null>(null);
  const [briefCached, setBriefCached] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [rosterFilterOpen, setRosterFilterOpen] = useState(false);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authState, setAuthState] = useState<AuthState>('checking');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);
  const [quota, setQuota] = useState<QuotaStatus | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const briefAnchorRef = useRef<HTMLDivElement | null>(null);

  const showToast = useCallback(
    (message: string, actionLabel?: string, onAction?: () => void) => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({
        id: Date.now(),
        message,
        actionLabel,
        onAction,
      });
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, actionLabel ? 4200 : 2400);
    },
    [],
  );

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const scrollToBriefOnMobile = useCallback(() => {
    if (window.innerWidth < 1024 && briefAnchorRef.current) {
      briefAnchorRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Track Firebase Auth user and fetch quota status from the backend
  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!active) return;
      setAuthUser(user);
      if (!user) {
        setAuthState('signed_out');
        setQuota(null);
        return;
      }

      setAuthError(null);
      if (!navigator.onLine) {
        setAuthState('signed_in');
        return;
      }

      try {
        const token = await user.getIdToken();
        const result = await verifyUserSession(DEFAULT_PROXY_SETTINGS.endpointUrl, token);
        if (!active) return;
        if (result.authorized) {
          setAuthState('signed_in');
          setQuota(result.quota ?? null);
        } else {
          setAuthError(result.message || 'Could not verify your Google account.');
          setAuthState('signed_out');
          setQuota(null);
        }
      } catch {
        if (!active) return;
        // Let signed-in users reach the app shell if offline or temporarily unreachable
        setAuthState('signed_in');
      }
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const getIdToken = useCallback(async () => {
    if (!auth.currentUser) return null;
    try {
      return await auth.currentUser.getIdToken();
    } catch {
      return null;
    }
  }, []);

  const handleSignIn = useCallback(async () => {
    setAuthBusy(true);
    setAuthError(null);
    setErrorMessage(null);
    try {
      const cred = await signInWithGoogle();
      const token = await cred.user.getIdToken(true);
      const check = await verifyUserSession(DEFAULT_PROXY_SETTINGS.endpointUrl, token);
      if (check.authorized) {
        setAuthUser(cred.user);
        setAuthState('signed_in');
        setQuota(check.quota ?? null);
      } else {
        setAuthState('signed_out');
        setAuthError(check.message || 'A verified Google account is required to continue.');
      }
    } catch (err) {
      const code = (err as { code?: string })?.code;
      if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') {
        setAuthError('Could not complete Google sign-in. Allow popups and try again.');
      }
    } finally {
      setAuthBusy(false);
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    setAuthBusy(true);
    try {
      await signOutUser();
      setAuthState('signed_out');
      setQuota(null);
      setAuthError(null);
      setErrorMessage(null);
      setRosterFilterOpen(false);
      setActiveTab('brief');
    } finally {
      setAuthBusy(false);
    }
  }, []);

  // Sync Tailwind dark variant on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // Persist local collections
  useEffect(() => {
    saveBriefsList(savedBriefs);
  }, [savedBriefs]);

  useEffect(() => {
    savePresetsList(presets);
  }, [presets]);

  const isCurrentBriefSaved = useMemo(
    () => (currentBrief ? savedBriefs.some((item) => item.id === currentBrief.id) : false),
    [savedBriefs, currentBrief],
  );

  const activeNavIndex = NAV_ITEMS.findIndex((item) => item.id === activeTab);

  const handleGenerateLive = async () => {
    setErrorMessage(null);
    setIsLoading(true);
    scrollToBriefOnMobile();

    const sameCommitteeAndAgenda =
      currentBrief &&
      currentBrief.committee.trim().toLowerCase() === committee.trim().toLowerCase() &&
      currentBrief.agenda.trim().toLowerCase() === agenda.trim().toLowerCase();

    try {
      const idToken = await getIdToken();
      const { brief, quota: nextQuota, cached } = await requestLiveBrief({
        country,
        agenda,
        committee,
        conferenceName,
        excludedCountries: sameCommitteeAndAgenda ? currentBrief.eliminatedCountries : [],
        proxy: DEFAULT_PROXY_SETTINGS,
        idToken,
      });
      setCurrentBrief(brief);
      setBriefCached(Boolean(cached));
      if (nextQuota) {
        setQuota(nextQuota);
      }
      showToast(
        cached
          ? 'Loaded cached brief (no quota used)'
          : `Live brief ready for ${brief.country}`,
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Unable to reach the brief service. You can retry or load an offline sample brief.',
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadOfflineSample = () => {
    setErrorMessage(null);
    const sample = buildOfflineSampleBrief({
      country: country.trim() || 'France',
      committee: committee.trim() || 'UNSC — United Nations Security Council',
      agenda: agenda.trim() || 'Governance of Lethal Autonomous Weapons Systems (LAWS)',
      conferenceName: conferenceName.trim(),
    });
    setCurrentBrief(sample);
    setBriefCached(false);
    scrollToBriefOnMobile();
    showToast(`Loaded offline sample for ${sample.country}`);
  };

  const handleApplySamplePrompt = (
    nextCountry: string,
    nextCommittee: string,
    nextAgenda: string,
    nextConf: string,
  ) => {
    setCountry(nextCountry);
    setCommittee(nextCommittee);
    setAgenda(nextAgenda);
    setConferenceName(nextConf);
    setActivePresetId(null);
    setErrorMessage(null);
  };

  const handleSaveToPrep = (brief: PositionBrief) => {
    const now = new Date().toISOString();
    const updatedBrief: PositionBrief = { ...brief, updatedAt: now };
    const alreadySaved = savedBriefs.some((item) => item.id === updatedBrief.id);
    setCurrentBrief(updatedBrief);
    setSavedBriefs((prev) => {
      if (alreadySaved) {
        return prev.map((item) => (item.id === updatedBrief.id ? updatedBrief : item));
      }
      return [updatedBrief, ...prev];
    });
    showToast(alreadySaved ? 'Updated in My Prep' : 'Saved to My Prep');
  };

  const applyEliminatedList = useCallback((nextEliminated: string[]) => {
    const now = new Date().toISOString();
    setCurrentBrief((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, eliminatedCountries: nextEliminated, updatedAt: now };
      setSavedBriefs((saved) =>
        saved.some((item) => item.id === updated.id)
          ? saved.map((item) => (item.id === updated.id ? updated : item))
          : saved,
      );
      return updated;
    });
  }, []);

  const handleToggleEliminateCountry = (targetCountry: string) => {
    if (!currentBrief) return;
    const previousEliminated = currentBrief.eliminatedCountries;
    const wasEliminated = isCountryEliminated(targetCountry, previousEliminated);
    const nextEliminated = toggleEliminatedCountry(previousEliminated, targetCountry);
    applyEliminatedList(nextEliminated);

    if (!rosterFilterOpen) {
      showToast(
        wasEliminated
          ? `Restored ${targetCountry}`
          : `Removed ${targetCountry} (not present)`,
        'Undo',
        () => applyEliminatedList(previousEliminated),
      );
    }
  };

  const handleRestoreAllCountries = () => {
    if (!currentBrief) return;
    const previousEliminated = currentBrief.eliminatedCountries;
    if (previousEliminated.length === 0) return;
    applyEliminatedList([]);
    showToast('Restored all countries', 'Undo', () => applyEliminatedList(previousEliminated));
  };

  const handleSavePreset = (name: string) => {
    const preset: ConferencePreset = {
      id: `preset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      committee: committee.trim(),
      agenda: agenda.trim(),
      defaultCountry: country.trim() || undefined,
      absentCountries: currentBrief?.eliminatedCountries ?? [],
      updatedAt: new Date().toISOString(),
    };
    setPresets((prev) => [preset, ...prev]);
    setActivePresetId(preset.id);
    showToast(`Saved preset “${name}”`);
  };

  const handleApplyPreset = (preset: ConferencePreset) => {
    setActivePresetId(preset.id);
    setCommittee(preset.committee);
    setAgenda(preset.agenda);
    setConferenceName(preset.name);
    if (preset.defaultCountry) {
      setCountry(preset.defaultCountry);
    }
    setErrorMessage(null);
    showToast(`Applied preset “${preset.name}”`);
  };

  const handleDeletePreset = (id: string) => {
    setPresets((prev) => prev.filter((item) => item.id !== id));
    if (activePresetId === id) setActivePresetId(null);
    showToast('Deleted conference preset');
  };

  const handleOpenSavedBrief = (brief: PositionBrief) => {
    setCurrentBrief(brief);
    setBriefCached(false);
    setCountry(brief.country);
    setCommittee(brief.committee);
    setAgenda(brief.agenda);
    setConferenceName(brief.conferenceName ?? '');
    setErrorMessage(null);
    setActiveTab('brief');
  };

  const handleDeleteSavedBrief = (id: string) => {
    const removed = savedBriefs.find((item) => item.id === id);
    setSavedBriefs((prev) => prev.filter((item) => item.id !== id));
    if (removed) {
      showToast(`Deleted ${removed.country} brief`, 'Undo', () => {
        setSavedBriefs((prev) => [removed, ...prev]);
      });
    }
  };

  const handleNewBriefFocus = () => {
    setActiveTab('brief');
    setErrorMessage(null);
    window.setTimeout(() => {
      document.getElementById('muner-country')?.focus();
    }, 80);
  };

  if (authState === 'checking') {
    return (
      <div className="min-h-dvh flex flex-col items-center justify-center gap-3 bg-canvas text-ink px-5">
        <div className="inline-flex items-baseline gap-2">
          <span className="font-mono text-xl font-bold tracking-tight text-ink">MUNer</span>
          <span className="font-mono text-[11px] font-normal text-ink-soft">
            by monospace
          </span>
        </div>
        <Loader2 className="w-5 h-5 animate-spin text-accent" aria-label="Loading" />
      </div>
    );
  }

  if (authState === 'signed_out') {
    return (
      <SignInScreen
        authBusy={authBusy}
        errorMessage={authError}
        onSignIn={handleSignIn}
      />
    );
  }

  return (
    <div className="min-h-dvh flex flex-col bg-canvas text-ink">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 h-14 bg-surface/90 backdrop-blur-md border-b border-hairline">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-8">
          {/* Zone 1: MUNer by monospace typographic lockup */}
          <button
            type="button"
            onClick={() => setActiveTab('brief')}
            className="tap-press inline-flex items-baseline gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          >
            <span className="font-mono text-lg font-bold tracking-tight text-ink">MUNer</span>
            <span className="font-mono text-[11px] font-normal text-ink-soft">
              by monospace
            </span>
          </button>

          {/* Zone 2: Clean single-line text nav links with smooth sliding indicator (desktop) */}
          <nav
            aria-label="Primary"
            className="hidden md:grid grid-cols-3 relative h-full items-center w-[264px]"
          >
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`h-full text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${
                  activeTab === item.id
                    ? 'text-accent'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {item.label}
              </button>
            ))}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0 left-0 h-[2px] w-1/3 flex justify-center transition-transform duration-250 ease-[cubic-bezier(0.2,0,0,1)]"
              style={{ transform: `translateX(${Math.max(0, activeNavIndex) * 100}%)` }}
            >
              <span className="h-full w-12 rounded-full bg-accent" />
            </span>
          </nav>

          {/* Zone 3: Single primary action */}
          <button
            type="button"
            onClick={handleNewBriefFocus}
            className="tap-press h-9 px-4.5 rounded-full bg-accent text-accent-ink text-xs font-semibold hover:opacity-95 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            New Brief
          </button>
        </div>
      </header>

      <OfflineBanner />

      {/* Main Content Canvas */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-12">
        {activeTab === 'brief' && (
          <div className="grid grid-cols-1 lg:grid-cols-[360px_minmax(0,1fr)] gap-6 items-start animate-view-enter">
            <div className="lg:sticky lg:top-20">
              <BriefComposer
                country={country}
                agenda={agenda}
                committee={committee}
                conferenceName={conferenceName}
                presets={presets}
                activePresetId={activePresetId}
                isLoading={isLoading}
                isOnline={isOnline}
                quota={quota}
                onChangeCountry={(val) => {
                  setCountry(val);
                  if (errorMessage) setErrorMessage(null);
                }}
                onChangeAgenda={(val) => {
                  setAgenda(val);
                  if (errorMessage) setErrorMessage(null);
                }}
                onChangeCommittee={(val) => {
                  setCommittee(val);
                  if (errorMessage) setErrorMessage(null);
                }}
                onChangeConferenceName={setConferenceName}
                onGenerateLive={handleGenerateLive}
                onLoadOfflineSample={handleLoadOfflineSample}
                onApplyPreset={handleApplyPreset}
                onSavePreset={handleSavePreset}
                onDeletePreset={handleDeletePreset}
                onApplySamplePrompt={handleApplySamplePrompt}
              />
            </div>

            <div ref={briefAnchorRef} className="space-y-4 min-w-0 scroll-mt-20">
              {errorMessage && (
                <div
                  role="alert"
                  className="animate-section-in bg-danger-soft border border-danger/25 rounded-3xl p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5 text-sm text-danger leading-relaxed">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{errorMessage}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleLoadOfflineSample}
                    className="tap-press h-9 px-4 rounded-full bg-surface border border-danger/30 text-xs font-semibold text-ink hover:bg-surface-subtle whitespace-nowrap shrink-0 self-start sm:self-center cursor-pointer"
                  >
                    Load Offline Sample
                  </button>
                </div>
              )}

              <BriefDocument
                brief={currentBrief}
                briefCached={briefCached}
                isSaved={isCurrentBriefSaved}
                isLoading={isLoading}
                onSaveToPrep={handleSaveToPrep}
                onToggleEliminateCountry={handleToggleEliminateCountry}
                onRestoreAllCountries={handleRestoreAllCountries}
                onOpenRosterFilter={() => {
                  if (currentBrief) setRosterFilterOpen(true);
                }}
                onCopied={(label) => showToast(label)}
              />
            </div>
          </div>
        )}

        {activeTab === 'prep' && (
          <MyPrepView
            briefs={savedBriefs}
            activeBriefId={currentBrief?.id ?? null}
            onOpenBrief={handleOpenSavedBrief}
            onDeleteBrief={handleDeleteSavedBrief}
            onStartNewBrief={() => setActiveTab('brief')}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            theme={theme}
            presets={presets}
            userEmail={authUser?.email ?? null}
            quota={quota}
            authBusy={authBusy}
            onSignOut={handleSignOut}
            onChangeTheme={setTheme}
            onDeletePreset={handleDeletePreset}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation Bar (Material 3 active capsule indicator, <=15% sticky cap) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-surface/95 backdrop-blur-md border-t border-hairline pb-safe"
      >
        <div className="grid grid-cols-3 h-15 items-center relative">
          {([
            { id: 'brief', label: 'Brief', Icon: FileText },
            { id: 'prep', label: 'My Prep', Icon: Bookmark },
            { id: 'settings', label: 'Settings', Icon: Settings },
          ] as const).map(({ id, label, Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className="tap-press flex flex-col items-center justify-center gap-0.5 min-h-[44px] cursor-pointer"
              >
                <span
                  className={`flex items-center justify-center h-7 w-12 rounded-full transition-all duration-200 ease-[cubic-bezier(0.2,0,0,1)] ${
                    isActive ? 'bg-accent-soft text-accent scale-100' : 'text-ink-muted scale-95'
                  }`}
                >
                  <Icon className="w-4.5 h-4.5" aria-hidden="true" />
                </span>
                <span
                  className={`text-[11px] font-medium transition-colors duration-200 ${
                    isActive ? 'text-accent' : 'text-ink-muted'
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {currentBrief && (
        <RosterFilterSheet
          open={rosterFilterOpen}
          brief={currentBrief}
          onClose={() => setRosterFilterOpen(false)}
          onToggleEliminateCountry={handleToggleEliminateCountry}
          onRestoreAll={handleRestoreAllCountries}
        />
      )}

      <Toast notice={toast} onDismiss={dismissToast} />
    </div>
  );
}
