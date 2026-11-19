import type { MigrationStep } from '../../../shared/storage/index.js';
import { defaultBonusInventory } from './schema.js';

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
];
