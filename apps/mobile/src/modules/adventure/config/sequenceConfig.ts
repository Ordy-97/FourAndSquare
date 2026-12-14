export const SEQUENCE_DURATIONS = {
  illuminateMs: 1800,
  victoryIlluminateMs: 2600,
  starInitialDelayMs: 2150,
  victoryModalFallbackMs: 2150,
  starInitialDelayMutedMs: 300,
  starIntervalMs: 420,
  xpCoinCountMs: 900,
  celebrateTotalMs: 4350,
  tokenFlightMs: 600,
  motifFlightMs: 620,
  motifAbsorbMs: 520,
  stoneFillHoldMs: 800,
  counterIncrementMs: 400,
  mapReturnTotalMs: 1200,
  pawnReturnScrollMs: 550,
  pawnStepMs: 700,
  objectiveDelayMs: 750,
  postSkipObjectiveDelayMs: 1900,
  pawnSettleDelayMs: 600,
} as const;

export const SEQUENCE_EASING = {
  counter: 'cubic-bezier(0.2, 0.8, 0.3, 1)',
  flight: 'cubic-bezier(0.25, 0.1, 0.25, 1)',
  pawn: 'cubic-bezier(0.4, 0, 0.2, 1)',
} as const;
