import { useParams, Link } from "react-router-dom";
import { products } from "../data/products";
import { useCart } from "../context/CartContext";

function ProductDetail() {
  const { id } = useParams();
  const { ajouter } = useCart();
  const produit = products.find((p) => p.id === Number(id));

  if (!produit) {
    return (
      <div className="text-center my-10">
        <p className="mb-4">Produit introuvable.</p>
        <Link to="/boutique" className="underline">Retour à la boutique</Link>
      </div>
    );
  }

  return (
    <div className="my-6">
      <Link to="/boutique" className="text-sm underline">← Retour à la boutique</Link>

      <div className="grid md:grid-cols-2 gap-8 mt-4">
        <div className="relative">
          <img
            src={produit.image}
            alt={produit.nom}
            className={`w-full rounded-xl ${produit.disponible ? "" : "opacity-50"}`}
          />
          {!produit.disponible && (
            <span className="absolute top-3 left-3 bg-red-600 text-white text-sm font-semibold px-3 py-1 rounded">
              Rupture de stock
            </span>
          )}
        </div>

        <div>
          <h2 className="text-2xl font-bold">{produit.nom}</h2>
          <p className="text-xl text-gray-700 my-2">
            {produit.prix.toLocaleString("fr-FR")} FCFA
          </p>
          <p className="text-gray-600 mb-6">{produit.description}</p>

          <button
            onClick={() => ajouter(produit)}
            disabled={!produit.disponible}
            className={`rounded-lg px-6 py-3 ${
              produit.disponible
                ? "bg-black text-white hover:bg-gray-800"
                : "bg-gray-200 text-gray-500 cursor-not-allowed"
            }`}
          >
            {produit.disponible ? "Ajouter au panier" : "Produit indisponible"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;