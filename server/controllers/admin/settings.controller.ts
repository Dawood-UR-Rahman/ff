import type { Request, Response } from "express";
import { ImapSettings, SmtpSettings, AppSettings, SiteSettings, Log } from "../../models/index";
import { testSmtpConnection, sendTestEmail } from "../../services/email";
import { imapSettingsSchema, smtpSettingsSchema, appSettingsSchema, siteSettingsSchema } from "@shared/schema";

export async function saveImapSettings(req: Request, res: Response) {
  try {
    const parsed = imapSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid IMAP settings" });
    }
    await ImapSettings.deleteMany({});
    const settings = await ImapSettings.create(parsed.data);
    await Log.create({ action: "IMAP settings updated", details: `Host: ${parsed.data.host}`, level: "info" });
    res.json(settings);
  } catch (error) {
    console.error("Save IMAP settings error:", error);
    res.status(500).json({ message: "Failed to save IMAP settings" });
  }
}

export async function saveSmtpSettings(req: Request, res: Response) {
  try {
    const parsed = smtpSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid SMTP settings" });
    }
    await SmtpSettings.deleteMany({});
    const settings = await SmtpSettings.create(parsed.data);
    await Log.create({ action: "SMTP settings updated", details: `Host: ${parsed.data.host}`, level: "info" });
    res.json(settings);
  } catch (error) {
    console.error("Save SMTP settings error:", error);
    res.status(500).json({ message: "Failed to save SMTP settings" });
  }
}

export async function testSmtp(req: Request, res: Response) {
  try {
    const success = await testSmtpConnection();
    if (success) {
      res.json({ message: "SMTP connection successful" });
    } else {
      res.status(400).json({ message: "SMTP connection failed" });
    }
  } catch {
    res.status(500).json({ message: "SMTP test failed" });
  }
}

export async function sendTestEmailHandler(req: Request, res: Response) {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Email address is required" });
    }
    const success = await sendTestEmail(email);
    if (success) {
      res.json({ message: "Test email sent successfully" });
    } else {
      res.status(400).json({ message: "Failed to send test email" });
    }
  } catch (error) {
    console.error("Send test email error:", error);
    res.status(500).json({ message: "Failed to send test email" });
  }
}

export async function getAppSettings(req: Request, res: Response) {
  try {
    const settings = await AppSettings.findOne();
    res.json(settings || { defaultRetentionDays: 5, emailSyncIntervalSeconds: 10, soundNotificationsEnabled: true });
  } catch {
    res.json({ defaultRetentionDays: 5, emailSyncIntervalSeconds: 10, soundNotificationsEnabled: true });
  }
}

export async function updateAppSettings(req: Request, res: Response) {
  try {
    const parsed = appSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid settings", errors: parsed.error.flatten() });
    }
    const settings = await AppSettings.findOneAndUpdate({}, parsed.data, { upsert: true, new: true });
    res.json(settings);
  } catch (error) {
    console.error("Update settings error:", error);
    res.status(500).json({ message: "Failed to update settings" });
  }
}

export async function getAdminSiteSettings(req: Request, res: Response) {
  try {
    const settings = await SiteSettings.findOne();
    res.json(settings || { siteName: "TempMail", siteLogo: "", defaultMetaTitle: "", defaultMetaDescription: "" });
  } catch {
    res.json({ siteName: "TempMail", siteLogo: "", defaultMetaTitle: "", defaultMetaDescription: "" });
  }
}

export async function updateSiteSettings(req: Request, res: Response) {
  try {
    const parsed = siteSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid settings", errors: parsed.error.flatten() });
    }
    const settings = await SiteSettings.findOneAndUpdate({}, parsed.data, { upsert: true, new: true });
    await Log.create({ action: "Site settings updated", level: "info" });
    res.json(settings);
  } catch (error) {
    console.error("Update site settings error:", error);
    res.status(500).json({ message: "Failed to update site settings" });
  }
}
