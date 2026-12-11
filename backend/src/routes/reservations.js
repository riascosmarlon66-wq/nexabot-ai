import { Router } from "express";
import { reservationsController } from "../controllers/reservations.controller.js";

const router = Router();

router.post("/", reservationsController.create);
router.get("/:code", reservationsController.getByCode);

export default router;
