import type { CSSProperties, ReactNode } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FastForwardIcon from '@mui/icons-material/FastForward';
import { useTranslation } from 'react-i18next';
import { findCatalogItem } from '../../cosmetics/index.js';
import type { ChapterSanctuary, PendingBuild } from '../model/schema.js';
import styles from './SanctuaryBuildOverlay.module.scss';
import { SanctuaryTierSheet } from './SanctuaryTierSheet.js';

export type BuildStage = 'scroll' | 'stones' | 'rise' | 'sheet';

export interface ActiveBuildPresentation {
  readonly build: PendingBuild;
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
  readonly skipBubble: { readonly tierName: string; readonly rewardName: string } | null;
  readonly onSkip: () => void;
  readonly onContinue: () => void;
  readonly onViewSanctuary: (chapterId: string) => void;
}

const STONE_DELAY_CLS = ['', styles.stoneDelay1, styles.stoneDelay2, styles.stoneDelay3] as const;

function FlyingStones({ count }: { readonly count: number }): ReactNode {
  const safeCount = Math.min(4, Math.max(1, count));
  return (
    <>
      {Array.from({ length: safeCount }, (_, i) => {
        const offsetX = (i - (safeCount - 1) / 2) * 28;
        const style = { '--sx': `${offsetX}px` } as CSSProperties;
        const delayCls = STONE_DELAY_CLS[i] ?? '';
        return (
          <span
            key={i}
            aria-hidden="true"
            className={`${styles.stoneToken ?? ''} ${delayCls}`.trim()}
            style={style}
          />
        );
      })}
    </>
  );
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
      onClick={onSkip}
      sx={{
        position: 'fixed',
        top: 'calc(var(--safe-area-top, 0px) + 64px)',
        right: 16,
        zIndex: 1400,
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
      {t('sanctuary.skipBubble', { tierName: skipBubble.tierName, reward: skipBubble.rewardName })}
    </Box>
  );
}

export function SanctuaryBuildOverlay(props: SanctuaryBuildOverlayProps): ReactNode {
  const { presentation, skipBubble, onSkip, onContinue, onViewSanctuary } = props;
  const activeNotSheet = Boolean(presentation && presentation.stage !== 'sheet');
  return (
    <>
      {activeNotSheet && !presentation?.isShortVersion ? (
        <Box aria-hidden="true" className={styles.backdrop} />
      ) : null}
      {activeNotSheet ? <SkipBuildButton onSkip={onSkip} /> : null}
      {presentation?.stage === 'stones' ? (
        <FlyingStones count={presentation.build.stonesGained} />
      ) : null}
      {presentation?.stage === 'sheet' ? (
        <SanctuaryTierSheet
          build={presentation.build}
          sanctuary={presentation.sanctuary}
          colorKey={presentation.colorKey}
          onContinue={onContinue}
          onViewSanctuary={() => onViewSanctuary(presentation.build.chapterId)}
        />
      ) : null}
      <SkipToastPill skipBubble={skipBubble} />
    </>
  );
}
