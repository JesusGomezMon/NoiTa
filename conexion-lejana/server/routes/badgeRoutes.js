import express from "express";
import { protect } from "../middleware/auth.js";
import { getBadges } from "../controllers/badgeController.js";

const router = express.Router();
router.use(protect);
router.get("/", getBadges);

export default router;
