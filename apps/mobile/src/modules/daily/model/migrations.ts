import type { MigrationStep } from '../../../shared/storage/index.js';

export const dailyMigrations: readonly MigrationStep[] = [
  {
    toVersion: 2,
    migrate: (oldData: unknown): unknown => {
      if (typeof oldData !== 'object' || oldData === null) return oldData;
      return {
        ...(oldData as Record<string, unknown>),
        freezes: 0,
        lastFreezeDate: null,
      };
    },
  },
  {
    toVersion: 3,
    migrate: (oldData: unknown): unknown => {
      if (typeof oldData !== 'object' || oldData === null) return oldData;
      const rec = oldData as Record<string, unknown>;
      return {
        ...rec,
        seenFamilies: Array.isArray(rec.seenFamilies) ? rec.seenFamilies : [],
      };
    },
  },
];
