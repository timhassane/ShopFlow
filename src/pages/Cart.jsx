import { Link } from "react-router-dom";
import { useCart } from "../context/useCart";
import { BOUTIQUE } from "../config";

function Cart() {
  const {
    panier,
    retirer,
    changerQuantite,
    vider,
    sousTotal,
    fraisLivraison,
    totalPrix,
  } = useCart();

  if (panier.length === 0) {
    return (
      <div className="relative my-8 overflow-hidden rounded-3xl bg-linear-to-br from-forest via-emerald to-forest px-6 py-20 text-white md:px-16 md:py-28">
        <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-sage text-4xl text-forest">
          ♡
        </div>

        <h2 className="mb-3 text-2xl font-bold text-forest">
          Votre panier est vide
        </h2>

        <p className="mb-6 text-gray-500">
          Découvrez notre collection et trouvez vos articles préférés.
        </p>

        <Link
          to="/boutique"
          className="rounded-full bg-forest px-8 py-3 font-semibold text-white transition hover:bg-emerald"
        >
          Découvrir nos produits
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream py-8">
      <div className="mb-10">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.25em] text-emerald">
          {BOUTIQUE.nom} {BOUTIQUE.suffixe}
        </p>

        <h1 className="text-3xl font-bold text-forest md:text-4xl">
          Votre panier
        </h1>

        <p className="mt-2 text-gray-500">
          Retrouvez vos articles avant de finaliser votre commande.
        </p>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {panier.map((article) => {
            const image = article.image
              ? article.image.startsWith("http")
                ? article.image
                : `/${article.image.replace(/^\/+/, "")}`
              : "/images/default.jpg";

            return (
              <div
                key={`${article.id}-${article.taille || "sans-taille"}`}
                className="flex flex-col gap-4 rounded-2xl border border-sage bg-white p-4 shadow-sm sm:flex-row sm:items-center"
              >
                <img
                  src={image}
                  alt={article.nom}
                  onError={(e) => {
                    e.currentTarget.src = "/images/default.jpg";
                  }}
                  className="h-28 w-full rounded-xl object-cover sm:h-28 sm:w-28"
                />

                <div className="flex-1">
                  <h2 className="text-lg font-bold text-forest">
                    {article.nom}
                  </h2>

                  {article.taille && (
                    <p className="mt-1 text-sm font-medium text-emerald">
                      Taille : {article.taille}
                    </p>
                  )}

                  <p className="mt-1 text-sm text-gray-500">
                    {Number(article.prix).toLocaleString("fr-FR")} {BOUTIQUE.devise} / unité
                  </p>

                  <div className="mt-4 flex w-fit items-center gap-4 rounded-full bg-sage px-3 py-2">
                    <button
                      onClick={() =>
                        changerQuantite(
                          article.id,
                          article.taille || null,
                          article.quantite - 1
                        )
                      }
                      disabled={article.quantite <= 1}
                      className="font-bold text-forest disabled:opacity-30"
                    >
                      −
                    </button>

                    <span className="min-w-5 text-center font-semibold text-forest">
                      {article.quantite}
                    </span>

                    <button
                      onClick={() =>
                        changerQuantite(
                          article.id,
                          article.taille || null,
                          article.quantite + 1
                        )
                      }
                      className="font-bold text-forest"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:flex-col sm:items-end">
                  <p className="font-bold text-emerald">
                    {(Number(article.prix) * article.quantite).toLocaleString("fr-FR")} {BOUTIQUE.devise}
                  </p>

                  <button
                    onClick={() => retirer(article.id, article.taille || null)}
                    className="mt-2 text-sm font-medium text-red-500 transition hover:text-red-700"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-3xl border border-sage bg-white p-6 shadow-sm lg:sticky lg:top-6">
          <h2 className="mb-6 text-xl font-bold text-forest">
            Résumé de la commande
          </h2>

          <div className="space-y-4 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Sous-total</span>
              <span>
                {sousTotal.toLocaleString("fr-FR")} {BOUTIQUE.devise}
              </span>
            </div>

            <div className="flex justify-between text-gray-600">
              <span>Livraison</span>
              <span>
                {fraisLivraison.toLocaleString("fr-FR")} {BOUTIQUE.devise}
              </span>
            </div>

            <div className="border-t border-sage pt-4">
              <div className="flex justify-between text-lg font-bold text-forest">
                <span>Total</span>
                <span>
                  {totalPrix.toLocaleString("fr-FR")} {BOUTIQUE.devise}
                </span>
              </div>
            </div>
          </div>

          <Link
            to="/commande"
            className="mt-7 block rounded-full bg-forest px-6 py-4 text-center font-semibold text-white transition hover:bg-emerald hover:shadow-lg"
          >
            Passer la commande →
          </Link>

          <Link
            to="/boutique"
            className="mt-4 block text-center text-sm font-medium text-emerald hover:text-forest"
          >
            Continuer mes achats
          </Link>

          <button
            onClick={vider}
            className="mt-6 w-full border-t border-sage pt-4 text-sm text-red-500 transition hover:text-red-700"
          >
            Vider le panier
          </button>
        </div>
      </div>
    </div>
  );
}

export default Cart;