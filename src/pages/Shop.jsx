import { useState } from "react";
import { products } from "../data/products";
import ProductCard from "../components/ProductCard";
import Filters from "../components/Filters";

function Shop() {
  const [recherche, setRecherche] = useState("");
  const [categorie, setCategorie] = useState("Toutes");
  const [tri, setTri] = useState("aucun");

  const categories = [...new Set(products.map((p) => p.categorie))];

  let resultats = products.filter((p) => {
    const correspondNom = p.nom.toLowerCase().includes(recherche.toLowerCase());
    const correspondCategorie = categorie === "Toutes" || p.categorie === categorie;
    return correspondNom && correspondCategorie;
  });

  if (tri === "croissant") {
    resultats = [...resultats].sort((a, b) => a.prix - b.prix);
  } else if (tri === "decroissant") {
    resultats = [...resultats].sort((a, b) => b.prix - a.prix);
  }

  return (
    <div>
      <h2 className="text-2xl font-bold my-6">Nos produits</h2>

      <Filters
        recherche={recherche} setRecherche={setRecherche}
        categorie={categorie} setCategorie={setCategorie}
        tri={tri} setTri={setTri}
        categories={categories}
      />

      <p className="text-sm text-gray-500 mb-3">{resultats.length} produit(s)</p>

      {resultats.length === 0 ? (
        <p className="text-center my-10">Aucun produit ne correspond à votre recherche.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {resultats.map((p) => (
            <ProductCard key={p.id} produit={p} />
          ))}
        </div>
      )}

      <p className="text-sm text-gray-500 mb-1">{resultats.length} produit(s)</p>

      <button
        onClick={() => {
          setRecherche("");
          setCategorie("Toutes");
          setTri("aucun");
        }}
        className="text-sm underline mb-3"
      >
        Réinitialiser les filtres
      </button>
    </div>
  );
}

export default Shop;