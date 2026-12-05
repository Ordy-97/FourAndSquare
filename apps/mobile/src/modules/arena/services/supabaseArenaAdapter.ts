import { FunctionRegion } from '@supabase/supabase-js';
import { z } from 'zod';
import type { ArenaQuickChatId } from '@fourandsquare/game-core';
import { supabase } from '../../../services/supabaseClient.js';
import {
  arenaChatListSchema,
  mapChatRow,
  mapPlayerRow,
  mapRoomPreviewRow,
  mapRoomRow,
  type ArenaCreateRoomInput,
  type ArenaSubmitMoveInput,
} from '../model/index.js';
import { sendArenaBroadcastMove, subscribeArenaRealtimeChannel } from './arenaRealtimeChannel.js';
import {
  ArenaTransportError,
  setArenaTransportPort,
  type ArenaProfileResponse,
  type ArenaRoomResponse,
  type ArenaTransportPort,
} from './arenaTransportPort.js';

const serverNowSchema = z.object({ serverNow: z.string().optional() }).passthrough();

function parseServerNow(raw: unknown): number {
  const parsed = serverNowSchema.safeParse(raw);
  const ts = parsed.success && parsed.data.serverNow ? Date.parse(parsed.data.serverNow) : NaN;
  return Number.isFinite(ts) ? ts : Date.now();
}

async function extractFunctionError(err: unknown): Promise<ArenaTransportError> {
  if (err && typeof err === 'object' && 'context' in err) {
    const ctx = (err as { context?: Response }).context;
    if (ctx && typeof ctx.json === 'function') {
      try {
        const body = (await ctx.json()) as { error?: string; message?: string };
        return new ArenaTransportError(body.error ?? 'ARENA_API_ERROR', body.message ?? body.error);
      } catch {
        return new ArenaTransportError('ARENA_API_ERROR');
      }
    }
  }
  const msg = err instanceof Error ? err.message : 'NETWORK_ERROR';
  return new ArenaTransportError('NETWORK_ERROR', msg);
}

async function invokeArenaApi<T>(
  action: string,
  payload: Record<string, unknown>,
  sessionToken?: string | null,
): Promise<T> {
  const headers: Record<string, string> = {};
  if (sessionToken) headers['x-arena-token'] = sessionToken;
  const { data, error } = await supabase.functions.invoke('arena-api', {
    body: { action, ...payload },
    headers,
    region: FunctionRegion.EuWest1,
  });
  if (error) throw await extractFunctionError(error);
  if (data && typeof data === 'object' && 'error' in data) {
    const errObj = data as { error: string; message?: string };
    throw new ArenaTransportError(errObj.error, errObj.message);
  }
  return data as T;
}

function parseProfileRes(raw: Record<string, unknown>): ArenaProfileResponse {
  return {
    player: mapPlayerRow(raw.player),
    sessionToken: typeof raw.sessionToken === 'string' ? raw.sessionToken : undefined,
    activeRoom: raw.activeRoom ? mapRoomRow(raw.activeRoom) : null,
    serverNowMs: parseServerNow(raw),
  };
}

function parseRoomRes(raw: Record<string, unknown>): ArenaRoomResponse {
  const recentChat = raw.recentChat
    ? arenaChatListSchema.parse(raw.recentChat).map(mapChatRow)
    : undefined;
  return {
    room: mapRoomRow(raw.room),
    player: raw.player ? mapPlayerRow(raw.player) : null,
    recentChat,
    serverNowMs: parseServerNow(raw),
  };
}

export const supabaseArenaAdapter: ArenaTransportPort = {
  registerProfile: async (input) =>
    parseProfileRes(await invokeArenaApi('register_profile', input)),
  getProfile: async (token) => parseProfileRes(await invokeArenaApi('get_profile', {}, token)),
  syncWallet: async (input) =>
    parseProfileRes(await invokeArenaApi('sync_wallet', input, input.sessionToken)),
  previewRoom: async (code) => {
    const raw = await invokeArenaApi<Record<string, unknown>>('preview_room', { code });
    return { preview: mapRoomPreviewRow(raw.preview), serverNowMs: parseServerNow(raw) };
  },
  createRoom: async (input: ArenaCreateRoomInput, token) =>
    parseRoomRes(await invokeArenaApi('create_room', { ...input }, token)),
  cancelRoom: async (roomId, token) =>
    parseRoomRes(await invokeArenaApi('cancel_room', { roomId }, token)),
  joinRoom: async (code, token) => parseRoomRes(await invokeArenaApi('join_room', { code }, token)),
  setReady: async (roomId, token) =>
    parseRoomRes(await invokeArenaApi('set_ready', { roomId }, token)),
  getRoom: async (code, token) => parseRoomRes(await invokeArenaApi('get_room', { code }, token)),
  submitMove: async (input: ArenaSubmitMoveInput, token) =>
    parseRoomRes(
      await invokeArenaApi(
        'submit_move',
        {
          roomId: input.roomId,
          clientMoveId: input.clientMoveId,
          row: input.move.row,
          col: input.move.col,
        },
        token,
      ),
    ),
  broadcastMove: (roomId, _code, move) => sendArenaBroadcastMove(roomId, move),
  claimTimeout: async (roomId, token) =>
    parseRoomRes(await invokeArenaApi('claim_timeout', { roomId }, token)),
  heartbeat: async (roomId, token) =>
    parseRoomRes(await invokeArenaApi('heartbeat', { roomId }, token)),
  abandonMatch: async (roomId, token) =>
    parseRoomRes(await invokeArenaApi('abandon_match', { roomId }, token)),
  requestRematch: async (roomId, token) =>
    parseRoomRes(await invokeArenaApi('request_rematch', { roomId }, token)),
  sendChat: async (roomId, messageId: ArenaQuickChatId, token) => {
    const raw = await invokeArenaApi<Record<string, unknown>>(
      'send_chat',
      { roomId, messageId },
      token,
    );
    return mapChatRow(raw.chat);
  },
  subscribeToRoom: subscribeArenaRealtimeChannel,
};

export function initSupabaseArenaTransport(): void {
  setArenaTransportPort(supabaseArenaAdapter);
}
