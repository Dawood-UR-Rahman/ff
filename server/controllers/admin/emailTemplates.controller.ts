import type { Request, Response } from "express";
import { EmailTemplate, Log } from "../../models/index";
import { emailTemplateSchema } from "@shared/schema";

export async function getAllTemplates(req: Request, res: Response) {
  try {
    const templates = await EmailTemplate.find().sort({ type: 1 });
    res.json(templates);
  } catch (error) {
    console.error("Get email templates error:", error);
    res.json([]);
  }
}

export async function getTemplate(req: Request, res: Response) {
  try {
    const template = await EmailTemplate.findById(req.params.id);
    if (!template) {
      return res.status(404).json({ message: "Template not found" });
    }
    res.json(template);
  } catch (error) {
    console.error("Get email template error:", error);
    res.status(500).json({ message: "Failed to get template" });
  }
}

export async function createTemplate(req: Request, res: Response) {
  try {
    const parsed = emailTemplateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid template", errors: parsed.error.flatten() });
    }
    const template = await EmailTemplate.create(parsed.data);
    await Log.create({ action: "Email template created", details: parsed.data.name, level: "info" });
    res.status(201).json(template);
  } catch (error) {
    console.error("Create email template error:", error);
    res.status(500).json({ message: "Failed to create template" });
  }
}

export async function updateTemplate(req: Request, res: Response) {
  try {
    const parsed = emailTemplateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid template", errors: parsed.error.flatten() });
    }
    const template = await EmailTemplate.findByIdAndUpdate(req.params.id, parsed.data, { new: true });
    if (!template) {
      return res.status(404).json({ message: "Template not found" });
    }
    await Log.create({ action: "Email template updated", details: template.name, level: "info" });
    res.json(template);
  } catch (error) {
    console.error("Update email template error:", error);
    res.status(500).json({ message: "Failed to update template" });
  }
}

export async function deleteTemplate(req: Request, res: Response) {
  try {
    const template = await EmailTemplate.findByIdAndDelete(req.params.id);
    if (template) {
      await Log.create({ action: "Email template deleted", details: template.name, level: "info" });
    }
    res.json({ message: "Template deleted" });
  } catch (error) {
    console.error("Delete email template error:", error);
    res.status(500).json({ message: "Failed to delete template" });
  }
}
