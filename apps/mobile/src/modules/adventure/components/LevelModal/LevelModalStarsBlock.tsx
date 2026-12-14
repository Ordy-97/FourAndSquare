import { useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import { useTranslation } from 'react-i18next';
import type { StarSlotsConfig } from '@fourandsquare/game-core';
import { isFeatureEnabled } from '../../../../shared/config/index.js';
import { useEconomyStore } from '../../../economy/index.js';
import type { AdventureLevel } from '../../model/types.js';
import { describeStarCriterionShort } from '../../services/starCriteriaShort.js';
import { StarSlotPopover } from './LevelModalStarPopover.js';
import { formatChallengeLabel, StarSlotButton, type StarSlotKind } from './LevelModalStarSlot.js';
import { SLOTS_GRID_SX, StarColumn, StarSlotsHeader } from './StarSlotHeaderParts.js';
import { useStarSlotsDiscovery } from './useStarSlotsDiscovery.js';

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

function StarSlotsRow(p: {
  readonly starSlots: StarSlotsConfig;
  readonly slots: { readonly win: boolean; readonly motif: boolean; readonly challenge: boolean };
  readonly haloActive: boolean;
  readonly onOpen: (el: HTMLElement, slot: StarSlotKind) => void;
}): ReactNode {
  const { t } = useTranslation();
  return (
    <Box data-testid="level-modal-stars" sx={{ ...SLOTS_GRID_SX, mb: 0 }}>
      {buildSlotItems(p.starSlots, t).map((it) => (
        <StarSlotButton
          key={it.slot}
          slot={it.slot}
          earned={p.slots[it.slot]}
          halo={p.haloActive && !p.slots[it.slot]}
          label={it.label}
          starSlots={p.starSlots}
          onOpen={p.onOpen}
        />
      ))}
    </Box>
  );
}

function InteractiveStarSlots(props: {
  readonly level: AdventureLevel;
  readonly open: boolean;
  readonly starSlots: StarSlotsConfig;
}): ReactNode {
  const { level, open, starSlots } = props;
  const { t } = useTranslation();
  const completedLevels = useEconomyStore((s) => s.completedLevels);
  const completed = completedLevels[String(level.number)];
  const [anchor, setAnchor] = useState<{ el: HTMLElement; slot: StarSlotKind } | null>(null);
  const { haloActive, dismissHalo } = useStarSlotsDiscovery(level, open, completedLevels);
  const stars = completed?.stars ?? 0;
  const slots = completed?.slots ?? { win: stars >= 1, motif: stars >= 2, challenge: stars >= 3 };
  const openSlot = (el: HTMLElement, slot: StarSlotKind) => {
    if (haloActive) dismissHalo();
    setAnchor({ el, slot });
  };
  return (
    <Box sx={{ mb: 2 }}>
      <StarSlotsHeader
        title={t('motifs.slotsTitle')}
        hint={t('motifs.tapHint')}
        showMascot={haloActive}
      />
      <StarSlotsRow starSlots={starSlots} slots={slots} haloActive={haloActive} onOpen={openSlot} />
      <StarSlotPopover
        anchorEl={anchor?.el ?? null}
        slot={anchor?.slot ?? null}
        starSlots={starSlots}
        onClose={() => setAnchor(null)}
      />
    </Box>
  );
}

export function LevelModalStarsBlock({
  level,
  open = true,
}: {
  readonly level: AdventureLevel;
  readonly open?: boolean;
}): ReactNode {
  const { t } = useTranslation();
  if (isFeatureEnabled('motifs') && level.config.starSlots) {
    return <InteractiveStarSlots level={level} open={open} starSlots={level.config.starSlots} />;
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
