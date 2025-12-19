import express from "express";
import Message from "../models/message.js";
import { GoogleGenerativeAI } from "@google/generative-ai";
import users from "../models/users.js";

import { createRequire } from "module";


const router = express.Router();
  const apiKeyStats = {};

router.post("/send", async (req, res) => {

  
const randomNumber = Math.floor(Math.random()*10)+1;

const keyName = `GEMINI_API_KEY${randomNumber}`;
const apiKey = process.env[keyName];


apiKeyStats[keyName] = (apiKeyStats[keyName] || 0) + 1;

const keyrestantes = 20 - apiKeyStats[keyName]
console.log(`[GEMINI] ${keyName} appelée ${apiKeyStats[keyName]} fois, usage restant : ${keyrestantes}`);


const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });
  console.log('clé utiisée :', randomNumber)
  
  try {
    const { userId, content,name, hasChild, conversationId } = req.body;

    
    const user = await users.findById(userId).select("name");
    console.log('le user :',user.name)
    const userMessage = await Message.create({
      userId,
      content,
      name : user.name,
      hasChild,
      conversationId,
      isAI: false,
    });

  // 1. Récupération de l’historique
const history = await Message.find({ conversationId }).sort({ createdAt: 1 });

// 2. On prépare l’historique pour Gemini
const formattedHistory = [];

// --- PREMIER MESSAGE : on ajoute le systemPrompt ---
  formattedHistory.push({
    role: "user",
    parts: [{
      text: `
[INSTRUCTION POUR L'IA — NE PAS RÉPONDRE À CE MESSAGE]

Tu es ParentPal, une IA spécialisée dans :
- la parentalité
- la grossesse
- l’éducation
- l’enfance
- l’avant-naissance

Règles :
1. Tu es bienveillant, courtois et poli.
2. Tu ne parles QUE de parentalité, grossesse, éducation ou enfance.
3. Si la question sort de ce cadre, tu réponds poliment que tu ne peux pas traiter ce sujet.
4. Le prénom de l'utilisateur est ${user.name}

Fin des instructions.
      `
    }]
  });



history.forEach(msg => {
  formattedHistory.push({
    role: msg.isAI ? "model" : "user",
    parts: [{ text: msg.content }]
  });
});

const chat = model.startChat({
  history: formattedHistory
});
const result = await chat.sendMessage(content);

    const aiContent = result.response.text();

    const aiMessage = await Message.create({
      userId,
      conversationId,
      content: aiContent,
      isAI: true,
    });

    res.json({ userMessage, aiMessage });
  } catch (err) {
    console.error("Erreur /chat/send:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});



 // Renvoie tout l'historique trié

router.get("/history/:userId/:conversationId", async (req, res) => {
  const { userId, conversationId } = req.params;

  try {
    const messages = await Message.find({
      conversationId,
      userId
    }).sort({ createdAt: 1 });

    res.json(messages);
  } catch (err) {
    console.error("Erreur /chat/history:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

router.get("/history/:conversationId", async (req, res) => {
  try {
    const { conversationId } = req.params;

    const messages = await Message.find({
      conversationId: conversationId,
    })
      .sort({ createdAt: 1 });

    if (!messages || messages.length === 0) {
      return res.json({ result: false, error: "Conversation not found" });
    }
    console.log(conversationId)
    res.json({ result: true, messages });
  } catch (err) {
    res.json({ result: false, error: err.message });
  }
});


// pour récuperer toutes les conversations par user
router.get("/list/:userId", async (req, res) => {
  const userId = req.params.userId;

  try {
    const messages = await Message.find({ userId: userId });
    const conversations = [];

    messages.forEach((msg) => {
      const exists = conversations.find(
        (c) => c._id === msg.conversationId
      );
      if (!exists) {
        conversations.push({
          _id: msg.conversationId,
          title: msg.conversationId,
          content: msg.content,
          created_at: msg.createdAt,
          userId: msg.userId,
        });
      }
    });
    res.json({
      result: true,
      conversations: conversations,
    });

  } catch (err) {
    console.log("Erreur /chat/history :", err);
    res.json({ result: false, error: "Erreur serveur" });
  }
});
router.delete('/:userId/:conversationId', async (req, res) => {
 
  try {
    console.log('supprimé par rapport à ces infos :',req.params)
    const deleted = await Message.deleteMany({
      
      conversationId: req.params.conversationId,
      userId:req.params.userId,
    });

    if (deleted.deletedCount === 0) {
      return res.json({ result: false, error: 'Conversation not found' });
    }

    res.json({ result: true, deleted: deleted.deletedCount });
  } catch (err) {
    res.json({ result: false, error: err.message });
  }
});

// renommer une conv
router.put("/rename", async (req, res) => {
  try {
    const { conversationId, newName } = req.body;

    await Message.updateMany(
      { conversationId },
      { conversationId: newName }
    );

    res.json({ success: true });
  } catch (err) {
    console.error("Erreur rename:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});
export default router;