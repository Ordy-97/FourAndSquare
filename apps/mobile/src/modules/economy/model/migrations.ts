import type { MigrationStep } from '../../../shared/storage/index.js';
import { defaultAdRewardsClaimed, defaultBonusInventory } from './schema.js';

function migrateLevelRecordToV3(raw: unknown): unknown {
  if (typeof raw !== 'object' || raw === null) return raw;
  const entry = raw as Record<string, unknown>;
  const rawStars = typeof entry.stars === 'number' ? entry.stars : 0;
  const stars = Math.max(0, Math.min(3, Math.floor(rawStars)));
  const existingSlots =
    typeof entry.slots === 'object' && entry.slots !== null ? entry.slots : undefined;
  return {
    ...entry,
    stars,
    slots: existingSlots ?? {
      win: stars >= 1,
      motif: stars >= 2,
      challenge: stars >= 3,
    },
  };
}

function migrateCompletedLevelsToV3(rawCompleted: unknown): Record<string, unknown> {
  if (typeof rawCompleted !== 'object' || rawCompleted === null) return {};
  const out: Record<string, unknown> = {};
  for (const [levelId, rec] of Object.entries(rawCompleted as Record<string, unknown>)) {
    out[levelId] = migrateLevelRecordToV3(rec);
  }
  return out;
}

function toStringArray(value: unknown, fallback: readonly string[]): string[] {
  return Array.isArray(value) ? [...value] : [...fallback];
}

function toNumberArray(value: unknown, fallback: readonly number[]): number[] {
  return Array.isArray(value) ? [...value] : [...fallback];
}

function migrateAdRewardsClaimedToV4(raw: unknown) {
  const claimed =
    typeof raw === 'object' && raw !== null ? (raw as Record<string, unknown>) : undefined;
  return {
    defeatLifeRefundIds: toStringArray(
      claimed?.defeatLifeRefundIds,
      defaultAdRewardsClaimed.defeatLifeRefundIds,
    ),
    doubledVictoryIds: toStringArray(
      claimed?.doubledVictoryIds,
      defaultAdRewardsClaimed.doubledVictoryIds,
    ),
    doubledChestChapters: toNumberArray(
      claimed?.doubledChestChapters,
      defaultAdRewardsClaimed.doubledChestChapters,
    ),
  };
}

export const economyMigrations: readonly MigrationStep[] = [
  {
    toVersion: 2,
    migrate: (oldData: unknown): unknown => {
      if (typeof oldData !== 'object' || oldData === null) {
        return oldData;
      }
      const record = oldData as Record<string, unknown>;
      return {
        ...record,
        bonusInventory:
          typeof record.bonusInventory === 'object' && record.bonusInventory !== null
            ? record.bonusInventory
            : { ...defaultBonusInventory },
        giftedLevelsCredited: Array.isArray(record.giftedLevelsCredited)
          ? record.giftedLevelsCredited
          : [],
        claimedAttemptIds: Array.isArray(record.claimedAttemptIds) ? record.claimedAttemptIds : [],
        claimedChests: Array.isArray(record.claimedChests) ? record.claimedChests : [],
      };
    },
  },
  {
    toVersion: 3,
    migrate: (oldData: unknown): unknown => {
      if (typeof oldData !== 'object' || oldData === null) {
        return oldData;
      }
      const record = oldData as Record<string, unknown>;
      return {
        ...record,
        completedLevels: migrateCompletedLevelsToV3(record.completedLevels),
      };
    },
  },
  {
    toVersion: 4,
    migrate: (oldData: unknown): unknown => {
      if (typeof oldData !== 'object' || oldData === null) {
        return oldData;
      }
      const record = oldData as Record<string, unknown>;
      return {
        ...record,
        adRewardsClaimed: migrateAdRewardsClaimedToV4(record.adRewardsClaimed),
      };
    },
  },
];
