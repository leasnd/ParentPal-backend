const mongoose = require('mongoose');

const messageSchema = mongoose.Schema({
   
    message_id:{type: mongoose.Schema.Types.ObjectID, ref:'chats'},
    content: String,
    created_at:Date,
    updated_at:Date,
    isAI:Boolean,

})

const Message= mongoose.model('messages', messageSchema);

module.exports = Message;