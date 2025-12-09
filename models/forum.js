const mongoose = require('mongoose');

const forumSchema = mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'users' },
  name:String,
  title: String,
  email:String,
  content: String,
<<<<<<< HEAD
  createdAt: { type: Date, default: Date.now },

  //tableau des commentaires. sinon c'etait trop chaotique
  comments: [{
    userid: { type: mongoose.Schema.Types.ObjectId, ref: 'users' },
    content: String,
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
=======
  created_at: { type: Date, default: Date.now },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'users' }],

  comments: [{//tableau des commentaires. sinon c'etait trop chaotique
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'users' },
    content: String,
    created_at: { type: Date, default: Date.now },
>>>>>>> backend
  }]
});

const Forum = mongoose.model('forums', forumSchema);

module.exports = Forum;
