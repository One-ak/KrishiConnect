"use client";

import { BarChart3, Droplets, MapPinned } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const colors = [
  "#227a52",
  "#2563eb",
  "#d97706",
  "#7c3aed",
  "#0f766e",
  "#db2777",
];

type ChartDatum = {
  name: string;
  value: number;
};

function EmptyChartState({ message }: { message: string }) {
  return (
    <div className="flex h-full min-h-40 items-center justify-center rounded-md border border-dashed bg-background/40 px-4 text-center text-sm text-muted-foreground">
      {message}
    </div>
  );
}

export function AnalyticsCharts({
  cropStats,
  stateStats,
  irrigationStats,
}: {
  cropStats: ChartDatum[];
  stateStats: ChartDatum[];
  irrigationStats: ChartDatum[];
}) {
  const irrigationTotal = irrigationStats.reduce(
    (sum, stat) => sum + stat.value,
    0,
  );

  return (
    <div className="grid min-w-0 gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
      <Card className="glass-panel overflow-hidden">
        <CardHeader className="flex-row items-center justify-between gap-3">
          <div className="min-w-0">
            <CardTitle>Crop Distribution</CardTitle>
            <CardDescription>
              Top crops across current farmer records
            </CardDescription>
          </div>
          <BarChart3 className="size-5 shrink-0 text-primary" />
        </CardHeader>
        <CardContent className="h-72 px-2 sm:h-80 sm:px-5">
          {cropStats.length ? (
            <ResponsiveContainer height="100%" width="100%">
              <BarChart
                data={cropStats}
                margin={{ bottom: 8, left: -18, right: 8, top: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="name"
                  fontSize={11}
                  interval={0}
                  minTickGap={4}
                  tickLine={false}
                  tickMargin={8}
                />
                <YAxis allowDecimals={false} fontSize={12} tickLine={false} />
                <Tooltip />
                <Bar dataKey="value" name="Farmers" radius={[6, 6, 0, 0]}>
                  {cropStats.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={colors[index % colors.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <EmptyChartState message="No crop data yet. Register a farmer to populate this chart." />
          )}
        </CardContent>
      </Card>

      <div className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-1">
        <Card className="glass-panel overflow-hidden">
          <CardHeader className="flex-row items-center justify-between gap-3 pb-2">
            <div className="min-w-0">
              <CardTitle>Farmers by State</CardTitle>
              <CardDescription>Regional spread</CardDescription>
            </div>
            <MapPinned className="size-5 shrink-0 text-primary" />
          </CardHeader>
          <CardContent className="h-56 px-2 sm:px-5">
            {stateStats.length ? (
              <ResponsiveContainer height="100%" width="100%">
                <PieChart>
                  <Pie
                    data={stateStats}
                    dataKey="value"
                    innerRadius={48}
                    nameKey="name"
                    outerRadius={78}
                  >
                    {stateStats.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={colors[index % colors.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend iconSize={8} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChartState message="No regional data yet." />
            )}
          </CardContent>
        </Card>

        <Card className="glass-panel overflow-hidden">
          <CardHeader className="flex-row items-center justify-between gap-3 pb-2">
            <div className="min-w-0">
              <CardTitle>Irrigation Type</CardTitle>
              <CardDescription>Water infrastructure</CardDescription>
            </div>
            <Droplets className="size-5 shrink-0 text-primary" />
          </CardHeader>
          <CardContent className="space-y-3">
            {irrigationStats.length ? (
              irrigationStats.map((item, index) => {
                const percent = irrigationTotal
                  ? (item.value / irrigationTotal) * 100
                  : 0;
                return (
                  <div key={item.name}>
                    <div className="mb-1 flex items-center justify-between text-sm">
                      <span>{item.name}</span>
                      <span className="text-muted-foreground">
                        {item.value}
                      </span>
                    </div>
                    <div className="h-2 rounded-md bg-muted">
                      <div
                        className="h-2 rounded-md"
                        style={{
                          width: `${percent}%`,
                          backgroundColor: colors[index % colors.length],
                        }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <EmptyChartState message="No irrigation data yet." />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default AnalyticsCharts;
