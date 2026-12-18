import type { SaveSummary } from '../../save-transfer/index.js';
import { calculateTotalStars, useEconomyStore } from '../../economy/index.js';
import { useSanctuaryStore } from '../../sanctuary/index.js';
import type { CloudSaveSummary } from '../model/types.js';

export function buildLocalCloudSaveSummary(): CloudSaveSummary {
  const economy = useEconomyStore.getState();
  const completedNumbers = Object.keys(economy.completedLevels)
    .map(Number)
    .filter((num) => Number.isFinite(num) && num > 0);
  const highestCompleted = completedNumbers.length > 0 ? Math.max(...completedNumbers) : 0;
  const builtTiers = Object.values(useSanctuaryStore.getState().progress).reduce(
    (sum, entry) => sum + entry.builtTiers,
    0,
  );
  return {
    xp: economy.xp,
    totalStars: calculateTotalStars(economy.completedLevels),
    levelReached: Math.max(1, highestCompleted + (highestCompleted > 0 ? 1 : 0)),
    builtTiers,
    coins: economy.coins,
  };
}

export function cloudSummaryToSaveSummary(summary: CloudSaveSummary): SaveSummary {
  return {
    levelReached: summary.levelReached,
    totalStars: summary.totalStars,
    coins: summary.coins,
  };
}

export function isRemoteSaveAhead(local: CloudSaveSummary, remote: CloudSaveSummary): boolean {
  if (remote.levelReached !== local.levelReached) return remote.levelReached > local.levelReached;
  if (remote.totalStars !== local.totalStars) return remote.totalStars > local.totalStars;
  if (remote.xp !== local.xp) return remote.xp > local.xp;
  return remote.builtTiers > local.builtTiers;
}

export function shouldPromptCloudMerge(
  local: CloudSaveSummary,
  remote: CloudSaveSummary,
  localLastSyncedAt: string | null,
  remoteUpdatedAt: string,
): boolean {
  const remoteNewer =
    !localLastSyncedAt || Date.parse(remoteUpdatedAt) > Date.parse(localLastSyncedAt);
  return remoteNewer && isRemoteSaveAhead(local, remote);
}

export function isLocalProgressEmpty(local: CloudSaveSummary): boolean {
  return local.xp === 0 && local.totalStars === 0 && local.builtTiers === 0 && local.coins === 0;
}
