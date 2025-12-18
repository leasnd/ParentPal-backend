    import { v2 as cloudinary } from 'cloudinary';
    import express from 'express';
    import uniqid from 'uniqid';
    import User from '../models/users.js'


    const router = express.Router();

router.post('/upload', async (req, res) => {
  try {
    if (!req.files || !req.files.photoFromFront) {
      return res.json({ result: false, error: "Aucun fichier reçu" });
    }

    const file = req.files.photoFromFront;  
    const uniqueName = uniqid();

    // Cloudinary upload via stream
    const uploadResult = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "parentpal",
          public_id: uniqueName,
          resource_type: "image",
        },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      );

      // file.data = Buffer fourni par express-fileupload
      stream.end(file.data);
    });

    // Mise à jour utilisateur
    await User.updateOne(
      { _id: req.body.userId },
      { photo: uploadResult.secure_url }
    );

    res.json({
      result: true,
      url: uploadResult.secure_url,
    });
  } catch (error) {
    console.log("Erreur upload :", error);
    res.json({ result: false, error: error.message });
  }
});

    export default router;