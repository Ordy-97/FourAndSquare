import { HUD_COLORS } from './hudConfig.js';
import { hudSxKeyframes } from './hudKeyframes.js';

function getBasePillSx(compact: boolean) {
  return {
    flex: 1,
    minWidth: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    px: compact ? 0.75 : 1,
    py: compact ? 0.35 : 0.5,
    borderRadius: 9999,
    color: '#ffffff',
    transition: 'transform 200ms ease, box-shadow 200ms ease, opacity 200ms ease',
    '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
  } as const;
}

export const scoreBoxSx = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minWidth: 26,
  bgcolor: HUD_COLORS.insetScoreBg,
  px: 0.75,
  py: 0.25,
  borderRadius: 2,
  border: '1px solid rgba(255, 255, 255, 0.1)',
  boxShadow: 'inset 0 1px 3px rgba(0, 0, 0, 0.4)',
  flexShrink: 0,
} as const;

export function getInactivePillSx(compact: boolean) {
  return {
    ...getBasePillSx(compact),
    bgcolor: HUD_COLORS.inactiveBg,
    border: '1.5px solid rgba(255, 255, 255, 0.14)',
    opacity: 0.65,
    filter: 'grayscale(35%)',
    transform: 'translateY(0)',
  };
}

export function getActivePillSx(isP1: boolean, isHuman: boolean, compact: boolean) {
  return {
    ...getBasePillSx(compact),
    background: isP1 ? HUD_COLORS.p1Gradient : HUD_COLORS.p2Gradient,
    border: isHuman ? `2px solid ${HUD_COLORS.goldBorder}` : '2px solid rgba(255, 255, 255, 0.75)',
    boxShadow: isHuman ? `0 2px 14px ${HUD_COLORS.goldGlow}` : '0 3px 10px rgba(0, 0, 0, 0.28)',
    transform: 'translateY(-1px)',
    animation: isHuman ? 'hudOrbitGlow 2s ease-in-out infinite' : 'none',
    ...hudSxKeyframes.orbitGlow,
    opacity: 1,
    filter: 'none',
    '@media (prefers-reduced-motion: reduce)': {
      animation: 'none',
      transform: 'none',
      transition: 'none',
    },
  };
}
