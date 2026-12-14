import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { SANCTUARY_CARD_ART_WIDTH, SANCTUARY_ZONE_HEIGHT } from '../config/sanctuaryConfig.js';
import type { ChapterSanctuary as ChapterSanctuaryModel } from '../model/schema.js';
import { ConnectorPath, LockedSanctuary, SanctuaryGauge } from './ChapterSanctuaryParts.js';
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

function SanctuaryArtPedestal({
  accent,
  border,
  props,
}: {
  readonly accent: string;
  readonly border: string;
  readonly props: ChapterSanctuaryProps;
}): ReactNode {
  const highlight = props.discoveryHighlight;
  const ringBorder = highlight === 'sanctuaryGhost' ? `2px dashed ${accent}` : 'none';
  const ringGlow =
    highlight === 'firstStone'
      ? '0 0 0 4px rgb(var(--mui-palette-warning-mainChannel) / 0.6)'
      : 'none';
  return (
    <Box
      sx={{
        position: 'relative',
        display: 'grid',
        placeItems: 'center',
        borderRadius: '24px',
        border: ringBorder,
        boxShadow: ringGlow,
      }}
    >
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
        width={
          highlight === 'sanctuaryGhost' ? SANCTUARY_CARD_ART_WIDTH - 24 : SANCTUARY_CARD_ART_WIDTH
        }
        ghostFocus={highlight === 'sanctuaryGhost'}
        isRising={props.isRising}
        showBursts={props.showBursts}
      />
    </Box>
  );
}

export function ChapterSanctuary(props: ChapterSanctuaryProps): ReactNode {
  const { t } = useTranslation();
  if (!props.isUnlocked)
    return <LockedSanctuary chapterNumber={props.chapterNumber} sanctuary={props.sanctuary} />;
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
        data-discovery-active={props.discoveryHighlight ?? undefined}
        aria-label={t('sanctuary.cardAriaLabel', { name, tier: props.builtTiers })}
        onClick={() => props.onOpen(props.chapterId)}
        sx={{
          ...CARD_BUTTON_SX,
          '&:focus-visible': { outline: `2px solid ${accent}`, borderRadius: 2 },
        }}
      >
        <SanctuaryArtPedestal accent={accent} border={border} props={props} />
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
        {props.hasGaugeProgress !== false && (
          <SanctuaryGauge
            builtTiers={props.builtTiers}
            tierLabel={tierLabel}
            accent={accent}
            border={border}
            chapterNumber={props.chapterNumber}
          />
        )}
      </Box>
    </Box>
  );
}
