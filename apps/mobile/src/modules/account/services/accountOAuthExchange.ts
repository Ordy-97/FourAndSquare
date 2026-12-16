import { supabase } from '../../../services/supabaseClient.js';

export async function exchangeOAuthCode(code: string): Promise<boolean> {
  if (!code) return false;
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  return !error;
}
