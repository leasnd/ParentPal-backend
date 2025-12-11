// ROUTE ARTICLES LIVE — Version Optimisée (moins de Google News)

const express = require("express");
const router = express.Router();
const fetch = require("node-fetch");
require("dotenv").config();

const API_KEY = process.env.NEWS_API_KEY;
console.log(" NEWS_API_KEY =", API_KEY);

// GET /articles/live — Actualités FR sur parentalité / enfants
router.get("/live", async (req, res) => {
  try {
    //Nouvelle requête beaucoup plus propre + filtrée
    const url =
      `https://newsapi.org/v2/everything` +
      `?q=enfant+OR+bebe+OR+bébé+OR+parentalité+OR+parents+OR+grossesse+OR+éducation+OR+famille` +
      `&language=fr` +
      `&sortBy=publishedAt` +
      `&pageSize=40` +
      `&excludeDomains=google.com,news.google.com` +  //  On vire Google News
      `&apiKey=${API_KEY}`;

    const response = await fetch(url);
    const data = await response.json();

    // Erreur NewsAPI (clé incorrecte, quota, etc.)
    if (data.status !== "ok") {
      return res.status(400).json({
        result: false,
        error: data.message || "Erreur NewsAPI",
      });
    }

    // Nettoyage — enlever les articles sans vrai contenu
    let articles = data.articles.filter(
      (a) => a.title && a.description && a.urlToImage
    );

    // Enlever doublons par titre
    const seen = new Set();
    articles = articles.filter((a) => {
      if (seen.has(a.title)) return false;
      seen.add(a.title);
      return true;
    });

    //  Formattage final envoyé au front
    articles = articles.map((a) => ({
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
      error: "Erreur serveur : impossible de contacter NewsAPI",
    });
  }
});

module.exports = router;
