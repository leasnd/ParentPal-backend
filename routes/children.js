var express = require('express');
var router = express.Router();
const Children = require('../models/children');
const User = require('../models/users');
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
router.post('/', async (req, res) => {
    //Un checkBody pour s'assurer que le user a remplie tous les champs
    if (!checkBody(req.body, ['token', 'name', 'birthday'])) {
      return res.json({ result: false, error: 'Missing or empty fields' });
    }
  
    try {
      const user = await User.findOne({ token: req.body.token });
      if (!user) {
        return res.json({ result: false, error: 'Invalid token' });
      }
  
      const newChild = new Children({
        user_id: user._id,
        name: req.body.name,
        birthday: new Date(req.body.birthday),
        size: req.body.size || null, //"|| null" nous fait une sécurité au cas où le user ne remplit pas ces champs 
        weight: req.body.weight || null,// et qu'on reçoit un undefined en retrour
        photo_url: req.body.photo_url || [],
        video_url: req.body.video_url || [],
        note: req.body.note || null,
      });
  
      const childSaved = await newChild.save();
      res.json({ result: true, child: childSaved });
    } catch (err) {
      console.error(err);
      res.status(500).json({ result: false, error: 'Database error' });
    }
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
    .catch(err => {
      console.error(err);
      res.status(500).json({ result: false, error: 'Database error' });
    });
});

//Mettre à jour profil, âge, taille, poids , etc... (via token)
router.put('/:childId', async (req, res) => {
  try {
    if (!checkBody(req.body, ['token'])) {
      return res.json({ result: false, error: 'Missing token' });
    }

    const user = await User.findOne({ token: req.body.token });
    if (!user) {
      return res.json({ result: false, error: 'Invalid token' });
    }

    const update = {};
    if (req.body.name) update.name = req.body.name;
    if (req.body.birthday) update.birthday = new Date(req.body.birthday);
    if (req.body.size !== undefined) update.size = req.body.size;//le "undefined" c'est au cas où un user mettrait 0 ou rien
    if (req.body.weight !== undefined) update.weight = req.body.weight;//le "undefined" c'est au cas où un user mettrait 0 ou rien
    if (req.body.photo_url) update.photo_url = req.body.photo_url;
    if (req.body.video_url) update.video_url = req.body.video_url;
    if (req.body.note) update.note = req.body.note;

    if (Object.keys(update).length === 0) {
      return res.json({ result: false, error: 'No fields to update' });
    }

    const updated = await Children.findOneAndUpdate(
      { _id: req.params.childId, user_id: user._id },
      update,
      { new: true },
    );

    if (!updated) {
      return res.json({ result: false, error: 'Not allowed or child not found' });
    }

    res.json({ result: true, child: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ result: false, error: 'Database error' });
  }
});

//Supprimer un profil enfant
// Exemple pour le DELETE
router.delete('/:childId', async (req, res) => {
  if (!checkBody(req.body, ['token'])) {
    return res.json({ result: false, error: 'Missing token' });
  }

  try {
    const user = await User.findOne({ token: req.body.token });
    if (!user) {
      return res.json({ result: false, error: 'Invalid token' });
    }

    const deletedChild = await Children.findOneAndDelete({
      _id: req.params.childId,
      user_id: user._id,
    });

    if (!deletedChild) {
      return res.json({ result: false, error: 'Not allowed or child not found' });
    }

    res.json({ result: true, child: deletedChild });
  } catch (err) {
    console.error(err);
    res.status(500).json({ result: false, error: 'Database error' });
  }
});



    //Route pour ajouter une photo
    router.put('/:childId/addPhoto', async (req, res) => {
      if (!checkBody(req.body, ['token', 'url'])) {
        return res.json({ result: false, error: 'Missing token or photo URL' });
      }
    
      try {
        const user = await User.findOne({ token: req.body.token });
        if (!user) {
          return res.json({ result: false, error: 'Invalid token' });
        }
    
        const updated = await Children.findOneAndUpdate(
          { _id: req.params.childId, user_id: user._id },
          { $push: { photo_url: req.body.url } },
          { new: true },
        );
    
        if (!updated) {
          return res.json({ result: false, error: 'Not allowed or child not found' });
        }
    
        res.json({ result: true, child: updated });
      } catch (err) {
        res.status(500).json({ result: false, error: 'Database error' });
      }
    });
    
    //Même route mais pour ajouter une video
    router.put('/:childId/addVideo', async (req, res) => {
      if (!checkBody(req.body, ['token', 'url'])) {
        return res.json({ result: false, error: 'Missing token or video URL' });
      }
    
      try {
        const user = await User.findOne({ token: req.body.token });
        if (!user) {
          return res.json({ result: false, error: 'Invalid token' });
        }
    
        const updated = await Children.findOneAndUpdate(
          { _id: req.params.childId, user_id: user._id },
          { $push: { video_url: req.body.url } },
          { new: true },
        );
    
        if (!updated) {
          return res.json({ result: false, error: 'Not allowed or child not found' });
        }
    
        res.json({ result: true, child: updated });
      } catch (err) {
        res.status(500).json({ result: false, error: 'Database error' });
      }
    });
    

module.exports = router;
