import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { createMemoryStorage } from '../../storage/index.js';
import { LEVEL1_ONBOARDING_TOUR_ID } from '../config/toursConfig.js';
import { setTourStoragePort } from '../storage/tourStorage.js';
import { useProductTour } from './useProductTour.js';

describe('useProductTour hook', () => {
  beforeEach(() => {
    setTourStoragePort(createMemoryStorage());
    document.body.innerHTML = '';
  });

  it('initializes with incomplete state', () => {
    const { result } = renderHook(() => useProductTour(LEVEL1_ONBOARDING_TOUR_ID));
    expect(result.current.isCompleted).toBe(false);
    expect(result.current.isActive).toBe(false);
  });

  it('safely skips starting when target elements are not in DOM', async () => {
    const { result } = renderHook(() => useProductTour(LEVEL1_ONBOARDING_TOUR_ID));
    let started = false;
    await act(async () => {
      started = await result.current.startTour();
    });
    expect(started).toBe(false);
    expect(result.current.isActive).toBe(false);
  });

  it('starts tour when target element is present in DOM', async () => {
    const target = document.createElement('div');
    target.setAttribute('data-tour', 'step-1');
    document.body.appendChild(target);

    const { result } = renderHook(() => useProductTour(LEVEL1_ONBOARDING_TOUR_ID));
    let started = false;
    await act(async () => {
      started = await result.current.startTour();
    });
    expect(started).toBe(true);
    expect(result.current.isActive).toBe(true);
  });

  it('allows resetting tour state', async () => {
    const { result } = renderHook(() => useProductTour(LEVEL1_ONBOARDING_TOUR_ID));
    await act(async () => {
      await result.current.resetTour();
    });
    expect(result.current.isCompleted).toBe(false);
  });
});
