import mongoose from "mongoose";

const coupleSchema = new mongoose.Schema({
  user1: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  user2: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  anniversaryDate: Date,
  isPublic: { type: Boolean, default: true },
  badges: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "Badge"
  }],
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Couple", coupleSchema);
