import { createPoint } from '../../grid/index.js';
import type { RandomPort } from '../../types.js';
import type { DailyFamilyId } from './dailyConfig.js';
import {
  addRandomInactive,
  allGridCells,
  pickRandom,
  ptKey,
  randInt,
  type CandidateSpec,
} from './dailyCandidateHelpers.js';
import {
  buildClassicCandidate,
  buildMazeCandidate,
  buildWideVisionCandidate,
} from './dailyFamilyBuildersA.js';
import {
  buildAnchorCandidate,
  buildDoubleStrikeCandidate,
} from './dailyFamilyBuildersAnchorDouble.js';
import {
  buildAimBigCandidate,
  buildDiagonalCandidate,
  buildGoldRushCandidate,
  buildSharedStonesCandidate,
  buildThawCandidate,
  pickHubInteriorPoints,
  pickIceCandidatesNearHub,
} from './dailyFamilyBuildersB.js';

const BUILDERS: Readonly<
  Record<DailyFamilyId, (size: 6 | 7, targetOpt: 4 | 5, rng: RandomPort) => CandidateSpec>
> = {
  classicTight: buildClassicCandidate,
  wideVision: buildWideVisionCandidate,
  maze: buildMazeCandidate,
  anchor: buildAnchorCandidate,
  doubleStrike: buildDoubleStrikeCandidate,
  goldRush: buildGoldRushCandidate,
  aimBig: buildAimBigCandidate,
  thaw: buildThawCandidate,
  sharedStones: buildSharedStonesCandidate,
  diagonal: buildDiagonalCandidate,
};

export function buildSingleFamilyCandidate(
  family: DailyFamilyId,
  size: 6 | 7,
  targetOpt: 4 | 5,
  rng: RandomPort,
): CandidateSpec {
  return BUILDERS[family](size, targetOpt, rng);
}

function collectReservedKeys(base: CandidateSpec): Set<string> {
  const reserved = new Set(base.preList.map(ptKey));
  for (const m of base.modifiers ?? []) {
    if ('dots' in m) for (const d of m.dots) reserved.add(ptKey(d));
  }
  return reserved;
}

function layerGold(base: CandidateSpec, size: 6 | 7, rng: RandomPort): CandidateSpec {
  const goldCells = pickHubInteriorPoints(base.preList, size);
  const g = pickRandom(rng, goldCells) ?? createPoint(2, 2);
  const totalPoint = base.squareSizes?.points ? randInt(rng, 12, 16) : Math.max(base.totalPoint, 4);
  return {
    ...base,
    totalPoint,
    modifiers: [...(base.modifiers ?? []), { type: 'gold', startsAtTurn: 1, dots: [g] }],
  };
}

function layerModifierOntoBase(
  base: CandidateSpec,
  layerFam: DailyFamilyId,
  size: 6 | 7,
  rng: RandomPort,
): CandidateSpec {
  const reserved = collectReservedKeys(base);
  if (layerFam === 'maze') {
    return { ...base, inactiveDots: addRandomInactive(size, reserved, randInt(rng, 4, 7), rng) };
  }
  if (layerFam === 'goldRush') return layerGold(base, size, rng);
  if (layerFam === 'thaw') {
    const icePool = pickIceCandidatesNearHub(base.preList, size).filter(
      (p) => !reserved.has(ptKey(p)),
    );
    const fallback = allGridCells(size).filter((p) => !reserved.has(ptKey(p)));
    const iceDot = pickRandom(rng, icePool.length > 0 ? icePool : fallback) ?? createPoint(2, 2);
    return {
      ...base,
      modifiers: [...(base.modifiers ?? []), { type: 'ice', startsAtTurn: 1, dots: [iceDot] }],
    };
  }
  if (layerFam === 'sharedStones') {
    const sh = [...base.preList].sort(() => rng.next() - 0.5);
    const take = Math.min(2, Math.max(1, sh.length - 3));
    return {
      ...base,
      preList: sh.slice(take),
      modifiers: [
        ...(base.modifiers ?? []),
        { type: 'neutral', startsAtTurn: 1, dots: sh.slice(0, take) },
      ],
    };
  }
  return base;
}

export function buildCandidateForFamilies(
  families: readonly DailyFamilyId[],
  size: 6 | 7,
  targetOpt: 4 | 5,
  rng: RandomPort,
): CandidateSpec {
  const primary = families[0] ?? 'classicTight';
  const secondary = families[1];
  if (!secondary) return buildSingleFamilyCandidate(primary, size, targetOpt, rng);
  const structural: readonly DailyFamilyId[] = [
    'diagonal',
    'wideVision',
    'aimBig',
    'anchor',
    'doubleStrike',
  ];
  const baseFam = structural.includes(secondary) ? secondary : primary;
  const layerFam = baseFam === primary ? secondary : primary;
  return layerModifierOntoBase(
    buildSingleFamilyCandidate(baseFam, size, targetOpt, rng),
    layerFam,
    size,
    rng,
  );
}
