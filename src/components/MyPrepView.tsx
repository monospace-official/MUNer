import { useMemo, useState } from 'react';
import { ArrowUpRight, Check, Copy, Search, Trash2 } from 'lucide-react';
import { formatBriefAsPlainText } from '../lib/briefFormat.ts';
import type { PositionBrief } from '../types/brief.ts';

interface MyPrepViewProps {
  briefs: PositionBrief[];
  activeBriefId: string | null;
  onOpenBrief: (brief: PositionBrief) => void;
  onDeleteBrief: (id: string) => void;
  onStartNewBrief: () => void;
}

function formatSavedDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

export function MyPrepView({
  briefs,
  activeBriefId,
  onOpenBrief,
  onDeleteBrief,
  onStartNewBrief,
}: MyPrepViewProps) {
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return briefs;
    return briefs.filter(
      (b) =>
        b.country.toLowerCase().includes(q) ||
        b.committee.toLowerCase().includes(q) ||
        b.agenda.toLowerCase().includes(q) ||
        (b.conferenceName ?? '').toLowerCase().includes(q),
    );
  }, [briefs, query]);

  const handleCopy = async (brief: PositionBrief) => {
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
    setCopiedId(brief.id);
    window.setTimeout(() => setCopiedId((prev) => (prev === brief.id ? null : prev)), 1600);
  };

  return (
    <section aria-label="My Prep" className="max-w-4xl mx-auto space-y-6 animate-view-enter">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">My Prep</h1>
          <p className="text-sm text-ink-muted mt-1">
            Saved briefs stay available locally on this device with your eliminated-country filters intact.
          </p>
        </div>
        <span className="text-xs text-ink-soft tabular-nums shrink-0">
          {briefs.length} {briefs.length === 1 ? 'brief saved' : 'briefs saved'}
        </span>
      </div>

      {briefs.length > 0 && (
        <div className="relative">
          <Search
            className="w-4 h-4 text-ink-soft absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by country, committee, agenda, or conference…"
            aria-label="Filter saved briefs"
            className="w-full h-11 pl-10 pr-4 rounded-2xl bg-surface border border-hairline text-sm text-ink placeholder:text-ink-soft transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          />
        </div>
      )}

      {briefs.length === 0 ? (
        <div className="bg-surface border border-hairline rounded-3xl p-8 sm:p-10 text-center">
          <h2 className="text-base font-semibold text-ink">No saved briefs yet</h2>
          <p className="text-sm text-ink-muted mt-1.5 max-w-md mx-auto leading-relaxed">
            Generate a position brief, then tap “Save to My Prep” to keep it ready offline on this device.
          </p>
          <button
            type="button"
            onClick={onStartNewBrief}
            className="tap-press mt-5 h-11 px-6 rounded-full bg-accent text-accent-ink text-sm font-semibold hover:opacity-95 cursor-pointer"
          >
            Go to Brief Generator
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-surface border border-hairline rounded-3xl p-8 text-center">
          <p className="text-sm text-ink-muted">No saved briefs match “{query}”.</p>
        </div>
      ) : (
        <div className="bg-surface border border-hairline rounded-3xl divide-y divide-hairline overflow-hidden">
          {filtered.map((brief, index) => {
            const isOffline = brief.source.mode === 'offline_sample';
            const isActive = activeBriefId === brief.id;

            return (
              <div
                key={brief.id}
                style={{ animationDelay: `${Math.min(index, 6) * 35}ms` }}
                className="animate-section-in p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4 hover:bg-surface-subtle/50 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onOpenBrief(brief)}
                  className="text-left space-y-1.5 flex-1 min-w-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-lg"
                >
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                    <span className={`font-semibold ${isOffline ? 'text-amber' : 'text-sage'}`}>
                      {isOffline ? 'Offline Sample Brief' : 'Live AI Brief'}
                    </span>
                    <span className="text-ink-soft" aria-hidden="true">·</span>
                    <span className="text-ink-muted">{brief.committee}</span>
                    {brief.conferenceName && (
                      <>
                        <span className="text-ink-soft" aria-hidden="true">·</span>
                        <span className="text-ink-muted">{brief.conferenceName}</span>
                      </>
                    )}
                    {isActive && (
                      <>
                        <span className="text-ink-soft" aria-hidden="true">·</span>
                        <span className="text-accent font-medium">Open</span>
                      </>
                    )}
                  </div>
                  <h2 className="text-base font-semibold text-ink truncate">
                    {brief.country}
                  </h2>
                  <p className="text-sm text-ink-muted line-clamp-2 leading-relaxed">
                    {brief.agenda}
                  </p>
                  <p className="text-xs text-ink-soft tabular-nums pt-0.5">
                    Updated {formatSavedDate(brief.updatedAt)}
                    {brief.eliminatedCountries.length > 0
                      ? ` · ${brief.eliminatedCountries.length} absent eliminated`
                      : ''}
                  </p>
                </button>

                <div className="flex items-center gap-2 shrink-0 self-start">
                  <button
                    type="button"
                    onClick={() => onOpenBrief(brief)}
                    className="tap-press inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-surface-subtle text-xs font-medium text-ink hover:bg-hairline/60 cursor-pointer whitespace-nowrap"
                  >
                    Open
                    <ArrowUpRight className="w-3.5 h-3.5 text-ink-muted" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(brief)}
                    aria-label={`Copy ${brief.country} brief`}
                    className="tap-press inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-full border border-hairline text-ink-muted hover:text-ink hover:bg-surface-subtle cursor-pointer"
                  >
                    {copiedId === brief.id ? (
                      <Check className="w-4 h-4 text-sage animate-chip-in" aria-hidden="true" />
                    ) : (
                      <Copy className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteBrief(brief.id)}
                    aria-label={`Delete ${brief.country} brief`}
                    className="tap-press inline-flex items-center justify-center min-h-[40px] min-w-[40px] rounded-full border border-hairline text-ink-muted hover:text-danger hover:border-danger/40 hover:bg-danger-soft cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
