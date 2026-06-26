import type { LucideIcon } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { cn, formatNumber } from "@/lib/utils";

type MetricCardProps = {
  label: React.ReactNode;
  value: number;
  helper: React.ReactNode;
  icon: LucideIcon;
  tone?: "green" | "blue" | "amber" | "slate";
};

const tones = {
  green: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  blue: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  amber: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  slate: "bg-slate-500/10 text-slate-700 dark:text-slate-300",
};

export function MetricCard({ label, value, helper, icon: Icon, tone = "green" }: MetricCardProps) {
  return (
    <Card className="glass-panel transition-transform duration-200 hover:-translate-y-0.5">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="mt-2 text-3xl font-semibold tracking-normal">{formatNumber(value)}</p>
          </div>
          <span className={cn("flex size-10 items-center justify-center rounded-md", tones[tone])}>
            <Icon className="size-5" />
          </span>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">{helper}</p>
      </CardContent>
    </Card>
  );
}
