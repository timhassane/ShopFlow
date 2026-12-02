import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

function ProductCard({ produit }) {
  const { ajouter } = useCart();

  return (
    <div className="bg-white rounded-xl shadow hover:shadow-lg transition overflow-hidden">
      <Link to={`/produit/${produit.id}`} className="block relative">
        <img
          src={produit.image}
          alt={produit.nom}
          loading="lazy"
          className={`w-full h-48 object-cover ${produit.disponible ? "" : "opacity-50"}`}
        />
        {!produit.disponible && (
          <span className="absolute top-2 left-2 bg-red-600 text-white text-xs font-semibold px-2 py-1 rounded">
            Rupture de stock
          </span>
        )}
      </Link>
      <div className="p-4">
        <Link to={`/produit/${produit.id}`} className="font-semibold hover:underline">
          {produit.nom}
        </Link>
        <p className="text-gray-600 mb-3">
          {produit.prix.toLocaleString("fr-FR")} FCFA
        </p>
        <button
          onClick={() => ajouter(produit)}
          disabled={!produit.disponible}
          className={`w-full rounded-lg py-2 ${
            produit.disponible
              ? "bg-black text-white hover:bg-gray-800"
              : "bg-gray-200 text-gray-500 cursor-not-allowed"
          }`}
        >
          {produit.disponible ? "Ajouter au panier" : "Indisponible"}
        </button>
      </div>
    </div>
  );
}

export default ProductCard;