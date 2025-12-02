import { randomUUID } from "crypto";
import type {
  ProxyUser,
  InsertProxyUser,
  ProxyEndpoint,
  InsertProxyEndpoint,
  ConnectionLog,
  InsertConnectionLog,
  SecurityEvent,
  InsertSecurityEvent,
  SystemSetting,
  DashboardStats,
  TrafficData,
  UserStats,
} from "@shared/schema";

export interface IStorage {
  // Proxy Users
  getAllUsers(): Promise<ProxyUser[]>;
  getUser(id: string): Promise<ProxyUser | undefined>;
  getUserByUUID(uuid: string): Promise<ProxyUser | undefined>;
  createUser(user: InsertProxyUser): Promise<ProxyUser>;
  updateUser(id: string, user: Partial<InsertProxyUser>): Promise<ProxyUser | undefined>;
  deleteUser(id: string): Promise<boolean>;
  getTopUsers(limit?: number): Promise<ProxyUser[]>;

  // Proxy Endpoints
  getAllProxies(): Promise<ProxyEndpoint[]>;
  getProxy(id: string): Promise<ProxyEndpoint | undefined>;
  createProxy(proxy: InsertProxyEndpoint): Promise<ProxyEndpoint>;
  updateProxy(id: string, proxy: Partial<InsertProxyEndpoint>): Promise<ProxyEndpoint | undefined>;
  deleteProxy(id: string): Promise<boolean>;
  setPrimaryProxy(id: string): Promise<boolean>;
  testProxy(id: string): Promise<{ success: boolean; latencyMs: number }>;

  // Connection Logs
  getConnectionLogs(limit?: number): Promise<ConnectionLog[]>;
  getRecentConnections(limit?: number): Promise<ConnectionLog[]>;
  createConnectionLog(log: InsertConnectionLog): Promise<ConnectionLog>;

  // Security Events
  getSecurityEvents(): Promise<SecurityEvent[]>;
  createSecurityEvent(event: InsertSecurityEvent): Promise<SecurityEvent>;
  resolveSecurityEvent(id: string): Promise<boolean>;

  // Settings
  getSetting(key: string): Promise<SystemSetting | undefined>;
  getAllSettings(): Promise<Record<string, string>>;
  setSetting(key: string, value: string): Promise<void>;

  // Dashboard & Analytics
  getDashboardStats(): Promise<DashboardStats>;
  getTrafficData(range: string): Promise<TrafficData[]>;
  getUserStats(): Promise<UserStats>;
}

export class MemStorage implements IStorage {
  private users: Map<string, ProxyUser> = new Map();
  private proxies: Map<string, ProxyEndpoint> = new Map();
  private connectionLogs: Map<string, ConnectionLog> = new Map();
  private securityEvents: Map<string, SecurityEvent> = new Map();
  private settings: Map<string, SystemSetting> = new Map();

