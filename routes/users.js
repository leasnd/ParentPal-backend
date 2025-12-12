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


router.post('/signup', (req, res) => {
  //Un checkBody pour s'assurer que le user a rempli tous les champs
  if (!checkBody(req.body, ['email', 'password'])) {
    res.json({ result: false, error: 'Missing or empty fields' });
    return;
  }

  // On vérifie s'il est déjà enregistré + hash et token fonctionnels
  User.findOne({ email: req.body.email }).then(data => {
    if (data === null) {
      const hash = bcrypt.hashSync(req.body.password, 10);
      const token = uid2(32);

  const newUser = new User({
      
  name: req.body.name,
  email: req.body.email,
  password: hash,
  situation: req.body.situation,
  children: req.body.children,
  token: token,
      });
      const user = newUser.save(); 
       res.json({
      result: true,
      token: user.token,
      _id: user._id,
      name: user.name,
      email: user.email,
      children: user.children,
    });
    } else {
      res.json({ result: false, error: 'User already exists' });
    }
 }).catch(err => {
    res.json({ result: false, error: err.message });
  });
});

//Route Signin fonctionnelle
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
  if (!checkBody(req.body, ['token'])) {
    return res.json({ result: false, error: 'Missing token' });
  }

  const updateFields = {};
  if (req.body.name) updateFields.name = req.body.name;
  if (req.body.email) updateFields.email = req.body.email;
  if (req.body.situation) updateFields.situation = req.body.situation;
  if (typeof req.body.children === 'boolean') updateFields.children = req.body.children;

  try {
    const updatedUser = await User.findOneAndUpdate(
      { token: req.body.token },
      updateFields,
      { new: true },
    );

    if (!updatedUser) {
      return res.json({ result: false, error: 'User not found' });
    }

    res.json({ result: true, user: updatedUser });
  } catch (err) {
    res.json({ result: false, error: err.message });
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

// POST /users/favorites
// Ajoute ou retire un article des favoris

router.post("/favorites", async (req, res) => {
  const { token, articleId } = req.body;

  if (!token || !articleId) {
    return res.json({
      result: false,
      error: "Token ou article manquant",
    });
  }

  // On retrouve l'utilisateur
  const user = await User.findOne({ token });

  if (!user) {
    return res.json({
      result: false,
      error: "Utilisateur introuvable",
    });
  }

  // Vérifie si l'article est déjà favori
  const alreadyFavorite = user.favorites.includes(articleId);

  if (alreadyFavorite) {
    // On retire
    user.favorites = user.favorites.filter(
      (id) => id.toString() !== articleId
    );
  } else {
    // On ajoute
    user.favorites.push(articleId);
  }

  await user.save();

  res.json({
    result: true,
    favorites: user.favorites,
  });
});


module.exports = router;