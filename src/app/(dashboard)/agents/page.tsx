import type { Metadata } from "next";
import { Activity, MapPinned, Smartphone, UserCheck } from "lucide-react";
import { redirect } from "next/navigation";

import { MetricCard } from "@/components/dashboard/metric-card";
import { LocalizedText } from "@/components/layout/localized-text";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getCurrentUserProfile } from "@/lib/auth";
import { getWorkspaceUsers } from "@/lib/users";

export const metadata: Metadata = {
  title: "Field Agents",
};

const agentRows = [
  {
    name: "Meera Patil",
    region: "Maharashtra / Pune",
    farmers: 286,
    visits: 42,
    sync: "Healthy",
  },
  {
    name: "Rahul Verma",
    region: "Punjab / Ludhiana",
    farmers: 198,
    visits: 31,
    sync: "2 pending",
  },
  {
    name: "Kavya Gowda",
    region: "Karnataka / Mandya",
    farmers: 241,
    visits: 36,
    sync: "Healthy",
  },
];

export default async function AgentsPage({
  searchParams,
}: {
  searchParams: Promise<{ message?: string }>;
}) {
  const params = await searchParams;
  const [profile, workspaceUsers] = await Promise.all([
    getCurrentUserProfile(),
    getWorkspaceUsers(),
  ]);

  if (profile.role !== "admin") {
    redirect("/dashboard");
  }

  const fieldAgentCount = workspaceUsers.filter(
    (user) => user.role === "field_agent",
  ).length;

  return (
    <div className="min-w-0 space-y-6">
      <section>
        <Badge variant="secondary">
          <LocalizedText id="adminWorkspace" />
        </Badge>
        <h1 className="mt-3 text-3xl font-semibold tracking-normal md:text-4xl">
          <LocalizedText id="agentActivity" />
        </h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          <LocalizedText id="agentActivityIntro" />
        </p>
      </section>

      {params.message ? (
        <div className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-100">
          {params.message}
        </div>
      ) : null}

      <section className="grid min-w-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          helper={<LocalizedText id="activeAgentsHelp" />}
          icon={UserCheck}
          label={<LocalizedText id="activeAgents" />}
          value={fieldAgentCount}
        />
        <MetricCard
          helper={<LocalizedText id="assignedVillagesHelp" />}
          icon={MapPinned}
          label={<LocalizedText id="assignedVillages" />}
          tone="blue"
          value={58}
        />
        <MetricCard
          helper={<LocalizedText id="weeklyVisitsHelp" />}
          icon={Activity}
          label={<LocalizedText id="weeklyVisits" />}
          tone="amber"
          value={213}
        />
        <MetricCard
          helper={<LocalizedText id="fieldDevicesHelp" />}
          icon={Smartphone}
          label={<LocalizedText id="fieldDevices" />}
          tone="slate"
          value={17}
        />
      </section>

      {profile.role === "admin" ? (
        <Card className="glass-panel">
          <CardHeader>
            <CardTitle>Workspace accounts</CardTitle>
            <CardDescription>
              New users can sign in after confirming their email. Use this list
              to track roles and assigned regions.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Region</TableHead>
                    <TableHead>Created</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {workspaceUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">
                        {user.full_name}
                      </TableCell>
                      <TableCell className="capitalize">
                        {user.role.replace("_", " ")}
                      </TableCell>
                      <TableCell>
                        {user.assigned_region || "Unassigned"}
                      </TableCell>
                      <TableCell>{user.created_at.slice(0, 10)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ) : null}

      <Card className="glass-panel">
        <CardHeader>
          <CardTitle>
            <LocalizedText id="agentPerformance" />
          </CardTitle>
          <CardDescription>
            <LocalizedText id="operationalSnapshot" />
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <LocalizedText id="agent" />
                  </TableHead>
                  <TableHead>
                    <LocalizedText id="region" />
                  </TableHead>
                  <TableHead>
                    <LocalizedText id="farmers" />
                  </TableHead>
                  <TableHead>
                    <LocalizedText id="visits" />
                  </TableHead>
                  <TableHead>
                    <LocalizedText id="syncState" />
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {agentRows.map((agent) => (
                  <TableRow key={agent.name}>
                    <TableCell className="font-medium">{agent.name}</TableCell>
                    <TableCell>{agent.region}</TableCell>
                    <TableCell>{agent.farmers}</TableCell>
                    <TableCell>{agent.visits}</TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          agent.sync === "Healthy" ? "secondary" : "warning"
                        }
                      >
                        {agent.sync}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
