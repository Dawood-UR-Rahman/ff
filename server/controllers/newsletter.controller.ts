import type { Request, Response } from "express";
import { NewsletterSubscriber } from "../models/index";
import { sendNewsletterConfirmation } from "../services/email";
import { newsletterSubscriberSchema } from "@shared/schema";

export async function subscribe(req: Request, res: Response) {
  try {
    const parsed = newsletterSubscriberSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid email address" });
    }

    const email = parsed.data.email.toLowerCase();
    const existingSubscriber = await NewsletterSubscriber.findOne({ email });

    if (existingSubscriber) {
      if (existingSubscriber.isActive) {
        return res.status(400).json({ message: "Email already subscribed" });
      }
      await NewsletterSubscriber.findByIdAndUpdate(existingSubscriber._id, { isActive: true });
      sendNewsletterConfirmation(email).catch((err) =>
        console.error("Failed to send newsletter confirmation:", err)
      );
      return res.json({ message: "Subscription reactivated successfully" });
    }

    await NewsletterSubscriber.create({ email, isActive: true });
    sendNewsletterConfirmation(email).catch((err) =>
      console.error("Failed to send newsletter confirmation:", err)
    );
    res.status(201).json({ message: "Successfully subscribed to newsletter" });
  } catch (error) {
    console.error("Newsletter subscribe error:", error);
    res.status(500).json({ message: "Failed to subscribe" });
  }
}

export async function unsubscribe(req: Request, res: Response) {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Email is required" });
    }
    await NewsletterSubscriber.findOneAndUpdate({ email: email.toLowerCase() }, { isActive: false });
    res.json({ message: "Successfully unsubscribed" });
  } catch (error) {
    console.error("Newsletter unsubscribe error:", error);
    res.status(500).json({ message: "Failed to unsubscribe" });
  }
}
