const mongoose = require('mongoose');

const chatSchema = mongoose.Schema({
    sender_id:{ type: mongoose.Schema.Types.ObjectId, ref: 'users' },
    receiver_id:{ type: mongoose.Schema.Types.ObjectId, ref: 'users' },
    content: String,

},{
    timestamps: true,
});

const Chat= mongoose.model('chats', chatSchema);

module.exports = Chat;