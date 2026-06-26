import type { Metadata } from "next";
import Link from "next/link";

import { updatePasswordAction } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/button";
import { normalizeAuthMessage } from "@/lib/auth-error-message";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const metadata: Metadata = {
  title: "Set New Password",
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>;
}) {
  const params = await searchParams;
  const message = normalizeAuthMessage(params.message);

  return (
    <Card className="glass-panel w-full animate-fade-up">
      <CardHeader>
        <CardTitle className="text-2xl">Set new password</CardTitle>
        <CardDescription>
          Choose a new password for your KrishiConnect account.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {message ? (
          <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-100">
            {message}
          </div>
        ) : null}
        <form action={updatePasswordAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="password">New password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm_password">Confirm password</Label>
            <Input
              id="confirm_password"
              name="confirm_password"
              type="password"
              required
              minLength={8}
            />
          </div>
          <Button className="w-full" type="submit">
            Update password
          </Button>
        </form>
        <div className="mt-5 text-sm text-muted-foreground">
          <Link
            className="font-medium text-primary hover:underline"
            href="/login"
          >
            Back to sign in
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
