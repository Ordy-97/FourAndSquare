// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useAnalytics, useTrackScreen } from './useAnalytics.js';
import { analyticsService } from '../services/analyticsService.js';

describe('useAnalytics', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.restoreAllMocks();
  });

  it('trackEvent delegates to analyticsService.track', () => {
    const trackSpy = vi.spyOn(analyticsService, 'track').mockImplementation(() => {});
    const { result } = renderHook(() => useAnalytics());

    result.current.trackEvent('level_started', { levelId: 'level-5' });

    expect(trackSpy).toHaveBeenCalledWith({
      eventName: 'level_started',
      properties: { levelId: 'level-5' },
    });
  });

  it('trackScreen delegates to analyticsService.track with screen_viewed event', () => {
    const trackSpy = vi.spyOn(analyticsService, 'track').mockImplementation(() => {});
    const { result } = renderHook(() => useAnalytics());

    result.current.trackScreen('arena');

    expect(trackSpy).toHaveBeenCalledWith({
      eventName: 'screen_viewed',
      properties: { screen: 'arena' },
    });
  });

  it('useTrackScreen tracks screen on mount', () => {
    const trackSpy = vi.spyOn(analyticsService, 'track').mockImplementation(() => {});

    renderHook(() => useTrackScreen('lounge'));

    expect(trackSpy).toHaveBeenCalledWith({
      eventName: 'screen_viewed',
      properties: { screen: 'lounge' },
    });
  });
});
