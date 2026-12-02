import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

function Cart() {
  const { panier, retirer, changerQuantite, vider, sousTotal, fraisLivraison, totalPrix } =
    useCart();

  if (panier.length === 0) {
    return (
      <div className="text-center my-16">
        <p className="mb-4 text-lg">Votre panier est vide.</p>
        <Link to="/boutique" className="underline">Découvrir nos produits</Link>
      </div>
    );
  }

  return (
    <div className="my-6">
      <h2 className="text-2xl font-bold mb-6">Votre panier</h2>

      <div className="space-y-4">
        {panier.map((article) => (
          <div
            key={article.id}
            className="bg-white rounded-xl shadow p-4 flex gap-4 items-center"
          >
            <img
              src={article.image}
              alt={article.nom}
              className="w-20 h-20 object-cover rounded-lg"
            />

            <div className="flex-1">
              <p className="font-semibold">{article.nom}</p>
              <p className="text-gray-600 text-sm">
                {article.prix.toLocaleString("fr-FR")} FCFA
              </p>

              <div className="flex items-center gap-2 mt-2">
                <button
                  onClick={() => changerQuantite(article.id, article.quantite - 1)}
                  className="w-8 h-8 border rounded-lg"
                >
                  −
                </button>
                <span className="w-6 text-center">{article.quantite}</span>
                <button
                  onClick={() => changerQuantite(article.id, article.quantite + 1)}
                  className="w-8 h-8 border rounded-lg"
                >
                  +
                </button>
              </div>
            </div>

            <div className="text-right">
              <p className="font-semibold">
                {(article.prix * article.quantite).toLocaleString("fr-FR")} FCFA
              </p>
              <button
                onClick={() => retirer(article.id)}
                className="text-sm text-red-600 underline mt-2"
              >
                Supprimer
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-xl shadow p-4 mt-6 space-y-2">
        <div className="flex justify-between">
          <span>Sous-total</span>
          <span>{sousTotal.toLocaleString("fr-FR")} FCFA</span>
        </div>
        <div className="flex justify-between">
          <span>Livraison</span>
          <span>{fraisLivraison.toLocaleString("fr-FR")} FCFA</span>
        </div>
        <div className="flex justify-between text-lg font-bold border-t pt-2">
          <span>Total</span>
          <span>{totalPrix.toLocaleString("fr-FR")} FCFA</span>
        </div>
        <button onClick={vider} className="text-sm underline pt-1">
          Vider le panier
        </button>
      </div>

      <Link
        to="/commande"
        className="block text-center bg-black text-white rounded-lg py-3 mt-4 font-semibold hover:bg-gray-800"
      >
        Passer la commande
      </Link>
    </div>
  );
}

export default Cart;