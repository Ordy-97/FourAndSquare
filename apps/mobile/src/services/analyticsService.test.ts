import { describe, it, expect, vi, beforeEach } from 'vitest';
import { supabase } from './supabaseClient.js';
import {
  initSession,
  isOptedOut,
  optOut,
  optIn,
  track,
  SESSION_STORAGE_KEY,
  OPT_OUT_KEY,
} from './analyticsService.js';

describe('analyticsService', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    vi.clearAllMocks();
    vi.restoreAllMocks();
  });

  it('initSession generates a valid session ID and reuses it from sessionStorage', () => {
    const session1 = initSession();
    expect(session1).toBeDefined();
    expect(session1.length).toBeGreaterThan(0);
    expect(sessionStorage.getItem(SESSION_STORAGE_KEY)).toBe(session1);

    const session2 = initSession();
    expect(session2).toBe(session1);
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

  it('track inserts event into supabase analytics_events', async () => {
    const mockInsert = vi.fn().mockResolvedValue({ error: null });
    const mockFrom = vi.spyOn(supabase, 'from').mockReturnValue({
      insert: mockInsert,
    } as unknown as ReturnType<typeof supabase.from>);

    track({
      eventName: 'level_started',
      properties: { levelId: 'level-1', chapterId: 'chapter-1' },
    });

    // Wait for the async fire-and-forget Promise
    await new Promise((r) => setTimeout(r, 20));

    expect(mockFrom).toHaveBeenCalledWith('analytics_events');
    expect(mockInsert).toHaveBeenCalledWith(
      expect.objectContaining({
        event_name: 'level_started',
        properties: { levelId: 'level-1', chapterId: 'chapter-1' },
        session_id: expect.any(String),
      }),
    );
  });

  it('track does not throw and ignores error when Supabase fails', async () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const mockInsert = vi.fn().mockResolvedValue({ error: { message: 'Network error' } });
    vi.spyOn(supabase, 'from').mockReturnValue({
      insert: mockInsert,
    } as unknown as ReturnType<typeof supabase.from>);

    expect(() => {
      track({ eventName: 'level_failed', properties: { reason: 'moves' } });
    }).not.toThrow();

    await new Promise((r) => setTimeout(r, 20));

    expect(mockInsert).toHaveBeenCalled();
    expect(warnSpy).toHaveBeenCalledWith('[Analytics] Insert error:', 'Network error');
  });

  it('track does not insert anything when user is opted out', async () => {
    optOut();

    const mockFrom = vi.spyOn(supabase, 'from');

    track({ eventName: 'level_completed', properties: { levelId: 'level-2' } });

    await Promise.resolve();
    await Promise.resolve();

    expect(mockFrom).not.toHaveBeenCalled();
  });
});
