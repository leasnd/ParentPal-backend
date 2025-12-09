var express = require('express');
var router = express.Router();
const Forum = require('../models/forum');
const User = require('../models/users');
const { checkBody } = require('../modules/checkBody');



router.get('/', (req, res) => {
  Forum.find()
    .then(posts => res.json({ result: true, posts }))
    .catch(err => res.json({ result: false, error: err.message }));
});


// Créer un post via le token

router.post('/', (req, res) => {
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
        name: req.body.name,   
        email: req.body.email, 
        title: req.body.title,
        content: req.body.content,
        created_at: new Date(), 
      });

      return newPost.save();
    })
    .then(post => res.json({ result: true, post }))
    .catch(err => res.json({ result: false, error: err.message }));
});

// Récupérer les posts d'un utilisateur
router.get('/user/:userId', (req, res) => {
  Forum.find({ userId: req.params.userId })
    .then(posts => res.json({ result: true, posts }))
    .catch(err => res.json({ result: false, error: err.message }));
});

// Récupérer un post via son ID
router.get('/:postId', (req, res) => {
  Forum.findById(req.params.postId)
    .populate('userId', 'email children name')
    .then(post => {
      if (!post) return res.json({ result: false, error: 'Post not found' });
      res.json({ result: true, post });
    })
    .catch(err => res.json({ result: false, error: err.message }));
});

// Modifier un post
router.put('/:postId', async (req, res) => {
  if (!checkBody(req.body, ['token'])) {
    return res.json({ result: false, error: 'Missing token' });
  }

  try {
    const user = await User.findOne({ token: req.body.token });
    if (!user) return res.json({ result: false, error: 'Invalid token' });

    const updateFields = {};
    if (req.body.title) updateFields.title = req.body.title;
    if (req.body.content) updateFields.content = req.body.content;

    const updated = await Forum.updateOne(
      { _id: req.params.postId, userId: user._id },
      updateFields
    );

    if (updated.modifiedCount === 0) {
      return res.json({ result: false, error: 'Not allowed or post not found' });
    }

    res.json({ result: true });
  } catch (err) {
    res.json({ result: false, error: err.message });
  }
});


// Supprimer un post
router.delete('/:postId', async (req, res) => {
  if (!checkBody(req.body, ['token'])) {
    return res.json({ result: false, error: 'Missing token' });
  }

  try {
    const user = await User.findOne({ token: req.body.token });
    if (!user) return res.json({ result: false, error: 'Invalid token' });

    const deletedPost = await Forum.findOneAndDelete({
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

// Supprimer un commentaire

router.delete('/:postId/comments/:commentId', async (req, res) => {
  if (!checkBody(req.body, ['token'])) {
    return res.json({ result: false, error: 'Missing token' });
  }

  try {
    const user = await User.findOne({ token: req.body.token });
    if (!user) return res.json({ result: false, error: 'Invalid token' });

    const post = await Forum.findById(req.params.postId);
    if (!post) return res.json({ result: false, error: 'Post not found' });

    const comment = post.comments.id(req.params.commentId);
    if (!comment) return res.json({ result: false, error: 'Comment not found' });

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


//ajout ou suppression coeur par le user
router.post('/:postId/like', async (req, res) => {
  const { token } = req.body;
  const user = await User.findOne({ token });

  if (!user) {
    return res.json({ result: false, error: 'Invalid token' });
  }

  const post = await Forum.findById(req.params.postId);
  if (!post) {
    return res.json({ result: false, error: 'Post not found' });
  }

  const alreadyLiked = post.likes.some(id => id.toString() === user._id.toString());


  if (alreadyLiked) {
    post.likes = post.likes.filter(id => id.toString() !== user._id.toString());
  } else {
    post.likes.push(user._id);
  }

  await post.save();
  res.json({ result: true, likes: post.likes.length, liked: !alreadyLiked });
});


//ajout ou suppression coeur par le user
router.post('/:postId/like', async (req, res) => {
  const { token } = req.body;
  const user = await User.findOne({ token });

  if (!user) {
    return res.json({ result: false, error: 'Invalid token' });
  }

  const post = await Forum.findById(req.params.postId);
  if (!post) {
    return res.json({ result: false, error: 'Post not found' });
  }

  const alreadyLiked = post.likes.some(id => id.toString() === user._id.toString());


  if (alreadyLiked) {
    post.likes = post.likes.filter(id => id.toString() !== user._id.toString());
  } else {
    post.likes.push(user._id);
  }

  await post.save();
  res.json({ result: true, likes: post.likes.length, liked: !alreadyLiked });
});

module.exports = router;
