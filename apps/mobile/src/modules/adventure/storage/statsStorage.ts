import type { StoragePort, VersionedStorage } from '../../../shared/storage/index.js';
import { createCapacitorStorage, createVersionedStorage } from '../../../shared/storage/index.js';
import {
  adventureStatsSchema,
  LEGACY_PITY_KEY,
  STATS_SCHEMA_VERSION,
  STATS_STORAGE_KEY,
  type AdventureStats,
  type LevelStats,
  type RecordResultInput,
} from './statsSchema.js';

export * from './statsSchema.js';

const defaultStats: AdventureStats = { levels: {}, hasClosed3x3: false, bestMovesByLevel: {} };
let activePort: StoragePort = createCapacitorStorage();
let activeStorage: VersionedStorage<AdventureStats> = buildStorage(activePort);
let cachedStats: AdventureStats = defaultStats;

function buildStorage(port: StoragePort): VersionedStorage<AdventureStats> {
  return createVersionedStorage<AdventureStats>({
    key: STATS_STORAGE_KEY,
    storage: port,
    currentVersion: STATS_SCHEMA_VERSION,
    schema: adventureStatsSchema,
    defaultData: defaultStats,
  });
}

export function setAdventureStatsStoragePort(port: StoragePort): void {
  activePort = port;
  activeStorage = buildStorage(port);
  cachedStats = defaultStats;
}

export function resetAdventureStatsForTests(port?: StoragePort): void {
  activePort = port ?? createCapacitorStorage();
  activeStorage = buildStorage(activePort);
  cachedStats = defaultStats;
}

export function getAdventureStats(): AdventureStats {
  return cachedStats;
}

export function getLevelStats(levelId: string): LevelStats {
  return (
    cachedStats.levels[levelId] ?? {
      attempts: 0,
      victories: 0,
      consecutiveFailures: 0,
      bestStars: 0,
      totalMoves: 0,
      averageMoves: 0,
      totalDurationMs: 0,
      averageDurationMs: 0,
    }
  );
}

function parseLegacyFailures(raw: string): Record<string, number> | null {
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const map = (parsed.data ?? parsed) as { consecutiveFailures?: Record<string, number> };
    return map.consecutiveFailures && typeof map.consecutiveFailures === 'object'
      ? map.consecutiveFailures
      : null;
  } catch {
    return null;
  }
}

async function migrateLegacyPity(current: AdventureStats): Promise<AdventureStats> {
  const legacyRaw = await activePort.getItem(LEGACY_PITY_KEY);
  if (!legacyRaw) return current;
  const rawFailures = parseLegacyFailures(legacyRaw);
  if (!rawFailures) return current;

  let migrated = false;
  const nextLevels = { ...current.levels };
  for (const [lvlId, count] of Object.entries(rawFailures)) {
    if (typeof count === 'number' && count > 0 && !nextLevels[lvlId]) {
      nextLevels[lvlId] = {
        attempts: count,
        victories: 0,
        consecutiveFailures: count,
        bestStars: 0,
        totalMoves: 0,
        averageMoves: 0,
        totalDurationMs: 0,
        averageDurationMs: 0,
      };
      migrated = true;
    }
  }
  if (!migrated) return current;
  const updated = { ...current, levels: nextLevels };
  await activeStorage.save(updated);
  return updated;
}

export async function loadAdventureStats(): Promise<AdventureStats> {
  const data = await activeStorage.load();
  cachedStats = await migrateLegacyPity(data);
  return cachedStats;
}

export function getReactionHistory(levelId: string): {
  readonly hasClosed3x3: boolean;
  readonly bestMoves: number | null;
} {
  return {
    hasClosed3x3: cachedStats.hasClosed3x3 ?? false,
    bestMoves: cachedStats.bestMovesByLevel?.[levelId] ?? null,
  };
}

export async function markClosed3x3Seen(): Promise<void> {
  if (cachedStats.hasClosed3x3) return;
  const nextStats: AdventureStats = { ...cachedStats, hasClosed3x3: true };
  cachedStats = nextStats;
  await activeStorage.save(nextStats);
}

export async function recordLevelResult(
  levelId: string,
  input: RecordResultInput,
): Promise<LevelStats> {
  const prev = getLevelStats(levelId);
  const attempts = prev.attempts + 1;
  const totalMoves = prev.totalMoves + input.movesCount;
  const totalDurationMs = prev.totalDurationMs + input.durationMs;

  const updated: LevelStats = {
    attempts,
    victories: input.isVictory ? prev.victories + 1 : prev.victories,
    consecutiveFailures: input.isVictory ? 0 : prev.consecutiveFailures + 1,
    bestStars: Math.max(prev.bestStars, input.starsEarned ?? 0),
    totalMoves,
    averageMoves: Number((totalMoves / attempts).toFixed(2)),
    totalDurationMs,
    averageDurationMs: Math.round(totalDurationMs / attempts),
  };

  const prevBest = cachedStats.bestMovesByLevel?.[levelId];
  const nextBestMap =
    input.isVictory && input.movesCount > 0 && (!prevBest || input.movesCount < prevBest)
      ? { ...cachedStats.bestMovesByLevel, [levelId]: input.movesCount }
      : (cachedStats.bestMovesByLevel ?? {});

  const nextStats: AdventureStats = {
    ...cachedStats,
    levels: { ...cachedStats.levels, [levelId]: updated },
    bestMovesByLevel: nextBestMap,
  };
  cachedStats = nextStats;
  await activeStorage.save(nextStats);
  return updated;
}
