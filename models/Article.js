import mongoose from "mongoose";

const articleSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, maxlength: 300 },
  content: { type: String, required: true },
  image: { type: String, required: true },

  ageRange: {
    type: String,
    enum: ["0-2", "3-5", "6-10", "11-15", "Tous âges"],
    default: "Tous âges",
  },

  category: {
    type: String,
    enum: [
      "Sommeil",
      "Émotions",
      "Éducation",
      "Santé",
      "Écrans",
      "Relations familiales",
      "Développement",
    ],
    required: true,
  },

  tags: [String],
  internal: { type: Boolean, default: true },
  author: { type: String, default: "ParentPal" },
  date: { type: Date, default: Date.now },
});

// Export du modèle

const Articles = mongoose.model("articles", articleSchema);

export default Articles;
