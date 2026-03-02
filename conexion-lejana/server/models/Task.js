import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  title: String,
  description: String,
  status: {
    type: String,
    enum: ["pending", "completed"],
    default: "pending"
  },
  dueDate: Date,
  coupleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Couple"
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Task", taskSchema);
