import type {
  ConferencePreset,
  PositionBrief,
  ProxySettings,
  ThemeMode,
} from '../types/brief.ts';

const KEYS = {
  prep: 'muner_saved_briefs_v1',
  presets: 'muner_conference_presets_v1',
  proxy: 'muner_proxy_settings_v1',
  theme: 'muner_theme_v1',
} as const;

export const DEFAULT_PROXY_SETTINGS: ProxySettings = {
  endpointUrl: '/api/brief',
  timeoutSeconds: 30,
};

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadSavedBriefs(): PositionBrief[] {
  const data = safeRead<PositionBrief[]>(KEYS.prep, []);
  return Array.isArray(data) ? data : [];
}

export function saveBriefsList(briefs: PositionBrief[]): void {
  safeWrite(KEYS.prep, briefs);
}

export function loadPresets(): ConferencePreset[] {
  const data = safeRead<ConferencePreset[]>(KEYS.presets, []);
  return Array.isArray(data) ? data : [];
}

export function savePresetsList(presets: ConferencePreset[]): void {
  safeWrite(KEYS.presets, presets);
}

export function loadProxySettings(): ProxySettings {
  const raw = safeRead<Partial<ProxySettings>>(KEYS.proxy, {});
  const endpointUrl =
    typeof raw.endpointUrl === 'string' && raw.endpointUrl.trim().length > 0
      ? raw.endpointUrl.trim()
      : DEFAULT_PROXY_SETTINGS.endpointUrl;
  const timeoutSeconds =
    typeof raw.timeoutSeconds === 'number' && raw.timeoutSeconds >= 5 && raw.timeoutSeconds <= 120
      ? raw.timeoutSeconds
      : DEFAULT_PROXY_SETTINGS.timeoutSeconds;
  return { endpointUrl, timeoutSeconds };
}

export function saveProxySettings(settings: ProxySettings): void {
  safeWrite(KEYS.proxy, settings);
}

export function loadTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(KEYS.theme);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(KEYS.theme, theme);
  } catch {
    // Ignore storage errors
  }
}
