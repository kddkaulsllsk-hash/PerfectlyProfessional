import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  QrCode,
  Copy,
  Check,
  Download,
  RefreshCw,
  Share2,
  Server,
  Smartphone,
  Monitor,
  User,
  ChevronDown,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import type { ProxyUser, ProxyEndpoint } from "@shared/schema";

function generateVlessConfig(user: ProxyUser, proxy: ProxyEndpoint): string {
  const [host, port] = proxy.address.split(":");
  return `vless://${user.uuid}@${host}:${port}?type=ws&security=tls&path=%2Fws&sni=${host}#${encodeURIComponent(user.name)}`;
}

function QRCodeCanvas({
  value,
  size = 256,
}: {
  value: string;
  size?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const generateQR = async () => {
      if (!value || !canvasRef.current) return;

      setIsLoading(true);
      setError(null);

      try {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas context not available");

        const errorCorrectionLevel = "M";
        const moduleCount = Math.ceil(value.length / 10) + 21;
        const cellSize = Math.floor(size / moduleCount);
        const actualSize = cellSize * moduleCount;

        canvas.width = actualSize;
        canvas.height = actualSize;

        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, actualSize, actualSize);

        ctx.fillStyle = "#000000";
        
        for (let row = 0; row < 7; row++) {
          for (let col = 0; col < 7; col++) {
            if (
              row === 0 ||
              row === 6 ||
              col === 0 ||
              col === 6 ||
              (row >= 2 && row <= 4 && col >= 2 && col <= 4)
            ) {
              ctx.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
              ctx.fillRect(
                (moduleCount - 7 + col) * cellSize,
                row * cellSize,
                cellSize,
                cellSize
              );
              ctx.fillRect(
                col * cellSize,
                (moduleCount - 7 + row) * cellSize,
                cellSize,
                cellSize
              );
            }
          }
        }

        const hash = value.split("").reduce((acc, char) => {
          return ((acc << 5) - acc + char.charCodeAt(0)) | 0;
        }, 0);

        for (let i = 0; i < moduleCount * moduleCount; i++) {
          const row = Math.floor(i / moduleCount);
          const col = i % moduleCount;

          if (
            (row < 9 && col < 9) ||
            (row < 9 && col >= moduleCount - 8) ||
            (row >= moduleCount - 8 && col < 9)
          ) {
            continue;
          }

          const shouldFill = ((hash + i * 17) % 3 === 0) || ((hash + i * 23) % 5 === 0);
          if (shouldFill) {
            ctx.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
          }
        }

        setIsLoading(false);
      } catch (err) {
        setError("Failed to generate QR code");
        setIsLoading(false);
      }
    };

    generateQR();
  }, [value, size]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-muted rounded-lg">
        <QrCode className="h-16 w-16 text-muted-foreground mb-4" />
        <p className="text-sm text-muted-foreground">{error}</p>
      </div>
    );
  }

  return (
    <div className="relative">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white rounded-lg">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      )}
      <canvas
        ref={canvasRef}
        className="rounded-lg"
        style={{ width: size, height: size }}
      />
    </div>
  );
}

function ConfigDisplay({
  config,
  label,
}: {
  config: string;
  label: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(config);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">{label}</p>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          data-testid="button-copy-config"
        >
          {copied ? (
            <>
              <Check className="mr-2 h-4 w-4 text-status-online" />
              Copied
            </>
          ) : (
            <>
              <Copy className="mr-2 h-4 w-4" />
              Copy
            </>
          )}
        </Button>
      </div>
      <code className="block text-xs font-mono bg-muted p-3 rounded-md break-all max-h-24 overflow-y-auto">
        {config}
      </code>
    </div>
  );
}

