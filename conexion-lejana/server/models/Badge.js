import mongoose from "mongoose";

const badgeSchema = new mongoose.Schema({
  name: String,
  description: String,
  icon: { type: String, default: "🏅" },
  tier: {
    type: String,
    enum: ["bronze", "silver", "gold", "platinum"],
    default: "bronze"
  },
  points: { type: Number, default: 10 },
  conditionType: {
    type: String,
    enum: [
      "daysTogether",
      "tasksCompleted",
      "goalsAchieved",
      "postsCreated",
      "surprisesSent",
      "surprisesOpened",
      "allBaseBadges"
    ]
  },
  threshold: { type: Number, default: 1 },
  order: { type: Number, default: 0 }
});

export default mongoose.model("Badge", badgeSchema);
