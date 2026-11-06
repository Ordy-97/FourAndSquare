export type SupportedLanguage = 'fr' | 'en';

export interface SettingsData {
  readonly soundEnabled: boolean;
  readonly hapticsEnabled: boolean;
  readonly language: SupportedLanguage;
  readonly colorBlindMode: boolean;
  readonly reduceMotion: boolean;
}

export interface SettingsState extends SettingsData {
  readonly isLoaded: boolean;
  readonly setSoundEnabled: (enabled: boolean) => Promise<void>;
  readonly setHapticsEnabled: (enabled: boolean) => Promise<void>;
  readonly setLanguage: (language: SupportedLanguage) => Promise<void>;
  readonly setColorBlindMode: (enabled: boolean) => Promise<void>;
  readonly setReduceMotion: (enabled: boolean) => Promise<void>;
  readonly toggleSound: () => Promise<void>;
  readonly toggleHaptics: () => Promise<void>;
  readonly toggleColorBlindMode: () => Promise<void>;
  readonly toggleReduceMotion: () => Promise<void>;
  readonly load: () => Promise<void>;
}
