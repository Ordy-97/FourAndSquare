import { isFeatureEnabled } from '../../../shared/config/index.js';
import type { ActiveDiscovery } from '../../discovery/index.js';
import type { ActiveBuildPresentation } from '../../sanctuary/index.js';
import type { ActiveStoneFillState } from '../hooks/useStoneFillPhase.js';
import type { Chapter } from '../model/types.js';

export function resolveChapterHighlight(
  activeDiscovery: ActiveDiscovery | null,
  chapter: Chapter,
  firstChapterId?: string,
): 'sanctuaryGhost' | 'firstStone' | null {
  if (!activeDiscovery) return null;
  if (activeDiscovery.id === 'sanctuaryGhost' && chapter.number === 1) return 'sanctuaryGhost';
  const targetCh = activeDiscovery.meta?.chapterId ?? firstChapterId;
  return activeDiscovery.id === 'firstStone' && targetCh === chapter.id ? 'firstStone' : null;
}

export function hasChapterGaugeProgress(
  chProg?: { readonly builtTiers?: number; readonly stones?: number },
  awaitingFirstStoneImpact?: boolean,
): boolean {
  if (awaitingFirstStoneImpact) return false;
  if (!isFeatureEnabled('discovery')) return true;
  return (chProg?.stones ?? 0) > 0 || (chProg?.builtTiers ?? 0) > 0;
}

function resolveDisplayedStones(
  isBuilding: boolean,
  isFilling: boolean,
  activeStoneFill: ActiveStoneFillState | null,
  chProg?: { readonly stones?: number },
): number {
  if (isBuilding) return 0;
  if (isFilling && activeStoneFill) return activeStoneFill.displayedStones;
  return chProg?.stones ?? 0;
}

function resolveBuiltTiers(
  isBuilding: boolean,
  activeBuild: ActiveBuildPresentation | null,
  chProg?: { readonly builtTiers?: number },
): number {
  const base = chProg?.builtTiers ?? 0;
  return isBuilding && activeBuild ? activeBuild.displayedTier : base;
}

function resolveBurstState(opts: {
  readonly isBuilding: boolean;
  readonly isFilling: boolean;
  readonly activeBuild: ActiveBuildPresentation | null;
  readonly activeStoneFill: ActiveStoneFillState | null;
  readonly firstStoneReady: boolean;
}): boolean {
  const { isBuilding, isFilling, activeBuild, activeStoneFill, firstStoneReady } = opts;
  return (
    (isBuilding && Boolean(activeBuild?.showBursts)) ||
    (isFilling && Boolean(activeStoneFill?.showImpact)) ||
    firstStoneReady
  );
}

export function computeSanctuaryProps(params: {
  readonly chapter: Chapter;
  readonly activeBuild: ActiveBuildPresentation | null;
  readonly activeStoneFill: ActiveStoneFillState | null;
  readonly chProg?: { readonly builtTiers?: number; readonly stones?: number };
  readonly activeDiscovery: ActiveDiscovery | null;
  readonly isImpactReady: boolean;
  readonly firstChapterId?: string;
}) {
  const {
    chapter,
    activeBuild,
    activeStoneFill,
    chProg,
    activeDiscovery,
    isImpactReady,
    firstChapterId,
  } = params;
  const isBuilding = activeBuild?.build.chapterId === chapter.id;
  const isFilling = activeStoneFill?.payload.chapterId === chapter.id;
  const highlight = resolveChapterHighlight(activeDiscovery, chapter, firstChapterId);
  return {
    sanctuaryBuiltTiers: resolveBuiltTiers(isBuilding, activeBuild, chProg),
    sanctuaryStones: resolveDisplayedStones(isBuilding, isFilling, activeStoneFill, chProg),
    sanctuaryIsRising: Boolean(isBuilding && activeBuild?.isRising),
    sanctuaryShowBursts: resolveBurstState({
      isBuilding,
      isFilling,
      activeBuild,
      activeStoneFill,
      firstStoneReady: highlight === 'firstStone' && isImpactReady,
    }),
    sanctuaryHasGaugeProgress: hasChapterGaugeProgress(
      chProg,
      highlight === 'firstStone' && !isImpactReady,
    ),
    sanctuaryDiscoveryHighlight: highlight,
  };
}
