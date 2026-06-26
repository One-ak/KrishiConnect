type SupabaseConfigStatus = {
  configured: boolean;
  key?: string;
  keyName?:
    | "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"
    | "NEXT_PUBLIC_SUPABASE_ANON_KEY";
  missing: string[];
  url?: string;
};

const publishablePlaceholder = "sb_publishable_your_key";
const anonPlaceholder = "your-anon-key";

function clean(value: string | undefined) {
  return value?.trim();
}

function isValidSupabaseKey(key: string | undefined) {
  return Boolean(
    key &&
    key !== publishablePlaceholder &&
    key !== anonPlaceholder &&
    !key.includes("your_key"),
  );
}

export function getSupabaseConfigStatus(): SupabaseConfigStatus {
  const url = clean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const publishableKey = clean(
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
  const anonKey = clean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const hasValidPublishableKey = isValidSupabaseKey(publishableKey);
  const hasValidAnonKey = isValidSupabaseKey(anonKey);
  const key = hasValidPublishableKey
    ? publishableKey
    : hasValidAnonKey
      ? anonKey
      : publishableKey || anonKey;
  const keyName = hasValidPublishableKey
    ? "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"
    : hasValidAnonKey
      ? "NEXT_PUBLIC_SUPABASE_ANON_KEY"
      : publishableKey
        ? "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"
        : anonKey
          ? "NEXT_PUBLIC_SUPABASE_ANON_KEY"
          : undefined;

  const hasValidUrl = Boolean(url && !url.includes("your-project-ref"));
  const hasValidKey = hasValidPublishableKey || hasValidAnonKey;

  return {
    configured: hasValidUrl && hasValidKey,
    key,
    keyName,
    missing: [
      ...(hasValidUrl ? [] : ["NEXT_PUBLIC_SUPABASE_URL"]),
      ...(hasValidKey ? [] : ["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]),
    ],
    url,
  };
}

export function isSupabaseConfigured() {
  return getSupabaseConfigStatus().configured;
}

export function isDemoModeEnabled() {
  return (
    !isSupabaseConfigured() &&
    process.env.NODE_ENV !== "production" &&
    process.env.NEXT_PUBLIC_ENABLE_DEMO_MODE !== "false"
  );
}

export function getSupabaseSetupMessage() {
  const { missing } = getSupabaseConfigStatus();
  const variables = missing.join(" and ");

  if (process.env.NODE_ENV === "production") {
    return `Supabase is not configured on this deployment. Add ${variables} in Netlify environment variables, then redeploy.`;
  }

  return `Supabase is not configured. Add ${variables} to .env.local.`;
}

export function getSiteUrl() {
  const explicitUrl = clean(process.env.NEXT_PUBLIC_SITE_URL);
  const netlifyUrl =
    clean(process.env.URL) || clean(process.env.DEPLOY_PRIME_URL);
  const vercelUrl = clean(process.env.VERCEL_URL);
  const url =
    explicitUrl ||
    netlifyUrl ||
    (vercelUrl ? `https://${vercelUrl}` : undefined);

  return (url ?? "http://localhost:3000").replace(/\/$/, "");
}

export function getSupabaseEnv() {
  const status = getSupabaseConfigStatus();

  if (!status.configured || !status.url || !status.key) {
    throw new Error(getSupabaseSetupMessage());
  }

  return {
    key: status.key,
    keyName: status.keyName,
    url: status.url,
  };
}
