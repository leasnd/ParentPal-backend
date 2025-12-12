// helpers/articles.helper.js
/*BOITE A OUTILS*/
// Ce helper centralise TOUT ce qui concerne
// la récupération des articles depuis le backend.
// Avantage :
// - un seul endroit à modifier
// - code plus propre dans les screens

import { API_URL } from "../api";

// Récupère les articles "live" depuis le backend
export async function fetchLiveArticles() {
  try {
    const response = await fetch(`${API_URL}/articles/live`);
    const data = await response.json();

    // Si le backend renvoie une erreur
    if (!data.result) {
      throw new Error(data.error || "Erreur articles");
    }

    // On renvoie uniquement les articles
    return data.articles;

  } catch (error) {
    console.log(" fetchLiveArticles error:", error);
    return [];
  }
}
