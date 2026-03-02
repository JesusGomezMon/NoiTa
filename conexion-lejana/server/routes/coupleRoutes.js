import express from "express";
import { protect } from "../middleware/auth.js";
import { requestCouple, acceptCouple, getMyCouple, getPendingRequests } from "../controllers/coupleController.js";

const router = express.Router();
router.use(protect);
router.post("/request", requestCouple);
router.post("/accept", acceptCouple);
router.get("/requests", getPendingRequests);
router.get("/me", getMyCouple);

export default router;
