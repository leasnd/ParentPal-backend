const mongoose = require('mongoose');

const connectionString = 'mongodb+srv://fhls_db_user:LaCapsule33@cluster0.nhihaoi.mongodb.net/ParentPalAI'

mongoose.connect(connectionString, { connectTimeoutMS: 2000 })
  .then(() => console.log('Database connected'))
  .catch(error => console.error(error));



