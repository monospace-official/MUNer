import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';
import { initializeApp, getApps, getApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Optional admin email exempt from daily per-user cap (read strictly from environment)
const RAW_OWNER_EMAIL = (process.env.OWNER_EMAIL?.trim() || '').toLowerCase();
const OWNER_EXEMPT_EMAIL = RAW_OWNER_EMAIL.includes('@') ? RAW_OWNER_EMAIL : '';

const DAILY_BRIEF_LIMIT = Math.max(
  1,
  Math.min(100, Number(process.env.DAILY_BRIEF_LIMIT) || 5),
);
const DAY_MS = 24 * 60 * 60 * 1000;
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const CACHE_MAX_ENTRIES = 250;

function loadFirebaseProjectId(): string | null {
  try {
    const configPath = path.resolve(__dirname, 'firebase-applet-config.json');
    if (!fs.existsSync(configPath)) return null;
    const parsed = JSON.parse(fs.readFileSync(configPath, 'utf8')) as {
      projectId?: string;
    };
    const id = parsed.projectId?.trim();
    if (!id || id === 'remixed-project-id') return null;
    return id;
  } catch {
    return null;
  }
}

const firebaseProjectId = loadFirebaseProjectId();
const firebaseAdminApp = firebaseProjectId
  ? getApps().length
    ? getApp()
    : initializeApp({ projectId: firebaseProjectId })
  : null;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Per-IP burst protection (prevents rapid automated hammering)
const ipBuckets = new Map<string, { count: number; resetAt: number }>();
const IP_BURST_LIMIT = 15;
const IP_BURST_WINDOW_MS = 60_000;

function checkIpBurst(ip: string): boolean {
  const now = Date.now();
  const bucket = ipBuckets.get(ip);
  if (!bucket || now >= bucket.resetAt) {
    ipBuckets.set(ip, { count: 1, resetAt: now + IP_BURST_WINDOW_MS });
    return true;
  }
  if (bucket.count >= IP_BURST_LIMIT) return false;
  bucket.count += 1;
  return true;
}

// Per-user daily live-generation quota (cache hits do NOT consume quota)
const userQuota = new Map<string, { used: number; resetAt: number }>();

function getQuotaInfo(uid: string, email: string): {
  used: number;
  limit: number;
  remaining: number;
  resetAt: number;
  exempt: boolean;
} {
  const exempt = Boolean(OWNER_EXEMPT_EMAIL && email === OWNER_EXEMPT_EMAIL);
  const now = Date.now();
  const record = userQuota.get(uid);
  if (!record || now >= record.resetAt) {
    const resetAt = now + DAY_MS;
    return { used: 0, limit: DAILY_BRIEF_LIMIT, remaining: DAILY_BRIEF_LIMIT, resetAt, exempt };
  }
  return {
    used: record.used,
    limit: DAILY_BRIEF_LIMIT,
    remaining: Math.max(0, DAILY_BRIEF_LIMIT - record.used),
    resetAt: record.resetAt,
    exempt,
  };
}

function consumeUserQuota(uid: string): void {
  const now = Date.now();
  const record = userQuota.get(uid);
  if (!record || now >= record.resetAt) {
    userQuota.set(uid, { used: 1, resetAt: now + DAY_MS });
    return;
  }
  record.used += 1;
}

interface ValidatedBrief {
  stanceSummary: string[];
  corePrioritiesAndRedLines: Array<{ kind: 'priority' | 'red_line'; text: string }>;
  policiesAndActions: Array<{ stance: 'for' | 'against' | 'mixed'; title: string; detail: string }>;
  naturalAllies: Array<{ bloc: string; angle: string; countries: string[] }>;
  likelyTensions: Array<{ country: string; tension: string; votingAngle: string }>;
  openingFraming: string;
}

// Shared brief cache (keyed by country|committee|agenda; committee roster filtering runs client-side)
const briefCache = new Map<string, { brief: ValidatedBrief; expiresAt: number; createdAt: string }>();
const inFlightRequests = new Map<string, Promise<ValidatedBrief>>();

function makeCacheKey(country: string, committee: string, agenda: string): string {
  const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
  return `${norm(country)}||${norm(committee)}||${norm(agenda)}`;
}

function getCachedBrief(key: string): { brief: ValidatedBrief; createdAt: string } | null {
  const entry = briefCache.get(key);
  if (!entry) return null;
  if (Date.now() >= entry.expiresAt) {
    briefCache.delete(key);
    return null;
  }
  return { brief: entry.brief, createdAt: entry.createdAt };
}

function setCachedBrief(key: string, brief: ValidatedBrief, createdAt: string): void {
  if (briefCache.size >= CACHE_MAX_ENTRIES) {
    const oldestKey = briefCache.keys().next().value;
    if (oldestKey) briefCache.delete(oldestKey);
  }
  briefCache.set(key, {
    brief,
    createdAt,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}

// Periodic cleanup of expired rate-limit, quota, and cache maps
setInterval(() => {
  const now = Date.now();
  for (const [k, v] of ipBuckets.entries()) if (now >= v.resetAt) ipBuckets.delete(k);
  for (const [k, v] of userQuota.entries()) if (now >= v.resetAt) userQuota.delete(k);
  for (const [k, v] of briefCache.entries()) if (now >= v.expiresAt) briefCache.delete(k);
}, 5 * 60_000).unref();

interface VerifiedUser {
  uid: string;
  email: string;
}

interface AuthedRequest extends Request {
  verifiedUser?: VerifiedUser;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (typeof header !== 'string') return null;
  const match = header.match(/^Bearer\s+(.+)$/i);
  const token = match?.[1]?.trim();
  return token && token.length > 0 ? token : null;
}

async function verifySignedInToken(token: string): Promise<
  | { ok: true; user: VerifiedUser }
  | { ok: false; status: number; message: string }
> {
  if (!firebaseAdminApp) {
    return {
      ok: false,
      status: 503,
      message: 'Sign-in verification is not configured on this server yet.',
    };
  }

  try {
    // Signature & audience verification needs no IAM role and works on every Firebase project
    const decoded = await getAuth(firebaseAdminApp).verifyIdToken(token);
    const email = typeof decoded.email === 'string' ? decoded.email.toLowerCase() : '';
    const emailVerified = decoded.email_verified === true;

    if (!decoded.uid || !email || !emailVerified) {
      return {
        ok: false,
        status: 403,
        message: 'A verified Google account is required to generate live briefs.',
      };
    }

    return { ok: true, user: { uid: decoded.uid, email } };
  } catch {
    return {
      ok: false,
      status: 401,
      message: 'Your sign-in session expired. Please sign in again.',
    };
  }
}

async function requireVerifiedUser(req: AuthedRequest, res: Response, next: NextFunction) {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  if (!checkIpBurst(clientIp)) {
    res.status(429).json({
      error: 'Too many requests in a short window. Please wait a moment and try again.',
    });
    return;
  }

  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({
      error: 'Sign in with Google to generate live position briefs.',
    });
    return;
  }

  const result = await verifySignedInToken(token);
  if (!result.ok) {
    res.status(result.status).json({ error: result.message });
    return;
  }

  req.verifiedUser = result.user;
  next();
}

const BRIEF_JSON_SCHEMA = {
  type: 'object',
  properties: {
    stanceSummary: {
      type: 'array',
      items: { type: 'string' },
      description:
        '4 to 8 crisp, scannable lines summarizing the country position on the agenda inside this committee.',
    },
    corePrioritiesAndRedLines: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          kind: {
            type: 'string',
            enum: ['priority', 'red_line'],
          },
          text: { type: 'string' },
        },
        required: ['kind', 'text'],
      },
      description:
        '5 to 10 concise bullet points split clearly between core priorities (kind: priority) and non-negotiable red lines (kind: red_line).',
    },
    policiesAndActions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          stance: {
            type: 'string',
            enum: ['for', 'against', 'mixed'],
          },
          title: { type: 'string' },
          detail: { type: 'string' },
        },
        required: ['stance', 'title', 'detail'],
      },
      description:
        '4 to 7 real domestic policies, treaties, UN votes, statements, or past actions this country has taken for, against, or mixed toward the agenda and committee mandate.',
    },
    naturalAllies: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          bloc: { type: 'string' },
          angle: { type: 'string' },
          countries: {
            type: 'array',
            items: { type: 'string' },
          },
        },
        required: ['bloc', 'angle', 'countries'],
      },
      description:
        '2 to 4 realistic diplomatic blocs or coalitions relevant to this agenda, listing concrete member country names.',
    },
    likelyTensions: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          country: { type: 'string' },
          tension: { type: 'string' },
          votingAngle: { type: 'string' },
        },
        required: ['country', 'tension', 'votingAngle'],
      },
      description:
        '3 to 6 likely opposing or pivot countries with the specific friction point and expected voting angle.',
    },
    openingFraming: {
      type: 'string',
      description:
        'One sharp, podium-ready opening sentence (under 36 words) that frames the delegate stance diplomatically.',
    },
  },
  required: [
    'stanceSummary',
    'corePrioritiesAndRedLines',
    'policiesAndActions',
    'naturalAllies',
    'likelyTensions',
    'openingFraming',
  ],
};

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

