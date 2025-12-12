const mongoose = require('mongoose');

const userSchema = mongoose.Schema({
  
  name: String,
  email: String,
  password: String,
  situation: String,
  children: Boolean,
  token: String,
favorites: [
  {
    title: String,
    description: String,
    image: String,
    url: String,
    date: String,
    source: String,
  },
],


}); 

const User= mongoose.model('users', userSchema);

module.exports = User;