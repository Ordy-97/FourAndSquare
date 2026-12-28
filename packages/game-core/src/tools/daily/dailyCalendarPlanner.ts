import {
  DAILY_COMBINABLE_PAIRS,
  DAILY_DIFFICULTY_CONFIG,
  DAILY_FAMILY_TIERS,
  DAILY_POOL_SIZE,
  type DailyFamilyId,
  type DailyFamilyTierConfig,
} from './dailyConfig.js';
import { createSeededRandomPort } from './dailyReferenceBot.js';

export interface DailySlotPlan {
  readonly index: number;
  readonly day: number;
  readonly tier: 1 | 2 | 3 | 4 | 5;
  readonly family: DailyFamilyId;
  readonly families: readonly DailyFamilyId[];
  readonly gridSize: 6 | 7;
  readonly targetOptimum: 4 | 5;
}

function getTierConfigForDay(day: number): DailyFamilyTierConfig {
  const found = DAILY_FAMILY_TIERS.find((t) => day >= t.startDay && day <= t.endDay);
  if (!found) throw new Error(`No daily tier config for day ${day}`);
  return found;
}

function sharesFamily(a: readonly DailyFamilyId[], b: readonly DailyFamilyId[]): boolean {
  return a.some((fam) => b.includes(fam));
}

function pickUrgentFamily(
  available: readonly DailyFamilyId[],
  lastSeen: Map<DailyFamilyId, number>,
  day: number,
  prevFamilies: readonly DailyFamilyId[],
): DailyFamilyId | null {
  let mostOverdue: DailyFamilyId | null = null;
  let maxGap = -1;
  const maxAllowed = DAILY_DIFFICULTY_CONFIG.maxGapBetweenFamilyAppearances;
  for (const fam of available) {
    if (prevFamilies.includes(fam)) continue;
    const last = lastSeen.get(fam);
    if (last === undefined) return fam;
    const gap = day - last;
    if (gap >= maxAllowed - 1 && gap > maxGap) {
      maxGap = gap;
      mostOverdue = fam;
    }
  }
  return mostOverdue;
}

function pickWeightedFamily(
  available: readonly DailyFamilyId[],
  lastSeen: Map<DailyFamilyId, number>,
  prevFamilies: readonly DailyFamilyId[],
  rngNext: () => number,
): DailyFamilyId {
  const candidates = available.filter((fam) => !prevFamilies.includes(fam));
  const pool = candidates.length > 0 ? candidates : [...available];
  const unseen = pool.filter((fam) => !lastSeen.has(fam));
  if (unseen.length > 0) {
    return unseen[Math.floor(rngNext() * unseen.length)] ?? pool[0] ?? 'classicTight';
  }
  const scored = pool.map((fam) => ({ fam, key: rngNext() - (lastSeen.get(fam) ?? 0) * 0.005 }));
  scored.sort((a, b) => a.key - b.key);
  return scored[0]?.fam ?? 'classicTight';
}

function pickCombinedPair(
  prevFamilies: readonly DailyFamilyId[],
  pairCursor: { value: number },
  pairOrder: readonly (readonly [DailyFamilyId, DailyFamilyId])[],
): readonly [DailyFamilyId, DailyFamilyId] {
  for (let i = 0; i < pairOrder.length; i += 1) {
    const pair = pairOrder[(pairCursor.value + i) % pairOrder.length];
    if (pair && !sharesFamily(pair, prevFamilies)) {
      pairCursor.value = (pairCursor.value + i + 1) % pairOrder.length;
      return pair;
    }
  }
  const fallback = pairOrder[pairCursor.value % pairOrder.length] ?? DAILY_COMBINABLE_PAIRS[0];
  pairCursor.value += 1;
  return fallback ?? ['maze', 'goldRush'];
}

function shufflePairs(rngNext: () => number): (readonly [DailyFamilyId, DailyFamilyId])[] {
  const arr = [...DAILY_COMBINABLE_PAIRS];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rngNext() * (i + 1));
    const [tmp, swap] = [arr[i], arr[j]];
    if (tmp && swap) [arr[i], arr[j]] = [swap, tmp];
  }
  return arr;
}

function computeTier5ComboDays(rngNext: () => number): Set<number> {
  const comboDays = new Set<number>();
  for (let start = 113; start <= DAILY_POOL_SIZE; start += 7) {
    comboDays.add(Math.min(DAILY_POOL_SIZE, start + 1 + Math.floor(rngNext() * 5)));
  }
  return comboDays;
}

interface SlotParams {
  readonly tierCfg: DailyFamilyTierConfig;
  readonly day: number;
  readonly prevFamilies: readonly DailyFamilyId[];
  readonly lastSeen: Map<DailyFamilyId, number>;
  readonly comboDays: Set<number>;
  readonly pairCursor: { value: number };
  readonly pairOrder: readonly (readonly [DailyFamilyId, DailyFamilyId])[];
  readonly rngNext: () => number;
}

function chooseSlotFamilies(p: SlotParams): readonly DailyFamilyId[] {
  if (p.tierCfg.tier === 5 && p.comboDays.has(p.day)) {
    return pickCombinedPair(p.prevFamilies, p.pairCursor, p.pairOrder);
  }
  const urgent = pickUrgentFamily(p.tierCfg.availableFamilies, p.lastSeen, p.day, p.prevFamilies);
  return [
    urgent ??
      pickWeightedFamily(p.tierCfg.availableFamilies, p.lastSeen, p.prevFamilies, p.rngNext),
  ];
}

export function planDailyCalendar(count = DAILY_POOL_SIZE, seed = 20261228): DailySlotPlan[] {
  const rng = createSeededRandomPort(seed);
  const rngNext = () => rng.next();
  const lastSeen = new Map<DailyFamilyId, number>();
  const pairOrder = shufflePairs(rngNext);
  const pairCursor = { value: 0 };
  const comboDays = computeTier5ComboDays(rngNext);
  const plans: DailySlotPlan[] = [];
  let prevFamilies: readonly DailyFamilyId[] = [];
  for (let idx = 0; idx < count; idx += 1) {
    const day = idx + 1;
    const tierCfg = getTierConfigForDay(day);
    const families = chooseSlotFamilies({
      tierCfg,
      day,
      prevFamilies,
      lastSeen,
      comboDays,
      pairCursor,
      pairOrder,
      rngNext,
    });
    for (const fam of families) lastSeen.set(fam, day);
    prevFamilies = families;
    plans.push({
      index: idx,
      day,
      tier: tierCfg.tier,
      family: families[0] ?? 'classicTight',
      families,
      gridSize: rngNext() < 0.5 ? 6 : 7,
      targetOptimum: rngNext() < 0.55 ? 4 : 5,
    });
  }
  return plans;
}
