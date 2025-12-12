import mongoose from "mongoose";

const topicsSchema = new mongoose.Schema({
  title: String,
  description: String,
  articles: [
    {
      topic: { type: mongoose.Schema.Types.ObjectId, ref: "users" },
      title: String,
      content: String,
      image_url: String,
    },
  ],
});

const Topic = mongoose.model("topics", topicsSchema);

export default Topic;