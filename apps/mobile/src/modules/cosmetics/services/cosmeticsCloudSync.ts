import { supabase } from '../../../services/supabaseClient.js';
import type { EquippedCosmetics } from '../model/schema.js';

export async function syncEquippedCosmeticsToCloud(
  userId: string | null | undefined,
  equipped: EquippedCosmetics,
): Promise<void> {
  if (!userId || (typeof navigator !== 'undefined' && navigator.onLine === false)) return;
  try {
    await supabase.from('players').update({ equipped_cosmetics: equipped }).eq('id', userId);
  } catch {
    // Offline-safe: ignore cloud sync failure
  }
}
