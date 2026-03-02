import Badge from "../models/Badge.js";
import Couple from "../models/Couple.js";
import Task from "../models/Task.js";
import Goal from "../models/Goal.js";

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

/**
 * Obtiene todas las insignias disponibles
 */
export const getAllBadges = async () => {
  return Badge.find();
};

/**
 * Verifica y asigna insignias a la pareja según umbrales
 * Se ejecuta cuando: se completa tarea, se logra meta, o se consultan estadísticas
 */
export const checkAndAssignBadges = async (coupleId) => {
  const couple = await Couple.findById(coupleId).populate("badges");
  if (!couple) return;

  const daysTogether = getDaysTogether(couple.anniversaryDate);
  const tasksCompleted = await getTasksCompleted(coupleId);
  const goalsAchieved = await getGoalsAchieved(coupleId);

  const badges = await Badge.find();
  const existingBadgeIds = couple.badges.map((b) => b._id.toString());

  for (const badge of badges) {
    if (existingBadgeIds.includes(badge._id.toString())) continue;

    let qualifies = false;
    switch (badge.conditionType) {
      case "daysTogether":
        qualifies = daysTogether >= badge.threshold;
        break;
      case "tasksCompleted":
        qualifies = tasksCompleted >= badge.threshold;
        break;
      case "goalsAchieved":
        qualifies = goalsAchieved >= badge.threshold;
        break;
      default:
        break;
    }

    if (qualifies) {
      couple.badges.push(badge._id);
      await couple.save();
    }
  }
};
