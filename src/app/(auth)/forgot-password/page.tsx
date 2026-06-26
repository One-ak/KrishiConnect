import type { Metadata } from "next";

import { forgotPasswordAction } from "@/app/(auth)/actions";
import { AuthCard } from "@/components/auth/auth-card";

export const metadata: Metadata = {
  title: "Forgot Password",
};

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>;
}) {
  const params = await searchParams;
  return <AuthCard action={forgotPasswordAction} message={params.message} mode="forgot" />;
}
