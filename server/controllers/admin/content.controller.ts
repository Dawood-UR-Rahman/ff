import type { Request, Response } from "express";
import {
  BlogPost, PageContent, AdSnippet,
  HomepageContent, LandingPageContent, FAQPageContent,
  DomainInstructions, DomainLimits, Log, Notification,
} from "../../models/index";
import {
  insertBlogPostSchema, insertPageContentSchema, insertAdSnippetSchema,
  homepageContentSchema, landingPageContentSchema, faqPageContentSchema,
  domainInstructionsSchema, domainLimitsSchema,
} from "@shared/schema";

// ─── Blog ─────────────────────────────────────────────────────────────────────

export async function getAllBlogPosts(req: Request, res: Response) {
  try {
    const posts = await BlogPost.find().sort({ createdAt: -1 });
    res.json(posts);
  } catch { res.json([]); }
}

export async function createBlogPost(req: Request, res: Response) {
  try {
    const parsed = insertBlogPostSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid blog post", errors: parsed.error.flatten() });
    }
    const post = await BlogPost.create({ ...parsed.data, author: "Admin" });
    res.status(201).json(post);
  } catch (error) {
    console.error("Create blog post error:", error);
    res.status(500).json({ message: "Failed to create blog post" });
  }
}

export async function updateBlogPost(req: Request, res: Response) {
  try {
    const post = await BlogPost.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!post) return res.status(404).json({ message: "Post not found" });
    res.json(post);
  } catch (error) {
    console.error("Update blog post error:", error);
    res.status(500).json({ message: "Failed to update blog post" });
  }
}

export async function deleteBlogPost(req: Request, res: Response) {
  try {
    await BlogPost.findByIdAndDelete(req.params.id);
    res.json({ message: "Post deleted" });
  } catch { res.status(500).json({ message: "Failed to delete blog post" }); }
}

// ─── Pages ────────────────────────────────────────────────────────────────────

export async function getAllPages(req: Request, res: Response) {
  try {
    const pages = await PageContent.find();
    res.json(pages);
  } catch { res.json([]); }
}

export async function updatePage(req: Request, res: Response) {
  try {
    const parsed = insertPageContentSchema.safeParse({ slug: req.params.slug, ...req.body });
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid page content", errors: parsed.error.flatten() });
    }
    const page = await PageContent.findOneAndUpdate({ slug: req.params.slug }, parsed.data, { upsert: true, new: true });
    res.json(page);
  } catch (error) {
    console.error("Update page error:", error);
    res.status(500).json({ message: "Failed to update page" });
  }
}

// ─── Ads ──────────────────────────────────────────────────────────────────────

export async function getAllAds(req: Request, res: Response) {
  try {
    const ads = await AdSnippet.find();
    res.json(ads);
  } catch { res.json([]); }
}

export async function createAd(req: Request, res: Response) {
  try {
    const parsed = insertAdSnippetSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid ad snippet", errors: parsed.error.flatten() });
    }
    const ad = await AdSnippet.create(parsed.data);
    res.status(201).json(ad);
  } catch (error) {
    console.error("Create ad error:", error);
    res.status(500).json({ message: "Failed to create ad" });
  }
}

export async function updateAd(req: Request, res: Response) {
  try {
    const ad = await AdSnippet.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!ad) return res.status(404).json({ message: "Ad not found" });
    res.json(ad);
  } catch { res.status(500).json({ message: "Failed to update ad" }); }
}

export async function deleteAd(req: Request, res: Response) {
  try {
    await AdSnippet.findByIdAndDelete(req.params.id);
    res.json({ message: "Ad deleted" });
  } catch { res.status(500).json({ message: "Failed to delete ad" }); }
}

// ─── Homepage ─────────────────────────────────────────────────────────────────

export async function getAdminHomepageContent(req: Request, res: Response) {
  try {
    const content = await HomepageContent.findOne();
    res.json(content || {});
  } catch { res.json({}); }
}

