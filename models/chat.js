const mongoose = require('mongoose');

const chatSchema = mongoose.Schema({
    user_id:{ type: mongoose.Schema.Types.ObjectId, ref: 'users' },
    created_at:Date,
    updated_at:Date,

});

const Chat= mongoose.model('chats', chatSchema);

module.exports = Chat;