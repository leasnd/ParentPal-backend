// models/users.js
import mongoose from "mongoose";

const favoriteArticleSchema = new mongoose.Schema(
  {
    articleId: { type: String, required: true },
    title: String,
    description: String,
    image: String,
    url: String,
    source: String,
    date: Date,
  },
  { _id: false }
);

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  situation: String,
  profilePicture:String,

  // IMPORTANT
  children: {
    type: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "childrens",
      },
    ],
    default: [], 
  },

  token: String,

  favorites: {
    type: [favoriteArticleSchema],
    default: [],
  },
});

export default mongoose.model("users", userSchema);
