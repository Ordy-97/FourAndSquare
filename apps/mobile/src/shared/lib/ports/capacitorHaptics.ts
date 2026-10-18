import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import type { HapticsPort, HapticsRecord, HapticsStyle } from './types.js';

function mapStyleToImpact(style: HapticsStyle): ImpactStyle | null {
  if (style === 'light') return ImpactStyle.Light;
  if (style === 'medium') return ImpactStyle.Medium;
  if (style === 'heavy') return ImpactStyle.Heavy;
  return null;
}

const vibrationHistory: HapticsRecord[] = [];

export const capacitorHapticsPort: HapticsPort = {
  async impact(style: HapticsStyle = 'light'): Promise<void> {
    vibrationHistory.push({ type: 'impact', style });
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

  async vibrate(durationMs: number = 300): Promise<void> {
    vibrationHistory.push({ type: 'vibrate', durationMs });
    try {
      await Haptics.vibrate({ duration: durationMs });
    } catch {
      // Graceful fallback on web or unsupported platforms
    }
  },

  getVibrations(): readonly HapticsRecord[] {
    return vibrationHistory;
  },
};

export const noopHapticsPort: HapticsPort = {
  impact: async () => {},
  vibrate: async () => {},
  getVibrations: () => [],
};
