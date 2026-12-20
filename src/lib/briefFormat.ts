import type { PositionBrief } from '../types/brief.ts';

export function isCountryEliminated(country: string, eliminated: string[]): boolean {
  const target = country.trim().toLowerCase();
  return eliminated.some((item) => item.trim().toLowerCase() === target);
}

export function toggleEliminatedCountry(eliminated: string[], country: string): string[] {
  const cleaned = country.trim();
  if (!cleaned) return eliminated;
  const target = cleaned.toLowerCase();
  if (eliminated.some((item) => item.trim().toLowerCase() === target)) {
    return eliminated.filter((item) => item.trim().toLowerCase() !== target);
  }
  return [...eliminated, cleaned];
}

export function collectBriefCountries(brief: PositionBrief): string[] {
  const map = new Map<string, string>();
  for (const bloc of brief.content.naturalAllies) {
    for (const c of bloc.countries) {
      const key = c.trim().toLowerCase();
      if (key && !map.has(key)) map.set(key, c.trim());
    }
  }
  for (const t of brief.content.likelyTensions) {
    const key = t.country.trim().toLowerCase();
    if (key && !map.has(key)) map.set(key, t.country.trim());
  }
  return Array.from(map.values()).sort((a, b) => a.localeCompare(b));
}

export function formatBriefAsPlainText(brief: PositionBrief): string {
  const eliminated = brief.eliminatedCountries;
  const lines: string[] = [];

  const headerParts = [brief.country, brief.committee];
  if (brief.conferenceName) headerParts.push(brief.conferenceName);

  lines.push(`${headerParts.join(' · ')}`);
  lines.push(`Agenda: ${brief.agenda}`);
  lines.push(`Source: ${brief.source.label}`);
  lines.push('');

  lines.push('1. Stance Summary');
  for (const line of brief.content.stanceSummary) {
    lines.push(`- ${line}`);
  }
  lines.push('');

  lines.push('2. Core Priorities & Red Lines');
  for (const item of brief.content.corePrioritiesAndRedLines) {
    const tag = item.kind === 'red_line' ? '[Red Line]' : '[Priority]';
    lines.push(`- ${tag} ${item.text}`);
  }
  lines.push('');

  const policies = brief.content.policiesAndActions ?? [];
  if (policies.length > 0) {
    lines.push('3. Policies & Past Actions');
    for (const item of policies) {
      const tag =
        item.stance === 'for'
          ? '[For]'
          : item.stance === 'against'
            ? '[Against]'
            : '[Mixed]';
      lines.push(`- ${tag} ${item.title}: ${item.detail}`);
    }
    lines.push('');
  }

  lines.push('4. Natural Allies / Blocs');
  let alliesCount = 0;
  for (const group of brief.content.naturalAllies) {
    const present = group.countries.filter((c) => !isCountryEliminated(c, eliminated));
    if (present.length === 0) continue;
    alliesCount += 1;
    lines.push(`- ${group.bloc}: ${present.join(', ')}`);
    lines.push(`  Angle: ${group.angle}`);
  }
  if (alliesCount === 0) {
    lines.push('- No listed ally countries remain active in this committee.');
  }
  lines.push('');

  lines.push('5. Likely Tensions / Voting Angles');
  const presentTensions = brief.content.likelyTensions.filter(
    (entry) => !isCountryEliminated(entry.country, eliminated),
  );
  if (presentTensions.length === 0) {
    lines.push('- No listed opposing countries remain active in this committee.');
  } else {
    for (const entry of presentTensions) {
      lines.push(`- ${entry.country}: ${entry.tension}`);
      lines.push(`  Voting angle: ${entry.votingAngle}`);
    }
  }
  lines.push('');

  lines.push('6. One-line Opening Framing');
  lines.push(`"${brief.content.openingFraming}"`);

  if (eliminated.length > 0) {
    lines.push('');
    lines.push(`Eliminated (not present in committee): ${eliminated.join(', ')}`);
  }

  return lines.join('\n');
}

export function validateProxyEndpoint(rawUrl: string): {
  valid: boolean;
  normalized: string;
  error?: string;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { valid: false, normalized: '', error: 'Enter a relative path like /api/brief or an HTTPS endpoint URL.' };
  }
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//')) {
      return { valid: false, normalized: '', error: 'Protocol-relative URLs are not allowed.' };
    }
    return { valid: true, normalized: trimmed };
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { valid: false, normalized: '', error: 'Only http:// and https:// endpoints are supported.' };
    }
    return { valid: true, normalized: parsed.toString().replace(/\/+$/, '') };
  } catch {
    return { valid: false, normalized: '', error: 'Invalid URL. Use /api/brief or a full https:// endpoint.' };
  }
}

export function deriveHealthUrl(endpointUrl: string): string {
  if (endpointUrl === '/api/brief' || endpointUrl.endsWith('/api/brief')) {
    return endpointUrl.replace(/\/api\/brief$/, '/api/health');
  }
  if (endpointUrl.startsWith('/')) {
    return '/api/health';
  }
  try {
    const parsed = new URL(endpointUrl);
    return `${parsed.origin}/api/health`;
  } catch {
    return endpointUrl;
  }
}
