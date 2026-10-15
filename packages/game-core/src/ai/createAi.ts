import type { GameState } from '../turn/index.js';
import type { Point } from '../grid/index.js';
import type { RandomPort } from '../types.js';
import type { AiInstance, AiProfile, AiProfileKey, ChooseMoveOptions } from './types.js';
import { resolveAiProfile } from './profiles.js';
import { chooseMove } from './chooseMove.js';

export function createAi(
  profileInput: AiProfile | AiProfileKey | number,
  random: RandomPort,
): AiInstance {
  const profile = resolveAiProfile(profileInput);
  return Object.freeze({
    profile,
    chooseMove(state: GameState, options?: ChooseMoveOptions): Point | null {
      return chooseMove(state, profile, random, options);
    },
  });
}
