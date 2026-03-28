import type { Express } from "express";
import { createServer, type Server } from "http";
import express from "express";
import path from "path";
import { connectDB, isDBConnected } from "./db";
import { Domain, AppSettings } from "./models/index";
import { domainAuthMiddleware } from "./middleware/domain-auth";
import { startCronJobs } from "./services/cron";
import { getHealth } from "./controllers/public.controller";

import authRoutes from "./routes/auth.routes";
import mailboxRoutes from "./routes/mailbox.routes";
import domainRoutes from "./routes/domain.routes";
import publicRoutes from "./routes/public.routes";
import newsletterRoutes from "./routes/newsletter.routes";
import adminRoutes from "./routes/admin.routes";
import contactRoutes from "./routes/contact.routes";

const DEFAULT_DOMAINS: string[] = [];

async function seedDefaultDomains(): Promise<void> {
  for (let i = 0; i < DEFAULT_DOMAINS.length; i++) {
    const domainName = DEFAULT_DOMAINS[i];
    await Domain.findOneAndUpdate(
      { name: domainName },
      {
        $setOnInsert: {
          name: domainName,
          type: "system",
          isVerified: true,
          isActive: true,
          isDefault: i === 0,
          retentionDays: 5,
        },
      },
      { upsert: true }
    );
  }

  const hasDefault = await Domain.findOne({ isDefault: true });
  if (!hasDefault) {
    await Domain.findOneAndUpdate({}, { isDefault: true });
  }

  const existingSettings = await AppSettings.findOne();
  if (!existingSettings) {
    await AppSettings.create({
      defaultRetentionDays: 5,
      emailSyncIntervalSeconds: 10,
      soundNotificationsEnabled: true,
    });
  }
}

export async function registerRoutes(httpServer: Server, app: Express): Promise<Server> {
  await connectDB();

  if (isDBConnected()) {
    await seedDefaultDomains();
    startCronJobs();
  }

  app.get("/api/health", getHealth);

  app.use("/api", domainAuthMiddleware as any);

  const uploadsDir = path.join(process.cwd(), "uploads");
  app.use("/uploads", express.static(uploadsDir));

  const wordpressDir = path.join(process.cwd(), "Wordpress");
  app.use("/wordpress", express.static(wordpressDir));

  app.use("/api/auth", authRoutes);
  app.use("/api", mailboxRoutes);
  app.use("/api", domainRoutes);
  app.use("/api", publicRoutes);
  app.use("/api", newsletterRoutes);
  app.use("/api/contact", contactRoutes);
  app.use("/api/admin", adminRoutes);

  return httpServer;
}
