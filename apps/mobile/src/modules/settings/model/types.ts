export interface SettingsData {
  readonly soundEnabled: boolean;
  readonly hapticsEnabled: boolean;
}

export interface SettingsState extends SettingsData {
  readonly isLoaded: boolean;
  readonly setSoundEnabled: (enabled: boolean) => Promise<void>;
  readonly setHapticsEnabled: (enabled: boolean) => Promise<void>;
  readonly toggleSound: () => Promise<void>;
  readonly toggleHaptics: () => Promise<void>;
  readonly load: () => Promise<void>;
}
