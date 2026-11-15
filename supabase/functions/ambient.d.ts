// Type declarations for Deno npm: and jsr: specifiers in VS Code / TypeScript
declare module 'npm:web-push@3.6.7' {
  import * as webpush from 'web-push';
  export default webpush;
}

declare module 'jsr:@supabase/supabase-js@2' {
  export * from '@supabase/supabase-js';
}
