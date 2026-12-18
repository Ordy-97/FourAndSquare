// @vitest-environment happy-dom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEVICE_ID_STORAGE_KEY } from '../shared/device/index.js';
import { ACQ_SRC_STORAGE_KEY } from './acquisitionSource.js';
import { PWA_INSTALLED_TRACKED_KEY } from './analyticsContext.js';
import {
  detectAndTrackStandaloneInstall,
  optOut,
  resetAnalyticsQueueForTest,
  track,
} from './analyticsService.js';
import { supabase } from './supabaseClient.js';

function mockStandaloneMatchMedia(matches: boolean): void {
  vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
    matches: query === '(display-mode: standalone)' ? matches : false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
}

describe('analytics context enrichment & standalone detection', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    resetAnalyticsQueueForTest();
    vi.restoreAllMocks();
  });

  it('reuses existing fas_push_device_id and includes acq_src + standalone display_mode', async () => {
    localStorage.setItem(DEVICE_ID_STORAGE_KEY, 'pre-existing-push-id');
    localStorage.setItem(ACQ_SRC_STORAGE_KEY, 'invite');
    mockStandaloneMatchMedia(true);

    const mockInsert = vi.fn().mockResolvedValue({ error: null });
    vi.spyOn(supabase, 'from').mockReturnValue({
      insert: mockInsert,
    } as unknown as ReturnType<typeof supabase.from>);

    track({ eventName: 'screen_viewed', properties: { screen: 'map' } });
    await new Promise((r) => setTimeout(r, 40));

    expect(localStorage.getItem(DEVICE_ID_STORAGE_KEY)).toBe('pre-existing-push-id');
    expect(mockInsert).toHaveBeenCalledWith(
      expect.objectContaining({
        device_id: 'pre-existing-push-id',
        properties: {
          screen: 'map',
          display_mode: 'standalone',
          acq_src: 'invite',
        },
      }),
    );
  });

  it('emits pwa_installed with source=detected once per device in standalone mode', async () => {
    mockStandaloneMatchMedia(true);
    const mockInsert = vi.fn().mockResolvedValue({ error: null });
    vi.spyOn(supabase, 'from').mockReturnValue({
      insert: mockInsert,
    } as unknown as ReturnType<typeof supabase.from>);

    expect(detectAndTrackStandaloneInstall()).toBe(true);
    expect(localStorage.getItem(PWA_INSTALLED_TRACKED_KEY)).toBe('1');
    expect(detectAndTrackStandaloneInstall()).toBe(false);

    await new Promise((r) => setTimeout(r, 40));

    expect(mockInsert).toHaveBeenCalledTimes(1);
    expect(mockInsert).toHaveBeenCalledWith(
      expect.objectContaining({
        event_name: 'pwa_installed',
        properties: {
          source: 'detected',
          display_mode: 'standalone',
        },
      }),
    );
  });

  it('does not emit detected pwa_installed in browser mode or when opted out', () => {
    mockStandaloneMatchMedia(false);
    expect(detectAndTrackStandaloneInstall()).toBe(false);
    expect(localStorage.getItem(PWA_INSTALLED_TRACKED_KEY)).toBeNull();

    optOut();
    mockStandaloneMatchMedia(true);
    expect(detectAndTrackStandaloneInstall()).toBe(false);
    expect(localStorage.getItem(DEVICE_ID_STORAGE_KEY)).toBeNull();
    expect(localStorage.getItem(PWA_INSTALLED_TRACKED_KEY)).toBeNull();
  });
});
