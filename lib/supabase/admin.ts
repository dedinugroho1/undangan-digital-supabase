import "server-only";
import { createClient } from "@supabase/supabase-js";

// Client service role: melewati RLS. Hanya dipakai di server setelah pemeriksaan hak akses di kode.
export function buatClientAdmin() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
