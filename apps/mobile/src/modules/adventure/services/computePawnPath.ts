import {
  MAP_AMPLITUDE_PERCENT,
  MAP_CYCLE_LENGTH,
  MAP_NODE_STEP_Y,
} from '../config/adventureConfig.js';
import { SEQUENCE_DURATIONS } from '../config/sequenceConfig.js';
import { computeNodePositions } from './nodePositions.js';

export interface PawnWaypoint {
  readonly xPercent: number;
  readonly yOffsetPx: number;
}

export interface PawnPath {
  readonly fromLevel: number;
  readonly toLevel: number;
  readonly isChapterCrossing: boolean;
  readonly durationMs: number;
  readonly startPosition: PawnWaypoint;
  readonly targetPosition: PawnWaypoint;
  readonly waypoints: readonly PawnWaypoint[];
}

const DEFAULT_LEVELS_PER_CHAPTER = 6;
const PORTAL_PASS_OFFSET_Y = 60;

function computeWavePoint(yOffset: number, baseStepY: number): number {
  const normalizedIndex = yOffset / baseStepY;
  const angle = ((normalizedIndex % MAP_CYCLE_LENGTH) / MAP_CYCLE_LENGTH) * Math.PI * 2;
  return Math.round(50 + MAP_AMPLITUDE_PERCENT * Math.sin(angle));
}

function buildSameChapterWaypoints(start: PawnWaypoint, target: PawnWaypoint): PawnWaypoint[] {
  const steps = 4;
  const pts: PawnWaypoint[] = [start];
  for (let i = 1; i < steps; i += 1) {
    const frac = i / steps;
    const y = Math.round(start.yOffsetPx + (target.yOffsetPx - start.yOffsetPx) * frac);
    const x = computeWavePoint(y, MAP_NODE_STEP_Y);
    pts.push({ xPercent: x, yOffsetPx: y });
  }
  pts.push(target);
  return pts;
}

export function computePawnPath(
  fromLevel: number,
  toLevel: number,
  levelsPerChapter: number = DEFAULT_LEVELS_PER_CHAPTER,
): PawnPath {
  const fromChap = Math.floor((fromLevel - 1) / levelsPerChapter);
  const toChap = Math.floor((toLevel - 1) / levelsPerChapter);
  const isChapterCrossing = fromChap !== toChap;

  const positions = computeNodePositions(levelsPerChapter);
  const fromIdx = (fromLevel - 1) % levelsPerChapter;
  const toIdx = (toLevel - 1) % levelsPerChapter;

  const startNode = positions[fromIdx] ?? { xPercent: 50, yOffsetPx: 0 };
  const targetNode = positions[toIdx] ?? { xPercent: 50, yOffsetPx: MAP_NODE_STEP_Y };

  const startPos: PawnWaypoint = { xPercent: startNode.xPercent, yOffsetPx: startNode.yOffsetPx };
  const targetPos: PawnWaypoint = {
    xPercent: targetNode.xPercent,
    yOffsetPx: targetNode.yOffsetPx,
  };

  let waypoints: PawnWaypoint[];
  if (!isChapterCrossing) {
    waypoints = buildSameChapterWaypoints(startPos, targetPos);
  } else {
    // Crosses portal: Node -> Portal (center) -> Next chapter first node
    const portalY = startPos.yOffsetPx + PORTAL_PASS_OFFSET_Y;
    waypoints = [
      startPos,
      { xPercent: 50, yOffsetPx: portalY },
      { xPercent: targetPos.xPercent, yOffsetPx: portalY + PORTAL_PASS_OFFSET_Y },
    ];
  }

  return Object.freeze({
    fromLevel,
    toLevel,
    isChapterCrossing,
    durationMs: SEQUENCE_DURATIONS.pawnStepMs,
    startPosition: startPos,
    targetPosition: targetPos,
    waypoints: Object.freeze(waypoints),
  });
}

export function interpolatePawnPosition(path: PawnPath, progress: number): PawnWaypoint {
  const clamped = Math.max(0, Math.min(1, progress));
  const pts = path.waypoints;
  if (pts.length <= 1) return path.startPosition;

  const totalSegments = pts.length - 1;
  const segmentIndex = Math.min(Math.floor(clamped * totalSegments), totalSegments - 1);
  const segmentFraction = clamped * totalSegments - segmentIndex;

  const p0 = pts[segmentIndex];
  const p1 = pts[segmentIndex + 1];
  if (!p0 || !p1) return path.targetPosition;

  return {
    xPercent: Math.round(p0.xPercent + (p1.xPercent - p0.xPercent) * segmentFraction),
    yOffsetPx: Math.round(p0.yOffsetPx + (p1.yOffsetPx - p0.yOffsetPx) * segmentFraction),
  };
}
