var express = require('express');
var router = express.Router();
const Message = require('../models/message');
const { checkBody } = require('../modules/checkBody');

// POST /messages – créer un message dans un chat
// {
//   "chat_id": "...",
//   "content": "Bonjour",
//   "isAI": false
// }

// GET /messages/:chatId – récupérer tous les messages d’un chat

// PUT /messages/:messageId – modifier un message

// DELETE /messages/:messageId – supprimer un message





// module.exports = router;
