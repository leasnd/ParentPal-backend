var express = require('express');
var router = express.Router();
const User = require('../models/topic');

//Route GET pour récupérer tous les articles
router.get('/', (req, res) => {
	Topic.find().then(data => {
		res.json({ articles: data });
	});
});