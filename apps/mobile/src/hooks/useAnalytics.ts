import { useCallback, useEffect } from 'react';
import { analyticsService, type EventName } from '../services/analyticsService.js';

export function useAnalytics() {
  const trackEvent = useCallback((name: EventName, properties?: Record<string, unknown>): void => {
    analyticsService.track({ eventName: name, properties });
  }, []);

  const trackScreen = useCallback((screenName: string): void => {
    analyticsService.track({
      eventName: 'screen_viewed',
      properties: { screen: screenName },
    });
  }, []);

  return {
    track: analyticsService.track,
    trackEvent,
    trackScreen,
    optOut: analyticsService.optOut,
    optIn: analyticsService.optIn,
    isOptedOut: analyticsService.isOptedOut,
  };
}

export function useTrackScreen(screenName: string): void {
  useEffect(() => {
    analyticsService.track({
      eventName: 'screen_viewed',
      properties: { screen: screenName },
    });
  }, [screenName]);
}
