import type { ArenaStakeTierId } from '@fourandsquare/game-core';

export type ArenaButtonTone = 'emerald' | 'primary' | 'gold' | 'coral';

export const STAKE_TIER_BUTTON_TONE: Readonly<Record<ArenaStakeTierId, ArenaButtonTone>> = {
  friendly: 'emerald',
  discovery: 'primary',
  classic: 'gold',
  elite: 'coral',
};

export function tactileCtaSx(tone: ArenaButtonTone, minHeight = 50) {
  return {
    minHeight,
    borderRadius: '14px',
    fontWeight: 900,
    background: `var(--fas-arena-btn-${tone}-bg)`,
    color: tone === 'gold' ? 'var(--fas-arena-btn-gold-text)' : 'common.white',
    boxShadow: `var(--fas-arena-btn-${tone}-shadow)`,
    '&:hover': {
      background: `var(--fas-arena-btn-${tone}-bg)`,
      filter: 'brightness(1.05)',
    },
    '&:active': {
      transform: 'translateY(3px)',
      boxShadow: `var(--fas-arena-btn-${tone}-shadow-active)`,
    },
    '&.Mui-disabled': {
      background: 'var(--mui-palette-action-disabledBackground)',
      color: 'var(--mui-palette-action-disabled)',
      boxShadow: 'var(--fas-arena-btn-disabled-shadow)',
    },
  } as const;
}
