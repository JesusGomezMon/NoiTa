import Badge from "../models/Badge.js";
import Couple from "../models/Couple.js";
import Task from "../models/Task.js";
import Goal from "../models/Goal.js";
import Post from "../models/Post.js";
import SurpriseMessage from "../models/SurpriseMessage.js";

/**
 * Calcula días juntos desde anniversaryDate
 */
export const getDaysTogether = (anniversaryDate) => {
  if (!anniversaryDate) return 0;
  const diff = Date.now() - new Date(anniversaryDate).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
};

/**
 * Cuenta tareas completadas de la pareja
 */
export const getTasksCompleted = async (coupleId) => {
  return Task.countDocuments({ coupleId, status: "completed" });
};

/**
 * Cuenta metas logradas de la pareja
 */
export const getGoalsAchieved = async (coupleId) => {
  return Goal.countDocuments({ coupleId, achieved: true });
};

export const getPostsCreated = async (coupleId) => {
  return Post.countDocuments({ coupleId });
};

export const getSurprisesSent = async (coupleId) => {
  return SurpriseMessage.countDocuments({ coupleId });
};

export const getSurprisesOpened = async (coupleId) => {
  return SurpriseMessage.countDocuments({ coupleId, opened: true });
};

export const getBadgeMetrics = async (coupleId, anniversaryDate) => {
  const [tasksCompleted, goalsAchieved, postsCreated, surprisesSent, surprisesOpened] = await Promise.all([
    getTasksCompleted(coupleId),
    getGoalsAchieved(coupleId),
    getPostsCreated(coupleId),
    getSurprisesSent(coupleId),
    getSurprisesOpened(coupleId)
  ]);

  return {
    daysTogether: getDaysTogether(anniversaryDate),
    tasksCompleted,
    goalsAchieved,
    postsCreated,
    surprisesSent,
    surprisesOpened
  };
};

const isBadgeQualified = (badge, metrics, earnedBaseBadges, totalBaseBadges) => {
  if (badge.conditionType === "allBaseBadges") {
    return earnedBaseBadges >= totalBaseBadges;
  }
  const current = metrics[badge.conditionType] ?? 0;
  return current >= badge.threshold;
};

/**
 * Verifica y asigna insignias a la pareja según umbrales
 * Se ejecuta cuando: se completa tarea, se logra meta, o se consultan estadísticas
 */
export const checkAndAssignBadges = async (coupleId) => {
  const couple = await Couple.findById(coupleId).populate("badges");
  if (!couple) return;

  const metrics = await getBadgeMetrics(coupleId, couple.anniversaryDate);
  const badges = await Badge.find().sort({ order: 1 }).lean();
  const earnedIdSet = new Set((couple.badges || [])
    .filter(Boolean)
    .map((b) => b._id.toString()));

  let updated = false;
  const totalBaseBadges = badges.filter((b) => b.conditionType !== "allBaseBadges").length;
  let earnedBaseBadges = badges.filter(
    (b) => b.conditionType !== "allBaseBadges" && earnedIdSet.has(b._id.toString())
  ).length;

  for (const badge of badges) {
    const id = badge._id.toString();
    if (earnedIdSet.has(id)) continue;
    const qualifies = isBadgeQualified(badge, metrics, earnedBaseBadges, totalBaseBadges);

    if (!qualifies) continue;
    couple.badges.push(badge._id);
    earnedIdSet.add(id);
    if (badge.conditionType !== "allBaseBadges") {
      earnedBaseBadges += 1;
    }
    updated = true;
  }

  if (updated) {
    await couple.save();
  }
};
