import { useState, useEffect } from "react";
import { supabase } from "../../supabase";
import ProductCard from "../components/ProductCard";
import Filters from "../components/Filters";
import { BOUTIQUE } from "../config";

function Shop() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState(null);

  const [recherche, setRecherche] = useState("");
  const [categorie, setCategorie] = useState("Toutes");
  const [typeProduit, setTypeProduit] = useState("Tous");
  const [tri, setTri] = useState("aucun");

  useEffect(() => {
    async function chargerProduits() {
      const { data, error } = await supabase
        .from("products")
        .select("*");

      if (error) {
        setErreur(error.message);
      } else {
        setProducts(data || []);
      }

      setLoading(false);
    }

    chargerProduits();
  }, []);

  const categories = [
    ...new Set(products.map((p) => p.categorie)),
  ];

  let resultats = products.filter((p) => {
    const correspondNom = p.nom
      .toLowerCase()
      .includes(recherche.toLowerCase());

    const correspondCategorie =
      categorie === "Toutes" || p.categorie === categorie;

    const correspondType =
      typeProduit === "Tous" || p.type === typeProduit;

    return correspondNom && correspondCategorie && correspondType;
  });

  if (tri === "croissant") {
    resultats = [...resultats].sort(
      (a, b) => Number(a.prix) - Number(b.prix)
    );
  } else if (tri === "decroissant") {
    resultats = [...resultats].sort(
      (a, b) => Number(b.prix) - Number(a.prix)
    );
  }

  function reinitialiserFiltres() {
    setRecherche("");
    setCategorie("Toutes");
    setTypeProduit("Tous");
    setTri("aucun");
  }

  if (loading) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-sage border-t-forest" />
          <p className="text-sm tracking-widest text-forest uppercase">
            Chargement de la collection
          </p>
        </div>
      </div>
    );
  }

  if (erreur) {
    return (
      <div className="my-16 rounded-sm bg-red-50 p-8 text-center text-red-600">
        Erreur lors du chargement : {erreur}
      </div>
    );
  }

  return (
    <div className="bg-cream pb-16">
      <section className="relative my-8 overflow-hidden rounded-3xl bg-linear-to-br from-[#020024] via-[#090979] to-[#020024] px-6 py-20 text-center text-white md:px-16 md:py-28">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-24 -right-20 h-80 w-80 rounded-full border border-white" />
          <div className="absolute -top-16 -right-12 h-64 w-64 rounded-full border border-white" />
          <div className="absolute -bottom-32 -left-20 h-96 w-96 rounded-full border border-white" />
        </div>

        <div className="relative z-10">
          <p className="mb-5 text-xs font-medium uppercase tracking-[0.4em] text-sage">
            {BOUTIQUE.nom} {BOUTIQUE.suffixe}
          </p>

          <h1 className="text-4xl font-light tracking-wide md:text-6xl">
            Notre <span className="font-semibold">Collection</span>
          </h1>

          <div className="mx-auto my-7 h-px w-16 bg-sage" />

          <p className="mx-auto max-w-lg text-sm leading-7 text-white/75 md:text-base">
            {BOUTIQUE.description}
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pt-14 md:px-8 md:pt-20">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-sage pb-6">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-emerald">
              Explorez notre univers
            </p>

            <h2 className="text-2xl font-semibold tracking-wide text-forest md:text-3xl">
              {categorie === "Toutes" ? "Tous nos articles" : categorie}
            </h2>
          </div>

          <p className="text-sm text-gray-500">
            <span className="font-semibold text-forest">
              {resultats.length}
            </span>{" "}
            article(s)
          </p>
        </div>

        <div className="mb-10">
          <Filters
            recherche={recherche}
            setRecherche={setRecherche}
            categorie={categorie}
            setCategorie={setCategorie}
            typeProduit={typeProduit}
            setTypeProduit={setTypeProduit}
            tri={tri}
            setTri={setTri}
            categories={categories}
          />

          <div className="flex justify-end">
            <button
              type="button"
              onClick={reinitialiserFiltres}
              className="text-xs font-medium uppercase tracking-widest text-emerald transition-colors duration-300 hover:text-forest"
            >
              Réinitialiser les filtres ↺
            </button>
          </div>
        </div>

        {resultats.length === 0 ? (
          <div className="bg-sage/30 px-6 py-20 text-center">
            <p className="mb-4 text-4xl text-forest">⌕</p>

            <h3 className="text-xl font-semibold text-forest">
              Aucun produit trouvé
            </h3>

            <p className="mt-3 text-sm text-gray-500">
              Essayez de modifier votre recherche ou vos filtres.
            </p>

            <button
              type="button"
              onClick={reinitialiserFiltres}
              className="mt-6 border-b border-forest pb-1 text-xs font-semibold uppercase tracking-widest text-forest transition-colors hover:text-emerald"
            >
              Voir tous les articles
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-14">
            {resultats.map((p) => (
              <ProductCard key={p.id} produit={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default Shop;