function sanitizeStringList(value: unknown, maxItems: number, maxItemLen: number): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of value) {
    const cleaned = sanitizeText(item, maxItemLen);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(cleaned);
    if (result.length >= maxItems) break;
  }
  return result;
}

function normalizeBriefPayload(raw: unknown): ValidatedBrief | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const stanceSummary = sanitizeStringList(obj.stanceSummary, 10, 260);
  if (stanceSummary.length < 2) return null;

  const rawBullets = Array.isArray(obj.corePrioritiesAndRedLines)
    ? obj.corePrioritiesAndRedLines
    : [];
  const corePrioritiesAndRedLines: Array<{ kind: 'priority' | 'red_line'; text: string }> = [];
  for (const item of rawBullets) {
    if (!item || typeof item !== 'object') continue;
    const entry = item as Record<string, unknown>;
    const kind = entry.kind === 'red_line' ? 'red_line' : 'priority';
    const text = sanitizeText(entry.text, 240);
    if (text) corePrioritiesAndRedLines.push({ kind, text });
    if (corePrioritiesAndRedLines.length >= 12) break;
  }
  if (corePrioritiesAndRedLines.length < 2) return null;

  const rawPolicies = Array.isArray(obj.policiesAndActions) ? obj.policiesAndActions : [];
  const policiesAndActions: Array<{
    stance: 'for' | 'against' | 'mixed';
    title: string;
    detail: string;
  }> = [];
  for (const item of rawPolicies) {
    if (!item || typeof item !== 'object') continue;
    const entry = item as Record<string, unknown>;
    const stance =
      entry.stance === 'for' || entry.stance === 'against' || entry.stance === 'mixed'
        ? entry.stance
        : 'mixed';
    const title = sanitizeText(entry.title, 100);
    const detail = sanitizeText(entry.detail, 260);
    if (title && detail) {
      policiesAndActions.push({ stance, title, detail });
    }
    if (policiesAndActions.length >= 8) break;
  }

  const rawAllies = Array.isArray(obj.naturalAllies) ? obj.naturalAllies : [];
  const naturalAllies: Array<{ bloc: string; angle: string; countries: string[] }> = [];
  for (const item of rawAllies) {
    if (!item || typeof item !== 'object') continue;
    const entry = item as Record<string, unknown>;
    const bloc = sanitizeText(entry.bloc, 90);
    const angle = sanitizeText(entry.angle, 200);
    const countries = sanitizeStringList(entry.countries, 10, 60);
    if (bloc && countries.length > 0) {
      naturalAllies.push({ bloc, angle: angle || 'Aligned on core mandate objectives.', countries });
    }
    if (naturalAllies.length >= 6) break;
  }

  const rawTensions = Array.isArray(obj.likelyTensions) ? obj.likelyTensions : [];
  const likelyTensions: Array<{ country: string; tension: string; votingAngle: string }> = [];
  for (const item of rawTensions) {
    if (!item || typeof item !== 'object') continue;
    const entry = item as Record<string, unknown>;
    const country = sanitizeText(entry.country, 60);
    const tension = sanitizeText(entry.tension, 220);
    const votingAngle = sanitizeText(entry.votingAngle, 160);
    if (country && tension) {
      likelyTensions.push({
        country,
        tension,
        votingAngle: votingAngle || 'Likely to amend or abstain unless core concerns are met.',
      });
    }
    if (likelyTensions.length >= 8) break;
  }

  const openingFraming = sanitizeText(obj.openingFraming, 320);
  if (!openingFraming) return null;

  return {
    stanceSummary,
    corePrioritiesAndRedLines,
    policiesAndActions,
    naturalAllies,
    likelyTensions,
    openingFraming,
  };
}

