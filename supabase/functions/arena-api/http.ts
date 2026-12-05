export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type, x-arena-token, x-region',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

export class ArenaApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(code: string, status: number, message?: string) {
    super(message ?? code);
    this.code = code;
    this.status = status;
  }
}

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

export function errorResponse(err: unknown): Response {
  if (err instanceof ArenaApiError) {
    return jsonResponse({ error: err.code, message: err.message }, err.status);
  }
  const msg = err instanceof Error ? err.message : String(err);
  const mapped = mapPgException(msg);
  if (mapped) {
    return jsonResponse({ error: mapped.code, message: msg }, mapped.status);
  }
  return jsonResponse({ error: 'INTERNAL_ERROR', message: msg }, 500);
}

const PG_ERROR_MAP: Readonly<Record<string, { code: string; status: number }>> = {
  PLAYER_NOT_FOUND: { code: 'PLAYER_NOT_FOUND', status: 404 },
  ROOM_NOT_FOUND: { code: 'ROOM_NOT_FOUND', status: 404 },
  ARENA_LOCKED: { code: 'ARENA_LOCKED', status: 403 },
  INSUFFICIENT_COINS: { code: 'INSUFFICIENT_COINS', status: 400 },
  INSUFFICIENT_XP: { code: 'INSUFFICIENT_XP', status: 403 },
  ROOM_NOT_WAITING: { code: 'ROOM_NOT_WAITING', status: 409 },
  ROOM_NOT_AVAILABLE: { code: 'ROOM_NOT_AVAILABLE', status: 409 },
  ROOM_NOT_FINISHED: { code: 'ROOM_NOT_FINISHED', status: 409 },
  CANNOT_JOIN_OWN_ROOM: { code: 'CANNOT_JOIN_OWN_ROOM', status: 400 },
  FORBIDDEN: { code: 'FORBIDDEN', status: 403 },
};

function mapPgException(message: string): { code: string; status: number } | null {
  for (const key of Object.keys(PG_ERROR_MAP)) {
    if (message.includes(key)) {
      return PG_ERROR_MAP[key] ?? null;
    }
  }
  return null;
}

export async function parseRequestBody(req: Request): Promise<Record<string, unknown>> {
  try {
    const raw = await req.json();
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      return raw as Record<string, unknown>;
    }
    return {};
  } catch {
    throw new ArenaApiError('INVALID_JSON', 400);
  }
}
