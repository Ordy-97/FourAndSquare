import { describe, expect, it } from 'vitest';
import { computeFlightPlan } from './flightPlan.js';

describe('computeFlightPlan pure service', () => {
  it('computes center positions, deltas, and lofted keyframes', () => {
    const source = { left: 100, top: 400, width: 40, height: 40 };
    const target = { left: 300, top: 20, width: 60, height: 20 };

    const plan = computeFlightPlan(source, target);

    expect(plan.startX).toBe(120); // 100 + 20
    expect(plan.startY).toBe(420); // 400 + 20
    expect(plan.targetX).toBe(330); // 300 + 30
    expect(plan.targetY).toBe(30); // 20 + 10
    expect(plan.deltaX).toBe(210);
    expect(plan.deltaY).toBe(-390);

    expect(plan.keyframes).toHaveLength(3);
    expect(plan.keyframes[0]?.transform).toBe('translate(0px, 0px) scale(1)');
    expect(plan.keyframes[2]?.transform).toBe('translate(210px, -390px) scale(0.6)');
  });

  it('respects custom durationMs and provides cubic-bezier easing', () => {
    const source = { left: 0, top: 0, width: 20, height: 20 };
    const target = { left: 100, top: 100, width: 20, height: 20 };

    const plan = computeFlightPlan(source, target, 850);
    expect(plan.durationMs).toBe(850);
    expect(plan.easing).toContain('cubic-bezier');
  });
});
