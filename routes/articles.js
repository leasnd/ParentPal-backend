import express from "express";
import Article from "../models/Article.js";

const router = express.Router();

// =======================================================
// GET /articles
// Articles ParentPal stockés en base (DB)

router.get("/", async (req, res) => {
  try {
    const articles = await Article.find().sort({ date: -1 });

    res.json({
      result: true,
      articles,
    });
  } catch (error) {
    console.error("Erreur articles DB :", error);
    res.status(500).json({
      result: false,
      error: "Erreur serveur articles",
    });
  }
});


// GET /articles/internal
// Articles internes ParentPal (si besoin plus tard)

router.get("/internal", async (req, res) => {
  try {
    const articles = await Article.find({ internal: true }).sort({ date: -1 });

    res.json({
      result: true,
      articles,
    });
  } catch (error) {
    console.error("Erreur articles internes :", error);
    res.status(500).json({
      result: false,
      error: "Erreur serveur articles internes",
    });
  }
});

// GET /articles/:id
// Récupérer un article par son ID

router.get("/:id", async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);

    if (!article) {
      return res.json({
        result: false,
        error: "Article introuvable",
      });
    }

    res.json({
      result: true,
      article,
    });
  } catch (error) {
    console.error("Erreur article by id :", error);
    res.json({
      result: false,
      error: "ID invalide ou erreur serveur",
    });
  }
});

export default router;
