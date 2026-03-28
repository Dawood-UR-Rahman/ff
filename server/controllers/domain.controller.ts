import type { Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { Domain, Notification, Log } from "../models/index";
import type { AuthRequest } from "../middleware/auth";
import { insertDomainSchema } from "@shared/schema";

export async function getPublicDomains(req: AuthRequest, res: Response) {
  try {
    const userId = req.user?._id;

    const query: any = {
      isActive: true,
      $or: userId
        ? [{ type: "system" }, { type: "custom", isVerified: true, userId }]
        : [{ type: "system" }],
    };

    const domains = await Domain.find(query).select("-__v").sort({ type: 1, name: 1 });
    res.json(domains);
  } catch (error) {
    console.error("Get domains error:", error);
    res.json([]);
  }
}

export async function addUserDomain(req: AuthRequest, res: Response) {
  try {
    const parsed = insertDomainSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid domain format" });
    }

    const { name } = parsed.data;

    const existingDomain = await Domain.findOne({ name: name.toLowerCase() });
    if (existingDomain) {
      return res.status(400).json({ message: "Domain already exists" });
    }

    const verificationTxt = `tempmail-verify=${uuidv4()}`;

    const domain = await Domain.create({
      name: name.toLowerCase(),
      type: "custom",
      userId: req.user!._id,
      verificationTxt,
      dnsStatus: "pending",
    });

    await Log.create({
      action: "Domain added",
      userId: req.user!._id,
      details: `Domain ${name} added`,
      level: "info",
    });

    res.status(201).json(domain);
  } catch (error) {
    console.error("Add domain error:", error);
    res.status(500).json({ message: "Failed to add domain" });
  }
}

export async function getDomainStatus(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const domain = await Domain.findById(id);

    if (!domain) {
      return res.status(404).json({ message: "Domain not found" });
    }

    res.json({ isVerified: domain.isVerified, dnsStatus: domain.dnsStatus });
  } catch (error) {
    console.error("Get domain status error:", error);
    res.status(500).json({ message: "Failed to get domain status" });
  }
}

export async function deleteUserDomain(req: AuthRequest, res: Response) {
  try {
    const { id } = req.params;
    const domain = await Domain.findById(id);

    if (!domain) {
      return res.status(404).json({ message: "Domain not found" });
    }

    if (domain.userId?.toString() !== req.user!._id && req.user!.role !== "admin") {
      return res.status(403).json({ message: "Not authorized" });
    }

    await Domain.findByIdAndDelete(id);
    res.json({ message: "Domain deleted" });
  } catch (error) {
    console.error("Delete domain error:", error);
    res.status(500).json({ message: "Failed to delete domain" });
  }
}

export async function getUserDomains(req: AuthRequest, res: Response) {
  try {
    const domains = await Domain.find({ userId: req.user!._id });
    res.json(domains);
  } catch (error) {
    console.error("Get user domains error:", error);
    res.json([]);
  }
}

export async function getUserNotifications(req: AuthRequest, res: Response) {
  try {
    const notifications = await Notification.find({
      $or: [{ userId: req.user!._id }, { isGlobal: true }],
    })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(notifications);
  } catch (error) {
    console.error("Get notifications error:", error);
    res.json([]);
  }
}
