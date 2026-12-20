import { useState } from 'react';
import { BookmarkPlus, FileText, Loader2, Trash2 } from 'lucide-react';
import { COMMITTEES, SAMPLE_PROMPTS, UN_COUNTRIES } from '../data/catalog.ts';
import type { QuotaStatus } from '../lib/briefClient.ts';
import type { ConferencePreset } from '../types/brief.ts';

interface BriefComposerProps {
  country: string;
  agenda: string;
  committee: string;
  conferenceName: string;
  presets: ConferencePreset[];
  activePresetId: string | null;
  isLoading: boolean;
  isOnline?: boolean;
  quota?: QuotaStatus | null;
  onChangeCountry: (val: string) => void;
  onChangeAgenda: (val: string) => void;
  onChangeCommittee: (val: string) => void;
  onChangeConferenceName: (val: string) => void;
  onGenerateLive: () => void;
  onLoadOfflineSample: () => void;
  onApplyPreset: (preset: ConferencePreset) => void;
  onSavePreset: (name: string) => void;
  onDeletePreset: (id: string) => void;
  onApplySamplePrompt: (country: string, committee: string, agenda: string, conferenceName: string) => void;
}

export function BriefComposer({
  country,
  agenda,
  committee,
  conferenceName,
  presets,
  activePresetId,
  isLoading,
  isOnline = true,
  quota = null,
  onChangeCountry,
  onChangeAgenda,
  onChangeCommittee,
  onChangeConferenceName,
  onGenerateLive,
  onLoadOfflineSample,
  onApplyPreset,
  onSavePreset,
  onDeletePreset,
  onApplySamplePrompt,
}: BriefComposerProps) {
  const [showSavePreset, setShowSavePreset] = useState(false);
  const [presetTitle, setPresetTitle] = useState('');

  const canSubmit = country.trim().length > 0 && agenda.trim().length > 0 && committee.trim().length > 0;
  const atDailyLimit = Boolean(quota && !quota.exempt && quota.remaining <= 0);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || isLoading || !isOnline) return;
    onGenerateLive();
  };

  const handleConfirmSavePreset = () => {
    const trimmed = presetTitle.trim() || conferenceName.trim() || `${committee.split('—')[0].trim()} Preset`;
    if (!committee.trim() || !agenda.trim()) return;
    onSavePreset(trimmed);
    setPresetTitle('');
    setShowSavePreset(false);
  };

  return (
    <section
      aria-label="Brief Generator"
      className="bg-surface border border-hairline rounded-3xl p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-3 mb-5">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-ink">
            Position Brief Input
          </h1>
          <p className="text-xs text-ink-muted mt-1 leading-relaxed">
            Country, agenda, and committee generate a scannable 6-section brief.
          </p>
        </div>
      </div>

      {/* Optional Saved Conference Preset bar */}
      <div className="mb-5 pb-5 border-b border-hairline">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span className="text-xs font-medium text-ink-muted">
            Conference preset (optional)
          </span>
          <button
            type="button"
            onClick={() => {
              setPresetTitle(conferenceName || '');
              setShowSavePreset((prev) => !prev);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline whitespace-nowrap shrink-0 min-h-[32px] px-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded"
          >
            <BookmarkPlus className="w-3.5 h-3.5" aria-hidden="true" />
            Save preset
          </button>
        </div>

        {showSavePreset && (
          <div className="mb-3 p-3.5 rounded-2xl bg-surface-subtle space-y-2.5 animate-section-in">
            <input
              type="text"
              value={presetTitle}
              onChange={(e) => setPresetTitle(e.target.value)}
              placeholder="Preset name (e.g. HMUN 2027 UNSC)"
              aria-label="Preset name"
              className="w-full h-10 px-4 rounded-2xl bg-surface border border-hairline text-sm text-ink placeholder:text-ink-soft transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowSavePreset(false)}
                className="tap-press px-3.5 py-1.5 text-xs font-medium text-ink-muted hover:text-ink rounded-full min-h-[36px] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSavePreset}
                disabled={!committee.trim() || !agenda.trim()}
                className="tap-press px-4 py-1.5 text-xs font-semibold bg-accent text-accent-ink rounded-full disabled:opacity-45 min-h-[36px] cursor-pointer"
              >
                Save conference preset
              </button>
            </div>
          </div>
        )}

        {presets.length === 0 ? (
          <p className="text-xs text-ink-soft">
            No saved presets yet. Fill in a committee and agenda to reuse it across sessions.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {presets.map((preset) => {
              const isActive = activePresetId === preset.id;
              return (
                <div
                  key={preset.id}
                  className={`animate-chip-in inline-flex items-center rounded-full border text-xs transition-colors duration-150 ${
                    isActive
                      ? 'bg-accent-soft border-accent/40 text-accent'
                      : 'bg-surface-subtle border-transparent text-ink hover:border-hairline'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onApplyPreset(preset)}
                    className="tap-press pl-3.5 pr-2 py-2 font-medium truncate max-w-[190px] min-h-[36px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-l-full"
                    title={`${preset.name} — ${preset.committee}`}
                  >
                    {preset.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeletePreset(preset.id)}
                    aria-label={`Delete preset ${preset.name}`}
                    className="tap-press pr-2.5 pl-1 py-2 text-ink-soft hover:text-danger min-h-[36px] flex items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-r-full"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Main inputs */}
      <form onSubmit={handleFormSubmit} className="space-y-4">
        <div>
          <label htmlFor="muner-country" className="block text-xs font-medium text-ink mb-1.5">
            Country
          </label>
          <input
            id="muner-country"
            type="text"
            list="muner-countries-list"
            value={country}
            onChange={(e) => onChangeCountry(e.target.value)}
            placeholder="e.g. France"
            autoComplete="off"
            required
            className="w-full h-11 px-3.5 rounded-2xl bg-surface border border-hairline text-sm text-ink placeholder:text-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
          <datalist id="muner-countries-list">
            {UN_COUNTRIES.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        </div>

        <div>
          <label htmlFor="muner-committee" className="block text-xs font-medium text-ink mb-1.5">
            Committee
          </label>
          <input
            id="muner-committee"
            type="text"
            list="muner-committees-list"
            value={committee}
            onChange={(e) => onChangeCommittee(e.target.value)}
            placeholder="e.g. UNSC — United Nations Security Council"
            autoComplete="off"
            required
            className="w-full h-11 px-3.5 rounded-2xl bg-surface border border-hairline text-sm text-ink placeholder:text-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
          <datalist id="muner-committees-list">
            {COMMITTEES.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        </div>

        <div>
          <label htmlFor="muner-agenda" className="block text-xs font-medium text-ink mb-1.5">
            Agenda
          </label>
          <textarea
            id="muner-agenda"
            rows={2}
            value={agenda}
            onChange={(e) => onChangeAgenda(e.target.value)}
            placeholder="e.g. Governance of Lethal Autonomous Weapons Systems (LAWS)"
            required
            className="w-full px-3.5 py-2.5 rounded-2xl bg-surface border border-hairline text-sm text-ink placeholder:text-ink-soft resize-none leading-relaxed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </div>

        <div>
          <label htmlFor="muner-conference" className="block text-xs font-medium text-ink-muted mb-1.5">
            Conference name (optional)
          </label>
          <input
            id="muner-conference"
            type="text"
            value={conferenceName}
            onChange={(e) => onChangeConferenceName(e.target.value)}
            placeholder="e.g. Geneva Collegiate MUN"
            className="w-full h-10 px-3.5 rounded-2xl bg-surface border border-hairline text-sm text-ink placeholder:text-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </div>

        <div className="pt-2 space-y-2.5">
          <button
            type="submit"
            disabled={!canSubmit || isLoading || !isOnline}
            className="tap-press w-full h-12 px-6 rounded-full bg-accent text-accent-ink text-sm font-semibold inline-flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-45 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                Generating brief…
              </>
            ) : !isOnline ? (
              'Offline — reconnect to generate'
            ) : (
              'Generate Brief'
            )}
          </button>

          {!isOnline ? (
            <button
              type="button"
              onClick={onLoadOfflineSample}
              disabled={isLoading}
              className="tap-press w-full h-11 px-5 rounded-full bg-surface-subtle text-ink text-sm font-medium inline-flex items-center justify-center gap-2 hover:border-hairline border border-transparent hover:bg-hairline/50 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <FileText className="w-4 h-4 text-ink-muted" aria-hidden="true" />
              Load Offline Sample Brief
            </button>
          ) : (
            quota && (
              <p
                className={`text-[11px] leading-relaxed text-center tabular-nums ${
                  atDailyLimit ? 'text-amber' : 'text-ink-soft'
                }`}
              >
                {quota.exempt
                  ? 'Unlimited live briefs on this account · cached topics are instant'
                  : atDailyLimit
                    ? `Daily limit reached (${quota.limit}/${quota.limit}) · cached topics are still free`
                    : `${quota.remaining} of ${quota.limit} live briefs left today · cached topics are free`}
              </p>
            )
          )}
        </div>
      </form>

      {/* Quick fill examples */}
      <div className="mt-5 pt-4 border-t border-hairline">
        <p className="text-xs font-medium text-ink-muted mb-2">Quick fill examples</p>
        <div className="flex flex-col gap-1">
          {SAMPLE_PROMPTS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() =>
                onApplySamplePrompt(item.country, item.committee, item.agenda, item.conferenceName)
              }
              className="tap-press text-left text-xs text-ink-muted hover:text-accent py-1.5 px-3 -mx-3 rounded-full hover:bg-accent-soft truncate cursor-pointer min-h-[36px] flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
