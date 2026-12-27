import type { ChestItem, ChestsState } from '../model/index.js';
import { advanceChestQueue, getRemainingMs, isChestReady } from './chestTimer.js';

export function getReadyChests(chests: ChestsState, nowMs: number): readonly ChestItem[] {
  const advanced = advanceChestQueue(chests, nowMs);
  return advanced.slots.filter((chest) => isChestReady(chest, nowMs));
}

export function getOpeningChest(
  chests: ChestsState,
  nowMs: number,
): { readonly chest: ChestItem; readonly remainingMs: number } | null {
  const advanced = advanceChestQueue(chests, nowMs);
  const opening = advanced.slots.find((chest) => !isChestReady(chest, nowMs));
  if (!opening) return null;
  return { chest: opening, remainingMs: getRemainingMs(opening, nowMs) };
}

export function getNextReadyAt(chests: ChestsState, nowMs: number): number | null {
  const opening = getOpeningChest(chests, nowMs);
  if (!opening) return null;
  return nowMs + opening.remainingMs;
}

export function getUnannouncedReadyChest(chests: ChestsState, nowMs: number): ChestItem | null {
  const ready = getReadyChests(chests, nowMs);
  return ready.find((chest) => !chests.announcedReadyChestIds.includes(chest.id)) ?? null;
}

export function getNextPendingAfter(
  chests: ChestsState,
  excludeChestId: string,
  nowMs: number,
): { readonly chest: ChestItem; readonly remainingMs: number } | null {
  const advanced = advanceChestQueue(chests, nowMs);
  const next = advanced.slots.find(
    (chest) => chest.id !== excludeChestId && !isChestReady(chest, nowMs),
  );
  if (!next) return null;
  return { chest: next, remainingMs: getRemainingMs(next, nowMs) };
}

export function hasFreeChestSlot(chests: ChestsState): boolean {
  return chests.slots.length < 3 || chests.reserve === null;
}
