import mongoose from "mongoose";

const badgeSchema = new mongoose.Schema({
  name: String,
  description: String,
  conditionType: {
    type: String,
    enum: ["daysTogether", "tasksCompleted", "goalsAchieved"]
  },
  threshold: Number
});

export default mongoose.model("Badge", badgeSchema);
