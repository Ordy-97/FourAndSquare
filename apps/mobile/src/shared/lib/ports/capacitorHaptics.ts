import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import type { HapticsOptions, HapticsPort, HapticsRecord, HapticsStyle } from './types.js';

function mapStyleToImpact(style: HapticsStyle): ImpactStyle | null {
  if (style === 'light') return ImpactStyle.Light;
  if (style === 'medium') return ImpactStyle.Medium;
  if (style === 'heavy') return ImpactStyle.Heavy;
  return null;
}

const vibrationHistory: HapticsRecord[] = [];
let hapticsEnabledState = true;

function triggerWebVibrate(durationMs: number): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(durationMs);
    }
  } catch {
    // Graceful fallback if unsupported
  }
}

export const capacitorHapticsPort: HapticsPort = {
  setEnabled(enabled: boolean): void {
    hapticsEnabledState = enabled;
  },
  isEnabled(): boolean {
    return hapticsEnabledState;
  },
  async impact(style: HapticsStyle = 'light', options?: HapticsOptions): Promise<void> {
    if (!hapticsEnabledState) return;
    vibrationHistory.push({ type: 'impact', style, controller: options?.controller });
    try {
      const impactStyle = mapStyleToImpact(style);
      if (impactStyle) {
        await Haptics.impact({ style: impactStyle });
      } else {
        const notifType = style === 'success' ? NotificationType.Success : NotificationType.Warning;
        await Haptics.notification({ type: notifType });
      }
    } catch {
      const duration = style === 'light' ? 15 : style === 'medium' ? 30 : 50;
      triggerWebVibrate(duration);
    }
  },

  async vibrate(durationMs: number = 300, options?: HapticsOptions): Promise<void> {
    if (!hapticsEnabledState) return;
    vibrationHistory.push({ type: 'vibrate', durationMs, controller: options?.controller });
    try {
      await Haptics.vibrate({ duration: durationMs });
    } catch {
      triggerWebVibrate(durationMs);
    }
  },

  getVibrations(): readonly HapticsRecord[] {
    return vibrationHistory;
  },

  clearVibrations(): void {
    vibrationHistory.length = 0;
  },
};

export const noopHapticsPort: HapticsPort = {
  impact: async () => {},
  vibrate: async () => {},
  getVibrations: () => [],
  clearVibrations: () => {},
};
