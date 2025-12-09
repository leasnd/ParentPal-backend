var express = require('express');
var router = express.Router();
const Children = require('../models/children');
const { checkBody } = require('../modules/checkBody');

//liste des enfants du user 
router.get('/user/:user_id', (req, res) => {
    Children.find({ user_id: req.params.user_id })
   .then(data => res.json({ result: true, children: data }))
    .catch(err => {
      console.error(err);
      res.status(500).json({ result: false, error: 'Database error' });
    });
});

//Pour créer un enfant
router.post('/', (req, res) => {
  //Un checkBody pour s'assurer que le user a remplie tous les champs
  if (!checkBody(req.body, ['user_id', 'name', 'birthday'])) {
    res.json({ result: false, error: 'Missing or empty fields' });
    return;
  }

  const newChild = new Children({
          user_id: req.body.user_id,
          name: req.body.name,
          birthday: new Date(req.body.birthday),
          size: req.body.size || null,
          weight: req.body.weight || null,
          photo_url: req.body.photo_url || null,
          video_url: req.body.video_url || null,
          note: req.body.note || null,
      });
      newChild.save()
    .then(childSaved => res.json({ result: true, childSaved }))
    .catch(err => {
      console.error(err);
      res.status(500).json({ result: false, error: 'Database error' });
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
  const update = {};

  
 if (req.body.name) update.name = req.body.name;
  if (req.body.birthday) update.birthday = new Date(req.body.birthday);
  if (req.body.size !== undefined) update.size = req.body.size; //le "unddefined" c'est au cas où un user mettrait 0 ou rien
  if (req.body.weight !== undefined) update.weight = req.body.weight;//le "unddefined" c'est au cas où un user mettrait 0 ou rien
  if (req.body.photo_url) update.photo_url = req.body.photo_url;
  if (req.body.video_url) update.video_url = req.body.video_url;
  if (req.body.note) update.note = req.body.note;

  // Si aucun champ n'est à mettre à jour
  if (Object.keys(update).length === 0) {
    return res.json({ result: false, error: 'No fields to update' });
  }
 
    Children.findByIdAndUpdate(req.params.childId, update, { new: true })
        .then(updated => {
          if (!updated) {
            return res.json({ result: false, error: 'Child not found' });
          }
          res.json({ result: true, child: updated });
        })
        .catch(err => {
          console.error(err);
          res.status(500).json({ result: false, error: 'Database error' });
        });
    });


//Supprimer un profil enfant
// Exemple pour le DELETE
router.delete('/:childId', (req, res) => {
  if (!checkBody(req.body, ['user_id'])) {
    return res.json({ result: false, error: 'Missing user_id' });
  }

  Children.findOneAndDelete({ _id: req.params.childId, user_id: req.body.user_id })
    .then(deletedChild => {
      if (!deletedChild) {
        return res.json({ result: false, error: 'Not allowed or child not found' });
      }
      res.json({ result: true, child: deletedChild });
    })
    .catch(err => {
      console.error(err);
      res.status(500).json({ result: false, error: 'Database error' });
    });
});



    //Route pour ajouter une photo
    router.put('/:childId/addPhoto', (req, res) => {
      if (!req.body.url) {
        return res.json({ result: false, error: 'Missing photo URL' });
      }
    
      Children.findByIdAndUpdate(
        req.params.childId,
        { $push: { photo_url: req.body.url } },
        { new: true }
      )
      .then(updated => res.json({ result: true, child: updated }))
      .catch(err => res.status(500).json({ result: false, error: 'Database error' }));
    });
    
    //Même route mais pour ajouter une video
    router.put('/:childId/addVideo', (req, res) => {
      if (!req.body.url) {
        return res.json({ result: false, error: 'Missing video URL' });
      }
    
      Children.findByIdAndUpdate(
        req.params.childId,
        { $push: { video_url: req.body.url } },
        { new: true }
      )
      .then(updated => res.json({ result: true, child: updated }))
      .catch(err => res.status(500).json({ result: false, error: 'Database error' }));
    });

module.exports = router;
