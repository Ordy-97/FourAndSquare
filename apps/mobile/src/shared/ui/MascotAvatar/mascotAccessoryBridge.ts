import { useSyncExternalStore } from 'react';

export interface ActiveMascotAccessory {
  readonly id: string;
  readonly assetUrl: string;
}

let currentAccessory: ActiveMascotAccessory | null = null;
const listeners = new Set<() => void>();

export function setActiveMascotAccessory(next: ActiveMascotAccessory | null): void {
  if (currentAccessory?.id === next?.id && currentAccessory?.assetUrl === next?.assetUrl) return;
  currentAccessory = next;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useActiveMascotAccessory(): ActiveMascotAccessory | null {
  return useSyncExternalStore(
    subscribe,
    () => currentAccessory,
    () => null,
  );
}
