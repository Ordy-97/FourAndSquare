import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';
import { SANCTUARY_CARD_ART_WIDTH, SANCTUARY_ZONE_HEIGHT } from '../config/sanctuaryConfig.js';
import type { ChapterSanctuary as ChapterSanctuaryModel } from '../model/schema.js';
import { SanctuaryArtwork } from './SanctuaryArtwork.js';

export { SanctuaryGauge } from './ChapterSanctuaryGauge.js';

export function ConnectorPath({
  xPercent,
  accent,
}: {
  readonly xPercent: number;
  readonly accent: string;
}): ReactNode {
  const startX = (xPercent / 100) * 260;
  const d = `M ${startX} 2 Q ${(startX + 130) / 2} 24 130 42`;
  return (
    <Box sx={{ width: 260, height: 44, pointerEvents: 'none', flexShrink: 0 }}>
      <svg width="260" height="44" viewBox="0 0 260 44" aria-hidden="true">
        <path
          d={d}
          fill="none"
          stroke={accent}
          strokeOpacity={0.55}
          strokeWidth={3}
          strokeDasharray="1 9"
          strokeLinecap="round"
        />
      </svg>
    </Box>
  );
}

export function resolvePedestalStyle(
  highlight: 'sanctuaryGhost' | 'firstStone' | null | undefined,
  accent: string,
) {
  return {
    borderRadius: '24px',
    border: highlight === 'sanctuaryGhost' ? `2px dashed ${accent}` : 'none',
    boxShadow:
      highlight === 'sanctuaryGhost'
        ? '0 0 28px rgb(var(--mui-palette-warning-mainChannel) / 0.55)'
        : highlight === 'firstStone'
          ? '0 0 0 4px rgb(var(--mui-palette-warning-mainChannel) / 0.6)'
          : 'none',
    background:
      highlight === 'sanctuaryGhost'
        ? 'radial-gradient(circle, var(--mui-palette-festive-mango-light) 0%, transparent 74%)'
        : 'transparent',
  } as const;
}

export function LockedSanctuary({
  chapterNumber,
  sanctuary,
}: {
  readonly chapterNumber: number;
  readonly sanctuary: ChapterSanctuaryModel;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      data-testid={`chapter-sanctuary-${chapterNumber}`}
      data-unlocked="false"
      aria-label={t('sanctuary.lockedAriaLabel', { name: t(sanctuary.nameKey) })}
      sx={{
        height: SANCTUARY_ZONE_HEIGHT,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        pt: 5,
      }}
    >
      <SanctuaryArtwork
        sanctuary={sanctuary}
        builtTiers={0}
        width={SANCTUARY_CARD_ART_WIDTH}
        locked
      />
    </Box>
  );
}
