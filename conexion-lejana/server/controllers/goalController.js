import Goal from "../models/Goal.js";
import Couple from "../models/Couple.js";
import User from "../models/User.js";
import { checkAndAssignBadges } from "../utils/badgeService.js";
import { createNotification } from "../utils/notificationService.js";

export const getGoals = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user.coupleId) {
      return res.status(400).json({ message: "Necesitas tener pareja para ver metas" });
    }
    const goals = await Goal.find({ coupleId: user.coupleId }).sort({ createdAt: -1 });
    res.json(goals);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createGoal = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user.coupleId) {
      return res.status(400).json({ message: "Necesitas tener pareja para crear metas" });
    }
    const goal = await Goal.create({
      ...req.body,
      coupleId: user.coupleId
    });
    res.status(201).json(goal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateGoal = async (req, res) => {
  try {
    const goal = await Goal.findById(req.params.id);
    if (!goal) return res.status(404).json({ message: "Meta no encontrada" });
    const user = await User.findById(req.user._id);
    if (goal.coupleId.toString() !== user.coupleId?.toString()) {
      return res.status(403).json({ message: "No autorizado" });
    }
    const wasAchieved = goal.achieved;
    Object.assign(goal, req.body);
    if (goal.currentAmount >= goal.targetAmount) {
      goal.achieved = true;
    }
    await goal.save();
    if (!wasAchieved && goal.achieved) {
      await checkAndAssignBadges(user.coupleId);
      const couple = await Couple.findById(user.coupleId);
      const partnerId = couple.user1.toString() === req.user._id.toString() ? couple.user2 : couple.user1;
      await createNotification(partnerId, "goal_achieved", `¡Meta lograda: ${goal.title}!`);
    }
    res.json(goal);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteGoal = async (req, res) => {
  try {
    const goal = await Goal.findById(req.params.id);
    if (!goal) return res.status(404).json({ message: "Meta no encontrada" });
    const user = await User.findById(req.user._id);
    if (goal.coupleId.toString() !== user.coupleId?.toString()) {
      return res.status(403).json({ message: "No autorizado" });
    }
    await goal.deleteOne();
    res.json({ message: "Meta eliminada" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
