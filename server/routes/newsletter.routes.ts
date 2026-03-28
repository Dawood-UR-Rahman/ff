import { Router } from "express";
import * as newsletter from "../controllers/newsletter.controller";

const router = Router();

router.post("/newsletter/subscribe", newsletter.subscribe);
router.post("/newsletter/unsubscribe", newsletter.unsubscribe);

export default router;
