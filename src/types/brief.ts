export type PriorityKind = 'priority' | 'red_line';

export interface PriorityItem {
  kind: PriorityKind;
  text: string;
}

export type PolicyActionStance = 'for' | 'against' | 'mixed';

export interface PolicyActionItem {
  stance: PolicyActionStance;
  title: string;
  detail: string;
}

export interface AllyBloc {
  bloc: string;
  angle: string;
  countries: string[];
}

export interface TensionEntry {
  country: string;
  tension: string;
  votingAngle: string;
}

export interface BriefContent {
  stanceSummary: string[];
  corePrioritiesAndRedLines: PriorityItem[];
  policiesAndActions?: PolicyActionItem[];
  naturalAllies: AllyBloc[];
  likelyTensions: TensionEntry[];
  openingFraming: string;
}

export type BriefSourceMode = 'live' | 'offline_sample';

export interface BriefSource {
  mode: BriefSourceMode;
  label: string;
  endpoint?: string;
}

export interface PositionBrief {
  id: string;
  country: string;
  agenda: string;
  committee: string;
  conferenceName?: string;
  content: BriefContent;
  eliminatedCountries: string[];
  source: BriefSource;
  createdAt: string;
  updatedAt: string;
}

export interface ConferencePreset {
  id: string;
  name: string;
  committee: string;
  agenda: string;
  defaultCountry?: string;
  notes?: string;
  absentCountries: string[];
  updatedAt: string;
}

export interface ProxySettings {
  endpointUrl: string;
  timeoutSeconds: number;
}

export type ActiveTab = 'brief' | 'prep' | 'settings';
export type ThemeMode = 'light' | 'dark';
