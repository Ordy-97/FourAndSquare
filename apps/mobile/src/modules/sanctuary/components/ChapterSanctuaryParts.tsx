import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { SANCTUARY_CARD_ART_WIDTH, SANCTUARY_ZONE_HEIGHT } from '../config/sanctuaryConfig.js';
import type { ChapterSanctuary as ChapterSanctuaryModel } from '../model/schema.js';
import { SanctuaryArtwork } from './SanctuaryArtwork.js';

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

function GaugeSegments({
  builtTiers,
  accent,
  border,
}: {
  readonly builtTiers: number;
  readonly accent: string;
  readonly border: string;
}): ReactNode {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
      {[0, 1, 2, 3].map((idx) => (
        <Box
          key={idx}
          sx={{
            width: 26,
            height: 6,
            borderRadius: '999px',
            bgcolor: idx < builtTiers ? accent : border,
            transition: 'background-color 300ms ease',
          }}
        />
      ))}
    </Box>
  );
}

export function SanctuaryGauge({
  builtTiers,
  tierLabel,
  accent,
  border,
  chapterNumber,
}: {
  readonly builtTiers: number;
  readonly tierLabel: string;
  readonly accent: string;
  readonly border: string;
  readonly chapterNumber: number;
}): ReactNode {
  return (
    <Box
      data-testid={`chapter-sanctuary-gauge-${chapterNumber}`}
      sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.75 }}
    >
      <GaugeSegments builtTiers={builtTiers} accent={accent} border={border} />
      <Typography
        variant="caption"
        sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '12px' }}
      >
        {tierLabel}
      </Typography>
    </Box>
  );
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
