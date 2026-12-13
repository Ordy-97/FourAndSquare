import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import StarIcon from '@mui/icons-material/Star';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import type { StarSlotEarned, StarSlotsConfig } from '@fourandsquare/game-core';
import { renderSlotConditionIcon, type StarSlotKind } from '../LevelModal/LevelModalStarSlot.js';

export const STAR_SLOT_REVEAL_DELAY_MS = 500;

export interface VictoryStarSlotsProps {
  readonly starSlots: StarSlotsConfig;
  readonly earnedSlots: StarSlotEarned;
  readonly newlyEarnedSlots?: StarSlotEarned;
}

const SLOTS_ORDER: readonly StarSlotKind[] = ['win', 'motif', 'challenge'];

function useDelayedReveal(hasNewlyEarned: boolean): boolean {
  const [revealed, setRevealed] = useState(!hasNewlyEarned);
  useEffect(() => {
    if (!hasNewlyEarned) {
      setRevealed(true);
      return;
    }
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setRevealed(true);
      return;
    }
    setRevealed(false);
    const id = window.setTimeout(() => setRevealed(true), STAR_SLOT_REVEAL_DELAY_MS);
    return () => window.clearTimeout(id);
  }, [hasNewlyEarned]);
  return revealed;
}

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
  opts: { readonly earned: boolean; readonly delayed: boolean },
): ReactNode {
  if (opts.delayed) return renderSlotConditionIcon(slot, starSlots, 28);
  if (opts.earned) {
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
  return renderSlotConditionIcon(slot, starSlots, 26);
}

function VictoryStarSlotItem({
  slot,
  index,
  starSlots,
  earned,
  delayed,
}: {
  readonly slot: StarSlotKind;
  readonly index: number;
  readonly starSlots: StarSlotsConfig;
  readonly earned: boolean;
  readonly delayed: boolean;
}): ReactNode {
  return (
    <Box
      data-testid={`victory-slot-${slot}`}
      data-filled={String(earned && !delayed)}
      sx={{ ...SLOT_BOX_SX, color: earned ? 'warning.main' : 'action.disabled' }}
    >
      {renderSlotContent(slot, index, starSlots, { earned, delayed })}
    </Box>
  );
}

export function VictoryStarSlots({
  starSlots,
  earnedSlots,
  newlyEarnedSlots,
}: VictoryStarSlotsProps): ReactNode {
  const hasNewCondition = Boolean(newlyEarnedSlots?.motif || newlyEarnedSlots?.challenge);
  const revealed = useDelayedReveal(hasNewCondition);

  return (
    <Box
      data-testid="victory-star-slots"
      sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 1.5 }}
    >
      {SLOTS_ORDER.map((slot, index) => (
        <VictoryStarSlotItem
          key={slot}
          slot={slot}
          index={index}
          starSlots={starSlots}
          earned={earnedSlots[slot]}
          delayed={slot !== 'win' && Boolean(newlyEarnedSlots?.[slot]) && !revealed}
        />
      ))}
    </Box>
  );
}
