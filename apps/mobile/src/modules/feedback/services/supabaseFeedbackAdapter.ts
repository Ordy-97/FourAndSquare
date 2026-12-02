import { supabase } from '../../../services/supabaseClient.js';
import type { FeedbackEntry } from '../model/index.js';
import type { FeedbackSendResult, FeedbackTransportPort } from './feedbackTransportPort.js';

const PG_UNIQUE_VIOLATION_CODE = '23505';

export const supabaseFeedbackAdapter: FeedbackTransportPort = {
  async send(entry: FeedbackEntry): Promise<FeedbackSendResult> {
    try {
      const { error } = await supabase.from('feedback_entries').insert({
        client_id: entry.clientId,
        device_id: entry.deviceId,
        kind: entry.kind,
        sentiment: entry.sentiment,
        categories: [...entry.categories],
        message: entry.message,
        context: entry.context,
        app_version: entry.appVersion,
        created_at: entry.createdAt,
      });

      if (error) {
        if (error.code === PG_UNIQUE_VIOLATION_CODE) {
          return { ok: true, duplicate: true };
        }
        return { ok: false, retryable: true, error: error.message };
      }

      return { ok: true, duplicate: false };
    } catch (err: unknown) {
      return {
        ok: false,
        retryable: true,
        error: err instanceof Error ? err.message : 'Unknown feedback send error',
      };
    }
  },
};
