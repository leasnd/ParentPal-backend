const mongoose = require('mongoose');

const forumSchema = mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'users' },
  name:String,
  title: String,
  email:String,
  content: String,
  createdAt: { type: Date, default: Date.now },

  //tableau des commentaires. sinon c'etait trop chaotique
  comments: [{
    userid: { type: mongoose.Schema.Types.ObjectId, ref: 'users' },
    content: String,
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
  }]
});

const Forum = mongoose.model('forums', forumSchema);

module.exports = Forum;
