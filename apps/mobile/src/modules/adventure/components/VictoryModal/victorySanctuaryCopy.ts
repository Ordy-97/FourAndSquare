import type {
  ChapterSanctuaryProgress,
  PendingBuild,
  SanctuaryChapterMeta,
} from '../../../sanctuary/index.js';

export interface VictorySanctuarySummary {
  readonly kind: 'ready' | 'progress' | 'completed';
  readonly colorKey: string;
  readonly monumentNameKey: string;
  readonly tierNameKey?: string;
  readonly tierCount?: number;
  readonly currentStones: number;
  readonly tierCost: number;
  readonly overflowStones?: number;
  readonly nextTierNameKey?: string;
  readonly nextTierCost?: number;
  readonly targetMonumentNameKey?: string;
  readonly stonesGained: number;
}

export function buildPendingSummary(
  chMeta: SanctuaryChapterMeta,
  pending: PendingBuild,
  chProg: ChapterSanctuaryProgress | undefined,
  stonesGained: number,
): VictorySanctuarySummary | undefined {
  const tier = chMeta.sanctuary.tiers[Math.max(0, pending.toTier - 1)];
  if (!tier) return undefined;
  const nextTier = pending.toTier < 4 ? chMeta.sanctuary.tiers[pending.toTier] : undefined;
  return {
    kind: 'ready',
    colorKey: chMeta.id,
    monumentNameKey: chMeta.sanctuary.nameKey,
    tierNameKey: tier.nameKey,
    tierCount: Math.max(1, pending.toTier - pending.fromTier),
    currentStones: tier.cost,
    tierCost: tier.cost,
    overflowStones: nextTier ? (chProg?.stones ?? 0) : 0,
    nextTierNameKey: nextTier?.nameKey,
    nextTierCost: nextTier?.cost,
    stonesGained,
  };
}

export function buildCompletedSummary(
  chMeta: SanctuaryChapterMeta,
  chapters: readonly SanctuaryChapterMeta[],
  progress: Readonly<Record<string, ChapterSanctuaryProgress>>,
  stonesGained: number,
): VictorySanctuarySummary {
  const target = chapters
    .filter((c) => c.unlocked && c.id !== chMeta.id && (progress[c.id]?.builtTiers ?? 0) < 4)
    .sort((a, b) => a.number - b.number)[0];
  return {
    kind: 'completed',
    colorKey: chMeta.id,
    monumentNameKey: chMeta.sanctuary.nameKey,
    currentStones: 0,
    tierCost: 0,
    targetMonumentNameKey: target?.sanctuary.nameKey,
    stonesGained,
  };
}

export function resolveChapterVictorySummary(opts: {
  readonly chMeta: SanctuaryChapterMeta;
  readonly chapters: readonly SanctuaryChapterMeta[];
  readonly progress: Readonly<Record<string, ChapterSanctuaryProgress>>;
  readonly pending?: PendingBuild;
  readonly stonesGained: number;
}): VictorySanctuarySummary | undefined {
  const { chMeta, chapters, progress, pending, stonesGained } = opts;
  const chProg = progress[chMeta.id];
  if (pending) return buildPendingSummary(chMeta, pending, chProg, stonesGained);
  const built = chProg?.builtTiers ?? 0;
  if (built >= 4) return buildCompletedSummary(chMeta, chapters, progress, stonesGained);
  const nextTier = chMeta.sanctuary.tiers[built];
  if (!nextTier) return undefined;
  return {
    kind: 'progress',
    colorKey: chMeta.id,
    monumentNameKey: chMeta.sanctuary.nameKey,
    tierNameKey: nextTier.nameKey,
    currentStones: Math.min(nextTier.cost, chProg?.stones ?? stonesGained),
    tierCost: nextTier.cost,
    stonesGained,
  };
}

function resolveReadyTitleAndSub(
  s: VictorySanctuarySummary,
  tierName: string,
  t: (key: string, opts?: Record<string, unknown>) => string,
) {
  const multi = (s.tierCount ?? 1) > 1;
  const title = multi
    ? t('sanctuary.victoryMultiTierReadyTitle', { count: s.tierCount, tierName })
    : t('sanctuary.victoryTierReadyTitle', { tierName });
  const hasOverflow = Boolean(s.overflowStones && s.nextTierNameKey && s.nextTierCost);
  const sub = hasOverflow
    ? t('sanctuary.victoryTierOverflowSub', {
        overflow: s.overflowStones,
        nextTier: t(s.nextTierNameKey ?? ''),
        nextCost: s.nextTierCost,
      })
    : t('sanctuary.victoryTierReadySub');
  return { title, sub };
}

export function resolveVictoryCardCopy(
  s: VictorySanctuarySummary,
  t: (key: string, opts?: Record<string, unknown>) => string,
) {
  if (s.kind === 'completed') {
    return {
      title: t('sanctuary.victorySanctuaryDoneTitle', { name: t(s.monumentNameKey) }),
      sub: s.targetMonumentNameKey
        ? t('sanctuary.victoryOverflowChapterSub', {
            count: s.stonesGained,
            targetName: t(s.targetMonumentNameKey),
          })
        : t('sanctuary.victoryReserveSub', { count: s.stonesGained }),
      bgcolor: `var(--mui-palette-chapters-${s.colorKey}-bg)`,
      borderColor: `var(--mui-palette-chapters-${s.colorKey}-border)`,
    };
  }
  const tierName = s.tierNameKey ? t(s.tierNameKey) : '';
  if (s.kind === 'ready') {
    const { title, sub } = resolveReadyTitleAndSub(s, tierName, t);
    return {
      title,
      sub,
      bgcolor: `var(--mui-palette-chapters-${s.colorKey}-bg)`,
      borderColor: `var(--mui-palette-chapters-${s.colorKey}-border)`,
    };
  }
  return {
    title: t('sanctuary.victoryProgressTitle', { name: t(s.monumentNameKey), tierName }),
    sub: t('sanctuary.victoryProgressSub', { current: s.currentStones, cost: s.tierCost }),
    bgcolor: 'festive.mango.light',
    borderColor: 'festive.mango.main',
  };
}
