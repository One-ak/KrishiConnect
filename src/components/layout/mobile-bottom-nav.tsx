"use client";

import { Home, MapPin, Plus, Settings, Users, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { LocalizedText, type LocalizedLabelId } from "@/components/layout/localized-text";
import type { UserRole } from "@/lib/types";
import { cn } from "@/lib/utils";

const navItems: Array<{
  href: string;
  label: LocalizedLabelId;
  icon: LucideIcon;
  adminOnly?: boolean;
}> = [
  { href: "/dashboard", label: "dashboard", icon: Home },
  { href: "/farmers", label: "farmers", icon: Users },
  { href: "/farmers/new", label: "register", icon: Plus },
  { href: "/agents", label: "agents", icon: MapPin, adminOnly: true },
  { href: "/settings", label: "settings", icon: Settings },
];

function isActivePath(pathname: string, href: string) {
  if (href === "/farmers/new") {
    return pathname.startsWith("/farmers/new");
  }

  if (href === "/farmers") {
    return pathname === "/farmers" || (pathname.startsWith("/farmers/") && !pathname.startsWith("/farmers/new"));
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function MobileBottomNav({ role }: { role: UserRole }) {
  const pathname = usePathname();
  const visibleItems = navItems.filter((item) => !item.adminOnly || role === "admin");

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 grid border-t bg-card/95 px-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl lg:hidden"
      style={{ gridTemplateColumns: `repeat(${visibleItems.slice(0, 5).length}, minmax(0, 1fr))` }}
    >
      {visibleItems.slice(0, 5).map((item) => {
        const active = isActivePath(pathname, item.href);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group relative mx-auto flex min-h-12 w-full min-w-0 max-w-20 flex-col items-center justify-center gap-1 overflow-hidden rounded-md px-1.5 py-1.5 text-[11px] font-medium transition-all duration-200 active:scale-95",
              "after:absolute after:inset-0 after:scale-0 after:rounded-md after:bg-primary/12 after:opacity-0 after:transition-all after:duration-300 active:after:scale-100 active:after:opacity-100",
              active
                ? "bg-primary/12 text-primary shadow-sm"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
            href={item.href}
          >
            <Icon
              className={cn(
                "relative z-10 size-4 shrink-0 transition-transform duration-200 group-active:scale-110",
                active && "scale-110",
              )}
            />
            <span className="relative z-10 max-w-full truncate leading-tight">
              <LocalizedText id={item.label} />
            </span>
            {active ? (
              <span className="absolute top-1 h-1 w-5 rounded-md bg-primary transition-all duration-200" />
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
