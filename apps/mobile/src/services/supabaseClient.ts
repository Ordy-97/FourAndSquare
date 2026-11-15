import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://qsponkntqcoiaofgupfo.supabase.co';
const SUPABASE_ANON_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFzcG9ua250cWNvaWFvZmd1cGZvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTQ2ODkxNTksImV4cCI6MjExMDI2NTE1OX0.7G5mSXd8oPE9xuIy3KOVAD8PXwdXtSh7BNA-XXrtLwI';

export const supabase: SupabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});
