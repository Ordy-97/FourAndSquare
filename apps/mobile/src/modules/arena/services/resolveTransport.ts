import type { ArenaTransportPort } from './arenaTransportPort.js';
import { getArenaTransportPort, setArenaTransportPort } from './arenaTransportPort.js';
import { createInMemoryArenaTransport } from './inMemoryArenaAdapter.js';
import { supabaseArenaAdapter } from './supabaseArenaAdapter.js';

let initialized = false;
let e2eTransport: ArenaTransportPort | null = null;

export function resolveArenaTransport(): ArenaTransportPort {
  const g = globalThis as {
    readonly __FAS_ARENA_TEST_TRANSPORT__?: ArenaTransportPort;
    readonly __FAS_ARENA_E2E_CHANNEL__?: string;
  };
  if (g.__FAS_ARENA_TEST_TRANSPORT__) return g.__FAS_ARENA_TEST_TRANSPORT__;
  if (import.meta.env.DEV && g.__FAS_ARENA_E2E_CHANNEL__) {
    if (!e2eTransport) {
      e2eTransport = createInMemoryArenaTransport({ syncChannelName: g.__FAS_ARENA_E2E_CHANNEL__ });
    }
    return e2eTransport;
  }

  if (!initialized) {
    try {
      return getArenaTransportPort();
    } catch {
      setArenaTransportPort(supabaseArenaAdapter);
      initialized = true;
    }
  }
  return getArenaTransportPort();
}
