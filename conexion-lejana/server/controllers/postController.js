import Post from "../models/Post.js";
import Couple from "../models/Couple.js";
import User from "../models/User.js";
import { createNotification } from "../utils/notificationService.js";
import { checkAndAssignBadges } from "../utils/badgeService.js";

export const getPublicPosts = async (req, res) => {
  try {
    const posts = await Post.find({ visibility: "public" })
      .populate("coupleId")
      .populate("likes", "name avatar")
      .populate("comments.userId", "name avatar")
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyPosts = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user.coupleId) {
      return res.status(400).json({ message: "Necesitas tener pareja" });
    }
    const posts = await Post.find({ coupleId: user.coupleId })
      .populate("likes", "name avatar")
      .populate("comments.userId", "name avatar")
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createPost = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user.coupleId) {
      return res.status(400).json({ message: "Necesitas tener pareja para publicar" });
    }
    const post = await Post.create({
      ...req.body,
      coupleId: user.coupleId
    });
    await checkAndAssignBadges(user.coupleId);
    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updatePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post no encontrado" });
    const user = await User.findById(req.user._id);
    if (post.coupleId.toString() !== user.coupleId?.toString()) {
      return res.status(403).json({ message: "No autorizado" });
    }
    Object.assign(post, req.body);
    await post.save();
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post no encontrado" });
    const user = await User.findById(req.user._id);
    if (post.coupleId.toString() !== user.coupleId?.toString()) {
      return res.status(403).json({ message: "No autorizado" });
    }
    await post.deleteOne();
    res.json({ message: "Post eliminado" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post no encontrado" });
    const userId = req.user._id.toString();
    const idx = post.likes.findIndex((id) => id.toString() === userId);
    if (idx >= 0) {
      post.likes.splice(idx, 1);
    } else {
      post.likes.push(req.user._id);
      const couple = await Couple.findById(post.coupleId);
      const partnerId = couple.user1.toString() === userId ? couple.user2 : couple.user1;
      await createNotification(partnerId, "post_like", "Tu publicación recibió un like");
    }
    await post.save();
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const commentPost = async (req, res) => {
  try {
    const { content } = req.body;
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post no encontrado" });
    post.comments.push({ userId: req.user._id, content });
    await post.save();
    const populated = await Post.findById(post._id).populate("comments.userId", "name avatar");
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
