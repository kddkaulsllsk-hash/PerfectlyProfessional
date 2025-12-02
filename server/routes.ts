import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertProxyUserSchema, insertProxyEndpointSchema, insertSecurityEventSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // ============================================================================
  // DASHBOARD & ANALYTICS
  // ============================================================================

  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const stats = await storage.getDashboardStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch dashboard stats" });
    }
  });

  app.get("/api/dashboard/traffic", async (req, res) => {
    try {
      const range = (req.query.range as string) || "24h";
      const data = await storage.getTrafficData(range);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch traffic data" });
    }
  });

  app.get("/api/analytics/traffic", async (req, res) => {
    try {
      const range = (req.query.range as string) || "24h";
      const data = await storage.getTrafficData(range);
      res.json(data);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch analytics traffic" });
    }
  });

  app.get("/api/analytics/users", async (req, res) => {
    try {
      const stats = await storage.getUserStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user analytics" });
    }
  });

  // ============================================================================
  // USER MANAGEMENT
  // ============================================================================

  app.get("/api/users", async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch users" });
    }
  });

  app.get("/api/users/top", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const users = await storage.getTopUsers(limit);
      res.json(users);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch top users" });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  app.get("/api/users/uuid/:uuid", async (req, res) => {
    try {
      const user = await storage.getUserByUUID(req.params.uuid);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });

  app.post("/api/users", async (req, res) => {
    try {
      const parsed = insertProxyUserSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }

      // Check if UUID already exists
      const existing = await storage.getUserByUUID(parsed.data.uuid);
      if (existing) {
        return res.status(409).json({ error: "User with this UUID already exists" });
      }

      const user = await storage.createUser(parsed.data);
      res.status(201).json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to create user" });
    }
  });

  app.patch("/api/users/:id", async (req, res) => {
    try {
      const updates = req.body;
      const user = await storage.updateUser(req.params.id, updates);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to update user" });
    }
  });

  app.delete("/api/users/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteUser(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "User not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete user" });
    }
  });

  // ============================================================================
  // PROXY MANAGEMENT
  // ============================================================================

  app.get("/api/proxies", async (req, res) => {
    try {
      const proxies = await storage.getAllProxies();
      res.json(proxies);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch proxies" });
    }
  });

  app.get("/api/proxies/:id", async (req, res) => {
    try {
      const proxy = await storage.getProxy(req.params.id);
      if (!proxy) {
        return res.status(404).json({ error: "Proxy not found" });
      }
      res.json(proxy);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch proxy" });
    }
  });

  app.post("/api/proxies", async (req, res) => {
    try {
      const parsed = insertProxyEndpointSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }
      const proxy = await storage.createProxy(parsed.data);
      res.status(201).json(proxy);
    } catch (error) {
      res.status(500).json({ error: "Failed to create proxy" });
    }
  });

  app.patch("/api/proxies/:id", async (req, res) => {
    try {
      const updates = req.body;
      const proxy = await storage.updateProxy(req.params.id, updates);
      if (!proxy) {
        return res.status(404).json({ error: "Proxy not found" });
      }
      res.json(proxy);
    } catch (error) {
      res.status(500).json({ error: "Failed to update proxy" });
    }
  });

  app.delete("/api/proxies/:id", async (req, res) => {
    try {
      const deleted = await storage.deleteProxy(req.params.id);
      if (!deleted) {
        return res.status(404).json({ error: "Proxy not found" });
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: "Failed to delete proxy" });
    }
  });

  app.post("/api/proxies/:id/test", async (req, res) => {
    try {
      const result = await storage.testProxy(req.params.id);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Failed to test proxy" });
    }
  });

  app.post("/api/proxies/:id/set-primary", async (req, res) => {
    try {
      const success = await storage.setPrimaryProxy(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Proxy not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to set primary proxy" });
    }
  });

  // ============================================================================
  // CONNECTION LOGS
  // ============================================================================

  app.get("/api/connections", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 100;
      const logs = await storage.getConnectionLogs(limit);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch connection logs" });
    }
  });

  app.get("/api/connections/recent", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const logs = await storage.getRecentConnections(limit);
      res.json(logs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch recent connections" });
    }
  });

  // ============================================================================
  // SECURITY
  // ============================================================================

  app.get("/api/security/events", async (req, res) => {
    try {
      const events = await storage.getSecurityEvents();
      res.json(events);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch security events" });
    }
  });

  app.post("/api/security/events", async (req, res) => {
    try {
      const parsed = insertSecurityEventSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: parsed.error.message });
      }
      const event = await storage.createSecurityEvent(parsed.data);
      res.status(201).json(event);
    } catch (error) {
      res.status(500).json({ error: "Failed to create security event" });
    }
  });

  app.post("/api/security/events/:id/resolve", async (req, res) => {
    try {
      const success = await storage.resolveSecurityEvent(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Event not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to resolve event" });
    }
  });

  // ============================================================================
  // SETTINGS
  // ============================================================================

  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await storage.getAllSettings();
      
      // Transform to match frontend expected format
      const transformed = {
        defaultTrafficLimit: parseInt(settings.defaultTrafficLimit) || 10,
        defaultTrafficUnit: settings.defaultTrafficUnit || "GB",
        defaultExpirationDays: parseInt(settings.defaultExpirationDays) || 30,
        defaultMaxConnections: parseInt(settings.defaultMaxConnections) || 3,
        rateLimitEnabled: settings.rateLimitEnabled === "true",
        rateLimitRequests: parseInt(settings.rateLimitRequests) || 20,
        rateLimitWindow: parseInt(settings.rateLimitWindow) || 60,
        scamalyticsEnabled: settings.scamalyticsEnabled === "true",
        scamalyticsThreshold: parseInt(settings.scamalyticsThreshold) || 50,
        totpEnabled: settings.totpEnabled === "true",
        healthCheckInterval: parseInt(settings.healthCheckInterval) || 300,
        autoSwitchEnabled: settings.autoSwitchEnabled === "true",
        notificationsEnabled: settings.notificationsEnabled === "true",
        emailNotifications: settings.emailNotifications === "true",
        telegramNotifications: settings.telegramNotifications === "true",
      };
      
      res.json(transformed);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.put("/api/settings", async (req, res) => {
    try {
      const settings = req.body;
      
      // Save each setting
      for (const [key, value] of Object.entries(settings)) {
        await storage.setSetting(key, String(value));
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to save settings" });
    }
  });

  return httpServer;
}
