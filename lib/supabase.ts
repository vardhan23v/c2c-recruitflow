import { createClient } from "@supabase/supabase-js";

// Server-only Supabase client (service role bypasses RLS; never expose to browser).
// Used by /api/health to prove the deployed backend/database wiring.
export function supabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}
