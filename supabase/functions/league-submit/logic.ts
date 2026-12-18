import {
  LEAGUE_ACTION_POINTS,
  LeagueSubmitError,
  type LeagueActionType,
  type LeagueSubmitRepo,
  type VerifiedRoomRow,
} from './types.ts';

const ONLINE_ACTIONS = new Set<LeagueActionType>([
  'friendly_win',
  'friendly_loss',
  'arena_win',
  'arena_loss',
]);

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isActionType(value: unknown): value is LeagueActionType {
  return typeof value === 'string' && value in LEAGUE_ACTION_POINTS;
}

function resolvePlayerRole(room: VerifiedRoomRow, playerId: string): 'player1' | 'player2' {
  if (room.host_auth_user_id === playerId) return 'player1';
  if (room.guest_auth_user_id === playerId) return 'player2';
  throw new LeagueSubmitError('PLAYER_NOT_IN_ROOM', 403);
}

function validateOnlineRoomOutcome(
  room: VerifiedRoomRow,
  playerId: string,
  actionType: LeagueActionType,
): void {
  if (room.status !== 'finished') throw new LeagueSubmitError('ROOM_NOT_FINISHED', 400);
  const isFriendlyAction = actionType.startsWith('friendly_');
  if (isFriendlyAction !== (room.stake_tier === 'friendly')) {
    throw new LeagueSubmitError('ROOM_TIER_MISMATCH', 400);
  }
  const role = resolvePlayerRole(room, playerId);
  const expectedWin = actionType.endsWith('_win');
  const didWin = room.winner === role;
  if (expectedWin ? !didWin : didWin || room.winner === null) {
    throw new LeagueSubmitError('ROOM_OUTCOME_MISMATCH', 400);
  }
}

async function resolveVerifiedRoomId(
  repo: LeagueSubmitRepo,
  playerId: string,
  actionType: LeagueActionType,
  rawRoomId: unknown,
): Promise<string | null> {
  if (!ONLINE_ACTIONS.has(actionType)) return null;
  const roomId = typeof rawRoomId === 'string' ? rawRoomId.trim() : '';
  if (!UUID_RE.test(roomId)) throw new LeagueSubmitError('ROOM_ID_REQUIRED', 400);
  const room = await repo.findRoomForVerification(roomId);
  if (!room) throw new LeagueSubmitError('ROOM_NOT_FOUND', 404);
  validateOnlineRoomOutcome(room, playerId, actionType);
  return roomId;
}

function parseClientEventId(raw: unknown): string {
  const id = typeof raw === 'string' ? raw.trim() : '';
  if (id.length < 4 || id.length > 128) {
    throw new LeagueSubmitError('INVALID_CLIENT_EVENT_ID', 400);
  }
  return id;
}

export async function processLeagueSubmit(
  repo: LeagueSubmitRepo,
  playerId: string,
  body: Record<string, unknown>,
): Promise<Record<string, unknown>> {
  if (!playerId) throw new LeagueSubmitError('UNAUTHORIZED', 401);
  if (!isActionType(body.actionType)) throw new LeagueSubmitError('INVALID_ACTION_TYPE', 400);
  const clientEventId = parseClientEventId(body.clientEventId);
  const rawWeek = typeof body.expectedWeekKey === 'string' ? body.expectedWeekKey.trim() : '';
  const expectedWeekKey = rawWeek.length > 0 ? rawWeek : null;
  const roomId = await resolveVerifiedRoomId(repo, playerId, body.actionType, body.roomId);

  return await repo.applyLeagueEvent({
    playerId,
    actionType: body.actionType,
    basePoints: LEAGUE_ACTION_POINTS[body.actionType],
    clientEventId,
    expectedWeekKey,
    roomId,
  });
}
