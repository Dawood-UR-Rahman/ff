import type { Request, Response } from "express";
import { Domain, Log } from "../../models/index";
import { insertDomainSchema } from "@shared/schema";

export async function getAllDomains(req: Request, res: Response) {
  try {
    const domains = await Domain.find().sort({ createdAt: -1 });
    res.json(domains);
  } catch (error) {
    console.error("Get all domains error:", error);
    res.json([]);
  }
}

export async function createDomain(req: Request, res: Response) {
  try {
    const parsed = insertDomainSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid domain", errors: parsed.error.flatten() });
    }

    const existing = await Domain.findOne({ name: parsed.data.name });
    if (existing) {
      return res.status(400).json({ message: "Domain already exists" });
    }

    const domain = await Domain.create({
      name: parsed.data.name,
      type: "system",
      isVerified: true,
      isActive: true,
      isDefault: false,
      retentionDays: 5,
    });

    await Log.create({ action: "Domain created", details: parsed.data.name, level: "info" });
    res.status(201).json(domain);
  } catch (error) {
    console.error("Create domain error:", error);
    res.status(500).json({ message: "Failed to create domain" });
  }
}

export async function deleteDomain(req: Request, res: Response) {
  try {
    const domain = await Domain.findById(req.params.id);
    if (!domain) {
      return res.status(404).json({ message: "Domain not found" });
    }
    if (domain.isDefault) {
      return res.status(400).json({ message: "Cannot delete default domain" });
    }
    await Domain.findByIdAndDelete(req.params.id);
    await Log.create({ action: "Domain deleted", details: domain.name, level: "info" });
    res.json({ message: "Domain deleted" });
  } catch (error) {
    console.error("Delete domain error:", error);
    res.status(500).json({ message: "Failed to delete domain" });
  }
}

export async function approveDomain(req: Request, res: Response) {
  try {
    await Domain.findByIdAndUpdate(req.params.id, { isVerified: true, dnsStatus: "verified" });
    res.json({ message: "Domain approved" });
  } catch (error) {
    console.error("Approve domain error:", error);
    res.status(500).json({ message: "Failed to approve domain" });
  }
}

export async function setDefaultDomain(req: Request, res: Response) {
  try {
    await Domain.updateMany({}, { isDefault: false });
    const domain = await Domain.findByIdAndUpdate(req.params.id, { isDefault: true }, { new: true });
    if (!domain) {
      return res.status(404).json({ message: "Domain not found" });
    }
    await Log.create({ action: "Default domain changed", details: domain.name, level: "info" });
    res.json(domain);
  } catch (error) {
    console.error("Set default domain error:", error);
    res.status(500).json({ message: "Failed to set default domain" });
  }
}

export async function updateRetention(req: Request, res: Response) {
  try {
    const { retentionDays } = req.body;
    const domain = await Domain.findByIdAndUpdate(req.params.id, { retentionDays }, { new: true });
    if (!domain) {
      return res.status(404).json({ message: "Domain not found" });
    }
    res.json(domain);
  } catch (error) {
    console.error("Update retention error:", error);
    res.status(500).json({ message: "Failed to update retention" });
  }
}
