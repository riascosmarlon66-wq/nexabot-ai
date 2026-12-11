import { Router } from "express";
import {
  getWebEntry,
  postWebEntryChat
} from "../controllers/web-entry.controller.js";

const router = Router();

router.get("/:token", getWebEntry);
router.post("/chat/message", postWebEntryChat);

export default router;
