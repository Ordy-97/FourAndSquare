export {
  calculateLayout,
  pointToPixel,
  pixelToNearestPoint,
  resolveTolerance,
} from './geometry/index.js';
export type { BoardLayout, PixelPoint } from './geometry/index.js';

export { drawGrid, drawSquares, drawAids, drawDots, renderBoard } from './draw/index.js';
export type { BoardPalette, RenderBoardParams } from './draw/index.js';

export { useBoardPalette, buildBoardPalette } from './hooks/index.js';

export { BoardCanvas, BonusTurnBanner } from './components/index.js';
export type { BoardCanvasProps, BonusTurnBannerProps } from './components/index.js';

export { useGameSession } from './session/index.js';
export type {
  GameSessionEvent,
  GameSessionOptions,
  GameSessionPorts,
  GameSessionReturn,
  SessionStatus,
} from './session/index.js';

export { createEffectsHandler } from './effects/index.js';
export type { EffectsHandlerOptions } from './effects/index.js';

export {
  computeProgress,
  easeOutCubic,
  easeOutQuad,
  isReducedMotionPreferred,
  useAnimationEngine,
} from './animations/index.js';
export type { BoardAnimation, PointAnimation, SquareAnimation } from './animations/index.js';

export { AUDIO_MANIFEST, getBoardAudio } from './audio/index.js';

export { setDebugSource } from './debug/index.js';

export { BoardPlaygroundScreen } from './dev/index.js';
