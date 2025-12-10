const mongoose = require('mongoose');

const messageSchema = mongoose.Schema({
   
    // forum_id: { type: mongoose.Schema.Types.ObjectId, ref:'forums' },
    userId: { type: mongoose.Schema.Types.ObjectId, ref:'users' },
    content: String,
    createdAt: { type: Date, default: Date.now },
    isAI:Boolean,

})

const Message= mongoose.model('messages', messageSchema);

module.exports = Message;