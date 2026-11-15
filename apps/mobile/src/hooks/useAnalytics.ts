import { useCallback, useEffect, useRef } from 'react';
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
    flush: analyticsService.flush,
    optOut: analyticsService.optOut,
    optIn: analyticsService.optIn,
    isOptedOut: analyticsService.isOptedOut,
  };
}

export function useTrackScreen(screenName: string): void {
  const prevScreenRef = useRef<string | null>(null);

  useEffect(() => {
    if (prevScreenRef.current === screenName) return;
    prevScreenRef.current = screenName;
    analyticsService.track({
      eventName: 'screen_viewed',
      properties: { screen: screenName },
    });
  }, [screenName]);
}
