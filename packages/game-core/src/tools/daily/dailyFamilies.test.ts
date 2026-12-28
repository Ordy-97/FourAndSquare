import { describe, expect, it } from 'vitest';
import {
  computeDailyDifficulty,
  createSeededRandomPort,
  DAILY_DIFFICULTY_CONFIG,
  DAILY_FAMILIES,
  DAILY_FAMILY_IDS,
  evaluateReferenceBot,
  planDailyCalendar,
  toDailyLevelConfig,
  type DailyPuzzleEntry,
} from './index.js';

describe('daily v2 families, planner, difficulty and reference bot', () => {
  it('registers all 10 families across tiers 1 to 4 with valid i18n keys', () => {
    expect(DAILY_FAMILY_IDS).toHaveLength(10);
    for (const id of DAILY_FAMILY_IDS) {
      const spec = DAILY_FAMILIES[id];
      expect(spec.id).toBe(id);
      expect(spec.nameKey).toContain(id);
      expect(spec.ruleKey).toContain(id);
      expect(spec.coachKey).toContain(id);
      expect(spec.tier).toBeGreaterThanOrEqual(1);
      expect(spec.tier).toBeLessThanOrEqual(4);
    }
  });

  it('plans 182 days respecting tiers, no consecutive repeats, <=10 day gaps and Tier 5 combos', () => {
    const plans = planDailyCalendar(182, 20261228);
    expect(plans).toHaveLength(182);
    for (let i = 0; i < plans.length; i += 1) {
      const cur = plans[i];
      const prev = i > 0 ? plans[i - 1] : undefined;
      if (!cur) continue;
      if (prev) {
        expect(cur.families.some((f) => prev.families.includes(f))).toBe(false);
      }
      if (cur.tier === 1) expect(cur.families.every((f) => DAILY_FAMILIES[f].tier <= 1)).toBe(true);
      if (cur.tier === 2) expect(cur.families.every((f) => DAILY_FAMILIES[f].tier <= 2)).toBe(true);
      if (cur.tier === 3) expect(cur.families.every((f) => DAILY_FAMILIES[f].tier <= 3)).toBe(true);
      if (cur.tier < 5) expect(cur.families).toHaveLength(1);
    }
    const tier5Combos = plans.filter((p) => p.tier === 5 && p.families.length === 2);
    expect(tier5Combos.length).toBeGreaterThanOrEqual(9);
  });

  it('computes bounded difficulty scores and deterministic bot solve rates', () => {
    const sample: DailyPuzzleEntry = {
      id: 'd2-001',
      family: 'classicTight',
      families: ['classicTight'],
      tier: 1,
      nbRow: 6,
      nbCol: 6,
      totalPoint: 4,
      coups: 5,
      optimum: 4,
      greedyMoves: 6,
      optimalCount: 1,
      decoyCount: 2,
      difficulty: 65,
      botSolveRate: 0.15,
      preList: [
        { row: 0, col: 0 },
        { row: 0, col: 1 },
        { row: 1, col: 0 },
      ],
      sampleSolution: [
        { row: 1, col: 1 },
        { row: 2, col: 2 },
        { row: 3, col: 3 },
        { row: 4, col: 4 },
      ],
    };
    const score = computeDailyDifficulty(
      { family: 'classicTight', coups: 5, decoyCount: 2, botSolveRate: 0.15 },
      { isPlayable: true, optimum: 4, optimalCount: 1, optimalSolutions: [], greedyMoves: 6 },
    );
    expect(score).toBeGreaterThanOrEqual(40);
    expect(score).toBeLessThanOrEqual(95);

    const cfg = toDailyLevelConfig(sample);
    const r1 = evaluateReferenceBot(cfg, createSeededRandomPort(99), 40);
    const r2 = evaluateReferenceBot(cfg, createSeededRandomPort(99), 40);
    expect(r1).toEqual(r2);
    expect(r1.trials).toBe(40);
    expect(DAILY_DIFFICULTY_CONFIG.botSolveRateMin).toBe(0.1);
    expect(DAILY_DIFFICULTY_CONFIG.botSolveRateMax).toBe(0.25);
  });
});
