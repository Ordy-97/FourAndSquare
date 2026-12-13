import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import TouchAppOutlinedIcon from '@mui/icons-material/TouchAppOutlined';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import { useTranslation } from 'react-i18next';
import type { StarSlotsConfig } from '@fourandsquare/game-core';
import { isFeatureEnabled } from '../../../../shared/config/index.js';
import { useEconomyStore } from '../../../economy/index.js';
import type { AdventureLevel } from '../../model/types.js';
import { describeStarCriterionShort } from '../../services/starCriteriaShort.js';
import { StarSlotPopover } from './LevelModalStarPopover.js';
import { formatChallengeLabel, StarSlotButton, type StarSlotKind } from './LevelModalStarSlot.js';

const STAR_TEXT_SX = {
  fontSize: '11px',
  lineHeight: 1.2,
  color: 'text.secondary',
  fontWeight: 500,
  maxWidth: '100%',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

const SLOTS_GRID_SX = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: 1,
  mb: 2,
} as const;

function StarColumn({ text, star }: { readonly text: string; readonly star: number }): ReactNode {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
      data-testid={`star-criterion-${star}`}
    >
      <StarBorderIcon sx={{ fontSize: 28, color: 'text.secondary', mb: 0.5 }} />
      <Typography variant="caption" noWrap sx={STAR_TEXT_SX}>
        {text}
      </Typography>
    </Box>
  );
}

function buildSlotItems(
  starSlots: StarSlotsConfig,
  t: (key: string, opts?: Record<string, unknown>) => string,
): readonly { slot: StarSlotKind; label: string }[] {
  return [
    { slot: 'win', label: t('motifs.slotLabels.winShort') },
    { slot: 'motif', label: t(`motifs.names.${starSlots.motif}`) },
    { slot: 'challenge', label: formatChallengeLabel(starSlots.challenge, t) },
  ];
}

function StarSlotsHeader({
  title,
  hint,
}: {
  readonly title: string;
  readonly hint: string;
}): ReactNode {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 0.75 }}>
      <Typography
        variant="overline"
        sx={{
          fontSize: '10.5px',
          fontWeight: 800,
          letterSpacing: '0.07em',
          color: 'text.secondary',
          lineHeight: 1,
        }}
      >
        {title}
      </Typography>
      <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.4, color: 'primary.main' }}>
        <TouchAppOutlinedIcon sx={{ fontSize: 13 }} />
        <Typography variant="caption" sx={{ fontSize: '10.5px', fontWeight: 700, lineHeight: 1 }}>
          {hint}
        </Typography>
      </Box>
    </Box>
  );
}

function InteractiveStarSlots({
  levelNumber,
  starSlots,
}: {
  readonly levelNumber: number;
  readonly starSlots: StarSlotsConfig;
}): ReactNode {
  const { t } = useTranslation();
  const completed = useEconomyStore((s) => s.completedLevels[String(levelNumber)]);
  const [anchor, setAnchor] = useState<{ el: HTMLElement; slot: StarSlotKind } | null>(null);
  const stars = completed?.stars ?? 0;
  const slots = completed?.slots ?? { win: stars >= 1, motif: stars >= 2, challenge: stars >= 3 };
  const openSlot = (el: HTMLElement, slot: StarSlotKind) => setAnchor({ el, slot });

  return (
    <Box sx={{ mb: 2 }}>
      <StarSlotsHeader title={t('motifs.slotsTitle')} hint={t('motifs.tapHint')} />
      <Box data-testid="level-modal-stars" sx={{ ...SLOTS_GRID_SX, mb: 0 }}>
        {buildSlotItems(starSlots, t).map((item) => (
          <StarSlotButton
            key={item.slot}
            slot={item.slot}
            earned={slots[item.slot]}
            label={item.label}
            starSlots={starSlots}
            onOpen={openSlot}
          />
        ))}
      </Box>
      <StarSlotPopover
        anchorEl={anchor?.el ?? null}
        slot={anchor?.slot ?? null}
        starSlots={starSlots}
        onClose={() => setAnchor(null)}
      />
    </Box>
  );
}

export function LevelModalStarsBlock({ level }: { readonly level: AdventureLevel }): ReactNode {
  const { t } = useTranslation();
  if (isFeatureEnabled('motifs') && level.config.starSlots) {
    return <InteractiveStarSlots levelNumber={level.number} starSlots={level.config.starSlots} />;
  }

  return (
    <Box data-testid="level-modal-stars" sx={{ ...SLOTS_GRID_SX, textAlign: 'center' }}>
      {[1, 2, 3].map((star) => (
        <StarColumn
          key={star}
          star={star}
          text={describeStarCriterionShort(level, star as 1 | 2 | 3, t)}
        />
      ))}
    </Box>
  );
}
