var express = require('express');
var router = express.Router();
const User = require('../models/users');

/* GET users listing. */
router.get('/', function(req, res, next) {
  res.send('respond with a resource');
});

//Route POST créée pour tester la connexion avec la BDD
//La route est fonctionnelle donc on peut la gazrder si ça vous va

router.post('/', (req, res) => {
  const newUser = new User({
 name: req.body.name,
  email: req.body.email,
  password: req.body.password,
  situation: req.body.situation,
  children: req.body.children
});
newUser.save().then(() => {
  User.find().then(data => {
  res.json({ allUsers: data });
}
)});
});

module.exports = router;
