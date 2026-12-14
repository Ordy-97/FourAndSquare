// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { Capacitor } from '@capacitor/core';
import { DEVICE_ID_STORAGE_KEY } from '../shared/device/index.js';
import { supabase } from './supabaseClient.js';
import {
  initSession,
  isOptedOut,
  optOut,
  optIn,
  track,
  flush,
  detectAndTrackStandaloneInstall,
  resetAnalyticsQueueForTest,
  SESSION_STORAGE_KEY,
  OPT_OUT_KEY,
} from './analyticsService.js';

describe('analyticsService', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    resetAnalyticsQueueForTest();
    vi.clearAllMocks();
    vi.restoreAllMocks();
  });

  it('initSession generates a valid session ID and reuses it from sessionStorage', () => {
    const session1 = initSession();
    expect(session1).toBeDefined();
    expect(session1.length).toBeGreaterThan(0);
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBe(session1);
    expect(initSession()).toBe(session1);
  });

  it('optOut and optIn manage the localStorage flag', () => {
    expect(isOptedOut()).toBe(false);
    optOut();
    expect(isOptedOut()).toBe(true);
    expect(localStorage.getItem(OPT_OUT_KEY)).toBe('1');
    optIn();
    expect(isOptedOut()).toBe(false);
    expect(localStorage.getItem(OPT_OUT_KEY)).toBeNull();
  });

  it('track inserts single event with device_id and display_mode into analytics_events', async () => {
    const mockInsert = vi.fn().mockResolvedValue({ error: null });
    const mockFrom = vi.spyOn(supabase, 'from').mockReturnValue({
      insert: mockInsert,
    } as unknown as ReturnType<typeof supabase.from>);

    track({
      eventName: 'level_started',
      properties: { levelId: 'level-1', chapterId: 'chapter-1' },
    });
    await new Promise((r) => setTimeout(r, 40));

    const storedDeviceId = localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    expect(storedDeviceId).toBeTruthy();
    expect(mockFrom).toHaveBeenCalledWith('analytics_events');
    expect(mockInsert).toHaveBeenCalledWith(
      expect.objectContaining({
        event_name: 'level_started',
        device_id: storedDeviceId,
        platform: 'web',
        session_id: expect.any(String),
        properties: { levelId: 'level-1', chapterId: 'chapter-1', display_mode: 'browser' },
      }),
    );
  });

  it('tracks android_app platform and skips pwa_installed in native Capacitor', async () => {
    vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
    vi.spyOn(Capacitor, 'getPlatform').mockReturnValue('android');
    const mockInsert = vi.fn().mockResolvedValue({ error: null });
    vi.spyOn(supabase, 'from').mockReturnValue({
      insert: mockInsert,
    } as unknown as ReturnType<typeof supabase.from>);

    expect(detectAndTrackStandaloneInstall()).toBe(false);
    track({ eventName: 'screen_viewed', properties: { screen: 'map' } });
    await new Promise((r) => setTimeout(r, 40));

    expect(mockInsert).toHaveBeenCalledWith(
      expect.objectContaining({
        event_name: 'screen_viewed',
        platform: 'android_app',
      }),
    );
  });

  it('deduplicates identical events fired simultaneously', async () => {
    const mockInsert = vi.fn().mockResolvedValue({ error: null });
    vi.spyOn(supabase, 'from').mockReturnValue({
      insert: mockInsert,
    } as unknown as ReturnType<typeof supabase.from>);

    track({ eventName: 'screen_viewed', properties: { screen: 'map' } });
    track({ eventName: 'screen_viewed', properties: { screen: 'map' } });
    await new Promise((r) => setTimeout(r, 40));

    expect(mockInsert).toHaveBeenCalledTimes(1);
  });

  it('batches distinct events into a single insert call', async () => {
    const mockInsert = vi.fn().mockResolvedValue({ error: null });
    vi.spyOn(supabase, 'from').mockReturnValue({
      insert: mockInsert,
    } as unknown as ReturnType<typeof supabase.from>);

    track({ eventName: 'screen_viewed', properties: { screen: 'arena' } });
    track({ eventName: 'arena_match_started', properties: { stake: 'classic' } });
    await new Promise((r) => setTimeout(r, 40));

    expect(mockInsert).toHaveBeenCalledTimes(1);
    expect(mockInsert).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({ event_name: 'screen_viewed' }),
        expect.objectContaining({ event_name: 'arena_match_started' }),
      ]),
    );
  });

  it('track does not throw and ignores error when Supabase fails', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const mockInsert = vi.fn().mockResolvedValue({ error: { message: 'Network error' } });
    vi.spyOn(supabase, 'from').mockReturnValue({
      insert: mockInsert,
    } as unknown as ReturnType<typeof supabase.from>);

    expect(() =>
      track({ eventName: 'level_failed', properties: { reason: 'moves' } }),
    ).not.toThrow();
    await new Promise((r) => setTimeout(r, 40));

    expect(mockInsert).toHaveBeenCalled();
    expect(warnSpy).toHaveBeenCalledWith('[Analytics] Insert error:', 'Network error');
  });

  it('track does not insert anything or create device_id when user is opted out', async () => {
    optOut();
    const mockFrom = vi.spyOn(supabase, 'from');
    track({ eventName: 'level_completed', properties: { levelId: 'level-2' } });
    await flush();

    expect(mockFrom).not.toHaveBeenCalled();
    expect(localStorage.getItem(DEVICE_ID_STORAGE_KEY)).toBeNull();
  });
});
