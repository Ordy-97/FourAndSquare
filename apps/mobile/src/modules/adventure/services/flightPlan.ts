import { SEQUENCE_DURATIONS, SEQUENCE_EASING } from '../config/sequenceConfig.js';

export interface RectLike {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export interface FlightPlan {
  readonly startX: number;
  readonly startY: number;
  readonly targetX: number;
  readonly targetY: number;
  readonly deltaX: number;
  readonly deltaY: number;
  readonly durationMs: number;
  readonly easing: string;
  readonly keyframes: readonly Keyframe[];
}

export function computeFlightPlan(
  source: RectLike,
  target: RectLike,
  durationMs: number = SEQUENCE_DURATIONS.tokenFlightMs,
): FlightPlan {
  const startX = Math.round(source.left + source.width / 2);
  const startY = Math.round(source.top + source.height / 2);
  const targetX = Math.round(target.left + target.width / 2);
  const targetY = Math.round(target.top + target.height / 2);
  const deltaX = targetX - startX;
  const deltaY = targetY - startY;

  // Arc path with slight upward loft
  const midX = Math.round(deltaX * 0.45);
  const midY = Math.round(deltaY * 0.25 - 25);

  const keyframes: Keyframe[] = [
    { transform: 'translate(0px, 0px) scale(1)', opacity: 1 },
    { transform: `translate(${midX}px, ${midY}px) scale(1.25)`, opacity: 1 },
    { transform: `translate(${deltaX}px, ${deltaY}px) scale(0.6)`, opacity: 0.85 },
  ];

  return Object.freeze({
    startX,
    startY,
    targetX,
    targetY,
    deltaX,
    deltaY,
    durationMs,
    easing: SEQUENCE_EASING.flight,
    keyframes: Object.freeze(keyframes),
  });
}
