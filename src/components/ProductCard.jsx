import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/useCart";

function ProductCard({ produit }) {
  const { ajouter } = useCart();
  const navigate = useNavigate();
  const [ajoute, setAjoute] = useState(false);

  const tailles = Array.isArray(produit.tailles)
    ? produit.tailles
    : [];

  const imageProduit = produit.image
    ? produit.image.startsWith("http")
      ? produit.image
      : `/${produit.image.replace(/^\/+/, "")}`
    : "/images/default.jpg";

  function ajouterAuPanier() {
    if (tailles.length > 0) {
      navigate(`/produit/${produit.id}`);
      return;
    }

    ajouter(produit);
    setAjoute(true);

    setTimeout(() => {
      setAjoute(false);
    }, 1200);
  }

  return (
    <article className="group bg-white">
      <Link
        to={`/produit/${produit.id}`}
        className="relative block overflow-hidden bg-sage/20"
      >
        <img
          src={imageProduit}
          alt={produit.nom}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = "/images/default.jpg";
          }}
          className={`aspect-[3/4] w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
            produit.disponible ? "" : "opacity-60"
          }`}
        />

        {!produit.disponible && (
          <span className="absolute left-4 top-4 bg-red-600 px-3 py-2 text-[10px] uppercase tracking-widest text-white">
            Épuisé
          </span>
        )}

        <span className="absolute bottom-0 left-0 w-full rounded-lg bg-[#020024] px-6 py-3 text-center text-sm font-semibold text-white shadow-xs opacity-0 transition-opacity duration-300 group-hover:opacity-100 hover:bg-[#090979] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#090979] disabled:cursor-not-allowed disabled:opacity-50">
          Découvrir
        </span>
      </Link>

      <div className="pb-4 pt-5 text-center">
        <Link
          to={`/produit/${produit.id}`}
          className="line-clamp-1 text-sm font-medium tracking-wide text-dark transition-colors hover:text-emerald md:text-base"
        >
          {produit.nom}
        </Link>

        <p className="mt-2 text-base font-semibold tracking-wide text-forest">
          {Number(produit.prix).toLocaleString("fr-FR")} FCFA
        </p>

        <button
          onClick={ajouterAuPanier}
          disabled={!produit.disponible}
          className={`rounded-lg w-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-xs transition duration-200 hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50 ${
            !produit.disponible
              ? "cursor-not-allowed bg-gray-200 text-gray-400"
              : ajoute
                ? "scale-[1.02] bg-emerald text-white"
                : "bg-forest text-white hover:-translate-y-0.5 hover:bg-emerald"
          }`}
        >
          {!produit.disponible
            ? "Indisponible"
            : ajoute
              ? "Ajouté ✓"
              : tailles.length > 0
                ? "Choisir une taille"
                : "Ajouter au panier"}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;