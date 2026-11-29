import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2';
import { getAdminClient } from './auth.ts';
import { handleSendChat } from './handlersChat.ts';
import { handleSubmitMove } from './handlersMatch.ts';
import { handleAbandonMatch, handleRequestRematch } from './handlersRematch.ts';
import { handleClaimTimeout, handleHeartbeat } from './handlersPresence.ts';
import { handleGetProfile, handleRegisterProfile, handleSyncWallet } from './handlersProfile.ts';
import {
  handleCancelRoom,
  handleCreateRoom,
  handleGetRoom,
  handleJoinRoom,
  handlePreviewRoom,
  handleSetReady,
} from './handlersRoom.ts';
import { ArenaApiError, corsHeaders, errorResponse, parseRequestBody } from './http.ts';

type ActionHandler = (
  req: Request,
  body: Record<string, unknown>,
  supabase: SupabaseClient,
) => Promise<Response>;

const ACTION_HANDLERS: Readonly<Record<string, ActionHandler>> = {
  register_profile: handleRegisterProfile,
  get_profile: handleGetProfile,
  sync_wallet: handleSyncWallet,
  preview_room: (_req, body, supabase) => handlePreviewRoom(body, supabase),
  create_room: handleCreateRoom,
  cancel_room: handleCancelRoom,
  join_room: handleJoinRoom,
  set_ready: handleSetReady,
  get_room: handleGetRoom,
  submit_move: handleSubmitMove,
  claim_timeout: handleClaimTimeout,
  heartbeat: handleHeartbeat,
  abandon_match: handleAbandonMatch,
  request_rematch: handleRequestRematch,
  send_chat: handleSendChat,
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return errorResponse(new ArenaApiError('METHOD_NOT_ALLOWED', 405));

  try {
    const body = await parseRequestBody(req);
    const action = typeof body.action === 'string' ? body.action : '';
    const handler = ACTION_HANDLERS[action];
    if (!handler) throw new ArenaApiError('UNKNOWN_ACTION', 400);
    return await handler(req, body, getAdminClient());
  } catch (err: unknown) {
    return errorResponse(err);
  }
});
