import mongoose from "mongoose";
import User from "./models/users.js";

const MONGO_URI =
  "mongodb+srv://fhls_db_user:LaCapsule33@cluster0.nhihaoi.mongodb.net/ParentPalAI";

async function fixUsersChildren() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("DB connectée");

    const users = await User.find();
    let fixed = 0;

    for (const user of users) {
      if (Array.isArray(user.children)) {
        const cleaned = user.children.filter(
          (child) => child !== false && child !== null
        );

        if (cleaned.length !== user.children.length) {
          user.children = cleaned;
          await user.save({ validateBeforeSave: false });
          fixed++;
        }
      }
    }

    console.log(` ${fixed} utilisateurs corrigés`);
    await mongoose.disconnect();
  } catch (error) {
    console.error(" Erreur script children :", error);
  }
}

fixUsersChildren();
