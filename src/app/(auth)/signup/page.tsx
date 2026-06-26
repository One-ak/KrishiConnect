import type { Metadata } from "next";

import { signupAction } from "@/app/(auth)/actions";
import { AuthCard } from "@/components/auth/auth-card";

export const metadata: Metadata = {
  title: "Signup",
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>;
}) {
  const params = await searchParams;
  return <AuthCard action={signupAction} message={params.message} mode="signup" />;
}
