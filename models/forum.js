const mongoose = require('mongoose');

const forumSchema = mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'users' },
  name:String,
  title: String,
  email:String,
  content: String,
  created_at: Date,

  comments: [{//tableau des commentaires. sinon c'etait trop chaotique
    userid: { type: mongoose.Schema.Types.ObjectId, ref: 'users' },
    content: String,
    created_at: Date
  }]
});

const Forum = mongoose.model('forums', forumSchema);

module.exports = Forum;
