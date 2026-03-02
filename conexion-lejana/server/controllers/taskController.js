import Task from "../models/Task.js";
import User from "../models/User.js";
import { checkAndAssignBadges } from "../utils/badgeService.js";
import { createNotification } from "../utils/notificationService.js";

export const getTasks = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user.coupleId) {
      return res.status(400).json({ message: "Necesitas tener pareja para ver tareas" });
    }
    const tasks = await Task.find({ coupleId: user.coupleId })
      .populate("createdBy", "name avatar")
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createTask = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user.coupleId) {
      return res.status(400).json({ message: "Necesitas tener pareja para crear tareas" });
    }
    const task = await Task.create({
      ...req.body,
      coupleId: user.coupleId,
      createdBy: req.user._id
    });
    const couple = await (await import("../models/Couple.js")).default.findById(user.coupleId);
    const partnerId = couple.user1.toString() === req.user._id.toString() ? couple.user2 : couple.user1;
    await createNotification(partnerId, "new_task", `${user.name} creó una nueva tarea`);
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Tarea no encontrada" });
    const user = await User.findById(req.user._id);
    if (task.coupleId.toString() !== user.coupleId?.toString()) {
      return res.status(403).json({ message: "No autorizado" });
    }
    const wasCompleted = task.status === "completed";
    Object.assign(task, req.body);
    await task.save();
    if (!wasCompleted && task.status === "completed") {
      await checkAndAssignBadges(user.coupleId);
    }
    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: "Tarea no encontrada" });
    const user = await User.findById(req.user._id);
    if (task.coupleId.toString() !== user.coupleId?.toString()) {
      return res.status(403).json({ message: "No autorizado" });
    }
    await task.deleteOne();
    res.json({ message: "Tarea eliminada" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
