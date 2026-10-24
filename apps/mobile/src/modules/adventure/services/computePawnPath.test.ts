import { describe, expect, it } from 'vitest';
import { computePawnPath, interpolatePawnPosition } from './computePawnPath.js';

describe('computePawnPath pure service', () => {
  it('computes path within same chapter (level 1 to level 2)', () => {
    const path = computePawnPath(1, 2);

    expect(path.fromLevel).toBe(1);
    expect(path.toLevel).toBe(2);
    expect(path.isChapterCrossing).toBe(false);
    expect(path.durationMs).toBe(700);

    expect(path.startPosition.yOffsetPx).toBe(0);
    expect(path.targetPosition.yOffsetPx).toBeGreaterThan(0);
    expect(path.waypoints.length).toBeGreaterThanOrEqual(4);

    const mid = interpolatePawnPosition(path, 0.5);
    expect(mid.yOffsetPx).toBeGreaterThan(path.startPosition.yOffsetPx);
    expect(mid.yOffsetPx).toBeLessThan(path.targetPosition.yOffsetPx);
  });

  it('computes path across chapter boundary (level 6 to level 7)', () => {
    const path = computePawnPath(6, 7);

    expect(path.fromLevel).toBe(6);
    expect(path.toLevel).toBe(7);
    expect(path.isChapterCrossing).toBe(true);

    // Waypoints include portal passway
    expect(path.waypoints.length).toBe(3);
    const portalWaypoint = path.waypoints[1];
    expect(portalWaypoint?.xPercent).toBe(50); // Portal center
  });

  it('interpolates accurately at boundaries 0 and 1', () => {
    const path = computePawnPath(2, 3);
    const start = interpolatePawnPosition(path, 0);
    const end = interpolatePawnPosition(path, 1);

    expect(start.yOffsetPx).toBe(path.startPosition.yOffsetPx);
    expect(start.xPercent).toBe(path.startPosition.xPercent);
    expect(end.yOffsetPx).toBe(path.targetPosition.yOffsetPx);
    expect(end.xPercent).toBe(path.targetPosition.xPercent);
  });
});
