import { redirect } from "next/navigation";

import { demoUsers } from "@/lib/data/mock";
import {
  getSupabaseSetupMessage,
  isDemoModeEnabled,
  isSupabaseConfigured,
} from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import type { AppUser } from "@/lib/types";

export async function getCurrentUserProfile(): Promise<AppUser> {
  if (!isSupabaseConfigured()) {
    if (isDemoModeEnabled()) {
      return demoUsers[0];
    }

    redirect(`/login?message=${encodeURIComponent(getSupabaseSetupMessage())}`);
  }

  const supabase = await createClient();
  const { data: claimsData, error: claimsError } =
    await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;

  if (claimsError || !userId) {
    redirect("/login?message=Please sign in to access KrishiConnect.");
  }

  const { data } = await supabase
    .from("users")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (data) {
    return data;
  }

  await supabase.auth.signOut();
  redirect(
    `/login?message=${encodeURIComponent("Your account profile is still being created. Please try again in a moment.")}`,
  );
}