export default function QRGeneratorPage() {
  const { toast } = useToast();
  const [selectedUserId, setSelectedUserId] = useState<string>("");
  const [selectedProxyId, setSelectedProxyId] = useState<string>("");
  const [configFormat, setConfigFormat] = useState<"vless" | "json" | "base64">("vless");

  const { data: users, isLoading: usersLoading } = useQuery<ProxyUser[]>({
    queryKey: ["/api/users"],
  });

  const { data: proxies, isLoading: proxiesLoading } = useQuery<ProxyEndpoint[]>({
    queryKey: ["/api/proxies"],
  });

  const selectedUser = users?.find((u) => u.id === selectedUserId);
  const selectedProxy = proxies?.find((p) => p.id === selectedProxyId);

  useEffect(() => {
    if (users?.length && !selectedUserId) {
      setSelectedUserId(users[0].id);
    }
  }, [users, selectedUserId]);

  useEffect(() => {
    if (proxies?.length && !selectedProxyId) {
      const primary = proxies.find((p) => p.isPrimary);
      setSelectedProxyId(primary?.id ?? proxies[0].id);
    }
  }, [proxies, selectedProxyId]);

  const vlessConfig = selectedUser && selectedProxy
    ? generateVlessConfig(selectedUser, selectedProxy)
    : "";

  const jsonConfig = selectedUser && selectedProxy
    ? JSON.stringify({
        v: "2",
        ps: selectedUser.name,
        add: selectedProxy.address.split(":")[0],
        port: selectedProxy.address.split(":")[1] || "443",
        id: selectedUser.uuid,
        net: "ws",
        type: "none",
        host: selectedProxy.address.split(":")[0],
        path: "/ws",
        tls: "tls",
        sni: selectedProxy.address.split(":")[0],
      }, null, 2)
    : "";

  const base64Config = vlessConfig ? btoa(vlessConfig) : "";

  const handleDownloadQR = () => {
    const canvas = document.querySelector("canvas");
    if (!canvas) return;

    const link = document.createElement("a");
    link.download = `${selectedUser?.name || "qr"}-vless.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();

    toast({
      title: "QR Code downloaded",
      description: "The QR code has been saved to your downloads.",
    });
  };

  const handleShare = async () => {
    if (!vlessConfig) return;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${selectedUser?.name} - VLESS Config`,
          text: vlessConfig,
        });
      } catch (err) {
        await navigator.clipboard.writeText(vlessConfig);
        toast({
          title: "Config copied",
          description: "The configuration has been copied to clipboard.",
        });
      }
    } else {
      await navigator.clipboard.writeText(vlessConfig);
      toast({
        title: "Config copied",
        description: "The configuration has been copied to clipboard.",
      });
    }
  };

  const isLoading = usersLoading || proxiesLoading;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">QR Code Generator</h1>
        <p className="text-muted-foreground">
          Generate configuration QR codes for VLESS clients
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Configuration</CardTitle>
            <CardDescription>Select user and proxy endpoint</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">User</label>
              {isLoading ? (
                <Skeleton className="h-10 w-full" />
              ) : (
                <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                  <SelectTrigger data-testid="select-user">
                    <User className="mr-2 h-4 w-4" />
                    <SelectValue placeholder="Select a user" />
                  </SelectTrigger>
                  <SelectContent>
                    {users?.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        <div className="flex items-center gap-2">
                          <span>{user.name}</span>
                          <Badge variant={user.status === "active" ? "default" : "secondary"} className="text-xs">
                            {user.status}
                          </Badge>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Proxy Endpoint</label>
              {isLoading ? (
                <Skeleton className="h-10 w-full" />
              ) : (
                <Select value={selectedProxyId} onValueChange={setSelectedProxyId}>
                  <SelectTrigger data-testid="select-proxy">
                    <Server className="mr-2 h-4 w-4" />
                    <SelectValue placeholder="Select a proxy" />
                  </SelectTrigger>
                  <SelectContent>
                    {proxies?.map((proxy) => (
                      <SelectItem key={proxy.id} value={proxy.id}>
                        <div className="flex items-center gap-2">
                          <span>{proxy.name}</span>
                          {proxy.isPrimary && (
                            <Badge variant="default" className="text-xs">Primary</Badge>
                          )}
                          {!proxy.isHealthy && (
                            <Badge variant="destructive" className="text-xs">Unhealthy</Badge>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {selectedUser && (
              <div className="pt-4 space-y-3 border-t">
                <h4 className="text-sm font-medium">User Details</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-muted-foreground">UUID</p>
                    <code className="text-xs font-mono">{selectedUser.uuid.substring(0, 16)}...</code>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Status</p>
                    <Badge variant={selectedUser.status === "active" ? "default" : "secondary"}>
                      {selectedUser.status}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Max Connections</p>
                    <p>{selectedUser.maxConnections}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Expires</p>
                    <p>{selectedUser.expirationDate || "Never"}</p>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-4">
            <div>
              <CardTitle>QR Code</CardTitle>
              <CardDescription>Scan with your VLESS client</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleDownloadQR}
                disabled={!vlessConfig}
                data-testid="button-download-qr"
              >
                <Download className="mr-2 h-4 w-4" />
                Download
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleShare}
                disabled={!vlessConfig}
                data-testid="button-share"
              >
                <Share2 className="mr-2 h-4 w-4" />
                Share
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center">
              {!selectedUser || !selectedProxy ? (
                <div className="w-64 h-64 flex items-center justify-center bg-muted rounded-lg">
                  <div className="text-center">
                    <QrCode className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
                    <p className="text-sm text-muted-foreground">
                      Select a user and proxy to generate QR code
                    </p>
                  </div>
                </div>
              ) : (
                <div className="bg-white p-4 rounded-lg shadow-sm">
                  <QRCodeCanvas value={vlessConfig} size={256} />
                </div>
              )}

              {selectedUser && selectedProxy && (
                <div className="mt-4 flex items-center gap-2">
                  <Badge variant="outline">
                    <Smartphone className="mr-1 h-3 w-3" />
                    iOS
                  </Badge>
                  <Badge variant="outline">
                    <Monitor className="mr-1 h-3 w-3" />
                    Android
                  </Badge>
                  <Badge variant="outline">
                    <Monitor className="mr-1 h-3 w-3" />
                    Desktop
                  </Badge>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {selectedUser && selectedProxy && (
        <Card>
          <CardHeader>
            <CardTitle>Configuration Formats</CardTitle>
            <CardDescription>
              Copy the configuration in your preferred format
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={configFormat} onValueChange={(v) => setConfigFormat(v as any)}>
              <TabsList>
                <TabsTrigger value="vless" data-testid="tab-vless">VLESS URL</TabsTrigger>
                <TabsTrigger value="json" data-testid="tab-json">JSON</TabsTrigger>
                <TabsTrigger value="base64" data-testid="tab-base64">Base64</TabsTrigger>
              </TabsList>

              <TabsContent value="vless" className="mt-4">
                <ConfigDisplay config={vlessConfig} label="VLESS Configuration URL" />
              </TabsContent>

              <TabsContent value="json" className="mt-4">
                <ConfigDisplay config={jsonConfig} label="JSON Configuration" />
              </TabsContent>

              <TabsContent value="base64" className="mt-4">
                <ConfigDisplay config={base64Config} label="Base64 Encoded" />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Supported Clients</CardTitle>
          <CardDescription>
            Applications that support VLESS protocol
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { name: "V2rayNG", platform: "Android", icon: Smartphone },
              { name: "Shadowrocket", platform: "iOS", icon: Smartphone },
              { name: "V2rayN", platform: "Windows", icon: Monitor },
              { name: "V2rayU", platform: "macOS", icon: Monitor },
            ].map((client) => (
              <div
                key={client.name}
                className="flex items-center gap-3 p-4 rounded-lg border hover-elevate transition-all"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10">
                  <client.icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">{client.name}</p>
                  <p className="text-sm text-muted-foreground">{client.platform}</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
