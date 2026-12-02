import { useParams, Link } from "react-router-dom";
import { products } from "../data/products";
import { useCart } from "../context/CartContext";

function ProductDetail() {
  const { id } = useParams();
  const produit = products.find((p) => p.id === Number(id));
  const { ajouter } = useCart();

  if (!produit) {
    return (
      <div className="text-center my-10">
        <p className="mb-4">Produit introuvable.</p>
        <Link to="/boutique" className="underline">Retour à la boutique</Link>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 gap-8 my-6">
      <img src={produit.image} alt={produit.nom} className="w-full rounded-xl" />
      <div>
        <h2 className="text-2xl font-bold">{produit.nom}</h2>
        <p className="text-xl text-gray-700 my-2">{produit.prix} FCFA</p>
        <p className="text-gray-600 mb-6">{produit.description}</p>
        <button
          onClick={() => ajouter(produit)}
          className="bg-black text-white rounded-lg px-6 py-3 hover:bg-gray-800"
        >
          Ajouter au panier
        </button>
      </div>
    </div>
  );
}

export default ProductDetail;