import "dotenv/config";
import mongoose from "mongoose";
import Badge from "../models/Badge.js";

const badges = [
  { name: "Primeros pasos", description: "7 días juntos", conditionType: "daysTogether", threshold: 7 },
  { name: "Un mes", description: "30 días juntos", conditionType: "daysTogether", threshold: 30 },
  { name: "100 días", description: "100 días juntos", conditionType: "daysTogether", threshold: 100 },
  { name: "Un año", description: "365 días juntos", conditionType: "daysTogether", threshold: 365 },
  { name: "Tareas 5", description: "5 tareas completadas", conditionType: "tasksCompleted", threshold: 5 },
  { name: "Tareas 25", description: "25 tareas completadas", conditionType: "tasksCompleted", threshold: 25 },
  { name: "Meta 1", description: "Primera meta lograda", conditionType: "goalsAchieved", threshold: 1 },
  { name: "Metas 5", description: "5 metas logradas", conditionType: "goalsAchieved", threshold: 5 }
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
