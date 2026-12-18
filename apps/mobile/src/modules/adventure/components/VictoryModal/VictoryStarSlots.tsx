import type { ReactNode } from 'react';
import Box from '@mui/material/Box';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import type { StarSlotEarned, StarSlotsConfig } from '@fourandsquare/game-core';
import { renderSlotConditionIcon, type StarSlotKind } from '../LevelModal/LevelModalStarSlot.js';

export interface VictoryStarSlotsProps {
  readonly starSlots: StarSlotsConfig;
  readonly earnedSlots: StarSlotEarned;
  readonly newlyEarnedSlots?: StarSlotEarned;
  readonly revealedCount?: number;
}

const SLOTS_ORDER: readonly StarSlotKind[] = ['win', 'motif', 'challenge'];

const SLOT_BOX_SX = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 40,
  height: 40,
} as const;

function renderSlotContent(
  slot: StarSlotKind,
  index: number,
  starSlots: StarSlotsConfig,
  opts: { readonly filled: boolean; readonly isNewConditionPending: boolean },
): ReactNode {
  if (opts.filled) {
    return (
      <StarIcon
        data-testid={`star-${index}-earned`}
        sx={{ fontSize: 36, color: 'warning.main', animation: 'fasStarPop 350ms ease both' }}
      />
    );
  }
  if (slot === 'win') {
    return <StarBorderIcon data-testid={`star-${index}-empty`} sx={{ fontSize: 36 }} />;
  }
  return renderSlotConditionIcon(slot, starSlots, opts.isNewConditionPending ? 28 : 26);
}

function VictoryStarSlotItem({
  slot,
  index,
  starSlots,
  filled,
  isNewConditionPending,
}: {
  readonly slot: StarSlotKind;
  readonly index: number;
  readonly starSlots: StarSlotsConfig;
  readonly filled: boolean;
  readonly isNewConditionPending: boolean;
}): ReactNode {
  return (
    <Box
      data-testid={`victory-slot-${slot}`}
      data-filled={String(filled)}
      sx={{ ...SLOT_BOX_SX, color: filled ? 'warning.main' : 'action.disabled' }}
    >
      {renderSlotContent(slot, index, starSlots, { filled, isNewConditionPending })}
    </Box>
  );
}

function computeEarnedRanks(earnedSlots: StarSlotEarned): Record<StarSlotKind, number> {
  let rank = 0;
  const ranks = { win: 0, motif: 0, challenge: 0 };
  for (const slot of SLOTS_ORDER) {
    if (earnedSlots[slot]) {
      rank += 1;
      ranks[slot] = rank;
    }
  }
  return ranks;
}

export function VictoryStarSlots({
  starSlots,
  earnedSlots,
  newlyEarnedSlots,
  revealedCount,
}: VictoryStarSlotsProps): ReactNode {
  const ranks = computeEarnedRanks(earnedSlots);
  return (
    <Box
      data-testid="victory-star-slots"
      sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 1.5 }}
    >
      {SLOTS_ORDER.map((slot, index) => {
        const earned = earnedSlots[slot];
        const filled =
          earned && (revealedCount === undefined || ranks[slot] <= Math.max(0, revealedCount));
        const isNewConditionPending = Boolean(
          !filled && slot !== 'win' && newlyEarnedSlots?.[slot],
        );
        return (
          <VictoryStarSlotItem
            key={slot}
            slot={slot}
            index={index}
            starSlots={starSlots}
            filled={filled}
            isNewConditionPending={isNewConditionPending}
          />
        );
      })}
    </Box>
  );
}
