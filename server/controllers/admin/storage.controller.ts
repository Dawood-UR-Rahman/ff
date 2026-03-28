import type { Request, Response } from "express";
import { StorageSettings, Mailbox, Message, Log, NewsletterSubscriber } from "../../models/index";
import { storageSettingsSchema } from "@shared/schema";

export async function getStorageSettings(req: Request, res: Response) {
  try {
    let settings = await StorageSettings.findOne();
    if (!settings) settings = await StorageSettings.create({});
    const emailCount = await Mailbox.countDocuments();
    const messageCount = await Message.countDocuments();
    res.json({ ...settings.toObject(), currentEmailCount: emailCount, currentMessageCount: messageCount });
  } catch {
    res.json({ autoDeleteEnabled: true, autoDeleteDays: 7, maxStorageEmails: 10000, maxStorageMessages: 50000 });
  }
}

export async function updateStorageSettings(req: Request, res: Response) {
  try {
    const parsed = storageSettingsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid settings" });
    }
    let settings = await StorageSettings.findOne();
    if (settings) {
      settings = await StorageSettings.findByIdAndUpdate(settings._id, parsed.data, { new: true });
    } else {
      settings = await StorageSettings.create(parsed.data);
    }
    await Log.create({ action: "Storage settings updated", level: "info" });
    res.json(settings);
  } catch (error) {
    console.error("Update storage settings error:", error);
    res.status(500).json({ message: "Failed to update settings" });
  }
}

export async function cleanupStorage(req: Request, res: Response) {
  try {
    const deletedMessages = await Message.deleteMany({});
    const deletedMailboxes = await Mailbox.deleteMany({});
    await Log.create({
      action: "Manual storage cleanup",
      details: `Deleted ${deletedMailboxes.deletedCount} mailboxes and ${deletedMessages.deletedCount} messages`,
      level: "warning",
    });
    res.json({
      message: "Cleanup completed",
      deletedMailboxes: deletedMailboxes.deletedCount,
      deletedMessages: deletedMessages.deletedCount,
    });
  } catch (error) {
    console.error("Storage cleanup error:", error);
    res.status(500).json({ message: "Failed to cleanup storage" });
  }
}

export async function getAllNewsletterSubscribers(req: Request, res: Response) {
  try {
    const subscribers = await NewsletterSubscriber.find().sort({ createdAt: -1 });
    res.json(subscribers);
  } catch (error) {
    console.error("Get newsletter subscribers error:", error);
    res.json([]);
  }
}

export async function deleteNewsletterSubscriber(req: Request, res: Response) {
  try {
    await NewsletterSubscriber.findByIdAndDelete(req.params.id);
    res.json({ message: "Subscriber deleted" });
  } catch (error) {
    console.error("Delete newsletter subscriber error:", error);
    res.status(500).json({ message: "Failed to delete subscriber" });
  }
}
