// models/Article.js
// Champs :
//  - title       : titre visible dans la liste
//  - description : résumé affiché dans ArticleCard
//  - content     : contenu long affiché dans ArticleDetailScreen
//  - image       : URL image affichée dans toutes les vues
//  - ageMin/Max  : filtres d’âge pour un tri intelligent
//  - date        : date de publication

import mongoose from "mongoose";

const articleSchema = mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },

  description: {
    type: String,
    required: true,
    maxlength: 300, // petit texte d’intro
  },

  content: {
    type: String,
    required: true,
  },

  image: {
    type: String,
    required: true,
  },
// Optionnel : filtrage par âge
  ageMin: Number,
  ageMax: Number,

 // Date affichée dans ArticleDetail
  date: {
    type: Date,
    default: Date.now,
  },

  tags: [String],

  author: {
    type: String,
    default: "ParentPal AI", // temporaire
  },
});

// Export du modèle
module.exports = mongoose.model("articles", articleSchema);

export default User;
