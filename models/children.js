import mongoose from "mongoose";

const childrenSchema = new mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: "users" },
  name: String,
  birthday: Date,
  size: Number,      
  weight: Number,    
  photo:String, 
  note: String,
});

const Children = mongoose.model("childrens", childrenSchema);

export default Children;