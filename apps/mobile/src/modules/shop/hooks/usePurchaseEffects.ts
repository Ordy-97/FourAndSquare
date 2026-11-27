import { useCallback, useEffect, useRef, useState } from 'react';
import type { BonusId } from '@fourandsquare/game-core';
import { isReducedMotionPreferred } from '../../board/index.js';

export interface FloatingBadge {
  readonly id: number;
  readonly label: string;
  readonly left: number;
  readonly top: number;
  readonly colorVar: string;
}

export interface SparkSquare {
  readonly id: number;
  readonly left: number;
  readonly top: number;
  readonly size: number;
  readonly colorVar: string;
  readonly dx: number;
  readonly dy: number;
  readonly rot: number;
}

export type BounceTarget = 'coins' | 'lives' | BonusId;

const SPARK_COUNT = 12;
const SPARK_COLORS = [
  'var(--mui-palette-primary-main)',
  'var(--mui-palette-warning-main)',
  'var(--mui-palette-secondary-main)',
] as const;

function buildSparks(rect: DOMRect, accentColor: string, baseId: number): readonly SparkSquare[] {
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const palette = [accentColor, ...SPARK_COLORS];
  return Array.from({ length: SPARK_COUNT }, (_, idx) => {
    const angle = (Math.PI * 2 * idx) / SPARK_COUNT;
    const dist = 34 + (idx % 3) * 16;
    return {
      id: baseId + idx,
      left: cx,
      top: cy,
      size: 5 + (idx % 3),
      colorVar: palette[idx % palette.length] ?? accentColor,
      dx: Math.round(Math.cos(angle) * dist),
      dy: Math.round(Math.sin(angle) * dist - 12),
      rot: ((idx % 5) - 2) * 45,
    };
  });
}

function useCleanupTimers() {
  const timersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      for (const timer of timers) clearTimeout(timer);
      timers.clear();
    };
  }, []);

  return useCallback((fn: () => void, delayMs: number) => {
    const timer = setTimeout(() => {
      timersRef.current.delete(timer);
      fn();
    }, delayMs);
    timersRef.current.add(timer);
  }, []);
}

export function usePurchaseEffects() {
  const [badges, setBadges] = useState<readonly FloatingBadge[]>([]);
  const [sparks, setSparks] = useState<readonly SparkSquare[]>([]);
  const [bouncedTargets, setBouncedTargets] = useState<readonly BounceTarget[]>([]);
  const nextIdRef = useRef(1);
  const scheduleCleanup = useCleanupTimers();

  const triggerBurst = useCallback(
    (rect: DOMRect | null, label: string, colorVar: string, targets: readonly BounceTarget[]) => {
      setBouncedTargets(targets);
      scheduleCleanup(() => setBouncedTargets([]), 450);
      if (!rect || isReducedMotionPreferred()) return;
      const baseId = nextIdRef.current;
      nextIdRef.current += SPARK_COUNT + 1;
      const badge: FloatingBadge = {
        id: baseId,
        label,
        left: rect.left + rect.width / 2,
        top: rect.top + 6,
        colorVar,
      };
      const newSparks = buildSparks(rect, colorVar, baseId + 1);
      setBadges((prev) => [...prev, badge]);
      setSparks((prev) => [...prev, ...newSparks]);
      scheduleCleanup(() => {
        setBadges((prev) => prev.filter((b) => b.id !== badge.id));
        const sparkIds = new Set(newSparks.map((s) => s.id));
        setSparks((prev) => prev.filter((s) => !sparkIds.has(s.id)));
      }, 950);
    },
    [scheduleCleanup],
  );

  return { badges, sparks, bouncedTargets, triggerBurst };
}
