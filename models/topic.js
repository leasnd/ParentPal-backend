const mongoose = require('mongoose');

const chatSchema = mongoose.Schema({
        title:String,
        description:String,
        articles:[{
            topic:{ type: mongoose.Schema.Types.ObjectId, ref: 'users' },
            title:String,
            content:String,
            image_url:String,
        }]

})

const Chat= mongoose.model('chats', chatSchema);

module.exports = Chat;