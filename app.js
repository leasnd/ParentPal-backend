require('dotenv').config();
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
require('./models/connection');


var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
// var articlesRouter = require('./routes/articles');
var childrenRouter = require('./routes/children');
var aiRouter= require('./routes/ai');
var chatRouter = require('./routes/chat');
var forumRouter = require('./routes/forum');
// var messagesRouter = require('./routes/messages');


var app = express();

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/children', childrenRouter);
// app.use('/articles', articlesRouter);
app.use('/chat', chatRouter);
app.use('/forum', forumRouter);
// app.use('/messages', messagesRouter);
app.use('/ai', aiRouter);



module.exports = app;
