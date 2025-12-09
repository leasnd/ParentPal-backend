var express = require('express');
var router = express.Router();

//liste des enfants du user
router.get('/:email') 

//Pour créer un enfant
router.post('/')

//Trouver un enfant danzs la BDD
router.get('/:childId')

//Mettre à jour profil, âge, taille, poids , etc...
router.put('/:childId')


router.delete('/:childId')

module.exports = router;
