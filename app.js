import "dotenv/config";


import express from "express";
import path from "path";
import cookieParser from "cookie-parser";
import logger from "morgan";
import fileUpload from "express-fileupload";



// ne pas enlever svp !!!! Ça permet de continuer à se servir des fichiers statiques (public/) sans casser le fichier app. avec le passage en EsModule
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Connexion DB
import "./models/connection.js";

// Routes
import indexRouter from "./routes/index.js";
import usersRouter from "./routes/users.js";
import articlesRouter from "./routes/articles.js";
import childrenRouter from "./routes/children.js";
import aiRouter from "./routes/ai.js";
import chatRouter from "./routes/chat.js";
import forumRouter from "./routes/forum.js";
import favoritesRouter from "./routes/favorites.js";
import CloudinaryRouter from "./routes/cloudinary.js";
import ChildPhotoRouter from "./routes/childPhoto.js";


// import messagesRouter from "./routes/messages.js";

const app = express();

app.use(fileUpload());
app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

app.use('/', indexRouter);
app.use('/users', usersRouter);
app.use('/children', childrenRouter);
app.use('/articles', articlesRouter);
app.use("/favorites", favoritesRouter);
app.use('/chat', chatRouter);
app.use('/forum', forumRouter);
app.use('/', CloudinaryRouter)
app.use('/', ChildPhotoRouter)
// app.use('/messages', messagesRouter);
app.use('/ai', aiRouter);

export default app;