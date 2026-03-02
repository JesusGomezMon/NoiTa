import express from "express";
import { protect } from "../middleware/auth.js";
import { getStatistics } from "../controllers/statisticsController.js";

const router = express.Router();
router.use(protect);
router.get("/", getStatistics);

export default router;
