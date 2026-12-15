import { createClient } from 'npm:@supabase/supabase-js@2';

// Service-role client: bypasses RLS. This code only ever runs server-side.
export const db = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  { auth: { persistSession: false } },
);