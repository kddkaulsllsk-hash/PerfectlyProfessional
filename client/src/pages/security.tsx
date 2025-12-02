import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShieldX,
  AlertTriangle,
  Ban,
  Activity,
  Clock,
  Eye,
  CheckCircle,
  XCircle,
  RefreshCw,
  Filter,
  Search,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { SecurityEvent } from "@shared/schema";

function formatTimeAgo(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

function getSeverityColor(severity: string): "default" | "secondary" | "destructive" | "outline" {
  switch (severity) {
    case "critical":
      return "destructive";
    case "high":
      return "destructive";
    case "medium":
      return "secondary";
    default:
      return "outline";
  }
}

function getEventIcon(eventType: string) {
  switch (eventType) {
    case "rate_limit":
      return <Activity className="h-4 w-4" />;
    case "blocked_ip":
      return <Ban className="h-4 w-4" />;
    case "suspicious_activity":
      return <ShieldAlert className="h-4 w-4" />;
    case "auth_failure":
      return <ShieldX className="h-4 w-4" />;
    default:
      return <AlertTriangle className="h-4 w-4" />;
  }
}

function SecurityScoreCard({
  score,
  loading,
}: {
  score: number;
  loading?: boolean;
}) {
  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-center">
            <Skeleton className="h-32 w-32 rounded-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const getScoreColor = () => {
    if (score >= 90) return "text-status-online";
    if (score >= 70) return "text-status-away";
    return "text-destructive";
  };

  const getScoreLabel = () => {
    if (score >= 90) return "Excellent";
    if (score >= 70) return "Good";
    if (score >= 50) return "Fair";
    return "Poor";
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-center">Security Score</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center">
          <div className="relative">
            <svg className="w-32 h-32 transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="56"
                fill="none"
                stroke="hsl(var(--muted))"
                strokeWidth="12"
              />
              <circle
                cx="64"
                cy="64"
                r="56"
                fill="none"
                stroke="currentColor"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={`${(score / 100) * 352} 352`}
                className={getScoreColor()}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-3xl font-bold ${getScoreColor()}`}>{score}</span>
              <span className="text-xs text-muted-foreground">/ 100</span>
            </div>
          </div>
          <Badge className="mt-4" variant={score >= 70 ? "default" : "destructive"}>
            {getScoreLabel()}
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

function SecurityEventRow({
  event,
  onResolve,
}: {
  event: SecurityEvent;
  onResolve: () => void;
}) {
  return (
    <TableRow data-testid={`row-event-${event.id}`}>
      <TableCell>
        <div className="flex items-center gap-2">
          {getEventIcon(event.eventType)}
          <span className="font-medium capitalize">
            {event.eventType.replace(/_/g, " ")}
          </span>
        </div>
      </TableCell>
      <TableCell>
        <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
          {event.sourceIp}
        </code>
      </TableCell>
      <TableCell>
        <Badge variant={getSeverityColor(event.severity)} className="capitalize">
          {event.severity}
        </Badge>
      </TableCell>
      <TableCell>
        <span className="text-sm text-muted-foreground">
          {formatTimeAgo(event.createdAt)}
        </span>
      </TableCell>
      <TableCell>
        {event.resolved ? (
          <Badge variant="outline" className="text-status-online">
            <CheckCircle className="mr-1 h-3 w-3" />
            Resolved
          </Badge>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            onClick={onResolve}
            data-testid={`button-resolve-${event.id}`}
          >
            <XCircle className="mr-1 h-3 w-3" />
            Resolve
          </Button>
        )}
      </TableCell>
    </TableRow>
  );
}

function SecurityTimeline({ events }: { events: SecurityEvent[] }) {
  if (events.length === 0) {
    return (
      <div className="text-center py-12">
        <ShieldCheck className="h-12 w-12 text-status-online mx-auto mb-4" />
        <h3 className="text-lg font-medium mb-1">All Clear</h3>
        <p className="text-sm text-muted-foreground">No security events to display</p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-[400px] pr-4">
      <div className="space-y-4">
        {events.map((event, index) => (
          <div
            key={event.id}
            className="flex gap-4 relative"
            data-testid={`timeline-event-${event.id}`}
          >
            {index < events.length - 1 && (
              <div className="absolute left-5 top-10 w-0.5 h-full bg-border" />
            )}
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                event.severity === "critical" || event.severity === "high"
                  ? "bg-destructive/10 text-destructive"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {getEventIcon(event.eventType)}
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <p className="font-medium capitalize">
                  {event.eventType.replace(/_/g, " ")}
                </p>
                <Badge variant={getSeverityColor(event.severity)} className="text-xs">
                  {event.severity}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{event.details}</p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="font-mono">{event.sourceIp}</span>
                <span>{formatTimeAgo(event.createdAt)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
}

export default function SecurityPage() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [severityFilter, setSeverityFilter] = useState<string>("all");

  const { data: events, isLoading } = useQuery<SecurityEvent[]>({
    queryKey: ["/api/security/events"],
  });

  const resolveMutation = useMutation({
    mutationFn: async (eventId: string) => {
      return apiRequest("POST", `/api/security/events/${eventId}/resolve`);
    },
    onSuccess: () => {
      toast({ title: "Event resolved", description: "Security event has been marked as resolved." });
      queryClient.invalidateQueries({ queryKey: ["/api/security/events"] });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const filteredEvents = events?.filter((event) => {
    const matchesSearch =
      event.sourceIp.includes(searchQuery) ||
      event.eventType.includes(searchQuery) ||
      event.details?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSeverity = severityFilter === "all" || event.severity === severityFilter;
    return matchesSearch && matchesSeverity;
  });

  const unresolvedCount = events?.filter((e) => !e.resolved).length ?? 0;
  const criticalCount = events?.filter((e) => e.severity === "critical" && !e.resolved).length ?? 0;

  const securityScore = Math.max(
    0,
    100 - unresolvedCount * 5 - criticalCount * 15
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Security Center</h1>
        <p className="text-muted-foreground">
          Monitor security events and threat detection
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <SecurityScoreCard score={securityScore} loading={isLoading} />
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Events
            </CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{events?.length ?? 0}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Unresolved
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-status-away" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-status-away">{unresolvedCount}</div>
            <p className="text-xs text-muted-foreground">Pending review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Critical
            </CardTitle>
            <ShieldX className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">{criticalCount}</div>
            <p className="text-xs text-muted-foreground">Need attention</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="events" className="space-y-6">
        <TabsList>
          <TabsTrigger value="events" data-testid="tab-events">Events</TabsTrigger>
          <TabsTrigger value="timeline" data-testid="tab-timeline">Timeline</TabsTrigger>
        </TabsList>

        <TabsContent value="events">
          <Card>
            <CardHeader className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4">
              <div className="flex flex-col sm:flex-row gap-3 flex-1">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search events..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9"
                    data-testid="input-search-events"
                  />
                </div>
                <Select value={severityFilter} onValueChange={setSeverityFilter}>
                  <SelectTrigger className="w-[140px]" data-testid="select-severity-filter">
                    <Filter className="mr-2 h-4 w-4" />
                    <SelectValue placeholder="Severity" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Severity</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex gap-4 p-4">
                      <Skeleton className="h-8 w-8 rounded" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredEvents && filteredEvents.length > 0 ? (
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Event Type</TableHead>
                        <TableHead>Source IP</TableHead>
                        <TableHead>Severity</TableHead>
                        <TableHead>Time</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredEvents.map((event) => (
                        <SecurityEventRow
                          key={event.id}
                          event={event}
                          onResolve={() => resolveMutation.mutate(event.id)}
                        />
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-12">
                  <ShieldCheck className="h-12 w-12 text-status-online mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-1">No security events</h3>
                  <p className="text-sm text-muted-foreground">
                    Your system is secure with no detected threats
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="timeline">
          <Card>
            <CardHeader>
              <CardTitle>Security Timeline</CardTitle>
              <CardDescription>
                Chronological view of all security events
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="flex gap-4">
                      <Skeleton className="h-10 w-10 rounded-full" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-4 w-48" />
                        <Skeleton className="h-3 w-32" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <SecurityTimeline events={filteredEvents ?? []} />
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
