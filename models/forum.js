const mongoose = require('mongoose');

const forumSchema = mongoose.Schema({
  user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'users' },
  title: String,
  content: String,
  created_at: Date,

  comments: [{//tableau des commentaires. sinon c'etait trop chaotique
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'users' },
    content: String,
    created_at: Date
  }]
});

const Forum = mongoose.model('forums', forumSchema);

module.exports = Forum;
