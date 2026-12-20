# MUNer by monospace

Clean, scannable Model UN position briefs designed for committee rooms on mobile and desktop.

## Features

- **6-section position briefs** — Stance Summary, Core Priorities & Red Lines, Policies & Past Actions (for/against/mixed), Natural Allies / Blocs, Likely Tensions / Voting Angles, and One-line Opening Framing.
- **Google Sign-In first screen** — Open to any verified Google account; no offline sample brief is shown before you sign in and generate your first brief.
- **Shared caching & daily limits** — Identical topics are cached for 24 hours and concurrent requests are deduplicated so popular agendas trigger only one AI call. Cache hits do not count against each user's daily quota.
- **Absent-country filtering** — Tap any country in Allies or Tensions (or use the Committee Roster Filter) to mark states absent from your committee; Copy and Saved Prep automatically omit them.
- **Controversial-stance coaching** — When representing heavily criticized assignments, briefs focus on firm parliamentary framing and floor control instead of generic hedging.
- **Offline-ready saved prep** — Briefs saved to **My Prep**, Conference Presets, Roster Filter, and Copy stay available on your device even without a connection.
- **Installable on phones (PWA)** — Install straight to Android or iPhone home screens for quick access inside committee rooms.

## Install on Your Phone

- **Android (Chrome):** Tap **Install App** in **Settings**, or open Chrome's menu (`⋮`) and tap **Install app**.
- **iPhone / iPad (Safari):** Tap **Share**, then **Add to Home Screen**.

## Local Development & Self-Hosting

```bash
npm install
cp .env.example .env
npm run dev
```

Environment variables (server-side only, never exposed to browsers):

- `GEMINI_API_KEY` — Gemini API key used by `/api/brief`.
- `DAILY_BRIEF_LIMIT` — Live briefs per user per 24 hours (defaults to `5`; cached topics are free).
- `OWNER_EMAIL` — Optional verified Google email exempt from the daily limit.

Build for production with `npm run build` and start with `npm start`.

## About Server Limits

- **Local features** (My Prep, Presets, Roster Filter, Copy) run entirely on your device with no server limits.
- **Live AI generation** is protected by 24-hour shared topic caching, in-flight request deduplication, per-user daily limits, and short burst protection so multiple delegates can use the app smoothly at the same time. Note that cache and quota counters are stored in memory and reset if the server restarts.
