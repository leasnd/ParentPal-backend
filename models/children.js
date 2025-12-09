const mongoose = require('mongoose');

const childrenSchema = mongoose.Schema({
    user_id:{ type: mongoose.Schema.Types.ObjectId, ref: 'users' },
    name:String,
    birthday: Date,
    size: Number, //Peut être String, à voir
    weight: Number, //Peut être String, à voir
    photo_url:[String], //ça nous fait un tableau de photos
    video_url:[String], //ça nous fait un tableau de videos
    note:String
})

const Children= mongoose.model('childrens', childrenSchema);

module.exports = Children;