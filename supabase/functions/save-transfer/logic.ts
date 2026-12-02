import { SaveTransferApiError } from './http.ts';

export const TRANSFER_CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const TRANSFER_CODE_LENGTH = 6;
export const TRANSFER_TTL_HOURS = 24;
export const TRANSFER_MAX_PAYLOAD_BYTES = 65536;
export const TRANSFER_MAX_CREATES_PER_HOUR = 10;
export const TRANSFER_MAX_REDEEMS_PER_HOUR = 20;

export type TransferAction = 'create' | 'redeem';

export interface SaveTransferRepo {
  countRecentAttempts(
    deviceHash: string,
    action: TransferAction,
    sinceIso: string,
  ): Promise<number>;
  recordAttempt(deviceHash: string, action: TransferAction, nowIso: string): Promise<void>;
  insertTransfer(row: {
    readonly codeHash: string;
    readonly deviceHash: string;
    readonly payload: Record<string, unknown>;
    readonly payloadSize: number;
    readonly expiresAt: string;
  }): Promise<boolean>;
  redeemTransferByHash(
    codeHash: string,
    nowIso: string,
  ): Promise<{ readonly payload: Record<string, unknown> } | null>;
}

export function normalizeCode(raw: string): string {
  return raw.replace(/[\s-]+/g, '').toUpperCase();
}

export function isValidCodeFormat(code: string): boolean {
  if (code.length !== TRANSFER_CODE_LENGTH) return false;
  for (let i = 0; i < code.length; i += 1) {
    if (!TRANSFER_CODE_ALPHABET.includes(code.charAt(i))) return false;
  }
  return true;
}

export function generateTransferCode(): string {
  const buf = new Uint32Array(TRANSFER_CODE_LENGTH);
  crypto.getRandomValues(buf);
  let code = '';
  for (let i = 0; i < TRANSFER_CODE_LENGTH; i += 1) {
    const idx = (buf[i] ?? 0) % TRANSFER_CODE_ALPHABET.length;
    code += TRANSFER_CODE_ALPHABET.charAt(idx);
  }
  return code;
}

export async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function isRecordObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function hasValidPacketShape(record: Record<string, unknown>): boolean {
  return (
    record.formatVersion === 1 &&
    typeof record.createdAt === 'string' &&
    typeof record.appVersion === 'string' &&
    isRecordObject(record.entries)
  );
}

export function validatePacketPayload(payload: unknown): {
  readonly packet: Record<string, unknown>;
  readonly byteSize: number;
} {
  if (!isRecordObject(payload) || !hasValidPacketShape(payload)) {
    throw new SaveTransferApiError('INVALID_PAYLOAD', 400);
  }
  const serialized = JSON.stringify(payload);
  const byteSize = new TextEncoder().encode(serialized).byteLength;
  if (byteSize === 0 || byteSize > TRANSFER_MAX_PAYLOAD_BYTES) {
    throw new SaveTransferApiError('PAYLOAD_TOO_LARGE', 413);
  }
  return { packet: payload, byteSize };
}

async function enforceRateLimit(
  repo: SaveTransferRepo,
  deviceHash: string,
  action: TransferAction,
  nowMs: number,
): Promise<void> {
  const sinceIso = new Date(nowMs - 60 * 60 * 1000).toISOString();
  const limit = action === 'create' ? TRANSFER_MAX_CREATES_PER_HOUR : TRANSFER_MAX_REDEEMS_PER_HOUR;
  const count = await repo.countRecentAttempts(deviceHash, action, sinceIso);
  if (count >= limit) {
    throw new SaveTransferApiError('RATE_LIMITED', 429);
  }
  await repo.recordAttempt(deviceHash, action, new Date(nowMs).toISOString());
}

export async function handleCreateTransfer(
  repo: SaveTransferRepo,
  body: Record<string, unknown>,
  deviceId: string,
  nowMs = Date.now(),
): Promise<{ readonly code: string; readonly expiresAt: string }> {
  const deviceHash = await sha256Hex(deviceId || 'anonymous');
  await enforceRateLimit(repo, deviceHash, 'create', nowMs);
  const { packet, byteSize } = validatePacketPayload(body.packet);
  const expiresAt = new Date(nowMs + TRANSFER_TTL_HOURS * 60 * 60 * 1000).toISOString();

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = generateTransferCode();
    const codeHash = await sha256Hex(code);
    const inserted = await repo.insertTransfer({
      codeHash,
      deviceHash,
      payload: packet,
      payloadSize: byteSize,
      expiresAt,
    });
    if (inserted) return { code, expiresAt };
  }
  throw new SaveTransferApiError('CODE_GENERATION_FAILED', 500);
}

export async function handleRedeemTransfer(
  repo: SaveTransferRepo,
  body: Record<string, unknown>,
  deviceId: string,
  nowMs = Date.now(),
): Promise<{ readonly packet: Record<string, unknown> }> {
  const deviceHash = await sha256Hex(deviceId || 'anonymous');
  await enforceRateLimit(repo, deviceHash, 'redeem', nowMs);
  const rawCode = typeof body.code === 'string' ? body.code : '';
  const code = normalizeCode(rawCode);
  if (!isValidCodeFormat(code)) {
    throw new SaveTransferApiError('INVALID_OR_EXPIRED_CODE', 404);
  }
  const codeHash = await sha256Hex(code);
  const row = await repo.redeemTransferByHash(codeHash, new Date(nowMs).toISOString());
  if (!row) {
    throw new SaveTransferApiError('INVALID_OR_EXPIRED_CODE', 404);
  }
  return { packet: row.payload };
}