function extractJsonObject(text: string): unknown {
  const trimmed = text.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  return JSON.parse(candidate);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseUpstreamStatus(err: unknown): { status: number; message: string; retryable: boolean } {
  const rawMessage = err instanceof Error ? err.message : String(err);
  const lower = rawMessage.toLowerCase();

  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    return {
      status: 403,
      message: 'The server AI key could not authenticate. Check server configuration and retry.',
      retryable: false,
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      message: 'The AI service is busy right now. Please wait a few seconds and try again.',
      retryable: true,
    };
  }
  if (lower.includes('not_found') || lower.includes('404')) {
    return {
      status: 502,
      message: 'The AI endpoint returned 404. Please try again later.',
      retryable: false,
    };
  }
  return {
    status: 502,
    message: 'Unable to reach the AI briefing service right now. Please try again in a moment.',
    retryable: true,
  };
}

async function generateBriefFromModel(params: {
  country: string;
  committee: string;
  agenda: string;
  conferenceName: string;
}): Promise<ValidatedBrief> {
  const systemInstruction = [
    'You are a senior Model United Nations policy briefing desk.',
    'Produce a clean, realistic, strictly scannable diplomatic position brief.',
    'Be specific about real-world foreign policy, regional blocs, treaty precedents, and committee mandate limits.',
    'Controversial or isolated stances rule: If the assigned country holds a heavily criticized, minority, or controversial stance on this agenda (for example, Afghanistan on women’s rights or any delegation facing broad floor opposition), never tell the delegate to back down, apologize, or abandon character for generic consensus.',
    'Explicitly advise the delegate that strategic polarization is key to controlling the floor when already under heavy criticism: holding a firm, unapologetic diplomatic line forces opposing blocs to react to your framing, captures speaking-time gravity, and maximizes leverage through Points of Information, Rights of Reply, and procedural framing.',
    'Ground all defensive arguments strictly in formal parliamentary and legal tools (sovereignty, UN Charter Article 2(7) non-interference, domestic jurisdiction, challenging selective double standards or politicized mandates, and opposing coercive sanctions) without generating abusive, hateful, or unparliamentary language.',
    'Never include markdown headings, extra preamble, meta commentary, or fictional claims.',
    'Return valid JSON matching the requested schema exactly.',
  ].join(' ');

  const userPrompt = [
    `Delegate Country: ${params.country}`,
    `Committee: ${params.committee}`,
    `Agenda Item: ${params.agenda}`,
    params.conferenceName ? `Conference Context: ${params.conferenceName}` : '',
    'Requirements:',
    '- stanceSummary: 4 to 8 short lines (one crisp sentence per line, no numbering). When the stance is controversial or heavily criticized by the floor, explicitly note that the delegate should not back down and should use strategic polarization to control the floor and force opponents to react to their framing.',
    '- corePrioritiesAndRedLines: 6 to 10 concise bullets mixing kind "priority" and kind "red_line". Include clear floor-control priorities and non-negotiable sovereignty/framing red lines for controversial stances.',
    '- policiesAndActions: 4 to 7 concrete real-world policies, laws, treaties, UN resolutions/votes, committee submissions, or past actions this country has taken relevant to this agenda and committee. Tag each with stance "for" (supports/advances the agenda), "against" (opposes/restricts the agenda), or "mixed" (conditional, partial, or shifting record). Never fabricate resolution numbers or dates if uncertain—describe the action accurately instead.',
    '- naturalAllies: 2 to 4 relevant blocs/groups with realistic UN member states (do not include the delegate country itself in the country arrays). For isolated countries, highlight tactical abstainers, non-interference partners, or regional neighbors pragmatic about engagement.',
    '- likelyTensions: 3 to 6 concrete countries that may oppose, hedge, or force amendments, with concise tension and votingAngle.',
    '- openingFraming: one podium-ready diplomatic opening sentence that sets a firm, unmistakable frame (commanding the floor rather than apologizing when facing criticism).',
  ]
    .filter(Boolean)
    .join('\n');

  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: userPrompt,
        store: false,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: BRIEF_JSON_SCHEMA,
        },
      });

      const outputText = interaction.output_text?.trim();
      if (!outputText) {
        throw new Error('The AI service returned an empty brief.');
      }

      const parsed = extractJsonObject(outputText);
      const normalized = normalizeBriefPayload(parsed);
      if (!normalized) {
        throw new Error('The generated brief was incomplete.');
      }
      return normalized;
    } catch (err) {
      lastError = err;
      const mapped = parseUpstreamStatus(err);
      if (mapped.retryable && attempt === 0) {
        await sleep(1100);
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', true);
  app.use(express.json({ limit: '100kb' }));

  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.get('/api/health', async (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (!token) {
      res.json({
        ok: true,
        service: 'muner-proxy',
        authRequired: true,
      });
      return;
    }

    const check = await verifySignedInToken(token);
    if (!check.ok) {
      res.status(check.status).json({
        ok: false,
        authorized: false,
        error: check.message,
      });
      return;
    }

    const quota = getQuotaInfo(check.user.uid, check.user.email);
    res.json({
      ok: true,
      service: 'muner-proxy',
      authRequired: true,
      authorized: true,
      configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
      quota: {
        limit: quota.limit,
        remaining: quota.exempt ? quota.limit : quota.remaining,
        used: quota.used,
        exempt: quota.exempt,
      },
    });
  });

  // Live AI brief generation: open to any verified Google Sign-In user with shared caching + daily quota
  app.post('/api/brief', requireVerifiedUser, async (req: AuthedRequest, res: Response) => {
    const user = req.verifiedUser;
    if (!user) {
      res.status(401).json({ error: 'Sign in with Google to generate live position briefs.' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const country = sanitizeText(body.country, 80);
    const agenda = sanitizeText(body.agenda, 240);
    const committee = sanitizeText(body.committee, 100);
    const conferenceName = sanitizeText(body.conferenceName, 100);

    if (!country || !agenda || !committee) {
      res.status(400).json({
        error: 'Country, Agenda, and Committee are required to generate a brief.',
      });
      return;
    }

    const cacheKey = makeCacheKey(country, committee, agenda);
    const cached = getCachedBrief(cacheKey);
    const quotaBefore = getQuotaInfo(user.uid, user.email);

    // Cache hit serves immediately with zero Gemini call and no quota consumed
    if (cached) {
      res.json({
        brief: cached.brief,
        source: {
          mode: 'live',
          label: 'Live AI Brief',
          cached: true,
        },
        quota: {
          limit: quotaBefore.limit,
          remaining: quotaBefore.exempt ? quotaBefore.limit : quotaBefore.remaining,
          exempt: quotaBefore.exempt,
        },
        generatedAt: cached.createdAt,
      });
      return;
    }

    // Enforce per-user daily cap before invoking Gemini
    if (!quotaBefore.exempt && quotaBefore.remaining <= 0) {
      res.status(429).json({
        error: `You've used all ${quotaBefore.limit} live briefs for today. Your saved briefs stay available in My Prep, and your quota resets in 24 hours.`,
        quota: {
          limit: quotaBefore.limit,
          remaining: 0,
          exempt: false,
        },
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY?.trim()) {
      res.status(503).json({
        error: 'Live AI generation is temporarily unavailable on this server.',
      });
      return;
    }

    try {
      // Deduplicate identical concurrent requests so simultaneous delegates trigger only 1 AI call
      let pending = inFlightRequests.get(cacheKey);
      let isOriginator = false;
      if (!pending) {
        isOriginator = true;
        pending = generateBriefFromModel({ country, committee, agenda, conferenceName });
        inFlightRequests.set(cacheKey, pending);
      }

      const generated = await pending;
      const nowIso = new Date().toISOString();

      if (isOriginator) {
        setCachedBrief(cacheKey, generated, nowIso);
      }

      if (!quotaBefore.exempt) {
        consumeUserQuota(user.uid);
      }
      const quotaAfter = getQuotaInfo(user.uid, user.email);

      res.json({
        brief: generated,
        source: {
          mode: 'live',
          label: 'Live AI Brief',
          cached: !isOriginator,
        },
        quota: {
          limit: quotaAfter.limit,
          remaining: quotaAfter.exempt ? quotaAfter.limit : quotaAfter.remaining,
          exempt: quotaAfter.exempt,
        },
        generatedAt: nowIso,
      });
    } catch (err) {
      const mapped = parseUpstreamStatus(err);
      res.status(mapped.status).json({ error: mapped.message });
    } finally {
      inFlightRequests.delete(cacheKey);
    }
  });

  if (isProduction) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MUNer server running on http://localhost:${PORT}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start MUNer server:', err);
  process.exit(1);
});
