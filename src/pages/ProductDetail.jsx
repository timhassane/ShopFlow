import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "../../supabase.js";
import { useCart } from "../context/useCart";
import { BOUTIQUE } from "../config";

function ProductDetail() {
  const { id } = useParams();
  const { ajouter } = useCart();

  const [produit, setProduit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState(null);
  const [tailleSelectionnee, setTailleSelectionnee] = useState("");
  const [messageTaille, setMessageTaille] = useState("");

  useEffect(() => {
    async function chargerProduit() {
      setLoading(true);
      setErreur(null);
      setProduit(null);
      setTailleSelectionnee("");
      setMessageTaille("");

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

  const tailles = Array.isArray(produit?.tailles)
    ? produit.tailles
    : [];

    useEffect(() => {
      if (!produit) return;

      // Sauvegarder les métadonnées précédentes
      const ancienTitre = document.title;

      const metaDescription = document.querySelector(
        'meta[name="description"]'
      );

      const ancienneDescription = metaDescription?.content;

      const lienCanonical = document.querySelector(
        'link[rel="canonical"]'
      );

      const ancienneCanonical = lienCanonical?.href;

      // Titre SEO du produit
      document.title = `${produit.nom} | KAMSO TOMMY BOUTIQUE`;

      // Description SEO
      const description = (
        produit.description ||
        `Découvrez ${produit.nom} chez KAMSO TOMMY BOUTIQUE.`
      ).slice(0, 160);

      if (metaDescription) {
        metaDescription.content = description;
      }

      // URL canonique
      const urlProduit = `${window.location.origin}/produit/${produit.id}`;

      if (lienCanonical) {
        lienCanonical.href = urlProduit;
      }

      // Données structurées Product pour Google
      const donneesProduit = {
        "@context": "https://schema.org",
        "@type": "Product",
        name: produit.nom,
        description: description,
        image: new URL(imageProduit, window.location.origin).href,
        brand: {
          "@type": "Brand",
          name: "KAMSO TOMMY",
        },
        offers: {
          "@type": "Offer",
          url: urlProduit,
          priceCurrency: "XOF",
          price: Number(produit.prix),
          availability: produit.disponible
            ? "https://schema.org/InStock"
            : "https://schema.org/OutOfStock",
        },
      };

      const scriptSEO = document.createElement("script");
      scriptSEO.type = "application/ld+json";
      scriptSEO.id = "donnees-produit-seo";
      scriptSEO.textContent = JSON.stringify(donneesProduit);

      document.head.appendChild(scriptSEO);

      // Restaurer les métadonnées précédentes
      return () => {
        document.title = ancienTitre;

        if (metaDescription) {
          metaDescription.content = ancienneDescription;
        }

        if (lienCanonical) {
          lienCanonical.href = ancienneCanonical;
        }

        scriptSEO.remove();
      };
    }, [produit, imageProduit]);

  function ajouterAuPanier() {
    if (tailles.length > 0 && !tailleSelectionnee) {
      setMessageTaille("Veuillez sélectionner une taille avant de continuer.");
      return;
    }

    ajouter({
      ...produit,
      taille: tailleSelectionnee || null,
    });

    setMessageTaille("");
  }

  if (loading) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <p className="font-medium text-forest">
          Chargement du produit...
        </p>
      </div>
    );
  }

  if (erreur || !produit) {
    return (
      <div className="my-20 text-center">
        <h2 className="mb-4 text-2xl font-bold text-forest">
          {erreur
            ? "Impossible de charger ce produit."
            : "Produit introuvable."}
        </h2>

        <Link
          to="/boutique"
          className="inline-block rounded-full bg-forest px-6 py-3 font-semibold text-white hover:bg-emerald"
        >
          Retour à la boutique
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream py-8">
      <Link
        to="/boutique"
        className="mb-8 inline-flex items-center gap-2 font-medium text-emerald transition hover:text-forest"
      >
        ← Retour à la boutique
      </Link>

      <div className="grid items-start gap-10 md:grid-cols-2 md:gap-16">
        <div className="relative overflow-hidden rounded-3xl bg-sage">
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
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.25em] text-emerald">
            {produit.categorie || `${BOUTIQUE.nom} ${BOUTIQUE.suffixe}`}
          </p>

          <h1 className="text-3xl font-bold leading-tight text-forest md:text-5xl">
            {produit.nom}
          </h1>

          <div className="my-7 h-px bg-sage" />

          <p className="text-3xl font-bold text-emerald">
            {Number(produit.prix).toLocaleString("fr-FR")} {BOUTIQUE.devise}
          </p>

          <div className="my-8">
            <h2 className="mb-3 text-lg font-bold text-forest">
              Description
            </h2>

            <p className="leading-relaxed text-gray-600">
              {produit.description ||
                "Aucune description disponible pour cet article."}
            </p>
          </div>

          {tailles.length > 0 && (
            <div className="mb-8">
              <h2 className="mb-4 text-lg font-bold text-forest">
                Choisissez votre taille
              </h2>

              <div className="flex flex-wrap gap-3">
                {tailles.map((taille) => (
                  <button
                    key={taille}
                    type="button"
                    onClick={() => {
                      setTailleSelectionnee(taille);
                      setMessageTaille("");
                    }}
                    className={`min-w-12 rounded-xl border px-4 py-3 font-semibold transition ${
                      tailleSelectionnee === taille
                        ? "border-forest bg-forest text-white"
                        : "border-sage bg-white text-forest hover:border-emerald"
                    }`}
                  >
                    {taille}
                  </button>
                ))}
              </div>

              {messageTaille && (
                <p className="mt-3 text-sm font-medium text-red-600">
                  {messageTaille}
                </p>
              )}
            </div>
          )}

          <div className="mb-8 rounded-2xl bg-sage/60 p-5">
            <p className="font-semibold text-forest">
              Disponibilité
            </p>

            <p
              className={`mt-2 text-sm font-medium ${
                produit.disponible ? "text-emerald" : "text-red-600"
              }`}
            >
              {produit.disponible
                ? "✓ Disponible"
                : "✕ Actuellement indisponible"}
            </p>
          </div>

          <button
            onClick={ajouterAuPanier}
            disabled={!produit.disponible}
            className={`w-full rounded-full px-8 py-4 font-semibold transition duration-300 ${
              produit.disponible
                ? "bg-forest text-white hover:bg-emerald hover:shadow-lg"
                : "cursor-not-allowed bg-gray-200 text-gray-500"
            }`}
          >
            {produit.disponible
              ? "Ajouter au panier"
              : "Produit indisponible"}
          </button>

          <p className="mt-5 text-center text-sm text-gray-500">
            Merci de faire confiance à {BOUTIQUE.nom} {BOUTIQUE.suffixe}.
          </p>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;