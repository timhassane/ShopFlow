import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

function ProductCard({ produit }) {
  const { ajouter } = useCart();
  const [ajoute, setAjoute] = useState(false);

  const imageProduit = produit.image
    ? produit.image.startsWith("http")
      ? produit.image
      : `/${produit.image.replace(/^\/+/, "")}`
    : "/images/default.jpg";

  function ajouterAuPanier() {
    ajouter(produit);
    setAjoute(true);

    setTimeout(() => {
      setAjoute(false);
    }, 1200);
  }

  return (
    <article className="group bg-white overflow-hidden">
      <Link
        to={`/produit/${produit.id}`}
        className="block relative overflow-hidden bg-sage/20"
      >
        <img
          src={imageProduit}
          alt={produit.nom}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = "/images/default.jpg";
          }}
          className={`w-full aspect-[3/4] object-cover transition-transform duration-700 group-hover:scale-105 ${
            produit.disponible ? "" : "opacity-60"
          }`}
        />

        {!produit.disponible && (
          <span className="absolute top-4 left-4 bg-red-600 text-white text-[10px] uppercase tracking-widest px-3 py-2">
            Épuisé
          </span>
        )}

        <span className="absolute bottom-0 left-0 w-full bg-forest/90 text-white text-center py-3 text-xs tracking-[0.2em] uppercase opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          Découvrir
        </span>
      </Link>

      <div className="pt-5 pb-4 text-center">
        <Link
          to={`/produit/${produit.id}`}
          className="text-dark text-sm md:text-base font-medium tracking-wide hover:text-emerald transition-colors line-clamp-1"
        >
          {produit.nom}
        </Link>

        <p className="text-forest font-semibold text-base mt-2 tracking-wide">
          {Number(produit.prix).toLocaleString("fr-FR")} FCFA
        </p>

        <button
          onClick={ajouterAuPanier}
          disabled={!produit.disponible}
          className={`w-full mt-4 py-3 px-4 rounded-sm text-xs tracking-[0.15em] uppercase transition-all duration-300 active:scale-95 ${
            !produit.disponible
              ? "bg-gray-200 text-gray-400 cursor-not-allowed"
              : ajoute
                ? "bg-emerald text-white scale-[1.02]"
                : "bg-forest text-white hover:bg-emerald hover:-translate-y-0.5"
          }`}
        >
          {!produit.disponible
            ? "Indisponible"
            : ajoute
              ? "Ajouté ✓"
              : "Ajouter au panier"}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;