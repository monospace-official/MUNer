import { useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  Check,
  Copy,
  Filter,
  RotateCcw,
  UserMinus,
} from 'lucide-react';
import {
  collectBriefCountries,
  formatBriefAsPlainText,
  isCountryEliminated,
} from '../lib/briefFormat.ts';
import type { PositionBrief } from '../types/brief.ts';

interface BriefDocumentProps {
  brief: PositionBrief | null;
  briefCached?: boolean;
  isSaved: boolean;
  isLoading?: boolean;
  onSaveToPrep: (brief: PositionBrief) => void;
  onToggleEliminateCountry: (country: string) => void;
  onRestoreAllCountries: () => void;
  onOpenRosterFilter: () => void;
  onCopied?: (label: string) => void;
}

const BRIEF_SECTIONS_PREVIEW = [
  'Stance Summary',
  'Core Priorities & Red Lines',
  'Policies & Past Actions',
  'Natural Allies / Blocs',
  'Likely Tensions / Voting Angles',
  'One-line Opening Framing',
];

export function BriefDocument({
  brief,
  briefCached = false,
  isSaved,
  isLoading = false,
  onSaveToPrep,
  onToggleEliminateCountry,
  onRestoreAllCountries,
  onOpenRosterFilter,
  onCopied,
}: BriefDocumentProps) {
  const [copiedFull, setCopiedFull] = useState(false);
  const [copiedOpening, setCopiedOpening] = useState(false);

  const allCountries = useMemo(() => (brief ? collectBriefCountries(brief) : []), [brief]);
  const eliminatedCount = brief ? brief.eliminatedCountries.length : 0;

  const visibleTensions = useMemo(
    () =>
      brief
        ? brief.content.likelyTensions.filter(
            (entry) => !isCountryEliminated(entry.country, brief.eliminatedCountries),
          )
        : [],
    [brief],
  );

  const prioritiesCount = brief
    ? brief.content.corePrioritiesAndRedLines.filter((item) => item.kind === 'priority').length
    : 0;
  const redLinesCount = brief ? brief.content.corePrioritiesAndRedLines.length - prioritiesCount : 0;

  const handleCopyFull = async () => {
    if (!brief) return;
    const formatted = formatBriefAsPlainText(brief);
    try {
      await navigator.clipboard.writeText(formatted);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = formatted;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedFull(true);
    onCopied?.('Copied full brief to clipboard');
    window.setTimeout(() => setCopiedFull(false), 1800);
  };

  const handleCopyOpening = async () => {
    if (!brief) return;
    const text = brief.content.openingFraming;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedOpening(true);
    onCopied?.('Copied opening framing line');
    window.setTimeout(() => setCopiedOpening(false), 1800);
  };

  if (isLoading) {
    return (
      <article
        aria-label="Generating position brief"
        aria-busy="true"
        className="bg-surface border border-hairline rounded-3xl overflow-hidden animate-view-enter"
      >
        <div className="px-5 sm:px-8 pt-6 pb-5 border-b border-hairline space-y-3">
          <div className="h-3.5 w-48 rounded-full bg-surface-subtle animate-skeleton" />
          <div className="h-8 w-44 rounded-xl bg-surface-subtle animate-skeleton" />
          <div className="h-4 w-3/4 rounded-full bg-surface-subtle animate-skeleton" />
          <div className="pt-2 flex flex-wrap gap-2.5">
            <div className="h-11 w-32 rounded-full bg-surface-subtle animate-skeleton" />
            <div className="h-11 w-36 rounded-full bg-surface-subtle animate-skeleton" />
            <div className="h-11 w-36 rounded-full bg-surface-subtle animate-skeleton" />
          </div>
        </div>
        <div className="divide-y divide-hairline">
          {[0, 1, 2].map((sectionIdx) => (
            <div key={sectionIdx} className="px-5 sm:px-8 py-6 space-y-3">
              <div className="h-5 w-44 rounded-md bg-surface-subtle animate-skeleton" />
              <div className="h-4 w-full rounded-md bg-surface-subtle animate-skeleton" />
              <div className="h-4 w-11/12 rounded-md bg-surface-subtle animate-skeleton" />
              <div className="h-4 w-4/5 rounded-md bg-surface-subtle animate-skeleton" />
            </div>
          ))}
        </div>
      </article>
    );
  }

  if (!brief) {
    return (
      <section
        aria-label="Ready for your brief"
        className="bg-surface border border-hairline rounded-3xl px-6 sm:px-8 py-10 sm:py-12 animate-view-enter"
      >
        <div className="max-w-lg">
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-ink">
            Ready for your brief
          </h2>
          <p className="text-sm text-ink-muted mt-2 leading-relaxed">
            Enter your country, committee, and agenda on the left, then tap{' '}
            <span className="font-semibold text-ink">Generate Brief</span> to build your live 6-section sheet.
          </p>

          <ol className="mt-6 border-t border-hairline divide-y divide-hairline">
            {BRIEF_SECTIONS_PREVIEW.map((title, idx) => (
              <li key={title} className="py-3 flex items-baseline gap-3 text-sm text-ink-muted">
                <span className="font-mono text-xs text-ink-soft tabular-nums w-4 text-right shrink-0">
                  {idx + 1}
                </span>
                <span>{title}</span>
              </li>
            ))}
          </ol>

          <p className="mt-5 text-xs text-ink-soft leading-relaxed">
            Save generated briefs to <span className="font-medium text-ink-muted">My Prep</span> so they stay accessible offline on this device.
          </p>
        </div>
      </section>
    );
  }

  const isOffline = brief.source.mode === 'offline_sample';

  return (
    <article
      key={brief.id}
      aria-label="Position Brief"
      className="bg-surface border border-hairline rounded-3xl overflow-hidden animate-view-enter"
    >
      {/* Clean editorial header — zero pill sandwiches */}
      <header className="px-5 sm:px-8 pt-6 pb-5 border-b border-hairline">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs mb-2">
          <span
            className={`font-semibold ${
              isOffline ? 'text-amber' : 'text-sage'
            }`}
          >
            {isOffline ? 'Offline Sample Brief' : 'Live AI Brief'}
          </span>
          {!isOffline && briefCached && (
            <>
              <span className="text-ink-soft" aria-hidden="true">·</span>
              <span className="text-ink-soft">Cached</span>
            </>
          )}
          <span className="text-ink-soft" aria-hidden="true">·</span>
          <span className="text-ink-muted">{brief.committee}</span>
          {brief.conferenceName && (
            <>
              <span className="text-ink-soft" aria-hidden="true">·</span>
              <span className="text-ink-muted">{brief.conferenceName}</span>
            </>
          )}
        </div>

        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink text-balance">
          {brief.country}
        </h2>
        <p className="text-sm sm:text-[15px] text-ink-muted mt-1.5 leading-relaxed max-w-[65ch]">
          {brief.agenda}
        </p>

        {/* Action row */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleCopyFull}
            className="tap-press inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full bg-accent text-accent-ink text-sm font-semibold hover:opacity-95 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {copiedFull ? (
              <>
                <Check className="w-4 h-4 animate-chip-in" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                Copy Brief
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onSaveToPrep(brief)}
            className={`tap-press inline-flex items-center justify-center gap-2 h-11 px-5 rounded-full border text-sm font-medium cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
              isSaved
                ? 'bg-sage-soft border-sage/30 text-sage'
                : 'bg-surface border-hairline text-ink hover:bg-surface-subtle'
            }`}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className="w-4 h-4 animate-chip-in" aria-hidden="true" />
                Saved to My Prep
              </>
            ) : (
              <>
                <Bookmark className="w-4 h-4" aria-hidden="true" />
                Save to My Prep
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenRosterFilter}
            className="tap-press inline-flex items-center justify-center gap-2 h-11 px-4.5 rounded-full bg-surface-subtle text-ink text-sm font-medium hover:bg-hairline/60 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Filter className="w-4 h-4 text-ink-muted" aria-hidden="true" />
            Filter Countries
            {eliminatedCount > 0 && (
              <span className="font-mono text-xs text-ink-muted tabular-nums">
                ({eliminatedCount})
              </span>
            )}
          </button>
        </div>

        {isOffline && (
          <p className="mt-4 text-xs text-amber bg-amber-soft rounded-2xl px-4 py-3 leading-relaxed">
            Offline Sample Brief — runs completely on your device with no account or internet required.
          </p>
        )}
      </header>

      {/* Strictly 6 scannable sections */}
      <div className="divide-y divide-hairline">
        {/* 1. Stance Summary */}
        <section style={{ animationDelay: '30ms' }} className="px-5 sm:px-8 py-6 animate-section-in">
          <div className="flex items-baseline justify-between gap-4 mb-3">
            <h3 className="text-base font-semibold text-ink">
              1. Stance Summary
            </h3>
            <span className="text-xs text-ink-soft tabular-nums shrink-0">
              {brief.content.stanceSummary.length} lines
            </span>
          </div>
          <ul className="space-y-2.5 max-w-[70ch]">
            {brief.content.stanceSummary.map((line, index) => (
              <li
                key={index}
                className="font-serif text-[15px] sm:text-base leading-relaxed text-ink flex gap-3"
              >
                <span className="font-mono text-xs text-ink-soft tabular-nums pt-1 shrink-0 w-4 text-right">
                  {index + 1}
                </span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 2. Core Priorities & Red Lines */}
        <section style={{ animationDelay: '65ms' }} className="px-5 sm:px-8 py-6 animate-section-in">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3.5">
            <h3 className="text-base font-semibold text-ink">
              2. Core Priorities &amp; Red Lines
            </h3>
            <span className="text-xs text-ink-soft tabular-nums">
              {prioritiesCount} priorities · {redLinesCount} red lines
            </span>
          </div>
          <ul className="space-y-3">
            {brief.content.corePrioritiesAndRedLines.map((item, index) => {
              const isRedLine = item.kind === 'red_line';
              return (
                <li
                  key={index}
                  className="grid grid-cols-1 sm:grid-cols-[88px_1fr] gap-1 sm:gap-4 items-baseline text-sm leading-relaxed"
                >
                  <span
                    className={`text-xs font-semibold whitespace-nowrap ${
                      isRedLine ? 'text-danger' : 'text-sage'
                    }`}
                  >
                    {isRedLine ? 'Red Line' : 'Priority'}
                  </span>
                  <span className="text-ink max-w-[68ch]">{item.text}</span>
                </li>
              );
            })}
          </ul>
        </section>

        {/* 3. Policies & Past Actions */}
        {(brief.content.policiesAndActions?.length ?? 0) > 0 && (
          <section style={{ animationDelay: '95ms' }} className="px-5 sm:px-8 py-6 animate-section-in">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3.5">
              <h3 className="text-base font-semibold text-ink">
                3. Policies &amp; Past Actions
              </h3>
              <span className="text-xs text-ink-soft tabular-nums">
                {brief.content.policiesAndActions?.length ?? 0} actions
              </span>
            </div>
            <ul className="space-y-3.5">
              {(brief.content.policiesAndActions ?? []).map((item, index) => {
                const stanceLabel =
                  item.stance === 'for'
                    ? 'For'
                    : item.stance === 'against'
                      ? 'Against'
                      : 'Mixed';
                const stanceColor =
                  item.stance === 'for'
                    ? 'text-sage'
                    : item.stance === 'against'
                      ? 'text-danger'
                      : 'text-amber';

                return (
                  <li
                    key={index}
                    className="grid grid-cols-1 sm:grid-cols-[88px_1fr] gap-1 sm:gap-4 items-baseline text-sm leading-relaxed"
                  >
                    <span className={`text-xs font-semibold whitespace-nowrap ${stanceColor}`}>
                      {stanceLabel}
                    </span>
                    <div className="max-w-[68ch] space-y-0.5">
                      <p className="font-semibold text-ink">{item.title}</p>
                      <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
                        {item.detail}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* 4. Natural Allies / Blocs */}
        <section style={{ animationDelay: '125ms' }} className="px-5 sm:px-8 py-6 animate-section-in">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
            <h3 className="text-base font-semibold text-ink">
              4. Natural Allies / Blocs
            </h3>
            <span className="text-xs text-ink-soft">
              Tap a country to eliminate if absent
            </span>
          </div>

          <div className="mt-4 space-y-5">
            {brief.content.naturalAllies.map((group, idx) => {
              const presentCountries = group.countries.filter(
                (c) => !isCountryEliminated(c, brief.eliminatedCountries),
              );
              const removedInGroup = group.countries.filter((c) =>
                isCountryEliminated(c, brief.eliminatedCountries),
              );

              return (
                <div key={idx} className="space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="text-sm font-semibold text-ink">{group.bloc}</h4>
                    <span className="text-xs text-ink-soft tabular-nums">
                      {presentCountries.length} present
                      {removedInGroup.length > 0 ? ` · ${removedInGroup.length} absent` : ''}
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-ink-muted leading-relaxed max-w-[68ch]">
                    {group.angle}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {presentCountries.map((countryName) => (
                      <button
                        key={countryName}
                        type="button"
                        onClick={() => onToggleEliminateCountry(countryName)}
                        title={`Remove ${countryName} (not in committee)`}
                        className="tap-press animate-chip-in inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full border border-hairline bg-surface text-xs font-medium text-ink hover:border-danger/50 hover:text-danger hover:bg-danger-soft cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <span>{countryName}</span>
                        <UserMinus className="w-3.5 h-3.5 text-ink-soft" aria-hidden="true" />
                      </button>
                    ))}
                    {presentCountries.length === 0 && (
                      <span className="text-xs text-ink-soft italic py-1">
                        All listed countries in this bloc are marked absent.
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. Likely Tensions / Voting Angles */}
        <section style={{ animationDelay: '155ms' }} className="px-5 sm:px-8 py-6 animate-section-in">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
            <h3 className="text-base font-semibold text-ink">
              5. Likely Tensions / Voting Angles
            </h3>
            <span className="text-xs text-ink-soft tabular-nums">
              {visibleTensions.length} of {brief.content.likelyTensions.length} active
            </span>
          </div>

          {visibleTensions.length === 0 ? (
            <p className="mt-4 text-sm text-ink-muted">
              All listed opposing countries have been eliminated from this committee roster.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-hairline">
              {visibleTensions.map((entry) => (
                <div
                  key={entry.country}
                  className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="space-y-1 max-w-[65ch]">
                    <div className="text-sm font-semibold text-ink">
                      {entry.country}
                    </div>
                    <p className="text-sm text-ink-muted leading-relaxed">
                      {entry.tension}
                    </p>
                    <p className="text-xs text-ink-soft leading-relaxed">
                      <span className="font-medium text-ink">Voting angle:</span>{' '}
                      {entry.votingAngle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleEliminateCountry(entry.country)}
                    className="tap-press self-start inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 rounded-full border border-hairline text-xs font-medium text-ink-muted hover:text-danger hover:border-danger/50 hover:bg-danger-soft whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    aria-label={`Eliminate ${entry.country} from committee`}
                  >
                    <UserMinus className="w-3.5 h-3.5" aria-hidden="true" />
                    Not present
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Shared absent countries recovery tray */}
          {eliminatedCount > 0 && (
            <div className="mt-5 p-4 rounded-2xl bg-surface-subtle animate-section-in">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <span className="text-xs font-medium text-ink-muted tabular-nums">
                  Eliminated from committee ({eliminatedCount} of {Math.max(allCountries.length, eliminatedCount)})
                </span>
                <button
                  type="button"
                  onClick={onRestoreAllCountries}
                  className="tap-press inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline cursor-pointer min-h-[32px] px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  Restore all
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {brief.eliminatedCountries.map((countryName) => (
                  <button
                    key={countryName}
                    type="button"
                    onClick={() => onToggleEliminateCountry(countryName)}
                    className="tap-press animate-chip-in inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1 rounded-full bg-surface border border-hairline text-xs text-ink-muted hover:text-ink hover:border-accent/40 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    title={`Restore ${countryName}`}
                  >
                    <span className="line-through">{countryName}</span>
                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* 6. One-line Opening Framing */}
        <section style={{ animationDelay: '185ms' }} className="px-5 sm:px-8 py-6 bg-surface-subtle/50 animate-section-in">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h3 className="text-base font-semibold text-ink">
              6. One-line Opening Framing
            </h3>
            <button
              type="button"
              onClick={handleCopyOpening}
              className="tap-press inline-flex items-center gap-1.5 min-h-[36px] px-3.5 rounded-full text-xs font-medium text-accent hover:bg-accent-soft whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {copiedOpening ? (
                <>
                  <Check className="w-3.5 h-3.5 animate-chip-in" aria-hidden="true" />
                  Copied line
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  Copy line
                </>
              )}
            </button>
          </div>
          <blockquote className="font-serif italic text-lg sm:text-xl leading-relaxed text-ink max-w-[62ch]">
            “{brief.content.openingFraming}”
          </blockquote>
        </section>
      </div>
    </article>
  );
}
