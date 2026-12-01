import type { FeedbackEntry } from '../model/index.js';
import {
  createInMemoryFeedbackTransport,
  type InMemoryFeedbackTransport,
} from './inMemoryFeedbackAdapter.js';
import { supabaseFeedbackAdapter } from './supabaseFeedbackAdapter.js';

export type FeedbackSendResult =
  | { readonly ok: true; readonly duplicate?: boolean }
  | { readonly ok: false; readonly retryable: boolean; readonly error?: string };

export interface FeedbackTransportPort {
  send(entry: FeedbackEntry): Promise<FeedbackSendResult>;
}

interface FeedbackE2eGlobals {
  __FAS_FEEDBACK_TEST_TRANSPORT__?: FeedbackTransportPort;
  __FAS_FEEDBACK_E2E_MODE__?: boolean;
  __FAS_FEEDBACK_E2E__?: {
    getEntries: () => readonly FeedbackEntry[];
    clear: () => void;
    setFailureMode: (fail: boolean) => void;
  };
}

let activeTransport: FeedbackTransportPort | null = null;
let e2eTransport: InMemoryFeedbackTransport | null = null;

function resolveE2eTransport(g: FeedbackE2eGlobals): FeedbackTransportPort {
  if (!e2eTransport) {
    e2eTransport = createInMemoryFeedbackTransport();
  }
  const instance = e2eTransport;
  g.__FAS_FEEDBACK_E2E__ = {
    getEntries: () => instance.getEntries(),
    clear: () => instance.clear(),
    setFailureMode: (fail: boolean) => instance.setFailureMode(fail),
  };
  return instance;
}

export function resolveFeedbackTransport(): FeedbackTransportPort {
  const g = globalThis as FeedbackE2eGlobals;
  if (g.__FAS_FEEDBACK_TEST_TRANSPORT__) return g.__FAS_FEEDBACK_TEST_TRANSPORT__;
  if (import.meta.env.DEV && g.__FAS_FEEDBACK_E2E_MODE__) {
    return resolveE2eTransport(g);
  }
  return activeTransport ?? supabaseFeedbackAdapter;
}

export function setFeedbackTransportPort(port: FeedbackTransportPort): void {
  activeTransport = port;
}

export function resetFeedbackTransportPort(): void {
  activeTransport = null;
  e2eTransport = null;
}
