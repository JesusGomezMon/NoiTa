import express from "express";
import { protect } from "../middleware/auth.js";
import { getSurprises, createSurprise, openSurprise } from "../controllers/surpriseController.js";

const router = express.Router();
router.use(protect);
router.get("/", getSurprises);
router.post("/", createSurprise);
router.put("/:id/open", openSurprise);

export default router;
