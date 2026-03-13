import "dotenv/config";
import mongoose from "mongoose";
import Badge from "../models/Badge.js";

const badges = [
  // Days together
  { name: "Inseparables I", description: "7 días juntos", icon: "🥉", tier: "bronze", points: 20, conditionType: "daysTogether", threshold: 7, order: 1 },
  { name: "Inseparables II", description: "30 días juntos", icon: "🥈", tier: "silver", points: 40, conditionType: "daysTogether", threshold: 30, order: 2 },
  { name: "Inseparables III", description: "100 días juntos", icon: "🥇", tier: "gold", points: 70, conditionType: "daysTogether", threshold: 100, order: 3 },
  { name: "Aniversario", description: "365 días juntos", icon: "💎", tier: "platinum", points: 120, conditionType: "daysTogether", threshold: 365, order: 4 },

  // Tasks completed
  { name: "Equipo Activo I", description: "5 tareas completadas", icon: "🧩", tier: "bronze", points: 20, conditionType: "tasksCompleted", threshold: 5, order: 5 },
  { name: "Equipo Activo II", description: "20 tareas completadas", icon: "🛠️", tier: "silver", points: 40, conditionType: "tasksCompleted", threshold: 20, order: 6 },
  { name: "Equipo Activo III", description: "50 tareas completadas", icon: "⚙️", tier: "gold", points: 70, conditionType: "tasksCompleted", threshold: 50, order: 7 },

  // Goals achieved
  { name: "Metas I", description: "1 meta lograda", icon: "🎯", tier: "bronze", points: 25, conditionType: "goalsAchieved", threshold: 1, order: 8 },
  { name: "Metas II", description: "5 metas logradas", icon: "🏅", tier: "silver", points: 45, conditionType: "goalsAchieved", threshold: 5, order: 9 },
  { name: "Metas III", description: "12 metas logradas", icon: "🏆", tier: "gold", points: 80, conditionType: "goalsAchieved", threshold: 12, order: 10 },

  // Posts
  { name: "Memorias I", description: "3 publicaciones", icon: "📝", tier: "bronze", points: 20, conditionType: "postsCreated", threshold: 3, order: 11 },
  { name: "Memorias II", description: "15 publicaciones", icon: "📸", tier: "silver", points: 45, conditionType: "postsCreated", threshold: 15, order: 12 },
  { name: "Memorias III", description: "40 publicaciones", icon: "📚", tier: "gold", points: 80, conditionType: "postsCreated", threshold: 40, order: 13 },

  // Surprises sent/opened
  { name: "Sorpresa I", description: "3 sorpresas enviadas", icon: "🎁", tier: "bronze", points: 20, conditionType: "surprisesSent", threshold: 3, order: 14 },
  { name: "Sorpresa II", description: "10 sorpresas enviadas", icon: "✨", tier: "silver", points: 45, conditionType: "surprisesSent", threshold: 10, order: 15 },
  { name: "Sorpresa III", description: "25 sorpresas enviadas", icon: "🌠", tier: "gold", points: 80, conditionType: "surprisesSent", threshold: 25, order: 16 },
  { name: "Confianza", description: "10 sorpresas abiertas", icon: "🔓", tier: "gold", points: 90, conditionType: "surprisesOpened", threshold: 10, order: 17 },

  // Platinum-like meta-achievement
  { name: "Platino NoiTa", description: "Desbloquea todos los logros base", icon: "👑", tier: "platinum", points: 250, conditionType: "allBaseBadges", threshold: 1, order: 99 }
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  await Badge.deleteMany({});
  await Badge.insertMany(badges);
  console.log("Insignias creadas:", badges.length);
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
