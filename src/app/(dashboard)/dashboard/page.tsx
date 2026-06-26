import type { Metadata } from "next";
import dynamic from "next/dynamic";
import {
  CloudUpload,
  Map,
  Sprout,
  Users,
  Warehouse,
  WifiOff,
} from "lucide-react";

import { MetricCard } from "@/components/dashboard/metric-card";
import { RecentFarmers } from "@/components/dashboard/recent-farmers";
import { LocalizedText } from "@/components/layout/localized-text";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getCurrentUserProfile } from "@/lib/auth";
import { getDashboardSummary } from "@/lib/farmers";

const AnalyticsCharts = dynamic(
  () => import("@/components/dashboard/analytics-charts"),
  {
    loading: () => (
      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
        <Card className="glass-panel h-80 animate-pulse" />
        <div className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-1">
          <Card className="glass-panel h-56 animate-pulse" />
          <Card className="glass-panel h-56 animate-pulse" />
        </div>
      </div>
    ),
  },
);

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  const [summary, user] = await Promise.all([
    getDashboardSummary(),
    getCurrentUserProfile(),
  ]);
  const isAdmin = user.role === "admin";

  return (
    <div className="min-w-0 space-y-6">
      <section className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <div className="mb-3 flex flex-wrap gap-2">
            <Badge variant="secondary">
              <LocalizedText
                id={isAdmin ? "adminOverview" : "fieldAgentView"}
              />
            </Badge>
            <Badge variant="info">
              <LocalizedText id="indiaOperations" />
            </Badge>
          </div>
          <h1 className="text-3xl font-semibold tracking-normal md:text-4xl">
            <LocalizedText id={isAdmin ? "commandCenter" : "todayField"} />
          </h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            <LocalizedText id="dashboardIntro" />
          </p>
        </div>
      </section>

      <section className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {isAdmin ? (
          <>
            <MetricCard
              helper={<LocalizedText id="totalFarmersHelp" />}
              icon={Users}
              label={<LocalizedText id="totalFarmers" />}
              value={summary.totalFarmers}
            />
            <MetricCard
              helper={<LocalizedText id="villagesHelp" />}
              icon={Map}
              label={<LocalizedText id="villages" />}
              tone="blue"
              value={summary.totalVillages}
            />
            <MetricCard
              helper={<LocalizedText id="districtsHelp" />}
              icon={Warehouse}
              label={<LocalizedText id="districts" />}
              tone="amber"
              value={summary.totalDistricts}
            />
            <MetricCard
              helper={<LocalizedText id="fieldAgentsHelp" />}
              icon={Sprout}
              label={<LocalizedText id="fieldAgents" />}
              tone="slate"
              value={summary.totalFieldAgents}
            />
          </>
        ) : (
          <>
            <MetricCard
              helper={<LocalizedText id="farmersTodayHelp" />}
              icon={Users}
              label={<LocalizedText id="farmersToday" />}
              value={summary.farmersAddedToday}
            />
            <MetricCard
              helper={<LocalizedText id="totalVisitsHelp" />}
              icon={Map}
              label={<LocalizedText id="totalVisits" />}
              tone="blue"
              value={summary.totalVisits}
            />
            <MetricCard
              helper={<LocalizedText id="pendingUploadsHelp" />}
              icon={WifiOff}
              label={<LocalizedText id="pendingUploads" />}
              tone="amber"
              value={summary.pendingUploads}
            />
            <MetricCard
              helper={<LocalizedText id="offlineSyncedHelp" />}
              icon={CloudUpload}
              label={<LocalizedText id="offlineSynced" />}
              tone="slate"
              value={summary.syncedOffline}
            />
          </>
        )}
      </section>

      <AnalyticsCharts
        cropStats={summary.cropStats}
        irrigationStats={summary.irrigationStats}
        stateStats={summary.stateStats}
      />

      <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <RecentFarmers farmers={summary.recentFarmers} />
        <Card className="glass-panel">
          <CardHeader>
            <CardTitle>
              <LocalizedText id="networkReadiness" />
            </CardTitle>
            <CardDescription>
              <LocalizedText id="lowBandwidth" />
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <div className="rounded-md border bg-background/70 p-3">
              <LocalizedText id="offlineForms" />
            </div>
            <div className="rounded-md border bg-background/70 p-3">
              <LocalizedText id="compressedPhotos" />
            </div>
            <div className="rounded-md border bg-background/70 p-3">
              <LocalizedText id="duplicateChecks" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
