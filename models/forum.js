import mongoose from "mongoose";

const forumSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "users" },
  name: String,
  title: String,
  email: String,
  content: String,
  created_at: { type: Date, default: Date.now },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: "users" }],

  comments: [
    {
      userId: { type: mongoose.Schema.Types.ObjectId, ref: "users" },
      content: String,
      created_at: { type: Date, default: Date.now },
    },
  ],
});

const Forum = mongoose.model("forums", forumSchema);

export default Forum;