  constructor() {
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Create sample proxy endpoints
    const proxy1: ProxyEndpoint = {
      id: randomUUID(),
      name: "Primary Server",
      address: "proxy1.example.com:443",
      isHealthy: true,
      latencyMs: 45,
      lastChecked: new Date().toISOString(),
      totalChecks: 1000,
      successfulChecks: 998,
      isPrimary: true,
      protocol: "vless",
      createdAt: new Date().toISOString(),
    };
    this.proxies.set(proxy1.id, proxy1);

    const proxy2: ProxyEndpoint = {
      id: randomUUID(),
      name: "Backup Server",
      address: "proxy2.example.com:443",
      isHealthy: true,
      latencyMs: 78,
      lastChecked: new Date().toISOString(),
      totalChecks: 850,
      successfulChecks: 842,
      isPrimary: false,
      protocol: "vless",
      createdAt: new Date().toISOString(),
    };
    this.proxies.set(proxy2.id, proxy2);

    const proxy3: ProxyEndpoint = {
      id: randomUUID(),
      name: "Asia Pacific",
      address: "ap.proxy.example.com:443",
      isHealthy: false,
      latencyMs: 250,
      lastChecked: new Date().toISOString(),
      totalChecks: 500,
      successfulChecks: 450,
      isPrimary: false,
      protocol: "vless",
      createdAt: new Date().toISOString(),
    };
    this.proxies.set(proxy3.id, proxy3);

    // Create sample users
    const sampleUsers = [
      { name: "John Doe", email: "john@example.com", trafficLimit: 10737418240, trafficUsed: 5368709120 },
      { name: "Jane Smith", email: "jane@example.com", trafficLimit: 21474836480, trafficUsed: 8589934592 },
      { name: "Bob Wilson", email: "bob@example.com", trafficLimit: 5368709120, trafficUsed: 4294967296 },
      { name: "Alice Brown", email: "alice@example.com", trafficLimit: 0, trafficUsed: 2147483648 },
      { name: "Charlie Davis", email: "charlie@example.com", trafficLimit: 10737418240, trafficUsed: 1073741824 },
    ];

    sampleUsers.forEach((data, index) => {
      const user: ProxyUser = {
        id: randomUUID(),
        uuid: crypto.randomUUID(),
        name: data.name,
        email: data.email,
        trafficLimit: data.trafficLimit,
        trafficUsed: data.trafficUsed,
        expirationDate: new Date(Date.now() + (30 + index * 10) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: index === 2 ? "suspended" : "active",
        maxConnections: 3 + index,
        createdAt: new Date(Date.now() - index * 7 * 24 * 60 * 60 * 1000).toISOString(),
        lastConnection: new Date(Date.now() - index * 60 * 60 * 1000).toISOString(),
        notes: null,
      };
      this.users.set(user.id, user);

      // Create sample connection logs for each user
      for (let i = 0; i < 3; i++) {
        const log: ConnectionLog = {
          id: randomUUID(),
          userId: user.id,
          proxyEndpointId: proxy1.id,
          clientIp: `192.168.1.${100 + index * 10 + i}`,
          targetHost: `site${i + 1}.example.com`,
          bytesIn: Math.floor(Math.random() * 100000000),
          bytesOut: Math.floor(Math.random() * 50000000),
          duration: Math.floor(Math.random() * 3600),
          status: i === 0 ? "connected" : "disconnected",
          connectedAt: new Date(Date.now() - i * 3600000).toISOString(),
          disconnectedAt: i === 0 ? null : new Date(Date.now() - (i - 1) * 3600000).toISOString(),
        };
        this.connectionLogs.set(log.id, log);
      }
    });

    // Create sample security events
    const eventTypes = ["rate_limit", "blocked_ip", "suspicious_activity", "auth_failure"];
    const severities = ["low", "medium", "high", "critical"];

    for (let i = 0; i < 8; i++) {
      const event: SecurityEvent = {
        id: randomUUID(),
        eventType: eventTypes[i % 4],
        sourceIp: `45.67.${80 + i}.${100 + i}`,
        userId: null,
        details: `Security event detected: ${eventTypes[i % 4].replace(/_/g, " ")}`,
        severity: severities[i % 4],
        resolved: i > 4,
        createdAt: new Date(Date.now() - i * 3600000).toISOString(),
      };
      this.securityEvents.set(event.id, event);
    }

    // Initialize default settings
    const defaultSettings = {
      defaultTrafficLimit: "10",
      defaultTrafficUnit: "GB",
      defaultExpirationDays: "30",
      defaultMaxConnections: "3",
      rateLimitEnabled: "true",
      rateLimitRequests: "20",
      rateLimitWindow: "60",
      scamalyticsEnabled: "false",
      scamalyticsThreshold: "50",
      totpEnabled: "false",
      healthCheckInterval: "300",
      autoSwitchEnabled: "true",
      notificationsEnabled: "true",
      emailNotifications: "false",
      telegramNotifications: "false",
    };

    Object.entries(defaultSettings).forEach(([key, value]) => {
      this.settings.set(key, {
        key,
        value,
        description: null,
        updatedAt: new Date().toISOString(),
      });
    });
  }

  // Proxy Users
  async getAllUsers(): Promise<ProxyUser[]> {
    return Array.from(this.users.values());
  }

  async getUser(id: string): Promise<ProxyUser | undefined> {
    return this.users.get(id);
  }

  async getUserByUUID(uuid: string): Promise<ProxyUser | undefined> {
    return Array.from(this.users.values()).find((u) => u.uuid === uuid);
  }

  async createUser(insertUser: InsertProxyUser): Promise<ProxyUser> {
    const id = randomUUID();
    const user: ProxyUser = {
      id,
      uuid: insertUser.uuid,
      name: insertUser.name,
      email: insertUser.email ?? null,
      trafficLimit: insertUser.trafficLimit ?? 0,
      trafficUsed: 0,
      expirationDate: insertUser.expirationDate ?? null,
      status: insertUser.status ?? "active",
      maxConnections: insertUser.maxConnections ?? 3,
      createdAt: new Date().toISOString(),
      lastConnection: null,
      notes: insertUser.notes ?? null,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertProxyUser>): Promise<ProxyUser | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;

    const updated: ProxyUser = {
      ...user,
      ...updates,
      id: user.id,
      createdAt: user.createdAt,
      trafficUsed: user.trafficUsed,
      lastConnection: user.lastConnection,
    };
    this.users.set(id, updated);
    return updated;
  }

  async deleteUser(id: string): Promise<boolean> {
    return this.users.delete(id);
  }

  async getTopUsers(limit: number = 10): Promise<ProxyUser[]> {
    return Array.from(this.users.values())
      .sort((a, b) => b.trafficUsed - a.trafficUsed)
      .slice(0, limit);
  }

  // Proxy Endpoints
  async getAllProxies(): Promise<ProxyEndpoint[]> {
    return Array.from(this.proxies.values());
  }

  async getProxy(id: string): Promise<ProxyEndpoint | undefined> {
    return this.proxies.get(id);
  }

  async createProxy(insertProxy: InsertProxyEndpoint): Promise<ProxyEndpoint> {
    const id = randomUUID();
    const proxy: ProxyEndpoint = {
      id,
      name: insertProxy.name,
      address: insertProxy.address,
      isHealthy: true,
      latencyMs: null,
      lastChecked: null,
      totalChecks: 0,
      successfulChecks: 0,
      isPrimary: insertProxy.isPrimary ?? false,
      protocol: insertProxy.protocol ?? "vless",
      createdAt: new Date().toISOString(),
    };

    // If this is set as primary, unset other primaries
    if (proxy.isPrimary) {
      for (const [key, p] of this.proxies) {
        if (p.isPrimary) {
          this.proxies.set(key, { ...p, isPrimary: false });
        }
      }
    }

    this.proxies.set(id, proxy);
    return proxy;
  }

  async updateProxy(id: string, updates: Partial<InsertProxyEndpoint>): Promise<ProxyEndpoint | undefined> {
    const proxy = this.proxies.get(id);
    if (!proxy) return undefined;

    if (updates.isPrimary) {
      for (const [key, p] of this.proxies) {
        if (p.isPrimary && key !== id) {
          this.proxies.set(key, { ...p, isPrimary: false });
        }
      }
    }

    const updated: ProxyEndpoint = {
      ...proxy,
      ...updates,
      id: proxy.id,
      createdAt: proxy.createdAt,
      totalChecks: proxy.totalChecks,
      successfulChecks: proxy.successfulChecks,
      lastChecked: proxy.lastChecked,
      latencyMs: proxy.latencyMs,
      isHealthy: proxy.isHealthy,
    };
    this.proxies.set(id, updated);
    return updated;
  }

  async deleteProxy(id: string): Promise<boolean> {
    return this.proxies.delete(id);
  }

  async setPrimaryProxy(id: string): Promise<boolean> {
    const proxy = this.proxies.get(id);
    if (!proxy) return false;

    for (const [key, p] of this.proxies) {
      this.proxies.set(key, { ...p, isPrimary: key === id });
    }
    return true;
  }

  async testProxy(id: string): Promise<{ success: boolean; latencyMs: number }> {
    const proxy = this.proxies.get(id);
    if (!proxy) return { success: false, latencyMs: 0 };

    // Simulate health check
    const latencyMs = Math.floor(Math.random() * 200) + 20;
    const success = Math.random() > 0.1;

    const updated: ProxyEndpoint = {
      ...proxy,
      isHealthy: success,
      latencyMs,
      lastChecked: new Date().toISOString(),
      totalChecks: proxy.totalChecks + 1,
      successfulChecks: proxy.successfulChecks + (success ? 1 : 0),
    };
    this.proxies.set(id, updated);

    return { success, latencyMs };
  }

  // Connection Logs
  async getConnectionLogs(limit: number = 100): Promise<ConnectionLog[]> {
    return Array.from(this.connectionLogs.values())
      .sort((a, b) => new Date(b.connectedAt).getTime() - new Date(a.connectedAt).getTime())
      .slice(0, limit);
  }

  async getRecentConnections(limit: number = 10): Promise<ConnectionLog[]> {
    return this.getConnectionLogs(limit);
  }

  async createConnectionLog(log: InsertConnectionLog): Promise<ConnectionLog> {
    const id = randomUUID();
    const connectionLog: ConnectionLog = { id, ...log };
    this.connectionLogs.set(id, connectionLog);
    return connectionLog;
  }

  // Security Events
  async getSecurityEvents(): Promise<SecurityEvent[]> {
    return Array.from(this.securityEvents.values())
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async createSecurityEvent(event: InsertSecurityEvent): Promise<SecurityEvent> {
    const id = randomUUID();
    const securityEvent: SecurityEvent = {
      id,
      ...event,
      resolved: false,
      createdAt: new Date().toISOString(),
    };
    this.securityEvents.set(id, securityEvent);
    return securityEvent;
  }

  async resolveSecurityEvent(id: string): Promise<boolean> {
    const event = this.securityEvents.get(id);
    if (!event) return false;
    this.securityEvents.set(id, { ...event, resolved: true });
    return true;
  }

  // Settings
  async getSetting(key: string): Promise<SystemSetting | undefined> {
    return this.settings.get(key);
  }

  async getAllSettings(): Promise<Record<string, string>> {
    const result: Record<string, string> = {};
    for (const [key, setting] of this.settings) {
      result[key] = setting.value;
    }
    return result;
  }

  async setSetting(key: string, value: string): Promise<void> {
    this.settings.set(key, {
      key,
      value,
      description: null,
      updatedAt: new Date().toISOString(),
    });
  }

  // Dashboard & Analytics
  async getDashboardStats(): Promise<DashboardStats> {
    const users = Array.from(this.users.values());
    const proxies = Array.from(this.proxies.values());
    const events = Array.from(this.securityEvents.values()).filter((e) => !e.resolved);
    const connections = Array.from(this.connectionLogs.values()).filter(
      (c) => c.status === "connected"
    );

    const totalTraffic = users.reduce((sum, u) => sum + u.trafficUsed, 0);
    const healthyProxies = proxies.filter((p) => p.isHealthy).length;
    const securityScore = Math.max(0, 100 - events.length * 5 - events.filter((e) => e.severity === "critical").length * 15);

    return {
      totalUsers: users.length,
      activeUsers: users.filter((u) => u.status === "active").length,
      totalTraffic,
      activeConnections: connections.length,
      healthyProxies,
      totalProxies: proxies.length,
      securityScore,
      recentEvents: events.length,
    };
  }

  async getTrafficData(range: string = "24h"): Promise<TrafficData[]> {
    const data: TrafficData[] = [];
    const now = Date.now();
    const points = range === "1h" ? 12 : range === "24h" ? 24 : range === "7d" ? 7 : 30;
    const interval = range === "1h" ? 5 * 60 * 1000 : range === "24h" ? 60 * 60 * 1000 : 24 * 60 * 60 * 1000;

    for (let i = points - 1; i >= 0; i--) {
      const timestamp = new Date(now - i * interval).toISOString();
      data.push({
        timestamp,
        bytesIn: Math.floor(Math.random() * 500000000) + 100000000,
        bytesOut: Math.floor(Math.random() * 200000000) + 50000000,
      });
    }
    return data;
  }

  async getUserStats(): Promise<UserStats> {
    const users = Array.from(this.users.values());
    return {
      active: users.filter((u) => u.status === "active").length,
      expired: users.filter((u) => u.status === "expired").length,
      suspended: users.filter((u) => u.status === "suspended").length,
      total: users.length,
    };
  }
}

export const storage = new MemStorage();
