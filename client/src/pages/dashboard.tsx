import { useQuery } from "@tanstack/react-query";
import {
  Users,
  Activity,
  Server,
  Shield,
  TrendingUp,
  TrendingDown,
  Wifi,
  HardDrive,
  AlertTriangle,
  CheckCircle,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import type { DashboardStats, TrafficData, ProxyUser, ConnectionLog, ProxyEndpoint } from "@shared/schema";

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

function formatTimeAgo(dateString: string | null): string {
  if (!dateString) return "Never";
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

function MetricCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  trendValue,
  loading,
}: {
  title: string;
  value: string | number;
  description?: string;
  icon: React.ElementType;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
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
          <Skeleton className="h-3 w-32" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover-elevate transition-all duration-200">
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
        {(description || trendValue) && (
          <div className="flex items-center gap-1 mt-1">
            {trend && trendValue && (
              <>
                {trend === "up" && (
                  <ArrowUpRight className="h-3 w-3 text-status-online" />
                )}
                {trend === "down" && (
                  <ArrowDownRight className="h-3 w-3 text-destructive" />
                )}
                <span
                  className={`text-xs font-medium ${
                    trend === "up"
                      ? "text-status-online"
                      : trend === "down"
                      ? "text-destructive"
                      : "text-muted-foreground"
                  }`}
                >
                  {trendValue}
                </span>
              </>
            )}
            {description && (
              <span className="text-xs text-muted-foreground">{description}</span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ProxyHealthCard({ endpoint, loading }: { endpoint?: ProxyEndpoint; loading?: boolean }) {
  if (loading || !endpoint) {
    return (
      <div className="flex items-center justify-between p-3 rounded-md bg-muted/30">
        <div className="flex items-center gap-3">
          <Skeleton className="h-3 w-3 rounded-full" />
          <div>
            <Skeleton className="h-4 w-32 mb-1" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
        <Skeleton className="h-5 w-16" />
      </div>
    );
  }

  const uptime = endpoint.totalChecks > 0
    ? Math.round((endpoint.successfulChecks / endpoint.totalChecks) * 100)
    : 100;

  return (
    <div className="flex items-center justify-between p-3 rounded-md bg-muted/30 hover-elevate transition-all">
      <div className="flex items-center gap-3">
        <div
          className={`h-3 w-3 rounded-full ${
            endpoint.isHealthy ? "bg-status-online animate-pulse" : "bg-destructive"
          }`}
        />
        <div>
          <p className="text-sm font-medium">{endpoint.name}</p>
          <p className="text-xs text-muted-foreground font-mono">{endpoint.address}</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Latency</p>
          <p className="text-sm font-medium">{endpoint.latencyMs ?? "--"}ms</p>
        </div>
        <Badge
          variant={endpoint.isHealthy ? "default" : "destructive"}
          className="text-xs"
        >
          {uptime}%
        </Badge>
      </div>
    </div>
  );
}

function RecentActivityItem({ log }: { log: ConnectionLog }) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-border/50 last:border-0">
      <div
        className={`mt-0.5 h-2 w-2 rounded-full ${
          log.status === "connected"
            ? "bg-status-online"
            : log.status === "error"
            ? "bg-destructive"
            : "bg-muted-foreground"
        }`}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium truncate">{log.clientIp}</p>
          <Badge variant="outline" className="text-xs shrink-0">
            {log.status}
          </Badge>
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">
          {log.targetHost ? `→ ${log.targetHost}` : "Connected"}
        </p>
      </div>
      <div className="text-right shrink-0">
        <p className="text-xs text-muted-foreground">{formatTimeAgo(log.connectedAt)}</p>
        {log.bytesIn > 0 && (
          <p className="text-xs font-mono text-muted-foreground">
            {formatBytes(log.bytesIn + log.bytesOut)}
          </p>
        )}
      </div>
    </div>
  );
}

function TrafficChart({ data, loading }: { data?: TrafficData[]; loading?: boolean }) {
  if (loading) {
    return (
      <div className="h-[300px] flex items-center justify-center">
        <div className="text-center">
          <Activity className="h-8 w-8 text-muted-foreground animate-pulse mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">Loading traffic data...</p>
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="h-[300px] flex items-center justify-center">
        <div className="text-center">
          <Activity className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
          <p className="text-sm text-muted-foreground">No traffic data available</p>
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
    inMB: d.bytesIn / (1024 * 1024),
    outMB: d.bytesOut / (1024 * 1024),
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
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
          tickFormatter={(value) => `${value.toFixed(1)} MB`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
          }}
          formatter={(value: number) => [`${value.toFixed(2)} MB`, ""]}
        />
        <Area
          type="monotone"
          dataKey="inMB"
          name="Download"
          stroke="hsl(var(--chart-1))"
          fillOpacity={1}
          fill="url(#colorIn)"
          strokeWidth={2}
        />
        <Area
          type="monotone"
          dataKey="outMB"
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

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const { data: trafficData, isLoading: trafficLoading } = useQuery<TrafficData[]>({
    queryKey: ["/api/dashboard/traffic"],
  });

  const { data: recentLogs, isLoading: logsLoading } = useQuery<ConnectionLog[]>({
    queryKey: ["/api/connections/recent"],
  });

  const { data: proxies, isLoading: proxiesLoading } = useQuery<ProxyEndpoint[]>({
    queryKey: ["/api/proxies"],
  });

  const { data: topUsers, isLoading: usersLoading } = useQuery<ProxyUser[]>({
    queryKey: ["/api/users/top"],
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Real-time overview of your VLESS proxy infrastructure
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="Total Users"
          value={stats?.totalUsers ?? 0}
          description={`${stats?.activeUsers ?? 0} active`}
          icon={Users}
          trend="up"
          trendValue="+12%"
          loading={statsLoading}
        />
        <MetricCard
          title="Active Connections"
          value={stats?.activeConnections ?? 0}
          description="Current sessions"
          icon={Wifi}
          loading={statsLoading}
        />
        <MetricCard
          title="Total Traffic"
          value={formatBytes(stats?.totalTraffic ?? 0)}
          description="This month"
          icon={HardDrive}
          trend="up"
          trendValue="+24%"
          loading={statsLoading}
        />
        <MetricCard
          title="Security Score"
          value={`${stats?.securityScore ?? 100}%`}
          description={`${stats?.recentEvents ?? 0} events`}
          icon={Shield}
          trend={stats?.securityScore && stats.securityScore < 80 ? "down" : "up"}
          trendValue={stats?.securityScore && stats.securityScore >= 80 ? "Good" : "Review"}
          loading={statsLoading}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle className="text-lg font-semibold">Traffic Overview</CardTitle>
              <CardDescription>Bandwidth usage over the last 24 hours</CardDescription>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-chart-1" />
                <span className="text-muted-foreground">Download</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-chart-2" />
                <span className="text-muted-foreground">Upload</span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <TrafficChart data={trafficData} loading={trafficLoading} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Proxy Health</CardTitle>
            <CardDescription>Status of all proxy endpoints</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {proxiesLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <ProxyHealthCard key={i} loading />
              ))
            ) : proxies && proxies.length > 0 ? (
              proxies.slice(0, 5).map((proxy) => (
                <ProxyHealthCard key={proxy.id} endpoint={proxy} />
              ))
            ) : (
              <div className="text-center py-8">
                <Server className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">No proxies configured</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Recent Activity</CardTitle>
            <CardDescription>Latest connection events</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px] pr-4">
              {logsLoading ? (
                <div className="space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex gap-3 py-3">
                      <Skeleton className="h-2 w-2 rounded-full mt-2" />
                      <div className="flex-1">
                        <Skeleton className="h-4 w-32 mb-1" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                      <Skeleton className="h-4 w-12" />
                    </div>
                  ))}
                </div>
              ) : recentLogs && recentLogs.length > 0 ? (
                recentLogs.map((log) => (
                  <RecentActivityItem key={log.id} log={log} />
                ))
              ) : (
                <div className="text-center py-12">
                  <Activity className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No recent activity</p>
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Top Users</CardTitle>
            <CardDescription>By traffic consumption</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px] pr-4">
              {usersLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                      <div className="flex justify-between">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-4 w-16" />
                      </div>
                      <Skeleton className="h-2 w-full" />
                    </div>
                  ))}
                </div>
              ) : topUsers && topUsers.length > 0 ? (
                <div className="space-y-4">
                  {topUsers.map((user) => {
                    const usagePercent = user.trafficLimit > 0
                      ? Math.min(100, (user.trafficUsed / user.trafficLimit) * 100)
                      : 0;
                    return (
                      <div key={user.id} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium truncate max-w-[150px]">
                              {user.name}
                            </span>
                            <Badge
                              variant={user.status === "active" ? "default" : "secondary"}
                              className="text-xs"
                            >
                              {user.status}
                            </Badge>
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {formatBytes(user.trafficUsed)}
                          </span>
                        </div>
                        {user.trafficLimit > 0 && (
                          <div className="flex items-center gap-2">
                            <Progress value={usagePercent} className="h-1.5 flex-1" />
                            <span className="text-xs text-muted-foreground w-10 text-right">
                              {usagePercent.toFixed(0)}%
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Users className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No users yet</p>
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
