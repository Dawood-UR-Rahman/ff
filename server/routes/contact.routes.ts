import { Router } from "express";
import * as contacts from "../controllers/admin/contacts.controller";

const router = Router();

router.post("/", contacts.submitContact);

export default router;
