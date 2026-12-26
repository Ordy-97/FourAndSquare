export type OverlaySlotId =
  | 'adsConsent'
  | 'push'
  | 'pwaInstall'
  | 'shopTour'
  | 'saveTransfer'
  | 'discovery'
  | 'leagueResult'
  | 'levelModal';

type Release = () => void;
type Granted = (release: Release) => void;

interface Waiter {
  readonly id: OverlaySlotId;
  readonly onGranted: Granted;
}

const SIDE_ACTION_PRIORITY: readonly OverlaySlotId[] = [
  'adsConsent',
  'shopTour',
  'discovery',
  'leagueResult',
  'pwaInstall',
  'saveTransfer',
  'push',
];

let holder: OverlaySlotId | null = null;
let waiters: Waiter[] = [];
let mapAnimationActive = false;

function takeNextWaiter(): Waiter | undefined {
  for (const id of SIDE_ACTION_PRIORITY) {
    const idx = waiters.findIndex((w) => w.id === id);
    if (idx !== -1) return waiters.splice(idx, 1)[0];
  }
  return waiters.shift();
}

function grantNext(): void {
  if (holder !== null || mapAnimationActive) return;
  const next = takeNextWaiter();
  if (!next) return;
  holder = next.id;
  next.onGranted(() => releaseOverlaySlot(next.id));
}

export function setMapAnimationActive(active: boolean): void {
  if (mapAnimationActive === active) return;
  mapAnimationActive = active;
  if (!active) grantNext();
}

export function releaseOverlaySlot(id: OverlaySlotId): void {
  if (holder === id) {
    holder = null;
    grantNext();
    return;
  }
  waiters = waiters.filter((w) => w.id !== id);
}

/**
 * Only one blocking overlay (modal, tour, prompt) at a time. Side actions take priority
 * over levelModal, and map flight/pawn animations pause prompts until they settle.
 */
export function requestOverlaySlot(id: OverlaySlotId, onGranted: Granted): Release {
  if (holder === id) {
    onGranted(() => releaseOverlaySlot(id));
    return () => releaseOverlaySlot(id);
  }
  waiters = waiters.filter((w) => w.id !== id);
  waiters.push({ id, onGranted });
  grantNext();
  return () => releaseOverlaySlot(id);
}

export function holdOverlaySlotIfFree(id: OverlaySlotId): Release {
  if (holder === id) return () => releaseOverlaySlot(id);
  if (holder === null && !mapAnimationActive) {
    holder = id;
    return () => releaseOverlaySlot(id);
  }
  return requestOverlaySlot(id, () => undefined);
}

export function isOverlaySlotBusy(): boolean {
  return holder !== null;
}

export function hasPendingOverlaySlots(): boolean {
  return holder !== null || waiters.length > 0;
}

export function resetOverlaySlots(): void {
  holder = null;
  waiters = [];
  mapAnimationActive = false;
}
