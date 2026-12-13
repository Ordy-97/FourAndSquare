import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { SANCTUARY_CARD_ART_WIDTH, SANCTUARY_ZONE_HEIGHT } from '../config/sanctuaryConfig.js';
import type { ChapterSanctuary as ChapterSanctuaryModel } from '../model/schema.js';
import { SanctuaryArtwork } from './SanctuaryArtwork.js';

export interface ChapterSanctuaryProps {
  readonly chapterId: string;
  readonly chapterNumber: number;
  readonly colorKey: string;
  readonly sanctuary: ChapterSanctuaryModel;
  readonly builtTiers: number;
  readonly isUnlocked: boolean;
  readonly lastLevelXPercent: number;
  readonly isRising?: boolean;
  readonly showBursts?: boolean;
  readonly onOpen: (chapterId: string) => void;
}

function ConnectorPath({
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

function SanctuaryGauge({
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
      <Typography
        variant="caption"
        sx={{ fontWeight: 700, color: 'text.secondary', fontSize: '12px' }}
      >
        {tierLabel}
      </Typography>
    </Box>
  );
}

function LockedSanctuary(props: ChapterSanctuaryProps): ReactNode {
  const { t } = useTranslation();
  return (
    <Box
      data-testid={`chapter-sanctuary-${props.chapterNumber}`}
      data-unlocked="false"
      aria-label={t('sanctuary.lockedAriaLabel', { name: t(props.sanctuary.nameKey) })}
      sx={{
        height: SANCTUARY_ZONE_HEIGHT,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        pt: 5,
      }}
    >
      <SanctuaryArtwork
        sanctuary={props.sanctuary}
        builtTiers={0}
        width={SANCTUARY_CARD_ART_WIDTH}
        locked
      />
    </Box>
  );
}

const CARD_BUTTON_SX = {
  minWidth: 44,
  minHeight: 44,
  p: 0,
  border: 'none',
  bgcolor: 'transparent',
  cursor: 'pointer',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
} as const;

export function ChapterSanctuary(props: ChapterSanctuaryProps): ReactNode {
  const { t } = useTranslation();
  if (!props.isUnlocked) return <LockedSanctuary {...props} />;
  const accent = `var(--mui-palette-chapters-${props.colorKey}-accent)`;
  const border = `var(--mui-palette-chapters-${props.colorKey}-border)`;
  const name = t(props.sanctuary.nameKey);
  const tierObj = props.builtTiers > 0 ? props.sanctuary.tiers[props.builtTiers - 1] : null;
  const tierLabel = `${tierObj ? t(tierObj.nameKey) : t('sanctuary.ruinState')} · ${t('sanctuary.tierProgress', { tier: props.builtTiers })}`;

  return (
    <Box
      sx={{
        height: SANCTUARY_ZONE_HEIGHT,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        mx: 'auto',
      }}
    >
      <ConnectorPath xPercent={props.lastLevelXPercent} accent={accent} />
      <Box
        component="button"
        type="button"
        data-testid={`chapter-sanctuary-${props.chapterNumber}`}
        data-chapter-id={props.chapterId}
        data-built-tiers={props.builtTiers}
        data-unlocked="true"
        aria-label={t('sanctuary.cardAriaLabel', { name, tier: props.builtTiers })}
        onClick={() => props.onOpen(props.chapterId)}
        sx={{
          ...CARD_BUTTON_SX,
          '&:focus-visible': { outline: `2px solid ${accent}`, borderRadius: 2 },
        }}
      >
        <Box sx={{ position: 'relative', display: 'grid', placeItems: 'center' }}>
          <Box
            aria-hidden="true"
            sx={{
              position: 'absolute',
              bottom: 4,
              width: 224,
              height: 22,
              borderRadius: '50%',
              bgcolor: border,
              opacity: 0.55,
            }}
          />
          <SanctuaryArtwork
            sanctuary={props.sanctuary}
            builtTiers={props.builtTiers}
            width={SANCTUARY_CARD_ART_WIDTH}
            isRising={props.isRising}
            showBursts={props.showBursts}
          />
        </Box>
        <Typography
          variant="overline"
          sx={{ color: accent, fontWeight: 800, fontSize: '10px', lineHeight: 1.2, mt: 0.25 }}
        >
          {t('sanctuary.eyebrow')}
        </Typography>
        <Typography
          variant="h6"
          sx={{ fontSize: '18px', fontWeight: 800, lineHeight: 1.2, color: 'text.primary' }}
        >
          {name}
        </Typography>
        <SanctuaryGauge
          builtTiers={props.builtTiers}
          tierLabel={tierLabel}
          accent={accent}
          border={border}
          chapterNumber={props.chapterNumber}
        />
      </Box>
    </Box>
  );
}
