import type { Request, Response } from "express";
import { ContactSubmission } from "../../models/index";
import { contactSubmissionSchema } from "@shared/schema";
import { sendContactNotification } from "../../services/email";

export async function submitContact(req: Request, res: Response) {
  try {
    const parsed = contactSubmissionSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid submission", errors: parsed.error.flatten() });
    }
    await ContactSubmission.create(parsed.data);
    sendContactNotification({
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
    }).catch((err) => console.error("Failed to send contact notification:", err));
    res.status(201).json({ message: "Message sent successfully" });
  } catch (error) {
    console.error("Contact form error:", error);
    res.status(500).json({ message: "Failed to send message" });
  }
}

export async function getAllContacts(req: Request, res: Response) {
  try {
    const contacts = await ContactSubmission.find().sort({ createdAt: -1 });
    res.json(contacts);
  } catch {
    res.json([]);
  }
}

export async function markContactRead(req: Request, res: Response) {
  try {
    await ContactSubmission.findByIdAndUpdate(req.params.id, { isRead: true });
    res.json({ message: "Marked as read" });
  } catch {
    res.status(500).json({ message: "Failed to update" });
  }
}

export async function deleteContact(req: Request, res: Response) {
  try {
    await ContactSubmission.findByIdAndDelete(req.params.id);
    res.json({ message: "Contact deleted" });
  } catch {
    res.status(500).json({ message: "Failed to delete contact" });
  }
}

export async function exportContacts(req: Request, res: Response) {
  try {
    const contacts = await ContactSubmission.find().sort({ createdAt: -1 });
    const csvHeader = "Name,Email,Subject,Message,Status,Date\n";
    const csvRows = contacts.map((contact) => {
      const date = new Date(contact.createdAt).toISOString().split("T")[0];
      const status = contact.isRead ? "Read" : "Unread";
      const escapedMessage = (contact.message || "").replace(/"/g, '""').replace(/\n/g, " ");
      const escapedSubject = (contact.subject || "").replace(/"/g, '""');
      return `"${contact.name}","${contact.email}","${escapedSubject}","${escapedMessage}","${status}","${date}"`;
    }).join("\n");

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=contacts-export.csv");
    res.send(csvHeader + csvRows);
  } catch (error) {
    console.error("Export contacts error:", error);
    res.status(500).json({ message: "Failed to export contacts" });
  }
}
