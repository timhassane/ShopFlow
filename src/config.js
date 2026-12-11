// ==========================================
// KAMSO TOMMY BOUTIQUE - CONFIGURATION
// ==========================================

const CONFIG_BOUTIQUE = {
  // IDENTITE
  identite: {
    nom: "KAMSO",
    suffixe: "TOMMY BOUTIQUE",
    slogan: "Bienvenue dans votre boutique en ligne",
    description:
      "Découvrez notre sélection de produits et profitez d'une expérience d'achat simple et agréable.",
    logo: "",
  },

  // CONTACT
  contact: {
    whatsapp: "2250797192732",
    telephone: "+225 07 97 19 27 32",
    email: "",
    adresse: "",
  },

  // COMMERCE
  commerce: {
    devise: "FCFA",

    livraison: {
      frais: 1500,
      gratuite: false,
      montantMinimum: 0,
    },
  },

  // HORAIRES
  horaires: {
    semaine: "Lundi au samedi",
    heureSemaine: "8h – 20h",
    dimanche: "Dimanche",
    heureDimanche: "11h – 18h",
  },

  // RESEAUX SOCIAUX
  reseauxSociaux: {
    facebook: "",
    instagram: "",
    tiktok: "",
  },

  // COULEURS : CONSERVATION DU DESIGN ACTUEL
  couleurs: {
    principale: "#020024",
    secondaire: "#1E3A8A",
    accent: "#9C9BBD",
    fond: "#F8FAFC",
    texte: "#172033",
  },

  // OPTIONS D'AFFICHAGE
  affichage: {
    promotions: true,
    categories: true,
    reseauxSociaux: true,
    horaires: true,
  },

  // CATEGORIES
  categories: [
    "Vêtements",
    "Chaussures",
    "Enfants",
    "Sacs",
    "Accessoires",
    "Produits cosmétiques",
  ],
};

// ==========================================
// CONFIGURATION PUBLIQUE
// ==========================================

export const BOUTIQUE = {
  ...CONFIG_BOUTIQUE,

  nom: CONFIG_BOUTIQUE.identite.nom,
  suffixe: CONFIG_BOUTIQUE.identite.suffixe,
  slogan: CONFIG_BOUTIQUE.identite.slogan,
  description: CONFIG_BOUTIQUE.identite.description,

  whatsapp: CONFIG_BOUTIQUE.contact.whatsapp,
  telephone: CONFIG_BOUTIQUE.contact.telephone,
  email: CONFIG_BOUTIQUE.contact.email,

  devise: CONFIG_BOUTIQUE.commerce.devise,
  livraison: CONFIG_BOUTIQUE.commerce.livraison,

  fraisLivraison: CONFIG_BOUTIQUE.commerce.livraison.frais,
};

// ==========================================
// EXPORT DES FRAIS DE LIVRAISON
// ==========================================

export const FRAIS_LIVRAISON = BOUTIQUE.livraison.frais;