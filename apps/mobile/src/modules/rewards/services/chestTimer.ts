import { MINUTE_MS } from '../config/index.js';
import type { ChestItem, ChestsState } from '../model/index.js';

export function getRemainingMs(chest: ChestItem, nowMs: number): number {
  if (chest.readyAt !== null) return 0;
  if (chest.startedAt === null || nowMs < chest.startedAt) return chest.durationMs;
  return Math.max(0, chest.durationMs - (nowMs - chest.startedAt));
}

export function isChestReady(chest: ChestItem, nowMs: number): boolean {
  if (chest.readyAt !== null) return true;
  if (chest.startedAt === null || nowMs < chest.startedAt) return false;
  return getRemainingMs(chest, nowMs) === 0;
}

export function computeSpeedUpCost(remainingMs: number): number {
  if (remainingMs <= 0) return 0;
  return Math.ceil(remainingMs / MINUTE_MS);
}

function advanceStartedChest(
  chest: ChestItem,
  nowMs: number,
): { readonly chest: ChestItem; readonly isReady: boolean; readonly readyAt: number } {
  const startedAt = chest.startedAt ?? nowMs;
  const readyAt = startedAt + chest.durationMs;
  if (nowMs >= startedAt && nowMs >= readyAt) {
    return { chest: { ...chest, readyAt }, isReady: true, readyAt };
  }
  return { chest, isReady: false, readyAt };
}

function stepQueueSlot(
  chest: ChestItem,
  cursor: { hasOpening: boolean; nextStartAt: number | null; changed: boolean },
  nowMs: number,
): ChestItem {
  if (chest.readyAt !== null) return chest;
  if (chest.startedAt !== null) {
    const res = advanceStartedChest(chest, nowMs);
    if (res.chest !== chest) cursor.changed = true;
    if (res.isReady) cursor.nextStartAt = res.readyAt;
    else cursor.hasOpening = true;
    return res.chest;
  }
  if (cursor.hasOpening) return chest;
  const startAt =
    cursor.nextStartAt !== null && cursor.nextStartAt <= nowMs ? cursor.nextStartAt : nowMs;
  const readyAt = startAt + chest.durationMs;
  const started: ChestItem =
    nowMs >= readyAt
      ? { ...chest, startedAt: startAt, readyAt }
      : { ...chest, startedAt: startAt, readyAt: null };
  cursor.changed = true;
  if (started.readyAt !== null) cursor.nextStartAt = started.readyAt;
  else cursor.hasOpening = true;
  return started;
}

export function advanceChestQueue(chests: ChestsState, nowMs: number): ChestsState {
  if (chests.slots.length === 0) return chests;
  const cursor = { hasOpening: false, nextStartAt: null as number | null, changed: false };
  const nextSlots = chests.slots.map((chest) => stepQueueSlot(chest, cursor, nowMs));
  return cursor.changed ? { ...chests, slots: nextSlots } : chests;
}

export function markChestReadyNow(chest: ChestItem, nowMs: number): ChestItem {
  return { ...chest, startedAt: chest.startedAt ?? nowMs, readyAt: nowMs };
}

export function reduceChestRemainingTime(
  chest: ChestItem,
  reduceMs: number,
  nowMs: number,
): { readonly chest: ChestItem; readonly msSaved: number } {
  if (reduceMs <= 0 || isChestReady(chest, nowMs)) return { chest, msSaved: 0 };
  const remaining = getRemainingMs(chest, nowMs);
  const actualSaved = Math.min(remaining, Math.floor(reduceMs));
  const nextRemaining = remaining - actualSaved;
  if (nextRemaining <= 0) {
    return { chest: markChestReadyNow(chest, nowMs), msSaved: actualSaved };
  }
  const nextStartedAt = chest.startedAt === null ? null : Math.min(chest.startedAt, nowMs);
  const nextDurationMs =
    nextStartedAt === null ? nextRemaining : Math.max(1, nowMs - nextStartedAt + nextRemaining);
  return {
    chest: { ...chest, startedAt: nextStartedAt, durationMs: nextDurationMs, readyAt: null },
    msSaved: actualSaved,
  };
}
