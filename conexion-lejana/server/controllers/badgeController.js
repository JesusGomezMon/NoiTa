import Couple from "../models/Couple.js";
import User from "../models/User.js";
import Badge from "../models/Badge.js";
import { checkAndAssignBadges, getBadgeMetrics } from "../utils/badgeService.js";

export const getBadges = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user.coupleId) {
      return res.json({ earned: [], all: [], progress: {}, progressTargets: {} });
    }
    await checkAndAssignBadges(user.coupleId);
    const couple = await Couple.findById(user.coupleId).populate("badges");
    const earnedIds = (couple.badges || []).filter(Boolean).map((b) => b._id.toString());
    const earnedSet = new Set(earnedIds);
    const [allBadges, progress] = await Promise.all([
      Badge.find().sort({ order: 1 }).lean(),
      getBadgeMetrics(user.coupleId, couple.anniversaryDate)
    ]);

    const progressTargets = allBadges.reduce((acc, b) => {
      if (b.conditionType === "allBaseBadges") return acc;
      acc[b.conditionType] = Math.max(acc[b.conditionType] || 0, b.threshold || 0);
      return acc;
    }, {});

    const totalBaseBadges = allBadges.filter((b) => b.conditionType !== "allBaseBadges").length;
    const earnedBaseBadges = allBadges.filter(
      (b) => b.conditionType !== "allBaseBadges" && earnedSet.has(b._id.toString())
    ).length;

    const all = allBadges.map((b) => {
      const earned = earnedSet.has(b._id.toString());
      const isPlatinum = b.conditionType === "allBaseBadges";
      const current = isPlatinum ? earnedBaseBadges : (progress[b.conditionType] || 0);
      const threshold = isPlatinum ? totalBaseBadges : b.threshold;
      const safeThreshold = Math.max(1, threshold || 1);
      const progressPercent = earned ? 100 : Math.min(100, Math.round((current / safeThreshold) * 100));
      return {
        _id: b._id,
        name: b.name,
        description: b.description,
        icon: b.icon || "🏅",
        tier: b.tier || "bronze",
        points: b.points || 0,
        conditionType: b.conditionType,
        threshold: safeThreshold,
        earned,
        current: Math.min(current, safeThreshold),
        progress: progressPercent
      };
    });

    res.json({ earned: couple.badges || [], all, progress, progressTargets });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
