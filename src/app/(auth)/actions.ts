"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import {
  getSupabaseSetupMessage,
  isDemoModeEnabled,
  isSupabaseConfigured,
} from "@/lib/env";
import { EMPTY_AUTH_ERROR_MESSAGE } from "@/lib/auth-error-message";
import { getRequestSiteUrl } from "@/lib/request-url";
import { safeRedirectPath } from "@/lib/safe-redirect";
import { createClient } from "@/lib/supabase/server";

function encodedRedirect(path: string, message: string) {
  redirect(`${path}?message=${encodeURIComponent(message)}`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getStringValue(source: Record<string, unknown> | undefined, key: string) {
  const value = source?.[key];

  return typeof value === "string" ? value : undefined;
}

function getAuthErrorMessage(error: unknown) {
  const errorRecord = isRecord(error) ? error : undefined;
  const rawMessage =
    typeof error === "string" ? error : getStringValue(errorRecord, "message");
  let parsedMessage: Record<string, unknown> | undefined;

  if (rawMessage?.trim().startsWith("{")) {
    try {
      const parsed = JSON.parse(rawMessage);
      parsedMessage = isRecord(parsed) ? parsed : undefined;
    } catch {
      parsedMessage = undefined;
    }
  }

  const message =
    getStringValue(parsedMessage, "msg") ??
    getStringValue(parsedMessage, "message") ??
    getStringValue(parsedMessage, "error_description") ??
    rawMessage;
  const code =
    getStringValue(errorRecord, "code") ??
    getStringValue(parsedMessage, "error_code") ??
    getStringValue(parsedMessage, "code");

  if (code === "invalid_credentials") {
    return "Invalid login credentials.";
  }

  if (message?.toLowerCase() === "fetch failed") {
    return "Cannot reach the configured Supabase project. Check NEXT_PUBLIC_SUPABASE_URL in .env.local, then restart the dev server.";
  }

  if (!message || message === "{}") {
    return EMPTY_AUTH_ERROR_MESSAGE;
  }

  return message;
}

export async function loginAction(formData: FormData) {
  if (!isSupabaseConfigured()) {
    encodedRedirect("/login", getSupabaseSetupMessage());
  }

  const supabase = await createClient();
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/dashboard");

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    encodedRedirect("/login", getAuthErrorMessage(error));
  }

  revalidatePath("/", "layout");
  redirect(safeRedirectPath(next));
}

export async function signupAction(formData: FormData) {
  if (!isSupabaseConfigured()) {
    encodedRedirect("/signup", getSupabaseSetupMessage());
  }

  const supabase = await createClient();
  const siteUrl = await getRequestSiteUrl();

  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const fullName = String(formData.get("full_name") ?? "");
  const phone = String(formData.get("phone") ?? "");

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${siteUrl}/auth/callback?next=/login`,
      data: {
        full_name: fullName,
        phone,
      },
    },
  });

  if (error) {
    encodedRedirect("/signup", getAuthErrorMessage(error));
  }

  encodedRedirect("/login", "Account created. Confirm your email to sign in.");
}

export async function forgotPasswordAction(formData: FormData) {
  if (!isSupabaseConfigured()) {
    encodedRedirect("/forgot-password", getSupabaseSetupMessage());
  }

  const supabase = await createClient();
  const siteUrl = await getRequestSiteUrl();
  const email = String(formData.get("email") ?? "");

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl}/auth/callback?next=/reset-password`,
  });

  if (error) {
    encodedRedirect("/forgot-password", getAuthErrorMessage(error));
  }

  encodedRedirect(
    "/login",
    "Password reset email sent. Open the link to set a new password.",
  );
}

export async function updatePasswordAction(formData: FormData) {
  if (!isSupabaseConfigured()) {
    encodedRedirect("/reset-password", getSupabaseSetupMessage());
  }

  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirm_password") ?? "");

  if (password.length < 8) {
    encodedRedirect(
      "/reset-password",
      "Password must be at least 8 characters.",
    );
  }

  if (password !== confirmPassword) {
    encodedRedirect("/reset-password", "Passwords do not match.");
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    encodedRedirect("/reset-password", getAuthErrorMessage(error));
  }

  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  encodedRedirect(
    "/login",
    "Password updated. Sign in with your new password.",
  );
}

export async function signOutAction() {
  if (!isSupabaseConfigured()) {
    if (isDemoModeEnabled()) {
      redirect("/login");
    }

    encodedRedirect("/login", getSupabaseSetupMessage());
  }

  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
