import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";

function ProductCard({ produit }) {
  const { ajouter } = useCart();

  return (
    <div className="bg-white rounded-xl shadow hover:shadow-lg transition overflow-hidden">
      <Link to={`/produit/${produit.id}`}>
        <img src={produit.image} alt={produit.nom} className="w-full h-48 object-cover" loading="lazy"/>
      </Link>
      <div className="p-4">
        <Link to={`/produit/${produit.id}`} className="font-semibold hover:underline">
          {produit.nom}
        </Link>
        <p className="text-gray-600 mb-3">{produit.prix} FCFA</p>
        <button
          onClick={() => ajouter(produit)}
          className="w-full bg-black text-white rounded-lg py-2 hover:bg-gray-800"
        >
          Ajouter au panier
        </button>
      </div>
    </div>
  );
}

export default ProductCard;