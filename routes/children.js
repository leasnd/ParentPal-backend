var express = require('express');
var router = express.Router();
const Children = require('../models/children');
const { checkBody } = require('../modules/checkBody');

//liste des enfants du user 
router.get('/:userId', (req, res) => {
    Children.find().then(data => {
        res.json({ children: data });
    });
});

//Pour créer un enfant
router.post('/', (req, res) => {
  //Un checkBody pour s'assurer que le user a remplie tous les champs
  if (!checkBody(req.body, ['userId', 'name', 'birthday'])) {
    res.json({ result: false, error: 'Missing or empty fields' });
    return;
  }
Children.findOne({ childId: req.body.childId, name: req.body.name }).then(data => {
    if (data === null) {

  const newChild = new Children({
  name: req.body.name,
  birthday: req.body.birthday,
      });
      newChild.save().then(() => {
        res.json({ result: true });
      });
    } else {
      // User already exists in database
      res.json({ result: false, error: 'Child already exists' });
    }
  });
});


//Trouver un enfant danzs la BDD
router.get('/:childId', (req, res) => {
    Children.findOne({
      childId: (req.params.childId)
    })
    .then(data => {
        res.json({ child: data });
    });
});


//Mettre à jour profil, âge, taille, poids , etc...
router.put('/:childId', (req, res) => {
  const updateFields = {};

  // On ne met à jour que les champs envoyés
  if (req.body.name) updateFields.name = req.body.name;
  if (req.body.birthday) updateFields.birthday = req.body.birthday;
  if (req.body.size) updateFields.size = req.body.size;
  if (req.body.weight) updateFields.weight = req.body.weight;
 

  Children.updateOne(req.params.childId)
  .then(updatedChild => {
    if (!updatedChild) {
      return res.json({ result: false, error: "Child not found" });
    }
    res.json({ result: true, child: updatedChild });
  })
  .catch(err => {
    res.json({ result: false, error: err.message });
  });
});


//Supprimer un profil enfant
router.delete('/:childId', (req, res) => {
  Children.findOne({
      childId: (req.params.childId)
    })
    if (data) {
    res.json({ result: true, Children: data });
  } else {
    res.json({ result: false, error: "Child not found" });
  }
})


module.exports = router;
