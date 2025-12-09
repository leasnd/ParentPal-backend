var express = require('express');
var router = express.Router();
const Message = require('../models/message');
const { checkBody } = require('../modules/checkBody');

<<<<<<< HEAD
// POST /messages – créer un message dans un chat
// {
//   "chat_id": "...",
//   "content": "Bonjour",
//   "isAI": false
// }

// GET /messages/:chatId – récupérer tous les messages d’un chat

// PUT /messages/:messageId – modifier un message

// DELETE /messages/:messageId – supprimer un message
=======
//POST pour créer un nouveu message
router.post('/', (req, res) => {
  if (!checkBody(req.body, ['chat_id', 'content', 'isAI'])) {
    return res.json({ result: false, error: 'Missing or empty fields' });
  }

 const newMessage = new Message({
     forum_id: req.body.forum_id,
     user_id: req.body.user_id,
     content: req.body.content,
     //Cette ligne nous permet "d'automatiser" l'info:
     //est-ce que le message vient du Chat IA ou pas 
     //si le req.body.isAI existe on est ok
     //si le req.body.isAI n’existe pas (ron reçoit null ou undefined), ça se met automatiquement en "false"
     isAI: req.body.isAI ?? false, 
     created_at: new Date(),
   });
>>>>>>> 38d680d6b54a75d68f7223b6d6c607237478f14f

  newMessage.save().then(saved => {
    res.json({ result: true, message: saved });
  });
});

// GET pour récupérer tous les messages d’un chat
router.get('/:forumId', (req, res) => {
  Message.find({ forum_id: req.params.forumId })
    .then(messages => {
      res.json({ result: true, messages });
    });
});

//PUT pour modifier un message
router.put('/:messageId', (req, res) => {
  if (!req.body.content) {
    return res.json({ result: false, error: 'Content is required' });
  }
  //Avec le findByIdAndUpdate, je cherche le messageId et je modifie le content
  Message.findByIdAndUpdate(req.params.messageId, { content: req.body.content },
  //{new: true} permet que notrte front affiche le message modifié
    { new: true })
    .then(updated => {
    if (!updated) {
      return res.json({ result: false, error: 'Message not found' });
    }
    res.json({ result: true, message: updated });
  });
});

//DELETE pour supprimer un message
router.delete('/:messageId', (req, res) => {
  Message.findByIdAndDelete(req.params.messageId).then(deleted => {
    if (!deleted) {
      return res.json({ result: false, error: 'Message not found' });
    }
    res.json({ result: true });
  });
});

// module.exports = router;
