import type { BriefContent, PositionBrief, ProxySettings } from '../types/brief.ts';
import { deriveHealthUrl, validateProxyEndpoint } from './briefFormat.ts';

export interface QuotaStatus {
  limit: number;
  remaining: number;
  exempt?: boolean;
}

interface RequestBriefParams {
  country: string;
  agenda: string;
  committee: string;
  conferenceName?: string;
  excludedCountries?: string[];
  proxy: ProxySettings;
  idToken?: string | null;
}

export interface LiveBriefResult {
  brief: PositionBrief;
  quota?: QuotaStatus;
  cached?: boolean;
}

function isBriefContent(value: unknown): value is BriefContent {
  if (!value || typeof value !== 'object') return false;
  const obj = value as Record<string, unknown>;
  return (
    Array.isArray(obj.stanceSummary) &&
    Array.isArray(obj.corePrioritiesAndRedLines) &&
    (obj.policiesAndActions === undefined || Array.isArray(obj.policiesAndActions)) &&
    Array.isArray(obj.naturalAllies) &&
    Array.isArray(obj.likelyTensions) &&
    typeof obj.openingFraming === 'string' &&
    obj.openingFraming.trim().length > 0
  );
}

export async function requestLiveBrief(params: RequestBriefParams): Promise<LiveBriefResult> {
  const checked = validateProxyEndpoint(params.proxy.endpointUrl);
  if (!checked.valid) {
    throw new Error(checked.error || 'Configured endpoint URL is invalid.');
  }

  const controller = new AbortController();
  const timeoutMs = Math.min(Math.max(params.proxy.timeoutSeconds, 5), 120) * 1000;
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (params.idToken) {
    headers.Authorization = `Bearer ${params.idToken}`;
  }

  try {
    const response = await fetch(checked.normalized, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        country: params.country.trim(),
        agenda: params.agenda.trim(),
        committee: params.committee.trim(),
        conferenceName: params.conferenceName?.trim() || undefined,
      }),
      signal: controller.signal,
    });

    const text = await response.text();
    let payload: Record<string, unknown> | null = null;
    try {
      payload = text ? (JSON.parse(text) as Record<string, unknown>) : null;
    } catch {
      payload = null;
    }

    if (!response.ok) {
      const serverMsg =
        payload && typeof payload.error === 'string'
          ? payload.error
          : `Service returned HTTP ${response.status}.`;
      throw new Error(serverMsg);
    }

    const rawBrief = payload?.brief ?? payload;
    if (!isBriefContent(rawBrief)) {
      throw new Error(
        'The service responded, but the brief format was incomplete. Please try again.',
      );
    }

    const now = new Date().toISOString();
    const id = `brief-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    const rawQuota = payload?.quota as Record<string, unknown> | undefined;
    const quota: QuotaStatus | undefined =
      rawQuota && typeof rawQuota.limit === 'number' && typeof rawQuota.remaining === 'number'
        ? {
            limit: rawQuota.limit,
            remaining: rawQuota.remaining,
            exempt: rawQuota.exempt === true,
          }
        : undefined;

    const rawSource = payload?.source as Record<string, unknown> | undefined;
    const cached = rawSource?.cached === true;

    return {
      brief: {
        id,
        country: params.country.trim(),
        agenda: params.agenda.trim(),
        committee: params.committee.trim(),
        conferenceName: params.conferenceName?.trim() || undefined,
        content: rawBrief,
        eliminatedCountries: params.excludedCountries ?? [],
        source: {
          mode: 'live',
          label: 'Live AI Brief',
        },
        createdAt: now,
        updatedAt: now,
      },
      quota,
      cached,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error(
        `Request timed out after ${params.proxy.timeoutSeconds}s. Please try again.`,
      );
    }
    if (err instanceof TypeError) {
      throw new Error(
        'Network error reaching the brief service. Check your connection and try again.',
      );
    }
    throw err instanceof Error ? err : new Error('Failed to generate brief.');
  } finally {
    window.clearTimeout(timer);
  }
}

export async function verifyUserSession(
  endpointUrl: string,
  idToken: string,
): Promise<{ authorized: boolean; quota?: QuotaStatus; message?: string }> {
  const checked = validateProxyEndpoint(endpointUrl);
  if (!checked.valid) {
    return { authorized: false, message: checked.error };
  }
  const healthUrl = deriveHealthUrl(checked.normalized);
  try {
    const res = await fetch(healthUrl, {
      method: 'GET',
      headers: { Authorization: `Bearer ${idToken}` },
    });
    const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;
    if (res.ok && data?.authorized === true) {
      const rawQuota = data.quota as Record<string, unknown> | undefined;
      const quota: QuotaStatus | undefined =
        rawQuota && typeof rawQuota.limit === 'number' && typeof rawQuota.remaining === 'number'
          ? {
              limit: rawQuota.limit,
              remaining: rawQuota.remaining,
              exempt: rawQuota.exempt === true,
            }
          : undefined;
      return { authorized: true, quota };
    }
    return {
      authorized: false,
      message:
        typeof data?.error === 'string'
          ? data.error
          : 'Could not verify your Google account.',
    };
  } catch {
    return { authorized: false };
  }
}

export async function testProxyEndpoint(
  endpointUrl: string,
  idToken?: string | null,
): Promise<{
  ok: boolean;
  message: string;
}> {
  const checked = validateProxyEndpoint(endpointUrl);
  if (!checked.valid) {
    return { ok: false, message: checked.error || 'Invalid endpoint URL.' };
  }

  const healthUrl = deriveHealthUrl(checked.normalized);
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 8000);
  const headers: Record<string, string> = {};
  if (idToken) {
    headers.Authorization = `Bearer ${idToken}`;
  }

  try {
    const res = await fetch(healthUrl, {
      method: 'GET',
      headers,
      signal: controller.signal,
    });
    const data = (await res.json().catch(() => null)) as Record<string, unknown> | null;

    if (res.status === 401 || res.status === 403) {
      return {
        ok: false,
        message:
          typeof data?.error === 'string'
            ? data.error
            : 'Please sign in with a verified Google account.',
      };
    }

    if (!res.ok) {
      return {
        ok: false,
        message: `Health check returned HTTP ${res.status}.`,
      };
    }

    if (data?.configured === false) {
      return {
        ok: true,
        message: 'Connected, but GEMINI_API_KEY is not configured on the server yet.',
      };
    }
    return {
      ok: true,
      message: 'Connected and ready for live brief generation.',
    };
  } catch {
    return {
      ok: false,
      message: 'Could not reach the configured endpoint.',
    };
  } finally {
    window.clearTimeout(timer);
  }
}
