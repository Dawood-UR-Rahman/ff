import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { authMiddleware, adminMiddleware } from "../middleware/auth";
import type { AuthRequest } from "../middleware/auth";
import type { Response } from "express";
import * as users from "../controllers/admin/users.controller";
import * as domains from "../controllers/admin/domains.controller";
import * as settings from "../controllers/admin/settings.controller";
import * as content from "../controllers/admin/content.controller";
import * as contacts from "../controllers/admin/contacts.controller";
import * as emailTemplates from "../controllers/admin/emailTemplates.controller";
import * as storage from "../controllers/admin/storage.controller";
import * as logs from "../controllers/admin/logs.controller";

const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadsDir),
    filename: (_req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    if (allowed.test(path.extname(file.originalname).toLowerCase()) && allowed.test(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"));
    }
  },
});

const router = Router();

router.use(authMiddleware as any, adminMiddleware as any);

// ─── Image Upload ─────────────────────────────────────────────────────────────
router.post("/upload", upload.single("image"), (req: AuthRequest, res: Response) => {
  if (!req.file) return res.status(400).json({ message: "No file uploaded" });
  res.json({ url: `/uploads/${req.file.filename}` });
});

// ─── Users ────────────────────────────────────────────────────────────────────
router.get("/users", users.getAllUsers);
router.put("/users/:id", users.updateUser);
router.delete("/users/:id", users.deleteUser as any);
router.post("/users/:id/toggle", users.toggleUser);
router.post("/users/:id/login-as", users.loginAsUser);

// ─── Domains ─────────────────────────────────────────────────────────────────
router.get("/domains", domains.getAllDomains);
router.post("/domains", domains.createDomain);
router.delete("/domains/:id", domains.deleteDomain);
router.post("/domains/:id/approve", domains.approveDomain);
router.put("/domains/:id/default", domains.setDefaultDomain);
router.put("/domains/:id/retention", domains.updateRetention);

// ─── Settings: IMAP / SMTP / App / Site ─────────────────────────────────────
router.post("/settings/imap", settings.saveImapSettings);
router.post("/settings/smtp", settings.saveSmtpSettings);
router.post("/test/smtp", settings.testSmtp);
router.post("/test/smtp/send", settings.sendTestEmailHandler);
router.get("/settings", settings.getAppSettings);
router.put("/settings", settings.updateAppSettings);
router.get("/site-settings", settings.getAdminSiteSettings);
router.put("/site-settings", settings.updateSiteSettings);

// ─── Blog ─────────────────────────────────────────────────────────────────────
router.get("/blog", content.getAllBlogPosts);
router.post("/blog", content.createBlogPost);
router.put("/blog/:id", content.updateBlogPost);
router.delete("/blog/:id", content.deleteBlogPost);

// ─── Pages ────────────────────────────────────────────────────────────────────
router.get("/pages", content.getAllPages);
router.put("/pages/:slug", content.updatePage);

// ─── Ads ──────────────────────────────────────────────────────────────────────
router.get("/ads", content.getAllAds);
router.post("/ads", content.createAd);
router.put("/ads/:id", content.updateAd);
router.delete("/ads/:id", content.deleteAd);

// ─── Homepage Content ─────────────────────────────────────────────────────────
router.get("/homepage-content", content.getAdminHomepageContent);
router.put("/homepage-content", content.updateHomepageContent);

// ─── Landing Page Content ─────────────────────────────────────────────────────
router.get("/landing-page-content", content.getAllLandingPageContent);
router.put("/landing-page-content/:slug", content.updateLandingPageContent);

// ─── FAQ Page Content ─────────────────────────────────────────────────────────
router.get("/faq-page-content", content.getAdminFaqPageContent);
router.put("/faq-page-content", content.updateFaqPageContent);

// ─── Domain Instructions ──────────────────────────────────────────────────────
router.put("/domain-instructions", content.updateDomainInstructions);

// ─── Domain Limits ────────────────────────────────────────────────────────────
router.get("/domain-limits", content.getAdminDomainLimits);
router.put("/domain-limits", content.updateDomainLimits);

// ─── Notifications ────────────────────────────────────────────────────────────
router.post("/notifications", content.createNotification);

// ─── Contacts ─────────────────────────────────────────────────────────────────
router.get("/contacts", contacts.getAllContacts);
router.put("/contacts/:id/read", contacts.markContactRead);
router.delete("/contacts/:id", contacts.deleteContact);
router.get("/contacts/export", contacts.exportContacts);

// ─── Email Templates ─────────────────────────────────────────────────────────
router.get("/email-templates", emailTemplates.getAllTemplates);
router.get("/email-templates/:id", emailTemplates.getTemplate);
router.post("/email-templates", emailTemplates.createTemplate);
router.put("/email-templates/:id", emailTemplates.updateTemplate);
router.delete("/email-templates/:id", emailTemplates.deleteTemplate);

// ─── Storage ──────────────────────────────────────────────────────────────────
router.get("/storage-settings", storage.getStorageSettings);
router.put("/storage-settings", storage.updateStorageSettings);
router.post("/storage/cleanup", storage.cleanupStorage);
router.get("/newsletter-subscribers", storage.getAllNewsletterSubscribers);
router.delete("/newsletter-subscribers/:id", storage.deleteNewsletterSubscriber);

// ─── Logs ─────────────────────────────────────────────────────────────────────
router.get("/logs", logs.getLogs);

export default router;
