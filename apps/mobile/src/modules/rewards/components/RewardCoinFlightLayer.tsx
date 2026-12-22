import { useEffect, useState, type ReactNode } from 'react';
import Box from '@mui/material/Box';
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import styles from './RewardsAnimations.module.scss';

export interface CoinFlightSpec {
  readonly id: number;
  readonly startX: number;
  readonly startY: number;
  readonly dx: number;
  readonly dy: number;
  readonly delayMs: number;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function buildCoinFlights(
  sourceEl: HTMLElement | null,
  count: number,
  staggerMs = 45,
): readonly CoinFlightSpec[] {
  if (prefersReducedMotion() || typeof document === 'undefined') return [];
  const target = document.querySelector('[data-testid="economy-coins-indicator"]');
  if (!sourceEl || !target) return [];
  const s = sourceEl.getBoundingClientRect();
  const t = target.getBoundingClientRect();
  const startX = s.left + s.width / 2;
  const startY = s.top + s.height / 2;
  const endX = t.left + t.width / 2;
  const endY = t.top + t.height / 2;
  const nowId = Date.now();
  return Array.from({ length: count }, (_, idx) => ({
    id: nowId + idx,
    startX,
    startY,
    dx: endX - startX + ((idx % 3) - 1) * 10,
    dy: endY - startY,
    delayMs: idx * staggerMs,
  }));
}

export function RewardCoinFlightLayer({
  flights,
}: {
  readonly flights: readonly CoinFlightSpec[];
}): ReactNode {
  if (flights.length === 0) return null;
  return (
    <>
      {flights.map((f) => (
        <Box
          key={f.id}
          className={styles.flyingCoin}
          style={{
            left: f.startX - 10,
            top: f.startY - 10,
            animationDelay: `${f.delayMs}ms`,
            ['--fly-dx' as string]: `${f.dx}px`,
            ['--fly-dy' as string]: `${f.dy}px`,
          }}
        >
          <MonetizationOnIcon sx={{ fontSize: 20, color: 'var(--fas-rewards-gold-border)' }} />
        </Box>
      ))}
    </>
  );
}

export function useCoinFlights() {
  const [flights, setFlights] = useState<readonly CoinFlightSpec[]>([]);

  useEffect(() => {
    if (flights.length === 0) return undefined;
    const timer = window.setTimeout(() => setFlights([]), 1500);
    return () => window.clearTimeout(timer);
  }, [flights]);

  const triggerFlights = (sourceEl: HTMLElement | null, count = 8) => {
    const next = buildCoinFlights(sourceEl, count);
    if (next.length > 0) setFlights(next);
  };

  return { flights, triggerFlights };
}
