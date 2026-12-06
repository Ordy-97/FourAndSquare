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

export const WELCOME_SUBTITLE_SX = {
  mt: 1,
  fontWeight: 800,
  color: 'text.primary',
  textAlign: 'center',
} as const;

export const WELCOME_PLAY_BTN_SX = {
  mt: 2.5,
  minWidth: 180,
  minHeight: 48,
  borderRadius: '16px',
  fontWeight: 900,
  fontSize: '1rem',
  textTransform: 'none',
  boxShadow: '0 4px 0 var(--fas-arena-btn-emerald-shadow, #047857)',
  background:
    'linear-gradient(180deg, var(--fas-arena-btn-emerald-top, #10b981) 0%, var(--fas-arena-btn-emerald-bottom, #059669) 100%)',
  '&:active': {
    transform: 'translateY(2px)',
    boxShadow: '0 2px 0 var(--fas-arena-btn-emerald-shadow, #047857)',
  },
} as const;
