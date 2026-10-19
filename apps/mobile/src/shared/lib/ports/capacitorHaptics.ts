import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import type { HapticsOptions, HapticsPort, HapticsRecord, HapticsStyle } from './types.js';

function mapStyleToImpact(style: HapticsStyle): ImpactStyle | null {
  if (style === 'light') return ImpactStyle.Light;
  if (style === 'medium') return ImpactStyle.Medium;
  if (style === 'heavy') return ImpactStyle.Heavy;
  return null;
}

const vibrationHistory: HapticsRecord[] = [];

export const capacitorHapticsPort: HapticsPort = {
  async impact(style: HapticsStyle = 'light', options?: HapticsOptions): Promise<void> {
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
      // Graceful fallback on web or unsupported platforms
    }
  },

  async vibrate(durationMs: number = 300, options?: HapticsOptions): Promise<void> {
    vibrationHistory.push({ type: 'vibrate', durationMs, controller: options?.controller });
    try {
      await Haptics.vibrate({ duration: durationMs });
    } catch {
      // Graceful fallback on web or unsupported platforms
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
