// routes/favorites.js

// Gère les articles favoris d’un utilisateur
// - POST   /favorites/toggle =  ajouter / retirer un favori
// - GET    /favorites        = récupérer les favoris du user

const express = require("express");
const router = express.Router();
const User = require("../models/users");


// POST /favorites/toggle
// body : { token, article }

router.post("/toggle", async (req, res) => {
  const { token, article } = req.body;

  if (!token || !article?.url) {
    return res.json({ result: false, error: "Données manquantes" });
  }

  try {
    const user = await User.findOne({ token });
    if (!user) {
      return res.json({ result: false, error: "Utilisateur introuvable" });
    }

    // On vérifie si l'article est déjà en favoris
    const alreadyFavorite = user.favorites.find(
      (fav) => fav.url === article.url
    );

    if (alreadyFavorite) {
      // Retirer des favoris
      user.favorites = user.favorites.filter(
        (fav) => fav.url !== article.url
      );
    } else {
      // Ajouter aux favoris
      user.favorites.push(article);
    }

    await user.save();

    res.json({
      result: true,
      favorites: user.favorites,
      isFavorite: !alreadyFavorite,
    });

  } catch (error) {
    console.log("Erreur favoris :", error);
    res.json({ result: false, error: "Erreur serveur" });
  }
});

// GET /favorites/:token

router.get("/:token", async (req, res) => {
  try {
    const user = await User.findOne({ token: req.params.token });
    if (!user) {
      return res.json({ result: false, error: "Utilisateur introuvable" });
    }

    res.json({ result: true, favorites: user.favorites });
  } catch (error) {
    res.json({ result: false, error: "Erreur serveur" });
  }
});

module.exports = router;
