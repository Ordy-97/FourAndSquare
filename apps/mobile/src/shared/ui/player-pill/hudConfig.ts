export const HUD_TIMINGS = {
  burstDurationMs: 1000,
  bounceDurationMs: 600,
  pulseDurationMs: 800,
} as const;

export interface ConfettiParticle {
  readonly id: number;
  readonly dx: number;
  readonly dy: number;
  readonly rotate: number;
  readonly color: string;
  readonly size: number;
  readonly isSquare?: boolean;
}

export const BURST_PARTICLES: readonly ConfettiParticle[] = [
  { id: 1, dx: -24, dy: -32, rotate: 45, color: '#f59e0b', size: 6, isSquare: true },
  { id: 2, dx: -12, dy: -42, rotate: -25, color: '#fbbf24', size: 5 },
  { id: 3, dx: 4, dy: -46, rotate: 60, color: '#ec4899', size: 6, isSquare: true },
  { id: 4, dx: 18, dy: -38, rotate: -45, color: '#38bdf8', size: 5 },
  { id: 5, dx: 26, dy: -24, rotate: 30, color: '#a855f7', size: 6, isSquare: true },
  { id: 6, dx: -20, dy: -18, rotate: -60, color: '#10b981', size: 4 },
  { id: 7, dx: 22, dy: -14, rotate: 15, color: '#fbbf24', size: 5 },
] as const;

export const HUD_COLORS = {
  goldBorder: '#fbbf24',
  goldGlow: 'rgba(251, 191, 36, 0.6)',
  p1Gradient: 'linear-gradient(135deg, #1e2474 0%, #2E3192 100%)',
  p2Gradient: 'linear-gradient(135deg, #b91c1c 0%, #F2594B 100%)',
  inactiveBg: 'rgba(30, 41, 59, 0.6)',
  insetScoreBg: 'rgba(0, 0, 0, 0.28)',
  soberReplayBg: '#475569',
  fieryReplayBg: 'linear-gradient(135deg, #dc2626 0%, #ea580c 50%, #f59e0b 100%)',
} as const;
