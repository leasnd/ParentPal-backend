import express from "express";
import Message from "../models/message.js";
import { GoogleGenerativeAI } from "@google/generative-ai";

import { createRequire } from "module";


const router = express.Router();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY5);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

router.post("/send", async (req, res) => {
  try {
    const { userId, content, hasChild, conversationId } = req.body;

    const userMessage = await Message.create({
      userId,
      content,
      hasChild,
      conversationId,
      isAI: false,
    });

    const history = await Message.find({ conversationId }).sort({ createdAt: 1 });

    const systemPrompt = `
      -tu es une IA parentPal, tu es là pour aider les parents et non parents dans leurs besoin vis à vis de la grossesse ou de la parentalité.
      tu es courtois, poli, bienveillant. tu ne parles d'aucun sujet excepté la parentalité / devenir parent et l'avant naissance.`
    const formattedHistory = history.map((msg) => ({
      role: msg.isAI ? "model" : "user",
      parts: [{ text: systemPrompt }],
    }));

    formattedHistory.push({
      role: "user",
      parts: [{ text: content }],
    });

    const result = await model.generateContent({
      contents: formattedHistory,
    });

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
export default router;