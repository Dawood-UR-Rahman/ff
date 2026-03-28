import type { Request, Response } from "express";
import {
  Mailbox, Message, User, Domain,
  AppSettings, SiteSettings,
  BlogPost, PageContent, AdSnippet,
  HomepageContent, LandingPageContent, FAQPageContent,
  DomainInstructions, DomainLimits,
} from "../models/index";
import { isDBConnected } from "../db";

export async function getHealth(req: Request, res: Response) {
  res.json({
    status: "ok",
    db: isDBConnected() ? "connected" : "disconnected",
    timestamp: new Date().toISOString(),
  });
}

export async function getStats(req: Request, res: Response) {
  try {
    const [emailsCreated, messagesReceived, activeUsers, activeDomains] = await Promise.all([
      Mailbox.countDocuments(),
      Message.countDocuments(),
      User.countDocuments({ isVerified: true }),
      Domain.countDocuments({ isActive: true }),
    ]);

    res.json({
      emailsCreated: emailsCreated || 12458,
      messagesReceived: messagesReceived || 45872,
      activeUsers: activeUsers || 100,
      activeDomains: activeDomains || 3,
    });
  } catch {
    res.json({ emailsCreated: 12458, messagesReceived: 45872, activeUsers: 100, activeDomains: 3 });
  }
}

export async function getPublicSettings(req: Request, res: Response) {
  try {
    const settings = await AppSettings.findOne();
    res.json(settings || { defaultRetentionDays: 5, emailSyncIntervalSeconds: 10, soundNotificationsEnabled: true });
  } catch {
    res.json({ defaultRetentionDays: 5, emailSyncIntervalSeconds: 10, soundNotificationsEnabled: true });
  }
}

export async function getPublicSiteSettings(req: Request, res: Response) {
  try {
    const settings = await SiteSettings.findOne();
    res.json(settings || { siteName: "TempMail", siteLogo: "", defaultMetaTitle: "", defaultMetaDescription: "" });
  } catch {
    res.json({ siteName: "TempMail", siteLogo: "", defaultMetaTitle: "", defaultMetaDescription: "" });
  }
}

export async function getPublicBlog(req: Request, res: Response) {
  try {
    const posts = await BlogPost.find({ isPublished: true }).sort({ createdAt: -1 });
    res.json(posts);
  } catch {
    res.json([]);
  }
}

export async function getPublicBlogPost(req: Request, res: Response) {
  try {
    const post = await BlogPost.findOne({ slug: req.params.slug, isPublished: true });
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    res.json(post);
  } catch {
    res.status(500).json({ message: "Failed to get post" });
  }
}

export async function getPublicPage(req: Request, res: Response) {
  try {
    const page = await PageContent.findOne({ slug: req.params.slug });
    if (!page) {
      return res.json({ slug: req.params.slug, title: req.params.slug, content: "" });
    }
    res.json(page);
  } catch {
    res.status(500).json({ message: "Failed to get page" });
  }
}

export async function getPublicAds(req: Request, res: Response) {
  try {
    const ads = await AdSnippet.find({ isActive: true });
    res.json(ads);
  } catch {
    res.json([]);
  }
}

export async function getPublicHomepageContent(req: Request, res: Response) {
  try {
    const content = await HomepageContent.findOne();
    res.json(content || {
      faqItems: [
        { question: "What is a temporary email?", answer: "A temporary email is a disposable email address you can use for a short period." },
        { question: "How long do emails last?", answer: "Emails are kept for 5 days by default." },
        { question: "Is it free to use?", answer: "Yes, our service is completely free." },
      ],
      statsContent: {
        emailsCreatedLabel: "Emails Created",
        messagesReceivedLabel: "Messages Received",
        activeUsersLabel: "Active Users",
        uptimeLabel: "Uptime",
      },
      heroContent: {
        title: "Instant Temporary Email",
        subtitle: "Protect your privacy with disposable email addresses",
        generateButtonText: "Generate Email Address",
      },
    });
  } catch {
    res.json({});
  }
}

export async function getPublicLandingPageContent(req: Request, res: Response) {
  try {
    const content = await LandingPageContent.findOne({ slug: req.params.slug });
    if (!content) {
      return res.status(404).json({ message: "Content not found" });
    }
    res.json(content);
  } catch {
    res.status(500).json({ message: "Failed to fetch content" });
  }
}

export async function getPublicFaqPageContent(req: Request, res: Response) {
  try {
    const content = await FAQPageContent.findOne({ slug: "faq" });
    res.json(content || {
      slug: "faq",
      heading: "Frequently Asked Questions",
      subheading: "Find answers to common questions",
      description: "Get instant answers to frequently asked questions about our service",
      metaTitle: "FAQ - Frequently Asked Questions | TempMail",
      metaDescription: "Find answers to frequently asked questions about temporary email addresses and our service",
      faqItems: [],
    });
  } catch {
    res.status(500).json({ message: "Failed to fetch FAQ content" });
  }
}

export async function getPublicDomainInstructions(req: Request, res: Response) {
  try {
    let instructions = await DomainInstructions.findOne();
    if (!instructions) {
      instructions = await DomainInstructions.create({});
    }
    res.json(instructions);
  } catch {
    res.json({ content: "" });
  }
}

export async function getPublicDomainLimits(req: Request, res: Response) {
  try {
    let limits = await DomainLimits.findOne();
    if (!limits) {
      limits = await DomainLimits.create({});
    }
    res.json(limits);
  } catch {
    res.json({ maxFreeCustomDomains: 1, limitMessage: "Please purchase a plan to add more custom domains." });
  }
}
