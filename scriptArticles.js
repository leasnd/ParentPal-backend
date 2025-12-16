// scriptArticles.js
// Script d’initialisation  des articles ParentPal
//  À lancer MANUELLEMENT avec : node scriptArticles.js
//  Sert à remplir la base MongoDB avec des articles éditoriaux maîtrisés

import mongoose from "mongoose";
import Article from "./models/Article.js"; 



const connectionString =
  "mongodb+srv://fhls_db_user:LaCapsule33@cluster0.nhihaoi.mongodb.net/ParentPalAI";

mongoose
  .connect(connectionString, { connectTimeoutMS: 2000 })
  .then(() => console.log(" Database connected for seed"))
  .catch((error) => console.error(" Mongo connection error:", error));

//  ARTICLES PARENTPAL


const articles = [
  {
    title: "Aider son enfant à gérer ses colères sans crier",
    description:
      "Les colères font partie du développement émotionnel de l’enfant. Comprendre ce qui se joue permet de mieux accompagner sans s’épuiser.",
    content:
      "Les colères sont souvent difficiles à vivre pour les parents. Pourtant, elles ne sont ni des caprices ni des provocations.\n\nChez l’enfant, la colère est une émotion normale liée à une immaturité du cerveau émotionnel. Lorsqu’il est submergé, il ne peut ni raisonner ni se calmer sur commande.\n\nLa première étape est donc d’assurer un cadre sécurisant : rester présent, parler calmement et éviter les cris. Nommer l’émotion aide énormément : « Je vois que tu es très en colère ».\n\nUne fois l’émotion retombée, on peut expliquer les règles et proposer des alternatives. Avec le temps, l’enfant développe ses propres outils émotionnels.",
    image:
      "https://images.unsplash.com/photo-1600880292203-757bb62b4baf",
    category: "Émotions",
    ageRange: "6-10", 
    tags: ["colère", "émotions", "parentalité"],
  },

  {
    title: "Le sommeil chez les enfants de 3 à 5 ans : ce qui est normal",
    description:
      "Réveils nocturnes, refus d’aller au lit, cauchemars… le sommeil évolue entre 3 et 5 ans.",
    content:
      "Entre 3 et 5 ans, le sommeil de l’enfant est en pleine évolution. Les peurs apparaissent et les besoins de réassurance sont fréquents.\n\nUne routine stable aide le cerveau à anticiper le moment du coucher. Rester cohérent tout en étant rassurant est essentiel.\n\nUn bon sommeil se construit dans la durée : patience et régularité sont les clés.",
    image:
      "https://images.unsplash.com/photo-1504151932400-72d4384f04b3",
    category: "Sommeil",
    ageRange: "3-5",
    tags: ["sommeil", "routine", "fatigue"],
  },

  {
    title: "Écrans et enfants : trouver le bon équilibre sans culpabiliser",
    description:
      "Les écrans font partie du quotidien. L’enjeu est de les utiliser intelligemment.",
    content:
      "Les écrans ne sont pas intrinsèquement mauvais, mais leur usage doit être encadré.\n\nUne exposition excessive peut nuire au sommeil, à l’attention et au développement.\n\nFixer des règles claires et accompagner l’enfant dans ses usages permet d’instaurer une relation saine au numérique.",
    image:
      "https://images.unsplash.com/photo-1588072432836-e10032774350",
    category: "Écrans",
    ageRange: "Tous âges",
    tags: ["écrans", "numérique", "limites"],
  },

  {
    title: "Aider son enfant à prendre confiance en lui à l’école",
    description:
      "La confiance en soi est un pilier essentiel de l’épanouissement scolaire.",
    content:
      "La confiance se construit par le regard bienveillant de l’adulte.\n\nValoriser les efforts plutôt que les résultats permet à l’enfant d’oser et de persévérer.\n\nLes erreurs font partie intégrante de l’apprentissage et doivent être normalisées.",
    image:
      "https://images.unsplash.com/photo-1509062522246-3755977927d7",
    category: "Éducation",
    ageRange: "6-10",
    tags: ["école", "confiance", "apprentissage"],
  },

  {
    title: "Fratrie : prévenir les jalousies et favoriser une relation apaisée",
    description:
      "Les conflits entre frères et sœurs sont normaux et peuvent devenir constructifs.",
    content:
      "Chaque enfant cherche à trouver sa place dans la fratrie.\n\nLes comparaisons renforcent les tensions. Accorder du temps individuel à chacun est essentiel.\n\nLe rôle du parent est d’accompagner et de médiatiser, non de juger.",
    image:
      "https://images.unsplash.com/photo-1607746882042-944635dfe10e",
    category: "Relations familiales",
    ageRange: "Tous âges",
    tags: ["fratrie", "famille", "jalousie"],
  },
];


//  SEED FUNCTION


async function seed() {
  try {
    //  Nettoyage volontaire pour éviter les doublons
    await Article.deleteMany({});
    console.log("Articles existants supprimés");

    // Insertion des nouveaux articles
    await Article.insertMany(articles);
    console.log(" Articles ParentPal insérés avec succès");
  } catch (error) {
    console.error(" Erreur insertion :", error);
  } finally {
    // Fermeture propre de la connexion
    await mongoose.disconnect();
    console.log(" MongoDB disconnected");
  }
}

// Lancement du script
seed();
