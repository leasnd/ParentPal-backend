import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  situation: String,
  // children: [],
   name: String,
  token: String,
});

const User = mongoose.model("users", userSchema);

export default User;