import type {
  AdventureDefeatReason,
  ApplyLevelResultInput,
  ApplyLevelResultOutput,
} from './applyLevelResultTypes.js';
import { handleDefeat } from './applyDefeat.js';
import { handleVictory } from './applyVictory.js';
import { resolveDefeatReason } from './resolveDefeatReason.js';

export { resolveDefeatReason };
export type { AdventureDefeatReason, ApplyLevelResultInput, ApplyLevelResultOutput };

export function applyLevelResult(input: ApplyLevelResultInput): ApplyLevelResultOutput {
  const levelKey = String(input.levelNumber);
  const bestStars = input.previousEconomy.completedLevels[levelKey]?.stars ?? 0;

  if (input.processedAttempts.has(input.attemptId)) {
    const defeatReason = input.isVictory
      ? undefined
      : resolveDefeatReason(input.surrender, input.endResult, input.defeatReason);
    return {
      attemptId: input.attemptId,
      isDuplicate: true,
      isVictory: input.isVictory,
      defeatReason,
      starsEarned: 0,
      bestStars,
      isFirstWin: false,
      xpGained: 0,
      coinsGained: 0,
      lifeLost: false,
      nextEconomy: input.previousEconomy,
    };
  }

  return input.isVictory ? handleVictory(input) : handleDefeat(input);
}
