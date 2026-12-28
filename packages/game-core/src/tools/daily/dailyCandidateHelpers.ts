import type {
  BoardModifier,
  CustomObjective,
  LevelConfig,
  SquareSizesConfig,
} from '../../config/index.js';
import { parseLevelConfig } from '../../config/index.js';
import type { Point } from '../../grid/index.js';
import { createGrid } from '../../grid/index.js';
import { detectNewSquares, isTiltedAllowed } from '../../squares/index.js';
import { ptKey } from './dailyDecoyHelpers.js';

export {
  addRandomInactive,
  addUniquePts,
  allGridCells,
  pickRandom,
  ptKey,
  randInt,
  tryPlaceDecoys,
  type PlaceDecoysParams,
} from './dailyDecoyHelpers.js';

export interface CandidateSpec {
  readonly nbRow: 6 | 7;
  readonly nbCol: 6 | 7;
  readonly totalPoint: number;
  readonly preList: readonly Point[];
  readonly inactiveDots?: readonly Point[];
  readonly pointToHit?: Point | null;
  readonly modifiers?: readonly BoardModifier[];
  readonly objective?: CustomObjective;
  readonly allowTilted?: boolean;
  readonly squareSizes?: SquareSizesConfig;
}

export function hasInitialCompletedSquares(cfg: LevelConfig): boolean {
  const iceDots: Point[] = [];
  const neutralDots: Point[] = [];
  for (const m of cfg.modifiers ?? []) {
    if (m.type === 'ice') iceDots.push(...m.dots);
    if (m.type === 'neutral') neutralDots.push(...m.dots);
  }
  const preList = [
    ...cfg.preList,
    ...neutralDots.map((point) => ({ point, player: 'neutral' as const })),
  ];
  const grid = createGrid(cfg.nbRow, cfg.nbCol, [...cfg.inactiveDots, ...iceDots], preList);
  const allowTilted = isTiltedAllowed(cfg);
  return cfg.preList.some((pre) => {
    if (pre.player !== 'player1') return false;
    const sq = detectNewSquares(grid, pre.point, 'player1', {
      pointToHit: cfg.pointToHit ?? undefined,
      allowTilted,
      squareSizes: cfg.squareSizes,
    });
    return sq.some((s) => s.counted !== false);
  });
}

export function toCandidateLevelConfig(spec: CandidateSpec, coups: number): LevelConfig {
  return parseLevelConfig({
    nbRow: spec.nbRow,
    nbCol: spec.nbCol,
    only: true,
    iaLevel: 0,
    totalPoint: spec.totalPoint,
    coups,
    preList: spec.preList.map((point) => ({ point, player: 'player1' })),
    inactiveDots: spec.inactiveDots ?? [],
    pointToHit: spec.pointToHit ?? null,
    modifiers: spec.modifiers ?? [],
    objective: spec.objective,
    allowTilted: spec.allowTilted,
    squareSizes: spec.squareSizes,
    bonusPolicy: { allowed: 'none', pure: true, starsRequireNoBonus: true },
  });
}

export function canonicalBoardKey(spec: CandidateSpec): string {
  const sortPts = (pts?: readonly Point[]) => (pts ?? []).map(ptKey).sort().join(';');
  return `${spec.nbRow}:${spec.totalPoint}:${sortPts(spec.preList)}|I:${sortPts(spec.inactiveDots)}|H:${spec.pointToHit ? ptKey(spec.pointToHit) : ''}|M:${JSON.stringify(spec.modifiers ?? [])}|O:${JSON.stringify(spec.objective ?? null)}|T:${Boolean(spec.allowTilted)}|S:${JSON.stringify(spec.squareSizes ?? null)}`;
}
