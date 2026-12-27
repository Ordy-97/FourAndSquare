import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { formatDurationShort, getOpeningChest } from '../services/index.js';
import { getRewardsClock } from '../storage/index.js';
import type { ChestsState } from '../model/index.js';
import { ChestArt } from './ChestArt.js';
import {
  buildLootEntries,
  ChestSparkBurstLayer,
  LootRevealStage,
  LootSummaryStage,
  type LootRevealEntry,
} from './ChestOpenStages.js';
import { useChestOpenFlow, useStageTimers, type OpenStage } from './useChestOpenFlow.js';
import styles from './RewardsAnimations.module.scss';

const SCREEN_SX = {
  flex: 1,
  minHeight: 'calc(100dvh - 56px)',
  position: 'relative',
  overflow: 'hidden',
  bgcolor: 'var(--fas-chest-open-bg)',
  color: 'var(--fas-rewards-white)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'space-between',
  py: 5,
  px: 2,
} as const;

const MISSING_SX = {
  flex: 1,
  minHeight: '80dvh',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 2,
  p: 3,
} as const;

function buildNextHint(
  chests: ChestsState,
  t: (k: string, o?: Record<string, unknown>) => string,
): string | null {
  const nextPending = getOpeningChest(chests, getRewardsClock().now());
  if (!nextPending) return null;
  return t('rewards.chestOpen.nextOpeningHint', {
    nextName: t(`rewards.chests.names.${nextPending.chest.kind}`),
    time: formatDurationShort(nextPending.remainingMs),
  });
}

function ChestOpenMissing({ onBack }: { readonly onBack: () => void }): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={MISSING_SX}>
      <Typography variant="h6" sx={{ fontWeight: 800 }}>
        {t('rewards.chestOpen.notFound')}
      </Typography>
      <Button variant="contained" onClick={onBack} sx={{ borderRadius: '999px', minHeight: 44 }}>
        {t('rewards.chestOpen.backToRewards')}
      </Button>
    </Box>
  );
}

function ChestOpenCenter(p: {
  readonly stage: OpenStage;
  readonly kind: 'bois' | 'argent' | 'or';
  readonly entry: LootRevealEntry | undefined;
  readonly entries: readonly LootRevealEntry[];
  readonly nextHint: string | null;
  readonly onTap: () => void;
  readonly onAdvance: () => void;
  readonly onDone: () => void;
}): ReactNode {
  if (p.stage === 'revealing' && p.entry)
    return <LootRevealStage entry={p.entry} onNext={p.onAdvance} />;
  if (p.stage === 'summary')
    return <LootSummaryStage entries={p.entries} nextHint={p.nextHint} onDone={p.onDone} />;
  const animClass =
    p.stage === 'shaking' ? styles.chestShake : p.stage === 'idle' ? styles.chestFloat : undefined;
  return (
    <Box
      role="button"
      tabIndex={0}
      data-testid="chest-open-tap-target"
      onClick={p.onTap}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') p.onTap();
      }}
      sx={{ cursor: p.stage === 'idle' ? 'pointer' : 'default' }}
    >
      <Box className={animClass}>
        <ChestArt kind={p.kind} size={172} open={p.stage === 'burst'} />
      </Box>
    </Box>
  );
}

function ChestOpenHeader({
  kind,
  count,
}: {
  readonly kind: 'bois' | 'argent' | 'or';
  readonly count: number;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box sx={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
      <Typography variant="h5" sx={{ fontWeight: 800 }}>
        {t(`rewards.chests.names.${kind}`)}
      </Typography>
      <Typography variant="body2" sx={{ opacity: 0.85, mt: 0.5 }}>
        {t('rewards.chestOpen.itemsInside', { count })}
      </Typography>
    </Box>
  );
}

function resolveChestView(
  flow: ReturnType<typeof useChestOpenFlow>,
  t: (k: string, o?: Record<string, unknown>) => string,
) {
  const entries = flow.result ? buildLootEntries(flow.result.contents, t) : [];
  const kind = flow.result?.kind ?? flow.activeChest?.kind ?? 'bois';
  const itemCount = flow.result ? entries.length : 2;
  const isBurst = flow.stage === 'burst';
  const hintOpacity = flow.stage === 'idle' ? 0.9 : 0;
  return {
    entries,
    kind,
    itemCount,
    isBurst,
    hintOpacity,
    nextHint: buildNextHint(flow.chests, t),
  };
}

export function ChestOpenScreen(): ReactNode {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { chestId = '' } = useParams<{ chestId: string }>();
  const flow = useChestOpenFlow(chestId);
  const view = resolveChestView(flow, t);
  const onAdvance = () => flow.advanceReveal(view.entries.length);
  useStageTimers({
    stage: flow.stage,
    revealIndex: flow.revealIndex,
    entriesLength: view.entries.length,
    setStage: flow.setStage,
    advanceReveal: onAdvance,
  });
  if (!flow.activeChest && !flow.result)
    return <ChestOpenMissing onBack={() => void navigate('/rewards')} />;
  const goDone = () => {
    void (window.history.length > 1 ? navigate(-1) : navigate('/'));
  };
  return (
    <Box data-testid="chest-open-screen" sx={SCREEN_SX}>
      <Box className={styles.raysBackdrop} aria-hidden="true" />
      {view.isBurst ? <Box className={styles.flashOverlay} aria-hidden="true" /> : null}
      <ChestOpenHeader kind={view.kind} count={view.itemCount} />
      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {view.isBurst ? <ChestSparkBurstLayer /> : null}
        <ChestOpenCenter
          stage={flow.stage}
          kind={view.kind}
          entry={view.entries[flow.revealIndex]}
          entries={view.entries}
          nextHint={view.nextHint}
          onTap={flow.handleTapChest}
          onAdvance={onAdvance}
          onDone={goDone}
        />
      </Box>
      <Typography
        variant="body2"
        sx={{ position: 'relative', zIndex: 1, opacity: view.hintOpacity }}
      >
        {t('rewards.chestOpen.tapToOpen')}
      </Typography>
    </Box>
  );
}
