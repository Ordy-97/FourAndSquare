import { describe, expect, it } from 'vitest';

interface LogicModule {
  readonly TRANSFER_MAX_CREATES_PER_HOUR: number;
  readonly TRANSFER_MAX_PAYLOAD_BYTES: number;
  readonly TRANSFER_TTL_HOURS: number;
  handleCreateTransfer(
    repo: unknown,
    body: Record<string, unknown>,
    deviceId: string,
    nowMs?: number,
  ): Promise<{ readonly code: string; readonly expiresAt: string }>;
  handleRedeemTransfer(
    repo: unknown,
    body: Record<string, unknown>,
    deviceId: string,
    nowMs?: number,
  ): Promise<{ readonly packet: Record<string, unknown> }>;
}

interface StoredRow {
  readonly codeHash: string;
  readonly payload: Record<string, unknown>;
  readonly expiresAtMs: number;
  consumed: boolean;
}

async function loadEdgeLogic(): Promise<LogicModule> {
  const mods = import.meta.glob('../../../../../../supabase/functions/save-transfer/logic.ts');
  const loader = Object.values(mods)[0];
  if (!loader) throw new Error('save-transfer logic.ts not found');
  return (await loader()) as LogicModule;
}

function createFakeRepo() {
  const rows = new Map<string, StoredRow>();
  const attempts: { deviceHash: string; action: string; nowIso: string }[] = [];
  return {
    async countRecentAttempts(deviceHash: string, action: string, sinceIso: string) {
      return attempts.filter(
        (a) => a.deviceHash === deviceHash && a.action === action && a.nowIso >= sinceIso,
      ).length;
    },
    async recordAttempt(deviceHash: string, action: string, nowIso: string) {
      attempts.push({ deviceHash, action, nowIso });
    },
    async insertTransfer(row: {
      codeHash: string;
      payload: Record<string, unknown>;
      expiresAt: string;
    }) {
      if (rows.has(row.codeHash)) return false;
      rows.set(row.codeHash, {
        codeHash: row.codeHash,
        payload: row.payload,
        expiresAtMs: Date.parse(row.expiresAt),
        consumed: false,
      });
      return true;
    },
    async redeemTransferByHash(codeHash: string, nowIso: string) {
      const found = rows.get(codeHash);
      if (!found || found.consumed || Date.parse(nowIso) >= found.expiresAtMs) return null;
      found.consumed = true;
      return { payload: found.payload };
    },
  };
}

const VALID_PACKET = {
  formatVersion: 1,
  createdAt: '2026-12-01T12:00:00.000Z',
  appVersion: '1.0.0',
  entries: { fourandsquare_economy_v1: { version: 2, data: { coins: 100 } } },
};

describe('save-transfer Edge Function logic', () => {
  it('creates a 6-char code, redeems once, and returns identical error on reuse/expiry/unknown', async () => {
    const logic = await loadEdgeLogic();
    const repo = createFakeRepo();
    const t0 = 1_800_000_000_000;

    const { code } = await logic.handleCreateTransfer(repo, { packet: VALID_PACKET }, 'dev-a', t0);
    expect(code).toHaveLength(6);

    const redeemed = await logic.handleRedeemTransfer(repo, { code }, 'dev-b', t0 + 1000);
    expect(redeemed.packet).toEqual(VALID_PACKET);

    await expect(
      logic.handleRedeemTransfer(repo, { code }, 'dev-b', t0 + 2000),
    ).rejects.toMatchObject({
      code: 'INVALID_OR_EXPIRED_CODE',
      status: 404,
    });
    await expect(
      logic.handleRedeemTransfer(repo, { code: 'ZZZZZZ' }, 'dev-b', t0 + 2000),
    ).rejects.toMatchObject({
      code: 'INVALID_OR_EXPIRED_CODE',
      status: 404,
    });

    const created2 = await logic.handleCreateTransfer(repo, { packet: VALID_PACKET }, 'dev-a', t0);
    const expiredMs = t0 + logic.TRANSFER_TTL_HOURS * 60 * 60 * 1000 + 1000;
    await expect(
      logic.handleRedeemTransfer(repo, { code: created2.code }, 'dev-b', expiredMs),
    ).rejects.toMatchObject({
      code: 'INVALID_OR_EXPIRED_CODE',
      status: 404,
    });
  });

  it('rejects oversized payloads (> 64KB) and enforces hourly rate limit per device', async () => {
    const logic = await loadEdgeLogic();
    const repo = createFakeRepo();
    const t0 = 1_800_000_000_000;

    const hugePacket = {
      ...VALID_PACKET,
      entries: { blob: { version: 1, data: 'x'.repeat(logic.TRANSFER_MAX_PAYLOAD_BYTES + 100) } },
    };
    await expect(
      logic.handleCreateTransfer(repo, { packet: hugePacket }, 'dev-huge', t0),
    ).rejects.toMatchObject({ code: 'PAYLOAD_TOO_LARGE', status: 413 });

    for (let i = 0; i < logic.TRANSFER_MAX_CREATES_PER_HOUR; i += 1) {
      await logic.handleCreateTransfer(repo, { packet: VALID_PACKET }, 'dev-spam', t0 + i);
    }
    await expect(
      logic.handleCreateTransfer(repo, { packet: VALID_PACKET }, 'dev-spam', t0 + 500),
    ).rejects.toMatchObject({ code: 'RATE_LIMITED', status: 429 });
  });
});
