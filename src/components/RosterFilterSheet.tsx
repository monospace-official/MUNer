import { useEffect, useMemo, useState } from 'react';
import { Plus, RotateCcw, Search, X } from 'lucide-react';
import { collectBriefCountries, isCountryEliminated } from '../lib/briefFormat.ts';
import type { PositionBrief } from '../types/brief.ts';

interface RosterFilterSheetProps {
  open: boolean;
  brief: PositionBrief;
  onClose: () => void;
  onToggleEliminateCountry: (country: string) => void;
  onRestoreAll: () => void;
}

export function RosterFilterSheet({
  open,
  brief,
  onClose,
  onToggleEliminateCountry,
  onRestoreAll,
}: RosterFilterSheetProps) {
  const [rendered, setRendered] = useState(open);
  const [closing, setClosing] = useState(false);
  const [query, setQuery] = useState('');
  const [customCountry, setCustomCountry] = useState('');

  useEffect(() => {
    if (open) {
      setRendered(true);
      setClosing(false);
      return undefined;
    }
    if (!rendered) return undefined;
    setClosing(true);
    const timer = window.setTimeout(() => {
      setRendered(false);
      setClosing(false);
      setQuery('');
    }, 170);
    return () => window.clearTimeout(timer);
  }, [open, rendered]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const allCountries = useMemo(() => {
    const combined = new Map<string, string>();
    for (const c of collectBriefCountries(brief)) {
      combined.set(c.toLowerCase(), c);
    }
    for (const c of brief.eliminatedCountries) {
      if (!combined.has(c.toLowerCase())) {
        combined.set(c.toLowerCase(), c);
      }
    }
    return Array.from(combined.values()).sort((a, b) => a.localeCompare(b));
  }, [brief]);

  const filteredCountries = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allCountries;
    return allCountries.filter((c) => c.toLowerCase().includes(q));
  }, [allCountries, query]);

  if (!rendered) return null;

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customCountry.trim();
    if (!cleaned) return;
    if (!isCountryEliminated(cleaned, brief.eliminatedCountries)) {
      onToggleEliminateCountry(cleaned);
    }
    setCustomCountry('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="roster-filter-title"
    >
      <div
        className={`absolute inset-0 bg-black/45 backdrop-blur-[2px] ${
          closing ? 'animate-backdrop-out' : 'animate-backdrop-in'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={`relative w-full sm:max-w-lg bg-surface border border-hairline rounded-t-3xl sm:rounded-3xl max-h-[85dvh] flex flex-col overflow-hidden shadow-2xl shadow-black/30 ${
          closing ? 'animate-sheet-panel-out' : 'animate-sheet-panel-in'
        }`}
      >
        {/* Drag handle on mobile */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <div className="w-10 h-1 rounded-full bg-hairline" />
        </div>

        <div className="px-5 py-4 border-b border-hairline flex items-start justify-between gap-4">
          <div>
            <h2 id="roster-filter-title" className="text-base font-semibold text-ink">
              Committee Roster Filter
            </h2>
            <p className="text-xs text-ink-muted mt-0.5 leading-relaxed">
              Mark countries absent from your committee to hide them from Allies, Tensions, and Copy output.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close roster filter"
            className="tap-press min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-ink-muted hover:text-ink hover:bg-surface-subtle cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-4 overflow-y-auto flex-1">
          <div className="relative">
            <Search
              className="w-4 h-4 text-ink-soft absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search countries in this brief…"
              aria-label="Search countries in this brief"
              className="w-full h-10 pl-10 pr-4 rounded-2xl bg-surface-subtle text-sm text-ink placeholder:text-ink-soft transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
          </div>

          <form onSubmit={handleAddCustom} className="flex gap-2">
            <input
              type="text"
              value={customCountry}
              onChange={(e) => setCustomCountry(e.target.value)}
              placeholder="Add another absent country…"
              aria-label="Add custom absent country"
              className="flex-1 h-10 px-4 rounded-2xl bg-surface border border-hairline text-sm text-ink placeholder:text-ink-soft transition-shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            />
            <button
              type="submit"
              disabled={!customCountry.trim()}
              className="tap-press inline-flex items-center gap-1.5 h-10 px-4 rounded-full bg-surface-subtle text-sm font-medium text-ink hover:bg-hairline/60 disabled:opacity-45 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              Mark absent
            </button>
          </form>

          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span className="tabular-nums">
              {brief.eliminatedCountries.length} eliminated
            </span>
            {brief.eliminatedCountries.length > 0 && (
              <button
                type="button"
                onClick={onRestoreAll}
                className="tap-press inline-flex items-center gap-1 font-medium text-accent hover:underline cursor-pointer min-h-[32px] px-1 rounded"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                Restore all
              </button>
            )}
          </div>

          <div className="divide-y divide-hairline border border-hairline rounded-2xl overflow-hidden">
            {filteredCountries.length === 0 ? (
              <p className="p-4 text-xs text-ink-soft text-center">
                No matching countries found in this brief.
              </p>
            ) : (
              filteredCountries.map((countryName) => {
                const eliminated = isCountryEliminated(countryName, brief.eliminatedCountries);
                return (
                  <button
                    key={countryName}
                    type="button"
                    onClick={() => onToggleEliminateCountry(countryName)}
                    className="tap-press w-full min-h-[48px] px-4 py-2.5 flex items-center justify-between gap-3 text-left bg-surface hover:bg-surface-subtle cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
                  >
                    <span
                      className={`text-sm transition-colors ${
                        eliminated ? 'line-through text-ink-soft' : 'font-medium text-ink'
                      }`}
                    >
                      {countryName}
                    </span>
                    <span
                      className={`text-xs font-medium whitespace-nowrap transition-colors ${
                        eliminated ? 'text-danger' : 'text-sage'
                      }`}
                    >
                      {eliminated ? 'Absent' : 'Present'}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-hairline pb-safe flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="tap-press h-11 px-6 rounded-full bg-accent text-accent-ink text-sm font-semibold hover:opacity-95 cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
