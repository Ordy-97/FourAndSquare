import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { SANCTUARY_CARD_ART_WIDTH, SANCTUARY_ZONE_HEIGHT } from '../config/sanctuaryConfig.js';
import type { ChapterSanctuary as ChapterSanctuaryModel } from '../model/schema.js';
import { formatChapterTierMeta, SanctuaryGauge } from './ChapterSanctuaryGauge.js';
import { ConnectorPath, LockedSanctuary, resolvePedestalStyle } from './ChapterSanctuaryParts.js';
import { SanctuaryArtwork } from './SanctuaryArtwork.js';

export interface ChapterSanctuaryProps {
  readonly chapterId: string;
  readonly chapterNumber: number;
  readonly colorKey: string;
  readonly sanctuary: ChapterSanctuaryModel;
  readonly builtTiers: number;
  readonly stones?: number;
  readonly isUnlocked: boolean;
  readonly lastLevelXPercent: number;
  readonly isRising?: boolean;
  readonly showBursts?: boolean;
  readonly hasGaugeProgress?: boolean;
  readonly discoveryHighlight?: 'sanctuaryGhost' | 'firstStone' | null;
  readonly onOpen: (chapterId: string) => void;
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

const ZONE_WRAPPER_SX = {
  height: SANCTUARY_ZONE_HEIGHT,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  mx: 'auto',
} as const;

const PEDESTAL_SHADOW_SX = {
  position: 'absolute',
  bottom: 4,
  width: 224,
  height: 22,
  borderRadius: '50%',
  opacity: 0.55,
} as const;

function SanctuaryArtPedestal(p: {
  readonly accent: string;
  readonly border: string;
  readonly props: ChapterSanctuaryProps;
}): ReactNode {
  const { accent, border, props } = p;
  const highlight = props.discoveryHighlight;
  const width =
    highlight === 'sanctuaryGhost' ? SANCTUARY_CARD_ART_WIDTH - 24 : SANCTUARY_CARD_ART_WIDTH;
  return (
    <Box
      sx={{
        position: 'relative',
        display: 'grid',
        placeItems: 'center',
        ...resolvePedestalStyle(highlight, accent),
      }}
    >
      <Box aria-hidden="true" sx={{ ...PEDESTAL_SHADOW_SX, bgcolor: border }} />
      <SanctuaryArtwork
        sanctuary={props.sanctuary}
        builtTiers={props.builtTiers}
        width={width}
        ghostFocus={highlight === 'sanctuaryGhost'}
        isRising={props.isRising}
        showBursts={props.showBursts}
      />
    </Box>
  );
}

function SanctuaryCardMeta(p: {
  readonly props: ChapterSanctuaryProps;
  readonly accent: string;
  readonly border: string;
}): ReactNode {
  const { t } = useTranslation();
  const { props, accent, border } = p;
  const { stones, nextCost, tierLabel } = formatChapterTierMeta(props, t);
  return (
    <>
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
        {t(props.sanctuary.nameKey)}
      </Typography>
      {props.hasGaugeProgress !== false && (
        <SanctuaryGauge
          builtTiers={props.builtTiers}
          stones={stones}
          nextTierCost={nextCost}
          tierLabel={tierLabel}
          accent={accent}
          border={border}
          chapterNumber={props.chapterNumber}
        />
      )}
    </>
  );
}

export function ChapterSanctuary(props: ChapterSanctuaryProps): ReactNode {
  const { t } = useTranslation();
  if (!props.isUnlocked)
    return <LockedSanctuary chapterNumber={props.chapterNumber} sanctuary={props.sanctuary} />;
  const accent = `var(--mui-palette-chapters-${props.colorKey}-accent)`;
  const border = `var(--mui-palette-chapters-${props.colorKey}-border)`;
  return (
    <Box sx={ZONE_WRAPPER_SX}>
      <ConnectorPath xPercent={props.lastLevelXPercent} accent={accent} />
      <Box
        component="button"
        type="button"
        data-testid={`chapter-sanctuary-${props.chapterNumber}`}
        data-chapter-id={props.chapterId}
        data-built-tiers={props.builtTiers}
        data-unlocked="true"
        data-discovery-active={props.discoveryHighlight ?? undefined}
        aria-label={t('sanctuary.cardAriaLabel', {
          name: t(props.sanctuary.nameKey),
          tier: props.builtTiers,
        })}
        onClick={() => props.onOpen(props.chapterId)}
        sx={{
          ...CARD_BUTTON_SX,
          '&:focus-visible': { outline: `2px solid ${accent}`, borderRadius: 2 },
        }}
      >
        <SanctuaryArtPedestal accent={accent} border={border} props={props} />
        <SanctuaryCardMeta props={props} accent={accent} border={border} />
      </Box>
    </Box>
  );
}
