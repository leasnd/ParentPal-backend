import { v2 as cloudinary } from "cloudinary";
import express from "express";
import uniqid from "uniqid";
import Child from "../models/children.js";

const router = express.Router();

router.post("/uploadChild", async (req, res) => {
  try {
    if (!req.files || !req.files.photoFromFront) {
      return res.json({ result: false, error: "Aucun fichier reçu" });
    }

    const file = req.files.photoFromFront;
    const uniqueName = uniqid();

    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "parentpal/children",
          public_id: uniqueName,
          resource_type: "image",
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      stream.end(file.data);
    });


    await Child.updateOne(
      { _id: req.body.childId },
      { photo_url: uploadResult.secure_url } 
    );

    res.json({
      result: true,
      url: uploadResult.secure_url,
    });
  } catch (error) {
    console.log("Erreur upload enfant :", error);
    res.json({ result: false, error: error.message });
  }
});

export default router;