var express = require('express');
var router = express.Router();
const Topic= require('../models/topic');
const fetch = require('node-fetch');


// //Route GET pour récupérer tous les articles
// router.get('/', (req, res) => {
//   fetch(`https://odphp.health.gov/myhealthfinder/api/v4/topicsearch.json?TopicId=527`)
//     .then(response => response.json())
//     .then(data => {
//         console.log(data)
//     //   if (data.status === 'ok') {
//      res.json({ articles: data.Result.articles})
//     //   } else {
//     //     res.json({ articles: [] });
//     //   }
//     });
// });


// GET /articles/:age

// //Pour récupérer les articles selon l’âge choisi par le user
// //besoin d'un fetch vers un API. Mais pas encore trouver la bonne API

// GET /articles/topic/:topic


module.exports = router;