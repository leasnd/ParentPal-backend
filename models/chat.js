const mongoose = require('mongoose');

const chatSchema = mongoose.Schema({
    user_id:{ type: mongoose.Schema.Types.ObjectId, ref: 'users' },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }

});

const Chat= mongoose.model('chats', chatSchema);

module.exports = Chat;