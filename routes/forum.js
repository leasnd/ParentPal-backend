var express = require('express');
var router = express.Router();
const Forum = require('../models/forum');
const { checkBody } = require('../modules/checkBody');

//Afficher tous les posts du forum, à l'arrivée sur la page
//(optionnel) Si possible en ordre décroissant. Je regarde comment faire
router.get('/', (req, res) => {
	Forum.find()
    .then(posts => {
	 res.json({ result: true, posts });
	})
    .catch(err => {
      res.json({ result: false, error: err.message });
    });
}); 

//créer un nouveau post
router.post('/', (req, res) => {
  //Un checkBody pour s'assurer que le user a rempli tous les champs
  if (!checkBody(req.body, ['user_id', 'title', 'content'])) {
    res.json({ result: false, error: 'Missing or empty fields' });
    return;
  }

  const newPost = new Forum({
  user_id: req.body.user_id,
  title: req.body.title,
  content: req.body.content,
      });

 newPost.save()
    .then(post => {
    res.json({ result: true, post });
    })
    .catch(err => {
    res.json({ result: false, error: err.message });
    });
});


//récupérer tous les posts d'un user
//(optionnel) Si possible en ordre décroissant. Je regarde comment faire
router.get('/user/:user_id', (req, res) => {
	Forum.find({user_id: req.params.user_id})
  .then(posts => {
    res.json({ result: true, posts });
  })
  .catch(err => res.json({ result: false, error: err }));
});


//récupérer un post précis
router.get('/:postId', (req, res) => {
  Forum.findById(req.params.postId)
    .then(post => {
      if (!post) {
        return res.json({ result: false, error: 'Post not found' });
      }
      res.json({ result: true, post });
    })
    .catch(err => {
      res.json({ result: false, error: err.message });
    });
});


//modifier un post
//Il faut que seul le user puisse faire les modif
router.put('/:postId', (req, res) => {
  if (!checkBody(req.body, ['user_id'])) {
    return res.json({ result: false, error: 'Missing or wrong user_id' });
  }

  const updateFields = {};
  if (req.body.title) updateFields.title = req.body.title;
  if (req.body.content) updateFields.content = req.body.content;

  Forum.updateOne({ _id: req.params.postId, user_id: req.body.user_id }, updateFields)
  .then(updatedPost => {
    if (!updatedPost) {
      return res.json({ result: false, error: 'Not allowed or post not found', });
    }
    res.json({ result: true, post: updatedPost });
  })
  .catch(err => {
    res.json({ result: false, error: err.message });
  });
});

//supprimer un post
//Il faut que seul le user puisse faire la suppression
router.delete('/:postId', (req, res) => {
  if (!checkBody(req.body, ['user_id'])) {
    return res.json({ result: false, error: 'Missing or wrong user_id' });
  }

  Forum.findOneAndDelete({ _id: req.params.postId, user_id: req.body.user_id })
    .then(deletedPost => {
      if (!deletedPost) {
        return res.json({
          result: false,
          error: 'Not allowed to delete or post not found',
        });
      }
      res.json({ result: true, deletedPost });
    })
    .catch(err => {
      res.json({ result: false, error: err.message });
    });
})

//Supprimer un commentaire,seulement par son auteur (merci ChatGPT)
router.delete('/:postId/comments/:commentId', (req, res) => {
  if (!checkBody(req.body, ['user_id'])) {
    return res.json({ result: false, error: 'Missing user_id' });
  }

  Forum.findById(req.params.postId)
    .then(post => {
      if (!post) {
        return res.json({ result: false, error: 'Post not found' });
      }

      const comment = post.comments.id(req.params.commentId);
      if (!comment) {
        return res.json({ result: false, error: 'Comment not found' });
      }

      if (comment.user_id.toString() !== req.body.user_id) {
        return res.json({ result: false, error: 'Not allowed' });
      }

      comment.remove();
      return post.save();
    })
    .then(updatedPost => {
      res.json({ result: true, post: updatedPost });
    })
    .catch(err => {
      res.json({ result: false, error: err.message });
    });
});

module.exports = router;