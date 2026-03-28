import { Router } from "express";
import * as mailbox from "../controllers/mailbox.controller";
import { optionalAuthMiddleware } from "../middleware/auth";

const router = Router();

router.post("/mailbox/create", optionalAuthMiddleware as any, mailbox.createMailbox as any);
router.get("/messages", mailbox.getMessages);
router.delete("/messages/:id", mailbox.deleteMessage);
router.delete("/mailbox/delete", mailbox.deleteMailbox);

export default router;
