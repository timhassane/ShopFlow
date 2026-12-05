import { useEffect, useState } from "react";
import CartContext from "./cartContext";
import { BOUTIQUE } from "../config";

const CLE_PANIER = "panier-v2";

function chargerPanier() {
  try {
    const sauvegarde = localStorage.getItem(CLE_PANIER);
    if (!sauvegarde) return [];

    const donnees = JSON.parse(sauvegarde);
    return Array.isArray(donnees) ? donnees : [];
  } catch {
    return [];
  }
}

function memeArticle(article, id, taille) {
  return article.id === id && (article.taille || null) === taille;
}

export function CartProvider({ children }) {
  const [panier, setPanier] = useState(chargerPanier);

  useEffect(() => {
    localStorage.setItem(CLE_PANIER, JSON.stringify(panier));
  }, [panier]);

  function ajouter(produit, quantite = 1) {
    if (!produit.disponible) return;

    const taille = produit.taille || null;

    setPanier((prev) => {
      const existe = prev.find((article) =>
        memeArticle(article, produit.id, taille)
      );

      if (existe) {
        return prev.map((article) =>
          memeArticle(article, produit.id, taille)
            ? { ...article, quantite: article.quantite + quantite }
            : article
        );
      }

      return [
        ...prev,
        {
          id: produit.id,
          nom: produit.nom,
          prix: produit.prix,
          image: produit.image,
          taille,
          quantite,
        },
      ];
    });
  }

  function retirer(id, taille = null) {
    setPanier((prev) =>
      prev.filter((article) => !memeArticle(article, id, taille))
    );
  }

  function changerQuantite(id, taille, quantite) {
    if (quantite < 1) {
      retirer(id, taille);
      return;
    }

    setPanier((prev) =>
      prev.map((article) =>
        memeArticle(article, id, taille)
          ? { ...article, quantite }
          : article
      )
    );
  }

  function vider() {
    setPanier([]);
  }

  const totalArticles = panier.reduce(
    (somme, article) => somme + article.quantite,
    0
  );

  const sousTotal = panier.reduce(
    (somme, article) => somme + article.prix * article.quantite,
    0
  );

  // Les frais viennent directement de la configuration de la boutique.
  const fraisLivraison =
    panier.length === 0 ? 0 : BOUTIQUE.livraison.frais;

  const totalPrix = sousTotal + fraisLivraison;

  return (
    <CartContext.Provider
      value={{
        panier,
        ajouter,
        retirer,
        changerQuantite,
        vider,
        totalArticles,
        sousTotal,
        fraisLivraison,
        totalPrix,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}