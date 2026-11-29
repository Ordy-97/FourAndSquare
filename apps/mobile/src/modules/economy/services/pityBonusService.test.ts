import { describe, expect, it } from 'vitest';
import { pityBonusOffer } from './pityBonusService.js';

describe('pityBonusService', () => {
  it('returns null when consecutive failures are below 3', () => {
    expect(pityBonusOffer('puzzle', 0)).toBeNull();
    expect(pityBonusOffer('puzzle', 1)).toBeNull();
    expect(pityBonusOffer('puzzle', 2)).toBeNull();
  });

  describe('string levelType mapping at threshold >= 3', () => {
    it('returns hint for puzzle or noConcede', () => {
      expect(pityBonusOffer('puzzle', 3)).toBe('hint');
      expect(pityBonusOffer('noConcede', 3)).toBe('hint');
    });

    it('returns undo for moves limit', () => {
      expect(pityBonusOffer('moves', 3)).toBe('undo');
      expect(pityBonusOffer('movesCeiling', 4)).toBe('undo');
    });

    it('returns hourglass for chrono or timer', () => {
      expect(pityBonusOffer('chrono', 3)).toBe('hourglass');
      expect(pityBonusOffer('timer', 3)).toBe('hourglass');
      expect(pityBonusOffer('chronoTurn', 3)).toBe('hourglass');
    });

    it('returns replay for FAT or racer / race', () => {
      expect(pityBonusOffer('fat', 3)).toBe('replay');
      expect(pityBonusOffer('race', 3)).toBe('replay');
      expect(pityBonusOffer('racer', 5)).toBe('replay');
    });

    it('returns lock for fork or blocker', () => {
      expect(pityBonusOffer('fork', 3)).toBe('lock');
      expect(pityBonusOffer('fourchette', 3)).toBe('lock');
      expect(pityBonusOffer('blocker', 3)).toBe('lock');
    });

    it('defaults to hint for unknown type', () => {
      expect(pityBonusOffer('unknown-mode', 3)).toBe('hint');
    });
  });

  describe('context object mapping at threshold >= 3', () => {
    it('returns hint when isPuzzle or archetype puzzle is true', () => {
      expect(pityBonusOffer({ isPuzzle: true }, 3)).toBe('hint');
      expect(pityBonusOffer({ archetype: 'puzzle' }, 3)).toBe('hint');
    });

    it('returns hourglass when timerSeconds or chronoTurnSeconds is present', () => {
      expect(pityBonusOffer({ timerSeconds: 60 }, 3)).toBe('hourglass');
      expect(pityBonusOffer({ chronoTurnSeconds: 10 }, 3)).toBe('hourglass');
    });

    it('returns replay for fat archetype or racer style', () => {
      expect(pityBonusOffer({ archetype: 'fat' }, 3)).toBe('replay');
      expect(pityBonusOffer({ aiStyle: 'racer' }, 3)).toBe('replay');
    });

    it('returns lock for fork intent or blocker style', () => {
      expect(pityBonusOffer({ intent: 'fork' }, 3)).toBe('lock');
      expect(pityBonusOffer({ aiStyle: 'blocker' }, 3)).toBe('lock');
    });

    it('returns undo for moves ceiling when no timer is present', () => {
      expect(pityBonusOffer({ moves: 12 }, 3)).toBe('undo');
    });
  });
});
