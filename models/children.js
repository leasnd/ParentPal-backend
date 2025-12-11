import mongoose from "mongoose";

const childrenSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: "users" },
  name: String,
  birthday: Date,
  size: Number,      // Peut devenir String si besoin
  weight: Number,    // Peut devenir String si besoin
  photo_url: [String], // Tableau de photos
  video_url: [String], // Tableau de vidéos
  note: String,
});

const Children = mongoose.model("childrens", childrenSchema);

export default Children;