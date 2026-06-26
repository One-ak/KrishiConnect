import Link from "next/link";

import { normalizeAuthMessage } from "@/lib/auth-error-message";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type AuthCardProps = {
  mode: "login" | "signup" | "forgot";
  action: (formData: FormData) => Promise<void>;
  message?: string;
  next?: string;
};

export function AuthCard({ mode, action, message, next }: AuthCardProps) {
  const displayMessage = normalizeAuthMessage(message);
  const isLogin = mode === "login";
  const isSignup = mode === "signup";
  const title = isLogin
    ? "Welcome back"
    : isSignup
      ? "Create workspace account"
      : "Reset password";
  const description = isLogin
    ? "Sign in to continue collecting and managing farmer data."
    : isSignup
      ? "Create a field agent account. After email confirmation, you can sign in."
      : "Enter your email and we will send a secure reset link.";

  return (
    <Card className="glass-panel w-full animate-fade-up">
      <CardHeader>
        <CardTitle className="text-2xl">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        {displayMessage ? (
          <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-100">
            {displayMessage}
          </div>
        ) : null}
        <form action={action} className="space-y-4">
          {next ? <input name="next" type="hidden" value={next} /> : null}
          {isSignup ? (
            <>
              <div className="space-y-2">
                <Label htmlFor="full_name">Full name</Label>
                <Input
                  id="full_name"
                  name="full_name"
                  required
                  placeholder="Meera Patil"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  name="phone"
                  required
                  placeholder="+91 98765 43210"
                />
              </div>
            </>
          ) : null}
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              placeholder="you@krishi.co"
            />
          </div>
          {mode !== "forgot" ? (
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                minLength={8}
              />
            </div>
          ) : null}
          <Button className="w-full" type="submit">
            {isLogin
              ? "Sign in"
              : isSignup
                ? "Create account"
                : "Send reset link"}
          </Button>
        </form>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
          {isLogin ? (
            <>
              <Link className="hover:text-foreground" href="/forgot-password">
                Forgot password?
              </Link>
              <Link
                className="font-medium text-primary hover:underline"
                href="/signup"
              >
                Create account
              </Link>
            </>
          ) : (
            <Link
              className="font-medium text-primary hover:underline"
              href="/login"
            >
              Back to sign in
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
