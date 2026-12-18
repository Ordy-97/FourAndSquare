import { describe, expect, it, vi } from 'vitest';

interface VerifiedRoomRow {
  readonly id: string;
  readonly status: string;
  readonly stake_tier: string;
  readonly winner: string | null;
  readonly host_auth_user_id: string | null;
  readonly guest_auth_user_id: string | null;
}

interface LeagueSubmitRepo {
  findRoomForVerification(roomId: string): Promise<VerifiedRoomRow | null>;
  applyLeagueEvent(input: Record<string, unknown>): Promise<Record<string, unknown>>;
}

interface LogicModule {
  processLeagueSubmit(
    repo: LeagueSubmitRepo,
    playerId: string,
    body: Record<string, unknown>,
  ): Promise<Record<string, unknown>>;
}

async function loadLeagueSubmitLogic(): Promise<LogicModule> {
  const mods = import.meta.glob('../../../../../../supabase/functions/league-submit/logic.ts');
  const loader = Object.values(mods)[0];
  if (!loader) throw new Error('league-submit logic.ts not found');
  return (await loader()) as LogicModule;
}

const ROOM_ID = '11111111-1111-4111-8111-111111111111';
const PLAYER_A = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const PLAYER_B = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';

function makeRepo(room: VerifiedRoomRow | null): LeagueSubmitRepo {
  return {
    findRoomForVerification: vi.fn().mockResolvedValue(room),
    applyLeagueEvent: vi.fn().mockResolvedValue({ ok: true, awardedPoints: 10 }),
  };
}

describe('league-submit Edge logic', () => {
  it('submits adventure_win with basePoints 10', async () => {
    const { processLeagueSubmit } = await loadLeagueSubmitLogic();
    const repo = makeRepo(null);
    await processLeagueSubmit(repo, PLAYER_A, {
      actionType: 'adventure_win',
      clientEventId: 'adv:1',
    });
    expect(repo.applyLeagueEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        playerId: PLAYER_A,
        actionType: 'adventure_win',
        basePoints: 10,
        roomId: null,
      }),
    );
  });

  it('rejects arena_win when room does not exist in arena_rooms', async () => {
    const { processLeagueSubmit } = await loadLeagueSubmitLogic();
    const repo = makeRepo(null);
    await expect(
      processLeagueSubmit(repo, PLAYER_A, {
        actionType: 'arena_win',
        clientEventId: 'match:missing',
        roomId: ROOM_ID,
      }),
    ).rejects.toMatchObject({ code: 'ROOM_NOT_FOUND', status: 404 });
  });

  it('rejects fabricated arena outcome or mismatched stake tier', async () => {
    const { processLeagueSubmit } = await loadLeagueSubmitLogic();
    const repo = makeRepo({
      id: ROOM_ID,
      status: 'finished',
      stake_tier: 'friendly',
      winner: 'player2',
      host_auth_user_id: PLAYER_A,
      guest_auth_user_id: PLAYER_B,
    });
    await expect(
      processLeagueSubmit(repo, PLAYER_A, {
        actionType: 'arena_win',
        clientEventId: 'match:tier',
        roomId: ROOM_ID,
      }),
    ).rejects.toMatchObject({ code: 'ROOM_TIER_MISMATCH', status: 400 });

    await expect(
      processLeagueSubmit(repo, PLAYER_A, {
        actionType: 'friendly_win',
        clientEventId: 'match:lie',
        roomId: ROOM_ID,
      }),
    ).rejects.toMatchObject({ code: 'ROOM_OUTCOME_MISMATCH', status: 400 });
  });

  it('accepts verified arena_win against arena_rooms', async () => {
    const { processLeagueSubmit } = await loadLeagueSubmitLogic();
    const arenaRepo = makeRepo({
      id: ROOM_ID,
      status: 'finished',
      stake_tier: 'classic',
      winner: 'player1',
      host_auth_user_id: PLAYER_A,
      guest_auth_user_id: PLAYER_B,
    });
    await processLeagueSubmit(arenaRepo, PLAYER_A, {
      actionType: 'arena_win',
      clientEventId: 'match:win',
      roomId: ROOM_ID,
    });
    expect(arenaRepo.applyLeagueEvent).toHaveBeenCalledWith(
      expect.objectContaining({ actionType: 'arena_win', basePoints: 15, roomId: ROOM_ID }),
    );
  });
});
