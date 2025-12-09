var express = require('express');
var router = express.Router();
const Children = require('../models/children');
const { checkBody } = require('../modules/checkBody');

//liste des enfants du user 
router.get('/user/:userId', (req, res) => {
    Children.find({ userId: req.params.userId })
    .then(data => {
      res.json({ result: true, children: data });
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
          userId: req.body.userId,
          name: req.body.name,
          birthday: req.body.birthday,
          size: req.body.size || null,
          weight: req.body.weight || null,
      });
      newChild.save().then(childSaved => {
          res.json({ result: true, child: childSaved });
        });
    } else {
      // User already exists in database
      res.json({ result: false, error: 'Child already exists' });
    }
  });
});


//Trouver un enfant danzs la BDD
router.get('/:childId', (req, res) => {
    Children.findById(req.params.childId)
    .then(data => {
          if (!data) {
        return res.json({ result: false, error: 'Child not found' });
      }
      res.json({ result: true, child: data });
    })
});

//Mettre à jour profil, âge, taille, poids , etc...
router.put('/:childId', (req, res) => {
  const updateFields = {};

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
  Children.findOne(req.params.childId)
  .then(deletedChild => {
      if (!deletedChild) {
        return res.json({ result: false, error: 'Child not found' });
      }
      res.json({ result: true, child: deletedChild });
    })
    });


module.exports = router;
