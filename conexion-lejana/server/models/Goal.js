import mongoose from "mongoose";

const goalSchema = new mongoose.Schema({
  title: String,
  targetAmount: Number,
  currentAmount: { type: Number, default: 0 },
  achieved: { type: Boolean, default: false },
  coupleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Couple"
  },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Goal", goalSchema);
