import { describe, expect, it } from 'vitest';
import { DEFAULT_SALON_CONFIG, type SalonConfig } from '../model/index.js';
import {
  buildSalonLevelConfig,
  describeSalonModeSummary,
  resolveSalonAiTier,
} from './salonGameConfig.js';

describe('salonGameConfig', () => {
  it('maps AI levels to correct numeric tiers', () => {
    expect(resolveSalonAiTier('beginner')).toBe(0);
    expect(resolveSalonAiTier('easy')).toBe(3);
    expect(resolveSalonAiTier('moyen')).toBe(5);
    expect(resolveSalonAiTier('hard')).toBe(7);
  });

  it('builds default local config correctly', () => {
    const config = buildSalonLevelConfig(DEFAULT_SALON_CONFIG);
    expect(config.nbRow).toBe(5);
    expect(config.nbCol).toBe(5);
    expect(config.mode).toBe('normal');
    expect(config.victoryCondition).toBe('maxSquares');
    expect(config.iaLevel).toBe(0);
    expect(config.turnTimer).toBeUndefined();
  });

  it('builds local chrono config with custom timer', () => {
    const custom: SalonConfig = {
      ...DEFAULT_SALON_CONFIG,
      localMode: 'chronoTurn',
      chronoSeconds: 15,
      targetScore: 5,
    };
    const config = buildSalonLevelConfig(custom);
    expect(config.mode).toBe('chronoTurn');
    expect(config.turnTimer).toBe(15);
    expect(config.totalPoint).toBe(5);
    expect(config.victoryCondition).toBe('targetScore');
  });

  it('builds local FAT config with 3 squares target', () => {
    const custom: SalonConfig = {
      ...DEFAULT_SALON_CONFIG,
      localMode: 'fat',
    };
    const config = buildSalonLevelConfig(custom);
    expect(config.mode).toBe('fat');
    expect(config.victoryCondition).toBe('fat');
    expect(config.totalPoint).toBe(3);
  });

  it('builds AI match config with tier and chrono', () => {
    const custom: SalonConfig = {
      ...DEFAULT_SALON_CONFIG,
      matchType: 'ai',
      aiLevel: 'hard',
      aiChronoSeconds: 10,
    };
    const config = buildSalonLevelConfig(custom);
    expect(config.iaLevel).toBe(7);
    expect(config.mode).toBe('chronoTurn');
    expect(config.turnTimer).toBe(10);
  });

  it('formats mode summary strings for local and AI', () => {
    const t = (k: string) => k;
    const localSummary = describeSalonModeSummary(DEFAULT_SALON_CONFIG, t);
    expect(localSummary).toContain('lounge.localDuel');

    const aiSummary = describeSalonModeSummary(
      { ...DEFAULT_SALON_CONFIG, matchType: 'ai', aiLevel: 'moyen' },
      t,
    );
    expect(aiSummary).toContain('lounge.soloAi');
    expect(aiSummary).toContain('lounge.aiMoyen');
  });
});
