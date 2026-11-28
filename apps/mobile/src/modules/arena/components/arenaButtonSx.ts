export type ArenaButtonTone = 'primary' | 'gold' | 'coral';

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
