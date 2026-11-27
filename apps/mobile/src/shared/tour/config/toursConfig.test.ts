import { describe, expect, it } from 'vitest';
import {
  LEVEL1_ONBOARDING_TOUR_ID,
  LEVEL1_STEP1_TOUR_ID,
  LEVEL1_STEP2_TOUR_ID,
  LEVEL1_STEP3_TOUR_ID,
  SHOP_UNLOCK_TOUR_ID,
  TOURS_REGISTRY,
  getTourConfig,
} from './toursConfig.js';

describe('toursConfig', () => {
  it('registers the level 1 full onboarding tour with 3 steps', () => {
    const tour = getTourConfig(LEVEL1_ONBOARDING_TOUR_ID);
    expect(tour).toBeDefined();
    expect(tour?.steps).toHaveLength(3);
    expect(tour?.steps[0]?.targetSelector).toBe('[data-tour="step-1"]');
    expect(tour?.steps[1]?.targetSelector).toBe('[data-tour="step-2"]');
    expect(tour?.steps[2]?.targetSelector).toBe('[data-tour="step-3"]');
    expect(tour?.showProgress).toBe(true);
  });

  it('registers individual contextual mini-tours for steps 1, 2 and 3', () => {
    const s1 = getTourConfig(LEVEL1_STEP1_TOUR_ID);
    const s2 = getTourConfig(LEVEL1_STEP2_TOUR_ID);
    const s3 = getTourConfig(LEVEL1_STEP3_TOUR_ID);

    expect(s1?.steps[0]?.id).toBe('step-1');
    expect(s2?.steps[0]?.id).toBe('step-2');
    expect(s3?.steps[0]?.id).toBe('step-3');
  });

  it('returns undefined for non-existent tour', () => {
    expect(getTourConfig('unknown-tour')).toBeUndefined();
  });

  it('contains registered tours in TOURS_REGISTRY', () => {
    expect(Object.keys(TOURS_REGISTRY)).toContain(LEVEL1_ONBOARDING_TOUR_ID);
    expect(Object.keys(TOURS_REGISTRY)).toContain(SHOP_UNLOCK_TOUR_ID);
  });

  it('registers the shop unlock tour targeting bottom nav shop tab', () => {
    const tour = getTourConfig(SHOP_UNLOCK_TOUR_ID);
    expect(tour).toBeDefined();
    expect(tour?.steps).toHaveLength(1);
    expect(tour?.steps[0]?.targetSelector).toBe('[data-tour="shop-unlock-tab"]');
  });
});
