import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  TrendingUp,
  TrendingDown,
  Users,
  Activity,
  HardDrive,
  Download,
  Upload,
  Calendar,
  BarChart3,
  PieChart,
  LineChart,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart as RechartsPie,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import type { TrafficData, UserStats, ProxyUser } from "@shared/schema";

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
];

function MetricCard({
  title,
  value,
  change,
  changeType,
  icon: Icon,
  loading,
}: {
  title: string;
  value: string;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon: React.ElementType;
  loading?: boolean;
}) {
  if (loading) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-8 rounded-md" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-8 w-20 mb-1" />
          <Skeleton className="h-3 w-16" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover-elevate transition-all">
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10">
          <Icon className="h-4 w-4 text-primary" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold tracking-tight">{value}</div>
        {change && (
          <div className="flex items-center gap-1 mt-1">
            {changeType === "positive" && (
              <TrendingUp className="h-3 w-3 text-status-online" />
            )}
            {changeType === "negative" && (
              <TrendingDown className="h-3 w-3 text-destructive" />
            )}
            <span
              className={`text-xs font-medium ${
                changeType === "positive"
                  ? "text-status-online"
                  : changeType === "negative"
                  ? "text-destructive"
                  : "text-muted-foreground"
              }`}
            >
              {change}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function TrafficOverviewChart({
  data,
  loading,
}: {
  data?: TrafficData[];
  loading?: boolean;
}) {
  if (loading) {
    return (
      <div className="h-[350px] flex items-center justify-center">
        <div className="text-center">
          <LineChart className="h-8 w-8 text-muted-foreground animate-pulse mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">Loading chart data...</p>
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="h-[350px] flex items-center justify-center">
        <div className="text-center">
          <BarChart3 className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No data available</p>
        </div>
      </div>
    );
  }

  const chartData = data.map((d) => ({
    ...d,
    time: new Date(d.timestamp).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    inGB: d.bytesIn / (1024 * 1024 * 1024),
    outGB: d.bytesOut / (1024 * 1024 * 1024),
  }));

  return (
    <ResponsiveContainer width="100%" height={350}>
      <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="colorIn" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
            <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="colorOut" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3} />
            <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
        <XAxis
          dataKey="time"
          axisLine={false}
          tickLine={false}
          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
          tickFormatter={(value) => `${value.toFixed(1)} GB`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
          }}
          formatter={(value: number) => [`${value.toFixed(2)} GB`, ""]}
        />
        <Legend />
        <Area
          type="monotone"
          dataKey="inGB"
          name="Download"
          stroke="hsl(var(--chart-1))"
          fillOpacity={1}
          fill="url(#colorIn)"
          strokeWidth={2}
        />
        <Area
          type="monotone"
          dataKey="outGB"
          name="Upload"
          stroke="hsl(var(--chart-2))"
          fillOpacity={1}
          fill="url(#colorOut)"
          strokeWidth={2}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function UserDistributionChart({
  data,
  loading,
}: {
  data?: UserStats;
  loading?: boolean;
}) {
  if (loading) {
    return (
      <div className="h-[250px] flex items-center justify-center">
        <Skeleton className="h-40 w-40 rounded-full" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="h-[250px] flex items-center justify-center">
        <div className="text-center">
          <PieChart className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No data available</p>
        </div>
      </div>
    );
  }

  const chartData = [
    { name: "Active", value: data.active, color: "hsl(var(--chart-2))" },
    { name: "Expired", value: data.expired, color: "hsl(var(--chart-5))" },
    { name: "Suspended", value: data.suspended, color: "hsl(var(--chart-4))" },
  ].filter((item) => item.value > 0);

  if (chartData.length === 0) {
    chartData.push({ name: "No Users", value: 1, color: "hsl(var(--muted))" });
  }

  return (
    <div className="h-[250px]">
      <ResponsiveContainer width="100%" height="100%">
        <RechartsPie>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: "hsl(var(--card))",
              border: "1px solid hsl(var(--border))",
              borderRadius: "8px",
            }}
          />
          <Legend />
        </RechartsPie>
      </ResponsiveContainer>
    </div>
  );
}

function TopUsersChart({
  users,
  loading,
}: {
  users?: ProxyUser[];
  loading?: boolean;
}) {
  if (loading) {
    return (
      <div className="h-[250px] flex items-center justify-center">
        <div className="w-full space-y-4 px-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </div>
      </div>
    );
  }

  if (!users || users.length === 0) {
    return (
      <div className="h-[250px] flex items-center justify-center">
        <div className="text-center">
          <Users className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No users yet</p>
        </div>
      </div>
    );
  }

  const chartData = users.slice(0, 5).map((user) => ({
    name: user.name.length > 15 ? user.name.substring(0, 15) + "..." : user.name,
    traffic: user.trafficUsed / (1024 * 1024 * 1024),
  }));

  return (
    <ResponsiveContainer width="100%" height={250}>
      <BarChart data={chartData} layout="vertical" margin={{ left: 20 }}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-border/50" />
        <XAxis
          type="number"
          axisLine={false}
          tickLine={false}
          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
          tickFormatter={(value) => `${value.toFixed(1)} GB`}
        />
        <YAxis
          type="category"
          dataKey="name"
          axisLine={false}
          tickLine={false}
          tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
          width={100}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
          }}
          formatter={(value: number) => [`${value.toFixed(2)} GB`, "Traffic"]}
        />
        <Bar dataKey="traffic" fill="hsl(var(--chart-1))" radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState("24h");

  const { data: trafficData, isLoading: trafficLoading } = useQuery<TrafficData[]>({
    queryKey: ["/api/analytics/traffic", timeRange],
  });

  const { data: userStats, isLoading: userStatsLoading } = useQuery<UserStats>({
    queryKey: ["/api/analytics/users"],
  });

  const { data: topUsers, isLoading: topUsersLoading } = useQuery<ProxyUser[]>({
    queryKey: ["/api/users/top"],
  });

  const totalDownload = trafficData?.reduce((sum, d) => sum + d.bytesIn, 0) ?? 0;
  const totalUpload = trafficData?.reduce((sum, d) => sum + d.bytesOut, 0) ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight">Analytics</h1>
          <p className="text-muted-foreground">
            Traffic statistics and usage patterns
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[140px]" data-testid="select-time-range">
              <Calendar className="mr-2 h-4 w-4" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="1h">Last Hour</SelectItem>
              <SelectItem value="24h">Last 24 Hours</SelectItem>
              <SelectItem value="7d">Last 7 Days</SelectItem>
              <SelectItem value="30d">Last 30 Days</SelectItem>
              <SelectItem value="90d">Last 90 Days</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" data-testid="button-export-analytics">
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Download"
          value={formatBytes(totalDownload)}
          change="+12.5%"
          changeType="positive"
          icon={Download}
          loading={trafficLoading}
        />
        <MetricCard
          title="Total Upload"
          value={formatBytes(totalUpload)}
          change="+8.2%"
          changeType="positive"
          icon={Upload}
          loading={trafficLoading}
        />
        <MetricCard
          title="Active Users"
          value={String(userStats?.active ?? 0)}
          change={`of ${userStats?.total ?? 0} total`}
          changeType="neutral"
          icon={Users}
          loading={userStatsLoading}
        />
        <MetricCard
          title="Avg. Session"
          value="4.2h"
          change="+15min"
          changeType="positive"
          icon={Activity}
          loading={false}
        />
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList>
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="traffic" data-testid="tab-traffic">Traffic</TabsTrigger>
          <TabsTrigger value="users" data-testid="tab-users">Users</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Traffic Overview</CardTitle>
              <CardDescription>
                Bandwidth usage over the selected time period
              </CardDescription>
            </CardHeader>
            <CardContent>
              <TrafficOverviewChart data={trafficData} loading={trafficLoading} />
            </CardContent>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>User Distribution</CardTitle>
                <CardDescription>Status breakdown of all users</CardDescription>
              </CardHeader>
              <CardContent>
                <UserDistributionChart data={userStats} loading={userStatsLoading} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Users</CardTitle>
                <CardDescription>By traffic consumption</CardDescription>
              </CardHeader>
              <CardContent>
                <TopUsersChart users={topUsers} loading={topUsersLoading} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="traffic" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Bandwidth Analysis</CardTitle>
              <CardDescription>
                Detailed traffic breakdown over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <TrafficOverviewChart data={trafficData} loading={trafficLoading} />
            </CardContent>
          </Card>

          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Peak Hours</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">18:00 - 22:00</div>
                <p className="text-sm text-muted-foreground">Highest traffic period</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Avg. Bandwidth</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">24.5 MB/s</div>
                <p className="text-sm text-muted-foreground">Average transfer rate</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Peak Bandwidth</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">156 MB/s</div>
                <p className="text-sm text-muted-foreground">Maximum recorded</p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="users" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>User Status Distribution</CardTitle>
                <CardDescription>Breakdown by account status</CardDescription>
              </CardHeader>
              <CardContent>
                <UserDistributionChart data={userStats} loading={userStatsLoading} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Top Consumers</CardTitle>
                <CardDescription>Users with highest traffic usage</CardDescription>
              </CardHeader>
              <CardContent>
                <TopUsersChart users={topUsers} loading={topUsersLoading} />
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>User Statistics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-4">
                <div className="text-center p-4 rounded-lg bg-muted/30">
                  <div className="text-3xl font-bold text-status-online">
                    {userStats?.active ?? 0}
                  </div>
                  <p className="text-sm text-muted-foreground">Active</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-muted/30">
                  <div className="text-3xl font-bold text-destructive">
                    {userStats?.expired ?? 0}
                  </div>
                  <p className="text-sm text-muted-foreground">Expired</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-muted/30">
                  <div className="text-3xl font-bold text-status-away">
                    {userStats?.suspended ?? 0}
                  </div>
                  <p className="text-sm text-muted-foreground">Suspended</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-muted/30">
                  <div className="text-3xl font-bold">
                    {userStats?.total ?? 0}
                  </div>
                  <p className="text-sm text-muted-foreground">Total</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
