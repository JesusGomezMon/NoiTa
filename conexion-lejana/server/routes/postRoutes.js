import express from "express";
import { protect } from "../middleware/auth.js";
import {
  getPublicPosts,
  getMyPosts,
  createPost,
  updatePost,
  deletePost,
  likePost,
  commentPost
} from "../controllers/postController.js";

const router = express.Router();
router.get("/public", getPublicPosts);
router.use(protect);
router.get("/", getMyPosts);
router.post("/", createPost);
router.put("/:id", updatePost);
router.delete("/:id", deletePost);
router.post("/:id/like", likePost);
router.post("/:id/comment", commentPost);

export default router;
