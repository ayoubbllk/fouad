export interface BlogArticle {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  date: string;
  image: string;
  content: string[];
  galleryImages?: string[];
  videos?: string[];
  youtubeUrl?: string;
}

export const blogArticles: BlogArticle[] = [
  {
    slug: "badge-125khz-vs-1356mhz",
    title:
      "Quelle différence entre un badge 125 kHz et 13,56 MHz (MIFARE) ?",
    excerpt:
      "Comprendre les deux technologies RFID les plus utilisées en contrôle d'accès : portée, sécurité, compatibilité et cas d'usage.",
    category: "RFID",
    readTime: "6 min",
    date: "2026-03-15",
    image:
      "https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&h=500&fit=crop&q=80",
    content: [
      "Le 125 kHz (basse fréquence) est la technologie historique du contrôle d'accès. Les badges EM4100 et HID Prox sont largement déployés pour leur simplicité, leur portée de lecture confortable (jusqu'à 8 cm) et leur coût maîtrisé.",
      "Le 13,56 MHz (haute fréquence) ouvre la voie aux badges MIFARE Classic, Desfire et aux applications NFC. La communication est plus rapide, les données peuvent être cryptées (AES-128) et l'authentification mutuelle renforce la sécurité.",
      "Pour un parking ou un accès standard en entreprise, le 125 kHz reste un choix fiable. Pour des zones sensibles (laboratoires, salles serveurs, hôpitaux), privilégiez le 13,56 MHz avec badges sécurisés.",
      "Chez Hi Tech & Accessories, nous testons chaque lecteur avec les badges compatibles avant expédition pour garantir une installation sans surprise.",
    ],
  },
  {
    slug: "dimensionner-alimentation-ventouse",
    title:
      "Comment dimensionner l'alimentation d'une ventouse électromagnétique ?",
    excerpt:
      "Calcul de puissance, choix de l'alimentation 12V/24V et erreurs fréquentes lors du dimensionnement électrique.",
    category: "Installation",
    readTime: "8 min",
    date: "2026-02-28",
    image:
      "https://images.unsplash.com/photo-1621905252507-b35492da74b4?w=800&h=500&fit=crop&q=80",
    content: [
      "Une ventouse électromagnétique consomme davantage en maintien qu'en appel. Consultez toujours la fiche technique : courant d'appel (inrush) et courant de maintien (holding) sont distincts.",
      "Règle pratique : choisissez une alimentation dont le courant nominal dépasse de 30 % le courant total cumulé de tous les équipements du circuit (ventouse + lecteur + digicode).",
      "Pour une ventouse 12V / 500 mA en maintien avec un lecteur RFID (150 mA), une alimentation 12V / 2A offre une marge de sécurité confortable et limite les chutes de tension.",
      "N'oubliez pas le câblage : une section insuffisante ou une longueur excessive provoque des déverrouillages intempestifs. Nous recommandons du 0,75 mm² minimum sur 20 mètres.",
    ],
  },
  {
    slug: "choisir-serrure-electrique",
    title: "Serrure électrique : fail-safe ou fail-secure, comment choisir ?",
    excerpt:
      "Les critères techniques pour sélectionner la bonne gâche selon vos contraintes de sécurité et de sécurité incendie.",
    category: "Verrouillage",
    readTime: "5 min",
    date: "2026-01-10",
    image:
      "https://images.unsplash.com/photo-1581092160562-40aa08e78837?w=800&h=500&fit=crop&q=80",
    content: [
      "Fail-safe (sécurité des personnes) : la serrure se déverrouille en cas de coupure électrique. Obligatoire sur les issues de secours.",
      "Fail-secure (sécurité des biens) : la serrure reste verrouillée sans alimentation. Adapté aux zones sensibles hors chemins d'évacuation.",
      "Vérifiez la tension (12V ou 24V), l'indice IP selon l'environnement (intérieur, extérieur, industriel) et la compatibilité avec votre centrale ou relais.",
    ],
  },
  {
    slug: "installer-digicode-exterieur",
    title: "Installer un digicode en extérieur : les bonnes pratiques",
    excerpt:
      "Étanchéité IP65, alimentation, câblage et protection contre le vandalisme pour une installation durable.",
    category: "Digicode",
    readTime: "7 min",
    date: "2025-12-05",
    image:
      "https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=800&h=500&fit=crop&q=80",
    content: [
      "Choisissez un boîtier certifié IP65 minimum pour résister aux intempéries et à la poussière.",
      "Prévoyez une alimentation stabilisée et un parafoudre sur les installations exposées.",
      "Positionnez le clavier à hauteur ergonomique (1,40 m) avec un éclairage suffisant pour la saisie nocturne.",
    ],
  },
];

export function getArticleBySlug(slug: string): BlogArticle | undefined {
  return blogArticles.find((a) => a.slug === slug);
}
