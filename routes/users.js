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

//Route POST créée pour tester la connexion avec la BDD
//La route est fonctionnelle donc on peut la garder si ça vous va

// router.post('/', (req, res) => {
// //   const newUser = new User({
//  name: req.body.name,
//   email: req.body.email,
//   password: req.body.password,
//   situation: req.body.situation,
//   children: req.body.children
// });
// newUser.save().then(() => {
//   User.find().then(data => {
//   res.json({ allUsers: data });
// }
// )});
// });

router.post('/signup', (req, res) => {
  //Un checkBody pour s'assurer que le user a remplie tous les champs
  if (!checkBody(req.body, ['email', 'password'])) {
    res.json({ result: false, error: 'Missing or empty fields' });
    return;
  }

  // On vérifie s'il est déjà enregistré + hash et token fonctionnels
  User.findOne({ email: req.body.email }).then(data => {
    console.log(req.body)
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
      newUser.save().then(() => {
        res.json({ result: true, token });
      });
    } else {
      // User already exists in database
      res.json({ result: false, error: 'User already exists' });
    }
  });
});

//Route Signin focntionnelle
router.post('/signin', (req, res) => {
  if (!checkBody(req.body, ['email', 'password'])) {
    res.json({ result: false, error: 'Missing or empty fields' });
    return;
  }

  User.findOne({ email: req.body.email }).then(data => {
    console.log(req.body)
    if (data && bcrypt.compareSync(req.body.password, data.password)) {
      res.json({ result: true, email: data.email, children: data.children });
    } else {
      res.json({ result: false, error: 'User not found or wrong password' });
    }
  });
});

//Route PUT pour aller sur le profil utilisateur
router.put('/:email')

//Route DELETE pour supprimer le compte du user
router.delete/('/:email')

module.exports = router;
