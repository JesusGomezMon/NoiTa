import Couple from "../models/Couple.js";
import Task from "../models/Task.js";
import Goal from "../models/Goal.js";
import SurpriseMessage from "../models/SurpriseMessage.js";
import { getDaysTogether } from "../utils/badgeService.js";
import { checkAndAssignBadges } from "../utils/badgeService.js";

export const getStatistics = async (req, res) => {
  try {
    const user = await (await import("../models/User.js")).default.findById(req.user._id);
    if (!user.coupleId) {
      return res.status(400).json({
        message: "Necesitas tener pareja",
        daysTogether: 0,
        tasksCompleted: 0,
        goalsAchieved: 0,
        surpriseMessagesSent: 0,
        badgesCount: 0
      });
    }

    const couple = await Couple.findById(user.coupleId);
    const daysTogether = getDaysTogether(couple.anniversaryDate);
    const tasksCompleted = await Task.countDocuments({ coupleId: user.coupleId, status: "completed" });
    const goalsAchieved = await Goal.countDocuments({ coupleId: user.coupleId, achieved: true });
    const surpriseMessagesSent = await SurpriseMessage.countDocuments({ coupleId: user.coupleId });

    await checkAndAssignBadges(user.coupleId);
    const coupleUpdated = await Couple.findById(user.coupleId);
    const badgesCount = coupleUpdated.badges?.length || 0;

    res.json({
      daysTogether,
      tasksCompleted,
      goalsAchieved,
      surpriseMessagesSent,
      badgesCount
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
