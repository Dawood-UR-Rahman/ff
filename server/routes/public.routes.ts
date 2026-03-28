import { Router } from "express";
import * as pub from "../controllers/public.controller";

const router = Router();

router.get("/stats", pub.getStats);
router.get("/settings", pub.getPublicSettings);
router.get("/site-settings", pub.getPublicSiteSettings);
router.get("/blog", pub.getPublicBlog);
router.get("/blog/:slug", pub.getPublicBlogPost);
router.get("/pages/:slug", pub.getPublicPage);
router.get("/ads", pub.getPublicAds);
router.get("/homepage-content", pub.getPublicHomepageContent);
router.get("/landing-page-content/:slug", pub.getPublicLandingPageContent);
router.get("/faq-page-content", pub.getPublicFaqPageContent);
router.get("/domain-instructions", pub.getPublicDomainInstructions);
router.get("/domain-limits", pub.getPublicDomainLimits);

export default router;
