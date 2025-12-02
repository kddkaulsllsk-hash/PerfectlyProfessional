import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Plus,
  Server,
  MoreHorizontal,
  Trash2,
  Edit2,
  RefreshCw,
  Zap,
  CheckCircle,
  XCircle,
  Clock,
  Activity,
  Play,
  Star,
  StarOff,
  AlertTriangle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { ProxyEndpoint, InsertProxyEndpoint } from "@shared/schema";

const proxyFormSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  address: z.string().min(1, "Address is required"),
  protocol: z.enum(["vless", "vmess", "trojan"]).default("vless"),
  isPrimary: z.boolean().default(false),
});

type ProxyFormData = z.infer<typeof proxyFormSchema>;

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

function ProxyFormDialog({
  proxy,
  open,
  onOpenChange,
  onSuccess,
}: {
  proxy?: ProxyEndpoint;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}) {
  const { toast } = useToast();
  const isEdit = !!proxy;

  const form = useForm<ProxyFormData>({
    resolver: zodResolver(proxyFormSchema),
    defaultValues: {
      name: proxy?.name ?? "",
      address: proxy?.address ?? "",
      protocol: (proxy?.protocol as any) ?? "vless",
      isPrimary: proxy?.isPrimary ?? false,
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: ProxyFormData) => {
      if (isEdit && proxy) {
        return apiRequest("PATCH", `/api/proxies/${proxy.id}`, data);
      }
      return apiRequest("POST", "/api/proxies", data);
    },
    onSuccess: () => {
      toast({
        title: isEdit ? "Proxy updated" : "Proxy created",
        description: isEdit
          ? "Proxy endpoint has been updated successfully."
          : "New proxy endpoint has been added successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/proxies"] });
      onSuccess();
      onOpenChange(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (data: ProxyFormData) => {
    createMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Proxy" : "Add Proxy Endpoint"}</DialogTitle>
          <DialogDescription>
            {isEdit
              ? "Update proxy endpoint configuration."
              : "Add a new proxy endpoint for load balancing and failover."}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name *</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Primary Server"
                      data-testid="input-proxy-name"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address *</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="proxy.example.com:443"
                      className="font-mono"
                      data-testid="input-proxy-address"
                    />
                  </FormControl>
                  <FormDescription>Format: hostname:port</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="protocol"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Protocol</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-protocol">
                        <SelectValue />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="vless">VLESS</SelectItem>
                      <SelectItem value="vmess">VMess</SelectItem>
                      <SelectItem value="trojan">Trojan</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="isPrimary"
              render={({ field }) => (
                <FormItem className="flex items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel>Primary Endpoint</FormLabel>
                    <FormDescription>
                      Set as the default proxy for new connections
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                      data-testid="switch-primary"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="ghost"
                onClick={() => onOpenChange(false)}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending}
                data-testid="button-submit"
              >
                {createMutation.isPending ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    {isEdit ? "Updating..." : "Adding..."}
                  </>
                ) : isEdit ? (
                  "Update Proxy"
                ) : (
                  "Add Proxy"
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function ProxyCard({
  proxy,
  onEdit,
  onDelete,
  onTest,
  onSetPrimary,
}: {
  proxy: ProxyEndpoint;
  onEdit: () => void;
  onDelete: () => void;
  onTest: () => void;
  onSetPrimary: () => void;
}) {
  const uptime = proxy.totalChecks > 0
    ? Math.round((proxy.successfulChecks / proxy.totalChecks) * 100)
    : 100;

  return (
    <Card className={`hover-elevate transition-all ${proxy.isPrimary ? "ring-2 ring-primary" : ""}`}>
      <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 pb-2">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-md ${
              proxy.isHealthy ? "bg-status-online/10" : "bg-destructive/10"
            }`}
          >
            <Server
              className={`h-5 w-5 ${
                proxy.isHealthy ? "text-status-online" : "text-destructive"
              }`}
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold">{proxy.name}</h3>
              {proxy.isPrimary && (
                <Badge variant="default" className="text-xs">
                  <Star className="mr-1 h-3 w-3" />
                  Primary
                </Badge>
              )}
            </div>
            <p className="text-sm font-mono text-muted-foreground">{proxy.address}</p>
          </div>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              data-testid={`button-proxy-menu-${proxy.id}`}
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onTest}>
              <Play className="mr-2 h-4 w-4" />
              Test Connection
            </DropdownMenuItem>
            {!proxy.isPrimary && (
              <DropdownMenuItem onClick={onSetPrimary}>
                <Star className="mr-2 h-4 w-4" />
                Set as Primary
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={onEdit}>
              <Edit2 className="mr-2 h-4 w-4" />
              Edit Proxy
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={onDelete}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete Proxy
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-muted-foreground mb-1">Status</p>
            <div className="flex items-center gap-2">
              {proxy.isHealthy ? (
                <>
                  <CheckCircle className="h-4 w-4 text-status-online" />
                  <span className="text-sm font-medium text-status-online">Healthy</span>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 text-destructive" />
                  <span className="text-sm font-medium text-destructive">Unhealthy</span>
                </>
              )}
            </div>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1">Latency</p>
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-chart-4" />
              <span className="text-sm font-medium">
                {proxy.latencyMs != null ? `${proxy.latencyMs}ms` : "--"}
              </span>
            </div>
          </div>
          <div>
            <p className="text-xs text-muted-foreground mb-1">Protocol</p>
            <Badge variant="outline" className="uppercase text-xs">
              {proxy.protocol}
            </Badge>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Uptime</span>
            <span className="font-medium">{uptime}%</span>
          </div>
          <Progress
            value={uptime}
            className={`h-2 ${uptime < 90 ? "[&>div]:bg-destructive" : ""}`}
          />
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t">
          <div className="flex items-center gap-1">
            <Activity className="h-3 w-3" />
            <span>{proxy.totalChecks} checks</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            <span>Last: {formatTimeAgo(proxy.lastChecked)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function ProxiesPage() {
  const { toast } = useToast();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProxy, setEditingProxy] = useState<ProxyEndpoint | undefined>();
  const [deletingProxy, setDeletingProxy] = useState<ProxyEndpoint | undefined>();

  const { data: proxies, isLoading, refetch } = useQuery<ProxyEndpoint[]>({
    queryKey: ["/api/proxies"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (proxyId: string) => {
      return apiRequest("DELETE", `/api/proxies/${proxyId}`);
    },
    onSuccess: () => {
      toast({ title: "Proxy deleted", description: "Proxy endpoint has been removed." });
      queryClient.invalidateQueries({ queryKey: ["/api/proxies"] });
      setDeletingProxy(undefined);
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const testMutation = useMutation({
    mutationFn: async (proxyId: string) => {
      return apiRequest("POST", `/api/proxies/${proxyId}/test`);
    },
    onSuccess: (_, proxyId) => {
      toast({ title: "Test initiated", description: "Health check is running..." });
      queryClient.invalidateQueries({ queryKey: ["/api/proxies"] });
    },
    onError: (error: Error) => {
      toast({ title: "Test failed", description: error.message, variant: "destructive" });
    },
  });

  const setPrimaryMutation = useMutation({
    mutationFn: async (proxyId: string) => {
      return apiRequest("POST", `/api/proxies/${proxyId}/set-primary`);
    },
    onSuccess: () => {
      toast({ title: "Primary updated", description: "Primary proxy has been changed." });
      queryClient.invalidateQueries({ queryKey: ["/api/proxies"] });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const handleEdit = (proxy: ProxyEndpoint) => {
    setEditingProxy(proxy);
    setIsFormOpen(true);
  };

  const handleCreate = () => {
    setEditingProxy(undefined);
    setIsFormOpen(true);
  };

  const healthyCount = proxies?.filter((p) => p.isHealthy).length ?? 0;
  const totalCount = proxies?.length ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Proxy Endpoints</h1>
        <p className="text-muted-foreground">
          Monitor and manage proxy server health and configuration
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Proxies
            </CardTitle>
            <Server className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Healthy
            </CardTitle>
            <CheckCircle className="h-4 w-4 text-status-online" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-status-online">{healthyCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Unhealthy
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {totalCount - healthyCount}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            data-testid="button-refresh-proxies"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
        <Button onClick={handleCreate} data-testid="button-add-proxy">
          <Plus className="mr-2 h-4 w-4" />
          Add Proxy
        </Button>
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-md" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Skeleton className="h-20 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : proxies && proxies.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {proxies.map((proxy) => (
            <ProxyCard
              key={proxy.id}
              proxy={proxy}
              onEdit={() => handleEdit(proxy)}
              onDelete={() => setDeletingProxy(proxy)}
              onTest={() => testMutation.mutate(proxy.id)}
              onSetPrimary={() => setPrimaryMutation.mutate(proxy.id)}
            />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="text-center py-12">
            <Server className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-1">No proxy endpoints</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Add your first proxy endpoint to get started
            </p>
            <Button onClick={handleCreate} data-testid="button-add-first-proxy">
              <Plus className="mr-2 h-4 w-4" />
              Add First Proxy
            </Button>
          </CardContent>
        </Card>
      )}

      <ProxyFormDialog
        proxy={editingProxy}
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        onSuccess={() => setEditingProxy(undefined)}
      />

      <AlertDialog open={!!deletingProxy} onOpenChange={() => setDeletingProxy(undefined)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Proxy</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deletingProxy?.name}"? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deletingProxy && deleteMutation.mutate(deletingProxy.id)}
              className="bg-destructive hover:bg-destructive/90"
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
