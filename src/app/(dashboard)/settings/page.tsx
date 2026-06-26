import type { Metadata } from "next";
import { KeyRound, Lock, Server, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getCurrentUserProfile } from "@/lib/auth";
import { getSupabaseConfigStatus } from "@/lib/env";

export const metadata: Metadata = {
  title: "Settings",
};

export default async function SettingsPage() {
  const user = await getCurrentUserProfile();
  const supabaseConfig = getSupabaseConfigStatus();
  const configured = supabaseConfig.configured;

  return (
    <div className="min-w-0 space-y-6">
      <section>
        <Badge variant="secondary">Workspace settings</Badge>
        <h1 className="mt-3 text-3xl font-semibold tracking-normal md:text-4xl">
          Security and Deployment
        </h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Confirm Supabase connectivity, role claims, and production safety
          controls before rollout.
        </p>
      </section>

      <div className="grid min-w-0 gap-4 lg:grid-cols-2">
        <Card className="glass-panel">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="size-5 text-primary" />
              Current User
            </CardTitle>
            <CardDescription>
              Role and assigned operating region
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-md border bg-background/70 p-3">
              <p className="text-xs uppercase text-muted-foreground">Name</p>
              <p className="mt-1 text-sm font-medium">{user.full_name}</p>
            </div>
            <div className="rounded-md border bg-background/70 p-3">
              <p className="text-xs uppercase text-muted-foreground">Role</p>
              <p className="mt-1 text-sm font-medium">{user.role}</p>
            </div>
            <div className="rounded-md border bg-background/70 p-3 sm:col-span-2">
              <p className="text-xs uppercase text-muted-foreground">
                Assigned region
              </p>
              <p className="mt-1 text-sm font-medium">
                {user.assigned_region ?? "Not assigned"}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="glass-panel">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="size-5 text-primary" />
              Supabase Connection
            </CardTitle>
            <CardDescription>
              Environment variables used by the frontend
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between rounded-md border bg-background/70 p-3">
              <span className="flex items-center gap-2 text-sm">
                <KeyRound className="size-4 text-primary" />
                Supabase key
              </span>
              <Badge variant={configured ? "secondary" : "warning"}>
                {configured
                  ? supabaseConfig.keyName?.replace("NEXT_PUBLIC_SUPABASE_", "")
                  : "Missing"}
              </Badge>
            </div>
            <div className="flex items-center justify-between rounded-md border bg-background/70 p-3">
              <span className="flex items-center gap-2 text-sm">
                <Lock className="size-4 text-primary" />
                Service role exposure
              </span>
              <Badge variant="secondary">Not exposed</Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
