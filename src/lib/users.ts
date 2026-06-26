import { demoUsers } from "@/lib/data/mock";
import { isDemoModeEnabled, isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import type { AppUser } from "@/lib/types";

export async function getWorkspaceUsers(): Promise<AppUser[]> {
  if (!isSupabaseConfigured()) {
    return isDemoModeEnabled() ? [...demoUsers] : [];
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100);

  if (error || !data) {
    return [];
  }

  return data;
}
