export const CONTAINER_SX = {
  width: '100%',
  minHeight: '100dvh',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  bgcolor: 'background.default',
  cursor: 'pointer',
  userSelect: 'none',
  p: 2,
  animation: 'splashFadeIn 600ms cubic-bezier(0.2, 0.9, 0.3, 1) both',
  '@keyframes splashFadeIn': {
    '0%': { opacity: 0, transform: 'scale(0.92)' },
    '100%': { opacity: 1, transform: 'scale(1)' },
  },
  '@media (prefers-reduced-motion: reduce)': {
    animation: 'none',
  },
} as const;

export const TITLE_SX = {
  fontWeight: 900,
  fontFamily: 'Outfit, sans-serif',
  color: 'primary.main',
  letterSpacing: '-0.5px',
  textAlign: 'center',
} as const;
