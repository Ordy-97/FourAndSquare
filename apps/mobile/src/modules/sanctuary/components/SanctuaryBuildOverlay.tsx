import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FastForwardIcon from '@mui/icons-material/FastForward';
import { useTranslation } from 'react-i18next';
import { findCatalogItem } from '../../cosmetics/index.js';
import type { ChapterSanctuary, PendingBuild } from '../model/schema.js';
import { CornerstoneIcon } from './CornerstoneIcon.js';
import styles from './SanctuaryBuildOverlay.module.scss';
import { SanctuaryFlyingStones } from './SanctuaryFlyingStones.js';
import { SanctuaryTierSheet } from './SanctuaryTierSheet.js';

export type BuildStage = 'scroll' | 'stones' | 'rise' | 'sheet';

export interface ActiveBuildPresentation {
  readonly build: PendingBuild;
  readonly fromLevelNumber?: number;
  readonly stage: BuildStage;
  readonly displayedTier: number;
  readonly isRising: boolean;
  readonly showBursts: boolean;
  readonly isShortVersion: boolean;
  readonly sanctuary: ChapterSanctuary;
  readonly colorKey: string;
}

export interface SanctuaryBuildOverlayProps {
  readonly presentation: ActiveBuildPresentation | null;
  readonly isFlightBuildActive?: boolean;
  readonly skipBubble: { readonly tierName: string; readonly rewardName: string } | null;
  readonly onSkip: () => void;
  readonly onContinue: () => void;
  readonly onViewSanctuary: (chapterId: string) => void;
  readonly onStonesLaunch?: () => void;
  readonly onStoneLand?: (index: number) => void;
  readonly onStonesComplete?: () => void;
}

export function resolveSkipToastText(
  build: PendingBuild,
  sanctuary: ChapterSanctuary,
  t: (key: string, opts?: Record<string, unknown>) => string,
): { readonly tierName: string; readonly rewardName: string } {
  const tier = sanctuary.tiers[Math.max(0, build.toTier - 1)];
  const firstRewardId = build.rewardIds[0] ?? '';
  const item = findCatalogItem(firstRewardId);
  return {
    tierName: tier ? t(tier.nameKey) : '',
    rewardName: item ? t(item.nameKey) : firstRewardId,
  };
}

function SkipBuildButton({ onSkip }: { readonly onSkip: () => void }): ReactNode {
  const { t } = useTranslation();
  return (
    <Button
      data-testid="build-skip-button"
      variant="contained"
      color="inherit"
      endIcon={<FastForwardIcon />}
      onClick={(e) => {
        e.stopPropagation();
        onSkip();
      }}
      sx={{
        position: 'fixed',
        top: 'calc(var(--safe-area-top, env(safe-area-inset-top, 0px)) + 82px)',
        right: { xs: 76, sm: 'calc(50% - 220px + 76px)' },
        zIndex: 1410,
        minHeight: 44,
        borderRadius: '999px',
        fontWeight: 700,
        bgcolor: 'background.paper',
        color: 'text.primary',
        boxShadow: 4,
      }}
    >
      {t('sanctuary.skipBuild')}
    </Button>
  );
}

function SkipToastPill({
  skipBubble,
}: {
  readonly skipBubble: { readonly tierName: string; readonly rewardName: string } | null;
}): ReactNode {
  const { t } = useTranslation();
  if (!skipBubble) return null;
  return (
    <Box data-testid="build-skip-toast" role="status" className={styles.skipToast}>
      <CornerstoneIcon size={18} />
      <span>
        {t('sanctuary.skipBubble', {
          tierName: skipBubble.tierName,
          reward: skipBubble.rewardName,
        })}
      </span>
    </Box>
  );
}

function BuildStageLayer({ props }: { readonly props: SanctuaryBuildOverlayProps }): ReactNode {
  const {
    presentation,
    onContinue,
    onViewSanctuary,
    onStonesLaunch,
    onStoneLand,
    onStonesComplete,
  } = props;
  if (!presentation) return null;
  if (presentation.stage === 'stones') {
    return (
      <SanctuaryFlyingStones
        chapterId={presentation.build.chapterId}
        count={presentation.build.stonesGained}
        fromLevelNumber={presentation.fromLevelNumber}
        isShortVersion={presentation.isShortVersion}
        onLaunch={onStonesLaunch}
        onStoneLand={onStoneLand}
        onComplete={onStonesComplete}
      />
    );
  }
  if (presentation.stage !== 'sheet') return null;
  return (
    <SanctuaryTierSheet
      build={presentation.build}
      sanctuary={presentation.sanctuary}
      colorKey={presentation.colorKey}
      onContinue={onContinue}
      onViewSanctuary={() => onViewSanctuary(presentation.build.chapterId)}
    />
  );
}

export function SanctuaryBuildOverlay(props: SanctuaryBuildOverlayProps): ReactNode {
  const { presentation, isFlightBuildActive, skipBubble, onSkip, onContinue } = props;
  const active = Boolean(presentation || isFlightBuildActive);
  const showBackdrop = Boolean(presentation);
  const onSkipPress = presentation?.stage === 'sheet' ? onContinue : onSkip;

  return (
    <>
      {showBackdrop ? <Box aria-hidden="true" className={styles.backdrop} /> : null}
      {active ? <SkipBuildButton onSkip={onSkipPress} /> : null}
      <BuildStageLayer props={props} />
      <SkipToastPill skipBubble={skipBubble} />
    </>
  );
}
