import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext();

function chargerPanier() {
  try {
    const sauvegarde = localStorage.getItem("panier");
    return sauvegarde ? JSON.parse(sauvegarde) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }) {
  const [panier, setPanier] = useState(chargerPanier);

  useEffect(() => {
    localStorage.setItem("panier", JSON.stringify(panier));
  }, [panier]);

  function ajouter(produit, quantite = 1) {
    setPanier((prev) => {
      const existe = prev.find((a) => a.id === produit.id);
      if (existe) {
        return prev.map((a) =>
          a.id === produit.id ? { ...a, quantite: a.quantite + quantite } : a
        );
      }
      return [
        ...prev,
        {
          id: produit.id,
          nom: produit.nom,
          prix: produit.prix,
          image: produit.image,
          quantite,
        },
      ];
    });
  }

  function retirer(id) {
    setPanier((prev) => prev.filter((a) => a.id !== id));
  }

  function changerQuantite(id, quantite) {
    if (quantite < 1) {
      retirer(id);
      return;
    }
    setPanier((prev) =>
      prev.map((a) => (a.id === id ? { ...a, quantite } : a))
    );
  }

  function vider() {
    setPanier([]);
  }

  const totalArticles = panier.reduce((somme, a) => somme + a.quantite, 0);
  const totalPrix = panier.reduce((somme, a) => somme + a.prix * a.quantite, 0);

  return (
    <CartContext.Provider
      value={{ panier, ajouter, retirer, changerQuantite, vider, totalArticles, totalPrix }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}