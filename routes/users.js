var express = require('express');
var router = express.Router();
const User = require('../models/users');
const { checkBody } = require('../modules/checkBody');
const uid2 = require('uid2');
const bcrypt = require('bcrypt');

//Route GET basique, pour récupérer tous les users
router.get('/', (req, res) => {
	User.find().then(data => {
		res.json({ users: data });
	});
});


router.post('/signup', async (req, res) => {
  try {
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
      children: [],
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

//Route Signin focntionnelle
router.post('/signin', (req, res) => {
  if (!checkBody(req.body, ['email', 'password'])) {
    return res.json({ result: false, error: 'Missing or empty fields' });
  }

  User.findOne({ email: req.body.email }).then(data => {
    if (data && bcrypt.compareSync(req.body.password, data.password)) {
      res.json({ result: true, 
        token:data.token,
        _id: data._id,
        name: data.name,
        email: data.email,
        children: data.children, });
    } else {
      res.json({ result: false, error: 'User not found or wrong password' });
    }
  }).catch(err => {
    res.json({ result: false, error: err.message });
  });
});

//Route PUT pour mettre à jour le profil utilisateur
router.put('/me', async (req, res) => {
  try {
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
    const deletedUser = await User.findOneAndDelete({ token: req.body.token });

    if (!deletedUser) {
      return res.json({ result: false, error: 'User not found' });
    }

    res.json({ result: true, user: deletedUser });
  } catch (err) {
    res.json({ result: false, error: err.message });
  }
});

module.exports = router;