import mongoose from "mongoose";

const commentSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  content: String,
  createdAt: { type: Date, default: Date.now }
});

const postSchema = new mongoose.Schema({
  coupleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Couple"
  },
  content: String,
  imageUrl: String,
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  }],
  comments: [commentSchema],
  visibility: {
    type: String,
    enum: ["public", "private"],
    default: "public"
  },
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model("Post", postSchema);
