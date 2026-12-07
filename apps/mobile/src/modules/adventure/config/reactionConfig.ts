export type ReactionKind =
  | 'record_broken'
  | 'first_3x3'
  | 'nested_square'
  | 'combo'
  | 'flawless'
  | 'streak'
  | 'comeback'
  | 'close_call'
  | 'fork'
  | 'block';

export const REACTION_MIN_GAP_MS = 2000;
export const REACTION_DISPLAY_MS = 1800;
export const REACTION_MAX_PER_MATCH = 6;

export const REACTION_PRIORITY: Readonly<Record<ReactionKind, number>> = {
  record_broken: 100,
  first_3x3: 95,
  flawless: 90,
  nested_square: 85,
  combo: 80,
  comeback: 75,
  streak: 70,
  close_call: 65,
  fork: 60,
  block: 50,
};

export const REACTION_KEYS: Readonly<Record<ReactionKind, string>> = {
  record_broken: 'adventure.play.reactions.recordBroken',
  first_3x3: 'adventure.play.reactions.first3x3',
  nested_square: 'adventure.play.reactions.nestedSquare',
  combo: 'adventure.play.reactions.combo',
  flawless: 'adventure.play.reactions.flawless',
  streak: 'adventure.play.reactions.streak',
  comeback: 'adventure.play.reactions.comeback',
  close_call: 'adventure.play.reactions.closeCall',
  fork: 'adventure.play.reactions.fork',
  block: 'adventure.play.reactions.block',
};
