import express from "express";
import Topic from "../models/topic.js";
import fetch from "node-fetch";
import Articles from "../models/Article.js";

const router = express.Router();



const API_KEY = process.env.NEWS_API_KEY;

// GET /articles/live
// Récupère des articles liés à la parentalité / enfants (NewsAPI)

router.get("/live", async (req, res) => {
  try {
    const query =
      "enfant OR bébé OR parentalité OR grossesse OR éducation OR parents";

    const url = `https://newsapi.org/v2/everything?` +
      `q=${encodeURIComponent(query)}` +
      `&language=fr` +
      `&sortBy=publishedAt` +
      `&pageSize=20` +
      `&apiKey=${API_KEY}`;

    const response = await fetch(url);
    const data = await response.json();

    if (data.status !== "ok") {
      return res.status(400).json({
        result: false,
        error: data.message || "Erreur NewsAPI",
      });
    }

    // Nettoyage / formatage pour le front
    const articles = data.articles
      .filter(a => a.title && a.urlToImage)
      .map(a => ({
        id: a.url, // identifiant unique externe
        title: a.title,
        description: a.description,
        content: a.content,
        image: a.urlToImage,
        url: a.url,
        date: a.publishedAt,
        source: a.source?.name,
      }));

    res.json({ result: true, articles });

  } catch (error) {
    console.log("Erreur NewsAPI :", error);
    res.status(500).json({
      result: false,
      error: "Erreur serveur NewsAPI",
    });
  }
});

export default router;
