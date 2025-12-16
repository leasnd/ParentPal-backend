// routes/favorites.js
// Gestion des articles favoris d’un utilisateur
// - POST /favorites/toggle  → ajouter / retirer un favori
// - GET  /favorites/:token  → récupérer les favoris du user

import express from "express";
import User from "../models/users.js";

const router = express.Router();


/**
 * POST /favorites/toggle
 * body : { token, article }
 * article doit contenir au minimum : articleId
 */
router.post("/toggle", async (req, res) => {
  try {
    const { token, article } = req.body;

    //  Sécurité minimale
    if (!token || !article?.articleId) {
      return res.json({
        result: false,
        error: "Token ou article manquant",
      });
    }

    //  Récupération de l'utilisateur
    const user = await User.findOne({ token });
    if (!user) {
      return res.json({
        result: false,
        error: "Utilisateur introuvable",
      });
    }

    //  CORRECTION CRITIQUE
    // Certains users ont encore children = false en DB
    // → Mongoose bloque le save()
    if (!Array.isArray(user.children)) {
      user.children = [];
    }

    // Toggle favori
    const index = user.favorites.findIndex(
      (fav) => fav.articleId === article.articleId
    );

    let isFavorite;

    if (index >= 0) {
      // Déjà en favori = on retire
      user.favorites.splice(index, 1);
      isFavorite = false;
    } else {
      // Pas en favori = on ajoute
      user.favorites.push(article);
      isFavorite = true;
    }

    // Sauvegarde
    await user.save();

    //  Réponse OK
    res.json({
      result: true,
      isFavorite,
      favorites: user.favorites,
    });
  } catch (error) {
    console.error("Erreur toggle favoris :", error);
    res.status(500).json({
      result: false,
      error: "Erreur serveur favoris",
    });
  }
});

/**
 * GET /favorites/:token
 * Récupère tous les favoris de l'utilisateur
 */
router.get("/:token", async (req, res) => {
  try {
    // Anti-cache (important pour le front)
    res.set("Cache-Control", "no-store");

    const user = await User.findOne({ token: req.params.token });
    if (!user) {
      return res.json({
        result: false,
        error: "Utilisateur introuvable",
      });
    }

    res.json({
      result: true,
      favorites: user.favorites || [],
    });
  } catch (error) {
    console.error(" Erreur récupération favoris :", error);
    res.status(500).json({
      result: false,
      error: "Erreur serveur favoris",
    });
  }
});

export default router;