export async function updateHomepageContent(req: Request, res: Response) {
  try {
    const content = await HomepageContent.findOneAndUpdate({}, req.body, { upsert: true, new: true });
    await Log.create({ action: "Homepage content updated", level: "info" });
    res.json(content);
  } catch (error) {
    console.error("Update homepage content error:", error);
    res.status(500).json({ message: "Failed to update homepage content" });
  }
}

// ─── Landing Pages ────────────────────────────────────────────────────────────

export async function getAllLandingPageContent(req: Request, res: Response) {
  try {
    const contents = await LandingPageContent.find();
    res.json(contents);
  } catch { res.json([]); }
}

export async function updateLandingPageContent(req: Request, res: Response) {
  try {
    const { slug } = req.params;
    const content = await LandingPageContent.findOneAndUpdate({ slug }, req.body, { upsert: true, new: true });
    await Log.create({ action: `Landing page content updated: ${slug}`, level: "info" });
    res.json(content);
  } catch (error) {
    console.error("Update landing page content error:", error);
    res.status(500).json({ message: "Failed to update landing page content" });
  }
}

// ─── FAQ Page ─────────────────────────────────────────────────────────────────

export async function getAdminFaqPageContent(req: Request, res: Response) {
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
  } catch { res.status(500).json({ message: "Failed to fetch FAQ content" }); }
}

export async function updateFaqPageContent(req: Request, res: Response) {
  try {
    const validatedData = faqPageContentSchema.parse(req.body);
    const content = await FAQPageContent.findOneAndUpdate(
      { slug: "faq" },
      { ...validatedData, slug: "faq" },
      { upsert: true, new: true }
    );
    await Log.create({ action: "FAQ page content updated", level: "info" });
    res.json(content);
  } catch (error) {
    console.error("Update FAQ page content error:", error);
    res.status(500).json({ message: "Failed to update FAQ page content" });
  }
}

// ─── Domain Instructions ──────────────────────────────────────────────────────

export async function updateDomainInstructions(req: Request, res: Response) {
  try {
    const parsed = domainInstructionsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid data" });
    }
    let instructions = await DomainInstructions.findOne();
    if (instructions) {
      instructions = await DomainInstructions.findByIdAndUpdate(instructions._id, parsed.data, { new: true });
    } else {
      instructions = await DomainInstructions.create(parsed.data);
    }
    await Log.create({ action: "Domain instructions updated", level: "info" });
    res.json(instructions);
  } catch (error) {
    console.error("Update domain instructions error:", error);
    res.status(500).json({ message: "Failed to update instructions" });
  }
}

// ─── Domain Limits ────────────────────────────────────────────────────────────

export async function getAdminDomainLimits(req: Request, res: Response) {
  try {
    let limits = await DomainLimits.findOne();
    if (!limits) limits = await DomainLimits.create({});
    res.json(limits);
  } catch {
    res.json({ maxFreeCustomDomains: 1, limitMessage: "Please purchase a plan to add more custom domains." });
  }
}

export async function updateDomainLimits(req: Request, res: Response) {
  try {
    const parsed = domainLimitsSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ message: "Invalid settings" });
    }
    let limits = await DomainLimits.findOne();
    if (limits) {
      limits = await DomainLimits.findByIdAndUpdate(limits._id, parsed.data, { new: true });
    } else {
      limits = await DomainLimits.create(parsed.data);
    }
    await Log.create({ action: "Domain limits updated", level: "info" });
    res.json(limits);
  } catch (error) {
    console.error("Update domain limits error:", error);
    res.status(500).json({ message: "Failed to update limits" });
  }
}

// ─── Notifications ────────────────────────────────────────────────────────────

export async function createNotification(req: Request, res: Response) {
  try {
    const { title, message, type, userId, isGlobal } = req.body;
    const notification = await Notification.create({
      title,
      message,
      type: type || "info",
      userId,
      isGlobal: isGlobal || false,
    });
    res.status(201).json(notification);
  } catch (error) {
    console.error("Create notification error:", error);
    res.status(500).json({ message: "Failed to create notification" });
  }
}
