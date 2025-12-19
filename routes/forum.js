import express from "express";
import Forum from "../models/forum.js";
import User from "../models/users.js";
import { checkBody } from "../modules/checkBody.js";
import mongoose from "mongoose";

const router = express.Router();



router.get('/', async (req, res) => {
  try {
    const posts = await Forum.find().populate('userId', 'name email');

    res.json({ result: true, posts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ result: false, error: err.message });
  }
});



// Créer un post via le token (async/await au lieu de .then)
router.post('/', async (req, res) => {
  try {
    console.log("BODY POST REÇU :", req.body);

    if (!checkBody(req.body, ['token', 'title', 'content'])) {
      return res.json({ result: false, error: 'Missing or empty fields' });
    }

    const user = await User.findOne({ token: req.body.token });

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

    const post = await newPost.save();

    res.json({ result: true, post });

  } catch (err) {
    res.json({ result: false, error: err.message });
  }
});


// Récupérer les posts d'un utilisateur
router.get('/user/:userId', async (req, res) => {
  try {
    const posts = await Forum.find({ userId: req.params.userId });
    res.status(200).json({ result: true, posts });
  } catch (err) {
    console.error(err);
    res.status(500).json({ result: false, error: 'Database error' });
  }
});

// Récupérer un post via son ID
router.get('/:postId', async (req, res) => {
  try {
    const post = await Forum.findById(req.params.postId)
      .populate('userId', 'email children name photo')
      .populate('comments.userId', 'name email photo');
      console.log("USER DU POST :", post.userId);


      


    if (!post) {
      return res.json({ result: false, error: 'Post not found' });
    }

    res.json({ result: true, post });
  } catch (err) {
    res.json({ result: false, error: err.message });
  }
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
  console.log('action delete post demandée :', req.params);

  try {

    const token = req.headers.authorization?.replace("Bearer ", "");
    if (!token) {
      console.log('test 1');
      return res.json({ result: false, error: 'Missing token' });
    }

    const user = await User.findOne({ token });
    if (!user) {
      console.log('test 2');
      return res.json({ result: false, error: 'Invalid token' });
    }

  
    const post = await Forum.findById(req.params.postId);
    if (!post) {
      return res.json({ result: false, error: 'Post not found' });
    }

    if (post.userId.toString() !== user._id.toString()) {
     
      return res.json({ result: false, error: 'Not allowed' });
    }

    await Forum.deleteOne({ _id: req.params.postId });
    console.log('post supprimé correctement');
    res.json({ result: true, deletedPost: post });

  } catch (err) {
    res.json({ result: false, error: err.message });
  }
});

// ajouter un commentaire si le post existe
router.post("/:postId/comment", async (req, res) => {
  console.log('réception du post :',req.body)
  const { content, userId, name } = req.body;
  const post = await Forum.findById(req.params.postId);
  if (!post) {
    return res.json({ result: false, error: "Post not found" });
  }
  const newComment = {
    _id: new mongoose.Types.ObjectId(),
    userId,
    content,
    created_at: new Date(),
  };
  post.comments.push(newComment);
  await post.save();
  res.json({ result: true, comment: newComment });
});


// Supprimer un commentaire
router.delete('/:postId/comments/:commentId', async (req, res) => {
  console.log('action delete demandée :', req.params);

  try {
    const token = req.headers.authorization?.replace("Bearer ", "");
    if (!token) {
      console.log('test 1')
      return res.json({ result: false, error: 'Missing token' });
    }

    const user = await User.findOne({ token });
    if (!user) {
      console.log('test 2')
      return res.json({ result: false, error: 'Invalid token' });
    }
    const post = await Forum.findById(req.params.postId);
    if (!post) {
      console.log('test 3')
      return res.json({ result: false, error: 'Post not found' });
    }

    const comment = post.comments.id(req.params.commentId);
    if (!comment) {
      console.log('test 4')
      return res.json({ result: false, error: 'Comment not found' });
    }

    const commentUserId =
      comment.userId?._id?.toString() || comment.userId?.toString();

    if (commentUserId !== user._id.toString()) {
      console.log('test 5')
      return res.json({ result: false, error: 'Not allowed' });
    }

    await Forum.updateOne(
      { _id: req.params.postId },
      { $pull: { comments: { _id: req.params.commentId } } }
    );

    const updatedPost = await Forum.findById(req.params.postId);

    res.json({ result: true, post: updatedPost ,});
    console.log('commentaire supprimé correctement')

  } catch (err) {
    res.json({ result: false, error: err.message });
  }
});

// like les posts
router.post('/:postId/like', async (req, res) => {
  console.log('post liké')
  const { token } = req.body;

  const user = await User.findOne({ token });
  if (!user) {
    return res.json({ result: false, error: 'Invalid token' });
  }
  const post = await Forum.findById(req.params.postId);
  if (!post) {
    return res.json({ result: false, error: 'Post not found' });
  }
  if (!Array.isArray(post.likes)) post.likes = [];
  const alreadyLiked = post.likes.some(id => id.toString() === user._id.toString());

  if (alreadyLiked) {
    post.likes = post.likes.filter(id => id.toString() !== user._id.toString());
  } else {
    post.likes.push(user._id);
  }
  await post.save();

  res.json({
    result: true,
    likes: post.likes.length,
    liked: post.likes.includes(user._id),
  });
});

export default router;
