import express from "express";
import { protect } from "../middleware/auth.js";
import { searchUsers } from "../controllers/userController.js";

const router = express.Router();
router.use(protect);
router.get("/search", searchUsers);

export default router;
