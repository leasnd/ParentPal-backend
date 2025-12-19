import express from "express";
import connectDB from "../models/connection.js";
import User from "../models/users.js";
import { checkBody } from "../modules/checkBody.js";
import uid2 from "uid2";
import bcrypt from "bcrypt";

const router = express.Router();


//Route GET basique, pour récupérer tous les users
router.get('/', async (req, res) => {
  try {
    await connectDB();

    const users = await User.find();
    res.json({ users });
  } catch (error) {
    res.status(500).json({ result: false, error: error.message });
  }
});



router.post('/signup', async (req, res) => {
  try {
    await connectDB();

    if (!checkBody(req.body, ['email', 'password'])) {
      return res.json({ result: false, error: 'Missing or empty fields' });
    }

    const existingUser = await User.findOne({ email: req.body.email });
    if (existingUser) {
      return res.json({ result: false, error: 'User already exists' });
    }

    const hash = bcrypt.hashSync(req.body.password, 10);
    const token = uid2(32);

    const newUser = new User({
      name: req.body.name || null,
      email: req.body.email,
      password: hash,
      situation: req.body.situation || null,
      photo: req.body.photo || null,
      // children: [],
      token,
    });

    const savedUser = await newUser.save();

    return res.json({
      result: true,
      token: savedUser.token,
      _id: savedUser._id,
      name: savedUser.name,
      email: savedUser.email,
      children: savedUser.children,
    });

  } catch (e) {
    return res.json({ result: false, error: e.message });
  }
});

//Route Signin fonctionnelle (async/await au lieu de .then)
router.post('/signin', async (req, res) => {
  try {
    await connectDB();

    if (!checkBody(req.body, ['email', 'password'])) {
      return res.json({ result: false, error: 'Missing or empty fields' });
    }

    const user = await User.findOne({ email: req.body.email });


    if (!user || !bcrypt.compareSync(req.body.password, user.password)) {
      return res.json({ result: false, error: 'User not found or wrong password' });
    }

    res.json({
      result: true,
      token: user.token,
      _id: user._id,
      name: user.name,
      email: user.email,
      photo:user.photo,
      children: user.children,
    });

  } catch (err) {
    res.json({ result: false, error: err.message });
  }
});


// Route GET pour récupérer le profil utilisateur (via token)
router.get('/me', async (req, res) => {
  try {
    await connectDB();

    const token = req.headers.authorization?.replace("Bearer ", "");
    if (!token) {
      return res.status(401).json({ result: false, error: 'Missing token' });
    }

    const user = await User.findOne({ token }).select('-password');
    if (!user) {
      return res.status(404).json({ result: false, error: 'User not found' });
    }

    res.json({ result: true, user });
  } catch (err) {
    res.status(500).json({ result: false, error: err.message });
  }
});


//Route PUT pour mettre à jour le profil utilisateur
router.put('/me', async (req, res) => {
  try {
    await connectDB();

    const token = req.headers.authorization?.replace("Bearer ", "");

    if (!token) return res.json({ result: false, error: 'Missing token' });

    const updateFields = {};
    if (req.body.name) updateFields.name = req.body.name;
    if (req.body.email) updateFields.email = req.body.email;
    if (req.body.situation) updateFields.situation = req.body.situation;

    // On enlève toute gestion de children ici !

    const user = await User.findOneAndUpdate(
      { token },
      updateFields,
      { new: true }
    );

    if (!user) return res.json({ result: false, error: "User not found" });

    res.json({ result: true, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ result: false, error: "Database error" });
  }
});

//Route DELETE pour supprimer le compte du user (via token)
router.delete('/me', async (req, res) => {
  if (!checkBody(req.body, ['token'])) {
    return res.json({ result: false, error: 'Missing token' });
  }

  try {
     await connectDB();
    const deletedUser = await User.findOneAndDelete({ token: req.body.token });

    if (!deletedUser) {
      return res.json({ result: false, error: 'User not found' });
    }

    res.json({ result: true, user: deletedUser });
  } catch (err) {
    res.json({ result: false, error: err.message });
  }
});

export default router;
