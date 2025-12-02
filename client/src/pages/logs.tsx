import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  Search,
  Filter,
  Download,
  RefreshCw,
  Clock,
  User,
  Server,
  ArrowUpRight,
  ArrowDownRight,
  Wifi,
  WifiOff,
  AlertCircle,
  ChevronRight,
  ChevronDown,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import type { ConnectionLog } from "@shared/schema";

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

function formatDuration(seconds: number | null): string {
  if (!seconds) return "--";
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ${seconds % 60}s`;
  return `${Math.floor(seconds / 3600)}h ${Math.floor((seconds % 3600) / 60)}m`;
}

function formatTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function getStatusIcon(status: string) {
  switch (status) {
    case "connected":
      return <Wifi className="h-4 w-4 text-status-online" />;
    case "disconnected":
      return <WifiOff className="h-4 w-4 text-muted-foreground" />;
    case "error":
      return <AlertCircle className="h-4 w-4 text-destructive" />;
    default:
      return <Activity className="h-4 w-4 text-muted-foreground" />;
  }
}

function getStatusColor(status: string): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "connected":
      return "default";
    case "error":
      return "destructive";
    default:
      return "secondary";
  }
}

function ConnectionLogRow({ log }: { log: ConnectionLog }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <TableRow className="group" data-testid={`row-log-${log.id}`}>
        <TableCell>
          <CollapsibleTrigger asChild>
            <Button variant="ghost" size="icon" className="h-6 w-6">
              {isOpen ? (
                <ChevronDown className="h-4 w-4" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </Button>
          </CollapsibleTrigger>
        </TableCell>
        <TableCell>
          <div className="flex items-center gap-2">
            {getStatusIcon(log.status)}
            <Badge variant={getStatusColor(log.status)} className="capitalize">
              {log.status}
            </Badge>
          </div>
        </TableCell>
        <TableCell>
          <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
            {log.clientIp}
          </code>
        </TableCell>
        <TableCell>
          {log.targetHost ? (
            <div className="flex items-center gap-1">
              <span className="text-sm truncate max-w-[200px]">{log.targetHost}</span>
            </div>
          ) : (
            <span className="text-muted-foreground">--</span>
          )}
        </TableCell>
        <TableCell>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-sm">
              <ArrowDownRight className="h-3 w-3 text-chart-1" />
              <span>{formatBytes(log.bytesIn)}</span>
            </div>
            <div className="flex items-center gap-1 text-sm">
              <ArrowUpRight className="h-3 w-3 text-chart-2" />
              <span>{formatBytes(log.bytesOut)}</span>
            </div>
          </div>
        </TableCell>
        <TableCell>
          <span className="text-sm">{formatDuration(log.duration)}</span>
        </TableCell>
        <TableCell>
          <span className="text-sm text-muted-foreground">
            {formatTime(log.connectedAt)}
          </span>
        </TableCell>
      </TableRow>
      <CollapsibleContent asChild>
        <TableRow className="bg-muted/30">
          <TableCell colSpan={7}>
            <div className="p-4 space-y-3">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">User ID</p>
                  <code className="text-sm font-mono">{log.userId.substring(0, 8)}...</code>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Proxy Endpoint</p>
                  <code className="text-sm font-mono">
                    {log.proxyEndpointId?.substring(0, 8) || "Default"}
                  </code>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Connected At</p>
                  <p className="text-sm">{formatTime(log.connectedAt)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Disconnected At</p>
                  <p className="text-sm">
                    {log.disconnectedAt ? formatTime(log.disconnectedAt) : "Still connected"}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2 border-t">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Total Download</p>
                  <p className="text-sm font-medium">{formatBytes(log.bytesIn)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Total Upload</p>
                  <p className="text-sm font-medium">{formatBytes(log.bytesOut)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Total Traffic</p>
                  <p className="text-sm font-medium">
                    {formatBytes(log.bytesIn + log.bytesOut)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Session Duration</p>
                  <p className="text-sm font-medium">{formatDuration(log.duration)}</p>
                </div>
              </div>
            </div>
          </TableCell>
        </TableRow>
      </CollapsibleContent>
    </Collapsible>
  );
}

export default function LogsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [timeRange, setTimeRange] = useState("24h");

  const { data: logs, isLoading, refetch } = useQuery<ConnectionLog[]>({
    queryKey: ["/api/connections", timeRange],
  });

  const filteredLogs = logs?.filter((log) => {
    const matchesSearch =
      log.clientIp.includes(searchQuery) ||
      log.targetHost?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.userId.includes(searchQuery);
    const matchesStatus = statusFilter === "all" || log.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalConnections = logs?.length ?? 0;
  const activeConnections = logs?.filter((l) => l.status === "connected").length ?? 0;
  const totalBytesIn = logs?.reduce((sum, l) => sum + l.bytesIn, 0) ?? 0;
  const totalBytesOut = logs?.reduce((sum, l) => sum + l.bytesOut, 0) ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Activity Logs</h1>
        <p className="text-muted-foreground">
          Connection history and session details
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Sessions
            </CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalConnections}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Active Now
            </CardTitle>
            <Wifi className="h-4 w-4 text-status-online" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-status-online">{activeConnections}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Download
            </CardTitle>
            <ArrowDownRight className="h-4 w-4 text-chart-1" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatBytes(totalBytesIn)}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Upload
            </CardTitle>
            <ArrowUpRight className="h-4 w-4 text-chart-2" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatBytes(totalBytesOut)}</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4">
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by IP, host, or user..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search-logs"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px]" data-testid="select-status-filter">
                <Filter className="mr-2 h-4 w-4" />
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="connected">Connected</SelectItem>
                <SelectItem value="disconnected">Disconnected</SelectItem>
                <SelectItem value="error">Error</SelectItem>
              </SelectContent>
            </Select>
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-[140px]" data-testid="select-time-range">
                <Clock className="mr-2 h-4 w-4" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1h">Last Hour</SelectItem>
                <SelectItem value="24h">Last 24 Hours</SelectItem>
                <SelectItem value="7d">Last 7 Days</SelectItem>
                <SelectItem value="30d">Last 30 Days</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              data-testid="button-refresh-logs"
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
            <Button variant="outline" size="sm" data-testid="button-export-logs">
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 p-4">
                  <Skeleton className="h-6 w-6" />
                  <Skeleton className="h-6 w-20" />
                  <Skeleton className="h-6 w-32" />
                  <Skeleton className="h-6 w-48 flex-1" />
                  <Skeleton className="h-6 w-24" />
                </div>
              ))}
            </div>
          ) : filteredLogs && filteredLogs.length > 0 ? (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]"></TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Client IP</TableHead>
                    <TableHead>Target</TableHead>
                    <TableHead>Traffic</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLogs.map((log) => (
                    <ConnectionLogRow key={log.id} log={log} />
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-12">
              <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium mb-1">No activity logs</h3>
              <p className="text-sm text-muted-foreground">
                {searchQuery || statusFilter !== "all"
                  ? "Try adjusting your search or filters"
                  : "Connection logs will appear here when users connect"}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
