import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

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
      <div className="flex min-h-96 flex-col items-center justify-center py-16 text-center">
        <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-[#DCE9DF] text-4xl text-[#164B35]">
          ♡
        </div>

        <h2 className="mb-3 text-2xl font-bold text-[#164B35]">
          Votre panier est vide
        </h2>

        <p className="mb-6 text-gray-500">
          Découvrez notre collection et trouvez vos articles préférés.
        </p>

        <Link
          to="/boutique"
          className="rounded-full bg-[#164B35] px-8 py-3 font-semibold text-white transition hover:bg-[#23865B]"
        >
          Découvrir nos produits
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAF5] py-8">
      <div className="mb-10">
        <p className="mb-2 text-sm font-semibold uppercase tracking-[0.25em] text-[#23865B]">
          Eliana Shop
        </p>

        <h1 className="text-3xl font-bold text-[#164B35] md:text-4xl">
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
                key={article.id}
                className="flex flex-col gap-4 rounded-2xl border border-[#DCE9DF] bg-white p-4 shadow-sm sm:flex-row sm:items-center"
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
                  <h2 className="text-lg font-bold text-[#164B35]">
                    {article.nom}
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    {Number(article.prix).toLocaleString("fr-FR")} FCFA / unité
                  </p>

                  <div className="mt-4 flex w-fit items-center gap-4 rounded-full bg-[#DCE9DF] px-3 py-2">
                    <button
                      onClick={() =>
                        changerQuantite(article.id, article.quantite - 1)
                      }
                      disabled={article.quantite <= 1}
                      className="font-bold text-[#164B35] disabled:opacity-30"
                    >
                      −
                    </button>

                    <span className="min-w-5 text-center font-semibold text-[#164B35]">
                      {article.quantite}
                    </span>

                    <button
                      onClick={() =>
                        changerQuantite(article.id, article.quantite + 1)
                      }
                      className="font-bold text-[#164B35]"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:flex-col sm:items-end">
                  <p className="font-bold text-[#23865B]">
                    {(Number(article.prix) * article.quantite).toLocaleString("fr-FR")} FCFA
                  </p>

                  <button
                    onClick={() => retirer(article.id)}
                    className="mt-2 text-sm font-medium text-red-500 transition hover:text-red-700"
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="rounded-3xl border border-[#DCE9DF] bg-white p-6 shadow-sm lg:sticky lg:top-6">
          <h2 className="mb-6 text-xl font-bold text-[#164B35]">
            Résumé de la commande
          </h2>

          <div className="space-y-4 text-sm">
            <div className="flex justify-between text-gray-600">
              <span>Sous-total</span>
              <span>
                {sousTotal.toLocaleString("fr-FR")} FCFA
              </span>
            </div>

            <div className="flex justify-between text-gray-600">
              <span>Livraison</span>
              <span>
                {fraisLivraison.toLocaleString("fr-FR")} FCFA
              </span>
            </div>

            <div className="border-t border-[#DCE9DF] pt-4">
              <div className="flex justify-between text-lg font-bold text-[#164B35]">
                <span>Total</span>
                <span>
                  {totalPrix.toLocaleString("fr-FR")} FCFA
                </span>
              </div>
            </div>
          </div>

          <Link
            to="/commande"
            className="mt-7 block rounded-full bg-[#164B35] px-6 py-4 text-center font-semibold text-white transition hover:bg-[#23865B] hover:shadow-lg"
          >
            Passer la commande →
          </Link>

          <Link
            to="/boutique"
            className="mt-4 block text-center text-sm font-medium text-[#23865B] hover:text-[#164B35]"
          >
            Continuer mes achats
          </Link>

          <button
            onClick={vider}
            className="mt-6 w-full border-t border-[#DCE9DF] pt-4 text-sm text-red-500 transition hover:text-red-700"
          >
            Vider le panier
          </button>
        </div>
      </div>
    </div>
  );
}

export default Cart;