// @vitest-environment happy-dom
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { analyticsService } from '../../../services/analyticsService.js';
import { makeArenaTestRoom } from '../arenaTestFixture.js';
import type { ArenaRoom } from '../model/index.js';
import { useTrackArenaMatchStarted } from './useArenaMatchAnalytics.js';

describe('useTrackArenaMatchStarted', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('does not emit during waiting or ready, and emits once on ready -> playing transition', () => {
    const trackSpy = vi.spyOn(analyticsService, 'track').mockImplementation(() => {});
    const initial: ArenaRoom = makeArenaTestRoom('waiting');

    const { rerender } = renderHook(({ room }) => useTrackArenaMatchStarted(room), {
      initialProps: { room: initial as ArenaRoom | null },
    });
    expect(trackSpy).not.toHaveBeenCalled();

    rerender({ room: makeArenaTestRoom('ready') });
    expect(trackSpy).not.toHaveBeenCalled();

    rerender({ room: makeArenaTestRoom('playing') });
    expect(trackSpy).toHaveBeenCalledTimes(1);
    expect(trackSpy).toHaveBeenCalledWith({
      eventName: 'arena_match_started',
      properties: { stake: 'classic' },
    });

    // Subsequent moves in the same room must not re-emit
    rerender({ room: { ...makeArenaTestRoom('playing'), movesCount: 4, stateVersion: 5 } });
    expect(trackSpy).toHaveBeenCalledTimes(1);
  });

  it('emits once for a rematch room starting in playing with movesCount=0', () => {
    const trackSpy = vi.spyOn(analyticsService, 'track').mockImplementation(() => {});
    const rematchRoom: ArenaRoom = {
      ...makeArenaTestRoom('playing'),
      id: 'room-rematch-2',
      stakeTier: 'friendly',
      movesCount: 0,
    };

    renderHook(() => useTrackArenaMatchStarted(rematchRoom));

    expect(trackSpy).toHaveBeenCalledTimes(1);
    expect(trackSpy).toHaveBeenCalledWith({
      eventName: 'arena_match_started',
      properties: { stake: 'friendly' },
    });
  });

  it('does not emit when rejoining an already ongoing match (movesCount > 0)', () => {
    const trackSpy = vi.spyOn(analyticsService, 'track').mockImplementation(() => {});
    const midMatchRoom: ArenaRoom = {
      ...makeArenaTestRoom('playing'),
      id: 'room-rejoin-3',
      movesCount: 6,
    };

    renderHook(() => useTrackArenaMatchStarted(midMatchRoom));
    expect(trackSpy).not.toHaveBeenCalled();
  });
});
