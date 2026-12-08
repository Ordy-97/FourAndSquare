export {
  calculateLayout,
  pointToPixel,
  pixelToNearestPoint,
  resolveTolerance,
} from './geometry/index.js';
export type { BoardLayout, PixelPoint } from './geometry/index.js';

export {
  drawGrid,
  drawSquares,
  drawAids,
  drawDots,
  drawLastAiMove,
  drawHintRing,
  renderBoard,
} from './draw/index.js';
export type {
  BoardIllumination,
  BoardPalette,
  DrawLastAiMoveOptions,
  DrawHintRingOptions,
  RenderBoardParams,
} from './draw/index.js';

export {
  useBoardPalette,
  buildBoardPalette,
  useEndGameIllumination,
  END_GAME_ILLUMINATION_MS,
} from './hooks/index.js';
export type { EndGameIlluminationState, UseEndGameIlluminationOptions } from './hooks/index.js';

export { BoardCanvas, TurnTimer, ActivePlayerTimerSeconds } from './components/index.js';
export type { BoardCanvasProps, TurnTimerProps } from './components/index.js';

export { useAppVisibility, useGameSession, computeComboChain } from './session/index.js';
export type {
  GameSessionEvent,
  GameSessionOptions,
  GameSessionPorts,
  GameSessionReturn,
  PlayerController,
  SessionStatus,
} from './session/index.js';

export { createEffectsHandler, EFFECTS_POLICY } from './effects/index.js';
export type { EffectsHandlerOptions, EffectRule, SoundEffectSpec } from './effects/index.js';

export {
  computeProgress,
  easeOutCubic,
  easeOutQuad,
  isReducedMotionPreferred,
  useAnimationEngine,
  BOARD_ENTRANCE_ANIMATIONS,
  selectRandomEntrance,
  pickEntrance,
  defaultRandomPort,
} from './animations/index.js';
export {
  AI_POINT_APPEAR_DURATION_MS,
  ENTRANCE_MAX_DURATION_MS,
  GUIDED_REFUSED_SHAKE_MS,
  SQUARE_FORMED_DURATION_MS,
  SQUARE_SIZE_LABEL_DURATION_MS,
} from './config/index.js';
export type {
  BoardAnimation,
  BoardEntranceAnimation,
  ComboAnimation,
  PointAnimation,
  PointShakeAnimation,
  SquareAnimation,
  TacticalLabelAnimation,
} from './animations/index.js';

export { AUDIO_MANIFEST, getBoardAudio } from './audio/index.js';

export {
  setDebugSource,
  registerDebugGameOverHandler,
  registerEntranceController,
} from './debug/index.js';

export { BoardPlaygroundScreen } from './dev/index.js';
