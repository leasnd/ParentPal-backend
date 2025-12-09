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
  console.log(req.body)
  if (!checkBody(req.body, ['email', 'password'])) {
    res.json({ result: false, error: 'Missing or empty fields' });
    return;
  }

  User.findOne({ email: req.body.email }).then(data => {
    console.log(req.body)
    if (data && bcrypt.compareSync(req.body.password, data.password)) {
      res.json({ result: true, email: data.email, children: data.children, token: data.token });
    } else {
      res.json({ result: false, error: 'User not found or wrong password' });
    }
  });
});

//Route PUT pour mettre à jour le profil utilisateur
router.put('/:email', (req, res) => {
  const updateFields = {};

  if (req.body.name) updateFields.name = req.body.name;
  if (req.body.email) updateFields.email = req.body.email;
  // if (req.body.password) updateFields.password = req.body.password;
  if (req.body.situation) updateFields.situation = req.body.situation;

 

  User.updateOne(req.params.email)
  .then(updatedUser => {
    if (!updatedUser) {
      return res.json({ result: false, error: "User not found" });
    }
    res.json({ result: true, child: updatedUser });
  })
  .catch(err => {
    res.json({ result: false, error: err.message });
  });
});


//Route DELETE pour supprimer le compte du user
router.delete('/:email', (req, res) => {
  User.findOne(req.params.email)
  .then(deletedUser => {
      if (!deletedUser) {
        return res.json({ result: false, error: 'User not found' });
      }
      res.json({ result: true, child: deletedUser });
    })
    });


module.exports = router;
