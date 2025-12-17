    import { v2 as cloudinary } from 'cloudinary';
    import fs from 'fs';
    import express from 'express';
    import uniqid from 'uniqid';
    import User from '../models/users.js'


    const router = express.Router();

    router.get('/upload', (req, res) => {
    console.log('test1');
    res.json({ result: true });
    });

    router.post('/upload', async (req, res) => {
    console.log('route appelée');

    const userId = req.body.userId; 

    try {
        if (!req.files || !req.files.photoFromFront) {
        return res.json({ result: false, error: "Aucun fichier reçu" });
        }

        const photoPath = `./tmp/${uniqid()}.jpg`;

        // Déplacement du fichier temporaire
        await req.files.photoFromFront.mv(photoPath);
        console.log(req.files.photoFromFront)

        // Upload Cloudinary
        const resultCloudinary = await cloudinary.uploader.upload(photoPath);
        console.log("userId reçu :", req.body);


        await User.updateOne(
            { _id: userId },
            { photo: resultCloudinary.secure_url }

            
);


        // Suppression fichier local
        fs.unlinkSync(photoPath);

        return res.json({
        result: true,
        url: resultCloudinary.secure_url,
        });
        console.log(photo)

    } catch (error) {
        console.log("Erreur upload :", error);

        return res.json({
        result: false,
        error: error.message,
        });
    }
    });

    export default router;