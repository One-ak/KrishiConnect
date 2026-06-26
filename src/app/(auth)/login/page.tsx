import type { Metadata } from "next";

import { AuthCard } from "@/components/auth/auth-card";
import { loginAction } from "@/app/(auth)/actions";

export const metadata: Metadata = {
  title: "Login",
};

const removedApprovalMessages = new Set([
  "Admin account limit reached. Only five admin accounts can be active.",
  "Your account is waiting for admin approval.",
  "Your account profile is waiting for admin setup.",
]);

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string; next?: string }>;
}) {
  const params = await searchParams;
  const message =
    params.message && !removedApprovalMessages.has(params.message)
      ? params.message
      : undefined;

  return <AuthCard action={loginAction} message={message} mode="login" next={params.next} />;
}
