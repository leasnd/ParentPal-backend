const mongoose = require('mongoose');

const childrenSchema = mongoose.Schema({
    user_id:{ type: mongoose.Schema.Types.ObjectId, ref: 'users' },
    name:String,
    birthday: Date,
    photo_url:String,
    video_url:String,
    note:String

})

const Children= mongoose.model('childrens', childrenSchema);

module.exports = Children;