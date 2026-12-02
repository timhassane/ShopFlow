import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "../../supabase.js";
import { useCart } from "../context/CartContext";

function ProductDetail() {
  const { id } = useParams();
  const { ajouter } = useCart();

  const [produit, setProduit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState(null);

  useEffect(() => {
    async function chargerProduit() {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("id", id)
        .single();

      if (error) {
        setErreur(error.message);
      } else {
        setProduit(data);
      }

      setLoading(false);
    }

    chargerProduit();
  }, [id]);

  const imageProduit = produit?.image
    ? produit.image.startsWith("http")
      ? produit.image
      : `/${produit.image.replace(/^\/+/, "")}`
    : "/images/default.jpg";

  if (loading) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <p className="font-medium text-[#164B35]">
          Chargement du produit...
        </p>
      </div>
    );
  }

  if (erreur || !produit) {
    return (
      <div className="my-20 text-center">
        <h2 className="mb-4 text-2xl font-bold text-[#164B35]">
          {erreur ? "Impossible de charger ce produit." : "Produit introuvable."}
        </h2>

        <Link
          to="/boutique"
          className="inline-block rounded-full bg-[#164B35] px-6 py-3 font-semibold text-white hover:bg-[#23865B]"
        >
          Retour à la boutique
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF5] py-8">

      <Link
        to="/boutique"
        className="mb-8 inline-flex items-center gap-2 font-medium text-[#23865B] transition hover:text-[#164B35]"
      >
        ← Retour à la boutique
      </Link>

      <div className="grid items-start gap-10 md:grid-cols-2 md:gap-16">

        <div className="relative overflow-hidden rounded-3xl bg-[#DCE9DF]">
          <img
            src={imageProduit}
            alt={produit.nom}
            onError={(e) => {
              e.currentTarget.src = "/images/default.jpg";
            }}
            className={`aspect-square w-full object-cover transition duration-500 hover:scale-105 ${
              produit.disponible ? "" : "opacity-50"
            }`}
          />

          {!produit.disponible && (
            <span className="absolute left-5 top-5 rounded-full bg-red-600 px-4 py-2 text-sm font-semibold text-white">
              Rupture de stock
            </span>
          )}
        </div>

        <div className="py-4 md:py-8">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-[#23865B]">
            {produit.categorie || "Collection Eliana Shop"}
          </p>

          <h1 className="text-3xl font-bold leading-tight text-[#164B35] md:text-5xl">
            {produit.nom}
          </h1>

          <div className="my-7 h-px bg-[#DCE9DF]"></div>

          <p className="text-3xl font-bold text-[#23865B]">
            {Number(produit.prix).toLocaleString("fr-FR")} FCFA
          </p>

          <div className="my-8">
            <h2 className="mb-3 text-lg font-bold text-[#164B35]">
              Description
            </h2>

            <p className="leading-relaxed text-gray-600">
              {produit.description || "Aucune description disponible pour cet article."}
            </p>
          </div>

          <div className="mb-8 rounded-2xl bg-[#DCE9DF]/60 p-5">
            <p className="font-semibold text-[#164B35]">
              Disponibilité
            </p>

            <p className={`mt-2 text-sm font-medium ${
              produit.disponible ? "text-[#23865B]" : "text-red-600"
            }`}>
              {produit.disponible
                ? "✓ Disponible"
                : "✕ Actuellement indisponible"}
            </p>
          </div>

          <button
            onClick={() => ajouter(produit)}
            disabled={!produit.disponible}
            className={`w-full rounded-full px-8 py-4 font-semibold transition duration-300 ${
              produit.disponible
                ? "bg-[#164B35] text-white hover:bg-[#23865B] hover:shadow-lg"
                : "cursor-not-allowed bg-gray-200 text-gray-500"
            }`}
          >
            {produit.disponible
              ? "Ajouter au panier"
              : "Produit indisponible"}
          </button>

          <p className="mt-5 text-center text-sm text-gray-500">
            Merci de faire confiance à Eliana Shop.
          </p>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;