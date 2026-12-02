export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-device-id',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

export class SaveTransferApiError extends Error {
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
  if (err instanceof SaveTransferApiError) {
    return jsonResponse({ error: err.code, message: err.message }, err.status);
  }
  const msg = err instanceof Error ? err.message : String(err);
  return jsonResponse({ error: 'INTERNAL_ERROR', message: msg }, 500);
}

export async function parseRequestBody(req: Request): Promise<Record<string, unknown>> {
  try {
    const raw = await req.json();
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      return raw as Record<string, unknown>;
    }
    return {};
  } catch {
    throw new SaveTransferApiError('INVALID_JSON', 400);
  }
}
