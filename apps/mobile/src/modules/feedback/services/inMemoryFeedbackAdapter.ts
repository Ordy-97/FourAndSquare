import type { FeedbackEntry } from '../model/index.js';
import type { FeedbackSendResult, FeedbackTransportPort } from './feedbackTransportPort.js';

export interface InMemoryFeedbackTransport extends FeedbackTransportPort {
  getEntries(): readonly FeedbackEntry[];
  clear(): void;
  setFailureMode(fail: boolean): void;
}

export function createInMemoryFeedbackTransport(): InMemoryFeedbackTransport {
  let entries: FeedbackEntry[] = [];
  const seenClientIds = new Set<string>();
  let shouldFail = false;

  return {
    async send(entry: FeedbackEntry): Promise<FeedbackSendResult> {
      if (shouldFail) {
        return { ok: false, retryable: true, error: 'InMemory transport failure mode' };
      }
      if (seenClientIds.has(entry.clientId)) {
        return { ok: true, duplicate: true };
      }
      seenClientIds.add(entry.clientId);
      entries = [...entries, entry];
      return { ok: true, duplicate: false };
    },
    getEntries(): readonly FeedbackEntry[] {
      return entries;
    },
    clear(): void {
      entries = [];
      seenClientIds.clear();
    },
    setFailureMode(fail: boolean): void {
      shouldFail = fail;
    },
  };
}
