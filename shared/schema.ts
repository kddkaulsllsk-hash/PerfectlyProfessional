import { pgTable, text, varchar, integer, bigint, boolean, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// ============================================================================
// VLESS PROXY USER MANAGEMENT
// ============================================================================

export const proxyUsers = pgTable("proxy_users", {
  id: varchar("id", { length: 36 }).primaryKey(),
  uuid: varchar("uuid", { length: 36 }).notNull().unique(),
  name: text("name").notNull(),
  email: text("email"),
  trafficLimit: bigint("traffic_limit", { mode: "number" }).notNull().default(0), // bytes, 0 = unlimited
  trafficUsed: bigint("traffic_used", { mode: "number" }).notNull().default(0),
  expirationDate: text("expiration_date"), // ISO date string
  status: text("status").notNull().default("active"), // active, expired, suspended, disabled
  maxConnections: integer("max_connections").notNull().default(3),
  createdAt: text("created_at").notNull(),
  lastConnection: text("last_connection"),
  notes: text("notes"),
});

export const insertProxyUserSchema = createInsertSchema(proxyUsers).omit({
  id: true,
  trafficUsed: true,
  createdAt: true,
  lastConnection: true,
});

export type InsertProxyUser = z.infer<typeof insertProxyUserSchema>;
export type ProxyUser = typeof proxyUsers.$inferSelect;

// ============================================================================
// PROXY ENDPOINTS (HEALTH MONITORING)
// ============================================================================

export const proxyEndpoints = pgTable("proxy_endpoints", {
  id: varchar("id", { length: 36 }).primaryKey(),
  name: text("name").notNull(),
  address: text("address").notNull(), // ip:port
  isHealthy: boolean("is_healthy").notNull().default(true),
  latencyMs: integer("latency_ms"),
  lastChecked: text("last_checked"),
  totalChecks: integer("total_checks").notNull().default(0),
  successfulChecks: integer("successful_checks").notNull().default(0),
  isPrimary: boolean("is_primary").notNull().default(false),
  protocol: text("protocol").notNull().default("vless"), // vless, vmess, trojan
  createdAt: text("created_at").notNull(),
});

export const insertProxyEndpointSchema = createInsertSchema(proxyEndpoints).omit({
  id: true,
  isHealthy: true,
  latencyMs: true,
  lastChecked: true,
  totalChecks: true,
  successfulChecks: true,
  createdAt: true,
});

export type InsertProxyEndpoint = z.infer<typeof insertProxyEndpointSchema>;
export type ProxyEndpoint = typeof proxyEndpoints.$inferSelect;

// ============================================================================
// CONNECTION LOGS
// ============================================================================

export const connectionLogs = pgTable("connection_logs", {
  id: varchar("id", { length: 36 }).primaryKey(),
  userId: varchar("user_id", { length: 36 }).notNull(),
  proxyEndpointId: varchar("proxy_endpoint_id", { length: 36 }),
  clientIp: text("client_ip").notNull(),
  targetHost: text("target_host"),
  bytesIn: bigint("bytes_in", { mode: "number" }).notNull().default(0),
  bytesOut: bigint("bytes_out", { mode: "number" }).notNull().default(0),
  duration: integer("duration"), // seconds
  status: text("status").notNull().default("connected"), // connected, disconnected, error
  connectedAt: text("connected_at").notNull(),
  disconnectedAt: text("disconnected_at"),
});

export const insertConnectionLogSchema = createInsertSchema(connectionLogs).omit({
  id: true,
});

export type InsertConnectionLog = z.infer<typeof insertConnectionLogSchema>;
export type ConnectionLog = typeof connectionLogs.$inferSelect;

// ============================================================================
// SECURITY EVENTS
// ============================================================================

export const securityEvents = pgTable("security_events", {
  id: varchar("id", { length: 36 }).primaryKey(),
  eventType: text("event_type").notNull(), // rate_limit, blocked_ip, suspicious_activity, auth_failure
  sourceIp: text("source_ip").notNull(),
  userId: varchar("user_id", { length: 36 }),
  details: text("details"),
  severity: text("severity").notNull().default("medium"), // low, medium, high, critical
  resolved: boolean("resolved").notNull().default(false),
  createdAt: text("created_at").notNull(),
});

export const insertSecurityEventSchema = createInsertSchema(securityEvents).omit({
  id: true,
  resolved: true,
  createdAt: true,
});

export type InsertSecurityEvent = z.infer<typeof insertSecurityEventSchema>;
export type SecurityEvent = typeof securityEvents.$inferSelect;

// ============================================================================
// SYSTEM SETTINGS
// ============================================================================

export const systemSettings = pgTable("system_settings", {
  key: varchar("key", { length: 100 }).primaryKey(),
  value: text("value").notNull(),
  description: text("description"),
  updatedAt: text("updated_at").notNull(),
});

export const insertSystemSettingSchema = createInsertSchema(systemSettings).omit({
  updatedAt: true,
});

export type InsertSystemSetting = z.infer<typeof insertSystemSettingSchema>;
export type SystemSetting = typeof systemSettings.$inferSelect;

// ============================================================================
// ANALYTICS SNAPSHOTS (for charts)
// ============================================================================

export const analyticsSnapshots = pgTable("analytics_snapshots", {
  id: varchar("id", { length: 36 }).primaryKey(),
  timestamp: text("timestamp").notNull(),
  activeUsers: integer("active_users").notNull().default(0),
  totalConnections: integer("total_connections").notNull().default(0),
  bandwidthIn: bigint("bandwidth_in", { mode: "number" }).notNull().default(0),
  bandwidthOut: bigint("bandwidth_out", { mode: "number" }).notNull().default(0),
  healthyProxies: integer("healthy_proxies").notNull().default(0),
  totalProxies: integer("total_proxies").notNull().default(0),
});

export type AnalyticsSnapshot = typeof analyticsSnapshots.$inferSelect;

// ============================================================================
// ADMIN USERS (for dashboard access)
// ============================================================================

export const adminUsers = pgTable("admin_users", {
  id: varchar("id", { length: 36 }).primaryKey(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  totpSecret: text("totp_secret"),
  totpEnabled: boolean("totp_enabled").notNull().default(false),
  lastLogin: text("last_login"),
  createdAt: text("created_at").notNull(),
});

export type AdminUser = typeof adminUsers.$inferSelect;

// ============================================================================
// FRONTEND TYPES (for API responses)
// ============================================================================

export interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  totalTraffic: number;
  activeConnections: number;
  healthyProxies: number;
  totalProxies: number;
  securityScore: number;
  recentEvents: number;
}

export interface TrafficData {
  timestamp: string;
  bytesIn: number;
  bytesOut: number;
}

export interface UserStats {
  active: number;
  expired: number;
  suspended: number;
  total: number;
}

export interface ProxyConfig {
  uuid: string;
  address: string;
  port: number;
  protocol: string;
  network: string;
  security: string;
  sni: string;
  path: string;
}

// Legacy user table for compatibility
export const users = pgTable("users", {
  id: varchar("id", { length: 36 }).primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
