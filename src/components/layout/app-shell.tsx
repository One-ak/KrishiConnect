import {
  Home,
  Leaf,
  LogOut,
  MapPin,
  Plus,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import Link from "next/link";

import { signOutAction } from "@/app/(auth)/actions";
import { LocalizedText, type LocalizedLabelId } from "@/components/layout/localized-text";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { LanguageToggle } from "@/components/providers/language-toggle";
import { OfflineSyncStatus } from "@/components/providers/offline-sync-status";
import { ThemeToggle } from "@/components/providers/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { AppUser } from "@/lib/types";

const navItems: Array<{
  href: string;
  label: LocalizedLabelId;
  icon: typeof Home;
  adminOnly?: boolean;
}> = [
  { href: "/dashboard", label: "dashboard", icon: Home },
  { href: "/farmers", label: "farmers", icon: Users },
  { href: "/farmers/new", label: "register", icon: Plus },
  { href: "/agents", label: "agents", icon: MapPin, adminOnly: true },
  { href: "/settings", label: "settings", icon: Settings },
];

export function AppShell({ children, user }: { children: React.ReactNode; user: AppUser }) {
  const visibleItems = navItems.filter((item) => !item.adminOnly || user.role === "admin");

  return (
    <div className="min-h-screen overflow-x-hidden bg-background">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 border-r bg-card/85 backdrop-blur-xl lg:block">
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center gap-3 border-b px-5">
            <span className="flex size-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Leaf className="size-5" />
            </span>
            <div>
              <p className="font-semibold leading-none">KrishiConnect</p>
              <p className="mt-1 text-xs text-muted-foreground">
                <LocalizedText id="operations" />
              </p>
            </div>
          </div>
          <nav className="flex-1 space-y-1 px-3 py-4">
            {visibleItems.map((item) => (
              <Link
                key={item.href}
                className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                href={item.href}
              >
                <item.icon className="size-4" />
                <LocalizedText id={item.label} />
              </Link>
            ))}
          </nav>
          <div className="border-t p-4">
            <div className="rounded-md border bg-background/70 p-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-medium">{user.full_name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {user.assigned_region ?? "Region pending"}
                  </p>
                </div>
                <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                  {user.role === "admin" ? "Admin" : "Agent"}
                </Badge>
              </div>
              <form action={signOutAction} className="mt-3">
                <Button className="w-full justify-start" size="sm" type="submit" variant="outline">
                  <LogOut className="size-4" />
                  <LocalizedText id="signOut" />
                </Button>
              </form>
            </div>
          </div>
        </div>
      </aside>

      <div className="min-w-0 lg:pl-72">
        <header className="sticky top-0 z-30 border-b bg-background/86 backdrop-blur-xl">
          <div className="mx-auto flex h-16 w-full max-w-screen-2xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6">
            <Link className="flex min-w-0 items-center gap-2 font-semibold lg:hidden" href="/dashboard">
              <span className="flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Leaf className="size-5" />
              </span>
              <span className="max-w-[34vw] truncate min-[430px]:max-w-none">KrishiConnect</span>
            </Link>
            <div className="hidden items-center gap-2 text-sm text-muted-foreground lg:flex">
              <ShieldCheck className="size-4 text-primary" />
              <LocalizedText id="rlsSecured" />
            </div>
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <div className="hidden sm:block">
                <OfflineSyncStatus />
              </div>
              <Button asChild size="sm" variant="accent">
                <Link href="/farmers/new">
                  <Plus className="size-4" />
                  <span className="hidden sm:inline">
                    <LocalizedText id="newFarmer" />
                  </span>
                </Link>
              </Button>
              <LanguageToggle />
              <ThemeToggle />
            </div>
          </div>
        </header>
        <main className="mx-auto w-full max-w-screen-2xl overflow-x-hidden px-3 py-5 pb-24 sm:px-6 sm:py-6 lg:pb-6">
          {children}
        </main>
        <MobileBottomNav role={user.role} />
      </div>
    </div>
  );
}
