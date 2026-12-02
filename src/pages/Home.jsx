import { Link } from "react-router-dom";
import { products } from "../data/products";
import ProductCard from "../components/ProductCard";

function Home() {
  return (
    <div>
      <section className="bg-linear-to-r from-lime-600 via-lime-300 to-red-400 text-white rounded-xl p-8 my-6 text-center">
        <h2 className="text-3xl font-bold mb-2">Bienvenue sur Ma Boutique</h2>
        <p className="mb-4">Commandez facilement par WhatsApp.</p>
        <Link to="/boutique" className="bg-white text-black px-5 py-2 rounded-lg font-semibold">
          Voir la boutique
        </Link>
      </section>

      <h3 className="text-xl font-bold my-4">Produits à la une</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {products.slice(0, 3).map((p) => (
          <ProductCard key={p.id} produit={p} />
        ))}
      </div>
    </div>
  );
}

export default Home;