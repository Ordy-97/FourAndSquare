import { useEffect, useState } from 'react';
import { MAX_LIVES } from '../config/index.js';
import type { LivesDisplayInfo } from '../model/index.js';
import {
  calculateRegeneratedLives,
  formatCooldown,
  formatFullRecharge,
} from '../services/index.js';
import { getEconomyClock } from '../store/economyClock.js';
import { resolveLifeRegenIntervalMs, useEconomyStore } from '../store/index.js';

export function useLives(): LivesDisplayInfo {
  const lives = useEconomyStore((s) => s.lives);
  const lastLostTimestamp = useEconomyStore((s) => s.lastLifeLostTimestamp);
  const completedLevels = useEconomyStore((s) => s.completedLevels);
  const syncLives = useEconomyStore((s) => s.syncLives);
  const intervalMs = resolveLifeRegenIntervalMs(completedLevels);

  const [, setTick] = useState(0);

  useEffect(() => {
    if (lives >= MAX_LIVES || lastLostTimestamp === null) {
      return;
    }

    const intervalId = setInterval(() => {
      const now = getEconomyClock().now();
      const regen = calculateRegeneratedLives(lives, lastLostTimestamp, now, intervalMs);
      if (regen.lives > lives) {
        syncLives(now);
      } else {
        setTick((t) => t + 1);
      }
    }, 1000);

    return () => {
      clearInterval(intervalId);
    };
  }, [lives, lastLostTimestamp, intervalMs, syncLives]);

  const now = getEconomyClock().now();
  const regen = calculateRegeneratedLives(lives, lastLostTimestamp, now, intervalMs);

  return {
    lives: regen.lives,
    maxLives: MAX_LIVES,
    formattedCountdown: formatCooldown(regen.remainingCooldownMs),
    remainingCooldownMs: regen.remainingCooldownMs,
    remainingFullRechargeMs: regen.remainingFullRechargeMs,
    formattedFullRecharge: formatFullRecharge(regen.remainingFullRechargeMs),
  };
}
