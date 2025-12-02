import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import {
  Copy,
  Check,
  Wifi,
  HardDrive,
  Clock,
  AlertCircle,
  CheckCircle,
  Activity,
  Download,
  Zap,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { ProxyUser } from "@shared/schema";

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

function formatDate(dateString: string | null): string {
  if (!dateString) return "N/A";
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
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

export default function UserPanel() {
  const { uuid } = useParams<{ uuid: string }>();
  const [copied, setCopied] = useState(false);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const { data: user, isLoading, error } = useQuery<ProxyUser>({
    queryKey: ["/api/users/uuid", uuid],
    queryFn: async () => {
      const response = await fetch(`/api/users/uuid/${uuid}`);
      if (!response.ok) throw new Error("User not found");
      return response.json();
    },
    enabled: !!uuid,
  });

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copySection = (section: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(section);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-10 pb-8">
            <div className="flex justify-center mb-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
                <AlertCircle className="h-8 w-8 text-destructive" />
              </div>
            </div>
            <h1 className="text-2xl font-bold text-center mb-2">Access Denied</h1>
            <p className="text-center text-muted-foreground mb-6">
              Invalid or expired user UUID. Please check your access link.
            </p>
            <Button variant="outline" className="w-full" onClick={() => window.location.href = "/"}>
              Go to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-4 py-4">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-bold">Proxy Dashboard</h1>
          <p className="text-sm text-muted-foreground">Manage your proxy connection</p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto p-4 space-y-6">
        {/* Welcome Card */}
        {isLoading ? (
          <Skeleton className="h-32 w-full rounded-lg" />
        ) : (
          user && (
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div>
                    <h2 className="text-2xl font-bold">{user.name}</h2>
                    <p className="text-muted-foreground">{user.email}</p>
                  </div>

                  {/* Status Badge */}
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium">Status:</span>
                    <Badge
                      variant={
                        user.status === "active"
                          ? "default"
                          : user.status === "suspended"
                          ? "destructive"
                          : "secondary"
                      }
                    >
                      {user.status === "active" && (
                        <>
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Active
                        </>
                      )}
                      {user.status === "suspended" && (
                        <>
                          <AlertCircle className="w-3 h-3 mr-1" />
                          Suspended
                        </>
                      )}
                      {user.status === "expired" && (
                        <>
                          <Clock className="w-3 h-3 mr-1" />
                          Expired
                        </>
                      )}
                    </Badge>
                  </div>

                  {/* Expiration Warning */}
                  {user.expirationDate && new Date(user.expirationDate) < new Date() && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        Your subscription expired on {formatDate(user.expirationDate)}
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </CardContent>
            </Card>
          )
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {isLoading ? (
            <>
              <Skeleton className="h-32 rounded-lg" />
              <Skeleton className="h-32 rounded-lg" />
              <Skeleton className="h-32 rounded-lg" />
              <Skeleton className="h-32 rounded-lg" />
            </>
          ) : (
            user && (
              <>
                {/* Traffic Used */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Traffic Used</CardTitle>
                    <HardDrive className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {formatBytes(user.trafficUsed)}
                    </div>
                    {user.trafficLimit > 0 && (
                      <p className="text-xs text-muted-foreground mt-1">
                        of {formatBytes(user.trafficLimit)}
                      </p>
                    )}
                  </CardContent>
                </Card>

                {/* Traffic Limit */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Traffic Limit</CardTitle>
                    <Zap className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {user.trafficLimit > 0 ? formatBytes(user.trafficLimit) : "Unlimited"}
                    </div>
                  </CardContent>
                </Card>

                {/* Connections */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Max Connections</CardTitle>
                    <Wifi className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{user.maxConnections}</div>
                    <p className="text-xs text-muted-foreground mt-1">concurrent connections</p>
                  </CardContent>
                </Card>

                {/* Expiration */}
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Expires</CardTitle>
                    <Clock className="h-4 w-4 text-muted-foreground" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">
                      {user.expirationDate ? formatDate(user.expirationDate) : "Never"}
                    </div>
                  </CardContent>
                </Card>
              </>
            )
          )}
        </div>

        {/* Traffic Progress */}
        {!isLoading && user && user.trafficLimit > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Traffic Usage</CardTitle>
              <CardDescription>
                {formatBytes(user.trafficUsed)} / {formatBytes(user.trafficLimit)} used
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Progress
                  value={(user.trafficUsed / user.trafficLimit) * 100}
                  className="h-2"
                />
                <p className="text-xs text-muted-foreground">
                  {((user.trafficUsed / user.trafficLimit) * 100).toFixed(1)}% used
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Connection Info */}
        {!isLoading && user && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Activity className="h-4 w-4" />
                Connection Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* UUID */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Your UUID</label>
                <div className="flex gap-2">
                  <div className="flex-1 bg-muted p-3 rounded-md font-mono text-sm break-all">
                    {user.uuid}
                  </div>
                  <Button
                    size="icon"
                    variant="outline"
                    onClick={() => copyToClipboard(user.uuid)}
                    data-testid="button-copy-uuid"
                  >
                    {copied ? (
                      <Check className="h-4 w-4 text-status-online" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

              {/* Last Connection */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Last Connected</label>
                <div className="flex items-center gap-2 text-sm">
                  <Activity className="h-4 w-4 text-status-online" />
                  {formatTimeAgo(user.lastConnection)}
                </div>
              </div>

              {/* Member Since */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-muted-foreground">Member Since</label>
                <div className="text-sm">
                  {formatDate(user.createdAt)}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* VLESS Proxy Configuration */}
        {!isLoading && user && (
          <Card className="border-primary/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">VLESS Proxy Configuration</CardTitle>
                  <CardDescription>Copy the configuration info</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Network Information */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm">Network Information</h3>
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    className="h-8 w-8"
                    data-testid="button-refresh-network"
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Proxy Server */}
                  <div className="space-y-3 p-3 rounded-lg border border-muted-foreground/10 bg-muted/30">
                    <div className="flex items-center gap-2">
                      <Wifi className="h-4 w-4 text-primary" />
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Proxy Server</p>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div>
                        <p className="text-xs text-muted-foreground">PROXY HOST</p>
                        <p className="font-mono text-xs">proxy1.example.com:443</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">IP ADDRESS</p>
                        <p className="font-mono text-xs">34.210.230.103</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">LOCATION</p>
                        <p className="text-xs">Boardman, United States</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">ISP PROVIDER</p>
                        <p className="text-xs">Amazon-02</p>
                      </div>
                    </div>
                  </div>

                  {/* Your Connection */}
                  <div className="space-y-3 p-3 rounded-lg border border-muted-foreground/10 bg-muted/30">
                    <div className="flex items-center gap-2">
                      <Activity className="h-4 w-4 text-status-online" />
                      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Your Connection</p>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div>
                        <p className="text-xs text-muted-foreground">YOUR IP</p>
                        <p className="font-mono text-xs">192.168.1.100</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">LOCATION</p>
                        <p className="text-xs">Los Angeles, United States</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">ISP PROVIDER</p>
                        <p className="text-xs">Performance LLC</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">RISK SCORE</p>
                        <Badge variant="secondary" className="text-xs">
                          <AlertTriangle className="h-3 w-3 mr-1" />
                          VERY HIGH
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Xray Core Clients */}
              <div className="space-y-4 border-t pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm">Xray Core Clients</h3>
                  <Button 
                    size="sm" 
                    variant="ghost"
                    onClick={() => copySection("xray", "vless://d3c2d1e4-2a41-4583-9368-5528d38a2f13@proxy1.example.com:443?encryption=none&flow=xtls-rprx-vision&sni=workers.dev&type=tcp&security=tls&host=workers.dev#proxy-vless")}
                    data-testid="button-copy-xray"
                  >
                    {copiedSection === "xray" ? (
                      <Check className="h-4 w-4 text-status-online" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <div className="bg-muted/50 p-4 rounded-lg border border-muted-foreground/20 overflow-x-auto max-h-32">
                  <code className="text-xs font-mono text-foreground break-all line-clamp-5">
                    vless://d3c2d1e4-2a41-4583-9368-5528d38a2f13@proxy1.example.com:443?encryption=none&flow=xtls-rprx-vision&sni=workers.dev&type=tcp&security=tls&host=workers.dev#proxy-vless
                  </code>
                </div>
                <div className="space-y-2">
                  <div className="text-xs text-muted-foreground font-medium">Import to your client:</div>
                  <div className="flex flex-wrap gap-2">
                    <Button 
                      size="sm" 
                      variant="secondary"
                      onClick={() => copySection("hiddify", "vless://d3c2d1e4-2a41-4583-9368-5528d38a2f13@proxy1.example.com:443?encryption=none&flow=xtls-rprx-vision&sni=workers.dev&type=tcp&security=tls&host=workers.dev#proxy-vless")}
                      data-testid="button-import-hiddify"
                      className="flex-1 min-w-max"
                    >
                      {copiedSection === "hiddify" ? (
                        <>
                          <Check className="h-4 w-4 mr-2 text-status-online" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 mr-2" />
                          Hiddify
                        </>
                      )}
                    </Button>
                    <Button 
                      size="sm" 
                      variant="secondary"
                      onClick={() => copySection("v2rayng", "vless://d3c2d1e4-2a41-4583-9368-5528d38a2f13@proxy1.example.com:443?encryption=none&flow=xtls-rprx-vision&sni=workers.dev&type=tcp&security=tls&host=workers.dev#proxy-vless")}
                      data-testid="button-import-v2rayng"
                      className="flex-1 min-w-max"
                    >
                      {copiedSection === "v2rayng" ? (
                        <>
                          <Check className="h-4 w-4 mr-2 text-status-online" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 mr-2" />
                          V2rayNG
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>

              {/* Sing-Box Core Clients */}
              <div className="space-y-4 border-t pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm">Sing-Box Core Clients</h3>
                  <Button 
                    size="sm" 
                    variant="ghost"
                    onClick={() => copySection("singbox", "vless://d3c2d1e4-2a41-4583-9368-5528d38a2f13@proxy1.example.com:443?encryption=none&flow=xtls-rprx-vision&sni=workers.dev&type=tcp&security=tls&udp=false&singbox=1&host=workers.dev&path=%2Fapi%2Flogger%2F#proxy-singbox")}
                    data-testid="button-copy-singbox"
                  >
                    {copiedSection === "singbox" ? (
                      <Check className="h-4 w-4 text-status-online" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
                <div className="bg-muted/50 p-4 rounded-lg border border-muted-foreground/20 overflow-x-auto max-h-32">
                  <code className="text-xs font-mono text-foreground break-all line-clamp-5">
                    vless://d3c2d1e4-2a41-4583-9368-5528d38a2f13@proxy1.example.com:443?encryption=none&flow=xtls-rprx-vision&sni=workers.dev&type=tcp&security=tls&udp=false&singbox=1&host=workers.dev&path=%2Fapi%2Flogger%2F#proxy-singbox
                  </code>
                </div>
                <div className="space-y-2">
                  <div className="text-xs text-muted-foreground font-medium">Import to your client:</div>
                  <div className="flex flex-wrap gap-2">
                    <Button 
                      size="sm" 
                      variant="secondary"
                      onClick={() => copySection("clashmeta", "vless://d3c2d1e4-2a41-4583-9368-5528d38a2f13@proxy1.example.com:443?encryption=none&flow=xtls-rprx-vision&sni=workers.dev&type=tcp&security=tls&udp=false&singbox=1&host=workers.dev&path=%2Fapi%2Flogger%2F#proxy-singbox")}
                      data-testid="button-import-clashmeta"
                      className="flex-1 min-w-max"
                    >
                      {copiedSection === "clashmeta" ? (
                        <>
                          <Check className="h-4 w-4 mr-2 text-status-online" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 mr-2" />
                          Clash Meta
                        </>
                      )}
                    </Button>
                    <Button 
                      size="sm" 
                      variant="secondary"
                      onClick={() => copySection("execave", "vless://d3c2d1e4-2a41-4583-9368-5528d38a2f13@proxy1.example.com:443?encryption=none&flow=xtls-rprx-vision&sni=workers.dev&type=tcp&security=tls&udp=false&singbox=1&host=workers.dev&path=%2Fapi%2Flogger%2F#proxy-singbox")}
                      data-testid="button-import-execave"
                      className="flex-1 min-w-max"
                    >
                      {copiedSection === "execave" ? (
                        <>
                          <Check className="h-4 w-4 mr-2 text-status-online" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 mr-2" />
                          Execave
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Download Config */}
        {!isLoading && user && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Download className="h-4 w-4" />
                Configuration
              </CardTitle>
              <CardDescription>Download or view your proxy configuration</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm" data-testid="button-download-config">
                  <Download className="h-4 w-4 mr-2" />
                  Download Config
                </Button>
                <Button variant="outline" size="sm" data-testid="button-copy-config">
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Connection String
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Supported Clients */}
        {!isLoading && user && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Supported Clients</CardTitle>
              <CardDescription>Applications that support VLESS protocol</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* V2rayNG */}
                <a 
                  href="https://play.google.com/store/apps/details?id=com.v2ray.ang" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-4 rounded-lg border border-primary/20 hover-elevate transition-all cursor-pointer group"
                  data-testid="client-v2rayng"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                      <span className="text-lg font-bold text-primary">📱</span>
                    </div>
                    <div>
                      <p className="font-medium group-hover:text-primary transition-colors">V2rayNG</p>
                      <p className="text-sm text-muted-foreground">Android</p>
                    </div>
                  </div>
                </a>

                {/* Shadowrocket */}
                <a 
                  href="https://apps.apple.com/us/app/shadowrocket/id932747118" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-4 rounded-lg border border-primary/20 hover-elevate transition-all cursor-pointer group"
                  data-testid="client-shadowrocket"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                      <span className="text-lg font-bold text-primary">🍎</span>
                    </div>
                    <div>
                      <p className="font-medium group-hover:text-primary transition-colors">Shadowrocket</p>
                      <p className="text-sm text-muted-foreground">iOS</p>
                    </div>
                  </div>
                </a>

                {/* V2rayN */}
                <a 
                  href="https://github.com/2dust/v2rayN" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-4 rounded-lg border border-primary/20 hover-elevate transition-all cursor-pointer group"
                  data-testid="client-v2rayn"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                      <span className="text-lg font-bold text-primary">🖥️</span>
                    </div>
                    <div>
                      <p className="font-medium group-hover:text-primary transition-colors">V2rayN</p>
                      <p className="text-sm text-muted-foreground">Windows</p>
                    </div>
                  </div>
                </a>

                {/* V2rayU */}
                <a 
                  href="https://github.com/yanue/V2rayU" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="p-4 rounded-lg border border-primary/20 hover-elevate transition-all cursor-pointer group"
                  data-testid="client-v2rayu"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 group-hover:bg-primary/20 transition-colors">
                      <span className="text-lg font-bold text-primary">🍎</span>
                    </div>
                    <div>
                      <p className="font-medium group-hover:text-primary transition-colors">V2rayU</p>
                      <p className="text-sm text-muted-foreground">macOS</p>
                    </div>
                  </div>
                </a>
              </div>
            </CardContent>
          </Card>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t bg-background/50 mt-12 py-8 px-4">
        <div className="max-w-6xl mx-auto text-center text-sm text-muted-foreground">
          <p>Keep your UUID private. Never share it with anyone.</p>
        </div>
      </footer>
    </div>
  );
}
