import { createBrowserClient } from "@supabase/ssr";

import { getSupabaseEnv } from "@/lib/env";

export function createClient() {
  const { key, url } = getSupabaseEnv();

  return createBrowserClient(url, key);
}
