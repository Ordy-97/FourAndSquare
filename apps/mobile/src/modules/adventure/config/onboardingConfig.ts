export const GUIDED_STAGE_CELEBRATE_MS = 650;
export const GUIDED_STAGE_FADE_MS = 200;
export const GUIDED_STAGE_TRANSITION_MS = GUIDED_STAGE_CELEBRATE_MS + GUIDED_STAGE_FADE_MS;
export const GUIDED_STAGE_PROMPT_MS = 3200;
export const GUIDED_REFUSED_BUBBLE_THRESHOLD = 2;

export const OPPONENT_INTRO_DURATION_MS = 1500;
export const OPPONENT_INTRO_KEY = 'opponent-intro-level-2';

export const ONBOARDING_AVATAR_SEEDS = {
  player1: 'cobalt',
  ai: 'coral',
} as const;

export const YOUR_TURN_BUBBLE_DURATION_MS = 2000;
export const TACTICAL_COACH_BUBBLE_DURATION_MS = 3000;

export const AIMLESS_DETECTION_CONFIG = {
  aimlessMovesThreshold: 3,
  aimlessLevels: [1, 2, 3, 4, 5] as readonly number[],
} as const;

export const TACTICAL_FEEDBACK_CONFIG = {
  blockMinLevel: 4,
  forkMinLevel: 14,
  blockIntroKey: 'tactical-intro-block',
  forkIntroKey: 'tactical-intro-fork',
} as const;

export const OBJECTIVE_VISUAL_SQUARES_MAX = 6;
export const OBJECTIVE_FILL_ANIMATION_MS = 220;

export const LEVEL1_AUTO_TOUR_ENABLED = false;
