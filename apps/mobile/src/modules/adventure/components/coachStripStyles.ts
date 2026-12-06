import { keyframes } from '@mui/material/styles';

export const fadeSlideIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

export const ANIMATED_ROW_SX = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 0.75,
  maxWidth: '100%',
  minWidth: 0,
  animation: `${fadeSlideIn} 200ms ease-out`,
  '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
} as const;

export const STRIP_SX = {
  minHeight: 48,
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 0.75,
  px: 1,
  py: 0.25,
  boxSizing: 'border-box',
} as const;

export const BUBBLE_TEXT_SX = {
  fontSize: 'clamp(0.76rem, 3.1vw, 0.875rem)',
  lineHeight: 1.25,
  whiteSpace: 'normal',
  overflowWrap: 'break-word',
  textWrap: 'balance',
  textAlign: 'left',
} as const;
