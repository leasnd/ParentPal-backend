import express from "express";
import Message from "../models/messages.js";
import User from "../models/users.js";
import { checkBody } from "../modules/checkBody.js";

const router = express.Router();


// POST /messages – créer un message dans un chat
// {
//   "chat_id": "...",
//   "content": "Bonjour",
//   "isAI": false
// }

router.post('/', async (req, res) => {
  if (!checkBody(req.body, ['token', 'forum_id', 'content'])) {
    return res.json({ result: false, error: 'Missing or empty fields' });
  }

  try {
    const user = await User.findOne({ token: req.body.token });
    if (!user) {
      return res.json({ result: false, error: 'Invalid token' });
    }

    const newMessage = new Message({
      forum_id: req.body.forum_id,
      user_id: user._id,
      content: req.body.content,
      //La ligne ci-dessous (isAi) nous permet "d'automatiser" l'info:
     //est-ce que le message vient du Chat IA ou pas 
     //si le req.body.isAI existe on est ok
     //si le req.body.isAI n’existe pas (on reçoit null ou undefined), ça se met automatiquement en "false"
      isAI: req.body.isAI ?? false,
      created_at: new Date(),//date automatique
    });

  const message = await newMessage.save();
      res.json({ result: true, message: saved });

  } catch (error) {
    console.error(error);
    res.status(500).json({ result: false, error: 'Server error' });
  }
});

// GET pour récupérer tous les messages d’un chat
router.get('/:forumId', async (req, res) => {
  try {
    const messages = await Message.find({ forum_id: req.params.forumId });

    res.json({ result: true, messages });
  } catch (err) {
    console.error(err);
    res.status(500).json({ result: false, error: err.message });
  }
});


//PUT pour modifier un message
router.put('/:messageId', async (req, res) => {
  if (!checkBody(req.body, ['token', 'content'])) {
    return res.json({ result: false, error: 'Missing token or content' });
  }

  try {
    const user = await User.findOne({ token: req.body.token });
    if (!user) {
      return res.json({ result: false, error: 'Invalid token' });
    }
  //Avec le findByIdAndUpdate, je cherche le messageId + le user_id 
  // (comme ça je sais que c'est le message de mon user)
  // et je modifie le content
const updated = await Message.findOneAndUpdate(
      { _id: req.params.messageId, user_id: user._id },
      { content: req.body.content },  
      { new: true })//{new: true} permet que notrte front affiche le message modifié
    if (!updated) {
      return res.json({ result: false, error: 'Not allowed or message not found' });
    }

    res.json({ result: true, message: updated });
  } catch (err) {
    res.json({ result: false, error: err.message });
  }
});

//DELETE pour supprimer un message (encore et toujours via le token)
router.delete('/:messageId', async (req, res) => {
  if (!checkBody(req.body, ['token'])) {
    return res.json({ result: false, error: 'Missing token' });
  }

  try {
    const user = await User.findOne({ token: req.body.token });
    if (!user) {
      return res.json({ result: false, error: 'Invalid token' });
    }

    const deleted = await Message.findOneAndDelete({
      _id: req.params.messageId,
      user_id: user._id,
    });

    if (!deleted) {
      return res.json({ result: false, error: 'Not allowed or message not found' });
    }

    res.json({ result: true });
  } catch (err) {
    res.json({ result: false, error: err.message });
  }
});


export default router;
