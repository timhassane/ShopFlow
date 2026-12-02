function ProductCard({ produit }) {
  return (
    <div className="bg-linear-to-r from-red-300 to-amber-300 rounded-xl shadow hover:shadow-lg transition overflow-hidden">
      <img src={produit.image} alt={produit.nom} className="w-full h-48 object-cover" />
      <div className="p-4">
        <h3 className="font-bold text-2xl text-[#0E6600]">{produit.nom}</h3>
        <p className="text-gray-600 mb-3">{produit.prix} FCFA</p>
        <button className="w-full bg-[#1BCC00] text-white rounded-lg py-2 hover:bg-[#0E6600] cursor-pointer" >
          Ajouter au panier
        </button>
      </div>
    </div>
  );
}

export default ProductCard;