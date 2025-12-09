var express = require('express');
var router = express.Router();
const Forum = require('../models/forum');
const User = require('../models/users');
const { checkBody } = require('../modules/checkBody');

//Afficher tous les posts du forum, à l'arrivée sur la page
//(optionnel) Si possible en ordre décroissant. Je regarde comment faire
router.get('/', (req, res) => {
  Forum.find()
    .then(posts => res.json({ result: true, posts }))
    .catch(err => res.json({ result: false, error: err.message }));
});


// créé un post mais via le token plutôt que par le userID qu'on avait avant (vu avec Armand)
router.post('/', (req, res) => {
  //Un checkBody pour s'assurer que le user a rempli tous les champs
   console.log("BODY REÇU :", req.body);
  if (!checkBody(req.body, ['token', 'title', 'content'])) {
    return res.json({ result: false, error: 'Missing or empty fields' });
  }

User.findOne({ token: req.body.token })
  .then(user => {
    if (!user) {
      return res.json({ result: false, error: 'Invalid token' });
    }

 const newPost = new Forum({
       userId: user._id,
       title: req.body.title,
       content: req.body.content,
       created_at: new Date(),
     });
    return newPost.save();
  })
  .then(post => res.json({ result: true, post }))
  .catch(err => res.json({ result: false, error: err.message }));})

//récupérer tous les posts d'un user (encore avec le token)
//(optionnel) Si possible en ordre décroissant. Je regarde comment faire
router.post('/my-posts', async (req, res) => {
  if (!checkBody(req.body, ['token'])) {
    return res.json({ result: false, error: 'Missing token' });
  }

  try {
    const user = await User.findOne({ token: req.body.token });
    if (!user) {
      return res.json({ result: false, error: 'Invalid token' });
    }

    const posts = await Forum.find({ userId: user._id });
    res.json({ result: true, posts });
  } catch (err) {
    res.json({ result: false, error: err.message });
  }
});

// pour récupérer uner oute avec l'id du post
router.get('/:postId', (req, res) => {
  Forum.findById(req.params.postId)
   .populate('userId', 'email children name')
    .then(post => {
      if (!post) return res.json({ result: false, error: 'Post not found' });
      res.json({ result: true, post });
    })
    .catch(err => res.json({ result: false, error: err.message }));
});

// pour pouvoir modifier un post (pas en place dans le frontend)
router.put('/:postId', (req, res) => {
  if (!checkBody(req.body, ['userId'])) {
    return res.json({ result: false, error: 'Missing or wrong userId' });
  }

  const updateFields = {};
  if (req.body.title) updateFields.title = req.body.title;
  if (req.body.content) updateFields.content = req.body.content;
//Sécurité pour vérifier le token
  try {
      const user = User.findOne({ token: req.body.token });
      if (!user) {
        return res.json({ result: false, error: 'Invalid token' });
      }

 const updated = Forum.updateOne(
       { _id: req.params.postId, userId: user._id },updateFields);
 //est-ce que c'est bien notre user
     if (updated.modifiedCount === 0) {
       return res.json({ result: false, error: 'Not allowed or post not found' });
     }
 
     res.json({ result: true });
   } catch (err) {
     res.json({ result: false, error: err.message });
   }
 });

// supprime un post (toujours avec le token)
router.delete('/:postId', (req, res) => {
  if (!checkBody(req.body, ['token'])) {
    return res.json({ result: false, error: 'Missing token' });
  }

  try {
    const user = User.findOne({ token: req.body.token });
    if (!user) {
      return res.json({ result: false, error: 'Invalid token' });
    }

    const deletedPost = Forum.findOneAndDelete({
      _id: req.params.postId,
      userId: user._id,
    });

    if (!deletedPost) {
      return res.json({ result: false, error: 'Not allowed or post not found' });
    }

    res.json({ result: true, deletedPost });
  } catch (err) {
    res.json({ result: false, error: err.message });
  }
});

// supprime un commentaire
router.delete('/:postId/comments/:commentId', async (req, res) => {
  if (!checkBody(req.body, ['token'])) {
    return res.json({ result: false, error: 'Missing token' });
  }
//Sécurités pourn vérifier le token, si le post existe, si le commentaire existe 
// et si c'est le commentaire du user
  try {
    const user = await User.findOne({ token: req.body.token });
    if (!user) {
      return res.json({ result: false, error: 'Invalid token' });
    }

    const post = await Forum.findById(req.params.postId);
    if (!post) {
      return res.json({ result: false, error: 'Post not found' });
    }

    const comment = post.comments.id(req.params.commentId);
    if (!comment) {
      return res.json({ result: false, error: 'Comment not found' });
    }

    if (comment.userId.toString() !== user._id.toString()) {
      return res.json({ result: false, error: 'Not allowed' });
    }

    comment.remove();
    const updatedPost = await post.save();
    res.json({ result: true, post: updatedPost });
  } catch (err) {
    res.json({ result: false, error: err.message });
  }
});

module.exports = router;