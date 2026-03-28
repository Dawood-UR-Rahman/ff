import { Router } from "express";
import * as domain from "../controllers/domain.controller";
import { authMiddleware, optionalAuthMiddleware } from "../middleware/auth";
import { Domain, DomainLimits } from "../models/index";
import type { AuthRequest } from "../middleware/auth";
import type { Response } from "express";

const router = Router();

router.get("/domains", optionalAuthMiddleware as any, domain.getPublicDomains as any);
router.post("/domain/add", authMiddleware as any, domain.addUserDomain as any);
router.get("/domain/status/:id", authMiddleware as any, domain.getDomainStatus as any);
router.delete("/domain/:id", authMiddleware as any, domain.deleteUserDomain as any);
router.get("/user/domains", authMiddleware as any, domain.getUserDomains as any);
router.get("/user/notifications", authMiddleware as any, domain.getUserNotifications as any);

router.get("/user/domain-count", authMiddleware as any, async (req: AuthRequest, res: Response) => {
  try {
    const count = await Domain.countDocuments({ userId: req.user!._id, type: "custom" });
    const limits = await DomainLimits.findOne();
    const maxAllowed = limits?.maxFreeCustomDomains || 1;
    const limitMessage = limits?.limitMessage || "Please purchase a plan to add more custom domains.";
    res.json({ count, maxAllowed, canAddMore: count < maxAllowed, limitMessage });
  } catch {
    res.json({ count: 0, maxAllowed: 1, canAddMore: true, limitMessage: "" });
  }
});

export default router;
