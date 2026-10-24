import type { GameState } from '../turn/index.js';
import type { Point } from '../grid/index.js';
import type { RandomPort } from '../types.js';
import type { AiStyle } from '../config/index.js';
import type { AiInstance, AiProfile, AiProfileKey, ChooseMoveOptions } from './types.js';
import { resolveAiProfile } from './profiles.js';
import { applyAiStyle } from './styles.js';
import { chooseMove } from './chooseMove.js';

export function createAi(
  profileInput: AiProfile | AiProfileKey | number,
  random: RandomPort,
  style: AiStyle = 'balanced',
): AiInstance {
  const baseProfile = resolveAiProfile(profileInput);
  const profile = applyAiStyle(baseProfile, style);
  return Object.freeze({
    profile,
    chooseMove(state: GameState, options?: ChooseMoveOptions): Point | null {
      return chooseMove(state, profile, random, options);
    },
  });
}
