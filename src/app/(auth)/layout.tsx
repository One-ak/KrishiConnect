import { Leaf } from "lucide-react";
import Link from "next/link";

import { LanguageToggle } from "@/components/providers/language-toggle";
import { ThemeToggle } from "@/components/providers/theme-toggle";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-screen bg-background">
      <div className="rural-grid min-h-screen">
        <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-6">
          <header className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <span className="flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Leaf className="size-5" />
              </span>
              <span>KrishiConnect</span>
            </Link>
            <div className="flex items-center gap-2">
              <LanguageToggle />
              <ThemeToggle />
            </div>
          </header>
          <div className="grid flex-1 items-center gap-8 py-10 lg:grid-cols-[1fr_440px]">
            <section className="hidden max-w-2xl animate-fade-up lg:block">
              <p className="mb-4 text-sm font-medium uppercase text-primary">
                Farmer operations platform
              </p>
              <h1 className="text-5xl font-semibold tracking-normal text-foreground">
                Field data that stays usable, even when the network does not.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-muted-foreground">
                Capture farmer identity, land, crops, problems, photos, and GPS data
                with role-based Supabase security and offline-first workflows.
              </p>
            </section>
            {children}
          </div>
        </div>
      </div>
    </main>
  );
}
