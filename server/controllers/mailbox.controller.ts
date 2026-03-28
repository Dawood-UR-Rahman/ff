import type { Request, Response } from "express";
import { Mailbox, Message } from "../models/index";
import type { AuthRequest } from "../middleware/auth";

export async function createMailbox(req: AuthRequest, res: Response) {
  try {
    const { email, domain } = req.body;

    if (!email || !domain) {
      return res.status(400).json({ message: "Email and domain are required" });
    }

    const existingMailbox = await Mailbox.findOne({ email: email.toLowerCase() });
    if (existingMailbox) {
      return res.json(existingMailbox);
    }

    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 5);

    const mailbox = await Mailbox.create({
      email: email.toLowerCase(),
      domain,
      userId: req.user?._id,
      isPublic: !req.user,
      expiresAt,
    });

    res.status(201).json(mailbox);
  } catch (error) {
    console.error("Create mailbox error:", error);
    res.status(500).json({ message: "Failed to create mailbox" });
  }
}

export async function getMessages(req: Request, res: Response) {
  try {
    const { email } = req.query;

    if (!email || typeof email !== "string") {
      return res.status(400).json({ message: "Email parameter is required" });
    }

    const messages = await Message.find({ mailboxEmail: email.toLowerCase() })
      .sort({ receivedAt: -1 })
      .limit(50);

    res.json(messages);
  } catch (error) {
    console.error("Get messages error:", error);
    res.json([]);
  }
}

export async function deleteMessage(req: Request, res: Response) {
  try {
    const { id } = req.params;
    await Message.findByIdAndDelete(id);
    res.json({ message: "Message deleted" });
  } catch (error) {
    console.error("Delete message error:", error);
    res.status(500).json({ message: "Failed to delete message" });
  }
}

export async function deleteMailbox(req: Request, res: Response) {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }

    const mailbox = await Mailbox.findOne({ email: email.toLowerCase() });
    if (mailbox) {
      await Message.deleteMany({ mailboxId: mailbox._id });
      await Mailbox.findByIdAndDelete(mailbox._id);
    }

    res.json({ message: "Mailbox deleted" });
  } catch (error) {
    console.error("Delete mailbox error:", error);
    res.status(500).json({ message: "Failed to delete mailbox" });
  }
}
