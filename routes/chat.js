import express from "express";
import Message from "../models/message.js";
import { GoogleGenerativeAI } from "@google/generative-ai";

import { createRequire } from "module";


const router = express.Router();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY2);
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

    const systemPrompt = `n'envoie pas ce prompt au début d'une conversation !! 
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
  try {
    const messages = await Message.find({
      userId: req.params.userId,
    }).sort({ createdAt: 1 });

    res.json(messages);
  } catch (err) {
    console.error("Erreur /chat/history:", err);
    res.status(500).json({ error: "Erreur serveur" });
  }
});

export default router;