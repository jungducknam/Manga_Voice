export type Sensitivity = 'conservative' | 'normal' | 'hype';

export type OcrLanguage = 'kor' | 'eng' | 'jpn';

export type Settings = {
  enabled: boolean;
  volume: number;
  muted: boolean;
  sensitivity: Sensitivity;
  debugOverlay: boolean;
  languages: OcrLanguage[];
};

export const DEFAULT_SETTINGS: Settings = {
  enabled: false,
  volume: 0.45,
  muted: false,
  sensitivity: 'conservative',
  debugOverlay: false,
  languages: ['kor', 'eng'],
};

export function sanitizeSettings(value: Partial<Settings> | undefined): Settings {
  const volume = typeof value?.volume === 'number' ? Math.min(1, Math.max(0, value.volume)) : DEFAULT_SETTINGS.volume;

  return {
    ...DEFAULT_SETTINGS,
    ...value,
    volume,
    languages: value?.languages?.length ? value.languages : DEFAULT_SETTINGS.languages,
  };
}
